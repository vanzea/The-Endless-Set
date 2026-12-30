require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.501 -- HIDING THE TAB IS NOT A STALL (review-v1.499.md, 2.4).
   tick() looks 2.4 s ahead once document.hidden is true, but the last tick before the hide looked 0.14 s ahead; where the
   clock is throttled (one tick a second) the next came up to a second late -- logged as "scheduler stalled", and two inside
   a minute switched AUTO-ECO on for the night. And the 900 ms rescue of a worker that never ticked left nextT 900 ms
   behind, so its first fallback tick was counted too.
     1  a throttled clock: ticks every 25 ms visible, the tab is hidden, the next tick comes 1 s later. Without the
        tick on the hide event it is a stall (control: the handler removed); with it, none, and ECO stays off
     2  the same hide, twice inside a minute: no AUTO-ECO
     3  a resume while hidden ticks once too (AC.onstatechange to running)
     4  the rescue of a worker that never ticked starts the fallback with the clock at the present: no stall counted;
        a worker that STOPPED ticking (4 s) is still a real stall
     5  a visible tab is untouched: a hide event with the tab still visible, or a render, does not tick
   Fails on v1.500 (1, 2, 3, 4). */
global.DOC_EV={}; document.addEventListener=(t,f)=>{ DOC_EV[t]=f; };
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); clog=function(){};
  const log=[]; djLog=function(m){ log.push(String(m)); };
  const P=(l,v)=>console.log('  '+String(l).padEnd(76)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const stalls=()=>log.filter(m=>/scheduler stalled/.test(m)).length;
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const tr=composeTrack({seed:777,style:'tech house',camelot:5,bpm:124,energy:6});
  const start=()=>{ const d=decks[0]; d.track=tr; d.playing=true; d.barCache={bar:-1}; d.xGain=1; d.step=0; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; transport.running=true; state.primary=0; state.stalls=[]; ECO=false; log.length=0; AC.currentTime=100; transport.nextT=100.05; };
  const run=(secs,every)=>{ for(let t=0;t<secs-1e-9;t+=every){ AC.currentTime+=every; try{ tick(); }catch(e){ console.log('tick threw',e.message); } } };
  const hideAndStarve=(handler,gap)=>{ document.hidden=true; if(handler) DOC_EV.visibilitychange(); AC.currentTime+=gap; try{ tick(); }catch(e){} };

  console.log('1  a throttled clock, the tab hidden');
  start(); run(3,.025);
  hideAndStarve(false,1.0);
  must('1  control: without the tick on the hide event, the next tick (1 s later) is a stall', stalls()===1, stalls()+' stalled');
  document.hidden=false;
  start(); run(3,.025);
  hideAndStarve(true,1.0);
  must('1  with it: no stall', stalls()===0, stalls()+' stalled');
  run(5,1.0);
  must('1  and none for the next five seconds of one-second ticks', stalls()===0&&!ECO, stalls()+' stalled, ECO '+ECO);
  document.hidden=false;

  console.log('');
  console.log('2  twice inside a minute');
  start(); run(3,.025); hideAndStarve(true,1.0); run(4,1.0); document.hidden=false; run(2,.025); hideAndStarve(true,1.0); run(4,1.0);
  must('2  no AUTO-ECO', !ECO&&stalls()===0&&!log.some(m=>/AUTO-ECO/.test(m)), 'ECO '+ECO+', '+stalls()+' stalled');
  document.hidden=false;

  console.log('');
  console.log('3  a resume while hidden');
  start(); run(3,.025); document.hidden=true;
  { let n=0; const t0=tick; tick=function(){ n++; return t0.apply(this,arguments); };
    AC.state='running'; AC.onstatechange(); tick=t0;
    must('3  the context running again, the page hidden: one tick', n===1, n+' ticks');
    n=0; document.hidden=false; tick=function(){ n++; return t0.apply(this,arguments); }; AC.onstatechange(); tick=t0;
    must('3  the same with the page visible: none (the clock is running)', n===0, n+' ticks'); }
  document.hidden=false;

  console.log('');
  console.log('4  the clock worker\\'s rescue');
  start(); state.lastTick=0; clockWorker={terminate(){},postMessage(){}}; clockFallback=null; const nx0=transport.nextT; AC.currentTime+=.95;   // 900 ms of a start with no tick
  clockRescue("never ticked"); clearInterval(clockFallback); clockFallback=null;
  try{ tick(); }catch(e){}
  must('4  never ticked: the fallback\\'s first tick is no stall', stalls()===0&&transport.nextT>nx0, stalls()+' stalled; nextT '+nx0.toFixed(2)+' -> '+transport.nextT.toFixed(2));
  start(); state.lastTick=NOW()-5; clockWorker={terminate(){},postMessage(){}}; clockFallback=null; AC.currentTime+=5;
  clockRescue("stopped ticking"); clearInterval(clockFallback); clockFallback=null;
  try{ tick(); }catch(e){}
  must('4  stopped ticking for 4 s: a real stall, still counted', stalls()===1, stalls()+' stalled');
  clockWorker=null;

  console.log('');
  console.log('5  a visible tab');
  start(); { let n=0; const t0=tick; tick=function(){ n++; return t0.apply(this,arguments); };
    document.hidden=false; DOC_EV.visibilitychange(); must('5  a visibility event with the page visible does not tick', n===0, n+' ticks');
    RENDER.on=true; document.hidden=true; DOC_EV.visibilitychange(); RENDER.on=false; must('5  nor does a render', n===0, n+' ticks');
    transport.running=false; document.hidden=true; DOC_EV.visibilitychange(); must('5  nor a paused transport', n===0, n+' ticks'); tick=t0; }
  document.hidden=false;

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
