require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE SMALLER VOICE UPGRADES (review-v1.488.md, S7), as the graph builds them (the sound is measured in
   tests/sound/sw-voice-upgrades.js; the piano's partials and body are only in its rendered buffer, so they are there):
     1  the clap: four hands, each after the last by 8.5-13.5 ms and not twice the same spacing, then a room of 150-250 ms
        (longer the lower the record's clap) in two independent noises merged left and right; ECO three hands and a mono
        room; off (VOICE_UPGRADES.clap) wave 1's three bursts 11 ms apart;
     2  perc 1: three sines at 1 : 2.76 : 5.4 of the note (a free bar's first modes), each dying faster than the one under
        it, the strongest at the hit's level, all with the knock; ECO two; off a square through a bandpass;
     3  the ensemble: three lines, each with its own slow and fast LFO, started where one LFO running since the context
        began would be -- two chords apart in time continue the same cycle -- and the lines a third of a turn apart; off,
        wave 1's two LFOs per chord from zero;
     4  the ladder basses' drive eased: the moog's note into the curve at x.5 and psy's at x.6, the level made up after it
        by LEVEL_CAL.bassEase; the reese and the motif as they were.
   Fails on wave 1. */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<400) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const U=typeof VOICE_UPGRADES!=='undefined'?VOICE_UPGRADES:null;
  for(let k=0;k<8;k++) NOISE_BANK.push(mkBuf(1,8,44100));
  /* every node a call makes, in order, with what it is wired to */
  const WAVE=new Map();   /* an oscillator's PeriodicWave (the mock's nodes make up a param for any unknown property) */
  const grab=fn=>{ const out=[]; const wrap={}; for(const m of ['createGain','createBiquadFilter','createBufferSource','createStereoPanner','createOscillator','createChannelMerger','createWaveShaper','createDelay']){ wrap[m]=AC[m];
      AC[m]=function(){ const n=wrap[m].call(AC); const rec={m:m.replace('create',''),n,to:[]}; out.push(rec); const c0=n.connect; n.connect=function(d,a,b){ rec.to.push({d,in:b}); return c0.apply(n,arguments); };
        if(m==='createOscillator') n.setPeriodicWave=function(w){ WAVE.set(n,w); }; return n; }; }
    let r; try{ r=fn(); } finally{ for(const m of Object.keys(wrap)) AC[m]=wrap[m]; } return {nodes:out,ret:r}; };
  const of=(g,m)=>g.nodes.filter(x=>x.m===m);
  const start=n=>{ const e=n.gain.ev.find(x=>x[0]==='setValueAtTime'); return e?e[2]:NaN; };

  console.log('1  the clap');
  { const c=grab(()=>playClap(AC.destination,1.0,.8,{f:1700})), c2=grab(()=>playClap(AC.destination,3.7,.8,{f:1700}));
    const srcs=g=>of(g,'BufferSource'), mg=g=>of(g,'ChannelMerger');
    const hands=g=>{ const M=mg(g)[0]; return srcs(g).filter(s=>!s.to.some(e=>M&&e.d===M.n)&&!(of(g,'Gain').some(x=>x.to.some(e=>e.d&&of(g,'BiquadFilter').slice(1).some(b=>b.n===e.d))&&s.to.some(e=>e.d===x.n)))); };
    /* the hands are the sources whose envelope starts a burst; their spacing from those envelopes */
    const bursts=g=>of(g,'Gain').filter(x=>{ const ev=x.n.gain.ev; return ev.length>=2&&ev[0][0]==='setValueAtTime'&&ev[1][0]==='exponentialRampToValueAtTime'&&(ev[1][2]-ev[0][2])<.02; }).map(x=>start(x.n)).sort((a,b)=>a-b);
    const b1=bursts(c), b2=bursts(c2), gaps=b=>b.slice(1).map((x,i)=>x-b[i]);
    const g1=gaps(b1), g2=gaps(b2);
    must('1  four hands, 8.5-13.5 ms apart', b1.length===4&&g1.every(x=>x>=.0085-1e-9&&x<=.0135+1e-9), b1.length+' hand(s), '+g1.map(x=>(x*1000).toFixed(1)).join(' / ')+' ms');
    must('1  ... not twice the same spacing', g2.length===g1.length&&g1.some((x,i)=>Math.abs(x-g2[i])>1e-4), 'a later clap: '+g2.map(x=>(x*1000).toFixed(1)).join(' / ')+' ms');
    const M=mg(c)[0], into=M?srcs(c).filter(s=>s.to.some(e=>e.d===M.n)):[];
    must('1  the room: two independent noises, left and right', !!M&&into.length===2&&new Set(into.map(s=>s.to.find(e=>e.d===M.n).in)).size===2&&into[0].n.buffer!==into[1].n.buffer, M?into.length+' noises into a merger, inputs '+into.map(s=>s.to.find(e=>e.d===M.n).in).join(' and ')+(into.length===2&&into[0].n.buffer!==into[1].n.buffer?', two buffers':', one buffer'):'no merger');
    const room=f=>{ const g=grab(()=>playClap(AC.destination,1.0,.8,{f})); const R=of(g,'Gain').filter(x=>{ const ev=x.n.gain.ev; return ev.length>=2&&ev[1][0]==='exponentialRampToValueAtTime'&&(ev[1][2]-ev[0][2])>=.1; })[0]; return R?R.n.gain.ev[1][2]-R.n.gain.ev[0][2]:NaN; };
    const rl=room(1450), rh=room(2100);
    must('1  150-250 ms, longer the lower the clap', Math.abs(rl-.25)<1e-6&&Math.abs(rh-.15)<1e-6, (rl*1000).toFixed(0)+' ms at 1450 Hz, '+(rh*1000).toFixed(0)+' at 2100');
    const E0=ECO; ECO=true; const ce=grab(()=>playClap(AC.destination,1.0,.8,{f:1700})); ECO=E0;
    must('1  ECO: three hands and a mono room', bursts(ce).length===3&&mg(ce).length===0&&srcs(ce).length===4, bursts(ce).length+' hands, '+(srcs(ce).length-bursts(ce).length)+' room noise, '+mg(ce).length+' merger');
    if(U){ U.clap=false; const w=grab(()=>playClap(AC.destination,1.0,.8,{f:1700})); U.clap=true; const st=of(w,'Gain').map(x=>start(x.n));
      must('1  off: wave 1\\u2019s three bursts, 11 ms apart', st.length===3&&Math.abs(st[1]-st[0]-.011)<1e-9&&Math.abs(st[2]-st[1]-.011)<1e-9, st.length+' bursts'); }
    else must('1  a switch', false, 'no VOICE_UPGRADES.clap'); }

  console.log('');
  console.log('2  perc 1');
  { const vc={f:420,hi:1800,q:6}, g=grab(()=>playPerc(AC.destination,2.0,.8,false,vc,null)), os=of(g,'Oscillator').map(x=>x.n);
    const f=os.map(o=>{ const e=o.frequency.ev.find(x=>x[0]==='setValueAtTime'); return e?e[1]:o.frequency.value; });
    must('2  three sines at 1 : 2.76 : 5.4', os.length===3&&os.every(o=>o.type==='sine')&&Math.abs(f[1]/f[0]-2.76)<1e-9&&Math.abs(f[2]/f[0]-5.4)<1e-9, os.length+' '+(os[0]?os[0].type:'')+', '+f.map(x=>(x/f[0]).toFixed(2)).join(' : '));
    const envs=of(g,'Gain').filter(x=>x.n.gain.ev.length&&x.n.gain.ev[0][0]==='setValueAtTime'&&x.to.length&&!x.to.some(e=>e.d===AC.destination)).slice(0,3).map(x=>x.n.gain.ev);
    const dur=ev=>{ const e=ev.find(x=>x[0]==='exponentialRampToValueAtTime'); return e?e[2]-ev[0][2]:NaN; }, ds=envs.map(dur), pk=envs.map(ev=>ev[0][1]);
    must('2  each mode dies faster than the one under it', ds.length===3&&ds[0]>ds[1]&&ds[1]>ds[2], ds.map(x=>(x*1000).toFixed(0)).join(' / ')+' ms');
    const lv=.8*MIX.perc*.3;
    must('2  the strongest at the hit\\u2019s level, as the one envelope was', pk.length===3&&Math.abs(Math.max(...pk)-lv)<1e-9, pk.map(x=>x.toFixed(3)).join(' / ')+' (the hit: '+lv.toFixed(3)+')');
    must('2  ... all with the knock', os.length===3&&os.every((o,i)=>{ const e=o.frequency.ev.find(x=>x[0]==='exponentialRampToValueAtTime'); return e&&Math.abs(e[1]/f[i]-.94)<1e-9; }));
    const E0=ECO; ECO=true; const ge=grab(()=>playPerc(AC.destination,2.0,.8,false,vc,null)); ECO=E0;
    must('2  ECO: two', of(ge,'Oscillator').length===2, of(ge,'Oscillator').length+' modes');
    if(U){ U.perc=false; const w=grab(()=>playPerc(AC.destination,2.0,.8,false,vc,null)); U.perc=true; const o=of(w,'Oscillator');
      must('2  off: a square through a bandpass', o.length===1&&o[0].n.type==='square'&&of(w,'BiquadFilter').some(x=>x.n.type==='bandpass'), o.length+' '+(o[0]?o[0].n.type:'')); }
    else must('2  a switch', false, 'no VOICE_UPGRADES.perc'); }

  console.log('');
  console.log('3  the ensemble\\u2019s LFOs');
  { const W=[]; const cpw=AC.createPeriodicWave; AC.createPeriodicWave=function(re,im){ const w={re:Array.from(re),im:Array.from(im)}; W.push(w); return w; };
    const phase=o=>{ const w=WAVE.get(o); return w&&w.re?((Math.atan2(w.re[1],w.im[1])/(2*Math.PI))%1+1)%1:null; };
    const one=t9=>{ const g=grab(()=>ensembleFx(AC.createGain(),AC.createGain(),t9,2,1)); return of(g,'Oscillator').map(x=>({f:x.n.frequency.value,ph:phase(x.n)})); };
    const A=one(1.0), B=one(4.3);
    const slow=A.filter(x=>x.f===.62), fast=A.filter(x=>x.f===5.8);
    must('3  three lines, each with its own slow and fast LFO', slow.length===3&&fast.length===3, slow.length+' slow, '+fast.length+' fast');
    const d=(a,b)=>{ let x=((a-b)%1+1)%1; return Math.min(x,1-x); };
    const third=L=>L.length===3&&d(L[1].ph,L[0].ph+1/3)<=1/64&&d(L[2].ph,L[0].ph+2/3)<=1/64;
    must('3  ... the lines a third of a turn apart', slow.every(x=>x.ph!=null)&&third(slow)&&third(fast), slow.map(x=>x.ph==null?'-':(x.ph*360).toFixed(0)).join(' / ')+' degrees');
    const B6=B.filter(x=>x.f===.62);
    must('3  where one LFO running since the start would be (two chords 3.3 s apart)', slow.length===3&&B6.length===3&&d(slow[0].ph,.62*1.0)<=1/64&&d(B6[0].ph,.62*4.3)<=1/64, slow.length?((slow[0].ph*360).toFixed(0)+' and '+(B6[0]?(B6[0].ph*360).toFixed(0):'-')+' degrees, one cycle expects '+((.62*1.0%1)*360).toFixed(0)+' and '+((.62*4.3%1)*360).toFixed(0)):'');
    AC.createPeriodicWave=cpw;
    if(U){ U.ensemble=false; const w=one(1.0); U.ensemble=true;
      must('3  off: wave 1\\u2019s two LFOs per chord', w.length===2&&w.every(x=>x.ph==null), w.length+' LFO(s)'); }
    else must('3  a switch', false, 'no VOICE_UPGRADES.ensemble'); }

  console.log('');
  console.log('4  the ladder basses\\u2019 drive');
  { const drive=model=>{ const g=grab(()=>bassModels(AC.destination,1.0,36,.3,.7,900,{model,drive:1,q:6,cut:1,det:5,dec:1,wave:'sawtooth',lfoRate:.05,lfoPh:0,lfoDepth:.8,subMix:.22,color:'ladder',foldD:2},null,null));
      const ws=of(g,'WaveShaper').slice(-1)[0]; if(!ws) return null;   /* the drive is the last shaper (the motif's wavefolder comes first) */ const ins=of(g,'Gain').find(x=>x.to.some(e=>e.d===ws.n)), outs=of(g,'Gain').find(x=>ws.to.some(e=>e.d===x.n)); return {i:ins?ins.n.gain.value:NaN,o:outs?outs.n.gain.value:NaN}; };
    const want=(model,n)=>{ const q=2, H=n>1?1:2; return {i:1/(SAT_K*n*H), o:n>1?n*Math.tanh(q)/q:Math.tanh(q*H)/Math.tanh(q)}; };
    const E=typeof BASS_DRIVE_EASE!=='undefined'?BASS_DRIVE_EASE:{}, C=(typeof LEVEL_CAL!=='undefined'&&LEVEL_CAL.bassEase)||{};
    for(const [m,n] of [['moog',2],['psy',1]]){ const a=drive(m), w=want(m,n), e=E[m];
      must('4  '+m+': into the curve at x'+(e||'?')+', made up after it', !!a&&!!e&&Math.abs(a.i/w.i-e)<1e-9&&Math.abs(a.o/w.o-C[m])<1e-9, a?('x'+(a.i/w.i).toFixed(3)+' in, x'+(a.o/w.o).toFixed(3)+' out'):'no drive'); }
    for(const [m,n] of [['reese',2],['motif',1]]){ const a=drive(m), w=want(m,n);
      must('4  '+m+': as it was', !!a&&Math.abs(a.i-w.i)<1e-12&&Math.abs(a.o-w.o)<1e-12, a?('x'+(a.i/w.i).toFixed(3)+' in, x'+(a.o/w.o).toFixed(3)+' out'):'no drive'); } }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
