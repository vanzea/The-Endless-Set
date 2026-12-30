// F37: distort-then-sum (one shaper per note) vs sum-then-distort (one per chord).
// The curve and trim are the app's: makeSatCurveHR(1.45) over a +/-SAT_K domain
// with a 1/SAT_K trim in front.
const SAT_K=3, N=2048, SR=48000;
function curve(k){ const c=new Float32Array(N), nrm=Math.tanh(k);
  for(let i=0;i<N;i++){ const x=(i/(N-1)*2-1)*SAT_K; c[i]=Math.tanh(k*x)/nrm; } return c; }
function shape(c,x){ // WaveShaper's own interpolation, over [-1,1]
  const v=Math.max(-1,Math.min(1,x)), f=(v+1)/2*(N-1), i=Math.floor(f), fr=f-i;
  return i>=N-1?c[N-1]:c[i]+(c[i+1]-c[i])*fr; }
const C=curve(1.45);
const drive=x=>shape(C,x/SAT_K);

// one voice: 3 detuned saws (the app's dets/CTR shape, simplified to the
// same count and spread) at a midi note
const saw=(ph)=>2*(ph-Math.floor(ph))-1;
function voice(f0,dur,nrm){
  const dets=[-1,1], spread=9, CTR=1;
  return t=>{
    let s=CTR*saw(f0*t);
    dets.forEach(d=>{ s+=saw(f0*Math.pow(2,d*spread/1200)*t); });
    return s*nrm;
  };
}
function run(midis,shared){
  const nrm=1.15/Math.sqrt(midis.length*3)*(2/3)*2.3;   // the app's per-voice pre-gain, order of magnitude
  const vs=midis.map(m=>voice(440*Math.pow(2,(m-69)/12),1,nrm));
  const n=SR/2, out=new Float64Array(n);
  for(let i=0;i<n;i++){
    const t=i/SR;
    if(shared){ let s=0; for(const v of vs) s+=v(t); out[i]=drive(s); }
    else       { let s=0; for(const v of vs) s+=drive(v(t)); out[i]=s; }
  }
  return out;
}
function spectrum(x){
  const n=1<<14, re=new Float64Array(n), im=new Float64Array(n);
  for(let i=0;i<n;i++) re[i]=x[i]*(0.5-0.5*Math.cos(2*Math.PI*i/(n-1))); // hann
  // radix-2
  for(let i=1,j=0;i<n;i++){ let bit=n>>1; for(;j&bit;bit>>=1) j^=bit; j^=bit;
    if(i<j){ [re[i],re[j]]=[re[j],re[i]]; [im[i],im[j]]=[im[j],im[i]]; } }
  for(let len=2;len<=n;len<<=1){ const ang=-2*Math.PI/len;
    for(let i=0;i<n;i+=len) for(let k=0;k<len/2;k++){
      const wr=Math.cos(ang*k), wi=Math.sin(ang*k);
      const ur=re[i+k], ui=im[i+k];
      const vr=re[i+k+len/2]*wr-im[i+k+len/2]*wi, vi=re[i+k+len/2]*wi+im[i+k+len/2]*wr;
      re[i+k]=ur+vr; im[i+k]=ui+vi; re[i+k+len/2]=ur-vr; im[i+k+len/2]=ui-vi; } }
  const mag=new Float64Array(n/2);
  for(let i=0;i<n/2;i++) mag[i]=Math.hypot(re[i],im[i]);
  return mag;
}
const rms=a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length);
const db=x=>20*Math.log10(x+1e-20);

for(const [name,midis] of [['minor triad',[48,51,55]],['four-note m7',[48,51,55,58]],
                           ['five-note m11',[48,51,55,58,65]],['two-note',[48,55]]]){
  const A=run(midis,false), B=run(midis,true);
  // level-match B to A, then compare
  const g=rms(A)/rms(B);
  const Bn=B.map(x=>x*g);
  const SA=spectrum(A), SB=spectrum(Bn);
  const binHz=SR/(1<<14);
  const harm=new Set();
  midis.forEach(m=>{ const f=440*Math.pow(2,(m-69)/12);
    for(let h=1;h<80;h++){ const b=Math.round(h*f/binHz); if(b<SA.length) harm.add(b); } });
  const near=b=>{ for(let d=-2;d<=2;d++) if(harm.has(b+d)) return true; return false; };
  let hA=0,hB=0,iA=0,iB=0;
  for(let b=2;b<SA.length;b++){ if(near(b)){ hA+=SA[b]*SA[b]; hB+=SB[b]*SB[b]; }
                                else       { iA+=SA[b]*SA[b]; iB+=SB[b]*SB[b]; } }
  let diff=0, ref=0;
  for(let i=0;i<A.length;i++){ diff+=(A[i]-Bn[i])**2; ref+=A[i]*A[i]; }
  console.log(name.padEnd(14)+
    ' non-harmonic energy: per-note '+db(Math.sqrt(iA/hA)).toFixed(1).padStart(6)+
    ' dB   shared '+db(Math.sqrt(iB/hB)).toFixed(1).padStart(6)+' dB'+
    '   |  null-test residual '+db(Math.sqrt(diff/ref)).toFixed(1).padStart(6)+' dB'+
    '   |  level '+db(1/g).toFixed(2).padStart(6)+' dB');
}
