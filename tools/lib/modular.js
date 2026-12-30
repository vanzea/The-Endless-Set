/* THE MODULAR LAB (v1.492). The modular lane of real records, as it plays, on the Web Audio emulator (tools/wa2.js):
   records of the styles that grow one are composed until each style has perStyle of them, and each record's register
   is clocked through `bars` bars of sixteenths -- by the engine's own modularStep where the build has it (v1.492), by a
   copy of v1.491's step where it does not, so an older build is measured the same way -- into an OfflineAudioContext,
   the voice alone (dry: before the modular's bus and its echo). Per record:
     lk          its loudness over the bars, K-weighted (BS.1770), ungated: what the lane adds to the mix while it plays
     peakDb      its sample peak
     centroid    the spectral centroid, energy-weighted over the frames that sound (Hz)
     flatness    the spectral flatness over 100 Hz-12 kHz (dB; 0 is noise, very negative a pure tone)
     crest       peak over rms (dB): a click high, a held tone low
     sustain     the share of 10 ms frames within 20 dB of the loudest: how much of the time it sounds
     peaky       the share of a frame's energy (100 Hz-12 kHz) in its eight strongest bins, the median over the frames
                 that sound: a sine near 1, a saw's harmonics or a resonator's partials lower, noise lowest
     hitsPerBar  the strikes a bar (register A and B; ratchets count)
     pitchSd     the spread of the notes it plays (semitones), and midi, their median
     period      the register's cycle in sixteenths (length x clock)
     hitLk       one strike of register A (its first set step, velocity 1, no ratchet), its momentary loudness max (400 ms,
                 LK): the level a family is calibrated by (LEVEL_CAL.mod), as the level plan measures a one-shot
     hitOver, hitFlat, hitPeaky, hitDecayMs   the same strike's sound, apart from how the record plays it: how many
                 octaves over its note its energy sits (log2 of centroid / fundamental), its flatness and peakiness, and
                 how long it takes to fall 20 dB from its peak (ms); hitMidi, its note
   plus the patch: fam, core, clock, len, pool, oct, panMode, dlBeats, fb, send, dark.
   From the command line it writes the rows as JSON (see the end of this file); tests/sound/sz-modular-heard.js runs it
   twice, with the families and without them, as a job of the sound tier's own (render({kind:'modular'}), in
   tests/sound/lib/child.js).
     const {modularLab}=require('./tools/lib/modular.js');
     const {rows}=await modularLab({html, perStyle:8, bars:4, prelude:'MODULAR_VARIETY.on=false'});
   One lab per process (tools/lib/page.js). */
const {setupPage}=require('./page.js');
function modularLab(O){
  O=Object.assign({perStyle:8,bars:4,bpm:124,maxTries:6000,styles:null},O||{});
  const PG=setupPage({html:O.html,root:O.root,samples:false});
  const {js,EMU}=PG; EMU.verbose=false;
  return new Promise((RESOLVE,REJECT)=>{
    try{ eval(js+`;(async function(){
      EMU.clock=()=>0; djLog=function(){}; clog=function(){};
      if(O.prelude) eval(O.prelude);
      for(const k of Object.keys(MIX)) MIX[k]=1; for(const k of Object.keys(MUTES)) delete MUTES[k];
      const MW=STYLE_APPETITE_DATA.MOD_W, STY=(O.styles||Object.keys(MW)).filter(s=>STYLES[s]), got={}, recs=[];
      for(let i=0;i<O.maxTries&&recs.length<STY.length*O.perStyle;i++){ const st=STY[i%STY.length]; if((got[st]||0)>=O.perStyle) continue;
        let t; try{ t=composeTrack({seed:(i*2654435761+7)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(i%6)}); }catch(e){ continue; }
        if(!t.modular) continue; got[st]=(got[st]||0)+1; recs.push({st,t}); }
      const SR=44100, sd=60/O.bpm/4, N=O.bars*16, LEN=Math.ceil((N*sd+2)*SR);
      /* v1.491's step, for a build without modularStep */
      function step491(d,tr,when,s,stepDur,M){
        if(s===0&&M.r()<tr.modular.reg.mut){ const i=(M.r()*tr.modular.reg.len)|0; if(M.r()<.7) d.modReg.bits[i]^=1; else d.modReg.pit[i]=(M.r()*tr.modular.pool.length)|0; }
        const mpos=d.step%tr.modular.reg.len;
        if(d.modReg.bits[mpos]){ playModularBlip(d,when,tr,mpos,stepDur);
          if(tr.modular.regB){ d.modReg.posB=((d.modReg.posB||0)+1)%tr.modular.regB.len; if(tr.modular.regB.bits[d.modReg.posB]) playModularBlip(d,when+stepDur*.5,tr,d.modReg.posB,stepDur,true); } } }
      function fft(re,im){ const n=re.length; for(let i=1,j=0;i<n;i++){ let bit=n>>1; for(;j&bit;bit>>=1) j^=bit; j^=bit; if(i<j){ let x=re[i]; re[i]=re[j]; re[j]=x; x=im[i]; im[i]=im[j]; im[j]=x; } }
        for(let len=2;len<=n;len<<=1){ const a=-2*Math.PI/len, wr=Math.cos(a), wi=Math.sin(a); for(let i=0;i<n;i+=len){ let cr=1,ci=0; for(let j=0;j<len/2;j++){ const k=i+j+len/2, vr=re[k]*cr-im[k]*ci, vi=re[k]*ci+im[k]*cr;
          re[k]=re[i+j]-vr; im[k]=im[i+j]-vi; re[i+j]+=vr; im[i+j]+=vi; const x=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=x; } } } }
      function kFilter(x){ const bq=(b0,b1,b2,a1,a2)=>{ let x1=0,x2=0,y1=0,y2=0; return v=>{ const y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2; x2=x1; x1=v; y2=y1; y1=y; return y; }; };
        const shelf=(()=>{ const f0=1681.974450955533,G=3.999843853973347,Q=.7071752369554196,K=Math.tan(Math.PI*f0/SR),Vh=Math.pow(10,G/20),Vb=Math.pow(Vh,.4996667741545416),a0=1+K/Q+K*K;
          return bq((Vh+Vb*K/Q+K*K)/a0,2*(K*K-Vh)/a0,(Vh-Vb*K/Q+K*K)/a0,2*(K*K-1)/a0,(1-K/Q+K*K)/a0); })();
        const hp=(()=>{ const f0=38.13547087602444,Q=.5003270373238773,K=Math.tan(Math.PI*f0/SR),a0=1+K/Q+K*K; return bq(1/a0,-2/a0,1/a0,2*(K*K-1)/a0,(1-K/Q+K*K)/a0); })();
        const y=new Float64Array(x.length); for(let i=0;i<x.length;i++) y[i]=hp(shelf(x[i])); return y; }
      function describe(L,R){
        const n=L.length, m=new Float64Array(n); let pk=0, ss=0; for(let i=0;i<n;i++){ m[i]=.5*(L[i]+R[i]); pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i])); ss+=L[i]*L[i]+R[i]*R[i]; }
        const kL=kFilter(L), kR=kFilter(R); let ks=0; for(let i=0;i<n;i++) ks+=kL[i]*kL[i]+kR[i]*kR[i];
        const lk=ks>0?-0.691+10*Math.log10(ks/n):-Infinity, rms=Math.sqrt(ss/(2*n));
        const W=Math.round(.01*SR), fr=[]; for(let s=0;s+W<=n;s+=W){ let e=0; for(let i=s;i<s+W;i++) e+=m[i]*m[i]; fr.push(e/W); }
        const fmax=Math.max(...fr,1e-30), sustain=fr.filter(e=>e>fmax*.01).length/Math.max(1,fr.length);
        const NF=2048, win=new Float64Array(NF).map((_,i)=>.5-.5*Math.cos(2*Math.PI*i/(NF-1))); let cw=0, ce=0, flat=0, nf=0; const spec=[];
        for(let s=0;s+NF<=n;s+=NF/2){ const re=new Float64Array(NF), im=new Float64Array(NF); for(let i=0;i<NF;i++) re[i]=m[s+i]*win[i]; fft(re,im);
          let E=0, lg=0, ar=0, nb=0; const band=[]; for(let k=1;k<NF/2;k++){ const p=re[k]*re[k]+im[k]*im[k], f=k*SR/NF; E+=p; if(f>=100&&f<=12000){ lg+=Math.log(p+1e-30); ar+=p; nb++; band.push(p); } }
          band.sort((a,b)=>b-a); let top=0; for(let k=0;k<8&&k<band.length;k++) top+=band[k];
          spec.push({E,re,im,lg,ar,nb,pk8:ar>0?top/ar:0}); }
        const Emax=Math.max(...spec.map(x=>x.E),1e-30);
        for(const x of spec){ if(x.E<Emax*1e-4) continue; for(let k=1;k<NF/2;k++){ const p=x.re[k]*x.re[k]+x.im[k]*x.im[k]; cw+=p*Math.log2(k*SR/NF); ce+=p; }
          if(x.ar>0&&x.nb>0){ flat+=10*Math.log10(Math.exp(x.lg/x.nb)/(x.ar/x.nb)); nf++; } }
        const pks=spec.filter(x=>x.E>=Emax*1e-4).map(x=>x.pk8).sort((a,b)=>a-b);
        return {lk,peakDb:pk>0?20*Math.log10(pk):-Infinity,centroid:ce>0?Math.pow(2,cw/ce):0,flatness:nf?flat/nf:0,crest:rms>0?20*Math.log10(pk/rms):0,sustain,peaky:pks.length?pks[pks.length>>1]:0};
      }
      const rows=[];
      for(const {st,t} of recs){
        const oc=new OfflineAudioContext(2,LEN,SR); AC=oc; NOISE_BANK.length=0;
        const MR=Math.random; Math.random=mulberry32(t.seed^0x1AB);
        for(let k=0;k<4;k++){ const b9=AC.createBuffer(1,SR,SR), d9=b9.getChannelData(0); for(let i=0;i<d9.length;i++) d9[i]=Math.random()*2-1; NOISE_BANK.push(b9); } noiseBuf=NOISE_BANK[0];
        const out=AC.createGain(); out.connect(AC.destination); const sink=AC.createGain();
        const d={i:0,track:t,step:0,audio:{mBus:out,mIn:sink},barCache:{bar:-1,h:{sh:0}},modReg:null};
        startModular(d,t);
        const notes=[]; let hits=0; const PB=playModularBlip;
        playModularBlip=function(d9,when,tr,pos,stepDur,useB){ hits++; try{ notes.push(modularMidi(tr,d9,pos,useB)); }catch(e){} return PB.apply(this,arguments); };
        RND=mulberry32(t.seed^0x5EED);
        try{ for(let k=0;k<N;k++){ const bar=Math.floor(k/16), s=k%16; if(d.barCache.bar!==bar) d.barCache={bar,r:mulberry32((t.seed^Math.imul(bar+1,0x9E3779B1))>>>0),h:{sh:0}};
            d.step=k; const when=.05+k*sd;
            if(typeof modularStep==='function') modularStep(d,t,when,s,sd,0,d.barCache,bar); else step491(d,t,when,s,sd,d.barCache); } }
        finally{ playModularBlip=PB; Math.random=MR; }
        const buf=await oc.startRendering(), D=describe(buf.getChannelData(0),buf.getChannelData(1));
        /* one strike, alone */
        const oc2=new OfflineAudioContext(2,SR*2,SR); AC=oc2; const out2=AC.createGain(); out2.connect(AC.destination);
        const P0=t.modular, t2=Object.assign({},t,{modular:Object.assign({},P0,{ratchet:0})}), d2={i:0,track:t2,step:0,audio:{mBus:out2,mIn:AC.createGain()},barCache:{bar:0,h:{sh:0},r:mulberry32(7)},modReg:null};
        startModular(d2,t2); const p0=Math.max(0,P0.reg.bits.indexOf(1)); d2.step=p0*(P0.clock||1);
        const hm=modularMidi(t2,d2,p0,false); PB(d2,.05,t2,p0,sd,false,1);
        const b2=await oc2.startRendering(), hL=b2.getChannelData(0), hR=b2.getChannelData(1), kL=kFilter(hL), kR=kFilter(hR), Wm=Math.round(.4*SR), Hm=Math.round(.01*SR);
        const cs=new Float64Array(hL.length+1); for(let i=0;i<hL.length;i++) cs[i+1]=cs[i]+kL[i]*kL[i]+kR[i]*kR[i]; let best=0; for(let s9=0;s9+Wm<=hL.length;s9+=Hm){ const ms=(cs[s9+Wm]-cs[s9])/Wm; if(ms>best) best=ms; }
        D.hitLk=best>0?-0.691+10*Math.log10(best):-Infinity;
        D.hitE=cs[hL.length]>0?-0.691+10*Math.log10(cs[hL.length]/SR):-Infinity;   // the strike's whole energy, K-weighted, as a second of it (v1.497)
        { const H=describe(hL,hR), f0=440*Math.pow(2,(hm-69)/12), W5=Math.round(.005*SR); let pkE=0, pkI=0; const E=[];
          for(let s9=0;s9+W5<=hL.length;s9+=W5){ let e=0; for(let i=s9;i<s9+W5;i++) e+=hL[i]*hL[i]+hR[i]*hR[i]; E.push(e); if(e>pkE){ pkE=e; pkI=E.length-1; } }
          let k9=pkI; while(k9<E.length&&E[k9]>pkE*.01) k9++;
          Object.assign(D,{hitMidi:hm,hitOver:H.centroid>0?Math.log2(H.centroid/f0):0,hitFlat:H.flatness,hitPeaky:H.peaky,hitDecayMs:(k9-pkI)*5}); }
        const P=t.modular, srt=notes.slice().sort((a,b)=>a-b), mean=notes.reduce((a,b)=>a+b,0)/Math.max(1,notes.length);
        rows.push(Object.assign({style:st,seed:t.seed,fam:P.fam||'blip',core:P.core,clock:P.clock||1,len:P.reg.len,pool:P.poolName||'fifths',oct:P.oct||0,panMode:P.panMode||'fixed',
          dlBeats:P.dlBeats,fb:P.fb!=null?P.fb:.5,send:P.send!=null?P.send:.5,dark:P.dark||3000,
          hitsPerBar:hits/O.bars,midi:srt.length?srt[srt.length>>1]:null,pitchSd:Math.sqrt(notes.reduce((a,b)=>a+(b-mean)*(b-mean),0)/Math.max(1,notes.length)),period:P.reg.len*(P.clock||1),
          /* the patch's level and its voice (v1.497): the level the record plays at (lvl, and lvl0 before the lane's make-up),
             what it strikes a bar (strikes), and the family's own drawn parameters, so a level can be fitted to them */
          lvl:P.lvl,lvl0:P.lvl0,strikes:P.strikes,lvlFit:P.lvlFit,voice:(()=>{ const F=(typeof MODULAR_PATCH_DATA!=='undefined'&&MODULAR_PATCH_DATA[P.fam||'blip'])||null, o={}; if(F) for(const k of Object.keys(F.voice)) o[k]=P[k];
            if((P.fam||'blip')==='blip') for(const k of ['core','lpgCut','lpgDec','ratio','fmIdx','fold']) o[k]=P[k]; return o; })()},D)); }
      RESOLVE({rows});
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
/* THE STRIKE LAB (v1.497). One strike of each of n patches a family, drawn from the family's own spec (a style's tone
   from .7 to 1.3 on its tone parameters, as modularVariety draws it) at a note drawn over the family's range, played by
   the engine's own voice at a gain of 1 (LEVEL_CAL.mod at 1, no lane level, no accent) into an offline context: its
   whole K-weighted energy as a second of it (hitE), its momentary loudness max (hitLk, 400 ms) and its peak -- what a
   family's level is fitted to (MODULAR_LEVEL).
     const {rows}=await modularStrikeLab({html, n:150, fams:['pluck','zap']}); */
function modularStrikeLab(O){
  O=Object.assign({n:120,fams:null,seed:1},O||{});
  const PG=setupPage({html:O.html,root:O.root,samples:false});
  const {js,EMU}=PG; EMU.verbose=false;
  return new Promise((RESOLVE,REJECT)=>{
    try{ eval(js+`;(async function(){
      EMU.clock=()=>0; djLog=function(){}; clog=function(){};
      if(O.prelude) eval(O.prelude);
      for(const k of Object.keys(MIX)) MIX[k]=1; for(const k of Object.keys(MUTES)) delete MUTES[k];
      for(const k of Object.keys(LEVEL_CAL.mod)) LEVEL_CAL.mod[k]=1;
      const SR=44100, LEN=Math.ceil(3*SR), rows=[], R=mulberry32(O.seed>>>0), FAMS=O.fams||Object.keys(MODULAR_PATCH_DATA);
      function kE(L,Rr){ const bq=(b0,b1,b2,a1,a2)=>{ let x1=0,x2=0,y1=0,y2=0; return v=>{ const y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2; x2=x1; x1=v; y2=y1; y1=y; return y; }; };
        const mk=()=>{ const f0=1681.974450955533,G=3.999843853973347,Q=.7071752369554196,K=Math.tan(Math.PI*f0/SR),Vh=Math.pow(10,G/20),Vb=Math.pow(Vh,.4996667741545416),a0=1+K/Q+K*K;
          const sh=bq((Vh+Vb*K/Q+K*K)/a0,2*(K*K-Vh)/a0,(Vh-Vb*K/Q+K*K)/a0,2*(K*K-1)/a0,(1-K/Q+K*K)/a0);
          const f1=38.13547087602444,Q1=.5003270373238773,K1=Math.tan(Math.PI*f1/SR),a1=1+K1/Q1+K1*K1, hp=bq(1/a1,-2/a1,1/a1,2*(K1*K1-1)/a1,(1-K1/Q1+K1*K1)/a1); return v=>hp(sh(v)); };
        const fl=mk(), fr=mk(), W=Math.round(.4*SR), H=Math.round(.01*SR), cs=new Float64Array(L.length+1); let pk=0;
        for(let i=0;i<L.length;i++){ const a=fl(L[i]), b=fr(Rr[i]); cs[i+1]=cs[i]+a*a+b*b; pk=Math.max(pk,Math.abs(L[i]),Math.abs(Rr[i])); }
        let best=0; for(let s9=0;s9+W<=L.length;s9+=H){ const m=(cs[s9+W]-cs[s9])/W; if(m>best) best=m; }
        return {hitE:cs[L.length]>0?-0.691+10*Math.log10(cs[L.length]/SR):-Infinity, hitLk:best>0?-0.691+10*Math.log10(best):-Infinity, peakDb:pk>0?20*Math.log10(pk):-Infinity}; }
      for(const fam of FAMS){ const F=MODULAR_PATCH_DATA[fam]; if(!F) continue;
        for(let i=0;i<O.n;i++){
          const r=mulberry32((R()*4294967296)>>>0), tone=.7+r()*.6;
          const P={v2:true,fam,lvl:1,oct:0,range:[0,127],ratchet:0,reg:{len:1,bits:[1],pit:[0],mut:0},pool:[0],send:0,pan:0,panMode:'fixed',clock:1+((r()*2)|0)};
          if(fam==='blip'){ P.core=['xfm','ring','fold'][(r()*3)|0]; P.ratio=[1.26,1.414,1.62,2.33,2.76,3.14,.618][(r()*7)|0]; P.fmIdx=.8+r()*2.4; P.fold=1.5+r()*3; P.lpgDec=.05+r()*.14; P.lpgCut=900+r()*2400; }
          else for(const [k,spec] of Object.entries(F.voice)){ let v=modularDraw(r,spec); if(F.tone&&F.tone.indexOf(k)>=0&&typeof v==='number') v*=tone; P[k]=v; }
          const lo=Math.max(36,F.range[0]), hi=Math.min(100,F.range[1]), midi=Math.round(lo+r()*(hi-lo));
          const oc=new OfflineAudioContext(2,LEN,SR); AC=oc; NOISE_BANK.length=0;
          const MR=Math.random; Math.random=mulberry32((r()*4294967296)>>>0);
          for(let k=0;k<4;k++){ const b9=AC.createBuffer(1,SR,SR), d9=b9.getChannelData(0); for(let j=0;j<d9.length;j++) d9[j]=Math.random()*2-1; NOISE_BANK.push(b9); } noiseBuf=NOISE_BANK[0];
          Math.random=MR;
          const out=AC.createGain(); out.connect(AC.destination);
          const t={seed:(r()*2147483647)|0,rootMidi:midi-24,scale:[0,2,3,5,7,8,10],modular:P,bpm:124};
          const d={i:0,track:t,step:0,audio:{mBus:out,mIn:AC.createGain()},barCache:{bar:0,h:{sh:0},r:mulberry32(7)},modReg:{bits:[1],pit:[0]}};
          try{ playModularBlip(d,.05,t,0,60/124/4,false,1); }catch(e){ continue; }
          const buf=await oc.startRendering(), M=kE(buf.getChannelData(0),buf.getChannelData(1));
          const params={}; if(fam==='blip'){ for(const k of ['core','ratio','fmIdx','fold','lpgDec','lpgCut']) params[k]=P[k]; } else for(const k of Object.keys(F.voice)) params[k]=P[k];
          const pred=typeof modularStrikeDb==='function'?modularStrikeDb(P,midi,60/124/4):null;   // the engine's own estimate, where the build has one (v1.497)
          rows.push(Object.assign({fam,midi,tone,clock:P.clock,params,pred},M)); } }
      RESOLVE({rows});
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
module.exports={modularLab,modularStrikeLab};
/* from the command line: node tools/lib/modular.js out.json [perStyle] [bars] [prelude] -- the rows, as JSON */
if(require.main===module&&process.argv[2]==='--strikes'){
  /* node tools/lib/modular.js --strikes out.json [n] [fam,fam] [seed] [prelude] -- the strike lab's rows */
  const [,,,out,n,fams,seed,prelude]=process.argv;
  modularStrikeLab({html:process.env.ENDLESS_HTML||undefined,n:+n||120,fams:fams?fams.split(','):null,seed:+seed||1,prelude:prelude||''}).then(r=>{ require('fs').writeFileSync(out,JSON.stringify(r.rows)); process.exit(0); })
    .catch(e=>{ console.error(e&&e.stack||e); process.exit(1); });
}
else if(require.main===module){
  const [out,per,bars,prelude]=process.argv.slice(2);
  modularLab({html:process.env.ENDLESS_HTML||undefined,perStyle:+per||8,bars:+bars||4,prelude:prelude||''}).then(r=>{ require('fs').writeFileSync(out,JSON.stringify(r.rows)); process.exit(0); })
    .catch(e=>{ console.error(e&&e.stack||e); process.exit(1); });
}
