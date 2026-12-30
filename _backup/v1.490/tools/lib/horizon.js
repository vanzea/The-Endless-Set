/* THE FAR FIELD, MEASURED (v1.477). A sound into a real deck's HORIZON -- built by mkDeck, set for a record of the
   given style by the deck's own load (applyMfx -> horizonLoad) -- and its return alone, rendered on the Web Audio
   emulator: how long the tail takes to die away, how wide it is, what it keeps out of the low end, what the shimmer
   adds an octave up, and how the swell rises and settles. The lab v1.477 and v1.478 were tuned in.
     const {horizonLab}=require('./tools/lib/horizon.js');
     const r=await horizonLab({style:'ambient techno', seed:11, bpm:120, source:'chord'|'sine', shim, swell:{at,release},
                               seconds:20, eco});
   source  'chord': an A minor chord of four sawtooths, panned as the chord engines pan, for 0.6 s from 0.2 s;
           'sine': a 330 Hz sine for 0.4 s (the shimmer's pitch is read on it)
   shim    overrides the record's shimmer amount (0-1); null keeps the style's
   swell   {at, release}: the return rising from `at` (s) and settling at `release` (s), as horizonBar does
   eco     ECO on before the record loads (the shimmer and the bloom unplugged)
   returns {hz (the record's facet), gate, shimGate, tail (the convolver's buffer, s), rows:[{t, db, side}] (0.25 s
   windows of the return: level re its peak, side re mid), t60 (s, fitted between 1.5 s and the tail's two thirds), corr
   (L/R over 1.5-5 s), bands (dB re 200-500 Hz over 1.5-4.5 s: lo <120 Hz, b1 500-1k, b2 1-2k, b3 2-4k), peaks (the
   strongest frequency in 280-380, 560-760 and 1120-1520 Hz, with its level re the strongest of the three)}. One lab per
   process (tools/lib/page.js). */
const {setupPage}=require('./page.js');
function horizonLab(O){
  O=Object.assign({style:'ambient techno',seed:11,bpm:120,source:'chord',shim:null,swell:null,seconds:20,eco:false},O||{});
  const PG=setupPage({html:O.html,root:O.root,samples:false});
  const {js,EMU}=PG; EMU.verbose=false;
  return new Promise((RESOLVE,REJECT)=>{
    try{ eval(js+`;(async function(){
      EMU.clock=()=>0; djLog=function(){}; clog=function(){};
      const SR=44100, T=O.seconds;
      RENDER.on=true; RENDER.len=T; initAudio(); const oc=AC;
      if(O.eco) ECO=true;
      transport.bpm=transport.targetBpm=O.bpm;
      const d=mkDeck(0), A=d.audio;
      const tr=composeTrack({seed:O.seed,style:O.style,camelot:5,bpm:O.bpm,energy:5}); d.track=tr;
      applyMfx(d,tr);   // the load's own settings for the record: horizonLoad
      if(O.shim!=null){ hzSet(A,{shim:O.shim},.06,0); if(O.shim>0) A.hzShGate.open(); }
      A.hzRet.connect(oc.destination);   // the return alone; the deck itself stays at its parked zero
      const src=AC.createGain(); src.connect(A.hzIn); src.gain.value=0;
      if(O.source==='sine'){ const o=AC.createOscillator(); o.frequency.value=330; o.connect(src); o.start(.2); o.stop(.6);
        src.gain.setValueAtTime(0,.2); src.gain.linearRampToValueAtTime(.3,.21); src.gain.setValueAtTime(.3,.58); src.gain.linearRampToValueAtTime(0,.6); }
      else { [57,60,64,69].forEach((m,i)=>{ const o=AC.createOscillator(), p=AC.createStereoPanner(); o.type='sawtooth'; o.frequency.value=440*Math.pow(2,(m-69)/12);
          p.pan.value=[-.35,-.12,.12,.35][i]; o.connect(p); p.connect(src); o.start(.2); o.stop(.82); });
        src.gain.setValueAtTime(0,.2); src.gain.linearRampToValueAtTime(.25,.22); src.gain.setValueAtTime(.25,.78); src.gain.linearRampToValueAtTime(0,.8); }
      if(O.swell){ hzSet(A,{ret:1.58},O.swell.at,.5); hzSet(A,{ret:1},O.swell.release,.5); }
      const gate=!!A.hzGate.on, shimGate=!!A.hzShGate.on;
      const b=await oc.startRendering(); RENDER.on=false;
      const L=b.getChannelData(0), R=b.getChannelData(1), W=Math.round(SR*.25), rows=[];
      for(let k=0;k*W<L.length;k++){ let sl=0,sm=0,ss=0; for(let i=k*W;i<Math.min(L.length,(k+1)*W);i++){ const l=L[i],r=R[i]; sl+=l*l+r*r; const m=(l+r)/2,s=(l-r)/2; sm+=m*m; ss+=s*s; }
        rows.push({t:+(k*.25).toFixed(2),e:sl/(2*W),side:10*Math.log10((ss+1e-30)/(sm+1e-30))}); }
      const pk=Math.max(...rows.map(r=>r.e)); rows.forEach(r=>{ r.db=+(10*Math.log10(r.e/pk+1e-30)).toFixed(1); r.side=+r.side.toFixed(1); delete r.e; });
      const fit=(a,b9)=>{ const P=rows.filter(r=>r.t>=a&&r.t<=b9); const n=P.length, mx=P.reduce((s,r)=>s+r.t,0)/n, my=P.reduce((s,r)=>s+r.db,0)/n;
        const sxy=P.reduce((s,r)=>s+(r.t-mx)*(r.db-my),0), sxx=P.reduce((s,r)=>s+(r.t-mx)*(r.t-mx),0); return sxy/sxx; };
      const tail=A.hzConv&&A.hzConv.buffer?A.hzConv.buffer.duration:0;
      const slope=fit(1.5,Math.min(Math.max(3,tail*2/3),T-1)), t60=slope<0?-60/slope:Infinity;
      let lr=0,ll=0,rr=0; for(let i=Math.round(1.5*SR);i<Math.min(L.length,5*SR);i++){ lr+=L[i]*R[i]; ll+=L[i]*L[i]; rr+=R[i]*R[i]; }
      const N2=1<<17, re=new Float64Array(N2), im=new Float64Array(N2), off=Math.round(1.5*SR);
      for(let i=0;i<N2&&off+i<L.length;i++){ const w=.5-.5*Math.cos(2*Math.PI*i/N2); re[i]=(L[off+i]+R[off+i])*.5*w; }
      (function fft(re,im){ const n=re.length; for(let i=1,j=0;i<n;i++){ let bit=n>>1; for(;j&bit;bit>>=1) j^=bit; j^=bit; if(i<j){ let t=re[i]; re[i]=re[j]; re[j]=t; t=im[i]; im[i]=im[j]; im[j]=t; } }
        for(let len=2;len<=n;len<<=1){ const ang=-2*Math.PI/len, wr=Math.cos(ang), wi=Math.sin(ang), h=len>>1; for(let i=0;i<n;i+=len){ let cr=1,ci=0; for(let k=0;k<h;k++){ const x=i+k, y=x+h, tr9=re[y]*cr-im[y]*ci, ti=re[y]*ci+im[y]*cr; re[y]=re[x]-tr9; im[y]=im[x]-ti; re[x]+=tr9; im[x]+=ti; const nr=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=nr; } } } })(re,im);
      const mag=k=>re[k]*re[k]+im[k]*im[k], bin=f=>Math.round(f*N2/SR);
      const band=(f0,f1)=>{ let e=0; for(let k=bin(f0);k<=bin(f1);k++) e+=mag(k); return e; }, dB=x=>10*Math.log10(x+1e-30);
      const ref=band(200,500), bands={lo:+(dB(band(20,120))-dB(ref)).toFixed(1),b1:+(dB(band(500,1000))-dB(ref)).toFixed(1),b2:+(dB(band(1000,2000))-dB(ref)).toFixed(1),b3:+(dB(band(2000,4000))-dB(ref)).toFixed(1)};
      const peakIn=(f0,f1)=>{ let best=-1,bk=0; for(let k=bin(f0);k<=bin(f1);k++){ const m=mag(k); if(m>best){ best=m; bk=k; } } return {f:+(bk*SR/N2).toFixed(1),e:best}; };
      const P3=[peakIn(280,380),peakIn(560,760),peakIn(1120,1520)], top=Math.max(...P3.map(p=>p.e));
      const peaks=P3.map(p=>({f:p.f,db:+(dB(p.e)-dB(top)).toFixed(1)}));
      RESOLVE({hz:tr.voice.chd.hz||null,gate,shimGate,tail:+tail.toFixed(2),rows,t60:+t60.toFixed(1),corr:+(lr/Math.sqrt(ll*rr+1e-30)).toFixed(2),bands,peaks});
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
module.exports={horizonLab};
