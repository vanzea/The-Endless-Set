require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- ONE SWING GRID (review-v1.488.md, Y6). The hats, the percussion and the vocal chops took the whole swing,
   the bass half of it and the chords none. At v1.489, through the scheduler (12 records a style): in UK garage (22 ms
   of swing) 41% of the stabs sit on a swung step, and there they landed 24 ms ahead of the swung grid and 28 ms ahead
   of the closed hat on the same step; soul house (26 ms) 26 ms ahead, micro house (22 ms) 22 ms; the bass half the
   swing behind. A flam across the whole record. A style now says what share of the swing each lane takes
   (swingLanes); SWING_GRID switches it off:
     1  where the records swing 12 ms or more on average, the stabs on a swung step land with its hat;
     2  ... and the bass on the grid, or a hair inside it (0.9-1.0 of the swing);
     3  a style with little swing keeps its timing: the chords on the straight grid, the bass at half the swing;
     4  the registry: the sixteen styles that swing 12 ms or more declare the chords at 1 and the bass at 0.9-1.0, and
        no other style does; and off, the chords are back on the straight grid. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const ST=Object.keys(STYLES);
  const spec=(i,st)=>({seed:((i*2654435761)+31+7919*ST.indexOf(st))>>>0,style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(i%6),producerIdx:i%5,personaIdx:i%3});
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  const VOICES=['play303','playArpNote','playBass','playBreakSlice','playBreath','playChord','playClap','playCrash','playHClap909','playHat','playImpact','playKitHit','playKitKick','playLowTom','playPadChord','playPadFoundation','playPerc','playPerc2','playPerc3','playResampled','playRevCym','playRide909','playRiser','playRumbleExciter','playSnare909','playSubLayer','playVoxMelNote','playVoxChop','playStabLead','playKick','chordHit','resamplePerformance','kickPrepare','duckForTrack','duckRumble','commissionNext','doRewind','echoThrow'];
  const quiet=(over,fn)=>{ const keep={}; for(const k of VOICES){ keep[k]=eval(k); const f=over[k]||function(){ return null; }; eval(k+'=f'); }
    try{ return fn(); } finally{ for(const k of VOICES){ const f=keep[k]; eval(k+'=f'); } } };
  /* a style's records through the scheduler: per stab and bass note, its time against the step's, the swung grid's
     and the closed hat's on the same step */
  function measure(st,n){ const A={stabs:0,odd:0,oddGrid:0,oddRaw:0,withHat:0,hatOff:0,bassOdd:0,bassGrid:0,bassHalf:0,evenStab:0,evenOff:0,sw:0};
    for(let i=0;i<n;i++){ const tr=composeTrack(spec(i,st)), d=decks[0], sd=60/tr.bpm/4, sMs=tr.groove.swingMs; A.sw+=sMs/n;
      let W=0, cur=-1, H=[], C=[];
      const flush=()=>{ for(const c of C){ const h=H.find(x=>!x.open); if(h&&cur%2===1){ A.withHat++; A.hatOff+=(c-h.t)*1000; } } H=[]; C=[]; };
      const off=t=>(t-W)*1000;
      quiet({playHat:function(o,t,v,open){ if(d.step!==cur){ flush(); cur=d.step; } H.push({t,open:!!open}); return null; },
             chordHit:function(o,t){ if(d.step!==cur){ flush(); cur=d.step; } C.push(t); A.stabs++; if(d.step%2===1){ A.odd++; A.oddGrid+=off(t)-sMs; A.oddRaw+=off(t); } else { A.evenStab++; A.evenOff+=Math.abs(off(t)); } },
             playBass:function(o,t){ if(d.step%2===1){ A.bassOdd++; A.bassGrid+=off(t)-sMs; A.bassHalf+=off(t)-sMs/2; } },
             play303:function(o,t){ if(d.step%2===1){ A.bassOdd++; A.bassGrid+=off(t)-sMs; A.bassHalf+=off(t)-sMs/2; } }},()=>{
        loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; state.inTransition=false; state.queued=null; d.xGain=1; d.step=0;
        for(let k=0;k<tr.totalBars*16;k++){ W=AC.currentTime+.05; try{ scheduleDeckStep(d,W,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%64===63) fireEnded(); }
        flush(); AC.currentTime+=4; fireEnded(); prune(); }); }
    return {sw:A.sw, oddShare:A.odd/Math.max(1,A.stabs), oddGrid:A.oddGrid/Math.max(1,A.odd), oddRaw:A.oddRaw/Math.max(1,A.odd), bassHalf:A.bassHalf/Math.max(1,A.bassOdd), hat:A.hatOff/Math.max(1,A.withHat), nHat:A.withHat, bass:A.bassGrid/Math.max(1,A.bassOdd), nBass:A.bassOdd, even:A.evenOff/Math.max(1,A.evenStab)}; }

  console.log('1  where the records swing, the stabs land with the hats');
  const SW={}; for(const st of ['uk garage','soul house','micro house']) SW[st]=measure(st,8);
  { const rows=Object.keys(SW).map(s=>s+' ('+SW[s].sw.toFixed(0)+' ms): '+Math.round(100*SW[s].oddShare)+'% of the stabs on a swung step, '+SW[s].oddGrid.toFixed(1)+' ms from its grid, '+SW[s].hat.toFixed(1)+' ms from its hat ('+SW[s].nHat+')');
    must('1  the stabs on a swung step with the hat on it', Object.keys(SW).every(s=>Math.abs(SW[s].oddGrid)<1.5&&Math.abs(SW[s].hat)<6&&SW[s].nHat>=20), rows.join('; ')+' (v1.489: 24-28 ms ahead)'); }

  console.log('');
  console.log('2  ... and the bass on the grid, or a hair inside it');
  must('2  the bass at 0.9-1.0 of the swing', Object.keys(SW).every(s=>SW[s].bass<=.5&&SW[s].bass>=-.1*SW[s].sw-1.5&&SW[s].nBass>50), Object.keys(SW).map(s=>s+' '+SW[s].bass.toFixed(1)+' ms from the swung grid').join(', ')+' (v1.489: half the swing behind, -11 to -13 ms)');

  console.log('');
  console.log('3  a style with little swing keeps its timing');
  { const L={}; for(const st of ['hard techno','deep minimal']) L[st]=measure(st,4);
    must('3  the chords on the straight grid, the bass at half the swing', Object.keys(L).every(s=>Math.abs(L[s].oddRaw)<.5&&L[s].even<.5&&Math.abs(L[s].bassHalf)<.5),
         Object.keys(L).map(s=>s+' ('+L[s].sw.toFixed(0)+' ms): the stabs '+L[s].oddRaw.toFixed(1)+' ms off the step, the bass '+L[s].bassHalf.toFixed(1)+' ms off half the swing').join('; ')); }

  console.log('');
  console.log('4  the registry, and the switch');
  { const ms={}; for(const st of ST){ let s=0; for(let i=0;i<24;i++) s+=composeTrack(spec(200+i,st)).groove.swingMs; ms[st]=s/24; }
    const want=ST.filter(s=>ms[s]>=12), have=ST.filter(s=>STYLES[s].swingLanes);
    const wrong=want.filter(s=>{ const L=STYLES[s].swingLanes; return !L||L.chd!==1||!(L.bass>=.9&&L.bass<=1); }).concat(have.filter(s=>want.indexOf(s)<0));
    must('4  the styles swinging 12 ms or more declare it, only they', want.length>=12&&wrong.length===0, wrong.length?'wrong: '+wrong.join(', '):want.length+' styles ('+want.slice(0,5).join(', ')+', ...)');
    if(typeof SWING_GRID==='undefined') must('4  SWING_GRID exists', false, 'no switch');
    else { SWING_GRID.lanes=false; let u; try{ u=measure('uk garage',3); } finally{ SWING_GRID.lanes=true; }
      must('4  off: the chords straight, the bass at half the swing', Math.abs(u.oddRaw)<.5&&Math.abs(u.bassHalf)<.5&&u.nBass>20, 'uk garage: the stabs '+u.oddRaw.toFixed(1)+' ms off the step, the bass '+u.bassHalf.toFixed(1)+' ms off half the swing'); } }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
