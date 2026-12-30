/* WHO WRITES WHAT (v1.456). A census of every write to every long-lived AudioParam during a simulated night: the real
   DJ loop (tick(), commissions, blends, moves) on the test harness's mock graph, for N minutes of set.
   For each parameter of a node built before the music starts (the decks and the master chain), it lists the places
   in index.html that wrote it, how many times, and with which kind of write ("=" a plain value, "set" setValueAtTime,
   "ramp"/"exp" ramps, "target" setTargetAtTime, "curve", "cancel"/"hold").
     node tools/param-census.js [minutes=25] [--json out.json] [--min 2]
   --min n  list only the parameters written from at least n places (default 2). */
const path=require('path'), fs=require('fs');
const ARGV=process.argv.slice(2), opt=k=>ARGV.includes(k)?ARGV[ARGV.indexOf(k)+1]:null;
const MIN=+(opt('--min')||2), JSONOUT=opt('--json');
const MINUTES=+(ARGV.find((a,i)=>/^[0-9.]+$/.test(a)&&!/^--/.test(ARGV[i-1]||''))||25);
const H=require(path.join(__dirname,'..','tests','lib','harness.js'));
const {app}=H; const {HTML}=app(); const L=HTML.split('\n'); const LINE0=L.findIndex(l=>l.trim()==='<script>')+1;
H.setup({ended:true});
/* a parameter that remembers who wrote it */
let LIVE=false, PERM=true; const PARAMS=new Set();
/* the writer is the nearest NAMED app function on the stack (an arrow inside a forEach belongs to its caller), and a
   pure helper (cancelHold) is skipped so that its caller is named */
function site(){ const st=new Error().stack.split('\n'); for(const l of st){ const m=l.match(/<anonymous>:(\d+):\d+\)?\s*$/); if(!m) continue; const fn=(l.match(/at (?:Object\.|new )?([A-Za-z_$][\w$.]*) \(/)||[])[1];
    if(!fn||/^(eval|forEach|map|cancelHold)$/.test(fn)||/^(Array|Object)\./.test(fn)) continue; return fn+'@'+(+m[1]+LINE0); } return '?'; }
global.mkParam=function(name){ let v=0; const o={__name:name,__perm:PERM,__w:new Map()};
  const rec=(kind)=>{ if(!LIVE||!o.__perm) return; const k=site()+' '+kind; o.__w.set(k,(o.__w.get(k)||0)+1); };
  Object.defineProperty(o,'value',{get(){return v;},set(x){ v=x; rec('='); },enumerable:true});
  o.setValueAtTime=x=>{ v=x; rec('set'); }; o.linearRampToValueAtTime=x=>{ v=x; rec('ramp'); }; o.exponentialRampToValueAtTime=x=>{ v=x; rec('exp'); };
  o.setTargetAtTime=x=>{ v=x; rec('target'); }; o.setValueCurveAtTime=()=>{ rec('curve'); }; o.cancelScheduledValues=()=>{ rec('cancel'); }; o.cancelAndHoldAtTime=()=>{ rec('hold'); };
  if(PERM) PARAMS.add(o); return o; };   // only the long-lived ones are kept: a night makes millions of note parameters
global.__CENSUS={setLive:x=>{LIVE=x;},setPerm:x=>{PERM=x;}};
/* the mock makes a node's parameters on first touch: a long-lived node's are made while it is built (v1.459) */
{ const PL0=['gain','frequency','Q','detune','delayTime','threshold','ratio','knee','attack','release','pan','offset','playbackRate'];
  const node0=global.node; global.node=function(kind){ const px=node0.apply(this,arguments); if(PERM) for(const p of PL0) void px[p]; return px; }; }
const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
global.__QQ=Q; global.__PARAMS=PARAMS;
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  /* names for the long-lived parameters: deck nodes by their key in d.audio (and one level inside), the rest by owner */
  const NAME=new Map();
  decks.forEach((d,i)=>{ const A=d.audio; for(const k of Object.keys(A)){ const n=A[k]; if(!n||typeof n!=='object') continue;
      const tag=(obj,label)=>{ for(const p of ['gain','frequency','Q','detune','delayTime','threshold','ratio','knee','attack','release','pan','playbackRate','offset']){ const x=obj&&obj.__id?obj[p]:null; if(x&&x.__w&&!NAME.has(x)) NAME.set(x,label+'.'+p); } };
      if(n.__id) tag(n,'deck'+i+'.'+k); else for(const k2 of Object.keys(n)){ const m=n[k2]; if(m&&m.__id) tag(m,'deck'+i+'.'+k+'.'+k2); } } });
  __CENSUS.setPerm(false);
  state.personaIdx=2; state.curStyle='tech house'; state.catalog=[]; state.history=[]; state.reqQueue=[];
  transport.running=true; transport.bpm=124; transport.targetBpm=124;
  loadDeck(0,composeTrack({camelot:5,bpm:124,energy:5,style:'tech house'})); state.primary=0; decks[0].xGain=1;
  CT=()=>AC.currentTime; __CENSUS.setLive(true);
  const N=Math.round(${MINUTES}*60/.025);
  for(let i=0;i<N;i++){ AC.currentTime+=.025;
    try{ tick(); for(let k=0;k<__QQ.length;k++){ __QQ[k][0]-=25; if(__QQ[k][0]<=0){ const f=__QQ[k][1]; __QQ.splice(k,1); k--; try{f();}catch(e){} } } }catch(e){}
    if(i%40===0) fireEnded(); }
  __CENSUS.setLive(false);
  const rows=[]; for(const p of __PARAMS){ if(!p.__perm||!p.__w.size) continue; const sites=new Map();
    for(const [k,n] of p.__w){ const s=k.split(' ')[0]; sites.set(s,(sites.get(s)||0)+n); }
    const name=NAME.get(p)||('(master/global) '+p.__name);
    rows.push({name,param:p.__name,sites:sites.size,writes:[...p.__w.values()].reduce((a,b)=>a+b,0),by:[...p.__w.entries()].sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' x'+n)}); }
  rows.sort((a,b)=>b.sites-a.sites||b.writes-a.writes);
  /* the two decks are built alike: report deck 0 and the master, and keep deck 1 for the json */
  const show=rows.filter(r=>r.sites>=${MIN}&&!/^deck1[.]/.test(r.name));
  console.log('parameter writes over '+${MINUTES}+' min of a simulated night ('+(NOW()/60).toFixed(1)+' min of set time, '+state.played+' records played)');
  console.log('written from '+${MIN}+' or more places: '+show.length+' parameters (deck 0 and the master)');
  console.log('');
  for(const r of show){ console.log(String(r.sites).padStart(3)+' places  '+String(r.writes).padStart(7)+' writes  '+r.name); r.by.slice(0,14).forEach(b=>console.log('              '+b)); if(r.by.length>14) console.log('              ... '+(r.by.length-14)+' more'); }
  if(${JSON.stringify(!!JSONOUT)}) require('fs').writeFileSync(${JSON.stringify(JSONOUT||'')},JSON.stringify(rows,null,1));
  process.exit(0);
})();`);
