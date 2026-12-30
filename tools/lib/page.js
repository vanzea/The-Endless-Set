/* THE PAGE, FOR THE OFFLINE RENDERS (v1.455). What render-song.js and chord-lab.js each carried a copy of: the app's
   script read out of index.html, a DOM seeded with the page's own control defaults, the Web Audio emulator
   (tools/wa2.js) standing in for the browser's, the corpus tables, and a fetch that reads the project folder -- so a
   sample the page would load is loaded here too.
     setupPage({html, root, samples})   html: path to index.html; root: the folder samples/ lives in (default: the
                                        html's folder); samples:false answers 404 for everything under samples/,
                                        so the sample layers are silent -- "no samples means the layer is silent"
                                        -- and a render depends on the engine alone
   returns {HTML, js, LINE0, W, EMU, stackLabel}. It sets globals (document, window, AudioContext, fetch, timers), so
   it is called once per process: one render job per process is the rule these tools keep, because the emulator's
   bookkeeping (EMU) is a module-wide singleton. */
const fs=require('fs'), path=require('path');
let DONE=null;
function setupPage(opts){
  opts=opts||{};
  if(DONE) throw new Error('tools/lib/page.js: setupPage() was already called in this process -- one render job per process');
  const HTMLF=opts.html||path.join(__dirname,'..','..','index.html');
  const ROOT=opts.root||path.dirname(HTMLF), SAMPLES=opts.samples!==false;
  const W=require('../wa2.js'), EMU=W.EMU;
  const HTML=fs.readFileSync(HTMLF,'utf8');
  /* the script as the browser reads it (v1.467, ./page-script.js): one the browser would cut short is an error */
  const {L:LINES,a:sa,b:sb}=require('./page-script.js').pageScript(HTML,'tools/lib/page.js ('+HTMLF+')');
  /* the browser's dispatch, installed as the page installs it (v1.464, tools/lib/dispatch.js) -- the code added is two
     lines at the install call, so LINE0 still maps an eval line to its html line everywhere before it */
  const js=require('./dispatch.js').withBrowserDispatch(LINES.slice(sa+1,sb).join('\n')+'\n');
  const LINE0=sa+1; // html line (1-based) = eval line + LINE0
  /* ---- DOM, seeded with the page's own control defaults ---- */
  const DEF={};
  for(const m of HTML.matchAll(/<input\b[^>]*>/g)){ const t=m[0], id=(t.match(/\bid="([^"]+)"/)||[])[1]; if(!id) continue; const v=(t.match(/\bvalue="([^"]*)"/)||[])[1]; const ty=(t.match(/\btype="([^"]+)"/)||[])[1];
    DEF[id]={value:v!=null?v:'', checked:/\bchecked\b/.test(t), type:ty}; }
  for(const m of HTML.matchAll(/<select\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)){ const id=m[1]; const opts9=[...m[2].matchAll(/<option\b([^>]*)>/g)].map(o=>({v:(o[1].match(/value="([^"]*)"/)||[])[1], sel:/\bselected\b/.test(o[1])}));
    const s=opts9.find(o=>o.sel)||opts9[0]; DEF[id]={value:s&&s.v!=null?s.v:''}; }
  const CLS={};
  function mkClassList(i){ CLS[i]=CLS[i]||new Set(); const s=CLS[i]; return {add(c){s.add(c);},remove(c){s.delete(c);},toggle(c,f){ if(f===undefined){s.has(c)?s.delete(c):s.add(c);} else if(f)s.add(c); else s.delete(c);},contains(c){return s.has(c);}}; }
  function recCanvas(){ const ctx=new Proxy({},{get:(t,k)=>{ if(k==='measureText') return ()=>({width:10}); if(k==='createLinearGradient'||k==='createRadialGradient') return ()=>({addColorStop(){}}); if(k==='getImageData') return ()=>({data:new Uint8ClampedArray(4)}); return ()=>{}; },set:()=>true});
    return {width:0,height:0,style:{},getContext:()=>ctx,clientWidth:600,addEventListener(){},getBoundingClientRect(){return{width:600,height:100,left:0,top:0}}}; }
  const __EL={};
  function el(i){ if(String(i).indexOf('canvas')>=0||i==='#floorCv'||i==='#spectrum'){ if(!__EL[i]) __EL[i]=recCanvas(); return __EL[i]; } if(__EL[i]) return __EL[i];
    const id=String(i).replace(/^#/,''), d=DEF[id]||{};
    const b={id,style:{},options:[],selectedOptions:[],value:d.value!=null?d.value:'',checked:!!d.checked,classList:mkClassList(i),dataset:{},children:[],appendChild(){},append(){},prepend(){},remove(){},after(){},before(){},replaceChildren(){},scrollIntoView(){},focus(){},blur(){},insertBefore(){},lastChild:{remove(){}},addEventListener(){},removeEventListener(){},getContext(){return new Proxy({},{get:()=>()=>({})})},querySelector(){return el('q')},querySelectorAll(){return[]},insertAdjacentHTML(){},setAttribute(){},getAttribute(){return null},getBoundingClientRect(){return{width:100,height:100}},click(){},closest(){return null},dispatchEvent(){},clientWidth:600,width:0,height:0,cloneNode(){return el('clone')}};
    return __EL[i]=new Proxy(b,{get(t,k){if(k in t)return t[k];if(k==='textContent'||k==='innerHTML'||k==='title'||k==='innerText')return '';return t[k];},set(t,k,v){t[k]=v;return true;}}); }
  const PAGE_IDS=new Set((HTML.match(/id="[^"]+"/g)||[]).map(x=>x.slice(4,-1)));
  global.document=new Proxy({hidden:false,visibilityState:'visible',getElementById:i=>PAGE_IDS.has(i)?el('#'+i):null,querySelector:s=>el(s),querySelectorAll:()=>[],createElement:t=>el(t+Math.random()),addEventListener(){},removeEventListener(){},body:el('body'),head:el('head'),documentElement:el('root')},{get(t,k){return (k in t)?t[k]:undefined;}});
  global.window=global; global.addEventListener=()=>{}; global.removeEventListener=()=>{}; const LS=new Map();
  global.localStorage={getItem:k=>LS.has(k)?LS.get(k):null,setItem:(k,v)=>LS.set(k,String(v)),removeItem:k=>LS.delete(k)};
  global.sessionStorage=global.localStorage;
  global.requestAnimationFrame=()=>0; global.cancelAnimationFrame=()=>{};
  /* the emulator refuses what Chrome refuses (v1.496, tools/wa2.js), an offline context of a size Chrome cannot make
     among it: the page's OfflineAudioContext checks its sizes, and the live context, which takes none, does not */
  global.AudioContext=W.OfflineCtx; global.OfflineAudioContext=W.OfflineAudioContext_||W.OfflineCtx; global.webkitAudioContext=W.OfflineCtx; global.AudioWorkletNode=W.AudioWorkletNode_;
  /* A WORKLET MODULE IS READ BACK BY ITS URL (v1.490). The page builds each module from a string in a Blob and hands its
     object URL to addModule; a Blob built from strings keeps its text here, and its URL is filed in EMU.modules, so the
     emulator can run the page's own processor -- the 303's diode ladder -- rather than a copy of it. */
  { const NB=global.Blob, ocu=URL.createObjectURL.bind(URL);
    if(NB&&!NB.__keepsText){ class Blob extends NB{ constructor(parts,o){ super(parts,o); if(Array.isArray(parts)&&parts.length&&parts.every(p=>typeof p==='string')) this.__text=parts.join(''); } }
      Blob.__keepsText=true; global.Blob=Blob;
      URL.createObjectURL=function(b){ const u=ocu(b); if(b&&typeof b.__text==='string') EMU.modules.set(u,b.__text); return u; }; } }
  global.location={search:'',href:'file:///x/index.html',hash:'',pathname:'/x/index.html'};
  try{ global.navigator={userAgent:'node',platform:'x',maxTouchPoints:0,mediaSession:null}; }catch(e){}
  /* TIMERS. A zero or short timer is a wait inside the render job itself -- musicRenderJob yields with setTimeout(r,0)
     and polls a resampled chord build every 5 ms -- so it fires, in real time. A long one is the page's own
     background work (the recipe regression is scheduled 2.5 s after load) or its interface, and does not: it would
     run in the middle of a render. Before v1.455 every timer over 0 ms was dropped, so a record whose chord voice
     resamples waited for a poll that never came and the process quietly ran out of work. */
  const realST=setTimeout; global.setTimeout=(fn,ms,...a)=>((ms|0)>50?0:realST(fn,ms|0,...a)); global.setInterval=()=>0; global.clearTimeout=()=>{}; global.clearInterval=()=>{};
  global.fetch=async(url)=>{ const rel=decodeURIComponent(String(url).split('?')[0]), p=path.join(ROOT,rel);
    const none={ok:false,status:404,json:async()=>({}),text:async()=>'',arrayBuffer:async()=>new ArrayBuffer(0)};
    if(!SAMPLES&&/^[.]?[/]?samples[/]/.test(rel)) return none;
    if(!fs.existsSync(p)) return none;
    const b=fs.readFileSync(p); return {ok:true,status:200,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),json:async()=>JSON.parse(b.toString()),text:async()=>b.toString()}; };
  try{ const wv=fs.readFileSync(path.join(ROOT,'waivops-tables.js'),'utf8'); (0,eval)(wv); }catch(e){}
  /* which app function made a node: the first two app frames, with the page's line numbers */
  function stackLabel(){ Error.stackTraceLimit=30; const fr=[];
    for(const l of new Error().stack.split('\n')){
      if(l.indexOf('<anonymous>:')<0||/\[as create\w+\]/.test(l)) continue;            // not app code, or the app's own node-factory wrapper
      const m=l.match(/<anonymous>:(\d+):\d+\)?\s*$/), fn=(l.match(/at (?:Object\.|new )?([A-Za-z_$][\w$.]*) \(/)||[])[1]||'?';
      const nested=(l.match(/eval at/g)||[]).length>1;                                  // re-evaluated (musicRenderJob): its line is not the page's
      fr.push(nested?fn:fn+'@'+(+m[1]+LINE0)); }
    return fr.length?fr[0]+(fr[1]?' <'+fr[1]:''):'?'; }
  EMU.where=stackLabel;   // a refused call is filed under the app frame that made it (v1.496)
  DONE={HTML,js,LINE0,W,EMU,stackLabel,ROOT};
  return DONE;
}
/* the record a code names: a TC8 code, or its bare base64 recipe */
function recipeOf(code){ return JSON.parse(Buffer.from(String(code).trim().replace(/^TC8:/,''),'base64').toString()); }
module.exports={setupPage,recipeOf};
