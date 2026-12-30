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
     const {voiceLab}=require('./tools/lib/voices.js');  const r=await voiceLab({});   // {choke, strings, padSub, voxChop}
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
      const R={};
      /* the choke, with and without the hold */
      { const t0=.05, tC=t0+.125, vc={hp:8200,dec:.045,odec:.32};
        const one=hold=>take(.6,out=>{ const g=playHat(out,t0,.8,true,vc,0,null), p=g.gain;
          if(!hold){ p.cancelAndHoldAtTime=undefined; p.cancelValuesAndHoldAtTime=undefined; }
          cancelHold(p,tC); p.setTargetAtTime(.0001,tC,.008); });
        const a=await one(true), b=await one(false); let sa=0, sd=0; for(let i=0;i<a.length;i++){ sa+=a[i]*a[i]; sd+=(a[i]-b[i])*(a[i]-b[i]); }
        R.choke={diffDb:10*Math.log10(Math.max(1e-30,sd)/Math.max(1e-30,sa)), stepHold:db(rms(a,tC,tC+.002)/rms(a,tC-.002,tC)), stepNoHold:db(rms(b,tC,tC+.002)/rms(b,tC-.002,tC))}; }
      /* the strings' release */
      { const x=await take(4,out=>playChord(out,.05,[48,55,60,63],2,.5,2600,{engine:'strings',type:'sawtooth',det:12,cut:.9,attack:.38,mode:'pad',dly:0,rev:0},null,null,'pad'));
        const at=.05+2+.1, pk=rms(x,.3,1); let end=0; for(let i=0;i<x.length;i++) if(Math.abs(x[i])>pk*1e-4) end=i/SR;
        R.strings={contDb:db(rms(x,at+.02,at+.04)/rms(x,at-.02,at)), endsAt:end, endDb:db(rms(x,end-.01,end)/pk)}; }
      /* the pad's sub-octave against its swell */
      { const pad=noSub=>take(2.2,out=>playChord(out,.05,[48,55,60,63],4.4,.5,2600,{engine:'warm',type:'sawtooth',det:12,cut:.9,attack:.38,mode:'pad',dly:0,rev:0,noSub},null,null,'pad'));
        const all=await pad(false), body=await pad(true), sub=all.map((v,i)=>v-body[i]);
        const early=rms(sub,.065,.085)/Math.max(1e-12,rms(body,.065,.085)), late=rms(sub,1.55,2.05)/Math.max(1e-12,rms(body,1.55,2.05));
        R.padSub={thumpDb:db(early/late), subEarlyDb:db(rms(sub,.065,.085)/rms(sub,1.55,2.05)), bodyEarlyDb:db(rms(body,.065,.085)/rms(body,1.55,2.05))}; }
      /* a chop whose syllable ends before its gate */
      { const vb=new OfflineAudioContext(1,SR*2,SR).createBuffer(1,SR*2,SR), vd=vb.getChannelData(0); for(let i=0;i<vd.length;i++) vd[i]=.5*Math.sin(2*Math.PI*440*i/SR);
        const on=[]; for(let k=0;k<40;k++) on.push(k*.05);
        const x=await take(.5,out=>{ const sink=AC.createGain(); const d={i:0,vox:{buf:vb,name:'probe',rate:1,kind:'vox',meta:{onsets:on,slices:[]},trim:1},track:{voxChop:{pat:[1],pit:[0],offs:[.3],gate:.16}},audio:{fastIn:out,pump:out,pIn:sink,cRvIn:null},barCache:null,mvVoxSpace:1};
          playVoxChop(d,.05,0,.13,null); });
        let pk=0, jump=0; for(let i=1;i<x.length;i++){ pk=Math.max(pk,Math.abs(x[i])); jump=Math.max(jump,Math.abs(x[i]-x[i-1])); }
        R.voxChop={jumpDb:db(jump/Math.max(1e-12,pk)), peak:pk}; }
      Math.random=MR; RND=RND0; RESOLVE(R);
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
module.exports={voiceLab};
