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
     lenient          the mock accepts every call, as it did before v1.490 (see THE MOCK REFUSES WHAT CHROME REFUSES)

   THE MOCK REFUSES WHAT CHROME REFUSES (v1.490; review-v1.488.md, N11). It accepted everything: a NaN or an Infinity
   for a value or a time, an exponential ramp to 0, a negative time, start() twice, stop() before start(). Chrome
   throws on each of those, so a voice that does one of them is silent in the browser -- or takes the rest of its step
   with it -- and passed here. Now every AudioParam a node hands out (whichever mkParam a suite installs) checks its
   arguments as Chrome does and throws its error -- TypeError for a missing or non-finite number, RangeError for a
   negative time or time constant or a ramp to 0, InvalidStateError for a second start() or a stop() before start(),
   or a buffer source given its buffer twice -- and so do the source nodes' start() and stop(), connect() to something
   that is not a node or a param, a WaveShaper curve that is not a Float32Array of at least two points, and the
   context's createDelay / createBuffer / createPeriodicWave / createScriptProcessor and an OfflineAudioContext with
   impossible sizes. A refused call is kept in MOCK_REFUSED (a count, and each kind with the place that asked for it),
   because the app catches most failures on purpose and a refusal it swallows is still a voice Chrome would not play:
   HARNESS_STRICT=report prints them when the suite exits, and MOCK_REFUSED.unexpected(allow) lists the kinds a suite
   did not expect (the one the app expects is deckSleep stopping a source that never started, which it hushes).
   Nodes also start as Chrome's do: an unset buffer or curve is null, and every node knows its context.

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
  /* ---- the strict layer (v1.490): what Chrome refuses, refused (see the header) ---- */
  const STRICT=!opts.lenient;
  const REF={n:0,kinds:{},first:[]}; G.MOCK_REFUSED=REF;
  /* where a refused call came from: the first three frames outside this file, an app frame as name:line of index.html */
  const LINE0=(()=>{ const i=String(G.HTML||'').split('\n').findIndex(l=>l.trim()==='<script>'); return i<0?0:i; })();
  const where=()=>{ const out=[]; for(const l of new Error().stack.split('\n').slice(3)){ if(/harness[.]js/.test(l)) continue;
      const m=l.match(/at (?:Object\.|new )?([^ ]+) .*<anonymous>:(\d+):\d+[)]?$/); out.push(m?m[1]+':'+(+m[2]+LINE0):l.trim().replace(/^at /,'').slice(0,80)); if(out.length>=3) break; }
    return out.join(' < '); };
  function refuse(type,msg){ let e;
    if(type==='TypeError') e=new TypeError(msg); else if(type==='RangeError') e=new RangeError(msg);
    else if(typeof DOMException==='function') e=new DOMException(msg,type); else { e=new Error(msg); e.name=type; }
    /* a kind is a refusal and the place that asked for it; the place costs a stack, so it is read for the first 20 of a
       refusal and the rest are counted under the refusal alone (the timing suites run with these) */
    REF.n++; const pat=type+': '+msg.replace(/-?[0-9][0-9.e+-]*/g,'#'), seen=REF.seen||(REF.seen={}); seen[pat]=(seen[pat]||0)+1;
    let k=pat+' @ (more)'; if(seen[pat]<=20){ const at=where(); k=pat+' @ '+at.split(' < ')[1]; if(!REF.kinds[k]&&REF.first.length<60) REF.first.push({kind:k,msg,at}); }
    REF.kinds[k]=(REF.kinds[k]||0)+1;
    throw e; }
  G.mockRefuse=refuse;
  /* the refusals a suite did not expect: every kind whose place was read (the first 20 of each), less those `allow`
     names -- the app's own expected ones, e.g. deckSleep stopping a source that never started, which it hushes */
  REF.unexpected=allow=>Object.keys(REF.kinds).filter(k=>!/ @ [(]more[)]$/.test(k)&&!(allow&&allow.test(k))).map(k=>k+' x'+REF.kinds[k]);
  const num=x=>{ try{ return Number(x); }catch(e){ return NaN; } };
  const fin=(x,m,what,dbl)=>{ const n=num(x); if(!Number.isFinite(n)) refuse('TypeError',"Failed to execute '"+m+"' on '"+what+"': The provided "+(dbl?'double':'float')+" value is non-finite."); return n; };
  const tm=(x,m,what,label)=>{ const n=fin(x,m,what,true); if(n<0) refuse('RangeError',"Failed to execute '"+m+"' on '"+what+"': The "+(label||'time')+" provided ("+n+") is less than the minimum bound (0)."); return n; };
  const arity=(a,k,m,what)=>{ if(a.length<k) refuse('TypeError',"Failed to execute '"+m+"' on '"+what+"': "+k+" argument"+(k>1?'s':'')+" required, but only "+a.length+" present."); };
  const AP='AudioParam';
  const PARAM_CHECK={
    setValueAtTime(a){ arity(a,2,'setValueAtTime',AP); fin(a[0],'setValueAtTime',AP); tm(a[1],'setValueAtTime',AP,'start time'); },
    linearRampToValueAtTime(a){ arity(a,2,'linearRampToValueAtTime',AP); fin(a[0],'linearRampToValueAtTime',AP); tm(a[1],'linearRampToValueAtTime',AP,'end time'); },
    exponentialRampToValueAtTime(a){ const m='exponentialRampToValueAtTime'; arity(a,2,m,AP); const v=fin(a[0],m,AP); tm(a[1],m,AP,'end time');
      if(Math.fround(v)===0) refuse('RangeError',"Failed to execute '"+m+"' on '"+AP+"': The float target value provided ("+v+") should not be in the range (-1.40130e-45, 1.40130e-45)."); },
    setTargetAtTime(a){ const m='setTargetAtTime'; arity(a,3,m,AP); fin(a[0],m,AP); tm(a[1],m,AP,'start time'); tm(a[2],m,AP,'time constant'); },
    setValueCurveAtTime(a){ const m='setValueCurveAtTime'; arity(a,3,m,AP); const c=a[0];
      if(!c||typeof c!=='object'||typeof c.length!=='number') refuse('TypeError',"Failed to execute '"+m+"' on '"+AP+"': The provided value cannot be converted to a sequence.");
      for(let i=0;i<c.length;i++) fin(c[i],m,AP);
      if(c.length<2) refuse('InvalidStateError',"Failed to execute '"+m+"' on '"+AP+"': The curve length provided ("+c.length+") is less than the minimum bound (2).");
      tm(a[1],m,AP,'start time'); const d=fin(a[2],m,AP,true); if(!(d>0)) refuse('RangeError',"Failed to execute '"+m+"' on '"+AP+"': The duration provided ("+d+") is less than or equal to the minimum bound (0)."); },
    cancelScheduledValues(a){ arity(a,1,'cancelScheduledValues',AP); tm(a[0],'cancelScheduledValues',AP,'cancel time'); },
    cancelAndHoldAtTime(a){ arity(a,1,'cancelAndHoldAtTime',AP); tm(a[0],'cancelAndHoldAtTime',AP,'cancel time'); }
  };
  /* THE DEFAULT PARAM IS STRICT BY ITS PROTOTYPE: its methods are shared, so it costs less than the closures the
     lenient one made for each param (a night makes millions of them). A suite that installs a mkParam of its own gets
     the same checks through a Proxy with one shared handler, in front of its methods and its value. Chrome returns
     the param from every automation method; so do both. */
  const PCHK=Object.assign(Object.create(null),PARAM_CHECK), V=Symbol('value');
  const PP={get value(){ return this[V]; }, set value(x){ fin(x,'value',AP); this[V]=x; }};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime']) PP[m]=function(v){ PCHK[m](arguments); this[V]=v; return this; };
  for(const m of ['setValueCurveAtTime','cancelScheduledValues','cancelAndHoldAtTime']) PP[m]=function(){ PCHK[m](arguments); return this; };
  Object.defineProperty(PP,'__strict',{value:true});
  if(STRICT) G.mkParam=function mkParam(){ const o=Object.create(PP); o[V]=0; return o; };
  const STRICT_HANDLER={
    get(t,k,r){ if(k==='__strict') return true; const f=t[k];
      if(typeof f==='function'&&typeof k==='string'&&PCHK[k]){ const chk=PCHK[k]; return function(){ chk(arguments); const res=f.apply(t,arguments); return res===undefined?r:res; }; }
      return Reflect.get(t,k,r); },
    set(t,k,v,r){ if(k==='value') fin(v,'value',AP); return Reflect.set(t,k,v,r); } };
  G.strictParam=function strictParam(o){
    if(!STRICT||!o||typeof o!=='object'||o.__strict) return o;
    return new Proxy(o,STRICT_HANDLER); };
  if(STRICT&&process.env.HARNESS_STRICT==='report') process.on('exit',()=>{ if(!REF.n) return;
    process.stdout.write('\nSTRICT MOCK: '+REF.n+' call(s) refused, as Chrome refuses them\n');
    for(const pat in REF.seen){ process.stdout.write('  '+String(REF.seen[pat]).padStart(6)+'x  '+pat.slice(0,150)+'\n');
      for(const f of REF.first) if(f.kind.startsWith(pat+' @ ')) process.stdout.write('          '+String(REF.kinds[f.kind]).padStart(3)+' of the first 20 at '+f.at+'\n'); } });
  if(ended){
    G.META=new WeakMap(); G.LIVE=new Set(); G.CT=()=>0;
    G.fireEnded=function fireEnded(){ for(const m of G.LIVE){ if(m.stop!=null&&m.stop<=G.CT()){ G.LIVE.delete(m); const px=m.px; m.ls.forEach(f=>{try{f();}catch(e){}}); if(px.onended) try{px.onended();}catch(e){} m.ls.length=0; m.px=null; } } };
  }
  if(registry){ G.REG=[]; G.PERMANENT=true; }
  function disconnect(self,t){ const o=OUT.get(self.__id); let n=0;
    if(o) for(const e of Array.from(o)) if(!t||e[1]===t.__id){ _dropEdge(e); n++; }
    if(strict&&t&&!n){ const e=new Error("Failed to execute 'disconnect' on 'AudioNode': the given destination is not connected."); e.name="InvalidAccessError"; throw e; } }
  const SOURCE={osc:'OscillatorNode',buffer:'AudioBufferSourceNode',const:'ConstantSourceNode'};
  const NODE_DEFAULTS={buffer:{buffer:null,loop:false,loopStart:0,loopEnd:0},convolver:{buffer:null,normalize:true},shaper:{curve:null,oversample:'none'},osc:{type:'sine'},filter:{type:'lowpass'}};
  G.node=function node(kind){
    const meta=ended?{kind,started:null,stop:null,ls:[],px:null}:null;
    const self={__id:++id,__kind:kind,
      connect(t){ if(STRICT&&!(t&&typeof t==='object'&&(t.__id||t.__strict||t.__param))) refuse('TypeError',"Failed to execute 'connect' on 'AudioNode': "+(arguments.length?"parameter 1 is not of type 'AudioNode' or 'AudioParam'.":"1 argument required, but only 0 present."));
        if(t&&t.__id){_addEdge(self.__id,t.__id);} return t; },
      disconnect(t){ disconnect(self,t); },
      removeEventListener(){},dispatchEvent(){},getFloatTimeDomainData(){},getByteFrequencyData(){},getByteTimeDomainData(){},port:{postMessage(){}},stream:{}};
    if(ended){
      self.addEventListener=(n,f)=>{ if(n==='ended') meta.ls.push(f); };
      if(kind==='osc'||kind==='buffer'||kind==='const'){ self.start=t=>{ meta.started=(t==null?G.CT():t); G.LIVE.add(meta); }; self.stop=t=>{ meta.stop=(t==null?G.CT():t); }; }   // a ConstantSource is a source too (v1.456); nothing else may have start(), the sweeper reads it to tell sources from the rest
    } else { self.start=()=>{}; self.stop=()=>{}; self.addEventListener=()=>{}; }
    /* a source starts once, at a time that is not negative, and stops only after it has started (v1.490) */
    if(STRICT&&SOURCE[kind]){ const N=SOURCE[kind], st0=self.start, sp0=self.stop; let started=false;
      self.start=function(when,offset,dur){ if(when!==undefined) tm(when,'start',N,'start time');
        if(kind==='buffer'){ if(offset!==undefined) tm(offset,'start',N,'offset'); if(dur!==undefined) tm(dur,'start',N,'duration'); }
        if(started) refuse('InvalidStateError',"Failed to execute 'start' on '"+N+"': cannot call start more than once.");
        started=true; return st0.apply(this,arguments); };
      const strictStart=self.start;
      self.stop=function(when){ if(when!==undefined) tm(when,'stop',N,'stop time');
        if(!started&&self.start===strictStart) refuse('InvalidStateError',"Failed to execute 'stop' on '"+N+"': cannot call stop without calling start first.");   // a suite that replaced start() keeps its own books
        return sp0.apply(this,arguments); }; }
    /* and the properties Chrome gives a node before anyone sets them (v1.490): an unset buffer or curve is null, not a
       param the mock made up on first touch (playGrainPad read a bed's empty source as a buffer of NaN seconds) */
    if(STRICT){ const D=NODE_DEFAULTS[kind]; if(D) for(const k in D) self[k]=D[k]; if(SOURCE[kind]) self.onended=null; }
    if(!registry) names[self.__id]=kind;
    KINDS[kind]=(KINDS[kind]||0)+1;
    let bufSet=false;
    const px=new Proxy(self,{get(t,k){ if(k in t) return t[k]; const p=G.strictParam(G.mkParam(k)); t[k]=p; return p; },
      set(t,k,v){
        if(STRICT){
          if(kind==='buffer'&&k==='buffer'&&v!=null){ if(bufSet) refuse('InvalidStateError',"Failed to set the 'buffer' property on 'AudioBufferSourceNode': Cannot set buffer to non-null after it has been already been set to a non-null buffer"); bufSet=true; }
          if(kind==='shaper'&&k==='curve'&&v!=null){ if(!(v instanceof Float32Array)) refuse('TypeError',"Failed to set the 'curve' property on 'WaveShaperNode': The provided value is not of type '(Float32Array or null)'.");
            if(v.length<2) refuse('InvalidAccessError',"Failed to set the 'curve' property on 'WaveShaperNode': The curve length provided ("+v.length+") is less than the minimum bound (2)."); }
          if(kind==='osc'&&k==='type'&&v==='custom') refuse('InvalidStateError',"Failed to set the 'type' property on 'OscillatorNode': 'type' cannot be set directly to 'custom'.  Use setPeriodicWave() to create a custom Oscillator type.");
        }
        t[k]=v; return true; }});
    if(ended){ meta.px=px; G.META.set(px,meta); }
    if(registry) G.REG.push({w:new WeakRef(px),kind,at:G.CT(),perm:G.PERMANENT,st:(!G.PERMANENT&&(id%7===0))?new Error().stack.split('\n').slice(2,6).map(x=>x.trim().replace(/^at /,'').replace(/ [(].*$/,'')).join(' < '):null});
    return px; };
  G.mkBuf=function mkBuf(c,l,r){const cs=[...Array(c)].map(()=>new Float32Array(8));return{numberOfChannels:c,length:l,sampleRate:r,duration:l/r,
    getChannelData:i=>{ if(STRICT&&!(i>=0&&i<c)) refuse('IndexSizeError',"Failed to execute 'getChannelData' on 'AudioBuffer': channel index ("+i+") exceeds number of channels ("+c+")"); return cs[i]; }};};
  /* WebIDL's unsigned long, and the sizes a context accepts (v1.490) */
  const ulong=x=>{ const n=num(x); return Number.isFinite(n)?(Math.trunc(n)>>>0):0; };
  const sizes=(m,what,c,l,r)=>{ const C=ulong(c), L=ulong(l), R=fin(r,m,what);
    if(C<1||C>32) refuse('NotSupportedError',"Failed to execute '"+m+"' on '"+what+"': The number of channels provided ("+C+") is outside the range [1, 32].");
    if(L<1) refuse('NotSupportedError',"Failed to execute '"+m+"' on '"+what+"': The number of frames provided ("+L+") is less than or equal to the minimum bound (0).");
    if(R<3000||R>768000) refuse('NotSupportedError',"Failed to execute '"+m+"' on '"+what+"': The sample rate provided ("+R+") is outside the range [3000, 768000]."); };
  G.Ctx=class Ctx{ constructor(){this.sampleRate=44100;this.currentTime=0;this.destination=G.node('destination');this.destination.context=this;this.state='running';}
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
  if(STRICT){ const BA='BaseAudioContext', P=G.Ctx.prototype;
    /* every node knows its context, as a browser's does (disposeBenchDeck reads the time from it) */
    for(const m of Object.getOwnPropertyNames(P)) if(/^create/.test(m)&&typeof P[m]==='function'){ const f=P[m]; P[m]=function(){ const n=f.apply(this,arguments); if(n&&n.__id) n.context=this; return n; }; }
    const cd=P.createDelay; P.createDelay=function(max){ if(max!==undefined){ const n=fin(max,'createDelay',BA,true);
        if(!(n>0&&n<180)) refuse('NotSupportedError',"Failed to execute 'createDelay' on '"+BA+"': The max delay time provided ("+n+") is outside the range (0, 180)."); }
      return cd.apply(this,arguments); };
    const cb=P.createBuffer; P.createBuffer=function(c,l,r){ arity(arguments,3,'createBuffer',BA); sizes('createBuffer',BA,c,l,r); return cb.apply(this,arguments); };
    const cw=P.createPeriodicWave; P.createPeriodicWave=function(re,im){ arity(arguments,2,'createPeriodicWave',BA);
      const a=re&&re.length, b=im&&im.length;
      if(a!==b) refuse('IndexSizeError',"Failed to execute 'createPeriodicWave' on '"+BA+"': length of real array ("+a+") and length of imaginary array ("+b+") must match.");
      if(!(a>=2)) refuse('IndexSizeError',"Failed to execute 'createPeriodicWave' on '"+BA+"': length of real array ("+a+") must be at least 2.");
      return cw.apply(this,arguments); };
    const cs=P.createScriptProcessor; P.createScriptProcessor=function(bs,ci,co){ const B=bs===undefined?0:ulong(bs);
      if(B!==0&&[256,512,1024,2048,4096,8192,16384].indexOf(B)<0) refuse('IndexSizeError',"Failed to execute 'createScriptProcessor' on '"+BA+"': buffer size ("+B+") must be 0 or a power of two between 256 and 16384.");
      return cs.apply(this,arguments); };
    const OC=G.OfflineCtx; G.OfflineCtx=class OfflineAudioContext extends OC{ constructor(ch,len,sr){
      const o=(ch&&typeof ch==='object')?ch:null; sizes('OfflineAudioContext','OfflineAudioContext',o?(o.numberOfChannels==null?1:o.numberOfChannels):ch,o?o.length:len,o?o.sampleRate:sr);
      super(o?o.numberOfChannels:ch,o?o.length:len,o?o.sampleRate:sr); } }; }
  G.AudioContext=G.Ctx; G.OfflineAudioContext=G.OfflineCtx; G.fetch=()=>Promise.resolve({ok:false,json:()=>Promise.resolve({})});
  G.location={search:''};
  if(opts.corpus!==false) (0,eval)(wvsrc);   // window.WAIVOPS=..., in the global scope, as the page's <script src> does
  G.__harness={opts,app:APP}; return G.__harness;
}
module.exports={setup,app,ROOT};
