require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE MOTION AS IT PLAYS (review-v1.488.md, N11 and H10).
   N11: the played plan kept homecomings that do nothing -- where the MOTION knob leaves out the move a section brings
   home, the part is already home -- 10.6% of the moves played at the default, 34.8% at 100%, 49.7% at 50% (424
   records, v1.489), each drawn and hovered as "x1.00"; and the labels and hovers stated the plan, not what plays: the
   chord level, which yields to the chord lane's shared headroom, was overstated by more than 1 dB on 41% of its moves.
   H10: the chord echo's guard stepped its gains at the bar while the chord level glides into it (0.6 s), and the chord
   bus lowpass between the two guards -- +2.1 dB at its corner at rest (Q 1.2), +4.6 at a closed groove -- was
   counted nowhere.
     1  no played homecoming starts at home, at any knob; the record's own plan keeps them (playback, not composition);
     2  a chord level move's hover and its drawn label say what plays, to the rounding;
     3  the echo guard's gains glide with the chord level's own time constant, and its margin carries the bus
        lowpass's peak above the resting one it was measured over (+2.4 dB under a closed groove). */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<4000) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const styles=Object.keys(STYLES), recs=[];
  for(let i=0;i<212;i++) recs.push(composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:110+(i%50),energy:1+(i%9),style:styles[i%styles.length],personaIdx:i%3,producerIdx:i%5}));

  console.log('1  homecomings that move something');
  { const snap=recs.map(t=>JSON.stringify(t.music&&t.music.motion)), res=[];
    let composedHomes=0, playedHomes=0;
    for(const A of [.5,1,2]){ state.motionAmt=A; let moves=0, noop=0;
      for(const tr of recs){ const M=musicMotionPlan(tr); if(!M) continue;
        for(const ms of M) for(const m of ms.motions||[]){ moves++; if(m.home&&Math.abs(Math.log2(motionDepth(m.kind,m.to)/motionDepth(m.kind,m.from)))<.02) noop++; if(A===2&&m.home) playedHomes++; } }
      res.push([A,noop,moves]); }
    for(const tr of recs){ const M=tr.music&&tr.music.motion; if(M) for(const sc of M.sections) for(const m of sc.motions||[]) if(m.home) composedHomes++; }
    state.motionAmt=MOTION_AMT_DEFAULT;
    must('1  no played homecoming starts at home', res.every(r=>r[1]===0), res.map(r=>Math.round(r[0]*100)+'%: '+r[1]+' of '+r[2]).join(', ')+' (v1.489 on 424 records: 49.7%, 34.8%, 10.6% of the moves)');
    must('1  ...and the record\\u2019s own plan is what it was: playing it changes nothing in it', recs.every((t,i)=>JSON.stringify(t.music&&t.music.motion)===snap[i])&&composedHomes>=playedHomes, composedHomes+' homecomings in the plans, '+playedHomes+' played at the default'); }

  console.log('');
  console.log('2  a chord level move says what plays');
  { state.motionAmt=MOTION_AMT_DEFAULT;
    const fmt=r=>(r>=1?'+':'')+(20*Math.log10(r)).toFixed(1);
    let n=0, hoverOff=0, labelOff=0, worst=0; const ex=[];
    const TXT=[]; const ctx=new Proxy({},{get:(t,k)=>k==='fillText'?(s=>{ TXT.push(String(s)); }):k==='measureText'?(()=>({width:10})):(()=>{}),set:()=>true});
    const ce=document.createElement; document.createElement=t=>t==='canvas'?{width:0,height:0,style:{},getContext:()=>ctx}:ce(t);
    try{ for(const tr of recs){ const MS=musicMotionPlan(tr)||[]; if(!MS.some(ms=>(ms.motions||[]).some(m=>m.kind==='chordGain'))) continue;
        TXT.length=0; try{ arrBuild(tr,1200,null); }catch(e){}
        MS.forEach((ms,si)=>(ms.motions||[]).forEach(m=>{ if(m.kind!=='chordGain') return; n++;
          const b0=ms.start+m.start*ms.bars, b1=Math.min(ms.start+m.end*ms.bars,ms.start+ms.bars)-1e-4;
          const v0=musicMotionValue(tr,b0,'chordGain'), v1=musicMotionValue(tr,Math.max(b0,b1),'chordGain'), played=20*Math.log10(v1/v0);
          const home=Math.abs(Math.log2(v1))<.05&&Math.abs(Math.log2(v0))>=.05;
          const hv=motionMoveText(tr,si,m), hm=hv.match(/([+-]?[0-9.]+) dB/), said=hm?+hm[1]:null;
          if(!home&&(said==null||Math.abs(said-played)>.051)){ hoverOff++; worst=Math.max(worst,said==null?99:Math.abs(said-played)); if(ex.length<2) ex.push('says '+(said==null?'?':said)+', plays '+played.toFixed(1)); }
          const want=home?'0 dB':fmt(v1/v0)+'dB';
          if(!TXT.some(s=>s===want||s.slice(-want.length-1)===' '+want)) labelOff++; })); } }
    finally{ document.createElement=ce; }
    must('2  every hover states the played level', n>40&&hoverOff===0, hoverOff+' of '+n+' chord level moves off by more than the rounding'+(ex.length?' ('+ex.join('; ')+')':'')+' (v1.489 here: 34 of 198, up to 2.7 dB)');
    must('2  ...and every drawn label', n>40&&labelOff===0, labelOff+' of '+n+' labels not the played size (v1.489 here: 34 of 198)'); }

  console.log('');
  console.log('3  the echo guard and the chord level');
  { const d=decks[0], A=d.audio; let tr=null;
    for(let i=0;i<300&&!tr;i++){ const t9=composeTrack({seed:(i*2654435761+13)>>>0,style:['tech house','micro house','soul house'][i%3],camelot:5,bpm:124,energy:5}); if(t9.chords.length&&t9.music&&t9.music.motion) tr=t9; }
    let FORCE=null; const mmv=musicMotionValue; musicMotionValue=function(t,b,k){ return FORCE?(FORCE[k]!=null?FORCE[k]:1):mmv.apply(this,arguments); };
    loadDeck(0,tr); transport.running=true; state.primary=0; d.xGain=1;
    const bar=12, when=AC.currentTime+.1; d.barCache=barMutations(tr,bar); d.barCache.bar=bar;
    FORCE={}; onBar(d,bar,when); onBar(d,bar+1,when+2); FORCE=null; musicMotionValue=mmv;
    const last=(p,m)=>{ for(let i=p.ev.length-1;i>=0;i--) if(!m||p.ev[i][0]===m) return p.ev[i]; return null; };
    const pre=last(A.cEchoPre.gain), post=last(A.cEchoPost.gain), mk=last(A.cMk.gain,'setTargetAtTime'), q=last(A.cLp.Q,'setTargetAtTime');
    must('3  the echo guard glides with the chord level', !!pre&&!!post&&!!mk&&pre[0]==='setTargetAtTime'&&post[0]==='setTargetAtTime'&&pre[3]===mk[3]&&post[3]===mk[3], pre?(pre[0]+(pre[3]!=null?' tau '+pre[3]:'')+', cMk tau '+(mk?mk[3]:'-')+' (v1.489: a step at the bar)'):'-');
    const pkDb=q9=>{ const Q=Math.pow(10,q9/20); return Q>Math.SQRT1_2?20*Math.log10(Q/Math.sqrt(1-1/(4*Q*Q))):0; };
    const want=Math.max(0,pkDb(q?q[1]:1.2)-pkDb(1.2)), got=pre?20*Math.log10(pre[1]/A.cMk.base):NaN;
    must('3  ...the two exact reciprocals at rest', !!pre&&!!post&&Math.abs(pre[1]*post[1]-1)<1e-12, pre&&post?(pre[1]*post[1]).toFixed(12):'-');
    must('3  at rest the margin is the bar\\u2019s resonance above the resting one', Math.abs(got-want)<.01, 'the margin '+(isFinite(got)?got.toFixed(2):'-')+' dB, the bus at Q '+(q?q[1].toFixed(2):'-')+' dB: '+want.toFixed(2)+' over the resting 1.2');
    /* the groove closed: the bus's resonance rises to about 4 dB and the echo's guard counts what it adds */
    loadDeck(0,tr); const bar2=bar+4; d.barCache=barMutations(tr,bar2); d.barCache.bar=bar2;
    FORCE={grooveFilter:.06}; musicMotionValue=function(t,b,k){ return FORCE?(FORCE[k]!=null?FORCE[k]:1):mmv.apply(this,arguments); }; onBar(d,bar2,when+20); FORCE=null; musicMotionValue=mmv;
    const pre2=last(A.cEchoPre.gain), q2=last(A.cLp.Q,'setTargetAtTime'), want2=Math.max(0,pkDb(q2?q2[1]:1.2)-pkDb(1.2)), got2=pre2?20*Math.log10(pre2[1]/A.cMk.base):NaN;
    must('3  ...under a closed groove, over the bus lowpass\\u2019s peak', want2>1.5&&Math.abs(got2-want2)<.01, 'the bus at Q '+(q2?q2[1].toFixed(2):'-')+' dB, its peak '+want2.toFixed(2)+' dB over the resting one; the margin '+(isFinite(got2)?got2.toFixed(2):'-')+' dB (v1.489: 0)'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
