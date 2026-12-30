require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.456 -- A STAGE NOBODY HEARS IS NOT PROCESSED.
   The browser processes every node that is fed and wired to the output, whatever the gain after it says. Each deck
   fed all five mastering topologies and kept one with a volume switch; the drum parallel compressor, the drive stage
   and the percussion room ran behind gains of zero; and the lane guards' native fallback compressors went on working
   after the lookahead limiter took over. A stage now hangs off a gate on its INPUT: plugged in while it can be heard,
   unplugged once it cannot. The sound is identical -- the stages contributed exactly zero -- and the sound tier
   renders the same samples as v1.455; this suite reads the graph.
   "Fed" here means reachable from the deck's own input buses, which is what the audio thread has to process. */
eval(js+`;(function(){
  AC=new Ctx(); CT=()=>AC.currentTime; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(60)+v);
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const d=decks[0], A=d.audio;
  const KIND=new Map(); { const ids=new Set(); for(const k of Object.keys(A)){ const n=A[k]; const add=x=>{ if(x&&x.__id) KIND.set(x.__id,x.__kind); };
      if(n&&n.__id) add(n); else if(n&&typeof n==='object') for(const k2 of Object.keys(n)) add(n[k2]); } }
  const allKinds=new Map(); // every node the harness made, by id
  const fed=()=>{ const seeds=['pump','dry','percBus','pIn','cBus','cdIn','cRvIn','padIn','rIn','bassHP','aBus','mIn','g'].map(k=>A[k]).filter(x=>x&&x.__id).map(x=>x.__id);
    const seen=new Set(seeds), q=seeds.slice(); while(q.length){ const n=q.shift(); const o=OUT.get(n); if(o) for(const e of o) if(!seen.has(e[1])){ seen.add(e[1]); q.push(e[1]); } } return seen; };
  /* the deck's own stages (the master chain after the decks is shared, and counted once elsewhere) */
  const OWN=new Set(); for(const k of Object.keys(A)){ const n=A[k]; if(n&&n.__id) OWN.add(n.__id); else if(n&&typeof n==='object') for(const k2 of Object.keys(n)){ const m=n[k2]; if(m&&m.__id) OWN.add(m.__id); } }
  for(const gd of [A.padGuard,A.cGuard,A.cEchoGuard]) if(gd&&gd.fallback) OWN.add(gd.fallback.__id);   // each lane guard's native fallback compressor (the chord echo's own guard since v1.488)
  const heavy=S=>{ const c={comp:0,shaper:0,convolver:0}; for(const id of S){ if(!OWN.has(id)) continue; const k=names[id]; if(k in c) c[k]++; } return c; };
  const isFed=n=>fed().has(n.__id);
  const settle=s=>{ AC.currentTime+=s; fireEnded(); };
  const say=c=>c.comp+' compressors, '+c.shaper+' saturators, '+c.convolver+' reverbs';

  console.log('the deck as built, before any record');
  const built=heavy(fed());
  P('fed', say(built));
  must('no mastering topology is plugged in yet', Object.values(A.mdGate).every(g=>!g.on));

  console.log('');
  console.log('a record loads');
  const tr=composeTrack({camelot:5,bpm:124,energy:6,style:'tech house'});
  loadDeck(0,tr); settle(1);
  const id=(tr.music&&tr.music.mastering&&A.mdGains[tr.music.mastering.id])?tr.music.mastering.id:'clean';
  const plugged=Object.keys(A.mdGate).filter(k=>A.mdGate[k].on);
  must('exactly one mastering topology is plugged in: the one it asks for', plugged.length===1&&plugged[0]===id, plugged.join(', ')+' (asked for '+id+')');
  const heads={clean:A.mdCleanComp,glue:A.mdGlueSat,punch:A.mdPunchComp,dense:A.mdDenseSat,airy:A.mdAirComp};
  must('and the other four are not fed', Object.keys(heads).filter(k=>k!==id).every(k=>!isFed(heads[k])));
  const G=tr.voice&&tr.voice.drumGlue;
  must('the drum parallel compressor is fed only if the record asks for it', isFed(A.drumPar)===!!(G&&G.par>0), (G&&G.par>0)?'it does':'it does not');
  must('the drive stage is not fed while it is parked', !isFed(A.dws));
  const pf=tr.voice.pfx||{rev:.08};
  must('the percussion room is fed when the record sends to it', isFed(A.pRv)===!!(pf.rev>0&&!tr.precise));
  const now=heavy(fed());
  P('fed now', say(now));

  console.log('');
  console.log('a drive move, and after it');
  driveSet(A,.45,.7,AC.currentTime+.1,.12);
  must('a drive move plugs the stage in', isFed(A.dws));
  driveSet(A,0,1,AC.currentTime+2,.35);
  settle(2.5); must('still in while it rings down', isFed(A.dws));
  settle(3); must('and out once the last move has parked it', !isFed(A.dws));
  driveSet(A,.5,.65,AC.currentTime+.1,.5); driveSet(A,0,1,AC.currentTime+4,.012);
  driveSet(A,.38,.8,AC.currentTime+1,.3); driveSet(A,0,1,AC.currentTime+6,.3);
  settle(4.5); must('two moves overlapping: the stage stays in until the later one parks it', isFed(A.dws));
  settle(5); must('then goes out', !isFed(A.dws));

  console.log('');
  console.log('a record that asks for another topology');
  const want=['clean','glue','punch','dense','airy'].find(k=>k!==id);
  const tr2=composeTrack({camelot:6,bpm:124,energy:6,style:'tech house'}); tr2.music.mastering=Object.assign({},tr2.music.mastering,{id:want});
  loadDeck(0,tr2);
  must('the new one is plugged in at once', A.mdGate[want].on);
  must('the old one stays in while its gain closes', A.mdGate[id].on);
  settle(.5); must('and is unplugged after', !A.mdGate[id].on);

  console.log('');
  console.log('the lane guards');
  /* the mock has no AudioWorklet, so the guards stay on their native fallback here, which is right; the sound tier
     renders with the lookahead limiter, where the fallback is unplugged */
  must('without a lookahead limiter the fallback keeps working', isFed(A.cGuard.in)&&A.cGuard.mode==='native fallback');

  console.log('');
  P('the deck own heavy stages fed with a record', say(now));
  must('a deck feeds one mastering compressor, not five', ['mdCleanComp','mdGlueComp','mdPunchComp','mdDenseComp','mdAirComp'].filter(k=>isFed(A[k])).length===1);
  must('at most eight compressors where there were twelve (five with the lookahead limiter)', now.comp<=8, now.comp+' (v1.455: 12 -- the five topologies, the parallel, the four lanes and bus, the two fallbacks; since v1.488 three fallbacks, the chord echo\\u2019s guard among them, each unplugged once the limiter loads)');
  /* ...and a fifth on a record that crushes (v1.471: the crusher is plugged in only while it is heard, and this record's seed is the night's own draw) */
  const crush9=!!(tr.mfx&&tr.mfx.crush>0&&!tr.mfxRide);
  must('four saturators where there were seven', now.shaper<=4+(crush9?1:0), now.shaper+(crush9?' on a crushing record':'')+' (v1.455: 7)');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
