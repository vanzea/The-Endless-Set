require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- A LEVEL MOVE MOVES ALL OF WHAT IT NAMES (review-v1.488.md, H3 and H6).
   H3: the chord and pad level moves only moved the dry sound. A chord takes its hall and far field sends from its own
   gain, in front of the chord bus, while the chord level rides cMk behind it: with the chord level at x0.25 the chord
   lane fell 12 dB and its hall and HORIZON not at all (tests/sound/sp-level-moves-heard.js renders it). The pad's level
   move, its room and its exposure were written on padDry alone, while its echo and hall are fed from padLp, 9-20 dB
   over the dry pad: a -14 dB move moved the deck 0.9 dB.
   H6: the ghost hats, the JAM's substituted open hat and the percussion's fills and rolls played at fixed levels while
   the hits around them took the hat and percussion level moves (with the hats at -8.4 dB a ghost came up from 10 dB
   under the downbeat hat to 2 dB under).
     1  a chord's hall and far field sends go in through the chord level, the pad's and the arp's do not;
     2  a bar's chord level move writes the chords' hall and far field sends with cMk, the same value, the same glide;
     3  the pad's level, room and exposure act at the head of its lane, after its guard, where its echo and hall
        are fed: a pad strike under a groove with the pad at x0.2 writes x0.11 there, and the dry pad keeps only its
        distance;
     4  the ghost hats, the JAM's open hat, the percussion's fill accents, its fill figure and its roll take the
        level moves: each hit at x0.38 (the hats) or x0.40 (the percussion) of what it plays without them. */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<4000) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const d=decks[0], A=d.audio;
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const spec=(i,style)=>({seed:S9(i,77),style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:3+(i%6),personaIdx:i%PERSONAS.length,producerIdx:i%PRODUCERS.length});
  const find=(styles,ok,cap)=>{ for(let i=0;i<(cap||400);i++){ const tr=composeTrack(spec(i,styles[i%styles.length])); if(ok(tr)) return tr; } return null; };
  const into=(n)=>{ const o=OUT.get(n&&n.__id); return o?[...o].map(e=>e[1]):[]; };
  const last=(p,m)=>{ for(let i=p.ev.length-1;i>=0;i--) if(p.ev[i][0]===(m||'setTargetAtTime')) return p.ev[i]; return null; };
  let FORCE=null; { const mmv=musicMotionValue; musicMotionValue=function(t,b,k){ return (FORCE&&FORCE[k]!=null)?FORCE[k]:mmv.apply(this,arguments); }; }

  console.log('1  the chords\\u2019 sends');
  { const tr=find(['deep minimal','ambient techno','progressive house'],t=>!!(t.voice.chd.hz&&t.voice.chd.hz.send>0&&t.chords.length));
    d.track=tr; applyMfx(d,tr);
    const id0=globalThis.id; playChord(A.cBus,AC.currentTime+.1,[57,60,64],.5,.7,2000,Object.assign({},tr.voice.chd,{mode:'stab'}),A.cdIn,A.cRvIn);
    const made=[]; for(let n=id0+1;n<=globalThis.id;n++) made.push(n);
    const toHall=made.filter(n=>{ const o=OUT.get(n); return o&&[...o].some(e=>e[1]===A.cRvIn.__id); }).length;
    const viaLvl=!!A.cRvLvl&&made.filter(n=>{ const o=OUT.get(n); return o&&[...o].some(e=>e[1]===A.cRvLvl.__id); }).length;
    const hzVia=!!A.hzLvl&&made.filter(n=>{ const o=OUT.get(n); return o&&[...o].some(e=>e[1]===A.hzLvl.__id); }).length;
    must('1  a chord\\u2019s hall send goes in through the chord level', viaLvl===1&&toHall===0, (viaLvl||0)+' through it, '+toHall+' straight to the hall (v1.489: straight in)');
    must('1  ...and its far field send', hzVia===1&&into(A.hzLvl).indexOf(A.hzIn.__id)>=0, (hzVia||0)+' through the chord level, into HORIZON\\u2019s input');
    must('1  the chord level leads into the hall, the pad\\u2019s send goes straight in', !!A.cRvLvl&&into(A.cRvLvl).indexOf(A.cRvIn.__id)>=0&&into(A.padRvWet).indexOf(A.cRvIn.__id)>=0, 'cRvLvl -> cRvIn; padRvWet -> cRvIn'); }

  console.log('');
  console.log('2  a bar of a chord level move');
  { const tr=find(['deep minimal','tech house'],t=>!!(t.music&&t.music.motion&&t.chords.length&&t.voice.chd.hz&&t.voice.chd.hz.send>0));
    loadDeck(0,tr); transport.running=true; state.primary=0; d.xGain=1;
    FORCE={chordGain:.25}; for(const b of [8,9]){ d.barCache=barMutations(tr,b); d.barCache.bar=b; onBar(d,b,AC.currentTime+.1+(b-8)*2); } FORCE=null;
    const mk=last(A.cMk.gain), rv=A.cRvLvl&&last(A.cRvLvl.gain), hz=A.hzLvl&&last(A.hzLvl.gain);
    const ok=mk&&rv&&hz&&Math.abs(mk[1]-A.cMk.base*.25)<1e-9&&Math.abs(rv[1]-.25)<1e-9&&Math.abs(hz[1]-.25)<1e-9&&rv[3]===mk[3]&&hz[3]===mk[3]&&rv[2]===mk[2];
    must('2  the hall and far field sends ride the chord level with cMk', !!ok, mk?('cMk x'+(mk[1]/A.cMk.base).toFixed(2)+' (tau '+mk[3]+'), the hall send '+(rv?'x'+rv[1].toFixed(2)+' (tau '+rv[3]+')':'not written')+', the far field '+(hz?'x'+hz[1].toFixed(2):'not written')+' (v1.489: neither)'):'no level written'); }

  console.log('');
  console.log('3  the pad');
  { must('3  the pad\\u2019s level sits behind its guard, in front of its lowpass', !!A.padLvl&&into(A.padGuard.out).indexOf(A.padLvl.__id)>=0&&into(A.padLvl).indexOf(A.padLp.__id)>=0&&into(A.padGuard.out).indexOf(A.padLp.__id)<0, A.padLvl?'guard -> padLvl -> padLp (the dry pad, its echo and its hall all after it)':'no such stage (v1.489: the guard feeds padLp)');
    let tr=null, bar=-1;
    for(let i=0;i<400&&!tr;i++){ const t9=composeTrack(spec(i,['progressive house','deep minimal','soul house','lo-fi house'][i%4]));
      if(!(t9.pad&&t9.music&&t9.music.motion)||t9.pad.far||(t9.theme&&t9.theme.motif==='pad')) continue;
      let a=0; for(const sc of t9.sections){ if(sc.n==='groove'&&sc.purpose!=='expose'&&!padRoomAt(sc.n,sc,t9)&&padPlaysAt(sc.n,sc,t9)) for(let b=a;b<a+sc.b;b++) if(b%t9.pad.bars===0&&!(themeAt(t9,b,sc)&&themeAt(t9,b,sc).st==='withhold')){ tr=t9; bar=b; break; } if(tr) break; a+=sc.b; } }
    let lvl=null, dry=null;
    if(tr){ loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; state.primary=0; d.xGain=1; d.step=bar*16; d.barCache={bar:-1};
      FORCE={padGain:.2}; try{ scheduleDeckStep(d,AC.currentTime+.05,60/tr.bpm/4); }catch(e){} FORCE=null;
      const l9=A.padLvl&&last(A.padLvl.gain), d9=last(A.padDry.gain); lvl=l9?l9[1]:null; dry=d9?d9[1]:null; }
    must('3  a pad under a groove at x0.2: the level, the room, at the head', lvl!=null&&Math.abs(lvl-.55*.2)<1e-9, tr?('x'+(lvl==null?'-':lvl.toFixed(3))+' for the whole pad (x0.11 = the room .55 x the move .2; v1.489: on the dry pad only)'):'no pad record');
    must('3  ...and the dry pad its distance only', dry!=null&&Math.abs(dry-.40)<1e-9, 'padDry '+(dry==null?'-':dry.toFixed(3))+' (.40, a near pad; v1.489: .044)'); }

  console.log('');
  console.log('4  the extras take the level moves');
  { const CAP=[]; let D9=null;
    const kH=playHat, kP=playPerc;
    /* each hit, with what kind of extra it is: worked out from the bar's own mutations, at the step it plays on, and from
       the level that extra is written at (read on the run without the moves, where it is its own) */
    const is=(a,b)=>Math.abs(a-b)<1e-9;
    playHat=function(out,t,v,open){ const M=D9&&D9.barCache, s=D9?D9.step%16:-1, g9=D9&&D9.track&&D9.track.groove; let k=null;
      if(M&&g9){ if(!open&&s===M.ghostStep&&v>=g9.ghostLo-1e-9&&v<=g9.ghostHi+1e-9) k='ghost hat'; else if(open&&M.jam&&s===M.jam.oh&&is(v,.7)) k='JAM open hat'; }
      CAP.push([k,v]); return kH.apply(this,arguments); };
    playPerc=function(out,t,v){ const M=D9&&D9.barCache, s=D9?D9.step%16:-1; let k=null;
      if(M&&D9.track&&!D9.track.gesture&&!D9.track.phasing){ if(M.fill&&M.fillSteps.indexOf(s)>=0&&is(v,.9)) k='fill accent'; else if(M.bigFill&&M.fillKind==='perc'&&s>=10&&is(v,.35+(s-10)*.08)) k='fill figure'; else if(M.edit==='percRoll'&&s%2===0&&is(v,.45)) k='perc roll'; }
      CAP.push([k,v]); return kP.apply(this,arguments); };
    const play=(tr,bar,F)=>{ D9=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; D9.xGain=1; D9.step=bar*16; D9.barCache={bar:-1};
      const sd=60/tr.bpm/4; FORCE=F; const c0=CAP.length;
      for(let k=0;k<16;k++){ try{ scheduleDeckStep(D9,AC.currentTime+.05,sd); }catch(e){ D9.step++; } AC.currentTime+=sd; }
      fireEnded(); FORCE=null; return CAP.splice(c0); };
    /* a bar of each, found from the bars' own mutations */
    const want={'ghost hat':(tr,M,sc)=>sc.m.h&&!tr.precise, 'JAM open hat':(tr,M,sc)=>sc.m.h&&M.jam&&M.jam.oh>=0, 'fill accent':(tr,M,sc)=>sc.m.p&&M.fill&&M.fillSteps.length>0,
      'fill figure':(tr,M,sc)=>sc.m.k&&M.bigFill&&M.fillKind==='perc', 'perc roll':(tr,M,sc)=>sc.m.p&&M.edit==='percRoll'};
    const pool={'JAM open hat':['wizard techno'],'perc roll':['tech house']}, T={};
    for(const k of Object.keys(want)){ const st=pool[k]||['tech house','afro house','minimal 909','micro house']; let tries=0;
      for(let i=0;i<300&&!T[k]&&tries<60;i++){ const tr=composeTrack(spec(i,st[i%st.length])); if(tr.gesture||tr.phasing||(k==='perc roll'&&!tr.phraseEditsEnabled)) continue;
        for(let b=8;b<tr.totalBars-1&&!T[k]&&tries<60;b++){ const M=barMutations(tr,b), sc=sectionAt(tr,b); if(!want[k](tr,M,sc)) continue;
          tries++; if(play(tr,b,{hatGain:1,percGain:1}).some(x=>x[0]===k)) T[k]={tr,bar:b}; } } }   /* the first such bar where one plays */
    const seen={}, off={};
    for(const k of Object.keys(want)){ const t9=T[k]; if(!t9) continue;
      const a=play(t9.tr,t9.bar,{hatGain:1,percGain:1}), b=play(t9.tr,t9.bar,{hatGain:.38,percGain:.4}), n=Math.min(a.length,b.length);
      for(let i=0;i<n;i++){ const k2=a[i][0]; if(k2!==k||!(a[i][1]>0)) continue; seen[k]=(seen[k]||0)+1;
        const w=/hat/.test(k)?.38:.4, r=b[i][1]/a[i][1]; if(Math.abs(r-w)>1e-9) off[k]=(off[k]||0)+1; } }
    playHat=kH; playPerc=kP;
    for(const k of Object.keys(want))
      must('4  '+k+'s', (seen[k]||0)>0&&!off[k], T[k]?((seen[k]||0)+' hit(s) in bar '+T[k].bar+' of a '+T[k].tr.genre+' record, '+(off[k]||0)+' at their own level instead (v1.489: every one)'):'no such bar found'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
