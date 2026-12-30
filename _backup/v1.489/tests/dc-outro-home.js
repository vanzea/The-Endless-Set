require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.489 -- THE OUTRO COMES HOME (review-v1.488.md, H2; the ninth of its ten). A frame takes no moves, so the outro
   inherited the last peak's raised state and played it through the bars the DJ blends over: at the MOTION default the
   kick tone sat at x1.81 at the outro's last bar (median; 81% of records away from home), the percussion and hats
   raised on about half, the chord filter at x5 on 61%. The closing frame now brings every kind home over its first
   8 bars, as a return does over its own first phrase. At the MOTION default, over records of every style:
     1  at the outro's last bar every kind is home (within 7%) on nearly every record;
     2  the homecoming starts where the outro starts -- no jump at the boundary, the peak keeps its climax to its
        last bar -- and is a ramp of 8 bars (all of a shorter outro);
     3  it spends no budget: the outro still draws no move of its own. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  state.motionAmt=MOTION_AMT_DEFAULT;
  const ST=Object.keys(STYLES), KINDS=Object.keys(MOTION_KINDS);
  let n=0, homeAll=0, jump=0, ramps=0, rampOk=0, drawn=0; const away={}; KINDS.forEach(k=>away[k]=0);
  for(let i=0;i<212;i++){ const st=ST[i%ST.length];
    const tr=composeTrack({seed:(i*7919+13)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(i%6)});
    const S=tr.sections, L=S[S.length-1], M=tr.music&&tr.music.motion; if(!M||L.purpose!=='frame') continue; n++;
    let a0=0; for(let k=0;k<S.length-1;k++) a0+=S[k].b;
    const last=a0+L.b-1, ms=M.sections[S.length-1];
    let all=true;
    for(const k of KINDS){ const v=ms.stateOut[k]; if(Math.abs(Math.log2(v||1))>.1){ away[k]++; all=false; } }
    if(all) homeAll++;
    for(const m of ms.motions){ if(!m.home){ drawn++; continue; } ramps++;
      const bars=(m.end-m.start)*L.b; if(m.start===0&&Math.abs(bars-Math.min(8,L.b))<.01) rampOk++;
      const prevOut=M.sections[S.length-2].stateOut[m.kind];   // where the section before left it: the peak, to its last bar
      if(Math.abs(Math.log2((m.from||1)/(prevOut||1)))>1e-6) jump++; } }
  const worst=KINDS.map(k=>[k,away[k]]).sort((a,b)=>b[1]-a[1])[0];
  console.log('1  the outro\\u2019s last bar ('+n+' records)');
  must('1  every kind home on nearly every record', homeAll/n>=.97, homeAll+' of '+n+' (the most away: '+worst[0]+' on '+worst[1]+'; v1.488: the kick tone on 81%)');
  console.log('');
  console.log('2  the homecoming');
  must('2  it starts where the outro starts, without a jump', ramps>200&&jump===0, ramps+' homecomings, '+jump+' with a step at the boundary');
  must('2  ... and ramps over 8 bars (all of a shorter outro)', rampOk===ramps, rampOk+' of '+ramps);
  console.log('');
  console.log('3  the outro still draws nothing of its own');
  must('3  no drawn move in an outro', drawn===0, drawn+' drawn moves');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
