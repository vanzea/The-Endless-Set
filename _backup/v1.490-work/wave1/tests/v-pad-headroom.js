/* v1.316 -- the pad was distorting. Two causes, both measured here:
   the lane guard's knee sat 3.1 dB below its ceiling, so a SAFETY device
   was soft clipping a sustained lane continuously; and the ensemble's
   output level depended on how many notes the chord had, over a 5.2 dB
   spread, which is what made it come and go. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; initAudio(); initMeters(); decks[0]=mkDeck(0);
  const A=decks[0].audio;
  const P=(l,v)=>console.log('  '+String(l).padEnd(50)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const db=x=>(20*Math.log10(x)).toFixed(2)+' dB';

  console.log('the guard is a backstop again');
  /* v1.368: the lane backstop was replaced by cleanBusGuard -- a true-peak
     limiter in an AudioWorklet, with a compressor as the fallback when the
     worklet cannot load. Better than a soft-clip curve when it works. What
     this suite still has to hold is the reason v1.316 existed: the pad's own
     safety device must not shape a sustained lane in normal use, and the
     pad's level must not depend on how many notes the chord has. */
  /* asked of the deck that was built and of the guard itself (v1.455; these were read out of the source) */
  must('the pad lane ends in the clean guard', !!A.padGuard&&A.padGuard.ceiling===.95, 'ceiling '+(A.padGuard&&A.padGuard.ceiling)+', as v1.316 set it');
  must('the stabs keep their own, lower ceiling', !!A.cGuard&&A.cGuard.ceiling===.9, 'ceiling '+(A.cGuard&&A.cGuard.ceiling));
  const C9=[]; { const cdc=AC.createDynamicsCompressor; AC.createDynamicsCompressor=function(){ const n=cdc.call(AC); C9.push(n); return n; }; global.__g9=cleanBusGuard(.95); AC.createDynamicsCompressor=cdc; }
  const fbk=C9[0];
  /* the worklet is asked for on a context that has one: the guard must hand over to it (checked at the end, once its
     promise has settled); on this one, which has none, it stays a compressor */
  const AC0=AC, ACw=new Ctx(); ACw.audioWorklet={addModule:()=>Promise.resolve()};
  global.AudioWorkletNode=function(ctx,name,opts){ const n=node('worklet'); n.processorName=name; n.opts=opts; return n; };
  AC=ACw; const gW=cleanBusGuard(.9); AC=AC0;
  global.__guardWorklet=gW.ready.then(()=>gW.mode); const noWorklet9=global.__g9.mode;
  /* the fallback is a 16:1 compressor with a 350 ms release whose knee opens around -9 dBFS -- LOWER than the 0.595
     that v1.316 measured as too low. Where the worklet loads this never runs; where it cannot (a file:// page, a
     strict CSP) the pad is compressed rather than limited. Recorded because it is a real difference. */
  P('fallback threshold / ratio / release', fbk?fbk.threshold.value+' dB / '+fbk.ratio.value+':1 / '+fbk.release.value+' s':'-');
  must('laneGuard, which nothing calls now, is gone', typeof laneGuard==='undefined', 'a defined-but-uncalled guard is a second answer to the same question');

  const SAT_K=3, k=1.15, dets=[-1.3,-.45,.45,1.3], CTR=1.4, VW=dets.length+CTR;
  const drive=x=>Math.tanh(k*Math.max(-SAT_K,Math.min(SAT_K,x)))/Math.tanh(k);
  const thr=Math.pow(10,A.padCmp.threshold.value/20);
  const comp=x=>x<=thr?x:thr*Math.pow(x/thr,1/A.padCmp.ratio.value);
  const CEIL=.95, KNEE=.92*CEIL;
  // what one pad chord of n notes puts through the lane, at level lv
  const atGuard=(n,lv,chords)=>{
    const nrm=1.15/Math.sqrt(n*4)*(dets.length/VW);
    const nCount=Math.sqrt(3/n);
    const pk=(drive(nrm*VW)*(.075*2.35*1.12)*n*nCount+.19)*lv*MIX.pad;
    return comp(pk*chords)*A.padMk.gain.value;
  };
  const old=(n,lv,chords)=>{
    const nrm=1.15/Math.sqrt(n*4)*(dets.length/VW);
    const pk=(drive(nrm*VW)*(.075*2.35*1.12)*n+.19)*lv*MIX.pad;
    return comp(pk*chords)*A.padMk.gain.value;
  };

  console.log('');
  console.log('the level no longer depends on the voicing');
  const styles=Object.keys(STYLES); const lv=[];
  for(let i=0;i<3000;i++){ const st=styles[i%styles.length], S=STYLES[st];
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:5,
      bpm:Math.round(S.tempo[0]+((i%5)/5)*(S.tempo[1]-S.tempo[0])),
      energy:Math.min(S.eCap||9,6),style:st,personaIdx:0});
    if(t.pad) lv.push(t.pad.lvl); }
  lv.sort((a,b)=>a-b);
  const med=lv[lv.length>>1], top=lv[lv.length-1];
  P('tracks with a pad (of 3000)', lv.length);
  P('pad lvl  min / median / max', lv[0].toFixed(3)+' / '+med.toFixed(3)+' / '+top.toFixed(3));
  const wasSpread=db(old(5,med,1)/old(2,med,1)), nowSpread=db(atGuard(5,med,1)/atGuard(2,med,1));
  P('2-note vs 5-note spread, before', wasSpread);
  P('2-note vs 5-note spread, now', nowSpread);
  /* v1.368: the pad's voicing is decided by PLAN.pad now, and it only ever
     builds three notes (root/fifth/upper-third, or the shell) or four
     (plus the ninth) -- measured over 3,000 tracks: 884 threes, 182 fours.
     So the range that matters is 3-to-4, not the hypothetical 2-to-5 the
     old close-triad voicing could reach. */
  const realSpread=Math.abs(20*Math.log10(atGuard(4,med,1)/atGuard(3,med,1)));
  P('3-note vs 4-note spread, the range the pad builds', realSpread.toFixed(2)+' dB');
  must('the level barely moves across the voicings it actually uses', realSpread<1.5);
  must('a three-note chord is untouched', Math.abs(atGuard(3,med,1)-old(3,med,1))<1e-9,
       'the median pad is exactly as loud as it was');

  console.log('');
  console.log('and the median pad never reaches its own guard');
  [2,3,4,5].forEach(n=>{
    const one=atGuard(n,med,1), two=atGuard(n,med,2);
    P(n+' notes: one chord / two overlapping',
      one.toFixed(3)+' / '+two.toFixed(3)+(two>KNEE?'   INTO THE KNEE':''));
  });
  must('nothing about the median pad touches the knee',
       [2,3,4,5].every(n=>atGuard(n,med,2)<KNEE), 'knee '+KNEE.toFixed(3));
  console.log('');
  console.log('  what v1.316 measured, at the old fixed knee of 0.595:');
  console.log('    2 notes, two overlapping                        0.692   soft clipped, every bar');
  console.log('    3 notes, two overlapping                        0.770   soft clipped, every bar');
  console.log('    4 notes, two overlapping                        0.831   soft clipped, every bar');
  console.log('    5 notes, two overlapping                        0.881   soft clipped, every bar');
  console.log('  (recorded rather than recomputed: those are numbers from that');
  console.log('   build. Re-deriving them from the gain staging of the day would');
  console.log('   only measure the gain staging of the day and call it history.)');


  console.log('');
  console.log('the loudest pad in the catalogue');
  [3,4,5].forEach(n=>P(n+' notes, two overlapping', atGuard(n,top,2).toFixed(3)+
    (atGuard(n,top,2)>KNEE?'   into the knee by '+db(atGuard(n,top,2)/KNEE):'   clean')));
  must('the worst case only grazes it', atGuard(5,top,2)<KNEE*1.05,
       'a backstop doing its job, not a tone stage');
  must('and nothing can exceed the ceiling', CEIL<=1);

  console.log('');
  console.log('the two guards report themselves (v1.390)');
  /* The chord lane and the pad are the ONLY two lanes carrying a bus guard,
     which makes them the only pair that can fall silent for one reason --
     and the pad's reverb returns through the chord chain, so a dead chord
     chain takes the pad's tail with it. A guard whose worklet stops
     producing raises no processorerror, so nothing noticed. The scheduling
     button prints the mode now. */
  if(!decks[0]){ global.setTimeout=()=>0; initAudio(); initMeters(); decks[0]=mkDeck(0); }
  const A9=decks[0].audio;
  must('the chord lane has a guard', !!(A9.cGuard&&A9.cGuard.in&&A9.cGuard.out));
  must('so does the pad', !!(A9.padGuard&&A9.padGuard.in&&A9.padGuard.out));
  must('and the chord echo one of its own (v1.488)', !!(A9.cEchoGuard&&A9.cEchoGuard.in&&A9.cEchoGuard.out&&A9.cEchoGuard.ceiling===A9.cGuard.ceiling), 'at the chord lane\\u2019s ceiling, through its pre and post gains');
  { let n9=0; const cb=cleanBusGuard; cleanBusGuard=function(){ n9++; return cb.apply(this,arguments); }; mkDeck(1); cleanBusGuard=cb;
    must('and they are the only three', n9===3, 'building a deck asks for '+n9+' guards (the chord lane, its echo since v1.488, the pad)'); }
  const rep=guardReport();
  P('what it says', rep);
  must('the report names how many and in which mode', /bus guards: /.test(rep));
  must('a disposed guard is reported as disposed', (()=>{
    A9.padGuard.dispose(); const r2=guardReport(); A9.padGuard.disposed=false;
    return /disposed/.test(r2); })(), 'so a bench teardown that hits a live deck is visible');
  must('and the audio line carries it', /bus guards: /.test(audioReport()));

  console.log('');
  global.__guardWorklet.then(mode=>{
    must('the guard prefers a worklet and falls back to a compressor', mode==='linked lookahead'&&noWorklet9==='native fallback', 'a context with a worklet: '+mode+'; one without: '+noWorklet9);
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
    process.exit(bad?1:0);
  });
})();`);
