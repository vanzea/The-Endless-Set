/* THE SHARED TEST HARNESS (v1.455).
   Every suite used to carry its own copy of this -- 61 copies, in eight versions that had drifted apart -- and each
   copy wrote the app's script out to ONE temporary file (os.tmpdir()/es-app.js) and read it back, so two suites run
   at once could read each other's half-written file. 36 of them read the corpus tables and never loaded them, so they
   composed with the Euclid fallback: not the songs the page plays.

   What it gives a suite, all on globalThis (each suite evaluates the app with eval(js+`...`), and the template's code
   has to see the mocks):
   - js, HTML, wvsrc, fs: the app's script read out of index.html IN MEMORY (no temporary file: suites can run in
     parallel), the page itself, and the corpus source;
   - WAIVOPS: the corpus tables, loaded as the page loads them (setup({corpus:false}) to opt out);
   - a mock AudioContext (Ctx) whose nodes record their connections (edges, OUT) and their kinds (names, KINDS);
   - a mock DOM whose getElementById knows exactly the page's ids, a localStorage, and the timers left as they are.
   The mocks look each other up through globalThis, so a suite can replace one -- global.mkParam=..., global.node=...,
   Ctx.prototype.createStereoPanner=... -- and the rest follow it.

   Options:
     ended            sources record start/stop and fire 'ended' when the suite advances CT and calls fireEnded()
     registry         as ended, and every node is weak-registered in REG (the sweeper's leak census); PERMANENT marks
                      nodes made while it is true; nodes made after it is set false keep a short stack
     strictDisconnect disconnect(dest) throws InvalidAccessError when dest is not connected, as the spec says
     corpus:false     do not load waivops-tables.js

   Node 21+ defines its own navigator (a getter with no setter), so the old copies' `global.navigator=...` never took
   effect and the suites have always run against Node's; nothing the app reads from it (userAgent, platform,
   maxTouchPoints, deviceMemory, mediaSession, requestMIDIAccess) makes it think it is an iPhone, so it is left alone. */
const fs=require('fs'), path=require('path');
const ROOT=path.join(__dirname,'..','..');
let APP=null;
function app(){
  if(APP) return APP;
  const HTML=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  /* the script as the browser reads it (v1.467, tools/lib/page-script.js): a closing script tag inside it is an error
     here, as it is in the browser -- v1.466 passed every suite with a page that ran nothing */
  const {L,a,b}=require(path.join(ROOT,'tools','lib','page-script.js')).pageScript(HTML,'harness');
  /* the browser's dispatch, installed as the page installs it (v1.464: tools/lib/dispatch.js -- before this the suites
     measured an engine with the music layer's final dispatch never wrapped) */
  const {withBrowserDispatch}=require(path.join(ROOT,'tools','lib','dispatch.js'));
  APP={HTML, js:withBrowserDispatch(L.slice(a+1,b).join('\n')+'\n'), wvsrc:fs.readFileSync(path.join(ROOT,'waivops-tables.js'),'utf8'), ROOT};
  return APP;
}
function setup(opts){
  opts=opts||{}; const G=globalThis;
  if(G.__harness) return G.__harness;
  const {HTML,js,wvsrc}=app();
  G.fs=fs; G.HTML=HTML; G.js=js; G.wvsrc=wvsrc;
  const registry=!!opts.registry, ended=!!opts.ended||registry, strict=!!opts.strictDisconnect;
  /* ---- the audio graph ---- */
  let id=0; const edges=[], names={}, KINDS={}, OUT=new Map();
  G.edges=edges; G.names=names; G.KINDS=KINDS; G.OUT=OUT;
  Object.defineProperty(G,'id',{get:()=>id,configurable:true});   // the last node id handed out: a suite reads it to see which nodes a call made
  function _addEdge(a,b){ const e=[a,b]; e.i=edges.length; edges.push(e); let o=OUT.get(a); if(!o){ o=new Set(); OUT.set(a,o); } o.add(e); }
  function _dropEdge(e){ const last=edges.pop(); if(last!==e){ edges[e.i]=last; last.i=e.i; } const o=OUT.get(e[0]); if(o){ o.delete(e); if(!o.size) OUT.delete(e[0]); } }
  G._addEdge=_addEdge; G._dropEdge=_dropEdge;
  G.mkParam=function mkParam(){ const o={value:0,setValueAtTime(v){o.value=v;},linearRampToValueAtTime(v){o.value=v;},exponentialRampToValueAtTime(v){o.value=v;},setTargetAtTime(v){o.value=v;},cancelScheduledValues(){},cancelAndHoldAtTime(){}}; return o; };
  if(ended){
    G.META=new WeakMap(); G.LIVE=new Set(); G.CT=()=>0;
    G.fireEnded=function fireEnded(){ for(const m of G.LIVE){ if(m.stop!=null&&m.stop<=G.CT()){ G.LIVE.delete(m); const px=m.px; m.ls.forEach(f=>{try{f();}catch(e){}}); if(px.onended) try{px.onended();}catch(e){} m.ls.length=0; m.px=null; } } };
  }
  if(registry){ G.REG=[]; G.PERMANENT=true; }
  function disconnect(self,t){ const o=OUT.get(self.__id); let n=0;
    if(o) for(const e of Array.from(o)) if(!t||e[1]===t.__id){ _dropEdge(e); n++; }
    if(strict&&t&&!n){ const e=new Error("Failed to execute 'disconnect' on 'AudioNode': the given destination is not connected."); e.name="InvalidAccessError"; throw e; } }
  G.node=function node(kind){
    const meta=ended?{kind,started:null,stop:null,ls:[],px:null}:null;
    const self={__id:++id,__kind:kind,
      connect(t){ if(t&&t.__id){_addEdge(self.__id,t.__id);} return t; },
      disconnect(t){ disconnect(self,t); },
      removeEventListener(){},dispatchEvent(){},getFloatTimeDomainData(){},getByteFrequencyData(){},getByteTimeDomainData(){},port:{postMessage(){}},stream:{}};
    if(ended){
      self.addEventListener=(n,f)=>{ if(n==='ended') meta.ls.push(f); };
      if(kind==='osc'||kind==='buffer'||kind==='const'){ self.start=t=>{ meta.started=(t==null?G.CT():t); G.LIVE.add(meta); }; self.stop=t=>{ meta.stop=(t==null?G.CT():t); }; }   // a ConstantSource is a source too (v1.456); nothing else may have start(), the sweeper reads it to tell sources from the rest
    } else { self.start=()=>{}; self.stop=()=>{}; self.addEventListener=()=>{}; }
    if(!registry) names[self.__id]=kind;
    KINDS[kind]=(KINDS[kind]||0)+1;
    const px=new Proxy(self,{get(t,k){ if(k in t) return t[k]; const p=G.mkParam(k); t[k]=p; return p; },set(t,k,v){t[k]=v;return true;}});
    if(ended){ meta.px=px; G.META.set(px,meta); }
    if(registry) G.REG.push({w:new WeakRef(px),kind,at:G.CT(),perm:G.PERMANENT,st:(!G.PERMANENT&&(id%7===0))?new Error().stack.split('\n').slice(2,6).map(x=>x.trim().replace(/^at /,'').replace(/ [(].*$/,'')).join(' < '):null});
    return px; };
  G.mkBuf=function mkBuf(c,l,r){const cs=[...Array(c)].map(()=>new Float32Array(8));return{numberOfChannels:c,length:l,sampleRate:r,duration:l/r,getChannelData:i=>cs[i]};};
  G.Ctx=class Ctx{ constructor(){this.sampleRate=44100;this.currentTime=0;this.destination=G.node('destination');this.state='running';}
    createGain(){return G.node('gain');} createBiquadFilter(){return G.node('filter');} createOscillator(){return G.node('osc');}
    createBufferSource(){return G.node('buffer');} createDelay(){return G.node('delay');} createConvolver(){return G.node('convolver');}
    createDynamicsCompressor(){const n=G.node('comp'); n.reduction=0; return n;} createWaveShaper(){return G.node('shaper');}
    createStereoPanner(){return G.node('pan');} createChannelSplitter(){return G.node('split');} createChannelMerger(){return G.node('merge');}
    createAnalyser(){const n=G.node('analyser'); n.fftSize=2048; n.frequencyBinCount=1024; return n;}
    createScriptProcessor(){return G.node('sp');} createConstantSource(){return G.node('const');} createBuffer(c,l,r){return G.mkBuf(c,l,r);} createMediaStreamDestination(){return G.node('msd');}
    createPeriodicWave(){return{};} suspend(){return Promise.resolve();} resume(){return Promise.resolve();} decodeAudioData(){return Promise.resolve(G.mkBuf(2,8,44100));} };
  /* ---- the page ---- */
  const CLS={}; G.CLS=CLS;
  G.mkClassList=function mkClassList(i){ CLS[i]=CLS[i]||new Set(); const s=CLS[i];
    return {add(c){s.add(c);},remove(c){s.delete(c);},toggle(c,f){ if(f===undefined){s.has(c)?s.delete(c):s.add(c);} else if(f)s.add(c); else s.delete(c);},contains(c){return s.has(c);}}; };
  G.recCanvas=function recCanvas(){
    const ctx=new Proxy({},{get:(t,k)=>{ if(k==='measureText') return ()=>({width:10}); return ()=>{}; },set:()=>true});
    return {width:0,height:0,style:{},getContext:()=>ctx,clientWidth:600}; };
  const __EL={}; G.__EL=__EL;
  G.el=function el(i){ if(String(i).indexOf('canvas')>=0||i==='#floorCv'||i==='#spectrum'){ if(!__EL[i]) __EL[i]=G.recCanvas(); return __EL[i]; } if(__EL[i]) return __EL[i];
    const b={id:i,style:{},options:[],selectedOptions:[],value:'',classList:G.mkClassList(i),dataset:{},children:[],appendChild(){},append(){},prepend(){},remove(){},after(){},before(){},replaceChildren(){},scrollIntoView(){},focus(){},blur(){},insertBefore(){},lastChild:{remove(){}},addEventListener(){},removeEventListener(){},getContext(){return new Proxy({},{get:()=>()=>({})})},querySelector(){return G.el('q')},querySelectorAll(){return[]},insertAdjacentHTML(){},setAttribute(){},getBoundingClientRect(){return{width:100,height:100}},click(){},closest(){return null},dispatchEvent(){},clientWidth:600,width:0,height:0};
    return __EL[i]=new Proxy(b,{get(t,k){if(k in t)return t[k];if(k==='textContent'||k==='innerHTML'||k==='title')return '';return t[k];},set(t,k,v){t[k]=v;return true;}}); };
  /* A BROWSER RETURNS null FOR AN ID THAT IS NOT THERE (harness fix, v1.368). The mock used to hand back a live element
     for every id ever asked for, so guard clauses of the form `const e=byId(x); if(!e) return;` never took their early
     exit. The ids are read out of index.html itself, so the harness and the page cannot disagree. */
  G.PAGE_IDS=new Set((HTML.match(/id="[^"]+"/g)||[]).map(x=>x.slice(4,-1)));
  G.document=new Proxy({hidden:false,getElementById:i=>G.PAGE_IDS.has(i)?G.el('#'+i):null,querySelector:s=>G.el(s),querySelectorAll:()=>[],createElement:t=>G.el(t),addEventListener(){},removeEventListener(){},body:G.el('body'),head:G.el('head'),documentElement:G.el('root')},{get(t,k){return (k in t)?t[k]:undefined;}});
  G.window=G; G.addEventListener=()=>{}; const LS=new Map(); G.LS=LS;
  G.localStorage={getItem:k=>LS.has(k)?LS.get(k):null,setItem:(k,v)=>LS.set(k,String(v)),removeItem:k=>LS.delete(k)};
  G.requestAnimationFrame=()=>0; G.performance={now:()=>0};
  /* AN OfflineAudioContext RENDERS (v1.459). The resampled chord performance waits on startRendering(), and without it
     every resample in a suite failed -- silently, until the catches stopped being silent. Only the offline one has
     it: the page tells a live context from a render by exactly that (typeof ctx.startRendering). */
  G.OfflineCtx=class OfflineCtx extends G.Ctx{ constructor(ch,len,sr){ super(); this.sampleRate=sr||44100; this.length=len||0; this.numberOfChannels=ch||2; }
    startRendering(){ return Promise.resolve(G.mkBuf(this.numberOfChannels||2,this.length||8,this.sampleRate)); } };
  G.AudioContext=G.Ctx; G.OfflineAudioContext=G.OfflineCtx; G.fetch=()=>Promise.resolve({ok:false,json:()=>Promise.resolve({})});
  G.location={search:''};
  if(opts.corpus!==false) (0,eval)(wvsrc);   // window.WAIVOPS=..., in the global scope, as the page's <script src> does
  G.__harness={opts,app:APP}; return G.__harness;
}
module.exports={setup,app,ROOT};
