require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- A DRUM HIT'S SHAPE IS NOT ITS LEVEL (review-v1.488.md, H15).
   Every drum envelope ramped exponentially from its level to a fixed floor of .001, with the velocity, the fader and the
   motion multiplied into the level first: a quieter hit had fewer decibels to fall in the same time, and rang longer.
   On the emulator, to -20 dB at v 1 and at v .25: the closed hat 19.3 and 25.9 ms, the perc 33 and 45, the snare 54 and
   75, the clap 80 and 105 -- ghost notes longer than accents, the opposite of a drum, and a "hats step back" move washed
   the hats out. The floor now moves with the level (hitEnd), so every hit has the shape the same hit has as it was
   voiced: at the plan's reference velocity (.7) and its lane's default fader -- wave 1's hit, to the sample. Read from
   the envelopes each voice schedules (a recording param mock), each hit struck at v 1 and at v .25 at the same moment
   (so its per-hit variation is the same):
     1  every exponential fall covers the same number of decibels at both velocities, in every drum voice: the closed and
        the open hat, perc 1 at both pitches, the snare in each of its modes, the clap, the 909 handclap, perc 2 and perc 3
        in each of their modes, the ride and the low tom;
     2  so no quieter hit rings longer: the time to -20 dB of a hit's first envelope at v .25 is no longer than at v 1
        (with the metal hats, S5, a harder hat is longer on purpose);
     3  the fader is a level too: a closed hat at a fader of .45 falls as far as one at 1, and so does perc 1;
     4  as voiced (v .7, every fader at its default) every floor is the .001 it always was: the default mix keeps its sound;
     5  and with the switch off (VOICE_UPGRADES.hitShape) the floor is wave 1's fixed .001 again.
   Fails on wave 1 (copy this file into a copy of base2's tests/ and run it there). */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<400) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const made=[]; const cg=AC.createGain.bind(AC); AC.createGain=function(){ const g=cg(); made.push(g); return g; };
  /* the falls a hit schedules: each exponential ramp against the value its envelope stood at before it */
  const falls=fn=>{ made.length=0; fn(); const out=[];
    for(const g of made){ const ev=g.gain.ev; let v0=null, t0=null, last=null;
      for(const e of ev){ if(e[0]==='setValueAtTime'||e[0]==='linearRampToValueAtTime'){ v0=e[1]; t0=e[2]; }
        else if(e[0]==='exponentialRampToValueAtTime'){ if(v0>0&&e[1]>0){ last={db:20*Math.log10(v0/e[1]),dur:e[2]-t0,floor:e[1],amp:v0<10}; out.push(last); } v0=e[1]; t0=e[2]; } }
      if(last) last.last=true; }
    return out; };
  const t=1.234, hv={hp:8500,dec:.045,odec:.32};
  const V=[['the closed hat',v=>playHat(AC.destination,t,v,false,hv,0,null)],['the open hat',v=>playHat(AC.destination,t,v,true,hv,0,null)],
    ['perc 1, low',v=>playPerc(AC.destination,t,v,false,{f:420,hi:1800,q:6},null)],['perc 1, high',v=>playPerc(AC.destination,t,v,true,{f:420,hi:1800,q:6},null)]]
    .concat(['classic','crack','tight','fat','noisy','brush'].map(m=>['the snare, '+m,v=>playSnare909(AC.destination,t,v,{tune:1,snappy:.8,dec:1,mode:m})]))
    .concat([['the clap',v=>playClap(AC.destination,t,v,{f:1700})],['the 909 handclap',v=>playHClap909(AC.destination,t,v,{tune:1,dec:1})]])
    .concat(['click','latex','shaker','rim','metal'].map(m=>['perc 2, '+m,v=>playPerc2(AC.destination,t,v,{mode:m,f:1,dec:1,tone:1,q:1.8,ratio:1.48},null)]))
    .concat(['conga','zap','rubber','timbale','wood'].map(m=>['perc 3, '+m,v=>playPerc3(AC.destination,t,v,{mode:m,f:1,dec:1},null)]))
    .concat([['the ride',v=>playRide909(AC.destination,t,v,{hp:8200,dec:.32})],['the low tom',v=>playLowTom(AC.destination,t,v,{f:96})]]);
  const t20=f=>f.dur*20/f.db;

  console.log('1  every fall covers the same decibels, struck at v 1 and at v .25');
  const off=[], loud={}, soft={};
  for(const [nm,fn] of V){ const a=falls(()=>fn(1)), b=falls(()=>fn(.25)); loud[nm]=a; soft[nm]=b;
    const same=a.length>0&&a.length===b.length&&a.every((x,i)=>Math.abs(x.db-b[i].db)<1e-6);
    if(!same) off.push(nm+' ('+(a[0]?a[0].db.toFixed(1):'-')+' / '+(b[0]?b[0].db.toFixed(1):'-')+' dB)'); }
  must('1  in all '+V.length+' drum voices', off.length===0, off.length?off.length+' fall further loud than soft: '+off.slice(0,4).join(', ')+(off.length>4?' ...':''):'the closed hat '+loud['the closed hat'][0].db.toFixed(1)+' dB at both, the clap '+loud['the clap'][0].db.toFixed(1));

  console.log('');
  console.log('2  no quieter hit rings longer (the first envelope, to -20 dB)');
  for(const nm of ['the closed hat','perc 1, low','the snare, classic','the clap']){ const a=t20(loud[nm][0]), b=t20(soft[nm][0]);
    must('2  '+nm, b<=a+1e-9, (b*1000).toFixed(1)+' ms at v .25, '+(a*1000).toFixed(1)+' at v 1'); }

  console.log('');
  console.log('3  the fader is a level, not a length');
  for(const [nm,ch,fn] of [['the closed hat','hat',v=>playHat(AC.destination,t,v,false,hv,0,null)],['perc 1','perc',v=>playPerc(AC.destination,t,v,false,{f:420,hi:1800,q:6},null)]]){
    const m0=MIX[ch]; MIX[ch]=1; const a=falls(()=>fn(.7)); MIX[ch]=.45; const b=falls(()=>fn(.7)); MIX[ch]=m0;
    must('3  '+nm+' at a fader of .45 and of 1', a.length&&Math.abs(a[0].db-b[0].db)<1e-6, a[0].db.toFixed(1)+' / '+b[0].db.toFixed(1)+' dB'); }

  console.log('');
  console.log('4  as voiced, nothing moves');
  /* the voices as wave 1 built them (the hats' and perc 1's upgrades off, S5 and S7: their envelopes carry levels of
     their own), each envelope's last fall: its floor */
  { const M0=Object.assign({},MIX); Object.assign(MIX,MIX0); const fl=[];
    const U=typeof VOICE_UPGRADES!=='undefined'?VOICE_UPGRADES:null, U0=U?Object.assign({},U):null; if(U){ U.metalHats=false; U.perc=false; U.clap=false; }
    for(const [nm,fn] of V){ const f=falls(()=>fn(LEVEL_PLAN.vRef)); for(const x of f) if(x.last&&x.amp&&Math.abs(x.floor-.001)>1e-12&&Math.abs(x.floor-.0005)>1e-12&&Math.abs(x.floor-.0001)>1e-12) fl.push(nm); }
    if(U) Object.assign(U,U0); Object.assign(MIX,M0);
    must('4  every floor at v .7 and the default fader is the fixed floor it was', fl.length===0, fl.length?[...new Set(fl)].join(', '):'.001 (the stick .0005, the tom .0001)'); }

  console.log('');
  console.log('5  and the switch');
  { const has=typeof VOICE_UPGRADES!=='undefined'&&('hitShape' in VOICE_UPGRADES);
    let ok=false, v9='no VOICE_UPGRADES.hitShape';
    if(has){ VOICE_UPGRADES.hitShape=false; const b=falls(()=>playClap(AC.destination,t,.25,{f:1700})); VOICE_UPGRADES.hitShape=true;
      ok=b.length>0&&b.every(x=>Math.abs(x.floor-.001)<1e-12); v9='the clap at v .25 ramps to '+(b[0]?b[0].floor:'-')+', wave 1\\u2019s fixed floor'; }
    must('5  off, every floor is wave 1\\u2019s again', ok, v9); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
