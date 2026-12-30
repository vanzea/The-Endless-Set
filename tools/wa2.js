'use strict';
/* wa2 (v1.453) -- an offline Web Audio emulator for WHOLE-SONG renders of the Endless Set engine in Node (see render-song.js).
   Built for level/distortion forensics, not bit-exactness:
   - connections, disconnections and `.value` writes are stamped with the SCHEDULE clock (minus a lookahead), so a
     song scheduled up front behaves like live playback, where the graph changes while it plays;
   - nodes are processed only while they carry signal (push-mixing + dormancy), so per-note graphs cost nothing
     once they have rung out;
   - biquad and compressor parameters are per block; convolution runs with a fixed latency of P samples;
   - WaveShaper oversampling is ignored (aliasing only); DynamicsCompressor follows Chromium's kernel.
   - an AudioWorklet runs the page's own processor (v1.490): addModule evaluates the module's source (the Blob the page
     builds it from, read back through EMU.modules -- tools/lib/page.js fills it) in a scope of its own at the context's
     rate, and a node runs the registered processor block by block with its AudioParams evaluated as for any node; the
     lane guards keep their sample-for-sample model (PeakGuard). */
const BS=128, SILENT=1e-7;
const EMU={clock:()=>0, LA:.1, probes:[], barT0:0, barDur:1, P:4096, shapers:[], comps:[], modules:new Map(),
  strict:true, refused:{n:0,seen:{},kinds:{},first:[]}, where:null};
let NID=0;
const clamp=(x,a,b)=>x<a?a:(x>b?b:x);
/* ---------- WHAT CHROME REFUSES, REFUSED (v1.496; review-v1.488.md, found while doing N11) ----------
   The test harness's mock has refused what Chrome refuses since v1.490 (tests/lib/harness.js, THE MOCK REFUSES WHAT
   CHROME REFUSES); this emulator, which plays whole records for the sound tier and the tools, accepted everything --
   a NaN or an Infinity for a value or a time (dropped without a word), a negative time (moved to 0), an exponential
   ramp to 0, start() twice, stop() before start(), connect() to nothing, an Array for a WaveShaper curve. In Chrome
   each of those throws, so a voice that does one is silent there -- or takes the rest of its step with it -- and
   played here. Now the emulator refuses each the way Chrome does, with its error and its words:
     AudioParam   value and every automation method: TypeError for a missing or non-finite number, RangeError for a
                  negative time or time constant, a ramp to 0 or a curve of no duration; InvalidStateError for a curve
                  of fewer than two points
     sources      start() twice, stop() before start() (InvalidStateError); a negative or non-finite time, offset or
                  duration; a buffer source given a buffer twice, or anything but an AudioBuffer
     connect      to anything but a node or a param (TypeError), of another context (InvalidAccessError), an output
                  or input index that is not there (IndexSizeError); disconnect from a destination it is not
                  connected to (InvalidAccessError)
     properties   a WaveShaper curve that is not a Float32Array of two or more points; an oscillator type set to
                  'custom'; a PeriodicWave that is not one; a convolver buffer of 3 or more than 4 channels or of
                  another rate; an enumerated property set to a value it does not have is ignored, as Chrome ignores
                  it (it warns), and counted; a curve is copied when it is set, as Chrome copies it
     the context  createDelay, createBuffer, createPeriodicWave, createScriptProcessor, createChannelSplitter and
                  createChannelMerger with sizes Chrome refuses, an OfflineAudioContext of impossible size,
                  startRendering() twice, an AudioWorkletNode whose processor was never registered; an AudioBuffer's
                  channel index out of range (IndexSizeError)
   A refused call is counted in EMU.refused -- the kind, and the app frame that asked (EMU.where, set by
   tools/lib/page.js), for the first 20 of each -- because the app catches most failures on purpose, and a refusal it
   swallows is still a voice Chrome would not play; a render reports them (tools/lib/song.js: r.refused).
   EMU.strict=false is the emulator of v1.453-v1.495, which accepted everything. */
function refuse(type,msg,soft){ const R=EMU.refused; R.n++;
  const pat=type+': '+msg.replace(/-?[0-9][0-9.e+-]*/g,'#'); R.seen[pat]=(R.seen[pat]||0)+1;
  let k=pat+' @ (more)'; if(R.seen[pat]<=20){ let at=''; try{ at=EMU.where?String(EMU.where()):''; }catch(e){} k=pat+' @ '+at; if(!R.kinds[k]&&R.first.length<60) R.first.push({kind:k,msg,at}); }
  R.kinds[k]=(R.kinds[k]||0)+1;
  if(soft) return false;
  let e; if(type==='TypeError') e=new TypeError(msg); else if(type==='RangeError') e=new RangeError(msg);
  else if(typeof DOMException==='function') e=new DOMException(msg,type); else { e=new Error(msg); e.name=type; }
  throw e; }
const AP='AudioParam', BA='BaseAudioContext', AN='AudioNode';
const num=x=>{ try{ return Number(x); }catch(e){ return NaN; } };   // Number() of a Symbol throws
const fin=(x,m,what,dbl)=>{ const n=num(x); if(!Number.isFinite(n)) refuse('TypeError',"Failed to execute '"+m+"' on '"+what+"': The provided "+(dbl?'double':'float')+" value is non-finite."); return n; };
const tm=(x,m,what,label)=>{ const n=fin(x,m,what,true); if(n<0) refuse('RangeError',"Failed to execute '"+m+"' on '"+what+"': The "+(label||'time')+" provided ("+n+") is less than the minimum bound (0)."); return n; };
const arity=(a,k,m,what)=>{ if(a.length<k) refuse('TypeError',"Failed to execute '"+m+"' on '"+what+"': "+k+" argument"+(k>1?'s':'')+" required, but only "+a.length+" present."); };
const ulong=x=>{ const n=num(x); return Number.isFinite(n)?(Math.trunc(n)>>>0):0; };   // WebIDL's unsigned long
const sizes=(m,what,c,l,r)=>{ const C=ulong(c), L=ulong(l), R=fin(r,m,what);
  if(C<1||C>32) refuse('NotSupportedError',"Failed to execute '"+m+"' on '"+what+"': The number of channels provided ("+C+") is outside the range [1, 32].");
  if(L<1) refuse('NotSupportedError',"Failed to execute '"+m+"' on '"+what+"': The number of frames provided ("+L+") is less than or equal to the minimum bound (0).");
  if(R<3000||R>768000) refuse('NotSupportedError',"Failed to execute '"+m+"' on '"+what+"': The sample rate provided ("+R+") is outside the range [3000, 768000]."); };
/* an enumerated property set to a value it does not have keeps the value it had: Chrome warns, and ignores it */
const ENUM={OscillatorType:new Set(['sine','square','sawtooth','triangle']), BiquadFilterType:new Set(['lowpass','highpass','bandpass','lowshelf','highshelf','peaking','notch','allpass']),
  OverSampleType:new Set(['none','2x','4x']), ChannelCountMode:new Set(['max','clamped-max','explicit']), ChannelInterpretation:new Set(['speakers','discrete'])};
const enumOk=(v,type)=>{ const s=String(v); if(ENUM[type].has(s)) return true; if(!EMU.strict) return true;
  refuse('Ignored',"The provided value '"+s+"' is not a valid enum value of type "+type+".",true); return false; };

class AudioBuffer_{
  constructor(nc,len,sr){ if(typeof nc==='object'&&nc){ const o=nc; nc=o.numberOfChannels||1; len=o.length; sr=o.sampleRate; }
    this.numberOfChannels=nc; this.length=len|0; this.sampleRate=sr; this.duration=this.length/sr; this._d=[]; for(let i=0;i<nc;i++) this._d.push(new Float32Array(this.length)); }
  _ch(i,m){ if(EMU.strict&&!(num(i)>=0&&num(i)<this.numberOfChannels)) refuse('IndexSizeError',"Failed to execute '"+m+"' on 'AudioBuffer': channel index ("+i+") exceeds number of channels ("+this.numberOfChannels+")"); }
  getChannelData(i){ this._ch(i,'getChannelData'); return this._d[i]; }
  copyToChannel(src,ch,off){ this._ch(ch,'copyToChannel'); off=off|0; this._d[ch].set(src.subarray(0,Math.max(0,this.length-off)),off); }
  copyFromChannel(dst,ch,off){ this._ch(ch,'copyFromChannel'); off=off|0; dst.set(this._d[ch].subarray(off,off+dst.length)); }
}
class PeriodicWave_{ constructor(table){ this.table=table; } }
/* ---------- pooled accumulators ---------- */
const POOL=[];
function accGet(b){ const a=POOL.pop()||{L:new Float64Array(BS),R:new Float64Array(BS),ch:1,b:-1}; a.L.fill(0); a.R.fill(0); a.ch=1; a.b=b; return a; }
function accPut(a){ POOL.push(a); }
function accAdd(a,L,R,ch){ // R===L for mono sources
  if(ch===2&&a.ch===1){ a.R.set(a.L); a.ch=2; }
  const AL=a.L, AR=a.R;
  if(a.ch===1){ for(let i=0;i<BS;i++) AL[i]+=L[i]; }
  else if(ch===1){ for(let i=0;i<BS;i++){ AL[i]+=L[i]; AR[i]+=L[i]; } }
  else { for(let i=0;i<BS;i++){ AL[i]+=L[i]; AR[i]+=R[i]; } }
}
function evalAt(ev,def,time){ // random-access automation value (schedule-time reads)
  let v=def,tp=0,vp=def,tg=null,i=0;
  for(;i<ev.length&&ev[i].t<=time;i++){ const e=ev[i];
    if(e.k==='g'){ const v0=tg?tg.v+(tg.v0-tg.v)*Math.exp(-(e.t-tg.t)/tg.tc):v; tg={v:e.v,v0,t:e.t,tc:e.tc}; tp=e.t; vp=v0; }
    else { v=e.v; tp=e.t; vp=e.v; tg=null; } }
  const n=ev[i];
  if(n&&(n.k==='l'||n.k==='e')){ const v0=vp; if(time<=tp) return v0; const f=(time-tp)/Math.max(1e-9,n.t-tp);
    if(n.k==='l') return v0+(n.v-v0)*f; return v0*n.v>0?v0*Math.pow(n.v/v0,f):v0; }
  if(tg) return tg.v+(tg.v0-tg.v)*Math.exp(-(time-tg.t)/tg.tc);
  return v;
}
class Param{
  constructor(ctx,owner,def,min,max){ this.ctx=ctx; this.owner=owner; this.def=def; this.defaultValue=def; this.min=(min==null?-3.4e38:min); this.max=(max==null?3.4e38:max);
    this.minValue=this.min; this.maxValue=this.max; this.ev=[]; this.acc=[null,null]; this.buf=new Float64Array(BS); this.isConst=true; this.automationRate='a-rate'; this._reset(); }
  get value(){ return this.ev.length?clamp(evalAt(this.ev,this.def,this.ctx._clk()),this.min,this.max):this.def; }
  set value(x){ if(EMU.strict&&!Number.isFinite(num(x))) refuse('TypeError',"Failed to set the 'value' property on 'AudioParam': The provided float value is non-finite.");
    x=+x; if(!Number.isFinite(x)) return; const t=this.ctx._eff(); if(!this.ev.length&&t<=0){ this.def=x; return; } this._ins({k:'s',v:x,t}); }
  _ins(e){ if(!Number.isFinite(e.v)||!Number.isFinite(e.t)) return this; if(e.t<0) e.t=0; const ev=this.ev; let i=ev.length; while(i>0&&ev[i-1].t>e.t) i--;
    if(i>0&&ev[i-1].t===e.t&&ev[i-1].k===e.k){ ev[i-1]=e; return this; } ev.splice(i,0,e); return this; }
  /* each method checks its arguments as Chrome does before it schedules anything (v1.496: see WHAT CHROME REFUSES) */
  setValueAtTime(v,t){ if(EMU.strict){ const m='setValueAtTime'; arity(arguments,2,m,AP); fin(v,m,AP); tm(t,m,AP,'start time'); } return this._ins({k:'s',v:+v,t:+t}); }
  linearRampToValueAtTime(v,t){ if(EMU.strict){ const m='linearRampToValueAtTime'; arity(arguments,2,m,AP); fin(v,m,AP); tm(t,m,AP,'end time'); } return this._ins({k:'l',v:+v,t:+t}); }
  exponentialRampToValueAtTime(v,t){ if(EMU.strict){ const m='exponentialRampToValueAtTime'; arity(arguments,2,m,AP); const x=fin(v,m,AP); tm(t,m,AP,'end time');
      if(Math.fround(x)===0) refuse('RangeError',"Failed to execute '"+m+"' on '"+AP+"': The float target value provided ("+x+") should not be in the range (-1.40130e-45, 1.40130e-45)."); }
    return this._ins({k:'e',v:+v,t:+t}); }
  setTargetAtTime(v,t,tc){ if(EMU.strict){ const m='setTargetAtTime'; arity(arguments,3,m,AP); fin(v,m,AP); tm(t,m,AP,'start time'); tm(tc,m,AP,'time constant'); }
    tc=+tc; if(!(tc>0)) return this._ins({k:'s',v:+v,t:+t}); return this._ins({k:'g',v:+v,t:+t,tc}); }
  setValueCurveAtTime(arr,t,dur){ if(EMU.strict){ const m='setValueCurveAtTime'; arity(arguments,3,m,AP);
      if(!arr||typeof arr!=='object'||typeof arr.length!=='number') refuse('TypeError',"Failed to execute '"+m+"' on '"+AP+"': The provided value cannot be converted to a sequence.");
      for(let i=0;i<arr.length;i++) fin(arr[i],m,AP);
      if(arr.length<2) refuse('InvalidStateError',"Failed to execute '"+m+"' on '"+AP+"': The curve length provided ("+arr.length+") is less than the minimum bound (2).");
      tm(t,m,AP,'start time'); const d=fin(dur,m,AP,true); if(!(d>0)) refuse('RangeError',"Failed to execute '"+m+"' on '"+AP+"': The duration provided ("+d+") is less than or equal to the minimum bound (0)."); }
    const n=arr.length; if(!n) return this; this._ins({k:'s',v:+arr[0],t:+t}); for(let k=1;k<n;k++) this._ins({k:'l',v:+arr[k],t:+t+dur*k/(n-1)}); return this; }
  cancelScheduledValues(t){ if(EMU.strict){ arity(arguments,1,'cancelScheduledValues',AP); tm(t,'cancelScheduledValues',AP,'cancel time'); } t=+t; this.ev=this.ev.filter(e=>e.t<t); return this; }
  cancelAndHoldAtTime(t){ if(EMU.strict){ arity(arguments,1,'cancelAndHoldAtTime',AP); tm(t,'cancelAndHoldAtTime',AP,'cancel time'); }
    t=+t; const v=evalAt(this.ev,this.def,t); const keep=[]; let conv=null;
    for(const e of this.ev){ if(e.t<=t) keep.push(e); else if(!conv&&(e.k==='l'||e.k==='e')) conv={k:e.k,v,t}; }
    this.ev=keep; if(conv) this.ev.push(conv); else this._ins({k:'s',v,t}); return this; }
  _reset(){ this._i=0; this._v=this.def; this._tp=0; this._vp=this.def; this._tg=null; }
  _adv(time){ const ev=this.ev; while(this._i<ev.length&&ev[this._i].t<=time){ const e=ev[this._i++];
      if(e.k==='g'){ const tg=this._tg; const v0=tg?tg.v+(tg.v0-tg.v)*Math.exp(-(e.t-tg.t)/tg.tc):this._v; this._tg={v:e.v,v0,t:e.t,tc:e.tc}; this._tp=e.t; this._vp=v0; }
      else { this._v=e.v; this._tp=e.t; this._vp=e.v; this._tg=null; } } }
  _val(time){ const n=this.ev[this._i];
    if(n&&(n.k==='l'||n.k==='e')){ const v0=this._vp, tp=this._tp; if(time<=tp) return v0; const f=(time-tp)/Math.max(1e-9,n.t-tp);
      if(n.k==='l') return v0+(n.v-v0)*f; return v0*n.v>0?v0*Math.pow(n.v/v0,f):v0; }
    const tg=this._tg; if(tg) return tg.v+(tg.v0-tg.v)*Math.exp(-(time-tg.t)/tg.tc);
    return this._v; }
  _accFor(bb){ const k=bb&1; let a=this.acc[k]; if(a&&a.b===bb) return a; if(a) accPut(a); a=this.acc[k]=accGet(bb); return a; }
  block(b){ // a-rate values for block b
    const sr=this.ctx.sampleRate, t0=b*BS/sr, t1=(b+1)*BS/sr, out=this.buf; let a,c;
    /* SAMPLE-ACCURATE WHERE AN EVENT FALLS INSIDE THE BLOCK (v1.456). The block used to be the straight line between
       its two ends, so a step written in the middle of it -- an envelope's setValueAtTime(0,t) on a gain whose
       default is 1 -- was smeared across the whole block: the samples after t still carried most of the old value,
       and a note that started there went through at up to the full gain. On a stab that is a click of +8 dBFS
       whose size depended on where in its 2.9 ms block the stab happened to fall; the chord lane's guard was
       answering those clicks (v1.453 counted them as 14 bars of limiting). A browser evaluates a-rate automation per
       sample, so inside such a block this does too. */
    if(this.ev.length){ this._adv(t0); const nx=this.ev[this._i];
      if(nx&&nx.t<t1){ const A0=this.acc[b&1], mod0=A0&&A0.b===b;
        for(let i=0;i<BS;i++){ const ts=t0+i/sr; this._adv(ts); let v=this._val(ts); if(mod0) v+=(A0.ch===2?.5*(A0.L[i]+A0.R[i]):A0.L[i]); out[i]=clamp(v,this.min,this.max); }
        if(mod0){ accPut(A0); this.acc[b&1]=null; }
        this.isConst=false; return out; }
      a=this._val(t0); this._adv(t1); c=this._val(t1); } else a=c=this.def;
    const A=this.acc[b&1], mod=A&&A.b===b;
    if(a===c&&!mod){ const v=clamp(a,this.min,this.max); if(!(this.isConst&&out[0]===v)) out.fill(v); this.isConst=true; return out; }
    this.isConst=false; const d=(c-a)/BS;
    if(mod){ const L=A.L,R=A.R; if(A.ch===2) for(let i=0;i<BS;i++) out[i]=clamp(a+d*i+.5*(L[i]+R[i]),this.min,this.max); else for(let i=0;i<BS;i++) out[i]=clamp(a+d*i+L[i],this.min,this.max); accPut(A); this.acc[b&1]=null; }
    else for(let i=0;i<BS;i++) out[i]=clamp(a+d*i,this.min,this.max);
    return out; }
  k(b){ return this.block(b)[0]; }
}
/* ---------- nodes ---------- */
const OUT=[[new Float64Array(BS),new Float64Array(BS)],[new Float64Array(BS),new Float64Array(BS)],[new Float64Array(BS),new Float64Array(BS)],[new Float64Array(BS),new Float64Array(BS)]];
class Node_{
  constructor(ctx,nIn,nOut){ this.ctx=ctx; this.id=++NID; this.numberOfInputs=nIn; this.numberOfOutputs=nOut; this.outs=[]; this.channelCount=2; this.channelCountMode='max';
    this.channelInterpretation='speakers'; this._acc=[]; this.live=false; this.order=-1; this.state=0; ctx._nodes.push(this); }
  _P(def,min,max){ return new Param(this.ctx,this,def,min,max); }
  get context(){ return this.ctx; }   // every node knows its context, as a browser's does (v1.496)
  get channelCountMode(){ return this._ccm; } set channelCountMode(v){ if(enumOk(v,'ChannelCountMode')) this._ccm=EMU.strict?String(v):v; }
  get channelInterpretation(){ return this._ci; } set channelInterpretation(v){ if(enumOk(v,'ChannelInterpretation')) this._ci=EMU.strict?String(v):v; }
  get channelCount(){ return this._ccn; }
  set channelCount(v){ if(EMU.strict){ const n=ulong(v); if(n<1||n>32) refuse('NotSupportedError',"Failed to set the 'channelCount' property on 'AudioNode': The channel count provided ("+n+") is outside the range [1, 32]."); this._ccn=n; } else this._ccn=v; }
  connect(d,o,i){
    if(EMU.strict){ const isN=d instanceof Node_, isPa=d instanceof Param, m="Failed to execute 'connect' on 'AudioNode': ";
      if(!isN&&!isPa) refuse('TypeError',m+(arguments.length?"parameter 1 is not of type 'AudioNode' or 'AudioParam'.":"1 argument required, but only 0 present."));
      if(d.ctx!==this.ctx) refuse('InvalidAccessError',m+"cannot connect to an "+(isN?'AudioNode':'AudioParam')+" belonging to a different audio context.");
      const oo=o===undefined?0:ulong(o); if(oo>=this.numberOfOutputs) refuse('IndexSizeError',m+"output index ("+oo+") exceeds number of outputs ("+this.numberOfOutputs+").");
      const ii=i===undefined?0:ulong(i); if(isN&&ii>=d.numberOfInputs) refuse('IndexSizeError',m+"input index ("+ii+") exceeds number of inputs ("+d.numberOfInputs+").");
      /* multiple connections with the same termini are ignored (the spec): here a second one summed the signal twice */
      if(this.outs.some(e=>e.t1===Infinity&&e.dst===d&&e.o===oo&&e.i===(isN?ii:0))){ refuse('Ignored',"a connection with the same termini as one already made",true); return isPa?undefined:d; } }
    if(!d) return d; o=o|0; i=i|0; const isP=d instanceof Param; const e={src:this,o,i,t0:this.ctx._eff(),t1:Infinity,dst:d,isP};
    this.outs.push(e); return isP?undefined:d; }
  disconnect(a,b,c){ const t=this.ctx._eff();
    if(EMU.strict&&arguments.length&&a!==undefined){ const m="Failed to execute 'disconnect' on 'AudioNode': ";
      if(typeof a==='number'){ if(ulong(a)>=this.numberOfOutputs) refuse('IndexSizeError',m+"The output index provided ("+a+") is outside the range [0, "+(this.numberOfOutputs-1)+"]."); }
      else { if(!(a instanceof Node_||a instanceof Param)) refuse('TypeError',m+"parameter 1 is not of type 'AudioNode' or 'AudioParam'.");
        if(b!==undefined&&ulong(b)>=this.numberOfOutputs) refuse('IndexSizeError',m+"The output index provided ("+b+") is outside the range [0, "+(this.numberOfOutputs-1)+"].");
        if(c!==undefined&&a instanceof Node_&&ulong(c)>=a.numberOfInputs) refuse('IndexSizeError',m+"The input index provided ("+c+") is outside the range [0, "+(a.numberOfInputs-1)+"].");
        if(!this.outs.some(e=>e.t1===Infinity&&e.dst===a&&(b===undefined||e.o===ulong(b))&&(c===undefined||e.i===ulong(c)))) refuse('InvalidAccessError',m+"the given destination is not connected."); } }
    for(const e of this.outs){ if(e.t1!==Infinity) continue; let m=true;
      if(a===undefined) m=true; else if(typeof a==='number') m=(e.o===a); else m=(e.dst===a&&(b===undefined||e.o===b)&&(c===undefined||e.i===c));
      if(m) e.t1=Math.max(t,e.t0); } }
  addEventListener(){} removeEventListener(){} dispatchEvent(){ return true; }
  _in(b,i){ i=i|0; const k=i*2+(b&1), a=this._acc[k]; if(!a) return null; if(a.b!==b){ accPut(a); this._acc[k]=null; return null; }
    this._acc[k]=null; if(this.channelCountMode==='explicit'&&this.channelCount===1&&a.ch===2){ for(let j=0;j<BS;j++) a.L[j]=.5*(a.L[j]+a.R[j]); a.ch=1; } return a; }
  _accFor(i,bb){ const k=i*2+(bb&1); let a=this._acc[k]; if(a&&a.b===bb) return a; if(a) accPut(a); a=this._acc[k]=accGet(bb); return a; }
}
function isSilent(L,R,ch){ for(let i=0;i<BS;i++){ if(L[i]>SILENT||L[i]<-SILENT) return false; } if(ch===2) for(let i=0;i<BS;i++){ if(R[i]>SILENT||R[i]<-SILENT) return false; } return true; }
class Gain extends Node_{ constructor(c){ super(c,1,1); this.gain=this._P(1); }
  process(b){ const I=this._in(b,0); if(!I) return 0; const g=this.gain.block(b), o=OUT[0], ch=I.ch;
    if(this.gain.isConst){ const k=g[0]; if(k===0){ accPut(I); return 1; } for(let i=0;i<BS;i++) o[0][i]=I.L[i]*k; if(ch===2) for(let i=0;i<BS;i++) o[1][i]=I.R[i]*k; }
    else { for(let i=0;i<BS;i++) o[0][i]=I.L[i]*g[i]; if(ch===2) for(let i=0;i<BS;i++) o[1][i]=I.R[i]*g[i]; }
    accPut(I); this._emit(b,0,o[0],ch===2?o[1]:o[0],ch); return 1; } }
class Dest extends Node_{ constructor(c){ super(c,1,0); this.maxChannelCount=2; }
  process(b){ const I=this._in(b,0); if(!I) return 0; const R=this.ctx._res, off=b*BS, n=Math.min(BS,R.length-off); if(n>0){ const L=R._d[0], Rr=R._d[1];
      for(let i=0;i<n;i++){ L[off+i]=I.L[i]; Rr[off+i]=I.ch===2?I.R[i]:I.L[i]; } }
    if(this._probe) this._probe(b,I.L,I.ch===2?I.R:I.L,I.ch); accPut(I); return 1; } }
class Sink extends Node_{ constructor(c,nIn,nOut){ super(c,nIn==null?1:nIn,nOut||0); }   // a media element source has no input (v1.496: nIn||1 gave it one)
  process(b){ for(let i=0;i<this.numberOfInputs;i++){ const I=this._in(b,i); if(I) accPut(I); } return 0; } }
class Analyser extends Node_{ constructor(c){ super(c,1,1); this.fftSize=2048; this.frequencyBinCount=1024; this.smoothingTimeConstant=.8; this.minDecibels=-100; this.maxDecibels=-30; }
  getFloatTimeDomainData(a){ a.fill(0); } getByteTimeDomainData(a){ a.fill(128); } getFloatFrequencyData(a){ a.fill(-100); } getByteFrequencyData(a){ a.fill(0); }
  process(b){ const I=this._in(b,0); if(!I) return 0; const o=OUT[0]; o[0].set(I.L); if(I.ch===2) o[1].set(I.R); const ch=I.ch; accPut(I); this._emit(b,0,o[0],ch===2?o[1]:o[0],ch); return 1; } }
/* a source starts once, at a time that is not negative, and stops only after it has started (v1.496, as the harness) */
function srcStart(s,N,args,buffer){ if(!EMU.strict) return; const [when,off,dur]=args;
  if(when!==undefined) tm(when,'start',N,'start time');
  if(buffer){ if(off!==undefined) tm(off,'start',N,'offset'); if(dur!==undefined) tm(dur,'start',N,'duration'); }
  if(s._started) refuse('InvalidStateError',"Failed to execute 'start' on '"+N+"': cannot call start more than once.");
  s._started=true; }
function srcStop(s,N,when){ if(!EMU.strict) return; if(when!==undefined) tm(when,'stop',N,'stop time');
  if(!s._started) refuse('InvalidStateError',"Failed to execute 'stop' on '"+N+"': cannot call stop without calling start first."); }
class Osc extends Node_{ constructor(c){ super(c,0,1); this._type='sine'; this.frequency=this._P(440,-c.sampleRate/2,c.sampleRate/2); this.detune=this._P(0); this.st=Infinity; this.sp=Infinity; this.ph=0; this.wave=null; this.onended=null; this.src=true; }
  get type(){ return this._type; }
  set type(v){ if(EMU.strict){ if(String(v)==='custom') refuse('InvalidStateError',"Failed to set the 'type' property on 'OscillatorNode': 'type' cannot be set directly to 'custom'.  Use setPeriodicWave() to create a custom Oscillator type."); if(!enumOk(v,'OscillatorType')) return; this._type=String(v); } else this._type=v; }
  start(t){ srcStart(this,'OscillatorNode',arguments); this.st=Math.max(0,+t||0); this.ctx._srcs.push(this); } stop(t){ srcStop(this,'OscillatorNode',t); this.sp=(t===undefined?0:+t); }
  setPeriodicWave(w){ if(EMU.strict&&!(w instanceof PeriodicWave_)) refuse('TypeError',"Failed to execute 'setPeriodicWave' on 'OscillatorNode': parameter 1 is not of type 'PeriodicWave'."); this._type='custom'; this.wave=w; }
  process(b){ const sr=this.ctx.sampleRate, t0=b*BS/sr; if(t0>=this.sp) return -1; const f=this.frequency.block(b), d=this.detune.block(b), L=OUT[0][0];
    const dc=this.detune.isConst, k0=Math.pow(2,d[0]/1200); let p=this.ph; const type=this.type, T=this.wave&&this.wave.table, n=T?T.length:0;
    for(let i=0;i<BS;i++){ const t=t0+i/sr; if(t<this.st||t>=this.sp){ L[i]=0; continue; }
      const fr=f[i]*(dc?k0:Math.pow(2,d[i]/1200)), dt=fr/sr; let y;
      switch(type){ case 'sine': y=Math.sin(2*Math.PI*p); break;
        case 'sawtooth': { let q=p+.5; q-=Math.floor(q); y=2*q-1; y-=blep(q,dt); y*=.848; break; }
        case 'square': { y=p<.5?1:-1; y+=blep(p,dt); let q=p+.5; q-=Math.floor(q); y-=blep(q,dt); y*=.848; break; }
        case 'triangle': y=p<.25?4*p:(p<.75?2-4*p:4*p-4); break;
        default: { if(!T){ y=0; break; } const x=p*n, k=Math.floor(x), fr2=x-k; y=T[k%n]*(1-fr2)+T[(k+1)%n]*fr2; } }
      L[i]=y; p+=dt; p-=Math.floor(p); }
    this.ph=p; this._emit(b,0,L,L,1); return 1; } }
/* a ConstantSourceNode (v1.456): its offset, a-rate, from start to stop -- the engine's parameter layers are these */
class ConstSrc extends Node_{ constructor(c){ super(c,0,1); this.offset=this._P(1); this.st=Infinity; this.sp=Infinity; this.onended=null; }
  start(t){ srcStart(this,'ConstantSourceNode',arguments); this.st=Math.max(0,+t||0); this.ctx._srcs.push(this); } stop(t){ srcStop(this,'ConstantSourceNode',t); this.sp=(t===undefined?0:+t); }
  process(b){ const sr=this.ctx.sampleRate, t0=b*BS/sr; if(t0>=this.sp) return -1; const v=this.offset.block(b), L=OUT[0][0];
    for(let i=0;i<BS;i++){ const t=t0+i/sr; L[i]=(t<this.st||t>=this.sp)?0:v[i]; }
    this._emit(b,0,L,L,1); return 1; } }
function blep(t,dt){ dt=Math.abs(dt); if(dt<=0) return 0; if(t<dt){ t/=dt; return t+t-t*t-1; } if(t>1-dt){ t=(t-1)/dt; return t*t+t+t+1; } return 0; }
class Src extends Node_{ constructor(c){ super(c,0,1); this._buf=null; this.loop=false; this.loopStart=0; this.loopEnd=0; this.playbackRate=this._P(1); this.detune=this._P(0);
    this.st=Infinity; this.sp=Infinity; this.pos=0; this.dur=Infinity; this.played=0; this.onended=null; this.src=true; this.done=false; }
  /* an AudioBuffer or null; once it has had a buffer it takes no other (Chrome: InvalidStateError) */
  get buffer(){ return this._buf; }
  set buffer(v){ if(EMU.strict&&v!=null){ const m="Failed to set the 'buffer' property on 'AudioBufferSourceNode': ";
      if(!(v instanceof AudioBuffer_)) refuse('TypeError',m+"The provided value is not of type 'AudioBuffer'.");
      if(this._bufSet) refuse('InvalidStateError',m+"Cannot set buffer to non-null after it has been already been set to a non-null buffer");
      this._bufSet=true; }
    this._buf=v; }
  start(t,off,dur){ srcStart(this,'AudioBufferSourceNode',arguments,true); this.st=Math.max(0,+t||0); this.off=+off||0; if(dur!==undefined) this.dur=+dur; this.pos=null; this.used=0; this.ctx._srcs.push(this); }   // dur: seconds of BUFFER, as the spec has it (v1.464)
  stop(t){ srcStop(this,'AudioBufferSourceNode',t); this.sp=(t===undefined?0:+t); }
  process(b){ const sr=this.ctx.sampleRate, t0=b*BS/sr, B=this._buf; if(!B||this.done||t0>=this.sp) return -1;
    const nc=B.numberOfChannels, D0=B._d[0], D1=nc>1?B._d[1]:D0, len=B.length, o=OUT[0], L=o[0], R=o[1];
    if(this.pos===null) this.pos=this.off*B.sampleRate;
    const rate=this.playbackRate.k(b)*Math.pow(2,this.detune.k(b)/1200)*(B.sampleRate/sr);
    let ls=0, le=len; if(this.loop&&(this.loopStart>0||this.loopEnd>0)){ ls=Math.max(0,this.loopStart*B.sampleRate); le=this.loopEnd>0?Math.min(len,this.loopEnd*B.sampleRate):len; if(le<=ls){ ls=0; le=len; } }
    let any=false;
    for(let i=0;i<BS;i++){ const t=t0+i/sr; if(t<this.st||t>=this.sp||this.done){ L[i]=0; R[i]=0; continue; }
      let p=this.pos; if(this.used>=this.dur*B.sampleRate){ this.done=true; L[i]=0; R[i]=0; continue; }   /* the duration is measured in buffer time (v1.464: it counted output samples, so a slice played at rate 2 lasted twice as long as a browser plays it) */
      if(this.loop){ if(p>=le) p=ls+((p-ls)%(le-ls)); } else if(p>=len){ this.done=true; L[i]=0; R[i]=0; continue; }
      const k=Math.floor(p), f=p-k, k2=(k+1<len)?k+1:(this.loop?ls|0:k);
      L[i]=D0[k]*(1-f)+D0[k2]*f; R[i]=D1[k]*(1-f)+D1[k2]*f; this.pos=p+rate; this.played++; this.used+=rate; any=true; }
    if(!any&&(this.done||t0>this.st)) return this.done?-1:0;
    this._emit(b,0,L,nc>1?R:L,nc>1?2:1); return 1; } }
class Biquad extends Node_{ constructor(c){ super(c,1,1); this._type='lowpass'; this.frequency=this._P(350,0,c.sampleRate/2); this.Q=this._P(1); this.gain=this._P(0); this.detune=this._P(0); this.z=[0,0,0,0,0,0,0,0]; this._key=''; this.co=[1,0,0,0,0]; }
  get type(){ return this._type; } set type(v){ if(enumOk(v,'BiquadFilterType')) this._type=EMU.strict?String(v):v; }   // a type it does not have is ignored (v1.496)
  getFrequencyResponse(){ }
  _coef(b){ const sr=this.ctx.sampleRate; let f0=this.frequency.k(b)*Math.pow(2,this.detune.k(b)/1200); const Q=this.Q.k(b), G=this.gain.k(b), ty=this.type;
    const key=ty+'|'+f0+'|'+Q+'|'+G; if(key===this._key) return this.co; this._key=key;
    /* AT OR ABOVE HALF THE SAMPLE RATE A BROWSER'S FILTER IS A PASS-THROUGH (a lowpass) OR SILENCE (a highpass), not a double pole on
       z=-1 (v1.501; review-v1.499.md, 1.4 and 7.3): Blink and WebKit set the normalised cutoff to 1 and write b0=1 / all zero.
       This clamped to sr/2-1, where the lowpass rang up to +55 dBFS for the milliseconds a ramp stayed above Nyquist. */
    if(f0>=sr/2&&(ty==='lowpass'||ty==='highpass')){ this.co=ty==='lowpass'?[1,0,0,0,0]:[0,0,0,0,0]; return this.co; }
    f0=clamp(f0,1,sr/2-1); const w=2*Math.PI*f0/sr, cw=Math.cos(w), sw=Math.sin(w); let b0,b1,b2,a0,a1,a2;
    if(ty==='lowpass'||ty==='highpass'){ const al=sw/(2*Math.pow(10,Q/20)); if(ty==='lowpass'){ b0=(1-cw)/2; b1=1-cw; b2=(1-cw)/2; } else { b0=(1+cw)/2; b1=-(1+cw); b2=(1+cw)/2; } a0=1+al; a1=-2*cw; a2=1-al; }
    else if(ty==='bandpass'){ const al=sw/(2*Math.max(1e-4,Q)); b0=al; b1=0; b2=-al; a0=1+al; a1=-2*cw; a2=1-al; }
    else if(ty==='notch'){ const al=sw/(2*Math.max(1e-4,Q)); b0=1; b1=-2*cw; b2=1; a0=1+al; a1=-2*cw; a2=1-al; }
    else if(ty==='allpass'){ const al=sw/(2*Math.max(1e-4,Q)); b0=1-al; b1=-2*cw; b2=1+al; a0=1+al; a1=-2*cw; a2=1-al; }
    else if(ty==='peaking'){ const A=Math.pow(10,G/40), al=sw/(2*Math.max(1e-4,Q)); b0=1+al*A; b1=-2*cw; b2=1-al*A; a0=1+al/A; a1=-2*cw; a2=1-al/A; }
    else if(ty==='lowshelf'||ty==='highshelf'){ const A=Math.pow(10,G/40), al=sw/2*Math.SQRT2, s=2*Math.sqrt(A)*al;
      if(ty==='lowshelf'){ b0=A*((A+1)-(A-1)*cw+s); b1=2*A*((A-1)-(A+1)*cw); b2=A*((A+1)-(A-1)*cw-s); a0=(A+1)+(A-1)*cw+s; a1=-2*((A-1)+(A+1)*cw); a2=(A+1)+(A-1)*cw-s; }
      else { b0=A*((A+1)+(A-1)*cw+s); b1=-2*A*((A-1)+(A+1)*cw); b2=A*((A+1)+(A-1)*cw-s); a0=(A+1)-(A-1)*cw+s; a1=2*((A-1)-(A+1)*cw); a2=(A+1)-(A-1)*cw-s; } }
    else { b0=1; b1=0; b2=0; a0=1; a1=0; a2=0; }
    this.co=[b0/a0,b1/a0,b2/a0,a1/a0,a2/a0]; return this.co; }
  process(b){ const I=this._in(b,0), z=this.z;
    if(!I){ if(Math.abs(z[2])+Math.abs(z[3])+Math.abs(z[6])+Math.abs(z[7])<1e-9){ z.fill(0); return 0; } }
    const [b0,b1,b2,a1,a2]=this._coef(b), o=OUT[0], ch=I?I.ch:(this._lch||1); this._lch=ch;
    for(let c=0;c<ch;c++){ const x=I?(c?I.R:I.L):null, y=o[c], q=c*4; let x1=z[q],x2=z[q+1],y1=z[q+2],y2=z[q+3];
      for(let i=0;i<BS;i++){ const xi=x?x[i]:0, yi=b0*xi+b1*x1+b2*x2-a1*y1-a2*y2; x2=x1; x1=xi; y2=y1; y1=yi; y[i]=yi; }
      z[q]=x1; z[q+1]=x2; z[q+2]=Math.abs(y1)<1e-30?0:y1; z[q+3]=Math.abs(y2)<1e-30?0:y2; }
    if(I) accPut(I); this._emit(b,0,o[0],ch===2?o[1]:o[0],ch); return 1; } }
class Shaper extends Node_{ constructor(c){ super(c,1,1); this._curve=null; this._cv=null; this._os='none'; }
  /* a Float32Array of two points or more, or null; and copied when it is set, as Chrome copies it, so changing the array
     afterwards changes nothing (v1.496) */
  get curve(){ return this._curve; }
  set curve(v){ if(EMU.strict&&v!=null){ const m="Failed to set the 'curve' property on 'WaveShaperNode': ";
      if(!(v instanceof Float32Array)) refuse('TypeError',m+"The provided value is not of type '(Float32Array or null)'.");
      if(v.length<2) refuse('InvalidAccessError',m+"The curve length provided ("+v.length+") is less than the minimum bound (2)."); }
    this._curve=v; this._cv=(EMU.strict&&v!=null)?Float32Array.from(v):v; }
  get oversample(){ return this._os; } set oversample(v){ if(enumOk(v,'OverSampleType')) this._os=EMU.strict?String(v):v; }
  process(b){ const I=this._in(b,0); if(!I) return 0; const o=OUT[0], C=this._cv, n=C?C.length:0, ch=I.ch;
    if(this._probe) this._probe(b,I.L,ch===2?I.R:I.L,ch);
    if(this._linear&&C){ if(this._lc!==C){ this._lc=C; const cv=u=>{ const v=(u+1)*.5*(n-1), k=Math.floor(v), f=v-k; return C[k]*(1-f)+C[Math.min(n-1,k+1)]*f; }; const d=2/(n-1); this._c0=cv(0); this._s0=(cv(d)-cv(-d))/(2*d); }
      for(let c=0;c<ch;c++){ const x=c?I.R:I.L, y=o[c]; for(let i=0;i<BS;i++) y[i]=this._c0+this._s0*x[i]; }
      accPut(I); this._emit(b,0,o[0],ch===2?o[1]:o[0],ch); return 1; }
    for(let c=0;c<ch;c++){ const x=c?I.R:I.L, y=o[c];
      for(let i=0;i<BS;i++){ if(!C){ y[i]=x[i]; continue; } const v=(x[i]+1)*.5*(n-1); if(v<=0){ y[i]=C[0]; continue; } if(v>=n-1){ y[i]=C[n-1]; continue; } const k=Math.floor(v), f=v-k; y[i]=C[k]*(1-f)+C[k+1]*f; } }
    accPut(I); this._emit(b,0,o[0],ch===2?o[1]:o[0],ch); return 1; } }
class Panner extends Node_{ constructor(c){ super(c,1,1); this.pan=this._P(0,-1,1); this.channelCountMode='clamped-max'; }
  process(b){ const I=this._in(b,0); if(!I) return 0; const P=this.pan.block(b), L=I.L, R=I.R, o=OUT[0], ch=I.ch;
    for(let i=0;i<BS;i++){ const p=P[i];
      if(ch===1){ const x=(p+1)/2*Math.PI/2; o[0][i]=L[i]*Math.cos(x); o[1][i]=L[i]*Math.sin(x); }
      else if(p<=0){ const x=(p+1)*Math.PI/2; o[0][i]=L[i]+R[i]*Math.cos(x); o[1][i]=R[i]*Math.sin(x); }
      else { const x=p*Math.PI/2; o[0][i]=L[i]*Math.cos(x); o[1][i]=R[i]+L[i]*Math.sin(x); } }
    accPut(I); this._emit(b,0,o[0],o[1],2); return 1; } }
class Delay extends Node_{ constructor(c,max){ super(c,1,1); max=+max||1; this.delayTime=this._P(0,0,max); const n=Math.ceil(max*c.sampleRate)+BS+4; this.buf=[new Float32Array(n),new Float32Array(n)]; this.w=0; this.zeros=n; this.ch2=false; }
  process(b){ const I=this._in(b,0), n=this.buf[0].length; if(!I){ if(this.zeros>=n) return 0; this.zeros+=BS; } else { this.zeros=0; if(I.ch===2) this.ch2=true; }
    const D=this.delayTime.block(b), sr=this.ctx.sampleRate, o=OUT[0], B0=this.buf[0], B1=this.buf[1], ch=this.ch2?2:1;
    for(let i=0;i<BS;i++){ const xl=I?I.L[i]:0; B0[this.w]=xl; B1[this.w]=I?(I.ch===2?I.R[i]:xl):0;
      const d=Math.max(0,Math.min(n-3,D[i]*sr)), rp=this.w-d; let k=Math.floor(rp); const f=rp-k; k=((k%n)+n)%n; const k2=(k+1)%n;
      o[0][i]=B0[k]*(1-f)+B0[k2]*f; o[1][i]=B1[k]*(1-f)+B1[k2]*f; this.w=(this.w+1)%n; }
    if(I) accPut(I); this._emit(b,0,o[0],ch===2?o[1]:o[0],ch); return 1; } }
/* ---------- FFT convolution (uniform partitions, latency P) ---------- */
function fftIP(re,im,inv){ const n=re.length; for(let i=1,j=0;i<n;i++){ let bit=n>>1; for(;j&bit;bit>>=1) j^=bit; j^=bit; if(i<j){ let t=re[i]; re[i]=re[j]; re[j]=t; t=im[i]; im[i]=im[j]; im[j]=t; } }
  for(let len=2;len<=n;len<<=1){ const ang=(inv?2:-2)*Math.PI/len, wr=Math.cos(ang), wi=Math.sin(ang), h=len>>1;
    for(let i=0;i<n;i+=len){ let cr=1,ci=0; for(let k=0;k<h;k++){ const a=i+k, c=a+h, tr=re[c]*cr-im[c]*ci, ti=re[c]*ci+im[c]*cr; re[c]=re[a]-tr; im[c]=im[a]-ti; re[a]+=tr; im[a]+=ti; const nr=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=nr; } } }
  if(inv){ for(let i=0;i<n;i++){ re[i]/=n; im[i]/=n; } } }
class Convolver extends Node_{ constructor(c){ super(c,1,1); this._buffer=null; this.normalize=true; this.K=null; this.quiet=1e9; }
  get buffer(){ return this._buffer; }
  set buffer(x){ if(EMU.strict&&x!=null){ const m="Failed to set the 'buffer' property on 'ConvolverNode': ";   // an AudioBuffer of 1, 2 or 4 channels at the context's rate (v1.496)
      if(!(x instanceof AudioBuffer_)) refuse('TypeError',m+"The provided value is not of type 'AudioBuffer'.");
      if([1,2,4].indexOf(x.numberOfChannels)<0) refuse('NotSupportedError',m+"The buffer must have 1, 2, or 4 channels, not "+x.numberOfChannels);
      if(x.sampleRate!==this.ctx.sampleRate) refuse('NotSupportedError',m+"The buffer sample rate "+x.sampleRate+" does not match the context rate "+this.ctx.sampleRate); }
    this._buffer=x; this.K=null; }
  _prep(){ const B=this._buffer, P=EMU.P, N=2*P, nc=B.numberOfChannels, len=B.length; let scale=1;
    if(this.normalize){ let pw=0; for(let c=0;c<nc;c++){ const d=B._d[c]; for(let i=0;i<len;i++) pw+=d[i]*d[i]; } pw=Math.sqrt(pw/(nc*len)); if(!(pw>=.000125)) pw=.000125; scale=.00125/pw*(44100/B.sampleRate); if(nc===4) scale*=.5; }
    const parts=Math.ceil(len/P), H=[];
    for(let c=0;c<Math.min(2,nc);c++){ const d=B._d[c], hs=[]; for(let p=0;p<parts;p++){ const re=new Float64Array(N), im=new Float64Array(N); for(let i=0;i<P&&p*P+i<len;i++) re[i]=d[p*P+i]*scale; fftIP(re,im,false); hs.push([re,im]); } H.push(hs); }
    if(H.length===1) H.push(H[0]);
    this.K={P,N,parts,H,len, inL:new Float64Array(P), inR:new Float64Array(P), fdl:[[],[]], ov:[new Float64Array(P),new Float64Array(P)], outL:new Float64Array(P), outR:new Float64Array(P), pos:0, stereoIn:false}; }
  process(b){ const I=this._in(b,0); if(!this._buffer){ if(I) accPut(I); return 0; } if(!this.K) this._prep(); const K=this.K;
    if(!I){ this.quiet+=BS; if(this.quiet>K.len+2*K.P+BS) return 0; } else { this.quiet=0; if(I.ch===2) K.stereoIn=true; }
    const o=OUT[0];
    for(let i=0;i<BS;i++){ K.inL[K.pos+i]=I?I.L[i]:0; K.inR[K.pos+i]=I?(I.ch===2?I.R[i]:I.L[i]):0; o[0][i]=K.outL[K.pos+i]; o[1][i]=K.outR[K.pos+i]; }
    K.pos+=BS; if(I) accPut(I);
    if(K.pos>=K.P){ K.pos=0; this._chunk(); }
    this._emit(b,0,o[0],o[1],2); return 1; }
  _chunk(){ const K=this.K, P=K.P, N=K.N;
    for(let c=0;c<2;c++){ const src=c?K.inR:K.inL; const X=[new Float64Array(N),new Float64Array(N)]; X[0].set(src); fftIP(X[0],X[1],false);
      const F=K.fdl[c]; F.unshift(X); if(F.length>K.parts) F.pop();
      const Yr=new Float64Array(N), Yi=new Float64Array(N), H=K.H[c];
      for(let p=0;p<F.length;p++){ const xr=F[p][0], xi=F[p][1], hr=H[p][0], hi=H[p][1]; for(let k=0;k<N;k++){ Yr[k]+=xr[k]*hr[k]-xi[k]*hi[k]; Yi[k]+=xr[k]*hi[k]+xi[k]*hr[k]; } }
      fftIP(Yr,Yi,true); const out=c?K.outR:K.outL, ov=K.ov[c];
      for(let i=0;i<P;i++){ out[i]=Yr[i]+ov[i]; ov[i]=Yr[P+i]; } } } }
/* ---------- Chromium DynamicsCompressorKernel ---------- */
const lin2db=x=>20*Math.log10(x), db2lin=x=>Math.pow(10,x/20);
class Comp extends Node_{ constructor(c){ super(c,1,1); this.threshold=this._P(-24,-100,0); this.knee=this._P(30,0,40); this.ratio=this._P(12,1,20); this.attack=this._P(.003,0,1); this.release=this._P(.25,0,1);
    this.pre=[new Float64Array(1024),new Float64Array(1024)]; this.wi=Math.round(.006*c.sampleRate); this.ri=0; this.det=1; this.cg=1; this.maxAtt=-1; this.meter=0; this._key=''; this.everLive=false; this.quiet=0; this.minMeter=0; }
  get reduction(){ return this.meter; }
  _curve(th,kn,ra){ const key=th+'|'+kn+'|'+ra; if(key===this._key) return; this._key=key; this.linTh=db2lin(th); this.slope=1/ra; const self=this;
    const knee=(x,k)=>x<self.linTh?x:self.linTh+(1-Math.exp(-k*(x-self.linTh)))/k;
    const slopeAt=(x,k)=>{ if(x<self.linTh) return 1; const x2=x*1.001, xd=lin2db(x), x2d=lin2db(x2), yd=lin2db(knee(x,k)), y2d=lin2db(knee(x2,k)); return (y2d-yd)/(x2d-xd); };
    const xk=db2lin(th+kn); let mn=.1,mx=10000,k=5; for(let i=0;i<15;i++){ const s=slopeAt(xk,k); if(s<this.slope) mx=k; else mn=k; k=Math.sqrt(mn*mx); }
    this.k=k; this.kneeThDb=th+kn; this.kneeTh=db2lin(this.kneeThDb); this.ykDb=lin2db(knee(this.kneeTh,k)); this.kneeF=knee; }
  _sat(x){ if(x<this.kneeTh) return this.kneeF(x,this.k); return db2lin(this.ykDb+this.slope*(lin2db(x)-this.kneeThDb)); }
  process(b){ const I=this._in(b,0); if(!I){ if(!this.everLive) return 0; this.quiet+=BS; } else { this.everLive=true; this.quiet=0; }
    const sr=this.ctx.sampleRate; this._curve(this.threshold.k(b),this.knee.k(b),this.ratio.k(b));
    const attack=Math.max(.001,this.attack.k(b)), release=this.release.k(b), attackFrames=attack*sr, releaseFrames=sr*release, satRelFrames=.0025*sr;
    const makeup=Math.pow(1/this._sat(1),.6);
    const y1=releaseFrames*.09,y2=releaseFrames*.16,y3=releaseFrames*.42,y4=releaseFrames*.98;
    const kA=.9999999999999998*y1+1.8432219684323923e-16*y2-1.9373394351676423e-16*y3+8.824516011816245e-18*y4;
    const kB=-1.5788320352845888*y1+2.3305837032074286*y2-.9141194204840429*y3+.1623677525612032*y4;
    const kC=.5334142869106424*y1-1.272736789213631*y2+.9258856042207512*y3-.18656310191776226*y4;
    const kD=.08783463138207234*y1-.1694162967925622*y2+.08588057951595272*y3-.00429891410546283*y4;
    const kE=-.042416883008123074*y1+.1115693827987602*y2-.09764676325265872*y3+.028494263462021576*y4;
    const o=OUT[0], ch=I?I.ch:2, P0=this.pre[0], P1=this.pre[1]; let fi=0;
    for(let dv=0;dv<BS/32;dv++){ if(!Number.isFinite(this.det)) this.det=1; const desired=this.det, sdg=Math.asin(Math.min(1,desired))/(.5*Math.PI);
      let rate; const rel=sdg>this.cg; let diff=lin2db(this.cg/sdg);
      if(rel){ this.maxAtt=-1; if(!Number.isFinite(diff)) diff=-1; let x=clamp(diff,-12,0); x=.25*(x+12); const x2=x*x,x3=x2*x,x4=x2*x2; const rf=kA+kB*x+kC*x2+kD*x3+kE*x4; rate=db2lin(5/rf); }
      else { if(!Number.isFinite(diff)) diff=1; if(this.maxAtt===-1||this.maxAtt<diff) this.maxAtt=diff; const eff=Math.max(.5,this.maxAtt); rate=1-Math.pow(.25/eff,1/attackFrames); }
      for(let j=0;j<32;j++,fi++){ const l=I?I.L[fi]:0, r=I?(ch===2?I.R[fi]:l):0; P0[this.wi]=l; P1[this.wi]=r; const ax=Math.max(Math.abs(l),Math.abs(r));
        const shaped=this._sat(ax), att=ax<=.0001?1:shaped/ax; let attDb=-lin2db(att); attDb=Math.max(2,attDb); const satRate=db2lin(attDb/satRelFrames)-1;
        this.det+=(att-this.det)*(att>this.det?satRate:1); this.det=Math.min(1,this.det);
        if(rate<1) this.cg+=(sdg-this.cg)*rate; else { this.cg*=rate; this.cg=Math.min(1,this.cg); }
        const pw=Math.sin(.5*Math.PI*this.cg), g=makeup*pw; const dbg=lin2db(pw); if(dbg<this.meter) this.meter=dbg; else this.meter+=(dbg-this.meter)*.00007;
        if(dbg<this.minMeter) this.minMeter=dbg;
        o[0][fi]=P0[this.ri]*g; o[1][fi]=P1[this.ri]*g; this.wi=(this.wi+1)&1023; this.ri=(this.ri+1)&1023; } }
    if(I) accPut(I); if(this._probe) this._probe(b,o[0],o[1],2); this._emit(b,0,o[0],o[1],2); return 1; } }
class Splitter extends Node_{ constructor(c,n){ super(c,1,n||6); this.channelCountMode='explicit'; this.channelInterpretation='discrete'; }
  process(b){ const I=this._in(b,0); if(!I) return 0; const n=this.numberOfOutputs;
    OUT[0][0].set(I.L); OUT[1][0].set(I.ch===2?I.R:ZERO); accPut(I); this._emit(b,0,OUT[0][0],OUT[0][0],1); if(n>1) this._emit(b,1,OUT[1][0],OUT[1][0],1); return 1; } }
const ZERO=new Float64Array(BS);
class Merger extends Node_{ constructor(c,n){ super(c,n||6,1); }
  process(b){ let any=false; const o=OUT[0]; o[0].fill(0); o[1].fill(0);
    for(let i=0;i<Math.min(2,this.numberOfInputs);i++){ const I=this._in(b,i); if(!I) continue; any=true; const y=o[i]; if(I.ch===2) for(let j=0;j<BS;j++) y[j]=.5*(I.L[j]+I.R[j]); else y.set(I.L); accPut(I); }
    for(let i=2;i<this.numberOfInputs;i++){ const I=this._in(b,i); if(I) accPut(I); }
    if(!any) return 0; this._emit(b,0,o[0],o[1],2); return 1; } }
/* emit: push this node's output along every connection that is live at this block */
Node_.prototype._emit=function(b,oi,L,R,ch){
  if(isSilent(L,R,ch)) return; const ctx=this.ctx, t0=b*BS/ctx.sampleRate;
  if(this._oprobe) this._oprobe(b,L,R,ch);
  for(const e of this.outs){ if(e.o!==oi||e.t0>t0||t0>=e.t1) continue; const d=e.dst;
    if(e.isP){ const ow=d.owner, bb=(ow.order>this.order)?b:b+1; const a=d._accFor(bb);
      if(ch===2){ const s=ZERO2; for(let i=0;i<BS;i++) s[i]=.5*(L[i]+R[i]); accAdd(a,s,s,1); } else accAdd(a,L,L,1); continue; }
    const bb=(d.order>this.order)?b:b+1; accAdd(d._accFor(e.i,bb),L,R,ch); if(!d.live) ctx._activate(d); } };
const ZERO2=new Float64Array(BS);
class OfflineCtx{
  constructor(a,b,c){ if(typeof a==='object'&&a){ c=a.sampleRate; b=a.length; a=a.numberOfChannels||2; } this.sampleRate=c||44100; this.length=b|0; this.numberOfChannels=a||2;
    this._nodes=[]; this._srcs=[]; this.destination=new Dest(this); this.state='suspended'; this.listener={}; this._procs=new Map(); this.audioWorklet={addModule:url=>this._addModule(url)};
    this.baseLatency=0; this.outputLatency=0; this.onstatechange=null; this.oncomplete=null; }
  get currentTime(){ return EMU.clock(); }
  _clk(){ return EMU.clock(); } _eff(){ return Math.max(0,EMU.clock()-EMU.LA); }
  createGain(){ return new Gain(this); } createOscillator(){ return new Osc(this); } createBiquadFilter(){ return new Biquad(this); }
  createWaveShaper(){ const s=new Shaper(this); EMU.onShaper&&EMU.onShaper(s); return s; } createStereoPanner(){ return new Panner(this); }
  createDelay(m){ if(EMU.strict&&m!==undefined){ const n=fin(m,'createDelay',BA,true); if(!(n>0&&n<180)) refuse('NotSupportedError',"Failed to execute 'createDelay' on '"+BA+"': The max delay time provided ("+n+") is outside the range (0, 180)."); } return new Delay(this,m); }
  createBufferSource(){ return new Src(this); } createBuffer(nc,len,sr){ if(EMU.strict){ arity(arguments,3,'createBuffer',BA); sizes('createBuffer',BA,nc,len,sr); } return new AudioBuffer_(nc,len,sr); } createConvolver(){ return new Convolver(this); }
  createDynamicsCompressor(){ const c=new Comp(this); EMU.onComp&&EMU.onComp(c); return c; } createChannelSplitter(n){ if(EMU.strict&&n!==undefined&&!(ulong(n)>=1&&ulong(n)<=32)) refuse('IndexSizeError',"Failed to execute 'createChannelSplitter' on '"+BA+"': The number of outputs provided ("+ulong(n)+") is outside the range [1, 32]."); return new Splitter(this,n); } createChannelMerger(n){ if(EMU.strict&&n!==undefined&&!(ulong(n)>=1&&ulong(n)<=32)) refuse('IndexSizeError',"Failed to execute 'createChannelMerger' on '"+BA+"': The number of inputs provided ("+ulong(n)+") is outside the range [1, 32]."); return new Merger(this,n); }
  createAnalyser(){ return new Analyser(this); } createScriptProcessor(bs,ni,no){ if(EMU.strict){ const B=bs===undefined?0:ulong(bs); if(B!==0&&[256,512,1024,2048,4096,8192,16384].indexOf(B)<0) refuse('IndexSizeError',"Failed to execute 'createScriptProcessor' on '"+BA+"': buffer size ("+B+") must be 0 or a power of two between 256 and 16384."); }
    const s=new Sink(this,1,1); s.bufferSize=bs||4096; s.onaudioprocess=null; return s; }
  createMediaStreamDestination(){ const s=new Sink(this,1,0); s.stream={getTracks:()=>[],getAudioTracks:()=>[]}; return s; }
  createMediaElementSource(){ return new Sink(this,0,1); } createConstantSource(){ return new ConstSrc(this); }
  createPeriodicWave(re,im,opt){ if(EMU.strict){ arity(arguments,2,'createPeriodicWave',BA); const a=re&&re.length, b=im&&im.length;
      if(a!==b) refuse('IndexSizeError',"Failed to execute 'createPeriodicWave' on '"+BA+"': length of real array ("+a+") and length of imaginary array ("+b+") must match.");
      if(!(a>=2)) refuse('IndexSizeError',"Failed to execute 'createPeriodicWave' on '"+BA+"': length of real array ("+a+") must be at least 2."); }
    const n=4096, T=new Float64Array(n); let pk=0; const H=Math.min(re.length,im.length);
    for(let i=0;i<n;i++){ let y=0; for(let k=1;k<H;k++){ const a=2*Math.PI*k*i/n; y+=re[k]*Math.cos(a)+im[k]*Math.sin(a); } T[i]=y; pk=Math.max(pk,Math.abs(y)); }
    if(!(opt&&opt.disableNormalization)&&pk>0) for(let i=0;i<n;i++) T[i]/=pk; return new PeriodicWave_(T); }
  decodeAudioData(ab,ok,err){ try{ const b=decodeWav(ab,this.sampleRate); if(ok) ok(b); return Promise.resolve(b); }catch(e){ if(err) err(e); return Promise.reject(e); } }
  resume(){ return Promise.resolve(); } suspend(){ return Promise.resolve(); } close(){ return Promise.resolve(); }
  /* a worklet module (v1.490): its source, if the page showed it to EMU.modules, evaluated as an AudioWorkletGlobalScope
     would -- registerProcessor and sampleRate in scope, the processor's base class giving it a port -- at once, so a
     module is in by the next microtask, as the page's await expects; a module the emulator was not shown registers
     nothing, as before */
  _addModule(url){ const src=EMU.modules.get(String(url)); if(src==null) return Promise.resolve();
    const procs=this._procs; class AudioWorkletProcessor{ constructor(){ this.port={onmessage:null,postMessage(){},start(){},close(){}}; } }
    try{ new Function('AudioWorkletProcessor','registerProcessor','sampleRate',src)(AudioWorkletProcessor,(name,K)=>{ procs.set(name,K); },this.sampleRate); }
    catch(e){ return Promise.reject(e); }
    return Promise.resolve(); }
  addEventListener(){} removeEventListener(){}
  _activate(n){ n.live=true; const L=this._live; let lo=0,hi=L.length; while(lo<hi){ const m=(lo+hi)>>1; if(L[m].order<n.order) lo=m+1; else hi=m; } L.splice(lo,0,n); if(lo<=this._cur) this._cur++; }
  startRendering(){ if(EMU.strict){ if(this._renderedOnce){ const msg="Failed to execute 'startRendering' on 'OfflineAudioContext': cannot call startRendering more than once";   // a rejected promise, as Chrome's (v1.496)
        refuse('InvalidStateError',msg,true); return Promise.reject(new DOMException(msg,'InvalidStateError')); } this._renderedOnce=true; }
    return new Promise(res=>setImmediate(()=>res(this._render()))); }
  _render(){ const T0=Date.now(), nodes=this._nodes, inAdj=new Map();
    for(const n of nodes){ for(const e of n.outs){ const d=e.isP?e.dst.owner:e.dst; if(!d) continue; let a=inAdj.get(d); if(!a){ a=[]; inAdj.set(d,a); } a.push(n); } }
    const st=new Map(); let ord=0;
    for(const root of nodes){ if(st.get(root)) continue; const stack=[[root,0]]; st.set(root,1);
      while(stack.length){ const top=stack[stack.length-1], n=top[0], ins=inAdj.get(n)||[];
        if(top[1]<ins.length){ const m=ins[top[1]++]; if(!st.get(m)){ st.set(m,1); stack.push([m,0]); } }
        else { stack.pop(); st.set(n,2); n.order=ord++; } } }
    for(const n of nodes){ for(const k of Object.keys(n)){ const v=n[k]; if(v instanceof Param) v._reset(); } }
    const srcs=this._srcs.filter(s=>Number.isFinite(s.st)).sort((a,b)=>a.st-b.st); let si=0;
    this._res=new AudioBuffer_(2,this.length,this.sampleRate); this._live=[]; const nb=Math.ceil(this.length/BS), sr=this.sampleRate;
    if(EMU.onStart) EMU.onStart(this,nodes);
    for(let b=0;b<nb;b++){ const t1=(b+1)*BS/sr;
      while(si<srcs.length&&srcs[si].st<t1){ const s=srcs[si++]; if(!s.live) this._activate(s); }
      let rm=false; const L=this._live;
      for(this._cur=0;this._cur<L.length;this._cur++){ const n=L[this._cur]; const r=n.process(b); if(r===0||r===-1){ if(!(n instanceof Comp&&n.everLive&&n.quiet<sr)){ n.live=false; n._rm=true; rm=true; } } }
      if(rm) this._live=L.filter(n=>{ if(n._rm){ n._rm=false; return false; } return true; });
      if(EMU.onBlock) EMU.onBlock(b);
      if(b%20000===0&&EMU.verbose) console.error('  block '+b+'/'+nb+'  live '+this._live.length+'  '+((Date.now()-T0)/1000).toFixed(0)+' s'); }
    return this._res; }
}
/* the context a page makes to render offline (v1.496): one of a size Chrome cannot make is refused (NotSupportedError) --
   the page's live context is an OfflineCtx too, and takes no sizes */
class OfflineAudioContext_ extends OfflineCtx{ constructor(a,b,c){ if(EMU.strict){ const o=(a&&typeof a==='object')?a:null;
    sizes('OfflineAudioContext','OfflineAudioContext',o?(o.numberOfChannels==null?1:o.numberOfChannels):a,o?o.length:b,o?o.sampleRate:c); } super(a,b,c); } }
function decodeWav(ab,sr){ const buf=Buffer.from(ab instanceof ArrayBuffer?ab:ab.buffer||ab), dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);
  if(buf.toString('ascii',0,4)!=='RIFF') throw new Error('not a wav'); let p=12, fmt=null, data=null;
  while(p+8<=buf.length){ const id=buf.toString('ascii',p,p+4), sz=dv.getUint32(p+4,true);
    if(id==='fmt '){ fmt={tag:dv.getUint16(p+8,true),nc:dv.getUint16(p+10,true),sr:dv.getUint32(p+12,true),bits:dv.getUint16(p+22,true)}; if(fmt.tag===0xFFFE) fmt.tag=dv.getUint16(p+32,true); }
    if(id==='data'){ data={off:p+8,len:Math.min(sz,buf.length-p-8)}; break; } p+=8+sz+(sz&1); }
  const bps=fmt.bits/8, nf=Math.floor(data.len/(bps*fmt.nc)), out=new AudioBuffer_(fmt.nc,nf,fmt.sr);
  for(let i=0;i<nf;i++) for(let c=0;c<fmt.nc;c++){ const q=data.off+(i*fmt.nc+c)*bps; let v;
    if(fmt.tag===3) v=bps===4?dv.getFloat32(q,true):dv.getFloat64(q,true);
    else if(bps===2) v=dv.getInt16(q,true)/32768; else if(bps===3){ let x=buf[q]|(buf[q+1]<<8)|(buf[q+2]<<16); if(x&0x800000) x|=~0xFFFFFF; v=x/8388608; }
    else if(bps===4) v=dv.getInt32(q,true)/2147483648; else v=(buf[q]-128)/128;
    out._d[c][i]=v; }
  if(fmt.sr===sr) return out;
  const r=fmt.sr/sr, n2=Math.floor(nf/r), o2=new AudioBuffer_(fmt.nc,n2,sr);
  for(let c=0;c<fmt.nc;c++){ const s=out._d[c], d=o2._d[c]; for(let i=0;i<n2;i++){ const x=i*r, k=Math.floor(x), f=x-k; d[i]=s[k]*(1-f)+(s[Math.min(nf-1,k+1)])*f; } }
  return o2; }
/* the app's own AudioWorklet limiter (EndlessPeakGuard, 'endless-clean-guard-1351'), sample for sample */
class PeakGuard extends Node_{ constructor(ctx,opts){ super(ctx,1,1); const o=(opts&&opts.processorOptions)||{}, sr=ctx.sampleRate;
    this.limit=o.ceiling||.95; this.look=Math.ceil(sr*(o.lookahead!=null?o.lookahead:.006));   /* a lookahead of its own (v1.488: the chord echo's guard has none) */ this.size=this.look+2; this.rings=[new Float32Array(this.size),new Float32Array(this.size)];
    this.qv=new Float32Array(this.size); this.qn=new Float64Array(this.size); this.head=0; this.tail=0; this.n=0; this.gain=1;
    this.attack=Math.exp(-1/(sr*.0004)); this.release=Math.exp(-1/(sr*.35)); this.hold=0; this.alive=true; this.minGain=1; this.quiet=0;
    this.port={postMessage:(m)=>{ if(m==='dispose') this.alive=false; },onmessage:null,start(){},close(){}}; this.parameters=new Map(); this.onprocessorerror=null; this.isGuard=true; }
  process(b){ const I=this._in(b,0); if(!this.alive){ if(I) accPut(I); return -1; } if(!I){ this.quiet+=BS; if(this.quiet>this.size+BS&&this.gain>.999) return 0; } else this.quiet=0;
    const o=OUT[0], sr=this.ctx.sampleRate;
    for(let i=0;i<BS;i++,this.n++){ const n=this.n, pos=n%this.size; let peak=0;
      for(let c=0;c<2;c++){ let x=I?(c&&I.ch===2?I.R[i]:I.L[i]):0; if(!Number.isFinite(x)) x=0; this.rings[c][pos]=x; peak=Math.max(peak,Math.abs(x)); }
      while(this.head!==this.tail&&this.qn[this.head]<n-this.look) this.head=(this.head+1)%this.size;
      while(this.head!==this.tail){ const back=(this.tail+this.size-1)%this.size; if(this.qv[back]>peak) break; this.tail=back; }
      this.qv[this.tail]=peak; this.qn[this.tail]=n; this.tail=(this.tail+1)%this.size;
      const target=Math.min(1,this.limit*.995/Math.max(1e-12,this.qv[this.head]));
      if(target<this.gain){ this.gain=target+this.attack*(this.gain-target); this.hold=Math.ceil(sr*.04); }
      else if(this.hold>0) this.hold--; else this.gain=target+this.release*(this.gain-target);
      const read=(n-this.look+this.size)%this.size; let dp=0; if(n>=this.look) for(let c=0;c<2;c++) dp=Math.max(dp,Math.abs(this.rings[c][read]));
      if(dp*this.gain>this.limit) this.gain=this.limit/dp;
      if(EMU.bypassGuard) this.gain=1;
      if(this.gain<this.minGain) this.minGain=this.gain;
      o[0][i]=n>=this.look?this.rings[0][read]*this.gain:0; o[1][i]=n>=this.look?this.rings[1][read]*this.gain:0; }
    if(I) accPut(I); this._emit(b,0,o[0],o[1],2); return 1; } }
/* the output's limiter (EndlessTruePeakGuard, 'endless-truepeak-guard-1490', v1.490): the guard, with the peaks between the
   samples folded into its window -- a 4x windowed-sinc interpolator, 24 taps a phase, over the last 24 samples, sample for sample */
class TruePeakGuard extends PeakGuard { constructor(ctx,opts){ super(ctx,opts); this.limit=((opts&&opts.processorOptions)||{}).ceiling||.9;
    { const po=(opts&&opts.processorOptions)||{}, sr9=ctx.sampleRate;   /* the release that depends on how long the gain was held down (v1.500): off when the options do not ask for it */
      this.relFast=po.relFast>0?Math.exp(-1/(sr9*po.relFast)):0; this.ep0=Math.ceil(sr9*(po.relE1!=null?po.relE1:.04)); this.ep1=Math.max(this.ep0+1,Math.ceil(sr9*(po.relE2!=null?po.relE2:.25))); this.ep=0; } this.h=[new Float64Array(32),new Float64Array(32)]; this.hp=0; this.K=[];
    for(let p=1;p<4;p++){ const t=p/4, row=new Float32Array(24); let sum=0; for(let j=0;j<24;j++){ const x=t-(j-11), s=Math.abs(x)<1e-9?1:Math.sin(Math.PI*x)/(Math.PI*x); row[j]=s*(.5+.5*Math.cos(Math.PI*x/12.5)); sum+=row[j]; } for(let j=0;j<24;j++) row[j]/=sum; this.K.push(row); } }
  process(b){ const I=this._in(b,0); if(!this.alive){ if(I) accPut(I); return -1; } if(!I){ this.quiet+=BS; if(this.quiet>this.size+BS&&this.gain>.999) return 0; } else this.quiet=0;
    const o=OUT[0], sr=this.ctx.sampleRate, K=this.K, H=this.h;
    for(let i=0;i<BS;i++,this.n++){ const n=this.n, pos=n%this.size; let peak=0;
      for(let c=0;c<2;c++){ let x=I?(c&&I.ch===2?I.R[i]:I.L[i]):0; if(!Number.isFinite(x)) x=0; this.rings[c][pos]=x; H[c][this.hp]=Math.fround(x); peak=Math.max(peak,Math.abs(x)); }
      for(let c=0;c<2;c++) for(let p=0;p<3;p++){ let s=0; for(let j=0;j<24;j++) s+=K[p][j]*H[c][(this.hp+9+j)&31]; peak=Math.max(peak,Math.abs(s)); }
      this.hp=(this.hp+1)&31;
      while(this.head!==this.tail&&this.qn[this.head]<n-this.look) this.head=(this.head+1)%this.size;
      while(this.head!==this.tail){ const back=(this.tail+this.size-1)%this.size; if(this.qv[back]>peak) break; this.tail=back; }
      this.qv[this.tail]=peak; this.qn[this.tail]=n; this.tail=(this.tail+1)%this.size;
      const target=Math.min(1,this.limit*.995/Math.max(1e-12,this.qv[this.head]));
      if(target<1) this.ep++;
      if(target<this.gain){ this.gain=target+this.attack*(this.gain-target); this.hold=Math.ceil(sr*.04); }
      else if(this.hold>0) this.hold--;
      else if(this.relFast>0){ const rc=this.ep<=this.ep0?this.relFast:this.ep>=this.ep1?this.release:this.relFast+(this.release-this.relFast)*((this.ep-this.ep0)/(this.ep1-this.ep0)); this.gain=target+rc*(this.gain-target); if(this.gain>.99) this.ep=0; }
      else this.gain=target+this.release*(this.gain-target);
      const read=(n-this.look+this.size)%this.size; let dp=0; if(n>=this.look) for(let c=0;c<2;c++) dp=Math.max(dp,Math.abs(this.rings[c][read]));
      if(dp*this.gain>this.limit) this.gain=this.limit/dp;
      if(EMU.bypassGuard) this.gain=1;
      if(this.gain<this.minGain) this.minGain=this.gain;
      o[0][i]=n>=this.look?this.rings[0][read]*this.gain:0; o[1][i]=n>=this.look?this.rings[1][read]*this.gain:0; }
    if(I) accPut(I); this._emit(b,0,o[0],o[1],2); return 1; } }
/* THE PAGE'S OWN PROCESSOR (v1.490: the 303's diode ladder), run block by block: its inputs as the node's channel count
   has them (none, when nothing feeds it), its parameters as a browser hands them over -- one value for a block with no
   automation in it, 128 otherwise -- and its port's messages delivered before its next block. It rests like any node:
   with no input and a silent block it drops out of the live set until something feeds it again; once process() has
   returned false (or thrown: onprocessorerror) it is silent for good. */
class WorkletNode extends Node_{ constructor(ctx,K,o){ super(ctx,o.numberOfInputs!=null?o.numberOfInputs:1,o.numberOfOutputs!=null?o.numberOfOutputs:1);
    if(o.channelCountMode) this.channelCountMode=o.channelCountMode; if(o.channelCount) this.channelCount=o.channelCount;
    this.nch=Math.max(1,Math.min(2,(o.outputChannelCount&&o.outputChannelCount[0])||2)); this.parameters=new Map(); const pd=o.parameterData||{};
    for(const d of (K.parameterDescriptors||[])){ const v=(pd[d.name]!=null&&Number.isFinite(+pd[d.name]))?+pd[d.name]:(d.defaultValue!=null?d.defaultValue:0);
      const p=this._P(v,d.minValue,d.maxValue); p.automationRate=d.automationRate||'a-rate'; this.parameters.set(d.name,p); this['_p_'+d.name]=p; }
    const node=this; this._msgs=[]; this.port={postMessage(m){ node._msgs.push(m); },onmessage:null,start(){},close(){}};
    this.proc=new K({processorOptions:o.processorOptions||{},parameterData:pd,numberOfInputs:this.numberOfInputs,numberOfOutputs:this.numberOfOutputs,outputChannelCount:o.outputChannelCount});
    this.alive=true; this.onprocessorerror=null; this.isWorklet=true; this.nproc=0;
    this.ib=[new Float32Array(BS),new Float32Array(BS)]; this.ob=[]; for(let c=0;c<this.nch;c++) this.ob.push(new Float32Array(BS));
    this.pb={}; for(const [n] of this.parameters) this.pb[n]={one:new Float32Array(1),all:new Float32Array(BS)}; }
  process(b){ const I=this._in(b,0); if(!this.alive){ if(I) accPut(I); return -1; }
    while(this._msgs.length){ const m=this._msgs.shift(), h=this.proc.port&&this.proc.port.onmessage; if(h) h({data:m}); }
    let ins=[]; if(I){ this.ib[0].set(I.L); if(I.ch===2&&this.channelCount!==1){ this.ib[1].set(I.R); ins=[this.ib[0],this.ib[1]]; } else ins=[this.ib[0]]; accPut(I); }
    const P={}; for(const [n,p] of this.parameters){ const v=p.block(b), B9=this.pb[n]; if(p.isConst||p.automationRate==='k-rate'){ B9.one[0]=v[0]; P[n]=B9.one; } else { B9.all.set(v); P[n]=B9.all; } }
    for(const o of this.ob) o.fill(0);
    let ok; this.nproc++;
    try{ ok=this.proc.process([ins],[this.ob],P); }catch(e){ this.alive=false; if(this.onprocessorerror){ try{ this.onprocessorerror(e); }catch(e2){} } return -1; }
    if(ok===false) this.alive=false;
    const L=this.ob[0], R=this.nch>1?this.ob[1]:L; this._emit(b,0,L,R,this.nch>1?2:1);
    if(!this.alive) return -1;
    if(this.source) return 1;   // a source keeps running while it returns true (v1.498: nothing would ever wake it again)
    if(!I&&isSilent(L,R,this.nch>1?2:1)) return 0;
    return 1; } }
function AudioWorkletNode_(ctx,name,opts){
  /* a processor the page never registered in this context cannot be made (v1.496: Chrome throws InvalidStateError; here the
     two guards were made by name, registered or not, and anything else became a silent stand-in) */
  if(EMU.strict&&!(ctx&&ctx._procs&&ctx._procs.has(String(name)))) refuse('InvalidStateError',"Failed to construct 'AudioWorkletNode': AudioWorkletNode cannot be created: The node name '"+name+"' is not defined in AudioWorkletGlobalScope.");
  if(name==='endless-clean-guard-1351'){ const g=new PeakGuard(ctx,opts); EMU.onGuard&&EMU.onGuard(g); return g; }
  if(name==='endless-truepeak-guard-1490'){ const g=new TruePeakGuard(ctx,opts); EMU.onGuard&&EMU.onGuard(g); return g; }
  /* A WORKLET WITH NO INPUT IS A SOURCE (v1.498: the grit lane's voices). A browser runs a processor for as long as its
     process() returns true, fed or not; here a node runs when something feeds it, and rests once it is silent -- so a
     source would never have been run at all. It starts at the schedule time it is made at, as a source's start(), and
     never rests while it is alive. */
  const K=ctx._procs&&ctx._procs.get(name); if(K){ const w=new WorkletNode(ctx,K,opts||{});
    if(w.numberOfInputs===0){ w.source=true; w.st=ctx._eff(); ctx._srcs.push(w); }
    EMU.onWorklet&&EMU.onWorklet(w,name); return w; }
  const s=new Sink(ctx,1,1); s.port={postMessage(){},onmessage:null,start(){},close(){}}; s.parameters=new Map(); return s; }
module.exports={EMU,OfflineCtx,OfflineAudioContext_,AudioBuffer_,AudioWorkletNode_,decodeWav,Param,Shaper,Comp,WorkletNode,refuse};
