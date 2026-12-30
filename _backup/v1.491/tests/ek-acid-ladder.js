require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE 303'S FILTER IS A DIODE LADDER (review-v1.488.md, S6).
   The acid voice ran through two cascaded biquads -- a resonant lowpass at the cutoff into a gentler one at 1.4x -- and
   a biquad cannot do what the 303's filter does as its resonance rises: measured at 500 Hz, the pair's passband sat at
   0 dB at every Q (the body under the cutoff never thinned), its peak stood Q + 2 dB over it at any Q, and at Q 33 dB,
   the top of the ACID RIDE, it never sang on its own. Now the voice runs through a zero-delay-feedback diode ladder in an
   AudioWorklet, tanh in its feedback. What each check asks:
     1  THE PROCESSOR -- the page's own source, run as an AudioWorkletGlobalScope runs it, at 44.1, 48 and 96 kHz:
        as the resonance rises the passband falls and the peak over it grows (the frequency response from .3 to .95), the
        peak near the cutoff; above it the ladder rolls off at about 20 dB an octave (the pair: 27); past resonance 1,
        and only there, it rings on by itself, at 1.19x the cutoff, at a level set by the resonance alone -- the same at
        every cutoff and every rate; the hollow tap falls 6 dB an octave under its peak; a non-finite input, garbage
        parameters and a huge input come out finite, its states reach zero once its input stops (no denormal carried),
        it ends itself a quarter of a second after its input goes quiet but not before it has heard one, and 'dispose'
        stops it; and what it costs, a block at 48 kHz, with its parameters moving every sample and on silence.
     2  THE VOICE -- the mock page, with a worklet whose two AudioParams are the strict mock's: an acid record played
        through the scheduler builds one ladder for its 303 and no biquads, Chrome would accept every call on its params,
        and the resonance follows the notes' Q -- moderate on the median note, past 1 at the ride's top; the hollow
        colour plays the ladder's hollow tap, and ACID_FILTER.hollow off gives it back its bandpass; ACID_FILTER.ladder
        off builds wave 1's biquads and writes wave 1's automation, call for call what a context with no worklet writes;
        a voice built while the module loads plays the biquads and moves onto the ladder before an offline render
        starts, with the automation a ready voice writes; live, once its first note has sounded, it stays where it is;
        a module that fails, or a node without its params, leaves the 303 on the biquads and the context stops trying; a
        processor that throws is reported, and the voice lets go so its next note is built on the biquads;
        and the ladder goes with its voice when the record ends (it does not hold the voice's VCA in the graph).
   Fails on wave 1: there is no ladder. */
/* this suite's own param mock: every automation call is kept, in order, on the param (ev) -- and checked as Chrome does */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<6000) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
/* a processor class out of its source, the way an AudioWorkletGlobalScope would make it (as tests/cu-cpu.js does) */
function procFrom(src,sr){ let K=null;
  class AWP{ constructor(){ this.port={onmessage:null,postMessage(){}}; } }
  new Function('AudioWorkletProcessor','registerProcessor','sampleRate',src)(AWP,(name,k)=>{ K=k; },sr);
  return K; }
/* run it over a signal: each parameter a constant or a function of the sample index; a block of NaN or a hole in the
   input passes through as given */
function runProc(K,sr,x,par,opt){ const p=new K({processorOptions:opt||{}}), N=x.length, y=new Float64Array(N); let ended=-1;
  for(let b=0;b<N;b+=128){ const n=Math.min(128,N-b), xi=new Float32Array(128); let hole=true; for(let i=0;i<n;i++){ xi[i]=x[b+i]; if(x[b+i]!==0) hole=false; }
    const P={}; for(const d of K.parameterDescriptors){ const v=par[d.name]; if(typeof v==='function'){ const a=new Float32Array(128); for(let i=0;i<128;i++) a[i]=v(b+i); P[d.name]=a; } else P[d.name]=new Float32Array([v==null?d.defaultValue:v]); }
    const o=[new Float32Array(128)]; const alive=p.process([(par.holes&&hole)?[]:[xi]],[o],P);
    for(let i=0;i<n;i++) y[b+i]=o[0][i]; if(alive===false&&ended<0) ended=b; }
  return {y,p,ended}; }
function fft(re,im){ const n=re.length; for(let i=1,j=0;i<n;i++){ let bit=n>>1; for(;j&bit;bit>>=1) j^=bit; j^=bit; if(i<j){ let t=re[i]; re[i]=re[j]; re[j]=t; t=im[i]; im[i]=im[j]; im[j]=t; } }
  for(let len=2;len<=n;len<<=1){ const ang=-2*Math.PI/len, wr=Math.cos(ang), wi=Math.sin(ang), h=len>>1;
    for(let i=0;i<n;i+=len){ let cr=1,ci=0; for(let k=0;k<h;k++){ const a=i+k, c=a+h, tr=re[c]*cr-im[c]*ci, ti=re[c]*ci+im[c]*cr; re[c]=re[a]-tr; im[c]=im[a]-ti; re[a]+=tr; im[a]+=ti; const nr=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=nr; } } } }
/* the small-signal frequency response (an impulse of 1e-4, well inside the tanh's linear range): dB at f, and the peak */
function response(K,sr,fc,r,opt){ const N=1<<16, x=new Float64Array(N); x[0]=1e-4;
  const {y}=runProc(K,sr,x,{cutoff:fc,res:r},opt); const re=Float64Array.from(y,v=>v*1e4), im=new Float64Array(N); fft(re,im);
  const mag=k=>20*Math.log10(Math.hypot(re[k],im[k])+1e-30), at=f=>mag(Math.max(1,Math.round(f/sr*N)));
  let pk=-1e9, pf=0; for(let k=1;k<N/2;k++){ const m=mag(k); if(m>pk){ pk=m; pf=k*sr/N; } }
  return {at,pk,pf,dc:at(sr/N)}; }
/* self-oscillation: 5 ms of noise, then a 30 Hz whisper at -160 dB (the voice's oscillator never stops while its record
   plays, and a ladder fed true silence ends itself) -- does it ring on, how loud and at what pitch, 1.2-1.5 s in */
function rings(K,sr,fc,r){ const N=Math.round(sr*1.5), x=new Float64Array(N); let s=1; for(let i=0;i<N;i++) x[i]=1e-8*Math.sin(2*Math.PI*30*i/sr);
  for(let i=0;i<Math.round(sr*.005);i++){ s=(s*1664525+1013904223)>>>0; x[i]=(s/4294967296*2-1)*.5; }
  const {y}=runProc(K,sr,x,{cutoff:fc,res:r},{}), a=Math.round(sr*1.2); let ss=0, zc=0; for(let i=a;i<N;i++){ ss+=y[i]*y[i]; if(i>a&&(y[i-1]<0)!==(y[i]<0)) zc++; }
  return {db:10*Math.log10(ss/(N-a)+1e-30), hz:zc/2/((N-a)/sr)}; }
const sawOf=(sr,f,secs,amp)=>{ const N=Math.round(sr*secs), x=new Float64Array(N), H=Math.floor(sr/2/f); for(let i=0;i<N;i++){ let v=0; const w=2*Math.PI*f*i/sr; for(let n=1;n<=H;n++) v+=((n&1)?1:-1)*Math.sin(n*w)/n; x[i]=amp*2/Math.PI*v; } return x; };
Object.assign(global,{procFrom,runProc,response,rings,sawOf});

eval(js+`;(async function(){
  AC=new Ctx(); CT=()=>AC.currentTime; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  global.setTimeout=()=>0; const warn0=console.warn; console.warn=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(70)+v);
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  const sect=f=>{ try{ return f(); }catch(e){ must('the section ran', false, String(e&&e.stack||e).split(String.fromCharCode(10)).slice(0,2).join(' ').slice(0,140)); } };
  const f1=x=>(x>=0?'+':'')+x.toFixed(1);
  const has=typeof ACID_LADDER_PROCESSOR==='string';
  must('the engine has a 303 filter of its own', has&&typeof ACID_FILTER==='object'&&typeof acidRes==='function', has?'ACID_LADDER_PROCESSOR, ACID_FILTER '+JSON.stringify(typeof ACID_FILTER==='object'?ACID_FILTER:null):'none: the two biquads (wave 1)');
  if(!has){ console.log(''); console.log('  '+(bad||1)+' CHECK(S) FAILED'); process.exit(1); }

  console.log('');
  console.log('1  the processor');
  sect(()=>{ const K=procFrom(ACID_LADDER_PROCESSOR,44100), R={};
    for(const r of [.3,.5,.6,.7,.8,.9,.95]) R[r]=response(K,44100,500,r,{});
    const rs=Object.keys(R).map(Number).sort((a,b)=>a-b), dc=rs.map(r=>R[r].dc), over=rs.map(r=>R[r].pk-R[r].dc);
    P('1  at 500 Hz, resonance '+rs.join(' / '), '');
    P('     the passband (dB)', dc.map(f1).join(' / '));
    P('     the peak over it (dB)', over.map(x=>x.toFixed(1)).join(' / '));
    P('     where the peak sits (x the cutoff)', rs.map(r=>(R[r].pf/500).toFixed(2)).join(' / '));
    must('1  the passband falls as the resonance rises', dc.every((v,i)=>!i||v<dc[i-1])&&dc[0]-dc[dc.length-1]>=3.5, f1(dc[0])+' at .3 to '+f1(dc[dc.length-1])+' dB at .95 (the pair: 0 dB at every Q)');
    must('1  and the peak over it grows', over.every((v,i)=>!i||v>over[i-1])&&over[over.length-1]>=28, over[0].toFixed(1)+' to '+over[over.length-1].toFixed(1)+' dB');
    must('1  the peak near the cutoff', rs.filter(r=>r>=.55).every(r=>R[r].pf>=500*.85&&R[r].pf<=500*1.25), rs.filter(r=>r>=.55).map(r=>Math.round(R[r].pf)).join(', ')+' Hz');
    const sl=R[.7].at(1600)-R[.7].at(3200);
    must('1  above it, the diode ladder\\u2019s slope', sl>=17&&sl<=23, sl.toFixed(1)+' dB an octave from 1.6 to 3.2 kHz (the pair: 27)'); });
  sect(()=>{ const rows=[]; let ok=true, dies=true, lv={}, hz=[];
    for(const sr of [44100,48000,96000]){ const K=procFrom(ACID_LADDER_PROCESSOR,sr);
      for(const fc of [100,500,2000,8000]){ const a=rings(K,sr,fc,.98); if(a.db>-60) dies=false;
        for(const r of [1.05,1.2]){ const o=rings(K,sr,fc,r); (lv[r]=lv[r]||[]).push(o.db); if(fc<=2000) hz.push(o.hz/fc); } } }
    const spread=r=>Math.max(...lv[r])-Math.min(...lv[r]);
    must('1  under resonance 1 it rings out', dies, 'at .98, every cutoff (100 Hz to 8 kHz) and rate');
    must('1  past it, it sings on its own: the same level at every cutoff and rate', lv[1.05].every(x=>x>-15)&&spread(1.05)<=1&&spread(1.2)<=1, 'at 1.05 '+lv[1.05][0].toFixed(1)+' dB rms (spread '+spread(1.05).toFixed(2)+'), at 1.2 '+lv[1.2][0].toFixed(1)+' (spread '+spread(1.2).toFixed(2)+'), at 44.1, 48 and 96 kHz');
    must('1  at 1.19x the cutoff', hz.every(x=>x>1.16&&x<1.22), Math.min(...hz).toFixed(3)+' to '+Math.max(...hz).toFixed(3)+' (up to 2 kHz)'); });
  sect(()=>{ const K=procFrom(ACID_LADDER_PROCESSOR,44100), L=response(K,44100,500,.6,{}), H=response(K,44100,500,.6,{tap:1});
    const lo=H.at(100)-H.at(50), hi=H.at(3200)-H.at(6400);
    must('1  the hollow tap: 6 dB an octave under its peak, 18 over it', lo>=5.5&&lo<=7.5&&hi>=16&&hi<=21, 'up '+lo.toFixed(1)+' dB from 50 to 100 Hz, down '+hi.toFixed(1)+' from 3.2 to 6.4 kHz; its peak at '+Math.round(H.pf)+' Hz, '+(H.pk-H.at(100)).toFixed(1)+' dB over its skirt at 100 Hz (the bandpass on the median note: 24.1)'); });
  sect(()=>{ const K=procFrom(ACID_LADDER_PROCESSOR,48000), x=sawOf(48000,65.4,.5,2);
    const nan=x.slice(); for(let i=0;i<nan.length;i+=97) nan[i]=(i%2)?NaN:Infinity;
    const fin=y=>y.every(Number.isFinite);
    const a=runProc(K,48000,nan,{cutoff:700,res:.9},{}).y, b=runProc(K,48000,x,{cutoff:i=>(i%3?NaN:-50),res:i=>(i%5?99:-1)},{}).y;
    const huge=x.map(v=>v*1e5), c=runProc(K,48000,huge,{cutoff:i=>(i%2?30000:5),res:1.3},{}).y; let pk=0; for(const v of c) pk=Math.max(pk,Math.abs(v));
    must('1  a non-finite input, garbage parameters, a huge input: all finite', fin(a)&&fin(b)&&fin(c)&&pk<1e7, 'NaN and Infinity every 97th sample; cutoff NaN and -50, resonance 99 and -1; a saw at 2e5 -> peak '+pk.toExponential(1));
    const tail=new Float64Array(48000*2); tail.set(x.subarray(0,48000*.3)); const T=runProc(K,48000,tail,{cutoff:150,res:.95,holes:true},{});
    { const Q=new K({processorOptions:{}}); Q.quietMax=Infinity; const o=[new Float32Array(128)], prm={cutoff:new Float32Array([60]),res:new Float32Array([.5])}; let dn=0;
      for(let b=0;b<2400;b++){ const xi=b<100?Float32Array.from(x.subarray((b%60)*128,(b%60)*128+128)):null; Q.process([xi?[xi]:[]],[o],prm);
        for(const v of [Q.s1,Q.s2,Q.s3,Q.s4]) if(v!==0&&Math.abs(v)<1e-20) dn++; }
      must('1  on a long silence its states reach zero, and nothing under 1e-20 is carried', Q.s1===0&&Q.s2===0&&Q.s3===0&&Q.s4===0&&dn===0, 'its own ending held off: after 6 s at 60 Hz, states '+[Q.s1,Q.s2,Q.s3,Q.s4].join(' ')+'; '+dn+' tiny ones carried'); }
    const endedAt=T.ended/48000; must('1  it ends itself a quarter of a second after its input goes quiet', T.ended>0&&Math.abs(endedAt-.3-.25)<.01, 'process() returned false at '+endedAt.toFixed(3)+' s, the input gone at 0.300');
    const W=runProc(K,48000,new Float64Array(48000),{cutoff:500,res:.5,holes:true},{}); must('1  ... but not before it has heard one', W.ended<0, 'a second of nothing before its first note: still running');
    const D=new K({processorOptions:{}}); D.port.onmessage({data:'dispose'}); const o=[new Float32Array(128)];
    must('1  and dispose stops it', D.process([[new Float32Array(128).fill(.5)]],[o],{cutoff:new Float32Array([500]),res:new Float32Array([.5])})===false); });
  sect(()=>{ const sr=48000, K=procFrom(ACID_LADDER_PROCESSOR,sr), x=sawOf(sr,65.4,.2,2), xs=[]; for(let b=0;b<64;b++) xs.push(Float32Array.from(x.subarray(b*128,b*128+128)));
    const cA=[], rA=[]; for(let b=0;b<64;b++){ const c=new Float32Array(128), r=new Float32Array(128); for(let i=0;i<128;i++){ const t=(b*128+i)/sr; c[i]=300+2000*Math.exp(-((t*8)%1)*6); r[i]=.6+.3*Math.sin(t*3); } cA.push(c); rA.push(r); }
    const time=(inp,blocks)=>{ const p=new K({processorOptions:{}}), o=[new Float32Array(128)];
      for(let k=0;k<3000;k++) p.process(inp?[[xs[k&63]]]:[[]],[o],{cutoff:cA[k&63],res:rA[k&63]});
      const t0=process.hrtime.bigint(); for(let k=0;k<blocks;k++) p.process(inp?[[xs[k&63]]]:[[]],[o],{cutoff:cA[k&63],res:rA[k&63]}); return Number(process.hrtime.bigint()-t0)/1e3/blocks; };
    const live=time(true,30000), rest=time(false,30000);
    P('1  microseconds a block at 48 kHz, cutoff and resonance moving every sample', live.toFixed(2)+' ('+(live*sr/128/1e3).toFixed(2)+' ms of the audio thread a second), '+rest.toFixed(2)+' once its voice has gone');
    must('1  well inside the audio thread\\u2019s budget, and next to nothing at rest', live<40&&rest*8<live, 'a block is due every 2.67 ms; the lane guard\\u2019s, for scale: 2.8 (tests/cu-cpu.js)'); });

  console.log('');
  console.log('2  the voice');
  /* a worklet the mock graph can wire, its two params made by this suite's mkParam (and so checked as Chrome checks) */
  let WK=[], mode='ok';
  global.AudioWorkletNode=function(ctx,name,opts){ WK.push({name,opts}); if(mode==='throw') throw new Error('not here');
    const n=node('worklet'); n.port={msgs:[],postMessage(m){ this.msgs.push(m); },close(){}}; n.__name=name; n.__opts=opts;
    if(mode!=='noparams') n.parameters=new Map([['cutoff',strictParam(mkParam('cutoff'))],['res',strictParam(mkParam('res'))]]); else n.parameters={};
    return n; };
  let failModule=false;
  Object.defineProperty(Ctx.prototype,'audioWorklet',{configurable:true,get(){ return {addModule:()=>failModule?Promise.reject(new Error('no module here')):Promise.resolve()}; }});
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  await acidLadderContext(AC).promise;
  const reset=()=>{ state.queued=null; state.slamPending=null; state.inTransition=false; state.commissioning=false; state.closing=false; state.afterBridge=null; state.jamOn=false; state.primary=0; transport.running=true; };
  const code=JSON.parse(atobSafe('eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6MzEzMzcwMDEsInN0eWxlIjoiYWNpZCIsImNhbWVsb3QiOjUsImJwbSI6MTMwLCJlbmVyZ3kiOjd9LCJvcHRpb25zIjp7fSwicm9vbSI6eyJicmVhayI6InBlbmRpbmciLCJzcGVlY2giOiJwZW5kaW5nIiwidm94IjoicGVuZGluZyIsInNwb2tlbiI6InBlbmRpbmcifX0sInNvdXJjZXMiOnt9LCJjb3JwdXMiOiI3OGpzIn0='));
  function atobSafe(b){ return Buffer.from(b,'base64').toString(); }
  const acidBp=composeTrack({musicRecipe:code});   /* acid 31337001 (fixes-v1.489-ab), the hollow colour */
  let acidLp=null; for(let i=0;i<200&&!acidLp;i++){ const t=composeTrack({seed:(i*7919+31)>>>0,style:'acid',camelot:1+(i%12),bpm:130,energy:7}); if(t.voice.bass.model==='303'&&t.voice.bass.color!=='bp'&&t.acidRide) acidLp=t; }
  function play(tr,from,bars){ const d=decks[0]; reset(); loadDeck(0,tr); transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; d.xGain=1; d.step=from*16; d.barCache={bar:-1};
    const sd=60/tr.bpm/4, n=bars*16; let V=null;
    for(let k=0;k<n;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } if(d.audio.acid) V=d.audio.acid; AC.currentTime+=sd; if(k%16===15) fireEnded(); }
    return {d,V}; }
  const refused0=MOCK_REFUSED.n;
  sect(()=>{ const pkL=autoGainSection(acidLp), {V}=play(acidLp,pkL.at,4), L=V&&V.lad;
    must('2  an acid record builds one ladder for its 303, and no biquads', !!(L&&L.node&&L.node.__name==='endless-acid-ladder-1490'&&!V.f&&!V.f2), L&&L.node?('a '+L.node.__name+' node; biquads: '+(V.f?'yes':'none')):'the biquads (wave 1)');
    must('2  ... and through the scheduler, every call on its params is one Chrome accepts', !!L&&L.res.ev.length>8&&MOCK_REFUSED.n===refused0, (L?L.res.ev.length+' calls on its resonance, '+L.cut.ev.length+' on its cutoff over four bars of its peak, ':'')+(MOCK_REFUSED.n-refused0)+' refused'); });
  sect(()=>{ const pkB=autoGainSection(acidBp), {V}=play(acidBp,pkB.at,pkB.sec.b), L=V&&V.lad;
    const rv=L?L.res.ev.filter(e=>e[0]==='setTargetAtTime').map(e=>e[1]).sort((a,b)=>a-b):[], cv=L?L.cut.ev.filter(e=>e[0]==='setTargetAtTime').map(e=>e[1]):[];
    const med=rv.length?rv[Math.floor(rv.length/2)]:NaN, top=rv.length?rv[rv.length-1]:NaN;
    must('2  over a ride, the resonance follows the notes: moderate in the middle, past 1 at the top', rv.length>50&&med>=.4&&med<=.8&&top>1, rv.length+' notes of acid 31337001\\u2019s first peak ('+pkB.sec.b+' bars): median '+med.toFixed(2)+', top '+top.toFixed(2)+' (the ride\\u2019s last bars)');
    must('2  and its cutoff is the squelch the biquads had', cv.length>50&&cv.every(c=>c>=80&&c<=9000), Math.round(Math.min(...cv))+' to '+Math.round(Math.max(...cv))+' Hz');
    must('2  with every call on the ladder\\u2019s params accepted', MOCK_REFUSED.n===refused0, (MOCK_REFUSED.n-refused0)+' refused'); });
  sect(()=>{ const {V}=play(acidBp,24,4), L=V&&V.lad;
    must('2  the hollow colour plays the ladder\\u2019s hollow tap', !!(L&&L.node&&L.node.__opts.processorOptions.tap===1&&!V.f), L&&L.node?'tap '+L.node.__opts.processorOptions.tap+', gain '+L.node.__opts.processorOptions.gain:'the bandpass (wave 1)');
    ACID_FILTER.hollow=false; const {V:V2}=play(acidBp,24,4); ACID_FILTER.hollow=true;
    must('2  and ACID_FILTER.hollow off gives it back its bandpass', !!(V2&&V2.f&&V2.f.type==='bandpass'&&!V2.lad), V2&&V2.f?'a '+V2.f.type+' into a '+V2.f2.type:'?'); });
  /* the same eight notes on the voice, three ways: the switch off on a context that has the ladder, and a context with none */
  const notes=tr=>{ const vb=Object.assign({},tr.voice.bass,{acc:false,slide:false,tieOut:false}), out=[]; for(let i=0;i<8;i++) out.push([.2+i*.11,36+(i%3)*7,.09,.6+.05*(i%4),900+i*300,Object.assign({},vb,{acc:i%3===0,slide:i===5})]); return out; };
  const voiceLog=(ctx,tr)=>{ const dk={i:0,audio:{pump:ctx.createGain()},track:tr}; const prev=AC; AC=ctx; let V; try{ let last=null; for(const [t,m,du,v,c,vc] of notes(tr)){ play303(dk,t,m,du,v,c,vc,null,last); last=m; } V=dk.audio.acid; } finally{ AC=prev; }
    const ps=V?[].concat(V.f?[V.f.frequency,V.f2.frequency,V.f.Q,V.f.type,V.f2.type]:[],[V.vca.gain],V.oscs.map(o=>o.frequency)):[];
    return {V,log:JSON.stringify(ps.map(p=>typeof p==='string'?p:p.ev))}; };
  sect(()=>{ ACID_FILTER.ladder=false; const off=voiceLog(new Ctx(),acidLp); ACID_FILTER.ladder=true;
    const C2=new Ctx(); Object.defineProperty(C2,'audioWorklet',{value:undefined}); const none=voiceLog(C2,acidLp);
    must('2  ACID_FILTER.ladder off: wave 1\\u2019s biquads', !!(off.V&&off.V.f&&off.V.f2&&!off.V.lad&&off.V.f.type==='lowpass'), off.V&&off.V.f?'a '+off.V.f.type+' into a '+off.V.f2.type+', no worklet':'?');
    must('2  ... writing what a context with no worklet writes, call for call', off.log===none.log&&off.log.length>200, (off.log===none.log?'the same':'they differ')+': '+off.log.length+' characters of automation on the filters, the VCA and the oscillator'); });
  /* a voice built while the module loads, on an offline context: the biquads now, the ladder before the render starts */
  await (async()=>{ try{
    const oc=new OfflineAudioContext(2,44100,44100), prev=AC; AC=oc; let dk;
    try{ dk={i:0,audio:{pump:oc.createGain()},track:acidLp}; let last=null; for(const [t,m,du,v,c,vc] of notes(acidLp)){ play303(dk,t,m,du,v,c,vc,null,last); last=m; } } finally{ AC=prev; }
    const V=dk.audio.acid, waited=!!(V&&V.lad&&V.lad.waiting&&V.f), kept=waited?V.lad.cut.log.length+' cutoff and '+V.lad.res.log.length+' resonance calls':'';
    await oc.startRendering();
    const ready=new OfflineAudioContext(2,44100,44100); await acidLadderContext(ready).promise; AC=ready; let dk2;
    try{ dk2={i:0,audio:{pump:ready.createGain()},track:acidLp}; let last=null; for(const [t,m,du,v,c,vc] of notes(acidLp)){ play303(dk2,t,m,du,v,c,vc,null,last); last=m; } } finally{ AC=prev; }
    const V2=dk2.audio.acid, same=!!(V.lad&&V.lad.node&&V2.lad&&V2.lad.node)&&JSON.stringify([V.lad.cut.ev,V.lad.res.ev])===JSON.stringify([V2.lad.cut.ev,V2.lad.res.ev]);
    must('2  built while the module loads: the biquads, its ladder automation kept', waited, waited?'the voice plays the biquads and keeps '+kept:'?');
    must('2  ... and on the ladder before the offline render starts, with a ready voice\\u2019s automation', !!(V.lad&&V.lad.node&&!V.f&&same), V.lad&&V.lad.node?(same?'the same calls, in the same order':'the calls differ'):'still on the biquads');
  }catch(e){ must('the offline section ran', false, String(e&&e.message||e)); } })();
  await (async()=>{ try{
    const C3=new Ctx(), prev=AC; AC=C3; let dk;
    try{ dk={i:0,audio:{pump:C3.createGain()},track:acidLp}; const vb=Object.assign({},acidLp.voice.bass,{acc:false,slide:false,tieOut:false}); play303(dk,.05,36,.1,.7,900,vb,null,null); C3.currentTime=1; } finally{ AC=prev; }
    await acidLadderContext(C3).promise; await Promise.resolve(); await Promise.resolve();
    const V=dk.audio.acid; must('2  live, a voice whose first note has sounded stays on the biquads', !!(V&&V.f&&!V.lad), V&&V.f?'its record plays out on them':'it moved under a sounding note');
  }catch(e){ must('the live section ran', false, String(e&&e.message||e)); } })();
  await (async()=>{ try{
    const sw0=Object.keys(globalThis.__SWALLOWED||{}).length;
    failModule=true; const C4=new Ctx(); const I4=acidLadderContext(C4); await I4.promise; failModule=false;
    const prev=AC; AC=C4; let dk; try{ dk={i:0,audio:{pump:C4.createGain()},track:acidLp}; play303(dk,.05,36,.1,.7,900,Object.assign({},acidLp.voice.bass,{acc:false,slide:false,tieOut:false}),null,null); } finally{ AC=prev; }
    const V=dk.audio.acid, said=!!(globalThis.__SWALLOWED&&globalThis.__SWALLOWED["the 303's ladder: its worklet module"]);
    must('2  a module that fails: the biquads, and the failure is reported', I4.failed&&!!(V&&V.f&&!V.lad)&&said, 'failed '+I4.failed+', reported '+said);
    mode='noparams'; const C5=new Ctx(); await acidLadderContext(C5).promise; WK=[]; AC=C5; let dk5, dk6;
    try{ dk5={i:0,audio:{pump:C5.createGain()},track:acidLp}; play303(dk5,.05,36,.1,.7,900,Object.assign({},acidLp.voice.bass,{acc:false,slide:false,tieOut:false}),null,null);
      dk6={i:1,audio:{pump:C5.createGain()},track:acidBp}; play303(dk6,.05,36,.1,.7,900,Object.assign({},acidBp.voice.bass,{acc:false,slide:false,tieOut:false}),null,null); } finally{ AC=prev; mode='ok'; }
    must('2  a worklet node without its params: the biquads, and the context stops trying', !!(dk5.audio.acid.f&&!dk5.audio.acid.lad&&dk6.audio.acid.f&&WK.length===1), WK.length+' node(s) asked for over two voices');
  }catch(e){ must('the failure section ran', false, String(e&&e.message||e)); } })();
  sect(()=>{ const {d,V}=play(acidLp,24,1), L=V&&V.lad, LI=acidLadderContext(AC), sw0=(globalThis.__SWALLOWED||{});
    const had=!!(L&&L.node&&typeof L.node.onprocessorerror==='function'); if(had) L.node.onprocessorerror(new Error('a planted processor error'));
    const said=!!(globalThis.__SWALLOWED&&Object.keys(globalThis.__SWALLOWED).some(k=>/its processor failed/.test(k)));
    const let9=d.audio.acid===null; const {V:V2}=play(acidLp,25,1);
    must('2  a processor that throws: reported, the voice lets go, the next note is on the biquads', had&&said&&let9&&!!(V2&&V2.f&&!V2.lad)&&LI.failed, had?('reported '+said+', the voice let go '+let9+', then '+(V2&&V2.f?'the biquads':'?')):'no error handler on the node');
    LI.failed=false; });
  sect(()=>{ const {d,V}=play(acidLp,24,2), L=V&&V.lad, vcaOut=()=>{ const o=OUT.get(V.vca.__id); return o?o.size:0; };
    const before=vcaOut(); endTrack(d,AC.currentTime); AC.currentTime+=1; fireEnded(); AC.currentTime+=1; fireEnded();
    const nodeOut=L&&L.node?(OUT.get(L.node.__id)||new Set()).size:-1;
    must('2  when the record ends the ladder goes with its voice', !!L&&before>0&&vcaOut()===0&&nodeOut===0, 'the VCA wired to '+before+' node(s) while it played, '+vcaOut()+' after; the ladder to '+nodeOut); });

  console.warn=warn0;
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
