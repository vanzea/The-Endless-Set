/* ONE CHORD, MEASURED, AS A MODULE (v1.455; the engine of tools/chord-lab.js since v1.453). Renders a chord through
   the real playChord on tools/wa2.js, once as is and once with its waveshapers made linear, and measures the level,
   the distortion (the products against the chord, after matching level) and the spectral centroid -- the lab the
   rhodes bark was calibrated in.
     const {chordLab}=require('./tools/lib/chord.js');
     const rows=await chordLab({code, tones:[1,2.03], vels:[.53,1], notes:[57,60,64,67], engine:'organ', extra:{}});
   code (or spec, a commission) supplies the chord voice (the record's own tr.voice.chd); engine (or engines, a list)
   and extra override it.
   Each row:
     {tone, v, centroid (Hz), peakDb, rmsDb, linRmsDb, distortionDb (null when no waveshaper was built), shapers}
   seed: the seed both takes of every chord draw their noise and variation from (default 1876013465).
   One chordLab per process (see tools/lib/page.js); it renders as many chords as it is asked for. */
const {setupPage,recipeOf}=require('./page.js');
function chordLab(O){
  O=Object.assign({tones:[1,1.5,2.03],vels:[.53,.7,.9,1],notes:[57,60,64,67]},O||{});
  const PG=setupPage({html:O.html,root:O.root,samples:O.samples});
  const {js,EMU}=PG;
  EMU.verbose=false;
  return new Promise((RESOLVE,REJECT)=>{
    try{ eval(js+`;(async function(){
      EMU.clock=()=>0; EMU.verbose=false;
      const tr=composeTrack(O.spec?O.spec:{musicRecipe:recipeOf(O.code)});
      const base=Object.assign({},tr.voice.chd);
      /* THE SAME DICE FOR BOTH TAKES (v1.455). The noise bank and every per-hit variation draw from Math.random, so
         the take as is and the take made linear differed by more than their waveshapers, and the difference was
         counted as distortion; and two runs of the lab gave two centroids (the organ key click picks its noise buffer
         from RND, which the app seeds at load from the clock). Each take now starts from the same seed, for both. */
      const MR=Math.random, RND0=RND, SEED=O.seed!=null?O.seed:1876013465;
      async function one(v,tone,lin){
        Math.random=mulberry32(SEED); RND=mulberry32(SEED^0x5EED);   // RND too: the key click picks its noise buffer from it
        const oc=new OfflineAudioContext(2,44100*2,44100); AC=oc; NOISE_BANK.length=0;
        for(let k=0;k<2;k++){ const b9=AC.createBuffer(1,44100,44100), d9=b9.getChannelData(0); for(let i=0;i<d9.length;i++) d9[i]=Math.random()*2-1; NOISE_BANK.push(b9); } noiseBuf=NOISE_BANK[0];
        const SH=[]; EMU.onShaper=s=>{ if(lin) s._linear=true; SH.push(s); };
        const out=AC.createGain(); out.connect(AC.destination);
        const vc=Object.assign({},base,O.engine?{engine:O.engine}:{},O.extra||{},{toneMul:tone});
        playChord(out,.05,O.notes,.45,v,base.lp||2400,vc,null,null,'chd');
        const buf=await oc.startRendering(); EMU.onShaper=null;
        return {L:buf.getChannelData(0).slice(),R:buf.getChannelData(1).slice(),shapers:SH.length};
      }
      const dB=x=>20*Math.log10(x);
      const rows=[];
      const ENG=O.engines||[O.engine||null];   // several engines in one lab (v1.456): each row says which
      for(const eng of ENG) for(const tone of O.tones) for(const v of O.vels){ O.engine=eng;
        const a=await one(v,tone,false), b=await one(v,tone,true);
        let sa=0,sab=0,sbb=0,pk=0; for(let i=0;i<a.L.length;i++){ for(const [x,y] of [[a.L[i],b.L[i]],[a.R[i],b.R[i]]]){ sa+=x*x; sab+=x*y; sbb+=y*y; pk=Math.max(pk,Math.abs(x)); } }
        const g=sbb>0?sab/sbb:1; let sd=0; for(let i=0;i<a.L.length;i++){ const dl=a.L[i]-g*b.L[i], dr=a.R[i]-g*b.R[i]; sd+=dl*dl+dr*dr; }
        let sbl=0; for(let i=0;i<b.L.length;i++) sbl+=b.L[i]*b.L[i]+b.R[i]*b.R[i];
        const N=16384, re=new Float64Array(N), im=new Float64Array(N); for(let i=0;i<N&&i<a.L.length;i++){ const w=.5-.5*Math.cos(2*Math.PI*i/N); re[i]=(a.L[i]+a.R[i])*.5*w; }
        (function fft(re,im){ const n=re.length; for(let i=1,j=0;i<n;i++){ let bit=n>>1; for(;j&bit;bit>>=1) j^=bit; j^=bit; if(i<j){ let t=re[i]; re[i]=re[j]; re[j]=t; t=im[i]; im[i]=im[j]; im[j]=t; } }
          for(let len=2;len<=n;len<<=1){ const ang=-2*Math.PI/len, wr=Math.cos(ang), wi=Math.sin(ang), h=len>>1; for(let i=0;i<n;i+=len){ let cr=1,ci=0; for(let k=0;k<h;k++){ const x=i+k, y=x+h, tr9=re[y]*cr-im[y]*ci, ti=re[y]*ci+im[y]*cr; re[y]=re[x]-tr9; im[y]=im[x]-ti; re[x]+=tr9; im[x]+=ti; const nr=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=nr; } } } })(re,im);
        let num=0,den=0; for(let k=1;k<N/2;k++){ const m=Math.hypot(re[k],im[k]); num+=m*k*44100/N; den+=m; }
        rows.push({engine:eng||base.engine,tone,v,centroid:num/Math.max(1e-12,den),peakDb:dB(pk),rmsDb:dB(Math.sqrt(sa/(2*a.L.length))),linRmsDb:dB(Math.sqrt(sbl/(2*b.L.length))),
          distortionDb:a.shapers?dB(Math.sqrt(sd/sa)):null,shapers:a.shapers});
      }
      Math.random=MR; RND=RND0; RESOLVE(rows);
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
module.exports={chordLab};
