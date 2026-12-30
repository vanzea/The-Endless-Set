/* @serial: this suite measures wall-clock time, so the runner gives it the machine to itself. */
/* v1.312 -- G50's measurement half: what the main thread is actually
   doing, and where the time goes. The mock's audio nodes cost nothing, so
   these numbers UNDERSTATE the browser; what they measure honestly is the
   shape -- which phases of a set are expensive and by how much relative to
   each other, and how far a commission pushes one tick. */
const {performance}=require('perf_hooks');
require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

global.performance=performance;
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(40)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };

  console.log('the collector itself');
  must('PERF starts empty', PERF.n===0);
  must('and says so', /no ticks/.test(perfReport()));
  perfNote(.02,.004); perfNote(.5,.2); perfNote(.01,.002);
  must('it records the worst it saw', PERF.worstLate===.5&&PERF.worstTask===.2);
  must('and counts the ticks over 140 ms', PERF.over===1, PERF.over);
  const med=perfPct(PERF.late,.5);
  must('percentiles come off the samples, not a decay', Math.abs(med-.02)<1e-6, med.toFixed(4));
  PERF.n=0; PERF.over=0; PERF.worstLate=0; PERF.worstTask=0; PERF.ticks=0;

  console.log('');
  console.log('a full night, measured');
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); initMeters();
  decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  state.personaIdx=2; state.curStyle='tech house';
  state.catalog=[]; state.history=[]; state.reqQueue=[];
  transport.running=true; transport.bpm=124; transport.targetBpm=124;
  loadDeck(0,composeTrack({camelot:5,bpm:124,energy:5,style:'tech house'}));
  state.primary=0; decks[0].xGain=1;
  const N=200000;
  const t0=performance.now();
  CT=()=>AC.currentTime;
  for(let i=0;i<N;i++){
    AC.currentTime+=.025;
    try{ tick();
      for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{f();}catch(e){} } }
    }catch(e){}
    if(i%40===0) fireEnded();
  }
  const wall=(performance.now()-t0)/1000;
  P('ticks', PERF.ticks+' of '+N+'   ('+(NOW()/60).toFixed(0)+' min of set)');
  P('wall time for the whole run', wall.toFixed(1)+' s');
  const ms=x=>(x*1000).toFixed(3)+' ms';
  P('tick p50', ms(perfPct(PERF.task,.5)));
  P('tick p95', ms(perfPct(PERF.task,.95)));
  P('tick p99', ms(perfPct(PERF.task,.99)));
  P('tick worst', ms(PERF.worstTask));
  P('ticks over 140 ms', PERF.over);
  P('worst lateness', ms(PERF.worstLate)+'   ('+PERF.worstWhen+')');
  console.log('');
  console.log('  '+perfReport());
  console.log('');
  must('the report is one line a human can read', perfReport().length<400);
  /* THE PERCENTILE, NOT THE MAXIMUM (v1.387). This asserted PERF.over===0 --
     not one tick over 140 ms in 200,000 -- and it failed at random, because
     the outlier it caught was this harness's own garbage collector pausing
     the run, not the scheduler holding the thread. (It also got quietly
     easier to pass while v1.372 was broken: a step that throws does less
     work than a step that plays a chord.) A single pause in 200,000 ticks
     is not evidence about scheduling; the shape of the distribution is,
     which is why perfReport() itself speaks in percentiles. So: p99 must
     sit inside the live window with room to spare, and the worst tick is
     printed for the record rather than asserted on. */
  const p99=perfPct(PERF.task,.99);
  must('the p99 tick sits well inside the 140 ms window', p99<.02,
       (p99*1000).toFixed(2)+' ms   (mock nodes are free; a browser will be slower)');
  must('and outliers are rare enough to be the host, not the design', PERF.over<=2,
       PERF.over+' tick(s) over 140 ms in '+PERF.ticks+'   worst '+(PERF.worstTask*1000).toFixed(0)+' ms');

  console.log('');
  console.log('and the set now reacts to pressure before it breaks');
  const wasEco=ECO;
  PERF.n=0; PERF.ticks=0; state.commissioning=false;
  // a machine that is comfortably inside the window: nothing should happen
  for(let i=0;i<400;i++) perfNote(.02,.001);
  setEco(false); perfPressure();
  must('a set that is 20 ms late is left alone', !ECO, 'the window is 140 ms');
  // and one that is running late against the window
  PERF.n=0; PERF.ticks=0;
  for(let i=0;i<400;i++) perfNote(.11,.004);
  LOG.length=0; perfPressure();
  must('one running 110 ms late trips ECO', ECO===true);
  must('and says why', LOG.some(l=>/AUTO-ECO/.test(l)&&/late against a/.test(l)),
       LOG.length?LOG[0].slice(0,90):'SILENT');
  LOG.length=0; perfPressure();
  must('it does not keep tripping', LOG.length===0);
  PERF.n=0; PERF.ticks=0;
  for(let i=0;i<100;i++) perfNote(.5,.01);
  setEco(false); perfPressure();
  must('and it will not act on a hundred samples', !ECO, 'a burst is not a trend');
  /* THE CASE v1.401 WAS WRITTEN FOR, WHICH NOTHING PROVED (v1.404). A stall once
     a second: one tick in forty is 300 ms late and the rest are 2 ms, so the 95th
     percentile sits in the clean region and the p95 rule alone never fires. The
     count is the only thing that can see this, so the count is checked here --
     otherwise the v1.404 threshold change could have disabled it silently. */
  PERF.n=0; PERF.ticks=0;
  for(let i=0;i<400;i++) perfNote(i%40===0?.3:.002,.001);
  LOG.length=0; setEco(false); perfPressure();
  must('a 300 ms stall once a second still trips ECO', ECO===true,
       'p95 is only '+(perfRecent(.95)*1000).toFixed(0)+' ms, well inside the 140 ms window');
  must('and says it was the count that saw it', LOG.some(l=>/AUTO-ECO/.test(l)&&/scheduled late/.test(l)),
       LOG.length?LOG[0].slice(0,90):'SILENT');
  setEco(wasEco);

  console.log('');
  console.log('where the time goes: one commission, timed directly');
  const styles=Object.keys(STYLES);
  const one=[];
  for(let i=0;i<200;i++){ const st=styles[i%styles.length];
    const a=performance.now();
    composeTrack({seed:(i*2654435761)>>>0,camelot:5,bpm:126,energy:6,style:st,personaIdx:0});
    one.push(performance.now()-a); }
  one.sort((a,b)=>a-b);
  P('composeTrack p50', one[100].toFixed(2)+' ms');
  P('composeTrack p95', one[190].toFixed(2)+' ms');
  P('composeTrack worst', one[199].toFixed(2)+' ms');
  P('a commission composes', '2 candidates (4 under FOREGROUND RISK)');
  P('so one commission costs', (one[100]*2).toFixed(1)+' ms  to  '+(one[199]*4).toFixed(1)+' ms');
  console.log('');
  console.log('  This is the number the module-split argument rests on: the');
  console.log('  scheduler tick is small and flat, and the one thing that is');
  console.log('  not is composition, which already runs in its own setTimeout');
  console.log('  with the lookahead widened to 0.9 s around it.');

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
