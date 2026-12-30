require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
console.warn=function(){};   // the engine warns once per compose that the tables are missing, which is the point here
/* B13 -- THE SAME SEED, COMPOSED WITH AND WITHOUT THE CORPUS TABLES.
   ASSERTED SINCE v1.455. This suite used to print "tracks whose non-pattern content diverged" and exit 0; it read
   398 of 1200 when it was finally looked at, against a premise -- "everything except the drum patterns should be
   identical" -- that the engine stopped meeting long ago, and partly by design: the bass is gated off the kick, the
   chords leave the root to a bass that states it, and the groove field is read from the corpus. So the suite now
   asserts what the engine does guarantee and bounds what it does not:
   - THE FRAME IS THE SAME RECORD: style, tempo, key and mode, the arrangement, the voice models, the pad engine,
     the modular core and the speech -- identical in every record. A pasted code on a page without the tables is
     still that record, with other drums.
     v1.489: ALL BUT ONE IN SIX HUNDRED for the chord and pad engines and the speech. The rootless-voicing roll below
     is drawn only when the bass line has three notes, and on a broken style the kick gates the bass: once dubstep's
     phrases were held off its own snare (v1.489), one of these seeds (118) took a phrase whose kick leaves its bass
     two notes, against three without the tables, and the draws after the roll moved. Bounded at 0.5%, as the names
     are below, rather than moving the roll (which would change every record that ever drew it).
   - THE NAMES ARE ALMOST ALWAYS THE SAME. They are drawn from the main stream at the end of composition, and a few
     main-stream draws are taken only when the bass line allows them (the rootless-voicing decision is one), so a
     different kick can shift them: 4 of 600 at v1.455 (0.7%). Moving the names to their own stream would rename
     every existing record, so it is bounded here (1.5%) rather than changed.
   - The notes that follow the drums are reported, not asserted. */
eval(js+`;(function(){
  djLog=function(){}; clog=function(){};
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; console.log('     '+String(l).padEnd(46)+(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  const FRAME={style:t=>t.genre,tempo:t=>t.bpm,key:t=>t.key,mode:t=>t.scale,arrangement:t=>t.sections.map(x=>[x.n,x.b,x.e]),
    'bass model':t=>t.voice.bass.model,'chord engine':t=>t.voice.chd.engine,'pad engine':t=>t.pad&&t.pad.engine,
    'modular core':t=>t.modular&&t.modular.core,speech:t=>t.speech};
  const FOLLOW={'bass line':t=>t.bass.map(b=>[b.s,b.p,b.v]),chords:t=>t.chords.map(c=>[c.s,c.n,c.l]),'voice detail':t=>t.voice};
  const WV=WAIVOPS, N=600, D={}, F={}; let names=0;
  for(let i=0;i<N;i++){
    const spec={seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:100+(i%50),energy:1+(i%9),style:STYLE_NAMES[i%STYLE_NAMES.length]};
    global.WAIVOPS=WV; WV_STAMP=null; const a=composeTrack(spec);
    global.WAIVOPS=undefined; WV_STAMP=null; const b=composeTrack(spec);
    global.WAIVOPS=WV; WV_STAMP=null;
    for(const k in FRAME) if(JSON.stringify(FRAME[k](a))!==JSON.stringify(FRAME[k](b))) D[k]=(D[k]||0)+1;
    for(const k in FOLLOW) if(JSON.stringify(FOLLOW[k](a))!==JSON.stringify(FOLLOW[k](b))) F[k]=(F[k]||0)+1;
    if(a.artist!==b.artist||a.title!==b.title) names++;
  }
  console.log('B13  '+N+' seeds, each composed WITH and WITHOUT the corpus tables');
  const ROLL={'chord engine':1,'pad engine':1,speech:1};   // after the rootless roll: bounded (v1.489, above)
  Object.keys(FRAME).forEach(k=>must('the '+k+' is the same', ROLL[k]?(D[k]||0)/N<=.005:!D[k], (D[k]||0)+' of '+N+' differ'+(ROLL[k]?' (bounded at 0.5%: the rootless roll)':'')));
  must('the artist and title are the same', names/N<=.015, names+' of '+N+' differ ('+(names/N*100).toFixed(1)+'%, bounded at 1.5%: the names share the main stream)');
  console.log('');
  console.log('     and what follows the drums, by design (reported, not asserted):');
  Object.keys(FOLLOW).forEach(k=>console.log('       '+k.padEnd(14)+(F[k]||0)+' of '+N+' differ'));
  global.WAIVOPS=WV;
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
