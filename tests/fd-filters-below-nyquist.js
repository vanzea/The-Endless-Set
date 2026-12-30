require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.501 -- NO FILTER IS ASKED FOR MORE THAN THE SAMPLE RATE ALLOWS (review-v1.499.md, 1.4 and 7.3).
   The pad's lowpass (a motion lifts it up to five times its corner), the hoover's (1.3 x its cutoff, itself lifted by a
   chord-filter move) and a record's entry wrote cutoffs of 25-50 kHz. A browser clamps the filter to a pass-through there,
   so the sweep started wide open and most of its fall was spent above hearing; a 44.1 and a 48 kHz machine disagreed; and
   the emulator (tools/wa2.js) clamped to sr/2-1, where a lowpass is a double pole on z=-1 and rang up to +55 dBFS.
     1  the emulator filters as a browser does: a lowpass at or above half the rate passes its input untouched (the ramp
        from 28 kHz to 9.8 kHz never rings past its input), a highpass there is silent, and below it nothing changed
     2  fcap and the pad's target: padLpTarget never goes above .45 of the sample rate, at 44.1 and 48 kHz, under any motion
     3  the writers: nine styles that wrote above Nyquist (amapiano, acid, uk garage, IDM, drum & bass, afro house, rave
        hardcore, hard techno, tech house), stepped through their peaks, builds and breakdowns, write no filter at or above
        half the rate; a planted write of 30 kHz is seen by the same census (so that none means something)
     4  the hoover's sweep is in the band: its cutoff is held to 18 kHz (HOOVER_SWEEP), so the stab's ramp ends below
        8.1 kHz and starts at .45 of the rate at most; switched off, v1.500's cutoff (up to 1.3 x) comes back
   Fails on v1.500 (1: the emulator rings; 2, 3 and 4: writes of 25-30 kHz). */
const path=require('path');
const W=require(path.join(__dirname,'..','tools','wa2.js'));

async function emu(sr,ty,setup){
  const N=Math.round(.12*sr), c=new W.OfflineCtx(1,N,sr), b=c.createBuffer(1,N,sr), x=b.getChannelData(0);
  for(let n=0;n<N;n++) x[n]=(((n*220/sr)%1)*2-1)*.5;   // a saw at 220 Hz
  const s=c.createBufferSource(); s.buffer=b; const f=c.createBiquadFilter(); f.type=ty; s.connect(f); f.connect(c.destination); setup(f,c); s.start(0);
  const y=(await c.startRendering()).getChannelData(0); let d=0,pk=0,py=0; for(let n=0;n<N;n++){ d=Math.max(d,Math.abs(y[n]-x[n])); pk=Math.max(pk,Math.abs(x[n])); py=Math.max(py,Math.abs(y[n])); }
  return {diff:d,inPeak:pk,outPeak:py};
}

eval(js+`;(async function(){
  AC=new Ctx(); djLog=function(){}; clog=function(){}; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const P=(l,v)=>console.log('  '+String(l).padEnd(70)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };

  console.log('1  the emulator filters as a browser does');
  for(const sr of [44100,48000]){
    const lp=await emu(sr,'lowpass',f=>{ f.frequency.value=sr*.7; });
    must('1  '+sr+' a lowpass above half the rate passes its input', lp.diff<1e-6, 'largest difference '+lp.diff.toExponential(1));
    const rp=await emu(sr,'lowpass',(f,c)=>{ f.frequency.setValueAtTime(28000,0); f.frequency.exponentialRampToValueAtTime(9800,.1); });
    must('1  '+sr+' the ramp 28 kHz -> 9.8 kHz never rings past twice its input (v1.500: x500)', rp.outPeak<=rp.inPeak*2, 'out '+rp.outPeak.toFixed(3)+' against in '+rp.inPeak.toFixed(3));
    const hp=await emu(sr,'highpass',f=>{ f.frequency.value=sr*.7; });
    must('1  '+sr+' a highpass above half the rate is silent', hp.outPeak<1e-9, 'peak '+hp.outPeak.toExponential(1));
    const lo=await emu(sr,'lowpass',f=>{ f.frequency.value=1000; });
    must('1  '+sr+' below it the filter still filters (1 kHz)', lo.diff>.05, 'difference '+lo.diff.toFixed(3)); }

  console.log('');
  console.log('2  the pad and fcap');
  { let tr=null; for(let sd=4401;!tr||!tr.pad;sd++) tr=composeTrack({seed:sd,camelot:8,bpm:124,energy:6,style:'amapiano'}); let worst=0;   // a record that has a pad, from a fixed seed
    for(const sr of [44100,48000]){ AC={sampleRate:sr}; for(let bar=0;bar<tr.totalBars;bar++) for(const w of [0,1.3,7.7]) worst=Math.max(worst,padLpTarget(tr,bar,w)/(sr*.45)); }
    AC=new Ctx();
    must('2  padLpTarget stays within .45 of the rate', worst<=1+1e-9, 'highest '+worst.toFixed(3)+' of the cap');
    AC={sampleRate:48000}; const a=fcap(40000); AC={sampleRate:44100}; const b=fcap(40000); const c9=fcap(5000); AC=new Ctx();
    must('2  fcap: 21.6 kHz at 48, 19.845 at 44.1, a low cutoff untouched', Math.abs(a-21600)<1e-6&&Math.abs(b-19845)<1e-6&&c9===5000, a+' / '+b+' / '+c9); }

  console.log('');
  console.log('3  the writers');
  const seen=[]; let nb=0, cur='';
  const note=(v)=>{ if(Number.isFinite(v)&&v>=AC.sampleRate/2) seen.push(cur+' '+Math.round(v)); };
  const cbf=Ctx.prototype.createBiquadFilter; Ctx.prototype.createBiquadFilter=function(){ const n=cbf.call(this); nb++; const p=n.frequency, Pr=Object.getPrototypeOf(p);
    for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime']){ const f=Pr[m]; if(typeof f==='function') Object.defineProperty(p,m,{value:function(v){ note(v); return f.apply(this,arguments); },writable:true,configurable:true}); }
    const dsc=Object.getOwnPropertyDescriptor(Pr,'value'); if(dsc&&dsc.set) Object.defineProperty(p,'value',{get(){ return dsc.get.call(this); },set(x){ note(x); dsc.set.call(this,x); },configurable:true});
    return n; };
  { cur='plant'; const q=AC.createBiquadFilter(); q.frequency.setValueAtTime(30000,0); must('3  a planted write of 30 kHz is seen (the census can see)', seen.length===1&&/plant 30000/.test(seen[0]), seen.join()); seen.length=0; }
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const hv={n:0,hi:0,lo:1e9}; { const f0=chordHoover; chordHoover=function(C){ hv.n++; return f0.apply(this,arguments); }; }
  const STY=['amapiano','acid','uk garage','IDM','drum & bass','afro house','rave hardcore','hard techno','tech house'];
  let recs=0;
  for(const st of STY){ cur=st; for(let k=0;k<2;k++){ const b=STYLES[st].tempo, tr=composeTrack({seed:33000+k*211+STYLE_NAMES.indexOf(st)*7,style:st,camelot:1+((k*5)%12),bpm:Math.round((b[0]+b[1])/2),energy:5+3*k}); recs++;
    const d=decks[0]; d.track=tr; d.playing=true; d.barCache={bar:-1}; d.xGain=1; d.step=0; transport.bpm=tr.bpm; try{ applyMfx(d,tr); }catch(e){}
    const Pk=autoGainSection(tr); const bars=[]; if(Pk) for(let b2=Pk.at;b2<Math.min(tr.totalBars,Pk.at+8);b2++) bars.push(b2); let at9=0; for(const sc of tr.sections){ if(/breakdown|build|intro/.test(sc.n)) for(let b2=at9;b2<Math.min(at9+3,at9+sc.b);b2++) bars.push(b2); at9+=sc.b; }
    for(const b2 of bars){ d.barCache={bar:-1}; for(let s=b2*16;s<b2*16+16;s++){ d.step=s; try{ scheduleDeckStep(d,AC.currentTime+.1,15/tr.bpm); }catch(e){} d.step=s+1; AC.currentTime+=15/tr.bpm; } } } }
  must('3  '+recs+' records, '+nb.toLocaleString('en')+' filters made: none written at or above half the rate', seen.length===0, seen.length?seen.length+' writes, e.g. '+seen.slice(0,3).join(', '):'0 writes');
  must('3  the hoover played (so its writes were among them)', hv.n>0, hv.n+' hoover stabs');

  console.log('');
  console.log('4  the hoover sweep');
  { const wr=[]; const lastLpf={}; const cb=Ctx.prototype.createBiquadFilter;
    const hover=(sw)=>{ HOOVER_SWEEP.cap=sw; const out=[]; const fo=AC.createBiquadFilter;   // the app wraps AC.createBiquadFilter itself, so this wraps that
      AC.createBiquadFilter=function(){ const n=fo.apply(this,arguments); const p=n.frequency, Pr=Object.getPrototypeOf(p), sv=Pr.setValueAtTime, ex=Pr.exponentialRampToValueAtTime;
        Object.defineProperty(p,'setValueAtTime',{value:function(v){ out.push(['s',v]); return sv.apply(this,arguments); },writable:true,configurable:true});
        Object.defineProperty(p,'exponentialRampToValueAtTime',{value:function(v){ out.push(['r',v]); return ex.apply(this,arguments); },writable:true,configurable:true}); return n; };
      const t=AC.currentTime+1, g=AC.createGain(), body=AC.createGain();
      const C={t,notes:[60,64,67],dur:.4,cutoff:19000,vc:{cut:1.4,res:1},bright:1.2,vv:.8,g,body,nN:3};
      try{ chordHoover(C); }catch(e){ out.push(['err',String(e.message)]); }
      AC.createBiquadFilter=fo; return out; };
    const on=hover(true), off=hover(false); HOOVER_SWEEP.cap=true;
    const start=o=>(o.find(x=>x[0]==='s')||[0,0])[1], end=o=>(o.filter(x=>x[0]==='r').pop()||[0,0])[1];
    must('4  on: starts at .45 of the rate at most and ends in the band', start(on)<=AC.sampleRate*.45+1e-6&&end(on)<=8100+1e-6&&end(on)>0, 'from '+Math.round(start(on))+' Hz to '+Math.round(end(on))+' Hz');
    must('4  off: v1.500\\u2019s cutoff comes back (its ramp ends higher)', end(off)>end(on)*1.2, 'ends at '+Math.round(end(off))+' Hz against '+Math.round(end(on))); }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
