/* v1.387 -- NOTHING MAY THROW INSIDE A SCHEDULED STEP.
   The scheduler wraps every step in a try/catch on purpose: one bad note
   must never stop the clock. The cost of that mercy is that a real defect
   is inaudible as an error -- it logs one line per set and then skips
   steps forever. v1.372 read a `let` in its temporal dead zone four lines
   above the declaration, inside the stab lane, so every step on which a
   chord landed threw and was skipped: the chords were silent for whole
   records and the pad restrike, the vocoder, the modular and the arp went
   with them, being scheduled later in the same step. It survived because
   nothing ever asked the catch whether it had fired. This suite asks.
   v1.490 (review-v1.488.md, N6): and asks it of a night that BLENDS. A fault planted in applyXfade, which only a blend
   reaches, failed 51 bars and this suite passed, because nothing here ever blended. A seeded night of tech house through
   tick(), with its blends: nothing in the register of failures the music survived (stepFault: a skipped step, a part of
   a bar, a render chunk), the report saying so, and nothing refused by the strict mock but the one refusal the app
   expects (deckSleep stopping a source that never started, which it hushes as "not started"). */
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
  console.log('a night that blends (v1.490)');
  { const Q=[]; const st0=global.setTimeout; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; };
    let blends=0; const ax0=applyXfade; applyXfade=function(p){ const was=state.inTransition; const r=ax0.apply(this,arguments); if(was&&!state.inTransition&&p>=1) blends++; return r; };
    const f0=typeof stepFaultCount==='function'?stepFaultCount():NaN;
    initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); AC.currentTime=1;
    transport.running=true; transport.bpm=transport.targetBpm=124; transport.startedAt=AC.currentTime; transport.nextT=AC.currentTime+.1;
    seedRender(20261026); state.curStyle='tech house'; state.primary=0; state.inTransition=false; state.catalog=[]; state.history=[]; state.reqQueue=[]; LOG.length=0;
    loadDeck(0,composeTrack({seed:3031,camelot:7,bpm:124,energy:5,style:'tech house'})); decks[0].xGain=1;
    for(let i=0;i<Math.round(16*60/.025);i++){ AC.currentTime+=.025;
      try{ tick(); for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } } }catch(e){}
      if(i%40===0&&typeof fireEnded==='function') fireEnded(); }
    applyXfade=ax0; global.setTimeout=st0;
    const nf=(typeof stepFaultCount==='function'?stepFaultCount():NaN)-f0, rep=errorReport();
    P('records played, blends', state.played+', '+blends);
    must('the night blends', blends>=1, blends+' blend(s) in sixteen minutes');
    must('and nothing failed: no step skipped, no part of a bar', nf===0&&!LOG.some(l=>/caught a bad step|failed \\(/.test(l)), isNaN(nf)?'no register of failures (v1.489: none existed)':nf+' failure(s)'+(nf?': '+rep.slice(0,120):''));
    must('the report says so', /^no unexpected failure/.test(rep), rep.slice(0,100));
    const ur=MOCK_REFUSED.unexpected(/stop without calling start first[.] @ deckSleep:/);
    must('the strict mock refused nothing the app does not expect', ur.length===0, ur.length?ur.slice(0,2).join(' | '):MOCK_REFUSED.n+' refused, all of them deckSleep stopping a source that never started (hushed: not started)'); }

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
