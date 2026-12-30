/* @serial: this suite runs three simulated nights of 20 minutes, which takes a while; it runs alone so the clock suites are not timed against it. */
require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.458 -- MUTED IS SILENT.
   Every voice on the page reads its level through lvl(), which applies the mixer's mutes and its solo -- except, until
   v1.458, the transition effects: the riser, the impact, the reverse cymbal and the record's own reversed performance,
   the breath and the dub siren had no mixer row and never asked, so a mute, a solo or MUTE ALL left them playing. They
   are the FX row now. Asked of the running engine, not of its source: three simulated nights of the real DJ loop --
   commissions, blends, gestures, jams -- each in a process of its own, and every audio source started on the live
   context after the decks are built is attributed to the function that started it. (The resampler's own offline
   renders are not playback, and are not counted.)
   1. With MUTE ALL, nothing that plays a note starts a source. What may still start is the deck's sustained bed,
      which runs for a whole record and takes its level from the mixer every bar (the drone), and the engine's own
      plumbing (a timer on the audio clock); each is named.
   2. With one lane soloed, the FX start nothing.
   3. (control) Unmuted, the FX do start sources over the same night -- the probe can see them. */
const NIGHT=process.argv[2]==='--night'?process.argv[3]:null;
const FX=['playRiser','playImpact','playRevCym','playDerivedReverse','playBreath','playDubSiren'];
if(NIGHT){
  /* ---- one night, in this process: prints {played, starts} ---- */
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{}; global.__Q=Q;
  function site(){ for(const l of new Error().stack.split('\n')){ const m=l.match(/<anonymous>:(\d+):\d+\)?\s*$/); if(!m) continue;
      const fn=(l.match(/at (?:Object\.|new )?([A-Za-z_$][\w$.]*) \(/)||[])[1]; if(!fn||/^(eval|Proxy|forEach|map|start)$/.test(fn)||/^(Array|Object)\./.test(fn)||/[.]start$/.test(fn)) continue; return fn; } return '?'; }
  const STARTS={}; let LIVE=null;
  global.__MS={note:(ctx)=>{ if(ctx!==LIVE) return; const s=site(); STARTS[s]=(STARTS[s]||0)+1; }, live:c=>{ LIVE=c; }, out:()=>STARTS};
  eval(js+`;(function(){
    noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
    for(const k of ['createOscillator','createBufferSource','createConstantSource']){ const orig=Ctx.prototype[k];
      Ctx.prototype[k]=function(){ const ctx=this, n=orig.apply(this,arguments), st=n.start; n.start=function(){ __MS.note(ctx); return st.apply(this,arguments); }; return n; }; }
    if(${JSON.stringify(NIGHT)}==='muted') for(const k of Object.keys(MIX)) MUTES[k]=true;
    if(${JSON.stringify(NIGHT)}==='solo') MUTES._solo='kick';
    initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
    state.personaIdx=2; state.curStyle='tech house'; state.catalog=[]; state.history=[]; state.reqQueue=[]; state.jamAmt=2;
    transport.running=true; transport.bpm=124; transport.targetBpm=124;
    __MS.live(AC);
    loadDeck(0,composeTrack({camelot:5,bpm:124,energy:7,style:'tech house'})); state.primary=0; decks[0].xGain=1;
    const N=Math.round(20*60/.025), Q=__Q;
    for(let i=0;i<N;i++){ AC.currentTime+=.025;
      try{ tick(); for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{f();}catch(e){} } } }catch(e){}
      if(i%40===0) fireEnded(); }
    process.stdout.write('@@'+JSON.stringify({played:state.played,starts:__MS.out()})+'\\n'); process.exit(0);
  })();`);
} else {
  /* ---- the three nights, each a process of its own, and the checks ---- */
  const {execFile}=require('child_process');
  const run=n=>new Promise((res,rej)=>execFile(process.execPath,[__filename,'--night',n],{maxBuffer:16<<20},(e,so)=>{ if(e) return rej(e); const l=String(so).split('\n').find(x=>x.startsWith('@@')); l?res(JSON.parse(l.slice(2))):rej(new Error('no result from the '+n+' night')); }));
  const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  const say=S=>Object.entries(S).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' x'+n).join(', ')||'none';
  const BEDS=new Set(['startDrone']), PLUMBING=new Set(['atTime','sumLayer']);
  Promise.all(['muted','solo','open'].map(run)).then(([A,B,C])=>{
    console.log('1  MUTE ALL');
    P('records played', A.played);
    P('sources started, by who started them', say(A.starts));
    const notes=Object.entries(A.starts).filter(([k])=>!BEDS.has(k)&&!PLUMBING.has(k));
    must('nothing that plays a note starts a source', A.played>=3&&notes.length===0, notes.length?notes.map(([k,n])=>k+' x'+n).join(', '):'only the drone, which the mixer levels every bar, and the plumbing');
    console.log('');
    console.log('2  one lane soloed (the kick)');
    P('records played', B.played);
    const fxB=FX.filter(f=>B.starts[f]);
    must('the FX start nothing', B.played>=3&&fxB.length===0, fxB.length?fxB.map(f=>f+' x'+B.starts[f]).join(', '):'the kick x'+(B.starts.playKick||0)+' plays alone');
    console.log('');
    console.log('3  (control) unmuted');
    P('records played', C.played);
    const fxC=FX.filter(f=>C.starts[f]);
    must('  the FX do start sources over the same night', fxC.length>=2, fxC.map(f=>f+' x'+C.starts[f]).join(', ')||'none');
    console.log('');
    console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
    process.exit(bad?1:0);
  }).catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
}
