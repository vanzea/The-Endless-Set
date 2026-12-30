/* v1.389 -- SEGMENT MOTION, WHERE IT CAN BE HEARD.
   From a listening report: "I don't hear them." The moves were real, were
   planned on every record and did reach the voices -- measured at +2.5 dB
   of percussion across a twenty-bar dub techno section. They were simply
   concentrated on the lanes that cannot be loud: the first move of any
   section with drums was filtered to the hat/perc/kick lanes, and the draw
   only ever saw the first three preferences, which for four of five
   producers are drum kinds. 83% of moves landed on the drums; the four
   kinds with real travel shared 13%. This suite holds the rebalance, and
   holds the bound that makes it safe: v1.374's per-kind limits still
   decide, so a hat is still a hat between 4.5 and 12 kHz.
   v1.460 ("the segment motion could be much more pronounced") widened them on
   purpose: a hat between 4.5 and 14 kHz, a level move on a hat to +3 dB and on
   the percussion to +5 dB. The bounds are still the authority; these checks
   hold the new ones. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)


eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(50)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const styles=Object.keys(STYLES), DRUM=new Set(['h','p','k']);
  const kc={}; let planned=0, drum=0, outside=0, firstDrum=0, firstAny=0, win=[];
  for(let i=0;i<400;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:(i%12)+1,bpm:120+(i%18),energy:4+(i%5),style:styles[i%styles.length],personaIdx:i%3,producerIdx:i%5});
    const M=t.music&&t.music.motion&&t.music.motion.sections; if(!M) continue;
    M.forEach(x=>{ (x.motions||[]).forEach((m,mi)=>{ planned++; kc[m.kind]=(kc[m.kind]||0)+1;
      const K=MOTION_KINDS[m.kind];
      if(DRUM.has(K.lane)) drum++;
      if(m.to<K.lim[0]-1e-9||m.to>K.lim[1]+1e-9) outside++;
      if(mi===0){ firstAny++; if(DRUM.has(K.lane)) firstDrum++; }
      win.push((m.end-m.start)*(x.bars||16));
    }); });
  }
  P('moves planned over 400 records', planned);
  console.log('');
  console.log('where they land');
  P('on the drums', (100*drum/planned).toFixed(0)+'%   (was 83%)');
  must('the drums no longer take four moves in five', drum/planned<.78, (100*drum/planned).toFixed(0)+'%');
  const big=['chordFilter','padFilter','bassFilter','drumLow'].reduce((s,k)=>s+(kc[k]||0),0);
  P('the four kinds with real travel', (100*big/planned).toFixed(0)+'%   (was 13%)');
  must('the audible kinds get drawn', big/planned>.18, (100*big/planned).toFixed(0)+'%');
  must('every kind is reachable', Object.keys(kc).length===Object.keys(MOTION_KINDS).length,
       Object.keys(kc).length+' of '+Object.keys(MOTION_KINDS).length+' drawn at least once');
  P('first move of a section, on the drums', (100*firstDrum/firstAny).toFixed(0)+'%   (was 100% wherever drums played)');
  must('the first move is no longer forced onto the drums', firstDrum/firstAny<.9, (100*firstDrum/firstAny).toFixed(0)+'%');
  /* the rank each move's kind holds in its own record's preference order (style first, then producer, then the
     rest): a weighting draws the front most and still reaches deep; a filter of three would cut the tail off */
  const RK={}; let rkN=0;
  for(let i=0;i<400;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:(i%12)+1,bpm:120+(i%18),energy:4+(i%5),style:styles[i%styles.length],personaIdx:i%3,producerIdx:i%5});
    const M=t.music&&t.music.motion&&t.music.motion.sections; if(!M) continue; const res=musicTrackRecipe(t);
    const prefs=[...new Set([...((res.motion&&res.motion.style)||[]),...((res.producerMotion&&res.producerMotion.preferred)||[]),...Object.keys(MOTION_KINDS)])];
    M.forEach(x=>(x.motions||[]).forEach(m=>{ if(m.home) return; const k=prefs.indexOf(m.kind); RK[k]=(RK[k]||0)+1; rkN++; })); }
  const rk0=RK[0]||0, deep=Object.keys(RK).filter(k=>+k>=3&&RK[k]>=50).length, beyond=Object.keys(RK).filter(k=>+k>=3).reduce((a,k)=>a+RK[k],0);
  must('and the producer order is a weighting, not a filter of three', Object.keys(RK).every(k=>RK[k]<=rk0)&&deep>=6&&beyond/rkN>.3,
       'its first choice is drawn most ('+rk0+' of '+rkN+'), and '+(100*beyond/rkN).toFixed(0)+'% of moves come from past the third');

  console.log('');
  console.log('how far, and the bound that keeps it musical');
  must('no move ends outside its own kind\\'s limits', outside===0, outside+' of '+planned);
  { let atLim=0, wide=0; const big4=['chordFilter','padFilter','bassFilter'];
    for(let i=0;i<400;i++){ const t=composeTrack({seed:(i*2654435761)>>>0,camelot:(i%12)+1,bpm:120+(i%18),energy:4+(i%5),style:styles[i%styles.length],personaIdx:i%3,producerIdx:i%5});
      const M=t.music&&t.music.motion&&t.music.motion.sections; if(!M) continue;
      M.forEach(x=>(x.motions||[]).forEach(m=>{ if(big4.indexOf(m.kind)<0||m.home) return; wide++; const K=MOTION_KINDS[m.kind]; if(Math.abs(m.to-K.lim[0])<1e-9||Math.abs(m.to-K.lim[1])<1e-9) atLim++; })); }
    must('the reach is applied and then clamped', MOTION_REACH>1&&atLim>0&&outside===0,
         'pushed past the draw, '+atLim+' of '+wide+' filter moves end on the limit of their kind -- and none beyond it'); }
  P('MOTION_REACH', MOTION_REACH);
  const hatLim=MOTION_KINDS.hatFilter.play||MOTION_KINDS.hatFilter.lim;   // the bounds it plays to (v1.487; its plan keeps its own, lim)
  P('a hat may still only travel', 'x'+hatLim[0]+' .. x'+hatLim[1]+' as it plays (planned inside x'+MOTION_KINDS.hatFilter.lim.join(' .. x')+'), and the renderer clamps it to 3.5-14 kHz (12 until v1.460; from 4.5 until v1.487: "the effect segment motions can be increased" -- a fuller hat, still a hat)');
  { const HP=[]; const ph=playHat, mmv=musicMotionValue; let ex=null;
    playHat=function(o,t,v,op,vc){ if(vc&&vc.hp!=null) HP.push(vc.hp); return ph.apply(this,arguments); };
    musicMotionValue=function(t,b,k){ return k==='hatFilter'&&ex!=null?ex:mmv.apply(this,arguments); };
    const t=composeTrack({camelot:5,bpm:124,energy:6,style:'tech house'}), d=decks[0]; loadDeck(0,t); transport.running=true; const sd=60/124/4;
    for(const e of [hatLim[0],hatLim[1],.2,6]){ ex=e; for(let k=0;k<128;k++){ try{ scheduleDeckStep(d,AC.currentTime+k*sd,sd); }catch(err){ d.step++; } } }
    playHat=ph; musicMotionValue=mmv;
    const lo=Math.min(...HP), hi=Math.max(...HP);
    must('the renderer still holds the hat inside its band', HP.length>20&&lo>=3500&&lo<=3501&&hi<=14000&&hi>=13999,
         HP.length+' hats driven to x0.2 .. x6: their highpass '+Math.round(lo)+' .. '+Math.round(hi)+' Hz'); }
  must('and a level move on a constant element stays within +3 dB on the hats, +5 dB on the percussion',
       Math.max(MOTION_KINDS.hatGain.lim[1],(MOTION_KINDS.hatGain.play||[0,0])[1])<=1.42&&Math.max(MOTION_KINDS.percGain.lim[1],(MOTION_KINDS.percGain.play||[0,0])[1])<=1.78,
       'hatGain to x'+(MOTION_KINDS.hatGain.play||MOTION_KINDS.hatGain.lim)[1]+', percGain to x'+(MOTION_KINDS.percGain.play||MOTION_KINDS.percGain.lim)[1]+', planned and as they play');
  win.sort((a,b)=>a-b);
  P('the ramp, in bars (median)', win[Math.floor(win.length/2)].toFixed(1));
  must('the ramp is still a slow producer move, not an effect', win[Math.floor(win.length/2)]>3,
       'kept deliberately: the size carries the move, not the speed');

  console.log('');
  console.log('and it still reaches the voices');
  let tr=null,target=null;
  for(let i=0;i<400&&!tr;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:5,bpm:126,energy:6,style:styles[i%styles.length],personaIdx:0,producerIdx:i%5});
    const M=t.music&&t.music.motion&&t.music.motion.sections; if(!M) continue;
    for(const x of M){ const m=(x.motions||[]).find(y=>y.kind==='percGain'); if(m&&x.bars>=16){ tr=t; target={sec:x,m}; break; } }
  }
  must('found a record with a percussion move to measure', !!tr);
  if(tr){
    const percs=[]; const pp=playPerc2; playPerc2=function(out,t,v){ percs.push({bar:Math.floor(decks[0].step/16),v}); return pp.apply(this,arguments); };
    const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=126;
    const stepDur=60/126/4; d.step=target.sec.start*16;
    for(let i=0;i<target.sec.bars*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*stepDur,stepDur); }catch(e){ d.step++; } }
    playPerc2=pp;
    const avg=b=>{ const a=percs.filter(x=>x.bar===b); return a.length?a.reduce((s,x)=>s+x.v,0)/a.length:null; };
    const b0=target.sec.start, b1=target.sec.start+target.sec.bars-1;
    const v0=avg(b0), v1=avg(b1);
    if(v0&&v1){ const dB=20*Math.log10(v1/v0);
      P('percussion across the section', v0.toFixed(3)+' -> '+v1.toFixed(3)+'   ('+dB.toFixed(1)+' dB)');
      must('the move arrives at the voice', Math.abs(dB)>1, dB.toFixed(1)+' dB'); }
    else must('the percussion sounded in both bars', false, 'no hits to compare');
  }
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
