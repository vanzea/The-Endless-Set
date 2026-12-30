/* THE INSTRUMENT LAB (v1.490; review-v1.488.md, H12-H19). Voices rendered alone on the Web Audio emulator
   (tools/wa2.js), where they leave the voice, and measured where the review found them wrong:
     drone    (H17) the drone of the records that draw one (24 by default): lowHz, its lowest oscillator; under40, the
              share of its energy under 40 Hz; lk, its momentary loudness at its breakdown level.
     voxLoop  (H13) held sung notes from the vocal library (samples:true; the first 20 files with a held slice, voxFiles):
              at every loop seam, burstDb, the 1.5-6 kHz level
              in the 4 ms around it against the note's own; stepDb, the level step across it.
     crash    (H12) every crash of the kit library (samples:true) as a drop plays it: endDb, its level in the 20 ms before
              its 5 s cap against its loudest 50 ms.
     rotor    (H18) ten short organ stabs and ten rhodes stabs into one bus: spreadDb, how far their left/right balance
              moves over the run (a rotor that never starts leaves every stab where the last one was).
     steps    (H14) one note of each of the five voices that ramped up and then stepped to a lower hold partway through
              the note -- the bass guitar, latex and m1 bass models, the stab lead and the sub dive: burstDb, the
              level above 4 kHz in the 3 ms around the step, against the note's own level above 4 kHz in its body
              (the median of 3 ms windows between its attack and the step); 0 dB or less is no click.
   One lab per process (tools/lib/page.js).
     const {instrumentLab}=require('./tools/lib/instruments.js');  const r=await instrumentLab({only:['steps']}); */
const {setupPage}=require('./page.js');
function instrumentLab(O){
  O=Object.assign({seed:1876013465},O||{});
  const PG=setupPage({html:O.html,root:O.root,samples:!!O.samples});
  const {js,EMU}=PG; EMU.verbose=false;
  return new Promise((RESOLVE,REJECT)=>{
    try{ eval(js+`;(async function(){
      EMU.clock=()=>0; djLog=function(){}; clog=function(){};
      for(const k of Object.keys(MIX)) MIX[k]=1; for(const k of Object.keys(MUTES)) delete MUTES[k];
      const SR=44100, MR=Math.random, RND0=RND;
      async function take(secs,fn,ch){
        Math.random=mulberry32(O.seed); RND=mulberry32(O.seed^0x5EED);
        const oc=new OfflineAudioContext(2,Math.round(secs*SR),SR); AC=oc; NOISE_BANK.length=0;
        for(let k=0;k<4;k++){ const b9=AC.createBuffer(1,SR,SR), d9=b9.getChannelData(0); for(let i=0;i<d9.length;i++) d9[i]=Math.random()*2-1; NOISE_BANK.push(b9); } noiseBuf=NOISE_BANK[0];
        const out=AC.createGain(); out.connect(AC.destination); await fn(out);
        const buf=await oc.startRendering(); return ch===2?[buf.getChannelData(0).slice(),buf.getChannelData(1).slice()]:buf.getChannelData(0).slice(); }
      const rms=(x,a,b)=>{ let s=0; const i0=Math.max(0,Math.round(a*SR)), i1=Math.min(x.length,Math.round(b*SR)); for(let i=i0;i<i1;i++) s+=x[i]*x[i]; return Math.sqrt(s/Math.max(1,i1-i0)); };
      const db=x=>20*Math.log10(Math.max(1e-12,x));
      const bq=(x,type,fc,q)=>{ const w=2*Math.PI*fc/SR, c=Math.cos(w), s=Math.sin(w), al=s/(2*(q||.7071)); let b0,b1,b2;
        if(type==='hp'){ b0=(1+c)/2; b1=-(1+c); b2=(1+c)/2; } else { b0=(1-c)/2; b1=1-c; b2=(1-c)/2; }
        const a0=1+al, a1=-2*c, a2=1-al; let x1=0,x2=0,y1=0,y2=0; const o=new Float64Array(x.length);
        for(let i=0;i<x.length;i++){ const v=(b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2)/a0; x2=x1; x1=x[i]; y2=y1; y1=v; o[i]=v; } return o; };
      const hp4=(x,fc)=>bq(bq(x,'hp',fc,.5412),'hp',fc,1.3065);
      /* the power spectrum of a stretch (Hann window, radix-2): bins of SR/n Hz */
      const spec=(x,a,n)=>{ const i0=Math.round(a*SR), re=new Float64Array(n), im=new Float64Array(n);
        for(let i=0;i<n;i++){ const w=.5-.5*Math.cos(2*Math.PI*i/(n-1)); re[i]=(x[i0+i]||0)*w; }
        for(let i=1,j=0;i<n;i++){ let b=n>>1; for(;j&b;b>>=1) j^=b; j^=b; if(i<j){ let t=re[i]; re[i]=re[j]; re[j]=t; t=im[i]; im[i]=im[j]; im[j]=t; } }
        for(let len=2;len<=n;len<<=1){ const ang=-2*Math.PI/len, wr=Math.cos(ang), wi=Math.sin(ang);
          for(let i=0;i<n;i+=len){ let cr=1, ci=0; for(let k=0;k<len/2;k++){ const ar=re[i+k], ai=im[i+k], br=re[i+k+len/2]*cr-im[i+k+len/2]*ci, bi=re[i+k+len/2]*ci+im[i+k+len/2]*cr;
            re[i+k]=ar+br; im[i+k]=ai+bi; re[i+k+len/2]=ar-br; im[i+k+len/2]=ai-bi; const nr=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=nr; } } }
        const P=new Float64Array(n/2); for(let k=0;k<n/2;k++) P[k]=re[k]*re[k]+im[k]*im[k]; return P; };
      const band=(P,n,f1,f2)=>{ let s=0; for(let k=Math.max(1,Math.ceil(f1*n/SR));k<Math.min(P.length,Math.floor(f2*n/SR)+1);k++) s+=P[k]; return s; };
      /* the K-weighted momentary loudness maximum (BS.1770, 400 ms), as tools/lib/levels.js measures it */
      const lkOf=(L,Rr)=>{ const f=x=>{ const bq2=(b0,b1,b2,a1,a2)=>{ let x1=0,x2=0,y1=0,y2=0; return v=>{ const y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2; x2=x1; x1=v; y2=y1; y1=y; return y; }; };
          const shelf=(()=>{ const f0=1681.974450955533,G=3.999843853973347,Q=.7071752369554196,K=Math.tan(Math.PI*f0/SR),Vh=Math.pow(10,G/20),Vb=Math.pow(Vh,.4996667741545416),a0=1+K/Q+K*K;
            return bq2((Vh+Vb*K/Q+K*K)/a0,2*(K*K-Vh)/a0,(Vh-Vb*K/Q+K*K)/a0,2*(K*K-1)/a0,(1-K/Q+K*K)/a0); })();
          const hpk=(()=>{ const f0=38.13547087602444,Q=.5003270373238773,K=Math.tan(Math.PI*f0/SR),a0=1+K/Q+K*K; return bq2(1/a0,-2/a0,1/a0,2*(K*K-1)/a0,(1-K/Q+K*K)/a0); })();
          const y=new Float64Array(x.length); for(let i=0;i<x.length;i++) y[i]=hpk(shelf(x[i])); return y; };
        const kL=f(L), kR=f(Rr||L), W=Math.round(.4*SR), H=Math.round(.01*SR), cs=new Float64Array(kL.length+1); let best=0;
        for(let i=0;i<kL.length;i++) cs[i+1]=cs[i]+kL[i]*kL[i]+kR[i]*kR[i];
        for(let s=0;s+W<=kL.length;s+=H){ const ms=(cs[s+W]-cs[s])/W; if(ms>best) best=ms; }
        return best>0?-0.691+10*Math.log10(best):-Infinity; };
      const ST=Object.keys(STYLES);
      const records=(n,ok,max)=>{ const out=[]; for(let i=0;i<(max||20000)&&out.length<n;i++){ let t; try{ t=composeTrack({seed:(i*2654435761+97)>>>0,style:ST[i%ST.length],camelot:1+(i%12),bpm:124,energy:1+(i%9)}); }catch(e){ continue; } if(ok(t)) out.push(t); } return out; };
      const R={}, want=k=>(O.only||['steps']).indexOf(k)>=0;
      /* (H14) the step partway through a note */
      if(want('steps')){
        const bpmS=124, t0=.05, dur=.5, med=a=>{ const s=a.slice().sort((p,q)=>p-q); return s[Math.floor(s.length/2)]; };
        const voices=[
          {name:'bass guitar',at:dur*.7,fn:out=>playBass(out,t0,36,dur,.7,900,{model:'bassgtr',acc:false,slide:false},null,null)},
          {name:'latex',at:dur*.6,fn:out=>playBass(out,t0,36,dur,.7,900,{model:'latex',acc:false,slide:false},null,null)},
          {name:'m1',at:dur*.42,fn:out=>playBass(out,t0,36,dur,.7,900,{model:'m1',acc:false,slide:false},null,null)},
          {name:'stab lead',at:dur*.5,fn:out=>playStabLead({dry:out,cdIn:AC.createGain(),cRvIn:AC.createGain()},t0,72,dur,.9)},
          {name:'sub dive',at:.9,len:1.7,fn:out=>playSubDive(out,t0,{rootMidi:33})}];
        R.steps={};
        for(const V of voices){ const L=V.len||dur, x=await take(t0+L+.3,V.fn), h=hp4(x,4000), tS=t0+V.at;
          const win=[]; for(let a=t0+.03;a+.003<tS-.01;a+=.003) win.push(rms(h,a,a+.003));
          const body=med(win), burst=rms(h,tS-.0015,tS+.0015);
          R.steps[V.name]={burstDb:db(burst/Math.max(1e-12,body)), bodyHiDb:db(body), stepAt:+tS.toFixed(3), noteDb:db(rms(x,t0+.03,tS))}; } }
      /* (H17) the drone of the records that draw one: its lowest oscillator, the share of its energy under 40 Hz, its
         loudness at its own level (the lane's breakdown level, tr.drone.lvl) */
      if(want('drone')){ const T=records(O.droneRecords||24,t=>!!t.drone); R.drone=[];
        for(const tr of T){ let lo=Infinity;
          const x=await take(2.4,out=>{ const d={i:0,audio:{fastIn:out,pump:out}}; startDrone(d,tr); d.drone.g.gain.setValueAtTime(typeof droneLevel==='function'?droneLevel(tr,'breakdown'):tr.drone.lvl,0);
            for(const o of d.drone.oscs) lo=Math.min(lo,o.frequency.value); });
          const P=spec(x,.8,32768), all=band(P,32768,1,SR/2), under=band(P,32768,1,40);
          R.drone.push({style:tr.genre, rootMidi:tr.rootMidi, lowHz:lo, under40:under/Math.max(1e-30,all), lk:lkOf(x)}); } }
      /* (H13) a held sung note's loop seams: the vocal library's held slices (samples/vox; samples:true), each played
         as a long note of a melody (playVoxMelNote, 1.6 s), the source it builds read back for its loop; at every seam,
         the level between 1.5 and 6 kHz in the 4 ms around it against the median of the note's own 4 ms windows away
         from the seams (burstDb) and against the 10 ms on either side of it (localDb), and the level step across it
         (stepDb: the 20 ms after against the 20 ms before); burstX and stepX, how far each passes the 95th percentile of the
         same reading taken everywhere else in the note -- what the voice itself does */
      if(want('voxLoop')){ R.voxLoop={seams:[],notes:0,files:0};
        AC=new OfflineAudioContext(2,SR,SR); await loadSampleLib(VOX);
        const tr=records(1,t=>!STYLES[t.genre].warble&&!t.sour,200)[0], bp=x=>{ const h=bq(bq(x,'hp',1500,.5412),'hp',1500,1.3065); return bq(bq(h,'lp',6000,.5412),'lp',6000,1.3065); };
        for(const name of VOX.files){ if(R.voxLoop.files>=(O.voxFiles||20)) break;
          AC=new OfflineAudioContext(2,SR,SR); const buf=await fetchSampleBuffer(VOX,name); const meta=VOX.meta&&VOX.meta[name];
          if(!buf||!meta||!meta.slices||!meta.slices.some(s=>s.len>=.35&&s.len<1.2)) continue;
          R.voxLoop.files++;
          let L=null; const gate=1.6;
          const x=await take(2.2,out=>{ const sink=AC.createGain();
            const d={i:0,track:tr,vox:{buf,name,rate:1,kind:'vox',meta,trim:voxSourceTrim(buf)},audio:{fastIn:out,pump:out,cRvIn:sink,vdIn:sink,cdIn:sink},barCache:null,mvVoxSpace:1};
            const mk=AC.createBufferSource.bind(AC); AC.createBufferSource=function(){ const s=mk(), st=s.start.bind(s); s.start=function(w,o,du){ if(s.buffer&&s.buffer.duration>.05) L={src:s,w,o:o||0}; return st.apply(null,arguments); }; return s; };
            playVoxMelNote(d,.05,0,.5,gate,false,'melody'); AC.createBufferSource=mk; });
          if(!L||!L.src.loop) continue;
          R.voxLoop.notes++;
          const rate=L.src.playbackRate.value, len=(L.src.loopEnd-L.src.loopStart)/rate, first=L.w+(L.src.loopEnd-L.o)/rate, endT=L.w+gate*.7, y=bp(x), seams=[];
          for(let s=first;s<endT;s+=len) seams.push(s);
          const near=a=>seams.some(s=>Math.abs(s-a)<.025), win=[];
          for(let a=L.w+.05;a+.004<endT;a+=.004) if(!near(a+.002)) win.push(rms(y,a,a+.004));
          win.sort((p,q)=>p-q); const body=win[Math.floor(win.length/2)]||1e-12;
          const burstAt=c=>db(rms(y,c-.002,c+.002)/body), stepAt=c=>db(rms(x,c+.002,c+.022)/Math.max(1e-12,rms(x,c-.022,c-.002)));
          /* the same two readings everywhere else in the held note, away from the seams: what the voice does by itself
             (a vibrato, a consonant); a seam is heard by what it adds to that (burstX, stepX: over the 95th percentile) */
          const bN=[], sN=[]; for(let c=L.w+.08;c<endT-.03;c+=.004) if(!near(c)){ bN.push(burstAt(c)); sN.push(Math.abs(stepAt(c))); }
          const p95=a=>{ const s=a.slice().sort((p,q)=>p-q); return s.length?s[Math.min(s.length-1,Math.floor(s.length*.95))]:0; }, bP=p95(bN), sP=p95(sN);
          for(const s of seams){ const bd=burstAt(s), sd=stepAt(s); R.voxLoop.seams.push({file:name, at:+s.toFixed(3), loopMs:+(len*1000).toFixed(1), burstDb:bd, burstX:bd-bP,
            localDb:db(rms(y,s-.002,s+.002)/Math.max(1e-12,Math.sqrt((Math.pow(rms(y,s-.014,s-.004),2)+Math.pow(rms(y,s+.004,s+.014),2))/2))),
            stepDb:sd, stepX:Math.abs(sd)-sP}); } } }
      /* (H12) the crash at its cap: every crash file of the kit library (samples:true) played as a drop plays it
         (playCrash) for 6 s; endDb, its level in the 20 ms before the 5 s cap against its loudest 50 ms; ringsS, how long
         the file rings past its onset */
      if(want('crash')){ R.crash=[]; AC=new OfflineAudioContext(2,SR,SR); await loadKitsLibrary();
        for(const kn of KITS.names) for(const file of ((KITS.kits[kn]||{}).crash||[])){ AC=new OfflineAudioContext(2,SR,SR); const buf=await fetchKitFile(file); if(!buf) continue;
          const [L,Rr]=await take(6,out=>{ const d={kit:{crash:buf},track:{seed:1},audio:{dry:out}}; playCrash(d,.05); },2), m=new Float32Array(L.length); for(let i=0;i<L.length;i++) m[i]=Math.max(Math.abs(L[i]),Math.abs(Rr[i]));
          let best=0; for(let a=0;a+.05<5;a+=.01) best=Math.max(best,rms(m,a,a+.05));
          R.crash.push({file, seconds:buf.duration, endDb:db(rms(m,5.03,5.05)/Math.max(1e-12,best))}); } }
      /* (H18) the organ's Leslie and the rhodes tremolo, heard: ten short stabs (C-E-G, 0.25 s, one every 0.55 s) into
         one bus, the way a deck's chord lane plays them; the left/right balance of each in the middle of its body
         (lrDb), and the spread of that over the run -- a rotor that turns moves each stab somewhere else */
      if(want('rotor')){ R.rotor={};
        for(const [kind,vc] of [['organ',{engine:'organ',draw:[8,8,8,0,0,0,0,0,0],leslie:'slow',mode:'stab',dly:0,rev:0}],['rhodes',{engine:'rhodes',trem:{rate:4.2,depth:.28},mode:'stab',dly:0,rev:0}]]){
          const T=[]; for(let k=0;k<10;k++) T.push(.1+k*.55);
          const [L,Rr]=await take(6.2,out=>{ for(const t of T) playChord(out,t,[60,64,67],.25,.7,2400,Object.assign({},vc),null,null,'chd'); },2);
          const lr=T.map(t=>db(rms(L,t+.06,t+.2)/Math.max(1e-12,rms(Rr,t+.06,t+.2))));
          R.rotor[kind]={lrDb:lr.map(x=>+x.toFixed(2)), spreadDb:Math.max(...lr)-Math.min(...lr)}; } }
      Math.random=MR; RND=RND0; RESOLVE(R);
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
module.exports={instrumentLab};
