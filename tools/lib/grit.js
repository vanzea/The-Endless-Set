/* THE GRIT LAB (v1.498). The grit lane's sources, each alone, on the Web Audio emulator (tools/wa2.js), which runs the
   page's own worklet (GRIT_PROCESSOR): a source's chain built by the engine (gritChain) into an OfflineAudioContext, at
   level 1 with its calibration taken out, its parameters moved bar by bar as a section's span moves them
   (gritSourceBar), for `seconds` at `bpm`, `draws` times a source (a section index each, so each draw is the span of
   another section; the Plethora draws every program in turn, tuned where it has a pitch). Per draw:
     lk      its loudness over the render after the first bar, K-weighted (BS.1770), ungated
     peakDb  its sample peak
   what GRIT_CAL is measured from: each source's median brought to one loudness.
     const {rows}=await gritLab({html, draws:20, seconds:8});
   npDraws: the Plethora drawn that many times a program instead (its calibration is a program's own).
   From the command line:  node tools/lib/grit.js [index.html] [draws] [npDraws] [kinds,...] > rows.json
   One lab per process (tools/lib/page.js). */
const {setupPage}=require('./page.js'), LOUD=require('./loudness.js');
function gritLab(O){
  O=Object.assign({draws:12,npDraws:0,seconds:8,bpm:140,kinds:["noise","gendy","dust","fm","np"]},O||{});
  const PG=setupPage({html:O.html,root:O.root,samples:false});
  const {js,EMU}=PG; EMU.verbose=false;
  return new Promise((RESOLVE,REJECT)=>{
    try{ eval(js+`;(async function(){
      EMU.clock=()=>0; djLog=function(){}; clog=function(){};
      if(O.prelude) eval(O.prelude);
      const SR=44100, LEN=Math.ceil(O.seconds*SR), bd=240/O.bpm, nb=Math.ceil(O.seconds/bd)+1, rows=[];
      const kWeight=LOUD.kWeight;
      const jobs=[]; for(const kind of O.kinds){ if(kind==="np"&&O.npDraws){ for(let pg=0;pg<20;pg++) for(let j=0;j<O.npDraws;j++) jobs.push([kind,pg*O.npDraws+j,pg]); } else for(let j=0;j<O.draws;j++) jobs.push([kind,j,kind==="np"?j%20:null]); }
      for(const [kind,j,pgm] of jobs){
        const oc=new OfflineAudioContext(2,LEN,SR); AC=oc; await gritContext(AC).promise;
        const out=AC.createGain(); out.connect(AC.destination);
        const tr={seed:(j*2654435761+97)>>>0,rootMidi:38+(j*5)%12,bpm:O.bpm,grit:{src:[kind]}}, d={audio:{gtBus:out}}, G={tr,ch:{}};
        const C=gritChain(d,G,kind); if(!C){ rows.push({kind,j,error:'no chain'}); continue; }
        C.cal.gain.value=1;
        const pk={s:kind,a:0,b:1e6,l:1}; if(kind==="np") pk.prog=pgm;
        C.lv.setValueAtTime(C.pre,0);
        for(let b=0;b<nb;b++) gritSourceBar(C,kind,tr,{i:j,rel:b,L:1e6},pk,b*bd,bd);
        const buf=await oc.startRendering(), L=buf.getChannelData(0), R=buf.getChannelData(1), s0=Math.min(L.length-1,Math.round(bd*SR));
        const kL=kWeight(L.subarray(s0),SR), kR=kWeight(R.subarray(s0),SR); let ks=0, pkv=0, nf=0;
        for(let i=0;i<kL.length;i++) ks+=kL[i]*kL[i]+kR[i]*kR[i];
        for(let i=0;i<L.length;i++){ const a=Math.abs(L[i]), b=Math.abs(R[i]); if(!Number.isFinite(a)||!Number.isFinite(b)) nf++; else pkv=Math.max(pkv,a,b); }
        rows.push({kind,j,prog:pk.prog,lk:ks>0?-0.691+10*Math.log10(ks/kL.length):-Infinity,peakDb:pkv>0?20*Math.log10(pkv):-Infinity,nonfinite:nf});
      }
      RESOLVE({rows});
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
module.exports={gritLab};
if(require.main===module){
  const path=require('path'), html=process.argv[2]||path.join(__dirname,'..','..','index.html'), draws=+(process.argv[3]||12), npDraws=+(process.argv[4]||0), kinds=process.argv[5]?process.argv[5].split(','):undefined;
  gritLab(Object.assign({html,draws,npDraws},kinds?{kinds}:{})).then(r=>{ process.stdout.write(JSON.stringify(r)+'\n'); process.exit(0); }).catch(e=>{ console.error(e&&e.stack||e); process.exit(1); });
}
