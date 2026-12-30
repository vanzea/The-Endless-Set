require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

/* v1.436 -- A LIFTED BASS KEEPS ITS SUB. From a listener report on a deep minimal record (seed 1824616431):
   "the bass part is an octave too high, and therefore doesn't sound like a bass part".
   The written line was a normal bass line -- A1 and E2 on a moog. But the bass was the record's idea and its
   theme developed it by octave, so for bars 48-63 and 96-111 (29% of its bass) every note played twelve
   semitones up, the moog's sawtooth sat at 110-165 Hz, and nothing carried the low end. Over 600 records,
   22% develop their bass by octave and about 27% of their bass bars are lifted.
   The fix keeps the lift in the colour and a clean sine at the unlifted pitch underneath. This suite plays
   the reported record through the REAL scheduler and checks every lifted note, rather than asserting that a
   line of code exists. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(52)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);

  function run(spec){
    const tr=composeTrack(spec);
    const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=spec.bpm;
    const stepDur=60/spec.bpm/4, notes=[], subs=[];
    const pb=playBass, ps=playSubLayer, p3=play303;
    playBass=function(out,t,midi){ notes.push({bar:Math.floor(d.step/16),midi}); return pb.apply(this,arguments); };
    play303=function(dd,t,midi){ notes.push({bar:Math.floor(d.step/16),midi}); return p3.apply(this,arguments); };
    playSubLayer=function(out,t,midi){ subs.push({bar:Math.floor(d.step/16),midi}); return ps.apply(this,arguments); };
    try{ for(let i=0;i<tr.totalBars*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*stepDur,stepDur); }catch(e){ d.step++; } } }
    finally{ playBass=pb; playSubLayer=ps; play303=p3; }
    return {tr,notes,subs};
  }

  console.log('the reported record, played through the scheduler');
  /* since v1.464 the theme keeps the move its composer chose (with the producer's treatment preference in it) when
     the lane plays that move, and the reported record's composer chose 'filter': it no longer lifts. The rule is
     asked of the reported record when it does, and otherwise of the first deep minimal record that lifts by octave
     on a moog -- the same instrument, the same idea. */
  let spec0={seed:1824616431,style:"deep minimal",bpm:124,camelot:8,energy:4,producerIdx:0,personaIdx:0,speechBoost:true};
  /* a line with no octave written into it, so a lifted note is unambiguous -- the reported record's A1/E2 line */
  const fits=t=>{ if(!(t.theme&&t.theme.motif==='bass'&&t.theme.dev==='octave'&&t.voice.bass.model!=='sub'&&t.voice.bass.model!=='303')) return false;
    const ps=new Set([...(t.bass||[]),...(t.bassB||[])].map(b=>b.p)); return [...ps].every(p=>!ps.has(p+12)); };
  let R=null;
  if(fits(composeTrack(spec0))) R=run(spec0);
  for(let k=0;k<4000&&!R;k++){ const sp={...spec0,seed:(k*2654435761+1824616431)>>>0}; if(!fits(composeTrack(sp))) continue;
    const r9=run(sp), hm=new Set([...(r9.tr.bass||[]),...(r9.tr.bassB||[])].map(b=>b.p)), lf=r9.notes.filter(n=>!hm.has(n.midi)&&hm.has(n.midi-12));
    if(lf.length>20&&new Set(lf.map(n=>n.bar)).size>=16){ spec0=sp; R=r9; } }
  if(!R) R=run(spec0);
  P('record', spec0.style+' seed '+spec0.seed);
  const home=new Set([...(R.tr.bass||[]),...(R.tr.bassB||[])].map(b=>b.p));
  const lifted=R.notes.filter(n=>!home.has(n.midi)&&home.has(n.midi-12));
  const liftedBars=[...new Set(lifted.map(n=>n.bar))].sort((a,b)=>a-b);
  P('bass model / theme move', R.tr.voice.bass.model+' / '+(R.tr.theme&&R.tr.theme.dev));
  P('bass notes played', R.notes.length);
  P('of those, lifted an octave', lifted.length+'  in '+liftedBars.length+' bars');
  must('  (control) the record really does lift its bass', lifted.length>20&&liftedBars.length>=16,
       'or everything below would pass on nothing');
  const covered=lifted.filter(n=>R.subs.some(s=>s.bar===n.bar&&s.midi===n.midi-12)).length;
  P('lifted notes with a sub at the unlifted pitch', covered+' of '+lifted.length);
  must('every lifted note keeps a sub underneath', covered===lifted.length,
       'it had none before v1.436: bars 48-63 and 96-111 had no bass');
  const stray=R.subs.filter(s=>!lifted.some(n=>n.bar===s.bar&&n.midi-12===s.midi));
  must('and no sub is added where nothing was lifted', stray.length===0||R.tr.voice.bass.split,
       stray.length+' stray sub note(s)');
  /* at least 40 Hz, and no higher than the written line itself: the sub is the unlifted note (floored), so
     the record's fifth, E2 at 82.4 Hz, is a legitimate place for it. A first draft capped this at 80 Hz and
     failed on exactly that note -- the cap was mine, not the rule. */
  const hiW=Math.max.apply(null,[...home].map(p=>m2f(p)));
  must('the sub sits where a speaker can play it', R.subs.every(s=>{ let m=s.midi; while(m2f(m)<40) m+=12;
         return m2f(m)>=40&&m2f(m)<=Math.max(hiW,80)+1e-6; }),
       'at least 40 Hz (the v1.434 floor), never above the written line ('+hiW.toFixed(1)+' Hz)');

  console.log('');
  console.log('the exemptions, and why');
  /* sub already holds its sine in the unlifted register (v1.434/v1.435), so a second sine would double it;
     the 303 is left alone because an octave-lifted acid line IS the idiom. Checked on real records of each. */
  const styles=Object.keys(STYLES); let subRec=null, rec303=null;
  for(let k=0;k<400&&(!subRec||!rec303);k++){
    const sp={seed:(k*2654435761)>>>0,camelot:1+(k%12),bpm:124,energy:5,style:styles[k%styles.length],personaIdx:k%3};
    const t=composeTrack(sp); if(!(t.theme&&t.theme.motif==='bass'&&t.theme.dev==='octave')) continue;
    if(t.voice.bass.model==='sub'&&!subRec) subRec=sp; if(t.voice.bass.model==='303'&&!rec303) rec303=sp; }
  if(subRec){ const Rs=run(subRec);
    const hm=new Set([...(Rs.tr.bass||[]),...(Rs.tr.bassB||[])].map(b=>b.p));
    const lf=Rs.notes.filter(n=>!hm.has(n.midi)&&hm.has(n.midi-12));
    P('a sub-model record: lifted notes / extra sines', lf.length+' / '+Rs.subs.filter(s=>!Rs.tr.voice.bass.split).length);
    must('the sub model gets no second sine', Rs.subs.length===0||Rs.tr.voice.bass.split,
         'its own sine already stays in the unlifted register');
  } else P('a sub-model record that lifts', 'none found in 400 -- exemption not exercised');
  if(rec303){ const R3=run(rec303);
    must('the 303 gets none either', R3.subs.length===0||R3.tr.voice.bass.split, 'a lifted acid line is the idiom');
  } else P('a 303 record that lifts', 'none found in 400 -- exemption not exercised');

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
