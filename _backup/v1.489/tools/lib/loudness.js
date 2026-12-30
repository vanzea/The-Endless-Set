/* LOUDNESS, AS BS.1770 MEASURES IT (v1.457). K-weighting (a +4 dB high shelf near 1.68 kHz and a high-pass near
   38 Hz, by the bilinear transform at the signal's own rate), then
     momentaryMax(L,R,SR)  the loudest 400 ms window, every 10 ms (LK) -- what one hit or one stab sounds like
     integrated(L,R,SR)    gated integrated loudness (LK): 400 ms blocks at 75% overlap, the absolute gate at -70 and
                           the relative gate 10 LU under the ungated mean -- what a stretch of a lane sounds like
   The same filter tools/lib/levels.js applies inside the page (it cannot require this file from there). */
function kWeight(x,SR){
  const bq=(b0,b1,b2,a1,a2)=>{ let x1=0,x2=0,y1=0,y2=0; return v=>{ const y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2; x2=x1; x1=v; y2=y1; y1=y; return y; }; };
  const shelf=(()=>{ const f0=1681.974450955533,G=3.999843853973347,Q=.7071752369554196,K=Math.tan(Math.PI*f0/SR),Vh=Math.pow(10,G/20),Vb=Math.pow(Vh,.4996667741545416),a0=1+K/Q+K*K;
    return bq((Vh+Vb*K/Q+K*K)/a0,2*(K*K-Vh)/a0,(Vh-Vb*K/Q+K*K)/a0,2*(K*K-1)/a0,(1-K/Q+K*K)/a0); })();
  const hp=(()=>{ const f0=38.13547087602444,Q=.5003270373238773,K=Math.tan(Math.PI*f0/SR),a0=1+K/Q+K*K; return bq(1/a0,-2/a0,1/a0,2*(K*K-1)/a0,(1-K/Q+K*K)/a0); })();
  const y=new Float64Array(x.length); for(let i=0;i<x.length;i++) y[i]=hp(shelf(x[i])); return y;
}
function blocks(L,R,SR,W,H){ const kL=kWeight(L,SR), kR=kWeight(R,SR), cs=new Float64Array(L.length+1);
  for(let i=0;i<L.length;i++) cs[i+1]=cs[i]+kL[i]*kL[i]+kR[i]*kR[i];
  const out=[]; for(let s=0;s+W<=L.length;s+=H) out.push((cs[s+W]-cs[s])/W); return out; }
const lk=ms=>ms>0?-0.691+10*Math.log10(ms):-Infinity;
function momentaryMax(L,R,SR){ const b=blocks(L,R,SR,Math.round(.4*SR),Math.round(.01*SR)); let m=0; for(const v of b) if(v>m) m=v; return lk(m); }
function integrated(L,R,SR){ const b=blocks(L,R,SR,Math.round(.4*SR),Math.round(.1*SR));
  const abs=b.filter(v=>lk(v)>-70); if(!abs.length) return -Infinity;
  const mean=abs.reduce((a,v)=>a+v,0)/abs.length, rel=abs.filter(v=>lk(v)>lk(mean)-10);
  return lk(rel.reduce((a,v)=>a+v,0)/Math.max(1,rel.length)); }
module.exports={kWeight,momentaryMax,integrated};
