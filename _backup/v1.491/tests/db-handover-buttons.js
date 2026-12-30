require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.489 -- JAM AND LOOP WAIT FOR A HANDOVER TO LAND (review-v1.488.md, N1; the fifth of its ten). Both buttons act on
   the primary deck, and in a blend or a slam's brake the primary is the record that is LEAVING:
     - JAM grew it by 64 bars, so after a blend it played on behind a shut fader (44 s here) and held the deck the next
       blend needs; in a slam's brake it never ended, so the slam never dropped (93 s of silence after the release);
     - LOOP held through a slam's brake kept a deck whose sound was already cut: silence until it was released;
     - and the watchdog counted a record playing at zero as playing.
   A night through the real scheduler (the opener of seed 4), each button pressed inside a handover and released later:
     1  JAM four seconds into a blend: the handover lands on time, nothing plays behind a shut fader, no silence;
     2  JAM in a slam's brake: the slam drops before the release, and the set never goes quiet;
     3  LOOP in a slam's brake: the same;
     4  LOOP in a blend: the leaving record ends with the blend, and the loop then holds the record it landed on;
     5  the watchdog: a deck left playing at zero beside a stopped live deck is ended, and the set comes back. */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};   // every automation call is kept on the param (ev), so uiAt can read a fader
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); o.ev.push([m].concat(a)); if(o.ev.length>80) o.ev.shift(); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
global.__IV=[]; global.setInterval=(f,ms)=>{ __IV.push({f,ms:ms||0,acc:0}); return __IV.length; }; global.clearInterval=()=>{};
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){ LOG.push([AC.currentTime,String(m).replace(/<[^>]*>/g,'')]); }; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); CT=()=>AC.currentTime; initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } }
    for(const I of __IV){ I.acc+=25; if(I.acc>=I.ms){ I.acc=0; try{ I.f(); }catch(e){} } } };
  const run=(secs,o)=>{ o=o||{}; const n=Math.round(secs/.025); for(let k=0;k<n;k++){ AC.currentTime+=.025; try{ tick(); }catch(e){} drain(); if(k%40===39) fireEnded(); if(o.each) o.each(k); if(o.stop&&o.stop()) return true; } return false; };
  const lv=()=>{ const now=AC.currentTime; return decks.map(d=>d.playing?uiAt(d.audio.g.gain,now)*uiAt(d.audio.gCut.gain,now):0); };
  /* the quiet stretches and the seconds a deck plays behind a shut fader, outside a handover */
  const watch=secs=>{ let q=0, longest=0, zombie=0; run(secs,{each:k=>{ if(k%4) return; const L=lv();
      if(Math.max(L[0],L[1])<.05){ q+=.1; longest=Math.max(longest,q); } else q=0;
      if(!state.inTransition&&decks[1-state.primary].playing&&L[1-state.primary]<.05) zombie+=.1; }}); return {longest,zombie}; };
  const open=()=>{ decks[0]=mkDeck(0); decks[1]=mkDeck(1); for(const d of decks) deckSleep(d,NOW());
    Object.assign(state,{inTransition:false,queued:null,slamPending:null,afterBridge:null,commissioning:false,preMatch:false,closing:false,nightOver:false,jamOn:false,loopOn:false,jamState:null,primary:0});
    seedRender(4); state.personaIdx=0; state.personaRun=0; state.personaLen=4; AC.currentTime+=1; LOG.length=0;
    transport.startedAt=NOW(); transport.running=true; state.curStyle='deep minimal'; state.lastJump=NOW(); state.nightMotif=[0,3,7,10]; state.lastNightQuote=NOW();
    const tr=composeTrack({camelot:8,bpm:124,energy:4,style:state.curStyle,speechBoost:true}); tr.status='queued'; state.catalog.push(tr);
    transport.bpm=transport.targetBpm=tr.bpm; loadDeck(0,tr); decks[0].audio.g.gain.setTargetAtTime(.9,NOW(),.3); decks[0].xGain=1; transport.nextT=NOW()+.1; };
  const toSlam=()=>{ run(900,{stop:()=>!!state.queued}); if(state.queued){ state.queued.slam=true; state.queued.ddrop=false; } return run(900,{stop:()=>!!state.slamPending}); };
  const dropped=()=>LOG.some(x=>/SLAM \\u2014/.test(x[1]));

  console.log('1  JAM four seconds into a blend, released ten seconds later');
  { open(); run(900,{stop:()=>state.inTransition}); const t0=AC.currentTime; run(4); EL('#jamBtn').onclick({}); run(10); EL('#jamBtn').onclick({});
    const W=watch(150), land=LOG.find(x=>x[0]>t0&&/handover complete/.test(x[1]));
    must('1  the handover lands', !!land, land?('after '+(land[0]-t0).toFixed(0)+' s'):'it never did');
    must('1  nothing plays behind a shut fader', W.zombie<1, W.zombie.toFixed(1)+' s (v1.488: 44.6)');
    must('1  and the set never goes quiet', W.longest<2, 'the longest quiet stretch '+W.longest.toFixed(1)+' s'); }

  console.log('');
  console.log('2  JAM in a slam\\u2019s brake, released thirty seconds later');
  { open(); const ok=toSlam(); const t0=AC.currentTime; run(1); EL('#jamBtn').onclick({}); const W1=watch(30); EL('#jamBtn').onclick({}); const W2=watch(120);
    const dr9=LOG.find(x=>/SLAM \\u2014/.test(x[1])), at9=dr9?dr9[0]-t0:null;
    must('2  the slam drops before the release', ok&&at9!=null&&at9<30, ok?(at9!=null?'it dropped '+at9.toFixed(1)+' s into the brake (v1.488: 124, after the release)':'it never dropped'):'no slam reached');
    must('2  and the set never goes quiet', Math.max(W1.longest,W2.longest)<2, 'the longest quiet stretch '+Math.max(W1.longest,W2.longest).toFixed(1)+' s (v1.488: 93 after the release)'); }

  console.log('');
  console.log('3  LOOP in a slam\\u2019s brake, released twenty seconds later');
  { open(); const ok=toSlam(); run(1); EL('#loopBtn').onclick({}); const W1=watch(20); const was=dropped(); EL('#loopBtn').onclick({}); const W2=watch(60);
    must('3  the slam drops while the loop is held', ok&&was, ok?(was?'it dropped':'not until the release'):'no slam reached');
    must('3  and the set never goes quiet', Math.max(W1.longest,W2.longest)<2, 'the longest quiet stretch '+Math.max(W1.longest,W2.longest).toFixed(1)+' s (v1.488: 17.3, the hold)'); }

  console.log('');
  console.log('4  LOOP in a blend');
  { open(); run(900,{stop:()=>state.inTransition}); const t0=AC.currentTime; run(4); EL('#loopBtn').onclick({});
    let held=null; const W=watch(90); const live=decks[state.primary];
    if(live&&live.playing){ const b0=Math.floor(live.step/16); run(8); held=Math.floor(live.step/16)-b0; }
    EL('#loopBtn').onclick({});
    const land=LOG.find(x=>x[0]>t0&&/handover complete/.test(x[1]));
    must('4  the leaving record ends with the blend', !!land&&W.zombie<1, (land?'landed after '+(land[0]-t0).toFixed(0)+' s':'no landing')+', '+W.zombie.toFixed(1)+' s behind a shut fader (v1.488: 31.6)');
    must('4  ... and the loop then holds the record it landed on', held===0, held==null?'no live deck':'the live deck moved '+held+' bar(s) in 8 s'); }

  console.log('');
  console.log('5  the watchdog');
  { open(); run(900,{stop:()=>state.inTransition}); run(900,{stop:()=>!state.inTransition});
    const live=decks[state.primary], other=decks[1-state.primary], zt=composeTrack({camelot:8,bpm:124,energy:4,style:'deep minimal'}), lt=live.track;
    loadDeck(other.i,zt); other.xGain=0; other.audio.g.gain.setValueAtTime(0,NOW());
    endTrack(live); const t0=AC.currentTime; let back=null, gone=null;
    run(60,{each:k=>{ if(gone==null&&!(other.playing&&other.track===zt)) gone=AC.currentTime-t0;
      if(back==null&&k%4===0&&Math.max(...lv())>.05){ const d9=decks[state.primary]; if(d9.playing&&d9.track&&d9.track!==zt&&d9.track!==lt) back=AC.currentTime-t0; } }});
    must('5  a deck playing at zero beside a stopped live one is ended', gone!=null&&gone<3, gone==null?'it played on (v1.488: counted as playing)':'after '+gone.toFixed(1)+' s');
    must('5  ... and the set comes back', back!=null&&back<20, back==null?'not within 60 s':'a new record after '+back.toFixed(1)+' s'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
