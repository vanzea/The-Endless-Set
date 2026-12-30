/* @serial: this suite measures wall-clock time, so the runner gives it the machine to itself. */
/* v1.398 -- THE RESAMPLE IS NOT DONE ON THE TICK THAT ASKS FOR IT.
   Reported by ear: "sometimes during sets, when a mix is occurring, there
   are some hiccups in the audio stream". Building a resampled chord
   performance is a few hundred AudioNodes and an OfflineAudioContext, and
   both callers run inside a scheduler tick -- `resampleChords` from
   `loadDeckBody`, which a handover invokes from the OUTGOING deck's onBar,
   and the stab lane when the plan reaches a new transposition. Measured
   over a 50-minute set it was 24 of the 99 ticks that cost more than 5 ms.
   The design always expected the render to arrive late: every consumer
   plays the stab live while `_rs` is empty. */
const {performance}=require('perf_hooks');
require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

global.performance=performance;

eval(js+`;(function(){
  AC=new Ctx(); CT=()=>AC.currentTime; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(52)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  const drain=()=>{ const n=Q.length; for(let i=0;i<n;i++){ const f=Q.shift(); try{ f[1](); }catch(e){} } };
  initAudio(); initMeters(); decks[0]=mkDeck(0);
  const tr=(()=>{ const styles=Object.keys(STYLES);
    for(let i=0;i<400;i++){ const t=composeTrack({seed:(i*2654435761)>>>0,style:styles[i%styles.length],camelot:5,bpm:124,energy:5,producerIdx:i%5,personaIdx:0});
      if(t.voice&&t.voice.chd&&t.voice.chd.resample&&t.chords&&t.chords.length) return t; } })();
  must('found a record whose stabs are resampled', !!tr, tr&&tr.genre);
  if(tr){
    Q.length=0; tr._rs={}; tr._rsBusy={};
    const before=id;
    resamplePerformance(tr,0);
    const sync=id-before;
    P('nodes built synchronously by the call', sync);
    must('the call itself builds nothing', sync===0, sync+' nodes on the asking tick');
    must('but it does claim the slot, so a second ask is a no-op', !!tr._rsBusy['0']);
    const before2=id; resamplePerformance(tr,0);
    must('  and a second ask really is free', id-before2===0, (id-before2)+' nodes');
    drain();
    const async_=id-before;
    P('nodes built once the macrotask ran', async_);
    must('the work happens, just later', async_>50, async_+' nodes after the tick');
  }
  console.log('');
  console.log('an offline render still builds it inline');
  if(tr){ Q.length=0; tr._rs={}; tr._rsBusy={}; const was=RENDER.on; RENDER.on=true; const before=id;
    try{ resamplePerformance(tr,0); } finally{ RENDER.on=was; }
    const inl=id-before;
    must('because renderSet drives the clock by hand and never yields', inl>50&&Q.length===0, inl+' nodes built in the call itself, '+Q.length+' tasks deferred'); }
  console.log('');
  console.log('and the live engine copes with the render being absent');
  if(tr){ tr._rs={}; tr._rsBusy={}; Q.length=0; let live=0, res=0; const ch0=chordHit, pr0=playResampled, rp0=resamplePerformance;
    chordHit=function(){ live++; return ch0.apply(this,arguments); }; playResampled=function(){ res++; return pr0.apply(this,arguments); };
    resamplePerformance=function(){};   // the render has been asked for and has not landed: nothing in tr._rs yet
    const d=decks[0]; loadDeck(0,tr); tr._rs={}; transport.running=true; transport.bpm=tr.bpm; const sd=60/tr.bpm/4;
    for(let i=0;i<64*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*sd,sd); }catch(e){ d.step++; } }
    chordHit=ch0; playResampled=pr0; resamplePerformance=rp0;
    must('the stab lane falls back to playing live', live>8&&res===0, live+' stabs played live, '+res+' from a render that is not there -- which is what makes deferring safe at all'); }
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
