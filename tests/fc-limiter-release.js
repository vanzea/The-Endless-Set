require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.500 -- THE OUTPUT LIMITER LETS GO FAST AFTER A SHORT OVER (review-v1.499.md, 1.2: "the output limiter pumps on the
   records the loudness trim lifts").
   The master's limiter (EndlessTruePeakGuard) had one release, 350 ms. On a record the trim lifts (minimal 909, rominimal,
   acid: up to +3 dB) each kick's peak stood 2.5-3 dB over the ceiling and pulled the whole mix down, and the gain climbed
   back over the beat -- 99% of the time below -0.5 dB, bass, pads and hats turned down on every kick and swelling back:
   a pump written by the output stage. Now the release depends on how long the gain has been held down
   (BUS_CLEAN_SET.masterRelease): 70 ms after an over as short as a kick, 350 ms after one that lasts a quarter of a
   second, in between for in between. The ceiling is not touched.
     1  switched off (no relFast in the options, or relFast 0), the processor is v1.499's to the bit: the v1.499
        processor is kept below, verbatim, as the oracle; nine signals, three option sets, 44.1 and 48 kHz
     2  switched on: after a kick-length over the gain is back inside 0.5 dB in under 300 ms (v1.499: over 500); after
        150 ms of over in between; after 400 ms as v1.499 does it; kicks a half second apart never add up, kicks 100 ms
        apart do and then release as slowly as v1.499; the attack, the hold and the deepest dip are v1.499's; the output
        never goes over the ceiling, nor the true peak (a tone whose peaks fall between the samples); a reset leaves it
        as a fresh one
     3  the emulator's copy of the processor (tools/wa2.js: the sound tier and the measuring tools render with it) gives
        the page's output to the bit, switched on and switched off, at both rates
     4  wired: the master's worklet is asked for the fast release (relFast .07, e1 .04, e2 .25), and for nothing with the
        switch off (BUS_CLEAN_SET.masterRelease.on false)
     5  the optional cap on the trim's lift (AUTO_GAIN.trimCap): off as shipped; on, no trim past its max -- in the
        estimate (autoGainTrim), in the trim solved from a hearing (autoGainSolveDb) and in the flag that says a measured
        trim stopped at its limit -- and never above the engine's own +3 dB
   Fails on v1.499 (no release option, no cap). */
const path=require('path');
const W=require(path.join(__dirname,'..','tools','wa2.js'));

/* THE ORACLE: v1.499's EndlessTruePeakGuard, verbatim from that build's index.html */
const V1499_TRUEPEAK=`class EndlessTruePeakGuard extends AudioWorkletProcessor {
 constructor(options){super();const o=options.processorOptions||{};
  this.limit=o.ceiling||.9;this.look=Math.ceil(sampleRate*(o.lookahead!=null?o.lookahead:.006));this.size=this.look+2;
  this.rings=[new Float32Array(this.size),new Float32Array(this.size)];
  this.qv=new Float32Array(this.size);this.qn=new Float64Array(this.size);this.head=0;this.tail=0;this.n=0;this.pos=0;this.zr=0;
  this.gain=1;this.attack=Math.exp(-1/(sampleRate*.0004));this.release=Math.exp(-1/(sampleRate*.35));this.hold=0;this.holdN=Math.ceil(sampleRate*.04);this.alive=true;
  this.h0=new Float32Array(32);this.h1=new Float32Array(32);this.hp=0;this.K=[];
  for(let p=1;p<4;p++){const t=p/4,row=new Float32Array(24);let sum=0;for(let j=0;j<24;j++){const x=t-(j-11),s=Math.abs(x)<1e-9?1:Math.sin(Math.PI*x)/(Math.PI*x);row[j]=s*(.5+.5*Math.cos(Math.PI*x/12.5));sum+=row[j];}for(let j=0;j<24;j++)row[j]/=sum;this.K.push(row);}
  this.port.onmessage=e=>{if(e.data==='dispose')this.alive=false;else if(e.data==='reset')this.reset();};
 }
 reset(){this.rings[0].fill(0);this.rings[1].fill(0);this.h0.fill(0);this.h1.fill(0);this.head=0;this.tail=0;this.gain=1;this.hold=0;this.zr=this.size;}
 process(inputs,outputs){const input=inputs[0]||[],out=outputs[0];if(!this.alive)return false;
  const len=out[0].length,x0=input[0],x1=input[1]||input[0],size=this.size,look=this.look;
  const r0=this.rings[0],r1=this.rings[1],qv=this.qv,qn=this.qn,o0=out[0],o1=out[1],nOut=out.length,h0=this.h0,h1=this.h1,K0=this.K[0],K1=this.K[1],K2=this.K[2];
  let pos=this.pos,n=this.n,head=this.head,tail=this.tail,gain=this.gain,hold=this.hold,zr=this.zr,hp=this.hp;
  const limit=this.limit,attack=this.attack,release=this.release,holdN=this.holdN,lim995=limit*.995;
  for(let i=0;i<len;i++,n++){
   let a=(x0?x0[i]:0)||0,b=(x0?x1[i]:0)||0;if(!Number.isFinite(a))a=0;if(!Number.isFinite(b))b=0;
   r0[pos]=a;r1[pos]=b;h0[hp]=a;h1[hp]=b;
   let peak=Math.max(Math.abs(a),Math.abs(b));
   let s00=0,s01=0,s02=0,s10=0,s11=0,s12=0;
   for(let j=0;j<24;j++){const k=(hp+9+j)&31,u=h0[k],v=h1[k];s00+=K0[j]*u;s01+=K1[j]*u;s02+=K2[j]*u;s10+=K0[j]*v;s11+=K1[j]*v;s12+=K2[j]*v;}
   peak=Math.max(peak,Math.abs(s00),Math.abs(s01),Math.abs(s02),Math.abs(s10),Math.abs(s11),Math.abs(s12));
   hp=(hp+1)&31;
   if(peak===0)zr++;else zr=0;
   while(head!==tail&&qn[head]<n-look){head++;if(head===size)head=0;}
   while(head!==tail){const back=tail===0?size-1:tail-1;if(qv[back]>peak)break;tail=back;}
   qv[tail]=peak;qn[tail]=n;tail++;if(tail===size)tail=0;
   const target=Math.min(1,lim995/Math.max(1e-12,qv[head]));
   if(target<gain){gain=target+attack*(gain-target);hold=holdN;}
   else if(hold>0)hold--;else gain=target+release*(gain-target);
   let read=pos-look;if(read<0)read+=size;
   let y0=0,y1=0;
   if(n>=look){const d0=r0[read],d1=r1[read],dp=Math.max(Math.abs(d0),Math.abs(d1));if(dp*gain>limit)gain=limit/dp;y0=d0*gain;y1=d1*gain;}
   o0[i]=y0;if(nOut>1)o1[i]=y1;for(let c=2;c<nOut;c++)out[c][i]=y1;
   pos++;if(pos===size)pos=0;
  }
  this.pos=pos;this.n=n;this.head=head;this.tail=tail;this.gain=gain;this.hold=hold;this.zr=zr;this.hp=hp;
  return true;
 }
}
registerProcessor('endless-truepeak-guard-1490',EndlessTruePeakGuard);`;

const NAME='endless-truepeak-guard-1490', SRATES=[44100,48000], CEIL=.86;
const ON={ceiling:CEIL,relFast:.07,relE1:.04,relE2:.25}, OFF={ceiling:CEIL};
/* the processor classes of a module's source, the way an AudioWorkletGlobalScope would make them, by name */
function procsFrom(src,sr){
  const out={}; class AWP{ constructor(){ this.port={onmessage:null,postMessage(){}}; } }
  new Function('AudioWorkletProcessor','registerProcessor','sampleRate',src)(AWP,(nm,K)=>{ out[nm]=K; },sr);
  return out;
}
const classOf=(src,sr)=>procsFrom(src,sr)[NAME];

/* signals, made once as arrays so that every variant is run on the same samples */
const sig=(sr,secs,f)=>{ const a=new Float32Array(Math.round(secs*sr)); for(let n=0;n<a.length;n++) a[n]=f(n); return a; };
const bed=sr=>n=>.1*Math.sin(2*Math.PI*110*n/sr);
/* a kick: a half sine five milliseconds long over the bed, every `every` seconds from 0.3 s, until `until` s */
function kicks(sr,secs,every,amp,until){
  const b=bed(sr), len=Math.round(.005*sr), ev=Math.round(every*sr), f0=Math.round(.3*sr), u=until?Math.round(until*sr):Infinity;
  return sig(sr,secs,n=>{ let v=b(n); if(n>=f0&&n<u){ const m=(n-f0)%ev; if(m<len) v+=amp*Math.sin(Math.PI*m/len); } return v; });
}
/* a loud passage: `len` seconds of a 90 Hz tone over the bed, from `from` s */
function burst(sr,secs,from,len,amp){
  const b=bed(sr), a=Math.round(from*sr), e=a+Math.round(len*sr);
  return sig(sr,secs,n=>b(n)+((n>=a&&n<e)?amp*Math.sin(2*Math.PI*90*(n-a)/sr):0));
}
/* a dense passage: bursts of `len` s of that tone every `every` s from 0.3 s until `until` s -- the gain has no time to
   get back to unity between two of them, so their over-time adds up */
function bursts(sr,secs,every,len,amp,until){
  const b=bed(sr), ev=Math.round(every*sr), ln=Math.round(len*sr), f0=Math.round(.3*sr), u=Math.round(until*sr);
  return sig(sr,secs,n=>{ let v=b(n); if(n>=f0&&n<u){ const m=(n-f0)%ev; if(m<ln) v+=amp*Math.sin(2*Math.PI*90*m/sr); } return v; });
}
function noise(sr,secs,amp){ let s=777; return sig(sr,secs,()=>{ s=(s*1664525+1013904223)>>>0; return (s/4294967296*2-1)*amp; }); }

/* a processor run over a signal in blocks of 128, the right channel .9 of the left: the output, and the gain after each block */
function runProc(K,sr,opt,arr){
  const g=new K({processorOptions:opt}), N=arr.length, L=new Float32Array(N), R=new Float32Array(N), G=new Float32Array(Math.ceil(N/128)); let epMax=0;
  for(let b=0,n=0;n<N;b++,n+=128){
    const x=new Float32Array(128), y=new Float32Array(128), o0=new Float32Array(128), o1=new Float32Array(128), m=Math.min(128,N-n);
    for(let i=0;i<m;i++){ x[i]=arr[n+i]; y[i]=.9*arr[n+i]; }
    g.process([[x,y]],[[o0,o1]]);
    for(let i=0;i<m;i++){ L[n+i]=o0[i]; R[n+i]=o1[i]; }
    G[b]=g.gain; if(g.ep>epMax) epMax=g.ep;
  }
  return {L,R,G,epMax,g};
}
const lastOver=arr=>{ let e=-1; for(let n=0;n<arr.length;n++) if(Math.abs(arr[n])>CEIL*.995) e=n; return e; };
const peakAt=arr=>{ let m=0,k=0; for(let n=0;n<arr.length;n++) if(Math.abs(arr[n])>m){ m=Math.abs(arr[n]); k=n; } return k; };
/* seconds from the end of the over until the gain is back inside 0.5 dB */
function recTime(G,nEnd,sr){ for(let b=Math.floor(nEnd/128);b<G.length;b++) if(G[b]>=.944&&(b+1)*128>=nEnd) return ((b+1)*128-nEnd)/sr; return Infinity; }
/* the share of the blocks between two sample positions with the gain further down than 0.5 dB, and the deepest it went (dB) */
function below(G,from,to){ let c=0,n=0,mn=1; for(let b=Math.floor(from/128);b<Math.min(G.length,Math.floor(to/128));b++){ n++; if(G[b]<.944) c++; if(G[b]<mn) mn=G[b]; } return {share:n?c/n:0,deep:20*Math.log10(mn)}; }
const maxAbs=(a,b)=>{ let m=0; for(let i=0;i<a.length;i++){ const v=Math.max(Math.abs(a[i]),Math.abs(b[i])); if(v>m) m=v; } return m; };
/* the true peak of a signal: 4x, the page's own windowed sinc, 24 taps */
function truePeak(y){
  let tp=0;
  for(let n=12;n<y.length-12;n++) for(let p=0;p<4;p++){ const t=p/4; let s=0;
    for(let j=-11;j<=12;j++){ const u=t-j, w=.5+.5*Math.cos(Math.PI*u/12.5), sc=Math.abs(u)<1e-9?1:Math.sin(Math.PI*u)/(Math.PI*u); s+=y[n+j]*sc*w; }
    tp=Math.max(tp,Math.abs(s)); }
  return tp;
}
/* two processors fed the same blocks; every output sample compared with Object.is (so -0 and NaN count) */
function sameToTheBit(Ka,Kb,optA,optB,blocks,gen){
  const a=new Ka({processorOptions:optA}), b=new Kb({processorOptions:optB}); let diff=0,total=0,first=null;
  for(let k=0;k<blocks;k++){
    const inp=gen(k), oa=[new Float32Array(128),new Float32Array(128)], ob=[new Float32Array(128),new Float32Array(128)];
    a.process([inp],[oa]); b.process([inp],[ob]);
    for(let c=0;c<2;c++) for(let i=0;i<128;i++){ total++; if(!Object.is(oa[c][i],ob[c][i])){ diff++; if(!first) first=[k,c,i,oa[c][i],ob[c][i]]; } }
  }
  return {diff,total,first};
}
/* the emulator's copy of the processor, in a one-node graph: the signal through it, the left and right back */
async function emuRun(sr,opt,arr){
  const N=arr.length, c=new W.OfflineCtx(2,N,sr); c._procs.set(NAME,null);
  const b=c.createBuffer(2,N,sr), L=b.getChannelData(0), R=b.getChannelData(1);
  for(let n=0;n<N;n++){ L[n]=arr[n]; R[n]=.9*arr[n]; }
  const s=c.createBufferSource(); s.buffer=b;
  const g=W.AudioWorkletNode_(c,NAME,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit',processorOptions:opt});
  s.connect(g); g.connect(c.destination); s.start(0);
  const out=await c.startRendering(); return [out.getChannelData(0),out.getChannelData(1)];
}

eval(js+`;(async function(){
  const P=(l,v)=>console.log('  '+String(l).padEnd(74)+v);
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const NEWK=sr=>classOf(CLEAN_GUARD_PROCESSOR,sr), OLDK=sr=>classOf(V1499_TRUEPEAK,sr);
  const ms=x=>Number.isFinite(x)?Math.round(x*1000)+' ms':'never';

  console.log('1  switched off, the limiter is v1.499\\u2019s, to the bit');
  { let s=12345; const rnd=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
    const mk=f=>[new Float32Array(128).map((_,i)=>f(i,0)),new Float32Array(128).map((_,i)=>f(i,1))];
    const scen={
      'music-like noise':      k=>mk(()=>(rnd()*2-1)*.5),
      'overs, all the time':   k=>mk(()=>(rnd()*2-1)*2.5),
      'bursts over silence':   k=>(k%37<5)?mk(()=>(rnd()*2-1)*1.5):mk(()=>0),
      'a hit after a rest':    k=>(k%200===0)?mk(i=>i<20?1.8:0):mk(()=>0),
      'the input unplugged':   k=>(k%50<10)?[]:mk(()=>(rnd()*2-1)*.9),
      'a mono input':          k=>[new Float32Array(128).map(()=>(rnd()*2-1)*1.2)],
      'NaN and Infinity':      k=>mk((i,c)=>(k%17===3&&i===5)?(c?Infinity:NaN):(rnd()*2-1)*.8),
      'minus zero':            k=>mk(()=>(rnd()<.5?-0:0)),
      'a denormal tail':       k=>mk(()=>k<100?(rnd()*2-1)*1e-30:0)};
    const sets={'no option':{ceiling:CEIL},'relFast 0':{ceiling:CEIL,relFast:0,relE1:.04,relE2:.25},'the default ceiling':{}};
    let diff=0,total=0,worst='';
    for(const [vn,opt] of Object.entries(sets)) for(const [name,g] of Object.entries(scen)) for(const sr of SRATES){
      const r=sameToTheBit(OLDK(sr),NEWK(sr),opt,opt,900,g); diff+=r.diff; total+=r.total; if(r.diff&&!worst) worst=vn+' / '+name+' at '+sr+': '+JSON.stringify(r.first); }
    must('1  the same output, to the bit, as v1.499', diff===0, diff?worst:(total.toLocaleString('en')+' samples: '+Object.keys(scen).length+' signals, '+Object.keys(sets).length+' option sets, 44.1 and 48 kHz')); }
  /* and switched on, a signal that never reaches the ceiling is untouched too: the release is only ever read once the gain is down */
  { const under={'noise at a fifth of full scale':sr=>noise(sr,6,.2),'kicks under the ceiling':sr=>kicks(sr,6,.5,.6),'the bed alone':sr=>sig(sr,3,bed(sr))};
    let diff=0,total=0,worst='',lowest=1;
    for(const [name,mk] of Object.entries(under)) for(const sr of SRATES){
      const a=mk(sr), A=runProc(OLDK(sr),sr,OFF,a), B=runProc(NEWK(sr),sr,ON,a);
      for(let n=0;n<a.length;n++){ total+=2; if(!Object.is(A.L[n],B.L[n])||!Object.is(A.R[n],B.R[n])){ diff++; if(!worst) worst=name+' at '+sr+', sample '+n; } }
      for(let b=0;b<B.G.length;b++) if(B.G[b]<lowest) lowest=B.G[b]; }
    must('1  switched on, under the ceiling: v1.499\\u2019s output, to the bit', diff===0&&lowest===1, diff?worst:(total.toLocaleString('en')+' samples: '+Object.keys(under).length+' signals, 44.1 and 48 kHz; the gain never left unity ('+lowest+')')); }

  console.log('');
  console.log('2  switched on: the release depends on how long the gain was held down');
  for(const sr of SRATES){
    const Kn=NEWK(sr), Ko=OLDK(sr), ep0=Math.ceil(sr*.04), ep1=Math.ceil(sr*.25), look=Math.ceil(sr*.006), holdN=Math.ceil(sr*.04);
    const S=kicks(sr,1.6,2,1.1), M=burst(sr,2.6,.3,.15,1.3), Lg=burst(sr,3.2,.3,.4,1.3), tag=(sr/1000)+' kHz';
    const t=(arr,opt,K)=>{ const r=runProc(K,sr,opt,arr); return recTime(r.G,lastOver(arr),sr); };
    const tS=t(S,ON,Kn), tM=t(M,ON,Kn), tL=t(Lg,ON,Kn), oS=t(S,OFF,Ko), oM=t(M,OFF,Ko), oL=t(Lg,OFF,Ko);
    must('2  '+tag+'  a kick-length over: back inside 0.5 dB in under 300 ms', tS<.3&&oS>.5, ms(tS)+' (v1.499: '+ms(oS)+')');
    must('2  '+tag+'  150 ms of over: later than a kick, sooner than v1.499', tS<tM&&tM<oM*.9, ms(tM)+' (v1.499: '+ms(oM)+')');
    must('2  '+tag+'  400 ms of over: as slowly as v1.499 (within 12%)', Math.abs(tL-oL)<=.12*oL&&tM<tL, ms(tL)+' (v1.499: '+ms(oL)+')');
    /* the attack and the hold are v1.499's: the samples agree for at least 36 ms after the peak */
    { const a=runProc(Kn,sr,ON,S), b=runProc(Ko,sr,OFF,S), pk=peakAt(S); let first=-1; for(let n=0;n<S.length;n++) if(!Object.is(a.L[n],b.L[n])){ first=n; break; }
      must('2  '+tag+'  the attack and the hold are v1.499\\u2019s to the bit', first>pk+holdN*.9, 'the first sample that differs is '+(first<0?'none':ms((first-pk)/sr)+' after the peak')); }
    /* kicks at 120 bpm, half a second apart */
    { const T=kicks(sr,3.6,.5,1.1), a=runProc(Kn,sr,ON,T), b=runProc(Ko,sr,OFF,T), A=below(a.G,.8*sr,3.6*sr), B=below(b.G,.8*sr,3.6*sr);
      must('2  '+tag+'  kicks 0.5 s apart: time with the gain down 0.5 dB+', A.share<=.45&&B.share>=.95, Math.round(A.share*100)+'% (v1.499: '+Math.round(B.share*100)+'%)');
      must('2  '+tag+'  ... the deepest dip is the same', Math.abs(A.deep-B.deep)<.05, A.deep.toFixed(2)+' dB (v1.499: '+B.deep.toFixed(2)+')');
      must('2  '+tag+'  ... and the over-time never adds up to a long release', a.epMax<ep0, 'counter '+(a.epMax/sr*1000).toFixed(0)+' ms; the slow release starts at 250'); }
    /* a dense passage (30 ms of over every 80 ms), then none: the over-time adds up to the long release */
    { const D=bursts(sr,3.4,.08,.03,1.3,1.8), a=runProc(Kn,sr,ON,D), b=runProc(Ko,sr,OFF,D), e=lastOver(D), ta=recTime(a.G,e,sr), tb=recTime(b.G,e,sr);
      must('2  '+tag+'  a dense passage: the counter reaches the long release', a.epMax>=ep1, 'counter '+(a.epMax/sr*1000).toFixed(0)+' ms; the long release starts at 250');
      must('2  '+tag+'  ... after the last burst, as slowly as v1.499 (within 15%)', Math.abs(ta-tb)<=.15*tb, ms(ta)+' (v1.499: '+ms(tb)+')'); }
    /* the ceiling is the ceiling */
    { const sets={'noise, +9 dB over':noise(sr,1.2,2.5),'one kick':S,'150 ms of over':M,'400 ms of over':Lg,'a dense passage':bursts(sr,2.2,.08,.03,1.6,1.8),'a full-scale step':sig(sr,.8,n=>n<sr*.2?0:1.6)};
      const rows=Object.keys(sets).map(k=>{ const r=runProc(Kn,sr,ON,sets[k]); return [k,maxAbs(r.L,r.R)]; }), worst=rows.reduce((a,r)=>r[1]>a[1]?r:a);
      must('2  '+tag+'  the output never passes the ceiling, over '+rows.length+' signals', rows.every(r=>r[1]<=CEIL+1e-6), 'highest '+worst[1].toFixed(5)+' ('+worst[0]+'); ceiling '+CEIL); }
    /* the true peak: a tone a quarter of the rate, 45 degrees off, whose samples sit 3 dB under its peak */
    { const r=runProc(Kn,sr,ON,sig(sr,.5,n=>Math.sin(Math.PI/2*n+Math.PI/4))), tp=truePeak(r.L.slice(2000)), db=x=>20*Math.log10(x);
      must('2  '+tag+'  a tone peaking between the samples: the true peak held', db(tp)<=db(CEIL)+.15, db(tp).toFixed(2)+' dBTP against a '+db(CEIL).toFixed(2)+' dB ceiling'); }
    /* reset (a guard woken after a sleep) leaves it a fresh one; dispose stops it */
    { const K=Kn, a=new K({processorOptions:ON}), fresh=new K({processorOptions:ON}), rnd2=(()=>{ let s=99; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; })();
      for(let k=0;k<400;k++) a.process([[new Float32Array(128).map(()=>(rnd2()*2-1)*2),new Float32Array(128).map(()=>(rnd2()*2-1)*2)]],[[new Float32Array(128),new Float32Array(128)]]);
      a.port.onmessage({data:'reset'});
      let d=0; for(let k=0;k<400;k++){ const x=new Float32Array(128).map(()=>(rnd2()*2-1)*1.4), inp=[x,x.map(v=>v*.9)], oa=[new Float32Array(128),new Float32Array(128)], ob=[new Float32Array(128),new Float32Array(128)];
        a.process([inp],[oa]); fresh.process([inp],[ob]); for(let c=0;c<2;c++) for(let i=0;i<128;i++) if(!Object.is(oa[c][i],ob[c][i])) d++; }
      must('2  '+tag+'  a reset leaves it a fresh one (the counter too)', d===0&&a.ep===fresh.ep, d?d+' samples differ':'after 400 blocks of overs');
      const z=new K({processorOptions:ON}); z.port.onmessage({data:'dispose'});
      must('2  '+tag+'  told to dispose, it stops', z.process([[new Float32Array(128).fill(.5),new Float32Array(128).fill(.5)]],[[new Float32Array(128),new Float32Array(128)]])===false); }
  }

  console.log('');
  console.log('3  the emulator\\u2019s copy gives the page\\u2019s output to the bit');
  { let off=0,total=0,rows=0,first=''; const kinds={'kicks half a second apart':sr=>kicks(sr,2.6,.5,1.1),'150 ms of over':sr=>burst(sr,1.6,.3,.15,1.3),'a dense passage':sr=>bursts(sr,2.4,.08,.03,1.3,1.6),'noise, +9 dB over':sr=>noise(sr,.8,2.5)};
    for(const sr of SRATES) for(const [kn,mkSig] of Object.entries(kinds)) for(const [on,opt] of [['on',ON],['off',OFF]]){
      const arr=mkSig(sr), r=runProc(NEWK(sr),sr,opt,arr), e=await emuRun(sr,opt,arr); rows++;
      for(let n=0;n<arr.length;n++){ total+=2; if(!Object.is(Math.fround(r.L[n]),Math.fround(e[0][n]))){ off++; if(!first) first=kn+' '+on+' at '+sr+' sample '+n+' left: page '+r.L[n]+', emulator '+e[0][n]; }
        if(!Object.is(Math.fround(r.R[n]),Math.fround(e[1][n]))){ off++; if(!first) first=kn+' '+on+' at '+sr+' sample '+n+' right: page '+r.R[n]+', emulator '+e[1][n]; } } }
    must('3  page and emulator agree on every sample', off===0, off?off+' of '+total+' differ; first: '+first:(total.toLocaleString('en')+' samples: '+rows+' renders, switched on and off, 44.1 and 48 kHz')); }

  console.log('');
  console.log('4  wired: the master\\u2019s worklet is asked for the release');
  { const CREATED=[];
    global.AudioWorkletNode=function(ctx,name,opts){ const n=node('worklet'); n.port={msgs:[],postMessage(m){ this.msgs.push(m); },close(){}}; CREATED.push({name,opts}); return n; };
    Object.defineProperty(Ctx.prototype,'audioWorklet',{configurable:true,get(){ return {addModule:()=>Promise.resolve()}; }});
    noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
    const asked=async()=>{ CREATED.length=0; AC=new Ctx(); initAudio(); await masterGuard.ready; const c=CREATED.filter(x=>x.name===NAME); return c.length?c[c.length-1].opts.processorOptions:null; };
    const R=BUS_CLEAN_SET.masterRelease;
    must('4  shipped on, with .07 s, .04 s and .25 s', !!R&&R.on===true&&R.fast===.07&&R.e1===.04&&R.e2===.25, JSON.stringify(R)||'no switch (v1.499)');
    const on=await asked();
    must('4  the master limiter is made with relFast .07, e1 .04, e2 .25', !!on&&on.relFast===.07&&on.relE1===.04&&on.relE2===.25&&on.ceiling===BUS_CLEAN_SET.ceiling, JSON.stringify(on));
    let off=null; if(R){ R.on=false; off=await asked(); R.on=true; }
    must('4  with the switch off, it is made with the ceiling and nothing else', !!R&&!!off&&off.ceiling===BUS_CLEAN_SET.ceiling&&Object.keys(off).join()==='ceiling', JSON.stringify(off));
    const lane=CREATED.filter(x=>x.name!==NAME&&x.opts&&x.opts.processorOptions&&x.opts.processorOptions.relFast!=null);
    must('4  and no other worklet is given it', lane.length===0, lane.length+' others'); }

  console.log('');
  console.log('5  the optional cap on the trim\\u2019s lift');
  if(typeof autoGainRange!=='function'||!AUTO_GAIN.trimCap) must('5  the cap exists', false, 'no trimCap, no autoGainRange (v1.499)');
  else { const A=AUTO_GAIN, T=A.target, cap0=JSON.stringify(A.trimCap), est0=autoGainLoudness;
    must('5  off as shipped, at 1.5 dB', A.trimCap&&A.trimCap.on===false&&A.trimCap.max===1.5, cap0);
    must('5  so the trim may take the engine\\u2019s own range, -6..+3 dB', autoGainRange(A).join()==='-6,3', autoGainRange(A).join('..')+' dB');
    const hear=[{L:T-6,at:0}], offDb=autoGainSolveDb(hear);
    autoGainLoudness=()=>T-20; const offGain=autoGainTrim({});
    A.trimCap.on=true;
    const onDb=autoGainSolveDb(hear), onGain=autoGainTrim({}), rng=autoGainRange(A);
    A.trimCap.max=9; const wide=autoGainRange(A)[1]; A.trimCap.max=1.5;
    autoGainLoudness=est0;
    must('5  on: the range ends at the cap, the floor stays', rng.join()==='-6,1.5', rng.join('..')+' dB');
    must('5  ... a cap above the engine\\u2019s top changes nothing', wide===3, '+'+wide+' dB with a cap of 9');
    must('5  ... the trim solved from a hearing stops at the cap (+3 dB without it)', Math.abs(offDb-3)<1e-9&&Math.abs(onDb-1.5)<1e-9, onDb.toFixed(2)+' dB (off: '+offDb.toFixed(2)+')');
    must('5  ... and so does the estimate\\u2019s trim', Math.abs(20*Math.log10(offGain)-3)<1e-6&&Math.abs(20*Math.log10(onGain)-1.5)<1e-6, (20*Math.log10(onGain)).toFixed(2)+' dB (off: '+(20*Math.log10(offGain)).toFixed(2)+')');
    /* the flag that says a measured trim stopped at its limit */
    const tr=()=>composeTrack({seed:7,style:'tech house',camelot:5,bpm:126,energy:6,producerIdx:1}), land=db=>{ const t=tr(); autoGainLand(t,{db,H:[{L:T-1,at:0}]}); return t.gainMeasured.limit; };
    A.trimCap.on=false; const fOff=[land(1.5),land(3),land(0)];
    A.trimCap.on=true;  const fOn=[land(1.5),land(3),land(0)];
    A.trimCap.on=false;
    must('5  the limit flag: +1.5 only with the cap on, +3 always, 0 never', fOff.join()==='false,true,false'&&fOn.join()==='true,true,false', 'off '+fOff.join('/')+', on '+fOn.join('/')); }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  CRASH '+(e&&e.stack||e)); process.exit(1); });`);
