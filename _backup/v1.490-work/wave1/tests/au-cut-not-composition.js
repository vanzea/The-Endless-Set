/* @serial: this suite measures wall-clock time, so the runner gives it the machine to itself. */
const {performance}=require('perf_hooks');
require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

global.performance=performance;
/* v1.407 -- item 2.8. A record shortened while it plays must not have its
   COMPOSITION rewritten: the catalogue holds that object, the crate draws
   from it and the arrangement bitmap caches it, so the cut used to be
   permanent -- a 128-bar record cut to 49 read as a 49-bar record for the
   rest of the night.

   The measurement matters as much as the fix. An unattended night never
   reaches any of the four sites, because every one of them is a USER action:
   FORCE, CLOSE, a request, a pasted code. The first version of this harness
   ran a night, found nine rewritten records and looked like a reproduction --
   all nine were the drums-only bridge replacing its own freshly composed
   sections, which is construction, not a cut. So the night here cues a code
   every seven minutes, which is what a person does, and the bridge is
   excluded by name. Before the fix: 2 of 39 records carried a false length.

   The second assertion is the one that keeps the fix honest: a partial
   conversion -- some reads seeing the cut, others still seeing totalBars --
   truncates a blend instead, and a truncated blend completes through
   endTrack's safety path rather than applyXfade. That is what "ran out"
   counts, and it must stay at zero. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(42)+v);
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  transport.running=true; transport.bpm=transport.targetBpm=124; transport.startedAt=0; transport.nextT=0;
  /* RND defaults to Math.random, so a night is only repeatable if it is seeded. Without this the harness gave
     33 tracks one run and 36 the next, and no before/after comparison means anything. */
  seedRender(20260918);
  state.curStyle='tech house'; state.primary=0;
  const realCompose=composeTrack;
  composeTrack=function(sp){ const t=realCompose(sp); if(t&&t.totalBars) t._bars0=t.totalBars; return t; };
  loadDeck(0,composeTrack({seed:2024,camelot:5,bpm:124,energy:5,style:'tech house'}));
  decks[0].xGain=1;
  CT=()=>AC.currentTime;
  let pokes=0,pokeErr=0;
  const N=200000;
  for(let i=0;i<N;i++){
    AC.currentTime+=.025;
    try{ tick();
      for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{f();}catch(e){} } }
    }catch(e){}
    if(i%40===0) fireEnded();
    /* THE USER TOUCHES THE DESK. Every one of 2.8's four sites is a user action -- FORCE, CLOSE, a request, a
       pasted code -- so an unattended night never reaches any of them. Every ~7 minutes of clock, cue the
       record that is playing, which is what pasting a code does. */
    if(i>4000&&i%17000===0){
      const d9=decks[state.primary];
      if(d9&&d9.track&&d9.playing){
        try{ const sp=parseTrackCode(trackCode(d9.track)); if(sp){ pokes++; cueCodeTrack(sp,true); } }catch(e){ pokeErr++; }
      }
    }
  }
  const c={hand:0,ranOut:0,slam:0,ddrop:0,cut:0};
  LOG.forEach(l=>{
    if(/handover complete/.test(l)){ c.hand++; if(/ran out/.test(l)) c.ranOut++; }
    if(/SLAM/.test(l)) c.slam++;
    if(/DOUBLE DROP/.test(l)) c.ddrop++;
    if(/FORCED|cutting to bar/.test(l)) c.cut++;
  });
  console.log('a simulated night: '+(N*.025/60).toFixed(0)+' minutes of clock');
  P('tracks played', state.played);
  P('handovers completed', c.hand);
  P('  logged as "outgoing ran out"', c.ranOut);
  P('slams / double drops', c.slam+' / '+c.ddrop);
  P('catalog', state.catalog.length);
  const moved=state.catalog.filter(t=>t._bars0&&t.totalBars!==t._bars0);
  const cut=moved.filter(t=>t.totalBars<t._bars0&&t.styleMix!=='drums-only bridge'), grew=moved.filter(t=>t.totalBars>t._bars0);
  P('codes cued by the "user"', pokes+(pokeErr?'   ('+pokeErr+' threw)':''));
  P('records whose totalBars was rewritten', moved.length+' of '+state.catalog.length);
  P('  shortened (the 2.8 case)', cut.length);
  P('  lengthened (a hold, or the closer)', grew.length);
  cut.slice(0,8).forEach(t=>P('    '+t.genre, t._bars0+' bars composed -> '+t.totalBars+' kept for ever'));
  console.log('');
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; console.log('  '+String(l).padEnd(42)+(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  must('the night actually ran', state.played>=8&&c.hand>=8, state.played+' track(s), '+c.hand+' handover(s)');
  must('the user cued codes, so 2.8 was reachable', pokes>=4, pokes+' cue(s) -- an unattended night never reaches it');
  must('no composition carries a cut afterwards', cut.length===0,
       cut.length?cut.map(t=>t._bars0+'->'+t.totalBars).join(', '):'0 of '+state.catalog.length);
  must('and every handover still completed through the blend', c.ranOut===0,
       c.ranOut+' of '+c.hand+' fell through to the safety path');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
