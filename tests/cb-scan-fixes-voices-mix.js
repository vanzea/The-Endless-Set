require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.464 -- THE SCAN'S FINDINGS, FIXED: THE INSTRUMENTS AND THE MIX (parts B and C; A, the composer, is
   tests/ca-scan-fixes.js, and D and E, the scheduler and the DJ, tests/cc-scan-fixes-scheduler-dj.js). Each fix is
   asked of the engine as behaviour -- the automation a voice writes, the graph a lane goes through, the time a
   gesture lands -- on the mock audio graph, with a param mock that keeps every automation call. What is heard
   rather than wired is asked of rendered audio in tests/sound/ (the level plan for the calibration). Every check
   fails on v1.463.
     B  the 909 choke, the subs' envelopes, the felt's partials, the flip's length, the hollow colour's resonance
        and level, the click's envelope, the kit's cap and choke, the arp's send;
     C  the voices' echo of their own, the chord echo on the transport, the flat dark loop, the Butterworth
        corners, the shapers' make-up, the drive ride, the lanes in time, the duck after the lanes and without
        cancelAndHold, the bed's and the drone's faders, ECO's straight line, the stutter on the beat, the echo
        throw's tail, the closer's fade. */
/* this suite's own param mock: every automation call is kept, in order, on the param (ev) */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(async function(){
  /* the nodes a call makes, kept while CAP is on (and the ones the decks are built of, for the graph walks) */
  const MADE=[], BYID=new Map(); let CAP=true;
  for(const m of ['createGain','createBiquadFilter','createOscillator','createBufferSource','createDelay','createWaveShaper','createConstantSource','createStereoPanner','createDynamicsCompressor','createConvolver']){
    const f0=Ctx.prototype[m]; Ctx.prototype[m]=function(){ const n=f0.apply(this,arguments);
      if(CAP){ MADE.push(n); BYID.set(n.__id,n); if(typeof n.start==='function'){ const st=n.start; n.start=function(){ n.__startArgs=[].slice.call(arguments); return st.apply(this,arguments); }; } }
      return n; }; }
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  CAP=false; const INIT=MADE.slice(); MADE.length=0;
  const capture=fn=>{ MADE.length=0; CAP=true; try{ fn(); } finally{ CAP=false; } return MADE.slice(); };
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const spec=(i,style,o)=>Object.assign({seed:S9(i,o&&o.salt),style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:3+(i%6),personaIdx:i%PERSONAS.length,producerIdx:i%PRODUCERS.length},o||{});
  const find=(styles,ok,salt,cap)=>{ for(let i=0;i<(cap||600);i++){ const tr=composeTrack(spec(i,styles[i%styles.length],{salt})); if(ok(tr)) return tr; } return null; };
  const outIds=n=>[...(OUT.get(n.__id)||[])].map(e=>e[1]);
  const meta=n=>META.get(n)||{};
  const near=(a,b,e)=>Math.abs(a-b)<=(e||1e-6);
  /* play a record through the real scheduler, step by step */
  function play(tr,bars){ const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; d.xGain=1;
    const sd=60/tr.bpm/4, n=Math.min(tr.totalBars,bars||tr.totalBars)*16;
    for(let k=0;k<n;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); }
    AC.currentTime+=4; fireEnded(); prune(); return d; }

  console.log('B  the instruments');
  { /* 14. the 909 choke */
    let ohs=0, choked=0, cancelled=0, offHat=0, recs=0;
    for(let i=0;i<60&&recs<4;i++){ const tr=composeTrack(spec(i,['tech house','minimal 909','filter house','soul house'][i%4],{salt:101}));
      if(!tr.ohSteps||!tr.ohSteps.length) continue; recs++;
      const OH=[], CH=new Set(), k0=playHat;
      playHat=function(out,t,v,open){ const g=k0.apply(this,arguments); if(open&&g) OH.push(g); CH.add(Math.round(t*1e6)); return g; };   // a hat strike of either state chokes the ringing open hat (v1.465: the open hat that took a closed hat's step chokes the last one itself)
      try{ play(tr,24); } finally{ playHat=k0; }
      for(const g of OH){ ohs++; const ev=g.gain.ev; if(ev.some(e=>e[0]==='cancelScheduledValues')) cancelled++;
        const h=ev.filter(e=>e[0]==='cancelAndHoldAtTime'); if(h.length){ choked++; if(!h.every(e=>CH.has(Math.round(e[1]*1e6)))) offHat++; } } }
    must('14 a choked open hat is held where it is, not restored', choked>20&&cancelled===0, choked+' of '+ohs+' open hats choked by a hold, '+cancelled+' by cancelScheduledValues (v1.463: every one)');
    must('   and the choke lands with the hat strike that chokes it', choked>20&&offHat===0, offHat+' chokes away from a sounding hat'); }
  { /* 15. the sine under moog, motif, reese and wub follows the note */
    const HOME={moog:['tech house','trance','hard techno'],motif:['hypnagogic techno','dark electro'],reese:['drum & bass','dubstep 140','night bus'],wub:['dubstep 140','bassline','footwork']};
    const res=[]; let okAll=true;
    for(const model of Object.keys(HOME)){ const tr=find(HOME[model],t9=>t9.voice.bass.model===model,107,900);
      if(!tr){ res.push(model+' not found'); okAll=false; continue; }
      const midi=40, dur=.5, t0=AC.currentTime+1, vc=Object.assign({},tr.voice.bass,{color:null,split:null});
      const made=capture(()=>bassModels(decks[0].audio.fastIn||decks[0].audio.pump,t0,midi,dur,.8,1200,vc,null,null));
      const so=made.filter(n=>n.__kind==='osc'&&n.type==='sine'&&near(n.frequency.value,m2f(subUnder(midi)),.01));
      let good=so.length>0;
      for(const o of so){ const g=BYID.get(outIds(o)[0]); const ev=g&&g.gain.ev||[]; const last=ev[ev.length-1];
        const closes=!!last&&/Ramp/.test(last[0])&&last[1]===0&&last[2]<=meta(o).stop+1e-9, opens=!!ev[0]&&ev[0][1]===0;
        if(!(opens&&closes)) good=false; }
      res.push(model+' '+(good?'enveloped':'flat')); if(!good) okAll=false; }
    must('15 the sub sine opens and closes with the note before it stops', okAll, res.join(', ')+' (v1.463: a fixed gain, stopped at full level)'); }
  { /* 16. the felt's partials decay from their own attack */
    const tr=find(['downtempo','jazz electronic','organic beats','chillwave'],t9=>t9.voice.chd.engine==='felt',109,400);
    let parts=0, early=0;
    if(tr){ const made=capture(()=>playChord(decks[0].audio.cBus,AC.currentTime+1,[57,60,64,67],1.5,.8,3000,Object.assign({},tr.voice.chd),null,null));
      for(const o of made.filter(n=>n.__kind==='osc'&&n.type==='sine')){ const g=BYID.get(outIds(o)[0]); if(!g||!g.gain) continue; const ev=g.gain.ev;
        const ramp=ev.find(e=>e[0]==='linearRampToValueAtTime'), tg=ev.find(e=>e[0]==='setTargetAtTime'); if(!ramp||!tg) continue; parts++; if(tg[2]<ramp[2]-1e-9) early++; } }
    must('16 every felt partial starts its decay where its own attack ends', parts>=12&&early===0, parts+' partials, '+early+' decaying before their attack had ended (v1.463: partials 4-6 rose and held)'); }
  { /* 17. the flip's slice length is buffer seconds */
    const d=decks[0]; d.flip={buf:mkBuf(2,44100*4,44100),off:.5,rate:1.5}; const F={gate:.3,pit:[0,3]};
    const made=capture(()=>playFlipNote(d,AC.currentTime+1,F,1)); const src=made.find(n=>n.__kind==='buffer'); const a=(src&&src.__startArgs)||[];
    const rate=1.5*Math.pow(2,3/12); d.flip=null;
    must('17 the flip plays its gate in buffer time: (gate + .06) x rate', near(a[2],(F.gate+.06)*rate,1e-6), 'start(when, '+(a[1]==null?'?':a[1])+', '+(a[2]==null?'?':(+a[2]).toFixed(4))+') against '+((F.gate+.06)*rate).toFixed(4)+' (v1.463: gate/rate + .06)'); }
  { /* 18. the hollow colour: its resonance read as the ladder reads it, and its level a variant of its own */
    const tr=find(['hypnagogic techno','dark electro'],t9=>t9.voice.bass.model==='motif',111,600);
    let qOK=false, calOK=false, msg='no motif record';
    if(tr){ const out=decks[0].audio.fastIn||decks[0].audio.pump, t0=AC.currentTime+1;
      const vA=Object.assign({},tr.voice.bass,{color:null,split:null}), vB=Object.assign({},vA,{color:'bp'});
      const mA=capture(()=>playBass(out,t0,40,.4,.8,1200,vA,null,null)), mB=capture(()=>playBass(out,t0,40,.4,.8,1200,vB,null,null));
      const fb=mB.find(n=>n.__kind==='filter'&&n.type==='bandpass'), q=fb?fb.Q.value:NaN;
      /* the calibration stage is the gain playBass puts first, straight into the lane: the colour's own level is on it */
      const cal=n=>(n&&n.__kind==='gain'&&outIds(n).indexOf(out.__id)>=0)?n.gain.value:1, ratio=cal(mB[0])/cal(mA[0]);
      qOK=near(q,Math.pow(10,1.6/20),1e-6); calOK=ratio>1.2;
      msg='bandpass Q '+(+q).toFixed(3)+' (the ladder reads 1.6 as dB: '+Math.pow(10,1.6/20).toFixed(3)+'), the colour '+(20*Math.log10(ratio)>=0?'+':'')+(20*Math.log10(ratio)).toFixed(2)+' dB on its model'; }
    must('18 the bp colour reads the ladder\\'s resonance as a ratio, and has its own level', qOK&&calOK, msg+' (v1.463: Q 1.6 linear, no level of its own)'); }
  { /* 19. the click's length follows its envelope */
    const out=decks[0].audio.percBus||decks[0].audio.dry, t0=AC.currentTime+1;
    const len=dec=>{ const m=capture(()=>playPerc2(out,t0,.8,{mode:'click',f:1,dec},null)); const n=m.find(x=>x.__kind==='buffer'); return n?meta(n).stop-t0:NaN; };
    const a=len(.6), b=len(2.2);
    must('19 the click\\'s length reads its decay', b>a*2, 'dec .6: '+(a*1000).toFixed(1)+' ms, dec 2.2: '+(b*1000).toFixed(1)+' ms (v1.463: 12 ms whatever it was asked)'); }
  { /* 20. a kit hit's cap fades, and its choke holds */
    const d=decks[0]; const longBuf=()=>{ const b=mkBuf(1,Math.round(44100*3),44100); b._kn=1; return b; };
    d.kit={kick:longBuf(),snare:longBuf(),clap:longBuf(),perc:longBuf(),hat:longBuf(),oh:longBuf(),crash:longBuf()}; d.kitVoice=null;
    const t0=AC.currentTime+1;
    const m1=capture(()=>playKitHit(d,'perc',d.audio.percBus||d.audio.dry,t0,.8,0)); const g1=m1.find(n=>n.__kind==='gain'&&n.gain.ev.length);
    const capRamp=g1&&g1.gain.ev.some(e=>e[0]==='linearRampToValueAtTime'&&e[1]===0&&near(e[2],t0+2,1e-9));
    capture(()=>playKitHit(d,'perc',d.audio.percBus||d.audio.dry,t0+.5,.8,0));
    const held=g1&&g1.gain.ev.some(e=>e[0]==='cancelAndHoldAtTime'&&near(e[1],t0+.5)), cut=g1&&g1.gain.ev.some(e=>e[0]==='cancelScheduledValues');
    d.kit=null; d.kitVoice=null;
    must('20 a kit hit closes over its cap, and the next hit holds it where it is', !!capRamp&&!!held&&!cut, 'cap '+(capRamp?'faded to 0':'cut dead')+', choke '+(held?'held':cut?'cancelled':'missing')+' (v1.463: a dead stop at the cap, a cancelled envelope)'); }
  { /* 21. the arp's hall is a send */
    const tr=find(['trance','uplifting trance','progressive house','electronica'],t9=>!!t9.arp,113,300);
    let lvl9=null;
    if(tr){ const A=decks[0].audio, rsend=A.cRvIn; const made=capture(()=>playArpNote(A.arpBus||A.pump,rsend,AC.currentTime+1,64,.2,tr.arp,1));
      const way=(typeof ARP_HALL!=='undefined'&&ARP_HALL.get(rsend))||rsend;   /* the hall's way in: since v1.495 through the arp level (aRvLvl), as the chords' through theirs */
      const feed=made.filter(n=>outIds(n).indexOf(way.__id)>=0); lvl9=feed.length===1&&feed[0].__kind==='gain'?feed[0].gain.value:null; }
    must('21 the arp reaches the hall through a send at the lead\\'s .5', lvl9===.5, 'the gain into the hall '+(lvl9==null?'is the note itself':lvl9)+' (v1.463: the whole note, at unity)'); }

  console.log('');
  console.log('C  the mix');
  const A=decks[0].audio;
  { /* 22. the voices' dub echo has its own return */
    const reach=(from,to,avoid)=>{ const seen=new Set([from]), q=[from]; while(q.length){ const x=q.shift(); if(x===to) return true; for(const e of (OUT.get(x)||[])){ const y=e[1]; if(avoid.has(y)||seen.has(y)) continue; seen.add(y); q.push(y); } } return false; };
    const own=!!A.vdIn&&reach(A.vdIn.__id,A.f.__id,new Set([A.cBus.__id]))&&!reach(A.vdIn.__id,A.cBus.__id,new Set());
    const tr=find(['trance','progressive house','electronica','uplifting trance'],t9=>!!t9.lead,115,400);
    let leadTo='?', stabTo='?';
    if(tr){ const mL=capture(()=>playLead(A,AC.currentTime+1,64,.3,.8,tr.lead)); const mS=capture(()=>playStabLead(A,AC.currentTime+1,64,.3,.8));
      const into=(m,x)=>!!x&&m.some(n=>outIds(n).indexOf(x.__id)>=0);
      leadTo=into(mL,A.vdIn)?'voices':into(mL,A.cdIn)?'chords':'none'; stabTo=into(mS,A.vdIn)?'voices':into(mS,A.cdIn)?'chords':'none'; }
    must('22 the lead and the stab lead echo in a return of their own', own&&leadTo==='voices'&&stabTo==='voices', 'return '+(own?'to the deck, round the chord channel':'none of its own')+'; lead into '+leadTo+', stab lead into '+stabTo+' (v1.463: the chord channel\\'s)'); }
  { /* 23. the chord echo follows the transport */
    const tr=composeTrack(spec(3,'dub techno',{salt:117})); const d=decks[0]; loadDeck(0,tr); state.primary=0;
    transport.bpm=tr.bpm+6; const when=AC.currentTime+.5; barMotion(d,8,when,tr);
    const ev=A.cpp.L.delayTime.ev, last=ev[ev.length-1], want=60/transport.bpm*1.5;
    const vev=A.vpp?A.vpp.L.delayTime.ev:[], vlast=vev[vev.length-1];
    must('23 the chord dub line (and the voices\\') follow a moving transport', !!last&&near(last[1],want,1e-9)&&!!vlast&&near(vlast[1],want,1e-9), 'last write '+(last?(+last[1]).toFixed(4):'?')+' s against '+want.toFixed(4)+' at '+transport.bpm+' BPM (v1.463: the record\\'s own tempo, from the load)');
    transport.bpm=tr.bpm; }
  { /* 24. the dark loop is flat; 25. the corners are Butterworth */
    const made=capture(()=>pingPong(.3,.45,2400)); const dk=made.find(n=>n.__kind==='filter'&&n.type==='lowpass');
    must('24 the ping-pong\\'s dark loop has no resonant peak', !!dk&&near(dk.Q.value,-3.0103,1e-4), 'loop lowpass Q '+(dk?dk.Q.value:'?')+' dB (v1.463: the default 1 dB, a +1.96 dB honk)');
    const fl=INIT.filter(n=>n.__kind==='filter'), pick=(ty,hz)=>fl.filter(n=>n.type===ty&&n.frequency.value===hz);
    const corners=[].concat(fx&&fx.hp?[fx.hp]:[],[A.bassHP],pick('highpass',32),pick('lowpass',120));
    const t0=AC.currentTime+1, mLd=capture(()=>{ const tr=find(['trance','electronica'],t9=>!!t9.lead,119,300); if(tr) playLead(A,t0,64,.3,.8,tr.lead); });
    const ld=mLd.find(n=>n.__kind==='filter'&&n.type==='lowpass'); if(ld) corners.push(ld);
    const mRs=capture(()=>playResampled(A.cBus,t0,mkBuf(2,44100,44100),0,.5,.8,2000,{},null,null)); const rs=mRs.find(n=>n.__kind==='filter'&&n.type==='lowpass'); if(rs) corners.push(rs);
    const off=corners.filter(n=>!near(n.Q.value,-3.0103,1e-4));
    must('25 the corners written as Butterworth are Butterworth (-3.01 dB)', corners.length>=7&&off.length===0, corners.length+' corners, '+off.length+' with a peak'+(off.length?': '+off.map(n=>n.type+' '+n.frequency.value+' Hz Q '+n.Q.value).join(', '):'')+' (v1.463: .7 read in dB)');
    /* the deck's two-pole highpass, parked as a record's reset parks it: its response from the corner up, by the
       biquad's own formula (Q in dB for a highpass, as the Web Audio spec reads it) */
    loadDeck(0,composeTrack(spec(9,'tech house',{salt:133})));
    const hpdB=f=>{ let g=0; for(const n of [A.hpf,A.hpfB]){ const w0=2*Math.PI*n.frequency.value/48000, al=Math.sin(w0)/(2*Math.pow(10,n.Q.value/20)), c=Math.cos(w0);
        const b0=(1+c)/2, b1=-(1+c), b2=(1+c)/2, a0=1+al, a1=-2*c, a2=1-al, w=2*Math.PI*f/48000;
        const re=(x0,x1,x2)=>x0+x1*Math.cos(-w)+x2*Math.cos(-2*w), im=(x0,x1,x2)=>x1*Math.sin(-w)+x2*Math.sin(-2*w);
        g+=10*Math.log10((re(b0,b1,b2)**2+im(b0,b1,b2)**2)/(re(a0,a1,a2)**2+im(a0,a1,a2)**2)); } return g; };
    let peak=-99, at=0; for(let f=20;f<=400;f*=1.02){ const g=hpdB(f); if(g>peak){ peak=g; at=f; } }
    must('   and the deck\\'s highpass rests flat: no bump over its corner', peak<.05, 'parked at Q '+A.hpf.Q.value+' / '+A.hpfB.Q.value+' dB: the most it adds is '+peak.toFixed(2)+' dB, at '+at.toFixed(0)+' Hz (v1.463: +3.1 dB at 27 Hz, parked at .5 / .3 dB)'); }
  { /* 26. the mastering chains' shapers are unity below their knee */
    const tr=composeTrack(spec(5,'tech house',{salt:121})); const d=decks[0]; loadDeck(0,tr);
    const res=[]; let okAll=true;
    for(const [id,shp] of [['glue','mdGlueSat'],['punch','mdPunchClip'],['dense','mdDenseSat']]){
      tr.music.mastering={...(tr.music.mastering||{}),id,amount:.5,drive:.6}; applyMasteringDNA(d,tr);
      const ws=A[shp], c=ws&&ws.curve; if(!c){ res.push(id+' ?'); okAll=false; continue; }
      const n=c.length, slope=(c[n/2]-c[n/2-1])/(2/(n-1));
      let g=1, x=ws; for(let k=0;k<4;k++){ const nx=outIds(x).map(i=>BYID.get(i)).filter(Boolean)[0]; if(!nx||nx.__kind!=='gain') break; g*=nx.gain.value; x=nx; }
      const ss=(1/SAT_K)*slope*g; res.push(id+' '+(20*Math.log10(ss)).toFixed(2)+' dB'); if(Math.abs(20*Math.log10(ss))>.1) okAll=false; }
    must('26 every mastering shaper is level-matched below its knee', okAll, res.join(', ')+' (v1.463: glue +2.7, punch +5.7, dense +4.8 dB at this drive)'); }
  { /* 27. the drive ride rides the drive, not the level */
    const tr=find(['hard techno','EBM','rubber techno','big room techno'],t9=>!!t9.mfxRide,123,300);
    let msg='no mfxRide record', okR=false;
    if(tr){ const d=decks[0]; loadDeck(0,tr); applyMfx(d,tr); const gains=[], curves=new Set();
      let acc=0; for(const sc of tr.sections){ barTextures(d,acc,AC.currentTime+1,tr); const c=A.mxSat.curve, n=c.length, slope=(c[n/2]-c[n/2-1])/(2/(n-1));
        /* the gains either side of the shaper, as the graph has them */
        const gIn=edges.filter(e=>e[1]===A.mxSat.__id).map(e=>BYID.get(e[0])).find(n=>n&&n.__kind==='gain'), gOut=outIds(A.mxSat).map(i=>BYID.get(i)).find(n=>n&&n.__kind==='gain');
        curves.add(c); gains.push((gIn?gIn.gain.value:1)*slope*(gOut?gOut.gain.value:1)); acc+=sc.b; }
      const lo=Math.min(...gains), hi=Math.max(...gains); okR=curves.size===1&&20*Math.log10(hi/lo)<.05;
      msg=tr.sections.length+' sections: '+curves.size+' curve(s), the small-signal gain '+(20*Math.log10(lo)).toFixed(2)+' to '+(20*Math.log10(hi)).toFixed(2)+' dB'; }
    must('27 the distortion arc moves the drive, holds the level and the curve', okR, msg+' (v1.463: a curve a section, +6.3 to +10.4 dB here)'); }
  { /* 28. the lanes arrive together */
    /* the direct sound's arrival: the shortest dry path (the pad's chorus taps and the like are copies of it, later) */
    const kindOf=i=>names[i]; const lat=(from,to)=>{ const res=new Set();
      const walk=(x,acc,seen)=>{ if(acc>.05) return; if(x===to){ res.add(Math.round(acc*1e4)/1e4); return; }
        const k=kindOf(x), n=BYID.get(x); if(k==='convolver') return;
        const here=k==='delay'?(n?n.delayTime.value:0):k==='comp'?.006:0;
        for(const e of (OUT.get(x)||[])){ if(seen.has(e[1])) continue; seen.add(e[1]); walk(e[1],acc+here,seen); seen.delete(e[1]); } };
      walk(from,0,new Set([from])); return res.size?Math.min(...res):null; };
    const tr=find(['tech house','soul house','minimal 909'],t9=>t9.bass.length>3&&t9.chords.length>0,125,200); let bassOut=null;
    if(tr){ const k0=playBass; playBass=function(out){ if(!bassOut) bassOut=out; return k0.apply(this,arguments); }; try{ play(tr,32); } finally{ playBass=k0; } }
    const lanes={drums:A.dry,perc:A.percBus,chords:A.cBus,pad:A.padIn,bass:bassOut};
    const L={}; for(const [k,n] of Object.entries(lanes)) if(n) L[k]=lat(n.__id,A.f.__id);
    const all=new Set(Object.values(L));
    must('28 every lane reaches the deck filter after the same 12 ms', all.size===1&&[...all][0]===.012&&Object.keys(L).length===5, Object.entries(L).map(([k,v])=>k+' '+(v==null?'?':(v*1000).toFixed(1))+' ms').join(', ')+' (v1.463: bass 0, drums 6, chords 12)'); }
  { /* 29. the duck lands on the lanes as they arrive, and knows where it is without cancelAndHold */
    const d=decks[0], tr=d.track||composeTrack(spec(7,'tech house',{salt:127}));
    const ev0=A.pump.gain.ev.length; duckForTrack(A.pump,10,.3,tr); const ev=A.pump.gain.ev.slice(ev0);
    const dip=ev.find(e=>e[0]==='linearRampToValueAtTime');
    must('29 the duck dips 6 ms ahead of the heard kick, not of the dry one', !!dip&&near(dip[2],10+.012-.006+.015,1e-9), 'the dip at '+(dip?(dip[2]-10).toFixed(4):'?')+' s after the kick was written (v1.463: .015)');
    const pump={gain:(()=>{ const o={value:1,ev:[]}; for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues']) o[m]=function(){ o.ev.push([m].concat([].slice.call(arguments))); if(m!=='cancelScheduledValues') o.value=arguments[0]; }; return o; })()};
    duck(pump,20,.3,.24); duck(pump,20.1,.3,.24);
    const set=pump.gain.ev.filter(e=>e[0]==='setValueAtTime').pop(), v=set?set[1]:NaN;
    must('   a duck over a duck starts where the last one is, with no cancelAndHold', v>.05&&v<.95, 'the second duck starts at '+(+v).toFixed(3)+' (v1.463: the param\\'s value as read when it was written, here 1 -- a step)'); }
  { /* 30. the bed's and the drone's levels belong to the bar; the faders have gains of their own */
    const tr=find(['afro house','hypnotic techno','gqom','deep reggaeton'],t9=>!!t9.drone,129,300); let msg='no drone record', okD=false;
    if(tr){ const d=decks[0]; loadDeck(0,tr); startDrone(d,tr); const g=d.drone.g, n0=g.gain.ev.length;
      transport.running=true; uiFrame=5; try{ uiLoop(); }catch(e){} const wrote=g.gain.ev.length-n0;
      okD=!!d.drone.mu&&wrote===0; msg='the paint loop wrote the bar\\'s gain '+wrote+' time(s), the fader '+(d.drone.mu?'has':'has no')+' gain of its own'; stopDrone(d); transport.running=false; }
    must('30 the mute enforcement writes the fader, never the bar\\'s drone level', okD, msg+' (v1.463: g itself, at NOW())'); }
  { /* 31. ECO's straight line keeps the pad's level */
    setEco(true); const srcs=edges.filter(e=>e[1]===A.padDry.__id).map(e=>e[0]);
    let gl=null; if(srcs.indexOf(A.padLp.__id)>=0) gl=1; else if(A.padEcoBy&&srcs.indexOf(A.padEcoBy.__id)>=0) gl=A.padEcoBy.gain.value;
    setEco(false);
    must('31 in ECO the pad reaches its dry bus at the widener\\'s level', gl!=null&&near(20*Math.log10(gl),-2.79,.01), 'padLp to padDry '+(gl==null?'?':(20*Math.log10(gl)).toFixed(2)+' dB')+' (v1.463: 0 dB, 2.8 dB hot)'); }
  { /* 32. the stutter starts on the beat */
    const d=decks[state.primary]; transport.running=true; transport.bpm=124; AC.currentTime=50; transport.nextT=50.05; d.step=5;
    const sd9=60/124/4; setStutter(2); const st=fx.gateOsc?meta(fx.gateOsc).started:NaN; setStutter(0); transport.running=false;
    must('32 a beat-synced chop opens on the next beat of the grid', near(st,50.05+3*sd9,1e-9), 'the gate starts '+(st-50).toFixed(4)+' s from now, the beat at '+(.05+3*sd9).toFixed(4)+' (v1.463: on the click)'); }
  { /* 33. an echo throw's tail is faded before its cycle is cut */
    const tr=find(['dub techno','tech house','soul house'],t9=>!!t9.throw,131,300); let faded=false;
    if(tr){ const d=decks[0]; loadDeck(0,tr); let pp=null; const k0=pingPong; pingPong=function(){ const r=k0.apply(this,arguments); pp=r; return r; };
      const w=AC.currentTime+1; try{ echoThrow(d,w,tr); } finally{ pingPong=k0; }
      faded=!!pp&&pp.out.gain.ev.some(e=>e[0]==='linearRampToValueAtTime'&&e[1]===0&&e[2]<=w+12); }
    must('33 the throw\\'s ringing tail fades out before the loop is taken apart', faded, faded?'faded to 0 before +12 s':'cut at +12 s at whatever level it had (v1.463)'); }
  { /* 34. the closer's fade reaches silence before the context stops */
    const AT=[]; const at0=atTime; atTime=function(t,fn){ AT.push({t,fn}); };
    const sc0=stopClock, su0=AC.suspend; let susAt=null; stopClock=function(){}; AC.suspend=function(){ susAt=AC.currentTime; return Promise.resolve(); };
    const d9=decks[0]; loadDeck(0,composeTrack({camelot:5,bpm:124,energy:3,style:'tech house'})); d9.track.closer=true; state.closing=true; transport.running=true;
    const mf=(masterFade||master); const n0=mf.gain.ev.length;
    try{ endTrack(d9,AC.currentTime); }catch(e){}
    AT.sort((a,b)=>a.t-b.t); for(const a of AT){ AC.currentTime=Math.max(AC.currentTime,a.t); try{ a.fn(); }catch(e){} }
    atTime=at0; stopClock=sc0; AC.suspend=su0;
    const zero=mf.gain.ev.slice(n0).find(e=>/Ramp/.test(e[0])&&e[1]===0);
    must('34 the night fades to zero before the context is suspended', !!zero&&susAt!=null&&zero[2]<=susAt+1e-9, zero?'at zero '+(susAt-zero[2]).toFixed(2)+' s before the context stops':'a time constant still about -28 dB when the context stops (v1.463)');
    state.nightOver=false; state.closing=false; }
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });`);
