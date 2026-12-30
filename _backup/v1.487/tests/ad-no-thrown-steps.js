/* v1.387 -- NOTHING MAY THROW INSIDE A SCHEDULED STEP.
   The scheduler wraps every step in a try/catch on purpose: one bad note
   must never stop the clock. The cost of that mercy is that a real defect
   is inaudible as an error -- it logs one line per set and then skips
   steps forever. v1.372 read a `let` in its temporal dead zone four lines
   above the declaration, inside the stab lane, so every step on which a
   chord landed threw and was skipped: the chords were silent for whole
   records and the pad restrike, the vocoder, the modular and the arp went
   with them, being scheduled later in the same step. It survived because
   nothing ever asked the catch whether it had fired. This suite asks. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)


eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(52)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  global.setTimeout=()=>0;
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const styles=Object.keys(STYLES);
  const msgs={}; let steps=0, thrown=0, withChords=0, stabs=0, pads=0, arps=0;
  const hookedHit=chordHit; chordHit=function(){ stabs++; return hookedHit.apply(this,arguments); };
  const hookedPad=playPadChord; playPadChord=function(){ pads++; return hookedPad.apply(this,arguments); };
  const hookedArp=playArpNote; playArpNote=function(){ arps++; return hookedArp.apply(this,arguments); };
  for(let pass=0;pass<2;pass++){
    for(let i=0;i<styles.length;i++){
      const tr=composeTrack({camelot:(i%12)+1,bpm:118+((i*7)%26),energy:3+((i+pass*2)%7),style:styles[i]});
      if(tr.chords&&tr.chords.length) withChords++;
      const d=decks[pass%2]; loadDeck(pass%2,tr); transport.running=true;
      for(let s=0;s<96;s++){ steps++;
        try{ scheduleDeckStep(d,AC.currentTime+s*.11,.11); }
        catch(e){ thrown++; const k=(e&&e.message?String(e.message):String(e)).slice(0,72);
          msgs[k]=(msgs[k]||{n:0,where:styles[i]}); msgs[k].n++; d.step++; }
      }
    }
  }
  P('styles scheduled (two passes, both decks)', styles.length*2);
  P('steps run', steps);
  P('of those, records with a chord lane', withChords);
  P('stabs, pad strikes and arp notes that reached the renderer', stabs+' / '+pads+' / '+arps);
  must('no step threw', thrown===0, thrown+' of '+steps+' steps');
  if(thrown) Object.keys(msgs).sort((a,b)=>msgs[b].n-msgs[a].n).forEach(k=>P('   '+msgs[k].n+'x  (first in '+msgs[k].where+')', k));
  must('and the scheduler never logged a bad step', !LOG.some(l=>/caught a bad step/.test(l)),
       LOG.filter(l=>/caught a bad step/.test(l))[0]||'');
  must('the stab lane actually played', stabs>200, stabs+' hits');
  must('so did the pad', pads>20, pads+' strikes');

  console.log('');
  console.log('the trap that made it invisible');
  /* Asked of the real clock (v1.455; these two used to look for a comment and a field name in the source): a stab
     lane that throws on every chord, played through tick() for half a minute. */
  { const tr=composeTrack({seed:1876013465,camelot:8,bpm:124,energy:4,style:'deep minimal'});   // a fixed record (v1.456): drawn at random, some had no stab in the first half minute and the check failed one run in three
    transport.running=true; transport.bpm=124; transport.targetBpm=124;
    loadDeck(0,tr); state.primary=0; decks[0].xGain=1; const d=decks[0];
    LOG.length=0; const real=chordHit; let faults=0;
    chordHit=function(){ faults++; throw new Error('a test fault in the stab lane'); };
    const step0=d.step, t0=transport.nextT=AC.currentTime+.05;
    for(let k=0;k<1200;k++){ AC.currentTime+=.025; tick(); }
    chordHit=real;
    const said=LOG.filter(l=>/caught a bad step/.test(l)&&/a test fault in the stab lane/.test(l)).length;
    must('the scheduler still catches, so one bad note cannot stop the clock',
         faults>10&&transport.nextT-t0>25&&d.step-step0>180,
         faults+' faulting steps; the clock '+(transport.nextT-t0).toFixed(0)+' s on, the deck '+(d.step-step0)+' steps on');
    must('and it says so once, then every 200th time -- not on every step', said===1+Math.floor(faults/200),
         said+' line(s) for '+faults+' faults, which is why a suite has to ask, not a listener'); }
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
