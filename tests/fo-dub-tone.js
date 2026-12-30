require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.507 -- THE DUB ECHO TELLS THE STORY (Endless_Set_Musical_Review.md, 3 "Dub techno as a test of restraint"). DUB_TONE, on: over
   the plan's own 16 bars the tone of the chord delay's return moves -- bars 1-8 the dark loop's lowpass goes 2400 -> 1500 Hz, bars 9-12 a
   saturated copy of the return (highpassed at 180 Hz) rises, bars 13-16 the loop opens to 2200 and one stab is withheld where the plan has
   no gap there, bar 17 the opening tone -- and the feedback gain, the ring limits, the stabs, the bass and the plan are untouched.
     1  the arc itself (dubToneAt): the opening tone, the darkening, the saturation, the opening out, and bar 17 = bar 1
     2  the graph: the saturated branch exists on every deck, is silent at rest, and is highpassed above the bass
     3  played through the scheduler, a dub techno record: the loop's lowpass and the saturation follow the arc bar by bar, and bar 17 is bar 1
     4  the exposed gap: a plan with no gap in bars 13-16 gets one (and a plan that has one gets no second); the return lifts there
     5  the controls: the feedback gain is the same on or off; a record that is not dub techno never moves the delay; switched off, nothing moves
   Fails on v1.506 (no DUB_TONE). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(86)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const near=(a,b,e)=>Math.abs(a-b)<=(e||1e-6);
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  console.log('1  the arc');
  const a0=dubToneAt(0), a7=dubToneAt(7), a8=dubToneAt(8), a11=dubToneAt(11), a12=dubToneAt(12), a15=dubToneAt(15), a16=dubToneAt(16);
  must('1  bar 1: the opening tone, no saturation', near(a0.hz,2400)&&a0.sat===0, a0.hz+' Hz');
  must('1  bars 1-8 darken, monotone, and carry no saturation', [0,1,2,3,4,5,6,7].every(r=>dubToneAt(r).sat===0&&(r===0||dubToneAt(r).hz<dubToneAt(r-1).hz))&&near(a7.hz,1500), '2400 -> '+a7.hz.toFixed(0));
  must('1  bars 9-12 hold the dark loop and raise the saturation to its top', near(a8.hz,1500)&&near(a11.hz,1500)&&a8.sat>0&&near(a11.sat,.35)&&dubToneAt(9).sat>a8.sat&&dubToneAt(10).sat>dubToneAt(9).sat, a8.sat.toFixed(3)+' .. '+a11.sat.toFixed(3));
  must('1  bars 13-16 open the loop and let the saturation fall', near(a12.hz,1500)&&near(a15.hz,2200)&&a15.sat<a12.sat&&a15.sat>0, a12.hz+' -> '+a15.hz+' Hz');
  must('1  bar 17 is bar 1', near(a16.hz,a0.hz)&&a16.sat===a0.sat);
  must('1  never above the opening tone, never below the dark floor', Array.from({length:16},(_,r)=>dubToneAt(r)).every(v=>v.hz<=2400+1e-6&&v.hz>=1500-1e-6));
  console.log('');
  console.log('2  the graph');
  const A=decks[0].audio;
  must('2  the deck carries the saturated branch and the loop filter', !!(A.cdSat&&A.cpp&&A.cpp.dark), 'cdSat '+!!A.cdSat+', dark '+!!(A.cpp&&A.cpp.dark));
  must('2  silent at rest', A.cdSat.gain.value===0&&near(A.cpp.dark.frequency.value,2400), 'gain '+A.cdSat.gain.value+', loop '+A.cpp.dark.frequency.value);

  console.log('');
  console.log('3  played');
  function run(spec,bars,on,sampler){
    DUB_TONE.on=on; const tr=composeTrack(spec); const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=spec.bpm;
    const stepDur=60/spec.bpm/4, out=[];
    try{ for(let i=0;i<bars*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*stepDur,stepDur); }catch(e){ d.step++; }
        if(i%16===15) out.push(sampler(d,tr,Math.floor(i/16))); } }
    finally{ DUB_TONE.on=true; }
    return {tr,out};
  }
  const base={seed:7,style:'dub techno',bpm:122,camelot:8,energy:4,producerIdx:0,personaIdx:0};
  let spec=null; for(let k=0;k<200&&!spec;k++){ const sp={...base,seed:(k*2654435761+7)>>>0}; const t=composeTrack(sp); if(dubToneOn(t)&&!t.riff) spec=sp; }
  must('3  a dub techno record with a plan is found', !!spec&&composeTrack(spec).genre==='dub techno');
  const S=(d,tr,b)=>({b,hz:d.audio.cpp.dark.frequency.value,sat:d.audio.cdSat.gain.value,cw:d._cwetBar,rel:phraseAt(tr,b).rel%16});
  const R=run(spec,34,true,S);
  P('first bars (bar: rel, loop Hz, saturation)', R.out.slice(0,3).map(x=>x.b+':'+x.rel+','+x.hz.toFixed(0)+','+x.sat.toFixed(2)).join('  '));
  const lastOf=r=>R.out.find(x=>x.rel===r&&x.b>=0);
  const ok1=R.out.filter(x=>x.b<30&&x.b>=1).every(x=>{ const e=dubToneAt(x.rel); return near(x.hz,e.hz,e.hz*.02)&&near(x.sat,e.sat,.02); });
  must('3  the loop and the saturation read the arc on every bar (to the glide)', ok1, R.out.length+' bars sampled');
  const dark=R.out.filter(x=>x.rel===7)[0], opn=R.out.filter(x=>x.rel===0&&x.b>=16)[0];
  must('3  bar 8 is darker than bar 1, and bar 17 is back to the opening tone', !!dark&&!!opn&&dark.hz<1600&&opn.hz>2300, (dark&&dark.hz.toFixed(0))+' -> '+(opn&&opn.hz.toFixed(0)));
  console.log('');
  console.log('4  the exposed gap');
  let noGap=null, withGap=null, noGapSpec=null;
  for(let k=0;k<300&&(!noGap||!withGap);k++){ const sp={...base,seed:(k*40503+11)>>>0}; const t=composeTrack(sp); if(!dubToneOn(t)) continue;
    const has=t.dubPlan.gaps.some(g=>g>=12&&g<=15); if(has&&!withGap) withGap=t; if(!has&&!noGap){ noGap=t; noGapSpec=sp; } }
  must('4  both kinds of plan are found', !!noGap&&!!withGap);
  if(noGap){ const rels=[...Array(16).keys()].filter(r=>dubToneExposeGap(noGap,r)); P('a plan with gaps '+JSON.stringify(noGap.dubPlan.gaps)+' (cycle '+(noGap.stabEvery||1)+')','withheld on bars '+JSON.stringify(rels));
    must('4  a plan with no gap in 13-16 gets one, inside 13-16 (the pair on a stab cycle)', rels.length===((noGap.stabEvery>1)?2:1)&&rels.every(r=>r>=12&&r<=15)); }
  if(withGap) must('4  a plan with a gap there gets no second', [...Array(16).keys()].every(r=>!dubToneExposeGap(withGap,r)), JSON.stringify(withGap.dubPlan.gaps));
  if(noGapSpec){ const Q=run(noGapSpec,14,true,S), cw=r=>{ const x=Q.out.find(y=>y.rel===r); return x&&x.cw; };
    const lift=Q.tr.dubPlan.lift, rels=[...Array(16).keys()].filter(r=>dubToneExposeGap(Q.tr,r));
    must('4  played: the return is lifted on the withheld bar(s) by the square root of the lift, and not on the bar before', rels.every(r=>Math.abs(cw(r)/cw(11)-Math.sqrt(lift))<.05*Math.sqrt(lift))&&cw(11)>0, 'lift x'+lift.toFixed(2)+' (root '+Math.sqrt(lift).toFixed(2)+'), return '+rels.map(r=>(cw(r)/cw(11)).toFixed(2)).join('/')+' of bar 12'); }

  console.log('');
  console.log('5  the controls');
  const F=(d,tr,b)=>d.audio.cpp.fb.gain.value;
  const On=run(spec,20,true,F), Off=run(spec,20,false,F);
  must('5  the feedback gain is the same on or off, bar by bar', JSON.stringify(On.out)===JSON.stringify(Off.out), On.out.length+' bars');
  const Of=run(spec,20,false,S);
  must('5  switched off, the loop and the saturation never move', Of.out.every(x=>near(x.hz,2400)&&x.sat===0), Of.out.length+' bars');
  const other={seed:5,style:'deep minimal',bpm:124,camelot:8,energy:4,producerIdx:0,personaIdx:0};
  const Ot=run(other,20,true,S);
  must('5  a record that is not dub techno never moves the delay', Ot.out.every(x=>near(x.hz,2400)&&x.sat===0)&&!decks[0]._dubTone, composeTrack(other).genre);
  console.log(bad?('\\n  '+bad+' CHECK(S) FAILED'):'\\n  every check passed'); process.exit(bad?1:0);
})()`);
