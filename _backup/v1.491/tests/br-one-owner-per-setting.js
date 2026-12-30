/* @serial: this suite runs a simulated night of 30 minutes, which takes a while; it runs alone so the clock suites are not timed against it. */
/* v1.456 -- ONE OWNER PER SETTING.
   A parameter written from several places takes whichever write lands last. The chord filter's cutoff was written by
   the sweep, the motion and a jam's wah; the motion was inaudible under the sweep (v1.452) because the two never met.
   Now a long-lived parameter has one owner that writes it, and anything else that moves it does so through a layer of
   its own that the browser combines with the owner's (a gain in series, a filter's detune, a constant source summed
   into it). This suite holds that in two ways.
   1. A census: every write to every parameter of the decks' permanent graph during a simulated night -- the real
      DJ loop, with the jams and the hands busy -- attributed to the function that made it. After the lifecycle
      (building, loading, parking, resizing a record's delays) each parameter must have ONE writer.
   2. The combinations themselves, asked one by one: a wah rides the sweep instead of stopping it, an echo throw
      lifts the bar's return instead of replacing it, a gesture letting go of a band does not open a band a transition
      is holding, the listener's echo setting survives a throw, a rewind's cut leaves the fader alone, and the ears
      correct the trim without dropping the bias they learned. */
require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
const {HTML}=require('./lib/harness').app(); const LINE0=HTML.split('\n').findIndex(l=>l.trim()==='<script>')+1;
let LIVE=false, PERM=true; const PARAMS=new Set();
/* the writer is the nearest NAMED app function on the stack: an arrow inside a forEach belongs to its caller */
function site(){ for(const l of new Error().stack.split('\n')){ const m=l.match(/<anonymous>:(\d+):\d+\)?\s*$/); if(!m) continue;
    const fn=(l.match(/at (?:Object\.|new )?([A-Za-z_$][\w$.]*) \(/)||[])[1]; if(!fn||/^(eval|Array\.|Object\.|Proxy|o\.|forEach|map|cancelHold)$/.test(fn)||/^(Array|Object)\./.test(fn)) continue; return fn; } return '?'; }   // cancelHold is a helper, not an owner: its caller is
global.mkParam=function(name){ let v=0; const o={__name:name,__perm:PERM,__w:new Map()};
  const rec=()=>{ if(!LIVE||!o.__perm) return; const k=site(); o.__w.set(k,(o.__w.get(k)||0)+1); };
  Object.defineProperty(o,'value',{get(){return v;},set(x){ v=x; rec(); },enumerable:true});
  o.setValueAtTime=x=>{ v=x; rec(); }; o.linearRampToValueAtTime=x=>{ v=x; rec(); }; o.exponentialRampToValueAtTime=x=>{ v=x; rec(); };
  o.setTargetAtTime=x=>{ v=x; rec(); }; o.setValueCurveAtTime=()=>{ rec(); }; o.cancelScheduledValues=()=>{ rec(); }; o.cancelAndHoldAtTime=()=>{ rec(); };
  if(PERM) PARAMS.add(o); return o; };   // only the long-lived ones are kept: a night makes millions of note parameters (it ran out of memory)
global.__OWN={live:x=>{LIVE=x;},perm:x=>{PERM=x;},PARAMS};
/* the mock makes a node's parameters on first touch, so a long-lived node whose parameter is first written after the
   build (the master chain's, which the naming below does not walk) would pass for a note's and go uncounted: every
   node made while the decks and the master are built has its parameters made there and then (v1.459) */
{ const PL0=['gain','frequency','Q','detune','delayTime','threshold','ratio','knee','attack','release','pan','offset','playbackRate'];
  const node0=global.node; global.node=function(kind){ const px=node0.apply(this,arguments); if(PERM) for(const p of PL0) void px[p]; return px; }; }
const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{}; global.__Q=Q;
eval(js+`;(function(){
  AC=new Ctx(); CT=()=>AC.currentTime; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  /* the permanent graph's parameters, by name */
  const NAME=new Map(), PL=['gain','frequency','Q','detune','delayTime','threshold','ratio','knee','attack','release','pan','offset'];
  decks.forEach((d,i)=>{ const A=d.audio; for(const k of Object.keys(A)){ const n=A[k]; if(!n||typeof n!=='object') continue;
      if(n.__name&&n.__w&&!NAME.has(n)) NAME.set(n,'deck'+i+'.'+k);   // a layer that IS a parameter (a constant source's offset)
      const tag=(obj,label)=>{ if(!obj||!obj.__id) return; for(const p of PL){ const x=obj[p]; if(x&&x.__w&&!NAME.has(x)) NAME.set(x,label+'.'+p); } };
      if(n.__id) tag(n,'deck'+i+'.'+k); else for(const k2 of Object.keys(n)) tag(n[k2],'deck'+i+'.'+k+'.'+k2); } });
  __OWN.perm(false);

  console.log('1  a simulated night: who writes what');
  state.personaIdx=2; state.curStyle='tech house'; state.catalog=[]; state.history=[]; state.reqQueue=[];
  state.jamAmt=2;   // the hands and the jams as busy as the dial allows
  transport.running=true; transport.bpm=124; transport.targetBpm=124;
  loadDeck(0,composeTrack({camelot:5,bpm:124,energy:6,style:'tech house'})); state.primary=0; decks[0].xGain=1;
  __OWN.live(true);
  const N=Math.round(30*60/.025), Q=__Q;
  for(let i=0;i<N;i++){ AC.currentTime+=.025;
    try{ tick(); for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{f();}catch(e){} } } }catch(e){}
    if(i%40===0) fireEnded(); }
  __OWN.live(false);
  /* the lifecycle: what builds a deck for a record, parks it, resizes a record's delays to its tempo, or repairs it --
     and, since v1.481, puts it to sleep once its record has gone and wakes it for the next (loopRest, loopWake: the
     echo loops' feedback rested at zero and given back, around the record rather than during it); since v1.490 it sets
     the record's own filters and levels as it arrives, at its load and on the first bar it plays (deckEntry,
     review-v1.488.md H8), before their owners glide them */
  const LIFE=new Set(['applyMfx','parkDeck','endTrack','loadDeckBody','loadDeck','sizeHarmonicDelays','sizeTempoDelays','set','trueUp','setLowEnd','applyMasteringDNA',
    'duckReset','tapeReset','layerReset','bandWatch','setEco','tick','vinylReskin','loopRest','loopWake','deckEntry']);
  /* an owner may be written as more than one function; these are the families (everything else is its own) */
  const FAMILY={applyXfade:'the transitions',armKickDiscipline:'the transitions',duck:'the pump (duck)',cancelHold:'the pump (duck)',duckRumble:'the rumble duck',
    lpSet:'the DJ filter',lpQ:'the DJ filter',hpSet:'the DJ filter',hpQ:'the DJ filter',hpPark:'the DJ filter',driveSet:'the drive stage',doRewind:'the spin-downs',rewindRelease:'the spin-downs',slamSpinDown:'the spin-downs',tapeStop:'the spin-downs',tapeStopCut:'the spin-downs',backspin:'the spin-downs',crushSet:'the crusher',crushPark:'the crusher',sendSet:'the sends',percSends:'the sends',padSends:'the pad sends',deckTrim:'the trim'};
  const fam=w=>FAMILY[w]||w;
  const rows=[]; for(const p of __OWN.PARAMS){ if(!p.__perm||!p.__w.size) continue; const name=NAME.get(p); if(!name||!/^deck0[.]/.test(name)) continue;
    const ws=[...p.__w.keys()], owners=[...new Set(ws.filter(w=>!LIFE.has(w)).map(fam))]; rows.push({name,ws,owners,n:[...p.__w.values()].reduce((a,b)=>a+b,0)}); }
  rows.sort((a,b)=>b.owners.length-a.owners.length||b.n-a.n);
  P('records played, minutes of set', state.played+', '+(NOW()/60).toFixed(0));
  P('deck parameters written while the music played', rows.length);
  const many=rows.filter(r=>r.owners.length>1);
  many.forEach(r=>P('  '+r.name, r.owners.join(' + ')));
  must('every one has a single writer after the lifecycle', many.length===0, many.length?many.length+' with more than one':'');
  const show=['deck0.cLp.frequency','deck0.cLp.Q','deck0.cLp.detune','deck0.cwet.gain','deck0.cwetThrow.gain','deck0.pump.gain','deck0.g.gain','deck0.gCut.gain','deck0.gLow.gain','deck0.gLowFx.gain','deck0.trim.gain'];
  show.forEach(nm=>{ const r=rows.find(x=>x.name===nm); P('  '+nm, r?(r.owners.join(', ')||'(the lifecycle only)')+'   '+r.n+' writes':'not written'); });

  console.log('');
  console.log('2  the combinations');
  const d=decks[0], A=d.audio, bpm=124, beat=60/bpm;
  /* a jam's wah, on a record that sweeps its chords */
  let sw=null; for(let i=0;i<400&&!sw;i++){ const t9=composeTrack({seed:(i*7919+11)>>>0,camelot:5,bpm,energy:5,style:'deep minimal'}); if(t9.voice.chd.swpRate&&t9.chords.length) sw=t9; }
  loadDeck(0,sw); transport.running=true; state.primary=0; d.xGain=1; AC.currentTime+=.5;
  const W=p=>p.__w, wrote=(p,fn)=>(W(p).get(fn)||0);
  __OWN.live(true);
  const before=wrote(A.cLp.frequency,'playJamRide'), f0=wrote(A.cLp.frequency,'chordBusFilter');
  const RNDk=RND; RND=()=>0.18;   // choice() picks "wah" from the eight jam kinds
  try{ playJamRide(d,AC.currentTime+.1); }finally{ RND=RNDk; }
  for(let b=0;b<3;b++) onBar(d,b,AC.currentTime+.1+b*4*beat);
  __OWN.live(false);
  must('the wah moves the detune and a resonance layer', wrote(A.cLp.detune,'playJamRide')>=5&&wrote(A.cLpQwah,'playJamRide')>=2);
  must('and never the cutoff or the resonance themselves', wrote(A.cLp.frequency,'playJamRide')===before&&wrote(A.cLp.Q,'playJamRide')===0);
  must('the sweep goes on writing the cutoff under it', wrote(A.cLp.frequency,'chordBusFilter')>=f0+3, (wrote(A.cLp.frequency,'chordBusFilter')-f0)+' bar(s) written during the wah (it used to stop for five beats)');
  /* an echo throw on a bar the plan lifts */
  { const v0=.4*1.3; d._cwetBar=v0; let thr=null; const L=A.cwetThrow.gain, st=L.setTargetAtTime; L.setTargetAtTime=function(v,t,c){ if(thr==null) thr=v; return st.apply(this,arguments); };
    const msd=musicalFrame; musicalFrame=function(){ const r=msd.apply(this,arguments); return Object.assign({},r,{echo:true}); };
    d.step=16*4; try{ scheduleDeckStep(d,AC.currentTime+.1,beat/4); }catch(e){}
    musicalFrame=msd; L.setTargetAtTime=st;
    must('an echo throw multiplies the bar return up to .7', thr!=null&&Math.abs(thr*(d._cwetBar||v0)-Math.max(.7,d._cwetBar||v0))<1e-6, 'x'+(thr==null?'?':thr.toFixed(2))+' on a return of '+(d._cwetBar||v0).toFixed(2));
    must('and the bar still owns the return', A.cwet.gain.__w.has('stepHarmony')&&!A.cwet.gain.__w.has('scheduleDeckStep'), 'stepHarmony, the harmony lane of the step (scheduleDeckStepBody until v1.459)'); }
  /* the listener's echo, through a throw */
  { const sl=document.getElementById('echoSlider'); sl.value='30'; fx.echoSend.gain.value=.3*.7;
    RND=()=>0.6; try{ playJamRide(d,AC.currentTime+.1); }finally{ RND=RNDk; }   // "echoRide"
    sl.value='60'; fx.echoSend.gain.setTargetAtTime(.6*.7,NOW(),.03);    // the listener moves it mid-throw
    must('the listener keeps the echo send through a throw', Math.abs(fx.echoSend.gain.value-.42)<1e-9&&fx.echoRideFx.value===0, 'send '+fx.echoSend.gain.value.toFixed(2)+', the ride layer back to '+fx.echoRideFx.value); }
  /* a band: the transition holds it shut, a gesture lets its own layer go */
  { A.gLow.gain.setTargetAtTime(0,AC.currentTime,.1); A.gLowFx.gain.setTargetAtTime(0,AC.currentTime,.08); A.gLowFx.gain.setTargetAtTime(1,AC.currentTime+4,.05);
    must('a gesture letting go does not open a band a transition holds', A.gLow.gain.value===0&&A.gLowFx.gain.value===1, 'transition '+A.gLow.gain.value+' x gesture '+A.gLowFx.gain.value); }
  /* a rewind's cut and its restore */
  { A.g.gain.setTargetAtTime(.55,AC.currentTime,.1); const g0=A.g.gain.value; d.track=sw; doRewind(d,AC.currentTime+.1);
    must('a rewind cuts with its own gain and leaves the fader alone', A.gCut.gain.value<.001&&A.g.gain.value===g0, 'cut '+A.gCut.gain.value+', fader '+A.g.gain.value); }
  /* the ears and the learned bias */
  { const tr9=composeTrack({camelot:5,bpm,energy:5,style:'tech house'}); state.gainBias=2; loadDeck(1,tr9); const b9=decks[1];
    const want=(tr9.gainTrim||1)*Math.pow(10,2/20);
    must('a record loads at its trim times the learned bias', Math.abs(b9.audio.trim.gain.value-want)<1e-9, b9.audio.trim.gain.value.toFixed(3));
    deckTrim(b9,tr9,Math.pow(10,-1/20),2);
    must('and the ears correct from there, keeping the bias', Math.abs(b9.audio.trim.gain.value-want*Math.pow(10,-1/20))<1e-9, b9.audio.trim.gain.value.toFixed(3)+' (v1.455 dropped the bias: '+((tr9.gainTrim||1)*Math.pow(10,-1/20)).toFixed(3)+')'); state.gainBias=0; }
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
