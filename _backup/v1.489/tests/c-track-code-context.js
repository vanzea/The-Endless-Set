require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* A TRACK CODE CARRIES ITS OWN CONTEXT: the night motif it quoted, the opener's speech boost, the corpus it was
   drawn from. ASSERTED SINCE v1.455: this suite used to print its findings and exit 0 whatever they were, so it
   could not fail; and its fingerprint check changed one pattern step while an earlier velocity change was still in
   place, so "a pattern step is detected" was proved by the velocity. Each change is now made alone and undone. */
eval(js+`;(function(){
  AC=new Ctx(); djLog=function(){}; clog=function(){};
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; console.log('      '+String(l).padEnd(44)+(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  const sig=t=>JSON.stringify([t.kick,t.bass.map(b=>[b.s,b.p]),t.chords.map(c=>[c.s,c.n]),t.lead&&t.lead.steps,t.speech,t.artist,t.title,t.percPat,t.prc2Pat]);
  // ---------- C1: the night motif ----------
  state.nightMotif=[0,3,7,10];
  let bad1=0, n1=0;
  for(let i=0;i<400;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:120,energy:6,style:STYLE_NAMES[i%STYLE_NAMES.length],nightQuote:true});
    const code=trackCode(t); n1++;
    state.nightMotif=[0,5,7,12];                       // the night moves on
    const back=parseTrackCode(code); back.seed=t.seed;
    if(sig(composeTrack(back))!==sig(t)) bad1++;
    state.nightMotif=[0,3,7,10];
  }
  console.log('C1  '+n1+' motif-quoting tracks, code saved, the motif of the night then CHANGED, code replayed');
  must('every one comes back as it was', bad1===0, bad1+' came back different');
  const t1=composeTrack({seed:7,camelot:5,bpm:124,energy:6,style:'trance',nightQuote:true});
  const p1=parseTrackCode(trackCode(t1));
  must('the motif is written into the code', !!p1&&JSON.stringify(p1.nightMotif)===JSON.stringify(t1.nightMotif), 'the track carried '+JSON.stringify(t1.nightMotif)+', its code says '+JSON.stringify(p1&&p1.nightMotif));
  // ---------- C2: the opener speechBoost ----------
  let bad2=0;
  for(let i=0;i<100;i++){
    const t=composeTrack({seed:(i*7919+3)>>>0,camelot:8,bpm:124,energy:4,style:'deep minimal',speechBoost:true});
    const back=parseTrackCode(trackCode(t)); back.seed=t.seed;
    if(sig(composeTrack(back))!==sig(t)) bad2++;
  }
  console.log('');
  console.log('C2  100 opening-track seeds (speechBoost:true), encode -> decode -> recompose');
  must('every one comes back as it was', bad2===0, bad2+' came back different (the review measured 40 before)');
  // ---------- C3: the corpus fingerprint, one change at a time ----------
  const fresh=()=>{ WV_STAMP=null; return wvStamp(); };
  const before=fresh();
  const changed=(what,poke,undo)=>{ poke(); const s9=fresh(); undo(); const back9=fresh(); return {s9,back9,what}; };
  const L=WAIVOPS.tech, p0=L.kick.p[0], v0=L.lane.kick.vel[3], t0=L.kick.top[0][0][7];
  const C3=[
    changed('one probability changed', ()=>{ L.kick.p[0]=p0+.05; }, ()=>{ L.kick.p[0]=p0; }),
    changed('one velocity changed', ()=>{ L.lane.kick.vel[3]=(v0===.5?.6:.5); }, ()=>{ L.lane.kick.vel[3]=v0; }),
    changed('one pattern step changed', ()=>{ L.kick.top[0][0][7]=t0?0:1; }, ()=>{ L.kick.top[0][0][7]=t0; })];
  console.log('');
  console.log('C3  the corpus fingerprint (baseline '+before+')');
  C3.forEach(c=>must(c.what, c.s9!==before&&c.back9===before, c.s9+(c.s9!==before?'  detected':'  unchanged -- the bug')+', and back to '+c.back9+' when undone'));
  // ---------- C4: back-compatibility ----------
  console.log('');
  const c3=trackCode(t1);
  /* A GENUINE legacy code, built field by field rather than by truncating a modern one (v1.368): since v1.32x
     trackCode returns a TC8 recipe whenever the track carries one, and a blind prefix swap produced a string that
     was neither. TC2 is: seed, style, camelot, bpm, energy, persona, mixB, mixW, flags, corpus stamp -- and no
     motif field, which is the whole point. */
  const tc2='TC2:'+[(t1.seed>>>0).toString(36),STYLE_NAMES.indexOf(t1.genre),t1.camelot,
    t1.bpm,Math.round(t1.energy),0,'','',2,wvStamp()].join('.');
  const p2=parseTrackCode(tc2), p3=parseTrackCode(c3);
  console.log('C4  old codes still parse');
  must('a current code carries its motif', !!p3&&JSON.stringify(p3.nightMotif)===JSON.stringify(t1.nightMotif)&&!p3.motifMissing, 'motif '+JSON.stringify(p3&&p3.nightMotif)+', missing-flag '+!!(p3&&p3.motifMissing));
  must('a TC2 parses and says it cannot name one', !!p2&&p2.nightMotif==null&&p2.motifMissing===true, 'motif '+JSON.stringify(p2&&p2.nightMotif)+', missing-flag '+!!(p2&&p2.motifMissing)+' (reported, not silently replayed)');
  must('a TC1 still parses', !!parseTrackCode('TC1:1.2.5.124.5.0..'));
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
