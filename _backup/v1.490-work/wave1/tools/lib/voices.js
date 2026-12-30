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
      async function take(secs,fn){
        Math.random=mulberry32(O.seed); RND=mulberry32(O.seed^0x5EED);
        const oc=new OfflineAudioContext(2,Math.round(secs*SR),SR); AC=oc; NOISE_BANK.length=0;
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
      Math.random=MR; RND=RND0; RESOLVE(R);
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
module.exports={voiceLab};
