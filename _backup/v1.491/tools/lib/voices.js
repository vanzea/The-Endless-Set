/* THE VOICE LAB (v1.471). A voice at one of its edges -- where a scan read an automation call and asked what is heard
   -- rendered on the Web Audio emulator (tools/wa2.js) where it leaves the voice, and measured:
     choke    an open hat (v .8) choked 125 ms after its strike, once the browser's way (cancelAndHoldAtTime) and once
              the way a browser without it goes (the hat's param with its hold calls hidden, so cancelHold falls
              back): diffDb, how far the second render is from the first (the difference's energy against the hat's),
              and stepDb, the level 2 ms after the choke against the 2 ms before it, for each;
     strings  a two-second strings pad (its release runs to 2.4 s): contDb, the sound 20-40 ms after 2.1 s (where
              v1.470 stopped the saws) against the 20 ms before it -- a release played out goes on, a cut one is
              gone -- and the level where the sound ends, against its peak (endDb, the last 10 ms);
     padSub   a warm pad over C3, rendered with its sub-octave and without it (noSub), so the difference IS the
              sub-octave: thumpDb, the sub-octave against the pad's body at 15-35 ms, less the same at 1.5-2 s -- what
              it does to the swell (0: it swells with it);
     voxChop  a chop of a 440 Hz tone whose syllable (50 ms) ends before the gate (117 ms): jumpDb, the largest step
              from one sample to the next, against the chop's peak (a sine's own steepest is -24 dB at 440 Hz).
     acid     (v1.489) the 303 of an acid techno record playing its root an octave up in sixteenths for 16 s: the level
              under 120 Hz note by note, every other note -- lowSpreadDb, the loudest against the quietest, and fullSpreadDb
              the same over the whole band (v1.488's two free-running saws 7 cents apart: 18 and 15 dB);
     moogHeld (v1.489) a moog held 1.2 s on A1 at the widest drawn detune (8.9 cents) and with none: fallDb, how far the
              fundamental falls from its first 200 ms to 0.65-0.85 s, the detuned note's against the plain one's (v1.488:
              the pair turned against the centre and took the fundamental down 4.3 dB more).
     const {voiceLab}=require('./tools/lib/voices.js');  const r=await voiceLab({});   // {choke, strings, padSub, voxChop}
     bassMove (v1.489) every bass model but the log drum, a bar of eighths on its record's root, with the bass filter's
              move held at 1, x2 and x0.45: for each, upDb and dnDb, the level above 300 Hz, 800 Hz and 2 kHz against
              the whole note's, the move against rest, in the band that moves most (where the model's filter is).
     hats     (v1.490, S5) the closed and the open hat at three producers' frequencies: the centroid, the share above
              15 kHz, the flatness of 6-12 kHz; the closed hat at v .25 / .7 / 1, its centroid and time to -20 dB; ECO's
              level against the full hat's. {on, off}: with its VOICE_UPGRADES switch on and off (wave 1's voice) --
              a build without the switch reads the same twice; and so the four below:
     clap, perc1, piano, drive (v1.490, S7) the clap's hands, the length of its room and the correlation of its left
              and right; perc 1's second mode against a square's third harmonic; the rendered piano's top on a hard low
              chord, its attack, its level; the ladder basses' drive products on the styles that drive hardest.
     acidLadder (v1.490) the 303 at its resonances, through the engine's own voice: one C2 note, no LFO, its cutoff at 600 Hz
              (the squelch's first 80 ms, falling under 5% as slowly as it can), at Q 6, 12, 18, 24 and 30 dB -- for each,
              bodyDb, its first three harmonics, and peakDb, its harmonics from 450 to 750 Hz, both against the Q 6 note's
              body; offDb, the energy between the note's harmonics against the energy on them (a filter singing on its own
              puts a tone there); the same for the hollow colour (hollow), and for both with ACID_FILTER.ladder off (off,
              offHollow: wave 1's 303, in the same build); and same, whether the voice with the switch off and the voice on
              a context with no AudioWorklet are the same to the sample (the switch off is the fallback).
     voiceLab({only:['acid','moogHeld']}) renders only the voices named (the first four when none are).
   One lab per process (tools/lib/page.js). */
const {setupPage}=require('./page.js');
function voiceLab(O){
  O=Object.assign({seed:1876013465},O||{});
  const PG=setupPage({html:O.html,root:O.root,samples:false});
  const {js,EMU}=PG; EMU.verbose=false;
  return new Promise((RESOLVE,REJECT)=>{
    try{ eval(js+`;(async function(){
      EMU.clock=()=>0; djLog=function(){}; clog=function(){};
      for(const k of Object.keys(MIX)) MIX[k]=1; for(const k of Object.keys(MUTES)) delete MUTES[k];
      const SR=44100, MR=Math.random, RND0=RND;
      async function take(secs,fn,noWorklet){
        Math.random=mulberry32(O.seed); RND=mulberry32(O.seed^0x5EED);
        const oc=new OfflineAudioContext(2,Math.round(secs*SR),SR); AC=oc; NOISE_BANK.length=0; if(noWorklet) oc.audioWorklet=undefined;
        for(let k=0;k<4;k++){ const b9=AC.createBuffer(1,SR,SR), d9=b9.getChannelData(0); for(let i=0;i<d9.length;i++) d9[i]=Math.random()*2-1; NOISE_BANK.push(b9); } noiseBuf=NOISE_BANK[0];
        const out=AC.createGain(); out.connect(AC.destination); fn(out);
        const buf=await oc.startRendering(); return buf.getChannelData(0).slice(); }
      const rms=(x,a,b)=>{ let s=0; const i0=Math.max(0,Math.round(a*SR)), i1=Math.min(x.length,Math.round(b*SR)); for(let i=i0;i<i1;i++) s+=x[i]*x[i]; return Math.sqrt(s/Math.max(1,i1-i0)); };
      const db=x=>20*Math.log10(Math.max(1e-12,x));
      const R={}, want=k=>(O.only||['choke','strings','padSub','voxChop']).indexOf(k)>=0;
      const tone=(x,f,a,b)=>{ const i0=Math.round(a*SR), i1=Math.round(b*SR); let re=0,im=0; for(let i=i0;i<i1;i++){ const w=2*Math.PI*f*i/SR; re+=x[i]*Math.cos(w); im+=x[i]*Math.sin(w);} return 2*Math.hypot(re,im)/Math.max(1,i1-i0); };
      const lp=(x,fc)=>{ const w=2*Math.PI*fc/SR, c=Math.cos(w), s=Math.sin(w), al=s/(2*.7071), b0=(1-c)/2/(1+al), b1=(1-c)/(1+al), a1=-2*c/(1+al), a2=(1-al)/(1+al); let x1=0,x2=0,y1=0,y2=0; const o=new Float64Array(x.length); for(let i=0;i<x.length;i++){ const v=b0*x[i]+b1*x1+b0*x2-a1*y1-a2*y2; x2=x1; x1=x[i]; y2=y1; y1=v; o[i]=v; } return o; };
      /* the choke, with and without the hold */
      if(want('choke')){ const t0=.05, tC=t0+.125, vc={hp:8200,dec:.045,odec:.32};
        const one=hold=>take(.6,out=>{ const g=playHat(out,t0,.8,true,vc,0,null), p=g.gain;
          if(!hold){ p.cancelAndHoldAtTime=undefined; p.cancelValuesAndHoldAtTime=undefined; }
          cancelHold(p,tC); p.setTargetAtTime(.0001,tC,.008); });
        const a=await one(true), b=await one(false); let sa=0, sd=0; for(let i=0;i<a.length;i++){ sa+=a[i]*a[i]; sd+=(a[i]-b[i])*(a[i]-b[i]); }
        R.choke={diffDb:10*Math.log10(Math.max(1e-30,sd)/Math.max(1e-30,sa)), stepHold:db(rms(a,tC,tC+.002)/rms(a,tC-.002,tC)), stepNoHold:db(rms(b,tC,tC+.002)/rms(b,tC-.002,tC))}; }
      /* the strings' release */
      if(want('strings')){ const x=await take(4,out=>playChord(out,.05,[48,55,60,63],2,.5,2600,{engine:'strings',type:'sawtooth',det:12,cut:.9,attack:.38,mode:'pad',dly:0,rev:0},null,null,'pad'));
        const at=.05+2+.1, pk=rms(x,.3,1); let end=0; for(let i=0;i<x.length;i++) if(Math.abs(x[i])>pk*1e-4) end=i/SR;
        R.strings={contDb:db(rms(x,at+.02,at+.04)/rms(x,at-.02,at)), endsAt:end, endDb:db(rms(x,end-.01,end)/pk)}; }
      /* the pad's sub-octave against its swell */
      if(want('padSub')){ const pad=noSub=>take(2.2,out=>playChord(out,.05,[48,55,60,63],4.4,.5,2600,{engine:'warm',type:'sawtooth',det:12,cut:.9,attack:.38,mode:'pad',dly:0,rev:0,noSub},null,null,'pad'));
        const all=await pad(false), body=await pad(true), sub=all.map((v,i)=>v-body[i]);
        const early=rms(sub,.065,.085)/Math.max(1e-12,rms(body,.065,.085)), late=rms(sub,1.55,2.05)/Math.max(1e-12,rms(body,1.55,2.05));
        R.padSub={thumpDb:db(early/late), subEarlyDb:db(rms(sub,.065,.085)/rms(sub,1.55,2.05)), bodyEarlyDb:db(rms(body,.065,.085)/rms(body,1.55,2.05))}; }
      /* a chop whose syllable ends before its gate */
      if(want('voxChop')){ const vb=new OfflineAudioContext(1,SR*2,SR).createBuffer(1,SR*2,SR), vd=vb.getChannelData(0); for(let i=0;i<vd.length;i++) vd[i]=.5*Math.sin(2*Math.PI*440*i/SR);
        const on=[]; for(let k=0;k<40;k++) on.push(k*.05);
        const x=await take(.5,out=>{ const sink=AC.createGain(); const d={i:0,vox:{buf:vb,name:'probe',rate:1,kind:'vox',meta:{onsets:on,slices:[]},trim:1},track:{voxChop:{pat:[1],pit:[0],offs:[.3],gate:.16}},audio:{fastIn:out,pump:out,pIn:sink,cRvIn:null},barCache:null,mvVoxSpace:1};
          playVoxChop(d,.05,0,.13,null); });
        let pk=0, jump=0; for(let i=1;i<x.length;i++){ pk=Math.max(pk,Math.abs(x[i])); jump=Math.max(jump,Math.abs(x[i]-x[i-1])); }
        R.voxChop={jumpDb:db(jump/Math.max(1e-12,pk)), peak:pk}; }
      /* the 303's low end, note by note (v1.489) */
      if(want('acid')){ let tr=null; for(let i=0;i<300&&!tr;i++){ try{ const t=composeTrack({seed:(i*7919+5)>>>0,style:'acid techno',camelot:1+(i%12),bpm:128,energy:6}); if(t.voice.bass.model==='303') tr=t; }catch(e){} }
        const vc0=Object.assign({},tr.voice.bass,{acc:false,slide:false,tieOut:false}), st=60/128/4, N=Math.floor(16/st), midi=tr.rootMidi+12;
        const m=await take(16.5,out=>{ const d={i:0,audio:{pump:out,fastIn:out},track:tr}; acidVoice(d,vc0,null); for(let i=0;i<N;i++) play303(d,.05+i*st,midi,st*.8,.7,1200,vc0,null,null); });
        const low=lp(lp(m,120),120), lo=[], all=[]; for(let i=0;i<N;i+=2){ const a=.05+i*st; lo.push(db(rms(low,a,a+st*.8))); all.push(db(rms(m,a,a+st*.8))); }
        R.acid={lowSpreadDb:Math.max(...lo)-Math.min(...lo), fullSpreadDb:Math.max(...all)-Math.min(...all), notes:lo.length, hz:m2f(midi)}; }
      /* a held moog note keeps its fundamental (v1.489) */
      if(want('moogHeld')){ const vc={model:'moog',q:6,cut:1,det:8.9,dec:1,wave:'sawtooth',lfoRate:.05,lfoPh:0,lfoDepth:.8,subMix:.22};
        const one=det=>take(1.4,out=>bassModels(out,.05,33,1.2,.7,1200,Object.assign({},vc,{det}),null,null));
        const fall=x=>db(tone(x,55,.1,.3)/tone(x,55,.7,.9)), a=await one(8.9), b=await one(0);
        R.moogHeld={fallDb:fall(a)-fall(b), fallDet:fall(a), fallPlain:fall(b)}; }
      /* the bass filter's move on every model (v1.489) */
      if(want('bassMove')){ const MODELS=['sub','moog','reese','motif','psy','wub','latex','bassgtr','glide','m1','303'], ST=Object.keys(STYLES), found={};
        for(let i=0;i<4000&&Object.keys(found).length<MODELS.length;i++){ const st=ST[i%ST.length]; if(!STYLES[st].bass||!MODELS.some(m=>STYLES[st].bass.indexOf(m)>=0&&!found[m])) continue;
          try{ const t=composeTrack({seed:(i*7919+5)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:6}); const m=t.voice.bass.model; if(MODELS.indexOf(m)>=0&&!found[m]) found[m]=t; }catch(e){} }
        const hp=(x,fc)=>{ const w=2*Math.PI*fc/SR, c=Math.cos(w), s=Math.sin(w), al=s/(2*.7071), b0=(1+c)/2/(1+al), b1=-(1+c)/(1+al), a1=-2*c/(1+al), a2=(1-al)/(1+al); let x1=0,x2=0,y1=0,y2=0; const o=new Float64Array(x.length); for(let i=0;i<x.length;i++){ const v=b0*x[i]+b1*x1+b0*x2-a1*y1-a2*y2; x2=x1; x1=x[i]; y2=y1; y1=v; o[i]=v; } return o; };
        R.bassMove={};
        for(const m of MODELS){ const tr=found[m]; if(!tr){ R.bassMove[m]={missing:true}; continue; }
          const bpm=tr.bpm, st=60/bpm/4, midi=tr.rootMidi+12, vc0=Object.assign({},tr.voice.bass,{acc:false,slide:false,tieOut:false});
          const one=async mv=>{ const vc=Object.assign({},vc0,{mvF:mv});
            const x=await take(st*16+.6,out=>{ const d={i:0,audio:{pump:out,fastIn:out},track:tr};
              for(let k=0;k<8;k++){ const t0=.05+k*2*st; if(m==='303') play303(d,t0,midi,st*1.6,.7,6000,vc,null,null); else playBass(out,t0,midi,st*1.6,.7,6000,vc,null,null); } });
            const bands=[300,800,2000].map(fc=>{ const y=hp(hp(x,fc),fc); return rms(y,.05,.05+st*16); });
            return {all:rms(x,.05,.05+st*16), top:bands[1], bands}; };
          const a=await one(1), u=await one(2), dn=await one(.45);
          const rel=o=>db(o.top/Math.max(1e-12,o.all));
          /* each band's level against the whole note's, the move against rest; heard is the band that moves most */
          const bandRel=(o,k)=>db(o.bands[k]/Math.max(1e-12,o.all)), mv=(o,sgn)=>{ let best=0; for(let k=0;k<3;k++){ const d9=bandRel(o,k)-bandRel(a,k); if(sgn*d9>sgn*best) best=d9; } return best; };
          R.bassMove[m]={upDb:mv(u,1), dnDb:mv(dn,-1), restTopDb:rel(a), style:tr.genre, color:vc0.color||null, drive:vc0.drive||0,
            bands:[a,u,dn].map(o=>[0,1,2].map(k=>+bandRel(o,k).toFixed(1)))}; } }
      /* (v1.490) THE VOICES OF REVIEW-v1.488.md S5 AND S7, each where a switch can say what it changed: where a
         VOICE_UPGRADES switch exists the voice is rendered with it on and off (wave 1's voice), so a build without the
         switch reads the same twice. */
      const fft=(re,im)=>{ const n=re.length; for(let i=1,j=0;i<n;i++){ let b=n>>1; for(;j&b;b>>=1) j^=b; j^=b; if(i<j){ let q=re[i]; re[i]=re[j]; re[j]=q; q=im[i]; im[i]=im[j]; im[j]=q; } }
        for(let len=2;len<=n;len<<=1){ const a=-2*Math.PI/len, wr=Math.cos(a), wi=Math.sin(a), h=len>>1; for(let i=0;i<n;i+=len){ let cr=1,ci=0; for(let j=0;j<h;j++){ const ur=re[i+j],ui=im[i+j], vr=re[i+j+h]*cr-im[i+j+h]*ci, vi=re[i+j+h]*ci+im[i+j+h]*cr; re[i+j]=ur+vr; im[i+j]=ui+vi; re[i+j+h]=ur-vr; im[i+j+h]=ui-vi; const q=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=q; } } } };
      const power=(x,a,b)=>{ const N=16384, re=new Float64Array(N), im=new Float64Array(N), i0=Math.round((a||0)*SR); for(let i=0;i<N&&i0+i<x.length&&(b==null||i<(b-(a||0))*SR);i++) re[i]=x[i0+i]; fft(re,im); const p=new Float64Array(N/2); for(let k=0;k<N/2;k++) p[k]=re[k]*re[k]+im[k]*im[k]; return {p,df:SR/N}; };
      const band=(S,f0,f1)=>{ let s=0; for(let k=Math.max(1,Math.floor(f0/S.df));k<Math.min(S.p.length,Math.ceil(f1/S.df));k++) s+=S.p[k]; return s; };
      const t20=x=>{ const n=x.length, E=new Float64Array(n+1); for(let i=n-1;i>=0;i--) E[i]=E[i+1]+x[i]*x[i]; let on=0; for(let i=0;i<n;i++) if(Math.abs(x[i])>1e-6){ on=i; break; }
        let pk=on, best=0; const W=44; for(let i=on;i<Math.min(n-W,on+SR*.02);i++){ const e=E[i]-E[i+W]; if(e>best){ best=e; pk=i; } } for(let i=pk;i<n;i++) if(E[i]<E[pk]*.01) return (i-on)/SR; return NaN; };
      const sw=(k,on,fn)=>{ const U=typeof VOICE_UPGRADES!=='undefined'&&(k in VOICE_UPGRADES)?VOICE_UPGRADES:null, was=U?U[k]:null; if(U) U[k]=on; try{ return fn(); } finally{ if(U) U[k]=was; } };
      const take2=async(secs,fn)=>{ Math.random=mulberry32(O.seed); RND=mulberry32(O.seed^0x5EED);
        const oc=new OfflineAudioContext(2,Math.round(secs*SR),SR); AC=oc; NOISE_BANK.length=0;
        for(let k=0;k<4;k++){ const b9=AC.createBuffer(1,SR,SR), d9=b9.getChannelData(0); for(let i=0;i<d9.length;i++) d9[i]=Math.random()*2-1; NOISE_BANK.push(b9); } noiseBuf=NOISE_BANK[0];
        const out=AC.createGain(); out.connect(AC.destination); fn(out); const buf=await oc.startRendering(); return [buf.getChannelData(0).slice(),buf.getChannelData(1).slice()]; };
      /* the hats (S5): the closed and the open hat at v .7 at three producers' frequencies (7, 8.5 and 10.4 kHz) -- the
         spectral centroid (kHz), the share of the energy above 15 kHz (%) and the flatness of 6-12 kHz (white noise's
         is about .56, a few lines' far less); the closed hat struck at v .25, .7 and 1 -- its centroid and its time to
         -20 dB (s); and ECO's closed hat against the full one's level (dB) */
      if(want('hats')){ const one=async on=>{ const sp=x=>{ const S=power(x); let s=0,sf=0,lg=0,ar=0,nb=0; for(let k=1;k<S.p.length;k++){ const f=k*S.df; s+=S.p[k]; sf+=S.p[k]*f; if(f>6000&&f<12000){ lg+=Math.log(S.p[k]+1e-30); ar+=S.p[k]; nb++; } }
            return {centroid:sf/s/1000, above15:band(S,15000,SR/2)/s*100, flat:Math.exp(lg/nb)/(ar/nb)}; };
          const avg=L=>({centroid:L.reduce((p,q)=>p+q.centroid,0)/L.length, above15:L.reduce((p,q)=>p+q.above15,0)/L.length, flat:L.reduce((p,q)=>p+q.flat,0)/L.length});
          const vcs=[7000,8500,10400].map(hp=>({hp,dec:.045,odec:.32})), ch=[], op=[], vel=[];
          for(const vc of vcs){ ch.push(sp(await sw('metalHats',on,()=>take(.8,out=>playHat(out,.05,.7,false,vc,0,null))))); op.push(sp(await sw('metalHats',on,()=>take(1.4,out=>playHat(out,.05,.7,true,vc,0,null))))); }
          for(const v of [.25,.7,1]){ const x=await sw('metalHats',on,()=>take(.8,out=>playHat(out,.05,v,false,vcs[1],0,null))); vel.push({v,centroid:sp(x).centroid,t20:t20(x)}); }
          const full=await sw('metalHats',on,()=>take(.8,out=>playHat(out,.05,.7,false,vcs[1],0,null))), eco=await sw('metalHats',on,()=>take(.8,out=>{ ECO=true; try{ playHat(out,.05,.7,false,vcs[1],0,null); } finally{ ECO=false; } }));
          return {closed:avg(ch), open:avg(op), vel, ecoDb:db(rms(eco,0,.8)/Math.max(1e-12,rms(full,0,.8)))}; };
        R.hats={on:await one(true), off:await one(false)}; }
      /* the clap (S7): the hands -- the bursts in its first 60 ms (peaks of a 3 ms envelope standing 2 dB over the dip
         before them, within 12 dB of the loudest) -- the room's length (from the last hand to -30 dB, s) and the
         correlation of its left and right (1: mono) */
      if(want('clap')){ const one=async on=>{ const [L,Rr]=await sw('clap',on,()=>take2(1,out=>playClap(out,.05,.7,{f:1700})));
          const m=L.map((x,i)=>.5*(x+Rr[i])), W=Math.round(.001*SR), H=Math.round(.0005*SR), env=[];
          for(let i=0;i+W<m.length&&i<SR*.16;i+=H){ let s=0; for(let j=i;j<i+W;j++) s+=m[j]*m[j]; env.push(Math.sqrt(s/W)); }
          /* a hand is a rise of 10 dB from the quietest point since the last hand fell 10 dB under its peak (hysteresis: the
             noise inside a burst or the room moves a few dB, a hand twenty), within 16 dB of the loudest */
          const top=Math.max(...env); let bursts=0, last=0, lo=Infinity, pk=0, armed=true;
          for(let k=0;k<env.length&&k*H<SR*.11;k++){ const e=env[k];
            if(armed){ lo=Math.min(lo,e); if(e>lo*3.16&&e>top*.16){ bursts++; last=k*H/SR; armed=false; pk=e; } }
            else { pk=Math.max(pk,e); if(e<pk*.316){ armed=true; lo=e; } } }
          const x=m.slice(Math.round(last*SR)); const n=x.length, E=new Float64Array(n+1); for(let i=n-1;i>=0;i--) E[i]=E[i+1]+x[i]*x[i]; let tail=NaN; for(let i=0;i<n;i++) if(E[i]<E[0]*.001){ tail=i/SR; break; }
          let sl=0,sr=0,slr=0; for(let i=Math.round((last+.03)*SR);i<Math.round((last+.15)*SR)&&i<L.length;i++){ sl+=L[i]*L[i]; sr+=Rr[i]*Rr[i]; slr+=L[i]*Rr[i]; }
          return {bursts, tail, corr:slr/Math.sqrt(Math.max(1e-30,sl*sr))}; };
        R.clap={on:await one(true), off:await one(false)}; }
      /* perc 1 (S7): a long hit (decay .4 s) on 420 Hz, after its 45 ms knock: the energy around 2.76 and around 3 times
         its fundamental (a free bar's second mode against a square's third harmonic), dB, the first over the second */
      if(want('perc1')){ const one=async on=>{ const x=await sw('perc',on,()=>take(1,out=>playPerc(out,.05,.7,false,{f:420,hi:1800,q:6,dec:.4},null))), S=power(x,.1);
          let f0=0, b=0; for(let k=Math.floor(300/S.df);k<Math.ceil(600/S.df);k++) if(S.p[k]>b){ b=S.p[k]; f0=k*S.df; }
          return {f0, modeDb:10*Math.log10(Math.max(1e-30,band(S,f0*2.76*.97,f0*2.76*1.03))/Math.max(1e-30,band(S,f0*3*.97,f0*3*1.03)))}; };
        R.perc1={on:await one(true), off:await one(false)}; }
      /* the piano (S7), rendered (not the live stab it plays until a note lands): a hard low chord (C2 G2 C3 E3, v 1) --
         the share of its energy above 2 kHz (dB); a hard C6, whose partials all lie over 1 kHz -- its first 120 ms at
         195-215 Hz, the board's third mode, against over 700 Hz (dB); and the level plan's chord (A3 C4 E4 G4) at v .7
         and v 1 (dB, the mean square of 0.05-0.85 s) */
      if(want('piano')){ const one=async on=>{ const R9=RENDER.on; RENDER.on=true; PIANO.sr=0;
          try{ const ch=(notes,v)=>sw('piano',on,()=>take(1.2,out=>playChord(out,.05,notes,.9,v,2400,{engine:'piano',type:'sawtooth',det:8,cut:1,mode:'stab',dly:0,rev:0,toneMul:1},null,null,'chd')));
            const lo=await ch([36,43,48,52],1), S=power(lo,.05), tot=band(S,20,SR/2), hi=await ch([84],1), a=power(hi,.05,.17);
            const lab7=await ch([57,60,64,67],.7), lab1=await ch([57,60,64,67],1);
            return {top2k:10*Math.log10(band(S,2000,SR/2)/tot), bodyDb:10*Math.log10(Math.max(1e-30,band(a,195,215))/Math.max(1e-30,band(a,700,SR/2))), lab7Db:db(rms(lab7,.05,.85)), lab1Db:db(rms(lab1,.05,.85))}; }
          finally{ RENDER.on=R9; PIANO.sr=0; } };
        R.piano={on:await one(true), off:await one(false)}; }
      /* the ladder basses' drive (S7): the drive's products against the note (the level lab's line: four notes a bar on
         C2, cutoff 900, v .7, as is and with every shaper made linear, dB), on the first k records of a style that draw
         the model with a drive: the moog on tech house, uplifting trance and EBM, psy on psytrance */
      if(want('drive')){ const K=O.driveRecords||8, prod=async(tr,vc,lin)=>{ Math.random=mulberry32(O.seed); RND=mulberry32(O.seed^0x5EED);
          const oc=new OfflineAudioContext(2,SR*4,SR); AC=oc; NOISE_BANK.length=0; for(let k=0;k<4;k++){ const b9=AC.createBuffer(1,SR,SR), d9=b9.getChannelData(0); for(let i=0;i<d9.length;i++) d9[i]=Math.random()*2-1; NOISE_BANK.push(b9); }
          EMU.onShaper=s=>{ if(lin) s._linear=true; }; const out=AC.createGain(); out.connect(AC.destination); const st=60/124/4, vb=Object.assign({},vc,{acc:false,slide:false,tieOut:false});
          for(const s of [2,6,10,14,18,22,26,30]) playBass(out,.05+s*st,36,st*1.5,.7,900,vb,null,null);
          const b=await oc.startRendering(); EMU.onShaper=null; return b.getChannelData(0).slice(); };
        R.drive={};
        for(const [st,model] of [['tech house','moog'],['uplifting trance','moog'],['EBM','moog'],['psytrance','psy']]){ const ds=[];
          for(let i=0;i<K*6&&ds.length<K;i++){ let tr; try{ tr=composeTrack({seed:(i*2654435761+97)>>>0,style:st,camelot:1+(i%12),bpm:124,energy:1+(i%9)}); }catch(e){ continue; }
            const vc=tr.voice.bass; if(!vc||vc.model!==model||!(vc.drive>0)) continue;
            const a=await prod(tr,vc,false), b=await prod(tr,vc,true); let sa=0,sab=0,sbb=0; for(let j=0;j<a.length;j++){ sa+=a[j]*a[j]; sab+=a[j]*b[j]; sbb+=b[j]*b[j]; }
            const g=sbb>0?sab/sbb:1; let sd=0; for(let j=0;j<a.length;j++){ const d9=a[j]-g*b[j]; sd+=d9*d9; } ds.push(10*Math.log10(Math.max(1e-30,sd/sa))); }
          R.drive[st]={model, worst:Math.max(...ds), median:ds.slice().sort((p,q)=>p-q)[Math.floor(ds.length/2)], n:ds.length}; } }
      /* the 303's filter at its resonances (v1.490) */
      if(want('acidLadder')){ const f0=m2f(36), at=.05, a0=at+.008, a1=a0+.08;
        const vcOf=(q,color)=>({model:'303',q:q/.9,cut:1,wave:'sawtooth',color:color||'ladder',drive:0,lfoRate:1e-9,lfoDepth:1e-9,lfoPh:0,acc:false,slide:false,tieOut:false});
        const note=(q,color,noW)=>take(.4,out=>{ const d={i:0,audio:{pump:out,fastIn:out},track:{voice:{bass:{}}}}; play303(d,at,36,4,.7,2450,vcOf(q,color),null,null); },noW);
        const spec=x=>{ const i0=Math.round(a0*SR), n=Math.round((a1-a0)*SR), N=1<<15, re=new Float64Array(N), im=new Float64Array(N);
          for(let i=0;i<n;i++){ const w=.5-.5*Math.cos(2*Math.PI*i/(n-1)); re[i]=x[i0+i]*w; }
          for(let i=1,j=0;i<N;i++){ let bit=N>>1; for(;j&bit;bit>>=1) j^=bit; j^=bit; if(i<j){ let t=re[i]; re[i]=re[j]; re[j]=t; } }
          for(let len=2;len<=N;len<<=1){ const ang=-2*Math.PI/len, wr=Math.cos(ang), wi=Math.sin(ang), h=len>>1; for(let i=0;i<N;i+=len){ let cr=1,ci=0; for(let k=0;k<h;k++){ const a=i+k, c=a+h, tr=re[c]*cr-im[c]*ci, ti=re[c]*ci+im[c]*cr; re[c]=re[a]-tr; im[c]=im[a]-ti; re[a]+=tr; im[a]+=ti; const nr=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=nr; } } }
          let body=0, peak=0, on=0, off=0;
          for(let k=1;k<N/2;k++){ const f=k*SR/N; if(f>5000) break; const p=re[k]*re[k]+im[k]*im[k], h=f/f0, near=Math.abs(h-Math.round(h))<.25;
            if(near){ on+=p; const hn=Math.round(h); if(hn>=1&&hn<=3) body+=p; if(f>=450&&f<=750) peak+=p; } else off+=p; }
          return {body,peak,on,off}; };
        const Qs=[6,12,18,24,30], row=async color=>{ const S=[]; for(const q of Qs) S.push(spec(await note(q,color))); const b0=S[0].body;
          return Qs.map((q,i)=>({q,bodyDb:10*Math.log10(S[i].body/b0),peakDb:10*Math.log10(S[i].peak/b0),offDb:10*Math.log10(S[i].off/S[i].on)})); };
        const lad=await row('ladder'), hol=await row('bp'), sw=typeof ACID_FILTER!=='undefined', keep=sw&&ACID_FILTER.ladder;
        if(sw) ACID_FILTER.ladder=false; const off=await row('ladder'), offH=await row('bp'); if(sw) ACID_FILTER.ladder=keep;
        let same=null; if(sw){ ACID_FILTER.ladder=false; const a=await note(12,'ladder'); ACID_FILTER.ladder=keep; const b=await note(12,'ladder',true);
          same=a.length===b.length; for(let i=0;same&&i<a.length;i++) if(!Object.is(a[i],b[i])) same=false; }
        R.acidLadder={ladder:lad,hollow:hol,off,offHollow:offH,same}; }
      Math.random=MR; RND=RND0; RESOLVE(R);
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
module.exports={voiceLab};
