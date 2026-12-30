/* @serial: this suite times the lane guard's processor, so the runner gives it the machine to itself. */
/* v1.481 -- WHAT THE MACHINE DOES WHEN NOTHING IS HEARD.
   From a listener's report ("it sounds fantastic now, but I have a feeling that it is very CPU intensive"). The scan
   found no runaway, but a set of things that went on working after their work was done. None of them is heard, and
   none of the fixes changes a sample of what is:

   1  THE LANE GUARD'S PROCESSOR, A TWENTIETH OF THE WORK. Four of them run in every set (the chord and pad lanes of
      both decks). Each sample read its input through an optional chain and took two remainders of a sample count that
      grew all night; silence cost as much as music. The output must be v1.480's to the bit -- the v1.480 processor is
      kept below, verbatim, as the oracle.
   2  A DECK THAT HAS FINISHED SLEEPS. A worklet's output is never silence to the browser, and an echo loop that still
      feeds itself never goes quiet, so a deck whose record had ended went on processing its pad chain, its halls and
      six echo loops. Once its fader is shut the guards are unplugged and the loops' feedback rested at zero; the next
      record wakes them where they were. A lane the record does not use is not woken.
   3  A DECK SLEEPS UNTIL ITS FIRST RECORD: deck B waited a whole record, awake, for its first.
   4  THE SPEECH AND THE REVERSED PERFORMANCE GO WITH THEIR RECORD (the speech cache kept a 590 MB address for an hour).
   5  THE PAINT LOOP RESTS WHEN THE PICTURE DOES: a paused spectrum, a still arrangement.
   6  THE BED'S LOOP CROSSFADE COPIES IN ONE BLOCK, THE PERFORMANCE READOUT SORTS IN NATIVE CODE -- same results.
   (The meters' resting level is tests/ao-meter-writes.js.) */
require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

/* a worklet the mock graph can wire: a node like any other, with a port that remembers what it was told */
global.AudioWorkletNode=function(ctx,name,opts){ const n=node('worklet'); n.port={msgs:[],postMessage(m){ this.msgs.push(m); },close(){}}; return n; };
Object.defineProperty(Ctx.prototype,'audioWorklet',{configurable:true,get(){ return {addModule:()=>Promise.resolve()}; }});

/* THE ORACLE: the v1.480 processor, verbatim from that build's index.html */
const V1480_GUARD=`
class EndlessPeakGuard extends AudioWorkletProcessor {
 constructor(options){super();const o=options.processorOptions||{};
  this.limit=o.ceiling||.95;this.look=Math.ceil(sampleRate*.006);this.size=this.look+2;
  this.rings=[new Float32Array(this.size),new Float32Array(this.size)];
  this.qv=new Float32Array(this.size);this.qn=new Float64Array(this.size);this.head=0;this.tail=0;this.n=0;
  this.gain=1;this.attack=Math.exp(-1/(sampleRate*.0004));this.release=Math.exp(-1/(sampleRate*.35));this.hold=0;this.alive=true;
  this.port.onmessage=e=>{if(e.data==='dispose')this.alive=false;};
 }
 process(inputs,outputs){const input=inputs[0]||[],out=outputs[0];if(!this.alive)return false;
  for(let i=0;i<out[0].length;i++,this.n++){
   const n=this.n,pos=n%this.size;let peak=0;
   for(let c=0;c<2;c++){let x=(input[c]||input[0])?.[i]||0;if(!Number.isFinite(x))x=0;this.rings[c][pos]=x;peak=Math.max(peak,Math.abs(x));}
   while(this.head!==this.tail&&this.qn[this.head]<n-this.look)this.head=(this.head+1)%this.size;
   while(this.head!==this.tail){const back=(this.tail+this.size-1)%this.size;if(this.qv[back]>peak)break;this.tail=back;}
   this.qv[this.tail]=peak;this.qn[this.tail]=n;this.tail=(this.tail+1)%this.size;
   const target=Math.min(1,this.limit*.995/Math.max(1e-12,this.qv[this.head]));
   if(target<this.gain){this.gain=target+this.attack*(this.gain-target);this.hold=Math.ceil(sampleRate*.04);}
   else if(this.hold>0)this.hold--;else this.gain=target+this.release*(this.gain-target);
   const read=(n-this.look+this.size)%this.size;let delayedPeak=0;
   if(n>=this.look)for(let c=0;c<2;c++)delayedPeak=Math.max(delayedPeak,Math.abs(this.rings[c][read]));
   if(delayedPeak*this.gain>this.limit)this.gain=this.limit/delayedPeak;
   for(let c=0;c<out.length;c++)out[c][i]=n>=this.look?this.rings[Math.min(c,1)][read]*this.gain:0;
  }return true;
 }
}
registerProcessor('endless-clean-guard-1351',EndlessPeakGuard);`;
/* a processor class out of its source, the way an AudioWorkletGlobalScope would make it */
function procFrom(src,sr){
  let K=null;
  class AWP{ constructor(){ this.port={onmessage:null,postMessage(){}}; } }
  new Function('AudioWorkletProcessor','registerProcessor','sampleRate',src)(AWP,(name,k)=>{ K=k; },sr);
  return K;
}
/* the two processors fed the same blocks; every output sample compared with Object.is (so -0 and NaN count) */
function sameToTheBit(SRC,sr,blocks,gen,opt){
  opt=opt||{}; const O=procFrom(V1480_GUARD,sr), F=procFrom(SRC,sr);
  const a=new O({processorOptions:{ceiling:.95}}), b=new F({processorOptions:{ceiling:.95}});
  if(opt.at!=null){ a.n=opt.at; b.n=opt.at; b.pos=opt.at%b.size; }   // the same moment of a long night, for both
  const chOut=opt.chOut||2; let diff=0,total=0,first=null;
  for(let k=0;k<blocks;k++){
    const inp=gen(k), oa=[...Array(chOut)].map(()=>new Float32Array(128)), ob=[...Array(chOut)].map(()=>new Float32Array(128));
    a.process([inp],[oa]); b.process([inp],[ob]);
    for(let c=0;c<chOut;c++) for(let i=0;i<128;i++){ total++; if(!Object.is(oa[c][i],ob[c][i])){ diff++; if(!first) first=[k,c,i,oa[c][i],ob[c][i]]; } }
  }
  return {diff,total,first};
}
function checkProcessor(SRC,must,P){
  let s=12345; const rnd=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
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
    'a denormal tail':       k=>mk(()=>k<100?(rnd()*2-1)*1e-30:0),
  };
  let diff=0,total=0,worst='';
  for(const [name,g] of Object.entries(scen)) for(const sr of [44100,48000]){ const r=sameToTheBit(SRC,sr,1200,g); diff+=r.diff; total+=r.total; if(r.diff&&!worst) worst=name+' at '+sr+': '+JSON.stringify(r.first); }
  must('1  the same output, to the bit, as v1.480', diff===0, diff?worst:(total.toLocaleString('en')+' samples over nine signals at 44.1 and 48 kHz'));
  { const r=sameToTheBit(SRC,48000,1500,k=>mk(()=>(rnd()*2-1)*(k%300<20?2:.4)),{at:2**30+777});
    must('1  and on the far side of 2^30 samples (6.2 hours at 48 kHz)', r.diff===0, r.diff?JSON.stringify(r.first):r.total.toLocaleString('en')+' samples'); }
  { const r=sameToTheBit(SRC,44100,600,k=>mk(()=>(rnd()*2-1)*.7),{chOut:4});
    must('1  four output channels, the extras copying the right', r.diff===0, r.diff?JSON.stringify(r.first):''); }
  /* 'reset' (a guard woken after a sleep) leaves it as a fresh one: the last record's last 6 ms are not the next one's first */
  { const F=procFrom(SRC,44100), a=new F({processorOptions:{ceiling:.95}}), fresh=new F({processorOptions:{ceiling:.95}});
    for(let k=0;k<400;k++) a.process([mk(()=>(rnd()*2-1)*2)],[[new Float32Array(128),new Float32Array(128)]]);
    a.port.onmessage({data:'reset'});
    let d=0; for(let k=0;k<400;k++){ const inp=mk(()=>(rnd()*2-1)*1.4), oa=[new Float32Array(128),new Float32Array(128)], ob=[new Float32Array(128),new Float32Array(128)];
      a.process([inp],[oa]); fresh.process([inp],[ob]); for(let c=0;c<2;c++) for(let i=0;i<128;i++) if(!Object.is(oa[c][i],ob[c][i])) d++; }
    must('1  a guard told to reset plays on exactly as a fresh one', d===0, d?d+' samples differ':'after 400 blocks of overs'); }
  { const F=procFrom(SRC,44100), a=new F({processorOptions:{ceiling:.95}}); a.port.onmessage({data:'dispose'});
    must('1  and one told to dispose stops', a.process([mk(()=>.5)],[[new Float32Array(128),new Float32Array(128)]])===false); }
  /* the cost, as a ratio in one process (both are slowed alike by whatever else the machine is doing) */
  { const time=(K,inp,blocks)=>{ const g=new K({processorOptions:{ceiling:.95}}), o=[new Float32Array(128),new Float32Array(128)];
      for(let k=0;k<2000;k++) g.process([inp],[o]);   // warm the JIT
      const t0=process.hrtime.bigint(); for(let k=0;k<blocks;k++) g.process([inp],[o]); return Number(process.hrtime.bigint()-t0)/1e3/blocks; };
    const O=procFrom(V1480_GUARD,48000), F=procFrom(SRC,48000), sig=mk(()=>(rnd()*2-1)*.5), zero=mk(()=>0);
    const os=time(O,sig,20000), fs=time(F,sig,20000), oz=time(O,zero,20000), fz=time(F,zero,20000);
    P('1  microseconds a block, v1.480 -> v1.481', 'music '+os.toFixed(1)+' -> '+fs.toFixed(1)+'   silence '+oz.toFixed(1)+' -> '+fz.toFixed(1));
    must('1  at least five times less work on music, twenty on silence', os/fs>=5&&oz/fz>=20, (os/fs).toFixed(1)+'x and '+(oz/fz).toFixed(1)+'x'); }
}

eval(js+`;(async function(){
  AC=new Ctx(); CT=()=>AC.currentTime; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  const settle=s=>{ AC.currentTime+=s; fireEnded(); };

  console.log('1  the lane guard');
  checkProcessor(CLEAN_GUARD_PROCESSOR,must,P);

  console.log('');
  console.log('2  a deck that has finished sleeps');
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  await cleanAudioReady(AC);
  const d=decks[0], A=d.audio, G=[A.cGuard,A.padGuard];
  const edgeOn=g=>{ const o=OUT.get(g.node.__id); return !!o&&[...o].some(e=>e[1]===g.wet.__id); };
  must('2  both lane guards are the lookahead limiter, plugged in', G.every(g=>g.mode==='linked lookahead'&&g.gate&&g.gate.on&&edgeOn(g)), G.map(g=>g.mode).join(', '));
  /* a record with a pad, and one with no pad, no arp, no steel and no modular */
  let withPad=null, bare=null;
  for(let i=0;i<400&&!(withPad&&bare);i++){ const st=['deep minimal','tech house','dub techno','deep house','minimal','progressive'][i%6];
    let t=null; try{ t=composeTrack({seed:(i*2654435761+77)>>>0,style:st,camelot:5+(i%3),bpm:124,energy:3+(i%5)}); }catch(e){ continue; }
    if(!t) continue;
    if(!withPad&&t.pad&&t.arp) withPad=t; else if(!bare&&!t.pad&&!t.arp&&!t.steel&&!t.modular) bare=t; }
  must('2  (found a record with a pad and an arp, and one with neither)', !!(withPad&&bare), (withPad?withPad.genre:'none')+' / '+(bare?bare.genre:'none'));
  const fbs=()=>{ const F=deckLoopFbs(A), o={}; for(const k in F) o[k]=F[k]?F[k].gain.value:null; return o; };
  const show=o=>Object.keys(o).map(k=>k+' '+(o[k]==null?'-':(+o[k]).toFixed(2))).join(', ');
  state.primary=1; state.inTransition=false; state.slamPending=null;
  loadDeck(0,withPad); settle(1);
  const playing=fbs();
  must('2  a record with a pad plays through both guards', G.every(g=>!g.asleep&&g.gate.on), show(playing));
  endTrack(d,NOW());
  must('2  when it ends, both guards are told to sleep', G.every(g=>g.asleep));
  must('2  and every echo loop rests at zero', Object.values(fbs()).every(v=>v==null||v===0), show(fbs()));
  must('2  but the guards stay plugged in while the fader closes', G.every(g=>g.gate.on), 'the tail of the last bar still passes through them');
  settle(DECK_SLEEP_AFTER+.5);
  must('2  and are unplugged once it has', G.every(g=>!g.gate.on&&!edgeOn(g)), 'nothing pulls them, so they do not run');
  const msg0=G.map(g=>g.node.port.msgs.length);
  loadDeck(0,withPad); settle(1);
  must('2  the next record wakes them', G.every(g=>!g.asleep&&g.gate.on&&edgeOn(g)));
  must('2  and empties their lookahead', G.every((g,i)=>g.node.port.msgs.slice(msg0[i]).includes('reset')));
  const woken=fbs();
  must('2  the loops ring again, as they did', ['cpp','vpp','padPP','app'].every(k=>woken[k]>0), show(woken));
  endTrack(d,NOW()); settle(DECK_SLEEP_AFTER+.5);
  loadDeck(0,bare); settle(1);
  const B=fbs();
  must('2  a record with no pad leaves the pad guard asleep', A.padGuard.asleep&&!A.padGuard.gate.on&&!A.cGuard.asleep&&A.cGuard.gate.on);
  must('2  and the pad, arp and modular echoes at rest', B.padPP===0&&B.app===0&&B.mpp2===0&&B.cpp>0&&B.vpp>0, show(B));
  /* and a few bars of the record do not wake them by the back door */
  transport.running=true; transport.bpm=bare.bpm; transport.targetBpm=bare.bpm; transport.nextT=NOW()+.05; d.xGain=1;
  for(let k=0;k<400;k++){ AC.currentTime+=.025; try{ tick(); }catch(e){} if(k%40===39) fireEnded(); }
  transport.running=false;
  const B2=fbs();
  must('2  ...nor do eight bars of it', B2.padPP===0&&B2.app===0&&B2.mpp2===0&&A.padGuard.asleep, show(B2));
  /* what the record left playing stops at the sleep -- never later than it would have, and the sources of the deck itself never */
  { const r=d._resources, own=[...r.persist], T9=NOW();
    let held=null, short=null, open=null;
    withDeckAudio(r,()=>{ held=AC.createOscillator(); held.start(T9); held.stop(T9+30); short=AC.createOscillator(); short.start(T9); short.stop(T9+.5); open=AC.createOscillator(); open.start(T9); });
    const live=[...r.sources].filter(s=>!r.persist.has(s));
    endTrack(d,T9);
    const stopOf=s=>META.get(s).stop, T=T9+DECK_SLEEP_AFTER;
    must('2  what the record left playing stops at the sleep', stopOf(held)===T&&stopOf(open)===T&&live.length>3&&live.every(s=>stopOf(s)!=null&&stopOf(s)<=T+1e-9),
         live.length+' of its sources still sounding at its end, a 30 s note and one never stopped among them');
    must('2  never later than it would have stopped itself', stopOf(short)===T9+.5);
    must('2  and the sources of the deck itself are left running', own.length>0&&own.every(s=>stopOf(s)==null), own.length+' of them: the vinyl bed, the LFOs, the sweeps, the layers');
    settle(DECK_SLEEP_AFTER+.5); }

  console.log('');
  console.log('3  a deck sleeps until its first record');
  { let err=null; try{ state.resume=null; start(); }catch(e){ err=String(e&&e.message||e); }
    await cleanAudioReady(AC);
    const a0=decks[0].audio, a1=decks[1].audio;
    must('3  the set starts (in the mock page)', !err, err||'');
    must('3  deck A, playing the first record, is awake', !a0.cGuard.asleep&&(!decks[0].track||!decks[0].track.pad||!a0.padGuard.asleep));
    must('3  deck B, with nothing on it, sleeps', a1.cGuard.asleep&&a1.padGuard.asleep&&Object.values(deckLoopFbs(a1)).every(fb=>!fb||fb.gain.value===0),
         'guards asleep, loops at rest, until the first blend loads it');
    transport.running=false; try{ stopClock(); }catch(e){} }

  console.log('');
  console.log('4  what a record leaves behind');
  { initAudio(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); await cleanAudioReady(AC);
    state.primary=1; state.inTransition=false; state.slamPending=null;
    const dA=decks[0], dB=decks[1], buf=mkBuf(2,8,44100), nm='An Address.wav';
    SPEECH.cache[nm]=buf; SPEECH.order=[nm];
    loadDeck(0,withPad); dA.speech={buf,name:nm,pos:0}; dB.speech=null;
    withPad._musicDerived={reverse:{},reverseBuf:mkBuf(2,8,44100)};
    endTrack(dA,NOW());
    must('4  the speech is dropped from the cache with its record', !(nm in SPEECH.cache)&&SPEECH.order.indexOf(nm)<0, 'v1.480 kept it until the next speech record, one in twenty');
    must('4  and so is the reversed copy of the performance', withPad._musicDerived===null);
    SPEECH.cache[nm]=buf; SPEECH.order=[nm];
    loadDeck(0,withPad); dA.speech={buf,name:nm,pos:0}; dB.speech={buf,name:nm,pos:3};
    endTrack(dA,NOW());
    must('4  but a speech the other deck is still speaking is kept', SPEECH.cache[nm]===buf); }

  console.log('');
  console.log('5  the paint loop rests when the picture does');
  { const cv=$('#spectrum'); let calls=0; cv.getContext=()=>new Proxy({},{get:()=>()=>{ calls++; },set:()=>true});
    specA.dl.fill(220); specA.dr.fill(160);
    const per=[]; for(let f=0;f<60;f++){ calls=0; drawSpectrum(true); per.push(calls); }
    const lastDraw=per.reduce((m,c,i)=>c?i:m,-1);
    let v9=220,n9=0; while(v9){ v9=(v9*.86)|0; n9++; }   // the frames the decay takes to reach zero: each of them draws, the first at zero included
    must('5  a paused spectrum sinks to zero, then stops drawing', per.slice(0,n9).every(c=>c>0)&&per.slice(n9).every(c=>c===0),
         'drew '+(lastDraw+1)+' frames of 60 (v1.480: all 60, forever)');
    CVW.set(cv,(CVW.get(cv)||600)+100); calls=0; drawSpectrum(true); const r1=calls; calls=0; drawSpectrum(true);
    must('5  a resize draws the resting picture once', r1>0&&calls===0);
    calls=0; drawSpectrum(false); must('5  and playing draws every frame', calls>0); }
  { const cv=$('#arrCv'); cv.clientWidth=1200; let calls=0; cv.getContext=()=>new Proxy({},{get:()=>()=>{ calls++; },set:()=>true});
    UIX.bv=null; ARRX.on=false; ARRX.fold=null; loadDeck(0,withPad); const dd=decks[0]; dd.step=64;
    calls=0; drawArrangement(dd); const a1=calls; calls=0; drawArrangement(dd); const a2=calls; dd.step+=1; calls=0; drawArrangement(dd); const a3=calls;
    must('5  a still arrangement is not redrawn', a1>0&&a2===0&&a3>0, 'drawn, skipped, drawn again when the playhead moved'); }

  console.log('');
  console.log('6  the same results, cheaper');
  { const mkReal=(c,l,r)=>{ const ch=[...Array(c)].map(()=>new Float32Array(l)); return {numberOfChannels:c,length:l,sampleRate:r,duration:l/r,getChannelData:i=>ch[i]}; };
    const cb=AC.createBuffer; AC.createBuffer=mkReal;
    let s9=99; const r9=()=>{ s9=(s9*1664525+1013904223)>>>0; return s9/4294967296*2-1; };
    const L=44100*20, inb=mkReal(2,L,44100); for(let c=0;c<2;c++){ const a=inb.getChannelData(c); for(let i=0;i<L;i++) a[i]=r9()*.5; }
    const out=bakeLoopXfade(inb); AC.createBuffer=cb;
    const xs=Math.floor(Math.min(4,inb.duration*.25)*44100), Lp=L-xs; let diff=0;
    for(let c=0;c<2;c++){ const a=inb.getChannelData(c), o=out.getChannelData(c), ref=new Float32Array(Lp);
      for(let i=0;i<xs;i++){ const w=i/xs; ref[i]=a[i]*Math.sin(w*Math.PI/2)+a[L-xs+i]*Math.cos(w*Math.PI/2); }
      for(let i=xs;i<Lp;i++) ref[i]=a[i];
      for(let i=0;i<Lp;i++) if(!Object.is(ref[i],o[i])) diff++; }
    must('6  the bed loop crossfade is the same buffer', out.length===Lp&&diff===0, diff?diff+' samples differ':Lp.toLocaleString('en')+' samples a channel'); }
  { const sv=PERF.n; PERF.n=3000; let s9=7; for(let i=0;i<4096;i++){ s9=(s9*1664525+1013904223)>>>0; PERF.late[i]=Math.round(s9/4294967296*200)/1000; }
    const before=PERF.late.slice(), ref=p=>Array.prototype.slice.call(PERF.late,0,3000).sort((x,y)=>x-y)[Math.min(2999,Math.floor(p*3000))];
    const ok=[.5,.95,.99].every(p=>perfPct(PERF.late,p)===ref(p)), same=PERF.late.every((v,i)=>Object.is(v,before[i]));
    must('6  the timing readout reads the same percentiles', ok&&same, 'p50/p95/p99, and the window it reads is left in order');
    PERF.n=sv; }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  THREW '+(e&&e.stack||e)); process.exit(1); });`);
