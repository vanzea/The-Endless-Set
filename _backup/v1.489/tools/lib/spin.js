/* A TAPE STOP, MEASURED (v1.471; v1.479 the rewind's backspin and the slam's one-beat brake). A steady 440 Hz tone into
   a real deck's fader -- built by mkDeck, so it runs through the cut, the isolator and the tape stage as a record does
   -- and the deck's own rewind (doRewind, then rewindRelease on the step the scheduler restarts it on) or a slam's brake
   (slamSpinDown, then the tape reset and the fader fade endTrack writes when the record ends), rendered on the Web Audio
   emulator. The tone is read where the tape's output goes on (mdIn, whose gain is the backspin's fade); its pitch is
   tracked from zero crossings -- a ratio, so a tone played backwards reads its speed, not its direction -- and its level
   read in windows. The lab the v1.471 change was measured in ("a rewind bends a single step, holds a fixed lower pitch
   and drops back in off the beat"), and v1.479's.
     const {spinLab}=require('./tools/lib/spin.js');
     const r=await spinLab({move:'rewind'|'slam', bpm:124, seconds:6, at:1, win:.02});
   returns {move, bpm, at, restart (s after at, the scheduler's step; null for a slam), end (s after at, a slam's end),
   ref (the tone's level before the move, dB), rows:[{t (window centre, s after at), ratio (frequency / 440, null where
   too quiet to track), db (rms re ref)}]}. One lab per process (tools/lib/page.js). */
const {setupPage}=require('./page.js');
function spinLab(O){
  O=Object.assign({move:'rewind',bpm:124,seconds:6,at:1,win:.02},O||{});
  const PG=setupPage({html:O.html,root:O.root,samples:false});
  const {js,EMU}=PG; EMU.verbose=false;
  return new Promise((RESOLVE,REJECT)=>{
    try{ eval(js+`;(async function(){
      EMU.clock=()=>0; djLog=function(){}; clog=function(){}; djAction=function(){}; crowdPulse=function(){};
      const SR=44100, T=O.seconds, at=O.at, bpm=O.bpm, sd=60/bpm/4, bd=sd*16;
      RENDER.on=true; RENDER.len=T; initAudio(); const oc=AC;
      transport.bpm=transport.targetBpm=bpm;
      const d=mkDeck(0), A=d.audio;
      d.track={name:'a tone',totalBars:64,sections:[{n:'intro',b:16,m:{k:1}},{n:'groove',b:48,m:{k:1,bs:1}}]};   // opens up at bar 16
      A.g.gain.value=.9;
      const o=oc.createOscillator(); o.frequency.value=440; o.connect(A.hpfB); o.start(0);   // into the record's chain: the DJ's highpass feeds it (v1.489: the fader comes after it)
      /* the tape stage's output, after the backspin's fade (v1.479: mxFlt itself, as wow.js reads it), through a fader of
         the lab's own that the record's end shuts as the deck's does: until v1.489 the deck's fader came before the
         record's chain, and the tape's output had it; since, it comes after the chain and the isolators, whose
         crossovers would ring on the catch's sudden stop and be read as pitch */
      const G=oc.createGain(); G.gain.value=1; (A.mdIn||A.mxFlt).connect(G); G.connect(oc.destination);
      let restart=null, end=null;
      if(O.move==='slam'){ slamSpinDown(d,at,bd,2*bd); end=2*bd;
        A.tapeSpin.cancelScheduledValues(at+end); A.tapeSpin.setValueAtTime(0,at+end); A.g.gain.setTargetAtTime(0,at+end,.1); G.gain.setTargetAtTime(0,at+end,.1); }   // endTrack, at the record's end
      else{ doRewind(d,at); let tR=at; while(tR<d.holdUntil-1e-9) tR+=sd; restart=tR-at; rewindRelease(d,tR); }   // the first step of the step grid at or after the hold
      const b=await oc.startRendering(); RENDER.on=false;
      const x=b.getChannelData(0), win=O.win, rows=[];
      const zc=[]; for(let i=1;i<x.length;i++) if(x[i-1]<=0&&x[i]>0) zc.push(i-1-x[i-1]/(x[i]-x[i-1]));
      const rms=(a,b9)=>{ let s=0,n=0; for(let i=Math.max(0,Math.floor(a*SR));i<Math.min(x.length,Math.floor(b9*SR));i++){ s+=x[i]*x[i]; n++; } return n?Math.sqrt(s/n):0; };
      const ref=rms(at-.5,at-.05), dB=v=>20*Math.log10(Math.max(1e-9,v/ref));
      for(let t0=at-.2;t0<T-win;t0+=win){ const t1=t0+win;
        const f=[]; for(let k=1;k<zc.length;k++){ const m=(zc[k]+zc[k-1])/2/SR; if(m>=t0&&m<t1) f.push(SR/(zc[k]-zc[k-1])); }
        const lv=dB(rms(t0,t1));
        rows.push({t:+(t0+win/2-at).toFixed(4),ratio:(f.length&&lv>-50)?f.reduce((a,c)=>a+c,0)/f.length/440:null,db:+lv.toFixed(1)}); }
      RESOLVE({move:O.move,bpm,at,restart,end,ref:20*Math.log10(ref),rows});
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
module.exports={spinLab};
