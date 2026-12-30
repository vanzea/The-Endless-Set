require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.501 -- THE PIANO IS READY BEFORE IT PLAYS, AND ITS CACHE IS A TRUE LRU (review-v1.499.md, 1.3).
   A note not yet rendered played the live toy-piano stab in its place, so each record's first chord of every note was the
   stand-in. The notes are known at the composition (chords x the bar's harmony): pianoPrepare renders them in tasks of
   their own when the deck loads. The cache dropped the oldest-RENDERED note; a hit now refreshes it.
     1  pianoPlan lists the record's notes (and nothing for a record without a piano)
     2  after loadDeck and the idle tasks, the notes the record plays are in the cache: played through, the stand-in
        (pianoBuffer returning null) is not heard on the first strike -- against v1.500's, where every first strike was
     3  never more than the cache holds, soft hammers first (cap 16 on LITE, 32 otherwise)
     4  LRU: a note played again outlives notes rendered after it; the one used longest ago goes
   Fails on v1.500 (no pianoPlan / pianoPrepare / pianoTouch). */
eval(js+`;(async function(){
  AC=new Ctx(); djLog=function(){}; clog=function(){}; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const P=(l,v)=>console.log('  '+String(l).padEnd(72)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const tick=()=>new Promise(r=>setTimeout(r,0));
  const mk=(k,eng)=>{ const b=STYLES['deep house'].tempo, tr=composeTrack({seed:9100+k*37,style:'deep house',camelot:1+k*3,bpm:Math.round((b[0]+b[1])/2),energy:5+k}); tr.voice.chd.engine=eng; return tr; };
  const reset=()=>{ PIANO.sr=0; PIANO.map={}; PIANO.order=[]; PIANO.busy={}; };

  console.log('1  the plan');
  { const a=mk(1,'piano'), b=mk(1,'rhodes'); b.voice.pad&&(b.voice.pad.engine==='piano'&&(b.voice.pad.engine='rhodes'));
    const pa=pianoPlan(a), pb=pianoPlan(b);
    must('1  a piano record lists its notes (distinct, sounding range)', pa.length>=3&&new Set(pa).size===pa.length&&pa.every(m=>m>=24&&m<=108), pa.length+' notes, '+Math.min(...pa)+'-'+Math.max(...pa));
    must('1  a record without a piano lists none', pb.length===0, pb.length+''); }

  console.log('');
  console.log('2  the first strike');
  { reset(); initAudio(); initMeters(); decks[0]=mkDeck(0);
    const tr=mk(1,'piano'); const plan=pianoPlan(tr);
    pianoPrepare(tr); for(let i=0;i<400&&Object.keys(PIANO.map).length<Math.min(plan.length*2,PIANO.cap);i++) await tick();
    const have=Object.keys(PIANO.map).length;
    must('2  the idle tasks fill the cache with the record\\'s notes', have>=Math.min(plan.length*2,PIANO.cap), have+' of '+Math.min(plan.length*2,PIANO.cap));
    let miss=0, n=0; for(const m of plan){ n++; if(!pianoBuffer(m,0)) miss++; }
    must('2  every note\\'s first strike (soft hammer) is the rendered one', miss===0&&n>0, miss+' stand-ins of '+n);
    reset(); let m0=0; for(const m of plan) if(!pianoBuffer(m,0)) m0++;
    must('2  control: without the prepare, every first strike is the stand-in', m0===plan.length, m0+' of '+plan.length);
    for(let i=0;i<50;i++) await tick(); }

  console.log('');
  console.log('2b the plan is the notes the scheduler asks for');
  { reset(); initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); let ask=0, out=0;
    for(const [st,k] of [['deep house',0],['deep house',1],['soul house',1],['soul house',2]]){ const b=STYLES[st].tempo, tr=composeTrack({seed:9100+k*37,style:st,camelot:1+k*3,bpm:Math.round((b[0]+b[1])/2),energy:5+k}); tr.voice.chd.engine='piano';
      const pl=new Set(pianoPlan(tr)), orig=pianoBuffer; const asked=new Set(); pianoBuffer=function(m,l){ asked.add(Math.round(m)|0); return orig.apply(this,arguments); };
      const d=decks[0]; d.track=tr; d.playing=true; d.barCache={bar:-1}; d.xGain=1; d.step=0; transport.bpm=tr.bpm;
      for(let b2=0;b2<Math.min(tr.totalBars,48);b2++){ d.barCache={bar:-1}; for(let q=b2*16;q<b2*16+16;q++){ d.step=q; try{ scheduleDeckStep(d,AC.currentTime+.1,15/tr.bpm); }catch(e){} AC.currentTime+=15/tr.bpm; } }
      pianoBuffer=orig; ask+=asked.size; for(const m of asked) if(!pl.has(m)) out++; }
    must('2b four records played through 48 bars: every note asked for was in the plan', ask>=20&&out===0, out+' outside the plan of '+ask+' notes asked'); }

  console.log('');
  console.log('3  the room');
  { for(let i=0;i<300;i++) await tick();   // the stand-in renders 2b asked for land first
    reset(); const tr=mk(2,'piano'); const plan=pianoPlan(tr); const cap0=PIANO.cap;
    for(const cap of [16,32]){ reset(); PIANO.cap=cap; pianoPrepare(tr); for(let i=0;i<400;i++) await tick();
      const ks=Object.keys(PIANO.map).map(Number), soft=ks.filter(k=>!(k&1)).length;
      must('3  cap '+cap+': no more than the cache holds, soft hammers first', ks.length<=cap&&ks.length===Math.min(plan.length*2,cap)&&soft===Math.min(plan.length,cap), ks.length+' cached ('+soft+' soft) of '+plan.length+' notes'); }
    PIANO.cap=cap0; }

  console.log('');
  console.log('4  the LRU');
  { reset(); initAudio(); PIANO.sr=AC.sampleRate; PIANO.cap=4; globalThis.__rsBuild=true;
    pianoBuffer(60,0); pianoBuffer(62,0); pianoBuffer(64,0); pianoBuffer(65,0);   // full: 60 62 64 65
    pianoBuffer(60,0);                                                           // 60 played again: now the youngest
    pianoBuffer(67,0);                                                           // one in: the oldest-used (62) goes, not 60
    const has=m=>!!PIANO.map[m*2];
    must('4  the note played again outlives the ones rendered after it', has(60)&&!has(62)&&has(64)&&has(65)&&has(67), [60,62,64,65,67].map(m=>m+(has(m)?'+':'-')).join(' '));
    pianoBuffer(64,0); pianoBuffer(69,0);
    must('4  and the next to go is the one used longest ago (65)', has(64)&&!has(65)&&has(60)&&has(67)&&has(69), [60,64,65,67,69].map(m=>m+(has(m)?'+':'-')).join(' '));
    globalThis.__rsBuild=false; reset(); }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
