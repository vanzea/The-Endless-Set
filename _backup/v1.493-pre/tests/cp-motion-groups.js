require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.472 -- SEGMENT MOTION: SEVERAL TRACKS AT ONCE, AND A KNOB. By request: "The segment motion aspect could in general
   be 'more'. The effects could have more impact, work on more tracks" -- and, asked, "several tracks at once" and "a
   MOTION knob, default higher". Over 300 records at v1.471 0.83 tracks were moving in an average bar (0.99 in the
   sections that move at all) and a record touched 4 of its 9.
     1  group moves: about half the moves are one gesture on several tracks -- the music's filter, the music's space,
        the drums' level, the drums' tone -- the same direction, ramp and timing on each, every one inside its bounds;
     2  at the knob's default, 2-3 tracks moving where a section moves, most of a record's tracks touched;
     3  the knob: 0 is still, 100% the plan's own size, 200% the most; the plan does not depend on it; depth scales a
        move's distance from home, inside its kind's bounds; the chord lane's levels do not rise past their plan, the
        kick's tone does not scale; and the plan as it plays has no jumps at any setting;
     4  the chord lane's guard headroom holds for what plays, bar by bar;
     5  the kick's tone steps the record can ask for at any setting are rendered ahead;
     6  the booth has the knob (150% by default), the night keeps it, and the arrangement view follows it.
   Every section fails on v1.471 (no group moves, no knob).
   v1.487 -- HALF AS FAR AGAIN (by request: "the effect segment motions can be increased"; asked, every kind, deeper and
   a higher default, about 1.5 times as far). The knob runs to 300% and sits at 200%, which plays the moves 150% played
   (300% those of 200%: the plan holds no more) and takes each 2.25 times its planned distance from home (motionDepthExp;
   300% 3.5 times); a night saved before it is read on the new scale (150% is 200%). Sections 3 and 6 check that. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const HAS=typeof musicMotionPlan==='function'&&typeof MOTION_GROUPS!=='undefined';
  const ST=Object.keys(STYLES), med=a=>{ const s=a.slice().sort((x,y)=>x-y); return s.length?s[s.length>>1]:NaN; };
  const recs=[]; for(let i=0;i<300;i++){ const st=ST[i%ST.length];
    recs.push(composeTrack({seed:(i*2654435761+77)>>>0,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(i%6),style:st,personaIdx:i%3,producerIdx:i%5})); }
  const setA=a=>{ state.motionAmt=a; };
  const planOf=t=>HAS?musicMotionPlan(t):(t.music&&t.music.motion&&t.music.motion.sections)||[];

  console.log('1  group moves: one gesture, several tracks');
  { setA(1.5); let gest=0, grpG=0, bad1=0, out1=0, rise1=0; const kinds={};
    for(const t of recs){ for(const s of planOf(t)){ const by={};
      for(const m of s.motions){ if(m.home&&m.rank==null) continue; const key=m.grp?(m.grp+'#'+m.rank):('k'+m.kind+'#'+m.rank); (by[key]=by[key]||[]).push(m); }
      const sec=t.sections[s.index], rises=/^peak/.test(sec.n||'')||s.purpose==='build'||/^build/.test(sec.n||'');
      for(const [key,ms] of Object.entries(by)){ gest++; if(!ms[0].grp) continue; grpG++; kinds[ms[0].grp]=(kinds[ms[0].grp]||0)+1;
        const a=ms[0]; if(ms.some(m=>m.start!==a.start||m.end!==a.end||m.curve!==a.curve||(!m.home&&!a.home&&(m.to>m.from)!==(a.to>a.from)))) bad1++;
        for(const m of ms){ const K=MOTION_KINDS[m.kind]; if(m.to<K.lim[0]-1e-9||m.to>K.lim[1]+1e-9) out1++; if(rises&&!m.home&&m.to<m.from) rise1++; } } } }
    /* the planner's own plan: every group gesture moves two tracks or more (the knob may leave one of them out) */
    let lone=0; for(const t of recs) for(const s of (t.music.motion.sections||[])){ const g={}; for(const m of s.motions) if(m.grp) g[m.grp+'#'+m.rank]=(g[m.grp+'#'+m.rank]||0)+1; lone+=Object.values(g).filter(n=>n<2).length; }
    must('1  about a third of what plays is a group move', HAS&&grpG/gest>.25&&grpG/gest<.6, gest?(100*grpG/gest).toFixed(0)+'% of '+gest+' gestures':'none');
    must('1  the plan\u2019s group moves each move two tracks or more', HAS&&lone===0, lone+' lone');
    must('1  all four groups are drawn', Object.keys(kinds).length===4, JSON.stringify(kinds));
    must('1  each moves 2+ tracks together, one ramp, one way', HAS&&grpG>0&&bad1===0, bad1+' of '+grpG+' break ranks');
    must('1  every member inside its own bounds; rising sections rise', HAS&&out1===0&&rise1===0, out1+' out of bounds, '+rise1+' falling in a rise'); }

  console.log('');
  console.log('2  at the default, 2-3 tracks moving where a section moves');
  { setA(HAS?MOTION_AMT_DEFAULT:1); let bars=0, sum=0, barsM=0, sumM=0; const lanes=[];
    for(const t of recs){ const L=new Set();
      for(const s of planOf(t)){ const mv=s.motions.some(m=>!m.home||m.rank!=null);
        for(const m of s.motions) if(Math.abs(Math.log2(m.to/m.from))>.05) L.add(MOTION_KINDS[m.kind].lane);
        for(let b=0;b<s.bars;b++){ const rel=(b+.5)/s.bars, n=new Set(s.motions.filter(m=>rel>=m.start&&rel<m.end&&Math.abs(Math.log2(m.to/m.from))>.05).map(m=>MOTION_KINDS[m.kind].lane)).size;
          bars++; sum+=n; if(mv){ barsM++; sumM+=n; } } }
      lanes.push(L.size); }
    must('2  where a section moves, 2+ tracks are moving', sumM/barsM>=2, (sumM/barsM).toFixed(2)+' tracks in an average bar (v1.471: 0.99)');
    must('2  over the whole record, about twice as many as before', sum/bars>=1.6, (sum/bars).toFixed(2)+' (v1.471: 0.83)');
    must('2  a record touches most of its tracks', med(lanes)>=6, 'median '+med(lanes)+' of 9 (v1.471: 4)'); }

  console.log('');
  console.log('3  the knob');
  { const t=recs[7], key=x=>JSON.stringify(x.music.motion);
    setA(.3); const a=composeTrack(Object.assign({},musicalSpec(t))); setA(2); const b=composeTrack(Object.assign({},musicalSpec(t)));
    must('3  the plan is the record\\u2019s: the knob does not change it', key(a)===key(b));
    setA(0); let still=true; for(const u of recs.slice(0,60)) for(const k of Object.keys(MOTION_KINDS)) for(let x=0;x<u.totalBars;x+=2) if(Math.abs(musicMotionValue(u,x,k)-1)>1e-9) still=false;
    must('3  at 0 nothing moves', HAS&&still);
    setA(1); let own=true; for(const u of recs.slice(0,120)){ const E=planOf(u); for(const s of E){ const n=s.motions.filter(m=>m.rank!=null&&m.rank>=0).map(m=>m.rank); if(new Set(n).size>s.budget) own=false; } }
    must('3  at 100% each section plays its own count', HAS&&own, '1 / 2 / 3 at 8 / 12 / 24 bars');
    const counts=A=>{ setA(A); let n=0; for(const u of recs) for(const s of planOf(u)) n+=new Set(s.motions.filter(m=>m.rank!=null&&m.rank>=0).map(m=>(m.grp||m.kind)+m.rank)).size; return n; };
    const c1=counts(1), c15=counts(1.5), c2=counts(2);
    must('3  more of the plan plays as it turns up', c1<c15&&c15<c2, c1+' gestures at 100%, '+c15+' at 150%, '+c2+' at 200%');
    setA(MOTION_AMT_DEFAULT); const ex=(typeof motionDepthExp==='function')?motionDepthExp(MOTION_AMT_DEFAULT):MOTION_AMT_DEFAULT;
    const dp=HAS?[motionDepth('chordFilter',2),motionDepth('padGain',.5),motionDepth('chordGain',1.5),motionDepth('kickTone',1.4),motionDepth('hatFilter',1.7)]:[];
    must('3  depth: the distance from home x2.25 at the default 200%', HAS&&MOTION_AMT_DEFAULT===2&&Math.abs(ex-2.25)<1e-12&&Math.abs(Math.log2(dp[0])-2.25)<1e-9&&Math.abs(Math.log2(dp[1])+2.25)<1e-9, HAS?'x2 -> x'+dp[0].toFixed(2)+', x0.5 -> x'+dp[1].toFixed(2)+' (v1.486: x2.83 and x0.35 at its default 150%)':'');
    const cnt=[1,2,3].map(b=>[motionCountAt(b,2),motionCountAt(b,3)]), oldC=b=>[Math.max(1,Math.round(b*1.75)),Math.max(1,Math.round(b*2.5))];
    must('3  ...with the moves the old default played: 200% plays what 150% did, 300% what 200% did', [1,2,3].every((b,i)=>cnt[i][0]===oldC(b)[0]&&cnt[i][1]===oldC(b)[1]), cnt.map(c=>c.join('/')).join(', ')+' at 200%/300% for a plan of 1, 2, 3');
    setA(3); const d3=motionDepth('chordFilter',2); setA(MOTION_AMT_DEFAULT);
    must('3  ...and 300% takes it 3.5 times, inside the bounds', Math.abs(motionDepthExp(3)-3.5)<1e-12&&Math.abs(d3-MOTION_KINDS.chordFilter.play[1])<1e-9, 'chordFilter x2 -> x'+d3.toFixed(2)+' (the bound it plays to, x'+MOTION_KINDS.chordFilter.play[1]+'; its plan stays inside x'+MOTION_KINDS.chordFilter.lim[1]+')');
    must('3  ...inside the bounds; the chord level and the kick\\u2019s tone as planned', HAS&&dp[2]===1.5&&dp[3]===1.4&&dp[4]<=MOTION_KINDS.hatFilter.play[1]+1e-9, HAS?'chordGain x'+dp[2]+', kickTone x'+dp[3]+', hatFilter x1.7 -> x'+dp[4].toFixed(2):'');
    let jumps=0, jx=''; for(const A of [.5,1,1.5,2]){ setA(A); for(const u of recs.slice(0,60)){ const ks=new Set(); planOf(u).forEach(s=>s.motions.forEach(m=>ks.add(m.kind)));
      for(const k of ks){ let pv=musicMotionValue(u,0,k); for(let x=1;x<=u.totalBars*8;x++){ const v=musicMotionValue(u,Math.min(u.totalBars-.001,x/8),k); if(Math.abs(Math.log2(v/pv))>.2){ jumps++; if(!jx) jx=u.genre+' '+k+' at '+A; } pv=v; } } } }
    must('3  no jumps at any setting', HAS&&jumps===0, jumps?jumps+', e.g. '+jx:'0 at 50 / 100 / 150 / 200%'); }

  console.log('');
  console.log('4  the chord lane\\u2019s headroom holds for what plays');
  { let over=0, n=0, worst=1; const part=HAS?motionPart:(k,v)=>Math.max(1,v);   // the engine's own measure of what each takes
    for(const A of [1.5,2]){ setA(A); for(const u of recs) for(let b=0;b<u.totalBars;b++){ n++; const p=['dubReturn','chordSpace','chordGain','chordFilter'].reduce((a,k)=>a*part(k,(k==='chordFilter'&&typeof motionChargeCF==='function')?motionChargeCF(u,musicMotionValue(u,b,k)):musicMotionValue(u,b,k)),1); /* the filter as the engine charges it (v1.487: a keyboard no further than the plan's bound) */ if(p>worst) worst=p; if(p>2.05+1e-6) over++; } }
    must('4  the level, return, echo and brightness share 2.05', HAS&&over===0, over+' of '+n+' bars over, the most x'+worst.toFixed(2)); }

  console.log('');
  console.log('5  the kick\\u2019s tone steps, rendered ahead for any setting');
  { let miss=0, recK=0; for(const u of recs){ if(!u.voice.kick||!u.voice.kick.patch) continue; const K=kickVoiceOf(u.voice.kick);
      if(!planOf(u).some(s=>s.motions.some(m=>m.kind==='kickTone'))&&!(u.music.motion.sections||[]).some(s=>s.motions.some(m=>m.kind==='kickTone'))) continue; recK++;
      const want=new Set(kickVariantsFor(u,K).map(([vs,ts])=>ts));
      for(const A of [.5,1,1.5,2]){ setA(A); for(let b=0;b<u.totalBars;b++){ const ts=kickSteps(K,1,musicMotionValue(u,b,'kickTone'))[1]; if(!want.has(ts)) miss++; } } }
    must('5  every bar\\u2019s tone step is in the bank', HAS&&recK>3&&miss===0, miss+' missing, over '+recK+' records with a kick-tone move'); }

  console.log('');
  console.log('6  the booth, the night and the view');
  { const sl=(HTML.match(/<input type="range" id="motionSlider"[^>]*>/)||[''])[0];
    must('6  a MOTION slider: 0-300, at 200', /min="0"/.test(sl)&&/max="300"/.test(sl)&&/value="200"/.test(sl)&&HAS&&MOTION_AMT_DEFAULT===2&&MOTION_AMT_MAX===3, sl?'found':'none');
    const el=document.getElementById('motionSlider'); let moved=false;
    if(el&&el.oninput){ el.value='60'; el.oninput({target:el}); moved=Math.abs(state.motionAmt-.6)<1e-9; }
    must('6  turning it sets the amount', moved, 'state.motionAmt '+state.motionAmt);
    transport.running=true; transport.startedAt=0; state.nightOver=false; let kept=null;
    try{ saveNight(); kept=JSON.parse(localStorage.getItem('endless-night')||'{}').motionAmt; }catch(e){}
    must('6  the night keeps it', kept===.6, 'saved '+kept);
    /* a night saved before v1.487 (no motionScale) said its knob on the old scale */
    const mig=[.6,1,1.5,2].map(v=>motionAmtFromOld(v));
    must('6  ...and a night saved before v1.487 is read on the new scale', mig.join()==='0.6,1,2,3', 'saved 60 / 100 / 150 / 200% -> '+mig.map(v=>Math.round(v*100)+'%').join(' / '));
    transport.running=false;
    const u=recs.find(x=>planOf(x).some(s=>s.motions.some(m=>m.grp))); setA(1.5);
    arrCache={id:-1}; buildArrangement(u,2400,{track:u}); const a1=arrCache.amt, rows1=(arrCache.motionRows||[]).length;
    setA(1); drawArrangement({track:u,step:0,playing:true}); const a2=arrCache.amt, rows2=(arrCache.motionRows||[]).length;
    must('6  the arrangement view redraws at the knob', a1===1.5&&a2===1&&rows1>=rows2, a1+' -> '+a2+', '+rows1+' -> '+rows2+' moves drawn');
    setA(1.5); arrCache={id:-1}; buildArrangement(u,2400,{track:u});
    const g=(arrCache.motionRows||[]).find(r=>r.m.grp), txt=g?motionMoveText(u,g.si,g.m):'';
    must('6  a group move\\u2019s hover names its tracks', /\\(.+, .+\\)/.test(txt), txt.slice(0,90)); }
  state.motionAmt=HAS?MOTION_AMT_DEFAULT:1;

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
