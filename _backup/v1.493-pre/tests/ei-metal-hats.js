require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE HATS ARE METAL (review-v1.488.md, S5).
   The hat was white noise through one highpass (on every record without the sample library, and 58% with it): its
   centroid at 13.6 kHz with 40% of its energy above 15 kHz, against 7.3 kHz and 0.4% for the kit's hats -- air, not
   metal (tests/sound/sv-metal-hats.js measures the sound). It is now the TR-808's: six squares at 205.3-800 Hz with a
   fifth of noise, rendered once per sample rate into four round-robin takes (hatBank), and each hit one buffer source
   through the hat's band and a highpass, then the envelope. This suite reads the graph:
     1  the bank: four takes of 1.15 s at the context's rate, rendered once at the page's start (initAudio) and kept,
        never on the scheduler's tick (a live hit that finds none plays the noise hat while it is built in the next
        task), a take drawn per hit with the one draw the noise hat took (so every voice drawing after it draws what it
        drew in wave 1);
     2  a hit's nodes: the noise hat's four and one filter more (source, band, highpass, envelope, pan); ECO plays the
        band alone, four, and no send -- the cheaper path a hat sixteen times a bar on two decks wants;
     3  the band is the producer's hat frequency (the open hat 1.7 kHz lower), the highpass at 0.7 of it;
     4  the touch: at the plan's reference (v .7) the record's own band and decay; harder is brighter and longer, softer
        darker and shorter;
     5  a level move stays a level: the scheduler hands the hat level move in (vc.mvG), and a hit at x0.38 has the band
        and the decay of the hit without it, at x0.38 of its level;
     6  the open hat hands back its envelope for the choke, with what a choke holds where the browser cannot (_env);
     7  and off (VOICE_UPGRADES.metalHats) the hat is wave 1's: noise through one highpass at the producer's frequency.
   Fails on wave 1. */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<400) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const has=typeof hatBank==='function'&&typeof VOICE_UPGRADES!=='undefined';
  initAudio(); initMeters();   /* the page's start: the noise bank, and the hat bank built here rather than at the first hat */
  /* every node a call makes, by kind, with the node */
  const grab=fn=>{ const out=[]; const wrap={}; for(const m of ['createGain','createBiquadFilter','createBufferSource','createStereoPanner','createOscillator']){ wrap[m]=AC[m]; AC[m]=function(){ const n=wrap[m].call(AC); out.push({m,n}); return n; }; }
    let r; try{ r=fn(); } finally{ for(const m of Object.keys(wrap)) AC[m]=wrap[m]; } return {nodes:out,ret:r}; };
  const kinds=g=>g.nodes.map(x=>x.m.replace('create','')).join(' ');
  const filt=(g,ty)=>g.nodes.filter(x=>x.m==='createBiquadFilter'&&x.n.type===ty).map(x=>x.n);
  const env=g=>{ const gs=g.nodes.filter(x=>x.m==='createGain'&&x.n.gain.ev.some(e=>e[0]==='exponentialRampToValueAtTime')).map(x=>x.n); return gs[0]||null; };
  const decay=g=>{ const e=env(g); if(!e) return NaN; const ev=e.gain.ev, a=ev.find(x=>x[0]==='setValueAtTime'), b=ev.find(x=>x[0]==='exponentialRampToValueAtTime'); return b[2]-a[2]; };
  const peak=g=>{ const e=env(g); return e?e.gain.ev.find(x=>x[0]==='setValueAtTime')[1]:NaN; };
  const t=2.5, vc={hp:8500,dec:.045,odec:.32,sendC:.05,sendO:.2}, send=AC.createGain();
  const hit=(v,open,v9,eco)=>{ const E0=ECO; ECO=!!eco; try{ return grab(()=>playHat(AC.destination,t,v,open,Object.assign({},vc,v9||{}),0,send)); } finally{ ECO=E0; } };

  console.log('1  the bank');
  if(has){ const B=hatBank(), B2=hatBank();
    must('1  four takes of 1.15 s, rendered once and kept', B.length===4&&B===B2&&B.every(b=>b.length===Math.round(AC.sampleRate*1.15)), B.length+' takes of '+(B[0].length/AC.sampleRate).toFixed(2)+' s');
    let n=0; const R0=RND; RND=function(){ n++; return R0(); }; hit(.7,false); RND=R0;
    must('1  a take is drawn per hit with the one draw the noise hat took', n===1, n+' draw(s)');
    /* a live context without a bank yet: the hit is the noise hat, and the bank is asked for in a task of its own */
    const sv=HAT_BANK.bufs, ss=HAT_BANK.sr, st=global.setTimeout; let asked=0; HAT_BANK.bufs=null; HAT_BANK.sr=0; global.setTimeout=function(){ asked++; return 0; };
    const w=hit(.7,false); global.setTimeout=st; HAT_BANK.bufs=sv; HAT_BANK.sr=ss; HAT_BANK.busy=false;
    must('1  ... never on the tick: a hit before the bank is the noise hat', asked===1&&w.nodes.filter(x=>x.m==='createBiquadFilter').length===1&&NOISE_BANK.indexOf(w.nodes[0].n.buffer)>=0, asked+' task asked for, the hit '+kinds(w)); }
  else must('1  a bank of rendered takes', false, 'no hatBank');

  console.log('');
  console.log('2  a hit\\u2019s nodes');
  const c=hit(.7,false), ce=hit(.7,false,null,true);
  must('2  source, band, highpass, envelope, pan (and the send)', kinds(c)==='BufferSource BiquadFilter BiquadFilter Gain StereoPanner Gain', kinds(c));
  must('2  ECO: the band alone, no send', kinds(ce)==='BufferSource BiquadFilter Gain StereoPanner', kinds(ce));

  console.log('');
  console.log('3  the band is the producer\\u2019s');
  { const bp=filt(c,'bandpass')[0], hp=filt(c,'highpass')[0], o=hit(.7,true), bo=filt(o,'bandpass')[0];
    must('3  the closed hat\\u2019s band at the producer\\u2019s frequency, the highpass at 0.7', bp&&hp&&Math.abs(bp.frequency.value-8500)<1e-6&&Math.abs(hp.frequency.value-5950)<1e-6, bp?bp.frequency.value+' Hz, '+(hp?hp.frequency.value:'-')+' Hz':'no band');
    must('3  the open hat 1.7 kHz lower, fuller', bo&&Math.abs(bo.frequency.value-6800)<1e-6, bo?bo.frequency.value+' Hz':'no band'); }

  console.log('');
  console.log('4  the touch');
  { const bf=g=>{ const b=filt(g,'bandpass')[0]; return b?b.frequency.value:NaN; };
    const lo=hit(.25,false), mid=c, hi=hit(1,false);
    must('4  at the reference: the record\\u2019s own band and decay', Math.abs(bf(mid)-8500)<1e-6&&Math.abs(decay(mid)-.045)<1e-9, bf(mid)+' Hz, '+(decay(mid)*1000).toFixed(1)+' ms');
    must('4  harder is brighter and longer', bf(hi)>bf(mid)&&decay(hi)>decay(mid), Math.round(bf(hi))+' Hz, '+(decay(hi)*1000).toFixed(1)+' ms at v 1');
    must('4  softer is darker and shorter', bf(lo)<bf(mid)&&decay(lo)<decay(mid), Math.round(bf(lo))+' Hz, '+(decay(lo)*1000).toFixed(1)+' ms at v .25'); }

  console.log('');
  console.log('5  a level move stays a level');
  { const bf=g=>{ const b=filt(g,'bandpass')[0]; return b?b.frequency.value:NaN; };
    const mv=hit(.7*.38,false,{mvG:.38});
    must('5  at x0.38: the band and the decay of the hit without it', Math.abs(bf(mv)-bf(c))<1e-6&&Math.abs(decay(mv)-decay(c))<1e-9, Math.round(bf(mv))+' Hz, '+(decay(mv)*1000).toFixed(1)+' ms');
    must('5  ... at x0.38 of its level', Math.abs(peak(mv)/peak(c)-.38)<1e-9, (peak(mv)/peak(c)).toFixed(3));
    /* the scheduler: a bar of a tech house record with the hat level move forced to x0.5 */
    let seen=null;
    if(has){ initAudio(); initMeters(); decks[0]=mkDeck(0); const d=decks[0];
      let tr=null; for(let i=0;i<40&&!tr;i++){ const t9=composeTrack({seed:(i*2654435761+11)>>>0,style:'tech house',camelot:5,bpm:125,energy:6}); if(t9.gesture||t9.phasing) continue; tr=t9; }
      loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; state.primary=0; d.xGain=1;
      const mmv=musicMotionValue; musicMotionValue=function(t9,b,k){ return k==='hatGain'?.5:mmv.apply(this,arguments); };
      const kH=playHat; seen=[]; playHat=function(o,t9,v,open,vc9){ seen.push(vc9&&vc9.mvG); return kH.apply(this,arguments); };
      const sd=60/tr.bpm/4; let a=null; for(const sc of tr.sections){ if(sc.n==='groove'||sc.n==='peak'){ a=sc; break; } }
      d.step=16*Math.max(8,tr.sections.indexOf(a)>=0?tr.sections.slice(0,tr.sections.indexOf(a)).reduce((p,q)=>p+q.b,0)+1:16);
      for(let k=0;k<32;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; }
      playHat=kH; musicMotionValue=mmv; }
    must('5  the scheduler hands the move in with the hat', !!seen&&seen.length>0&&seen.every(x=>x===.5), seen?seen.length+' hat(s), mvG '+[...new Set(seen)].join(', '):'no hatBank'); }

  console.log('');
  console.log('6  the choke');
  { const o=hit(.8,true), g=o.ret;
    must('6  the open hat hands back its envelope, with what a choke holds', !!g&&!!g.gain&&!!g.gain._env&&g.gain._env.t1>g.gain._env.t0&&g===env(o), g&&g.gain._env?'decay to '+g.gain._env.v1.toExponential(2)+' at +'+((g.gain._env.t1-g.gain._env.t0)*1000).toFixed(0)+' ms':'none'); }

  console.log('');
  console.log('7  and off');
  if(has){ VOICE_UPGRADES.metalHats=false; const w=hit(.7,false); VOICE_UPGRADES.metalHats=true; const hp=filt(w,'highpass')[0];
    must('7  off, wave 1\\u2019s noise through one highpass', kinds(w)==='BufferSource Gain BiquadFilter StereoPanner Gain'&&hp&&hp.frequency.value===8500&&hp.Q.value===1.2&&NOISE_BANK.indexOf(w.nodes[0].n.buffer)>=0, kinds(w)+(hp?', highpass '+hp.frequency.value+' Hz Q '+hp.Q.value:'')); }
  else must('7  a switch', false, 'no VOICE_UPGRADES.metalHats');

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
