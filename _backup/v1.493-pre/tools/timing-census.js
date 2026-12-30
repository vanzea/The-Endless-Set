/* WHICH WRITES LAND BEFORE THEIR MUSIC (v1.459). The scheduler plays a step ahead of the audio clock -- 0.14 s, 0.9 s
   while the composer runs, 2.4 s on a hidden tab -- and everything it writes for that step belongs at the step's
   time. A write timed NOW() lands when the code runs instead: up to the whole lookahead before the step it was for.
   This plays a simulated night on the test harness's mock graph with the tab hidden (the 2.4 s window), and for every
   write to a long-lived parameter (the decks and the master chain, built before the music starts) made while a step
   is being scheduled, measures how far before that step it is timed. A per-note parameter is not counted: its node
   is silent until its own source starts at the step.
     node tools/timing-census.js [minutes=20] [--json out.json|-] [--visible] [--plant]
   --visible  the ordinary 0.14 s window instead of the hidden tab's.
   --plant    plant one early write a bar on the sounding deck (tests/bu-one-clock.js shows the census sees it). */
const path=require('path'), fs=require('fs');
const ARGV=process.argv.slice(2), opt=k=>ARGV.includes(k)?ARGV[ARGV.indexOf(k)+1]:null;
const MINUTES=+(ARGV.find((a,i)=>/^[0-9.]+$/.test(a)&&!/^--/.test(ARGV[i-1]||''))||20), JSONOUT=opt('--json'), VISIBLE=ARGV.includes('--visible'), PLANT=ARGV.includes('--plant');
const H=require(path.join(__dirname,'..','tests','lib','harness.js'));
H.setup({ended:true});
/* the writer, and -- for a helper that is handed its time -- the function that called it */
const HELPERS=/^(driveSet|sendSet|lpSet|lpQ|hpSet|hpQ|layerReset|duckReset|tapeReset|setComp|padSends|percSends|deckTrim|chordEchoRing|stageGate|atTime)$/;
function site(){ const out=[]; for(const l of new Error().stack.split('\n')){ const m=l.match(/<anonymous>:(\d+):\d+\)?\s*$/); if(!m) continue;
    const fn=(l.match(/at (?:Object\.|new )?([A-Za-z_$][\w$.]*) \(/)||[])[1];
    if(!fn||/^(eval|Proxy|forEach|map|cancelHold|set|o\.[A-Za-z]+)$/.test(fn)||/^(Array|Object)\./.test(fn)) continue;
    out.push(fn); if(!HELPERS.test(fn)||out.length>=2) break; }
  return out.length?out.join(' < '):'?'; }
/* a write up to 20 ms ahead of its step is a pre-roll the step asks for, not a write timed by the wrong clock */
const PREROLL=.02;
let PERM=true, OWNER='master'; const CUR={when:null}; const ROWS=new Map();
/* early on a deck that is not sounding yet -- the one being loaded, whose first step is still ahead -- is the
   deck being set up, not music arriving early; it is counted apart */
/* EARLY BY THE WRONG CLOCK: timed at the moment the code runs (NOW()) while the step it is for lies further ahead
   than a pre-roll. A write timed before its step but well after NOW() is micro-timing -- the kick a groove pushes
   20 ms ahead takes its duck with it -- and is the step's own clock, not this defect. */
const note=(t,kind,owner)=>{ if(CUR.when==null) return; const early=CUR.when-t, now=global.__NOW?global.__NOW():0; const k=site()+' '+kind; let r=ROWS.get(k); if(!r) ROWS.set(k,r={n:0,early:0,silent:0,max:0});
  r.n++; if(early>PREROLL&&t<=now+.005){ const d=typeof owner==='number'?global.__DECKS()[owner]:null; if(d&&d._firstStep!=null&&t<d._firstStep-PREROLL){ r.silent++; return; } r.early++; if(early>r.max) r.max=early; } };
global.mkParam=function(name){ let v=0; const o={__name:name}; const perm=PERM, owner=OWNER, now=()=>(global.__NOW?global.__NOW():0);
  const w=(t,kind)=>{ if(perm) note(t,kind,owner); };
  Object.defineProperty(o,'value',{get(){return v;},set(x){ v=x; w(now(),'='); },enumerable:true});
  o.setValueAtTime=(x,t)=>{ v=x; w(t,'set'); }; o.linearRampToValueAtTime=(x,t)=>{ v=x; w(t,'ramp'); }; o.exponentialRampToValueAtTime=(x,t)=>{ v=x; w(t,'exp'); };
  o.setTargetAtTime=(x,t)=>{ v=x; w(t,'target'); }; o.setValueCurveAtTime=(c,t)=>{ w(t,'curve'); }; o.cancelScheduledValues=t=>{ w(t,'cancel'); }; o.cancelAndHoldAtTime=t=>{ w(t,'hold'); };
  return o; };
global.__T={perm:x=>{PERM=x;},owner:x=>{OWNER=x;},cur:CUR,rows:ROWS};
/* the mock makes a node's parameters on first touch, so a long-lived node whose gain is first written after the
   build would pass for a note's: every node made while the decks and the master are built has its parameters made
   there and then */
{ const PL=['gain','frequency','Q','detune','delayTime','threshold','ratio','knee','attack','release','pan','offset','playbackRate'];
  const node0=global.node; global.node=function(kind){ const px=node0.apply(this,arguments); if(PERM) for(const p of PL) void px[p]; return px; }; }
const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{}; global.__Q=Q;
eval(H.app().js+`;(function(){
  noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  initAudio(); CT=()=>AC.currentTime; globalThis.__NOW=()=>NOW(); globalThis.__DECKS=()=>decks; initMeters();
  __T.owner(0); decks[0]=mkDeck(0); __T.owner(1); decks[1]=mkDeck(1); __T.owner('master');
  /* a deck's music starts at its first step after a load */
  const ldb=loadDeckBody; loadDeckBody=function(i){ decks[i]._firstStep=transport.nextT; return ldb.apply(this,arguments); };   // its pendingStart
  __T.perm(false);
  if(!${VISIBLE}) document.hidden=true;   // the hidden tab: the 2.4 s window
  const sds=scheduleDeckStep; scheduleDeckStep=function(d,when){ const prev=__T.cur.when; __T.cur.when=when; try{ return sds.apply(this,arguments); } finally{ __T.cur.when=prev; } };
  /* --plant: a defect the census must see -- once a bar, the sounding deck's trim written NOW() from inside its step */
  if(${PLANT}){ const ob=onBar; onBar=function(d){ const r=ob.apply(this,arguments); (function plantedEarlyWrite(){ if(d&&d.audio&&d.audio.trim) d.audio.trim.gain.setTargetAtTime(d.audio.trim.gain.value,NOW(),.5); })(); return r; }; }
  state.personaIdx=2; state.curStyle='tech house'; state.catalog=[]; state.history=[]; state.reqQueue=[]; state.jamAmt=2;
  transport.running=true; transport.bpm=124; transport.targetBpm=124;
  loadDeck(0,composeTrack({camelot:5,bpm:124,energy:7,style:'tech house'})); state.primary=0; decks[0].xGain=1;
  const N=Math.round(${MINUTES}*60/.025), Q=__Q;
  for(let i=0;i<N;i++){ AC.currentTime+=.025;
    try{ tick(); for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{f();}catch(e){} } } }catch(e){}
    if(i%40===0) fireEnded(); }
  const rows=[...__T.rows.entries()].map(([k,r])=>({site:k,n:r.n,early:r.early,silent:r.silent,maxEarly:+r.max.toFixed(3)})).sort((a,b)=>b.early-a.early||b.silent-a.silent||b.n-a.n);
  const early=rows.filter(r=>r.early>0), silent=rows.filter(r=>r.silent>0);
  console.log('writes to long-lived parameters made while a step was scheduled, over '+${MINUTES}+' min ('+state.played+' records, '+(${VISIBLE}?'visible tab, 0.14 s':'hidden tab, 2.4 s')+' window)');
  console.log('timed before the step they belong to, on a deck or the master that is sounding: '+early.reduce((a,r)=>a+r.early,0)+' of '+rows.reduce((a,r)=>a+r.n,0)+', from '+early.length+' sites');
  for(const r of early) console.log('  '+String(r.early).padStart(6)+' of '+String(r.n).padEnd(6)+' up to '+r.maxEarly.toFixed(2)+' s early   '+r.site);
  console.log('');
  console.log('and on a deck being loaded, before its first step (setting it up): '+silent.reduce((a,r)=>a+r.silent,0)+' writes, from '+silent.length+' sites');
  for(const r of silent) console.log('  '+String(r.silent).padStart(6)+'   '+r.site);
  const J9={played:state.played,minutes:${MINUTES},hidden:!${VISIBLE},rows};
  if(${JSON.stringify(JSONOUT==='-')}) process.stdout.write('@@'+JSON.stringify(J9)+String.fromCharCode(10));   // --json - : on stdout, for a suite
  else if(${JSON.stringify(!!JSONOUT)}) require('fs').writeFileSync(${JSON.stringify(JSONOUT||'')},JSON.stringify(J9,null,1));
  process.exit(0);
})();`);
