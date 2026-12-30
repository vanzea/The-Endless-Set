require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE BUS, THE TRIM AND THE FIELD, AS WIRED (review-v1.488.md, S1, S3, S4; tests/sound/st- and su- listen).
   S1: every bus shaper was driven by the sub -- the producers' chains left products 7.5-11 dB under the music at 500 Hz-
   2 kHz, and the finisher's transformer, behind +10.5 dB of make-up, was the output's limiter. S3: the trim had no term
   for the punch and glue chains, which S1 changed. S4: the pad's widener folded to mono 1.6-2.5 dB down, the chords sat
   dead centre, a third of records put perc 1 and perc 3 within 0.1 of the centre, and the master echo bounced the
   whole mix from side to side -- in a throw, the kick and the sub with it.
     1  the transformer is driven half as hard, with the same small-signal gain;
     2  a true-peak limiter sits between the volume and the clip guard, and on a tone whose peaks fall between the samples
        (a quarter of the sample rate, 45 degrees off: the samples 3 dB under the true peak) it holds the true peak at
        its ceiling, where the lane guard's sample-peak limiter, seeing only the samples, lets it 1.3 dB over;
     3  the producer's punch clip and the deck saturator are driven 6 dB less, each with its small-signal level held;
     4  the trim reads the punch chain: the same record through punch and through clean is estimated 0.9 LU apart;
     5  the pad widener's side and its LFO never pass 1.4 together, and its output is lifted to keep the pad's level;
     6  the chords have a stereo early reflection, from above 200 Hz, one tap each side, into the deck with the chords;
     7  a percussion voice is never nearer the centre than 0.2, on its own side;
     8  the master echo is fed from above 200 Hz (two sections), so its repeats leave the low end in the middle. */
eval(js+`;(function(){
  const BYID=new Map();
  for(const m of ['createGain','createBiquadFilter','createDelay','createWaveShaper','createChannelMerger','createDynamicsCompressor']){
    const f0=Ctx.prototype[m]; Ctx.prototype[m]=function(){ const n=f0.apply(this,arguments); BYID.set(n.__id,n); return n; }; }
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(62)+v);
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const db=x=>20*Math.log10(Math.max(1e-12,Math.abs(x)));
  const to=(a)=>[...(OUT.get(a.__id)||[])].map(e=>BYID.get(e[1])).filter(Boolean);
  const curveAt=(C,u)=>{ const n=C.length, v=(u+1)*.5*(n-1), k=Math.max(0,Math.min(n-2,Math.floor(v))), f=v-k; return C[k]*(1-f)+C[k+1]*f; };

  console.log('1  the transformer');
  { const C=imcShapers.xf.curve, n=C.length, d=2/(n-1), slope=(curveAt(C,d)-curveAt(C,-d))/(2*d)/3, full=curveAt(C,1/3);
    const k=1.15,b=.06, ref=k*(1-Math.tanh(k*b)**2), wave1=Math.tanh(k*(1+b))-Math.tanh(k*b);
    must('1  the same small-signal gain', Math.abs(slope/ref-1)<.01, slope.toFixed(3)+' (wave 1: '+ref.toFixed(3)+')');
    must('1  ... and a full-scale input squashed less', full>wave1*1.1, 'out at 0 dBFS in: '+full.toFixed(3)+' (wave 1: '+wave1.toFixed(3)+')'); }

  console.log('');
  console.log('2  the output limiter');
  { const mg=typeof masterGuard!=='undefined'?masterGuard:null;
    const wired=!!mg&&to(masterOut).indexOf(mg.in)>=0;
    must('2  the volume feeds a limiter, the limiter the clip guard', wired, wired?'masterOut -> limiter (ceiling '+mg.ceiling+') -> clip':'wave 1: masterOut -> clip');
    const procs={}; new Function('AudioWorkletProcessor','registerProcessor','sampleRate',CLEAN_GUARD_PROCESSOR)(class{ constructor(){ this.port={onmessage:null,postMessage(){}}; } },(nm,K)=>{ procs[nm]=K; },44100);
    const run=(K,ceil)=>{ const g=new K({processorOptions:{ceiling:ceil}}), out=[], N=128*40;
      for(let b=0;b<40;b++){ const x=new Float32Array(128); for(let i=0;i<128;i++){ const n=b*128+i; x[i]=Math.sin(Math.PI/2*n+Math.PI/4); } const o=[new Float32Array(128),new Float32Array(128)]; g.process([[x,x]],[o]); for(let i=0;i<128;i++) out.push(o[0][i]); }
      const y=out.slice(2000); let tp=0; for(let n=12;n<y.length-12;n++){ for(let p=0;p<4;p++){ const t=p/4; let s=0; for(let j=-11;j<=12;j++){ const u=t-j, w=.5+.5*Math.cos(Math.PI*u/12.5), sc=Math.abs(u)<1e-9?1:Math.sin(Math.PI*u)/(Math.PI*u); s+=y[n+j]*sc*w; } tp=Math.max(tp,Math.abs(s)); } } return tp; };
    const TP=procs['endless-truepeak-guard-1490'], LG=procs['endless-clean-guard-1351'];
    const tpT=TP?run(TP,.86):NaN, tpL=LG?run(LG,.86):NaN;
    must('2  a tone peaking between the samples: the true peak held', TP&&db(tpT)<=db(.86)+.15, TP?(db(tpT).toFixed(2)+' dBTP against a '+db(.86).toFixed(2)+' dB ceiling'):'wave 1: no true-peak limiter');
    must('2  ... where the sample-peak lane guard lets it over', db(tpL)>db(.86)+1, db(tpL).toFixed(2)+' dBTP through the lane guard'); }

  console.log('');
  console.log('3  the deck shapers, driven 6 dB less, level held');
  { const ST=Object.keys(STYLES); let tr=null; for(let i=0;i<60&&!tr;i++){ const t=composeTrack({seed:(i*2654435761+7)>>>0,style:'tech house',camelot:5,bpm:126,energy:6,producerIdx:1}); if(t.music.mastering.id==='punch'&&!t.mfxRide) tr=t; }
    const d=decks[0], A=d.audio; d.track=tr; applyMfx(d,tr);
    const M=tr.music.mastering; let drv=musicClamp(M.drive||.2,.05,.95); if(M.bassPadSafe) drv*=.78; const q0=1+drv*1.75, q1=q0*Math.pow(10,-6/20);
    must('3  the punch clip: its curve at a q 6 dB lower', A.mdPunchClip.curve===makeSatCurveHR(q1), 'q '+q0.toFixed(2)+' -> '+(Math.round(q1*100)/100));
    must('3  ... and its make-up the new curve own gain taken back', Math.abs(A.mdPunchMk.gain.value-Math.tanh(q1)/q1)<1e-9, A.mdPunchMk.gain.value.toFixed(4));
    const m=tr.mfx, s0=m.sat, s1=s0*Math.pow(10,-6/20), C=A.mxSat.curve, n=C.length, dd=2/(n-1), slope=(curveAt(C,dd)-curveAt(C,-dd))/(2*dd)/SAT_K, held=slope*A.mxSatOut.gain.value, want=s0/Math.tanh(s0);
    must('3  the deck saturator: its curve at a q 6 dB lower', C===makeSatCurveHR(s1), 'q '+s0.toFixed(2)+' -> '+(Math.round(s1*100)/100));
    must('3  ... its small-signal gain where it was', Math.abs(held/want-1)<.02, held.toFixed(3)+' (q/tanh q at the old drive: '+want.toFixed(3)+')'); }

  console.log('');
  console.log('4  the trim reads the punch chain');
  { let tr=null; for(let i=0;i<80&&!tr;i++){ const t=composeTrack({seed:(i*2654435761+19)>>>0,style:'deep minimal',camelot:3,bpm:123,energy:6,producerIdx:1}); if(t.music.mastering.id==='punch') tr=t; }
    const e1=autoGainLoudness(tr), M=tr.music.mastering, id0=M.id; M.id='clean'; const e2=autoGainLoudness(tr); M.id=id0;
    must('4  a punch record and the same through clean: 0.9 LU apart', Math.abs((e1-e2)+.86)<.05, (e1-e2>=0?'+':'')+(e1-e2).toFixed(2)+' LU (wave 1: 0, no term)'); }

  console.log('');
  console.log('5  the pad widener');
  { let tr=null; for(let i=0;i<80&&!tr;i++){ const t=composeTrack({seed:(i*2654435761+23)>>>0,style:'dub techno',camelot:3,bpm:121,energy:6}); if(t.pad) tr=t; }
    const d=decks[1], A=d.audio; d.track=tr; applyMfx(d,tr);
    const peak=A.padSide.gain.value+A.padWLg.gain.value, lift=A.padOutL?A.padOutL.gain.value/.76:NaN;
    must('5  the side and its LFO, at most 1.4 together', peak<=1.4+1e-9, peak.toFixed(3)+' (wave 1: 2.3-2.7)');
    must('5  ... and the output lifted to keep the pad level', lift>1.05&&lift<1.4, Number.isFinite(lift)?('x'+lift.toFixed(3)+' ('+db(lift).toFixed(2)+' dB)'):'wave 1: no lift'); }

  console.log('');
  console.log('6  the chords early reflection');
  { const A=decks[0].audio, hp=to(A.tGate).find(n=>n.type==='highpass');
    const h2=hp&&to(hp).find(n=>n.type==='highpass'), dls=h2?to(h2).filter(n=>n.delayTime):[], ms=dls.map(x=>Math.round(x.delayTime.value*1e4)/10).sort((a,b)=>a-b);
    const gs=dls.map(x=>to(x)[0]).filter(Boolean), mg=gs.length?to(gs[0])[0]:null, intoPump=!!mg&&to(mg).indexOf(A.pump)>=0;
    must('6  from above 200 Hz, through two sections', !!hp&&!!h2&&hp.frequency.value===200&&h2.frequency.value===200, hp?'highpass '+hp.frequency.value+' Hz x2':'wave 1: none');
    must('6  one tap each side, 7.3 and 11.9 ms, at 0.3', ms.length===2&&ms[0]===7.3&&ms[1]===11.9&&gs.every(g=>Math.abs(g.gain.value-.3)<1e-9), ms.join(' / ')+' ms');
    must('6  ... into the deck with the chords', intoPump, intoPump?'merger -> pump':'not joined'); }

  console.log('');
  console.log('7  the percussion off the centre');
  { const p=x=>panDrift({pan:x,panR:0},0), r=[p(.03),p(-.05),p(0),p(.4),p(-.31)];
    must('7  a voice near the centre moves to 0.2, on its side', r[0]===.2&&r[1]===-.2&&r[2]===.2, r.slice(0,3).join(', ')+' (wave 1: 0.03, -0.05, 0)');
    must('7  ... a voice already out stays where it was', r[3]===.4&&r[4]===-.31, r.slice(3).join(', ')); }

  console.log('');
  console.log('8  the master echo, from above the low end');
  { const hp=to(fx.echoSend).find(n=>n.type==='highpass'), h2=hp&&to(hp).find(n=>n.type==='highpass');
    const inp=h2?to(h2)[0]:null, intoEcho=!!inp&&to(inp).some(n=>n.delayTime);
    must('8  the echo send passes two highpass sections at 200 Hz', !!hp&&!!h2&&hp.frequency.value===200&&h2.frequency.value===200&&Math.abs(hp.Q.value-BUTTERWORTH_DB)<1e-9, hp?'highpass '+hp.frequency.value+' Hz x2':'wave 1: the whole mix into the ping-pong');
    must('8  ... and then the ping-pong', intoEcho, intoEcho?'-> the echo lines':'not joined'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
