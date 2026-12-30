/* @serial: this suite measures wall-clock time, so the runner gives it the machine to itself. */
/* v1.400 -- THE METERS STOP REPAINTING WHAT THEY ALREADY SHOW.
   The per-channel VU loop wrote two inline styles for each of 24 channels on
   every animation frame: 86,400 writes a minute at 60 fps. A channel the
   current record does not use sits at exactly 0 for the whole night, so both
   of its writes said "0%" sixty times a second, forever. The string is
   unchanged rather than rounded, so what reaches the DOM is identical.
   v1.481 -- AND A FALLING LEVEL COMES TO REST. The decay never reached zero, so a
   channel that went quiet was repainted every frame for 82 s. The level is now
   written to a quarter of a percent and to zero under 0.27%: a silenced meter
   settles within a second, and a moving one still moves. */
const {performance}=require('perf_hooks');
require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

global.performance=performance;

eval(js+`;(function(){
  AC=new Ctx(); CT=()=>AC.currentTime; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(50)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  global.requestAnimationFrame=()=>0;
  setViewMode("full");   // the meters are drawn in FULL only; the page opens WIDE since v1.504
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  /* watch the two meter elements of one channel */
  const CH='kick';
  const seen={vu:[],mv:[]};
  const hook=(el,key)=>{ if(!el) return; const st={v:null};
    Object.defineProperty(el,'style',{configurable:true,get(){ return {
      set width(v){ seen[key].push(v); st.v=v; }, set height(v){ seen[key].push(v); st.v=v; },
      get width(){return st.v;}, get height(){return st.v;} }; }}); };
  hook(vuEls[CH],'vu'); hook(mvuEls[CH],'mv');
  /* drive the analyser so the level actually moves */
  let amp=0;
  let reads=0;
  METER[CH].an.getByteTimeDomainData=arr=>{ reads++; for(let i=0;i<arr.length;i++) arr[i]=128+Math.round(amp*127); };
  transport.running=true; transport.bpm=124; transport.nextT=NOW()+.1;
  loadDeck(0,composeTrack({camelot:5,bpm:124,energy:5,style:'tech house'}));
  state.primary=0; decks[0].xGain=1;
  let uiErr=null; const frame=()=>{ AC.currentTime+=1/60; try{ uiLoop(); }catch(e){ if(!uiErr) uiErr=String(e&&e.message||e); } };

  console.log('a level that does not move is painted once');
  amp=0; for(let i=0;i<60;i++) frame();
  const restVu=seen.vu.length, restMv=seen.mv.length;
  P('writes over 60 still frames', 'vu '+restVu+'   strip '+restMv);
  must('a silent channel is not repainted every frame', restVu<=2&&restMv<=2, 'was 60 of each');

  console.log('');
  console.log('a level that moves still moves');
  /* measured on the in-mixer bar: the mstrip's mv_* ids are created at run
     time by buildMeterStrip, so they do not exist in this harness at all --
     which is also why the strip shows zero writes above. Its behaviour is
     asserted structurally below instead of pretending to measure it. */
  seen.vu.length=0; seen.mv.length=0;
  /* kept under the clamp: the bar saturates at 100% (lvl*135), so a test
     that alternates 0.9 and 0.1 sees "100%" both times and would call a
     working skip a failure -- which is exactly what the first draft did. */
  for(let i=0;i<30;i++){ amp=(i%2)?0.30:0.02; frame(); }
  must('the meter follows it', seen.vu.length>=10, seen.vu.length+' writes in 30 frames');
  must('and the values are real percentages', seen.vu.every(v=>/^[0-9.]+%$/.test(v)), seen.vu[0]);
  must('to a quarter of a percent', seen.vu.every(v=>Math.abs(parseFloat(v)*4-Math.round(parseFloat(v)*4))<1e-9)&&seen.vu.some(v=>/[.][0-9]/.test(v)), 'e.g. '+(seen.vu.find(v=>/[.][0-9]/.test(v))||seen.vu[0])+' (v1.481; a third of a pixel on the widest bar)');

  console.log('');
  console.log('a level that falls comes to rest (v1.481)');
  { amp=.9; for(let i=0;i<10;i++) frame(); seen.vu.length=0; amp=0;
    for(let i=0;i<60;i++) frame(); const fall=seen.vu.length; seen.vu.length=0;
    for(let i=0;i<120;i++) frame(); const after=seen.vu.length;
    must('a silenced meter settles within a second', fall<=45&&after===0&&METER[CH].lvl===0, fall+' writes on the way down, '+after+' in the two seconds after (v1.480: one a frame for 82 s)'); }

  console.log('');
  console.log('what must still be painted while the mixer is folded');
  /* the strip's elements are built at run time, so this suite gives the channel one, and folds the mixer */
  mvuEls[CH]={}; hook(mvuEls[CH],'mv'); const mix=byId('mixer');
  { seen.vu.length=0; seen.mv.length=0; mix.open=false;
    for(let i=0;i<30;i++){ amp=(i%2)?0.30:0.02; frame(); }
    must('the always-visible strip is never skipped', seen.mv.length>=10, seen.mv.length+' strip writes in 30 folded frames: it is visible whether the mixer is open or folded');
    must('only the bars inside the fold are', seen.vu.length===0, seen.vu.length+' writes to the folded bar'); }
  { amp=.2; mix.open=true; for(let i=0;i<40;i++) frame(); seen.vu.length=0;
    for(let i=0;i<5;i++) frame(); const still=seen.vu.length;
    mix.open=false; for(let i=0;i<5;i++) frame(); seen.vu.length=0; mix.open=true; frame(); const reopened=seen.vu.length;
    must('and opening the fold clears the cache', still===0&&reopened===1, 'a steady level is painted once on reopening ('+reopened+'), or a channel that never moves again would stay stale'); }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
