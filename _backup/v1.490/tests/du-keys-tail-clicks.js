require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- KEYS APART ARE NOT LAID OVER EACH OTHER, THE NIGHT KEEPS ITS LAST FOUR SECONDS, A CLICK DOES NOT COMPOSE
   INSIDE ITSELF (review-v1.488.md, N4, N9 and N11).
   N4: the blend's length and its move had no key term, and the walk only commissions neighbours on the wheel -- but a
       pasted code, a favourite or a replay comes from anywhere: a code six steps round the wheel got a 32-bar blend.
   N9: the closer's end-of-night timers were made inside the closing deck's step, so they were the deck's own sources,
       and the deck's sleep 1.5 s on stopped them: the night's fade and stop came at 1.5 s, not 4.
   N11: CLOSE and a code composed inside the click, on the main thread, with the scheduler 0.14 s ahead (27-84 ms in
       Node, several times that in a browser).
   What each section asks, through the real scheduler:
     1  a pasted code three to six steps round the wheel (in the keys the two records play) comes in on a blend of 8
        bars or fewer, through a high-pass out or a bass swap, and a bass swap takes the outgoing's mids out at the
        trade; a code in the outgoing's key keeps its long blend;
     2  the closer ends, and the night stops four seconds later, its fade to silence just before;
     3  CLOSE and a pasted code: nothing is composed inside the click, the scheduler is 0.9 s ahead on the next tick,
        and the record is cued a moment later, the window back to normal, one closer only (the window check guards the
        order; v1.489 widened it too, after the composition, for the kick's render).
   Every section fails on v1.489. */
global.__IV=[]; global.setInterval=(f,ms)=>{ __IV.push({f,ms:ms||0,acc:0}); return __IV.length; }; global.clearInterval=()=>{};
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){ LOG.push([AC.currentTime,String(m).replace(/<[^>]*>/g,'')]); }; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); CT=()=>AC.currentTime; initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } }
    for(const I of __IV){ I.acc+=25; if(I.acc>=I.ms){ I.acc=0; try{ I.f(); }catch(e){} } } };
  const run=(secs,o)=>{ o=o||{}; const n=Math.round(secs/.025); for(let k=0;k<n;k++){ AC.currentTime+=.025; try{ tick(); }catch(e){} drain(); if(k%(o.fe||40)===(o.fe||40)-1) fireEnded(); if(o.each) o.each(k); if(o.stop&&o.stop()) return true; } return false; };
  const bar=d=>Math.floor((d.step||0)/16);
  const open=(tr,seed)=>{ decks[0]=mkDeck(0); decks[1]=mkDeck(1); for(const d of decks) deckSleep(d,NOW());
    Object.assign(state,{inTransition:false,queued:null,slamPending:null,afterBridge:null,commissioning:false,preMatch:false,closing:false,nightOver:false,jamOn:false,loopOn:false,jamState:null,primary:0,
      forcePending:false,reqQueue:[],retrySpec:null,mixWin:null,_schedErrs:{},played:6,interludeDone:true,closerDue:false,heavyTask:0});
    seedRender(seed||4); state.personaIdx=0; state.personaRun=0; state.personaLen=4; AC.currentTime+=1; LOG.length=0; Q.length=0;
    transport.startedAt=NOW()-600; transport.running=true; state.curStyle=tr.genre||'tech house'; state.lastJump=NOW(); state.nightMotif=[0,3,7,10]; state.lastNightQuote=NOW();
    tr.status='queued'; state.catalog.push(tr); transport.bpm=transport.targetBpm=tr.bpm; loadDeck(0,tr); decks[0].audio.g.gain.setTargetAtTime(.9,NOW(),.3); decks[0].xGain=1; transport.nextT=NOW()+.1; return decks[0]; };
  const KD=(o,i)=>camDist(camPlayed(i),camPlayedOut(o));

  console.log('1  a code three or more steps round the wheel');
  { const rows=[]; let ctl=null;
    for(let k=0;k<7;k++){
      const A=composeTrack({seed:7001+k,style:'tech house',camelot:1+(k*5)%12,bpm:124,energy:6}); let B=null;
      if(k<6){ for(let s9=0;s9<12&&!B;s9++){ const c=composeTrack({seed:7101+k*13+s9,style:'tech house',camelot:((A.camelot-1+3+((k+s9)%4))%12)+1,bpm:124,energy:6}); if(KD(A,c)>=3) B=c; } }
      else B=composeTrack({seed:7199,style:'tech house',camelot:A.camelot,bpm:124,energy:6});
      if(!B) continue;
      const d=open(A,41+k); d.step=40*16; d.barCache={bar:-1}; run(1);
      cueCodeTrack(parseTrackCode(trackCode(B))); let mid0=null, len=null, fx=null;
      run(240,{each:()=>{ if(state.inTransition&&len==null){ len=state.blendLen; fx=state.transFx; }
        if(state.inTransition&&len!=null){ const o=decks[state.primary]; if(o&&o.track===A){ const g=o.audio.gMid.gain.value; if(mid0==null||g<mid0) mid0=g; } } },
        stop:()=>len!=null&&!state.inTransition});
      const row={kd:KD(A,B),len,fx,mid:mid0};
      if(k<6) rows.push(row); else ctl=row; }
    for(const r of rows) P('   '+r.kd+' steps apart', r.len==null?'no blend':r.len+'-bar blend, '+(r.fx||'plain')+(r.fx==='bassSwap'?', the outgoing\\u2019s mids at '+(r.mid==null?'?':r.mid.toFixed(2)):''));
    must('1  every one on a blend of 8 bars or fewer', rows.length>=5&&rows.every(r=>r.len!=null&&r.len<=8), rows.map(r=>r.len).join(', ')+' bars (v1.489: as long as any other, up to 32)');
    must('1  through a high-pass out or a bass swap', rows.length>=5&&rows.every(r=>r.fx==='hpOut'||r.fx==='bassSwap')&&rows.some(r=>r.fx==='hpOut')&&rows.some(r=>r.fx==='bassSwap'), rows.map(r=>r.fx||'plain').join(', '));
    const sw=rows.filter(r=>r.fx==='bassSwap');
    must('1  a bass swap takes the outgoing\\u2019s mids out at the trade', sw.length>0&&sw.every(r=>r.mid!=null&&r.mid<.05), sw.length?sw.map(r=>r.mid==null?'?':r.mid.toFixed(2)).join(', ')+' (v1.489: the mids rode the whole fade)':'no bass swap among them');
    must('1  a code in the outgoing\\u2019s key keeps its long blend', !!ctl&&ctl.kd<3&&ctl.len>8, ctl?(ctl.kd+' steps apart: a '+ctl.len+'-bar blend'):'no control'); }

  console.log('');
  console.log('2  the night\\u2019s last four seconds');
  { const tr=composeTrack({seed:8801,style:'ambient techno',camelot:8,bpm:118,energy:2}); tr.closer=true; tr.name='Closing \\u00b7 '+tr.name; tr.sections[tr.sections.length-1].b+=16; tr.totalBars+=16;
    const d=open(tr,51); state.closing=true; d.step=(tr.totalBars-2)*16; d.barCache={bar:-1};
    let tEnd=null; const E0=endTrack; endTrack=function(dd){ if(dd&&dd.track===tr&&tEnd==null) tEnd=AC.currentTime; return E0.apply(this,arguments); };
    let fadeAt=null; const mf=masterFade||master; const L0=mf.gain.linearRampToValueAtTime; mf.gain.linearRampToValueAtTime=function(v,t){ if(v===0&&fadeAt==null) fadeAt=AC.currentTime; return L0.apply(this,arguments); };
    run(20,{stop:()=>tEnd!=null});
    let tStop=null; run(12,{fe:2,each:()=>{ if(tStop==null&&!transport.running) tStop=AC.currentTime; },stop:()=>tStop!=null&&AC.currentTime>tStop+.2});
    endTrack=E0; mf.gain.linearRampToValueAtTime=L0;
    const gap=(tStop!=null&&tEnd!=null)?tStop-tEnd:null, fg=(fadeAt!=null&&tEnd!=null)?fadeAt-tEnd:null;
    must('2  the night stops four seconds after the closer', gap!=null&&gap>=3.5&&gap<=4.6, gap==null?'it never stopped':gap.toFixed(2)+' s after its end (v1.489: 1.65, at the deck\\u2019s sleep)');
    must('2  ...its fade to silence just before', fg!=null&&fg>=3.2&&fg<=4.2, fg==null?'no fade to zero':'the last ramp begins '+fg.toFixed(2)+' s after (v1.489: 1.65)'); }

  console.log('');
  console.log('3  a click that composes');
  { const A=composeTrack({seed:9101,style:'tech house',camelot:5,bpm:124,energy:6}), B=composeTrack({seed:9103,style:'tech house',camelot:5,bpm:124,energy:6});
    const out=[];
    for(const kind of ['CLOSE','a pasted code']){
      const d=open(A,61); d.step=8*16; d.barCache={bar:-1}; run(2); state.commissioning=false; state.heavyTask=0; Q.length=0;
      let n=0; const C0=composeTrack; composeTrack=function(){ n++; return C0.apply(this,arguments); };
      if(kind==='CLOSE') EL('#closeBtn').onclick({}); else { EL('#codeIn').value=trackCode(B); EL('#codeBtn').onclick(); }
      const inside=n; if(kind==='CLOSE') commissionCloser(A);
      AC.currentTime+=.025; transport.nextT=NOW()+.02; tick(); const ahead=transport.nextT-NOW(); drain();   /* from a scheduler that is caught up: what it schedules is its window */
      run(.5); const q=state.queued, after=n; composeTrack=C0;
      const closers=state.catalog.filter(t=>t.closer&&t.status!=='shelved').length;
      out.push({kind,inside,ahead,cued:!!q&&(kind==='CLOSE'?q.closer:trackCode(q)===trackCode(B)),after,back:!(state.heavyTask>0),closers}); }
    for(const o of out) P('   '+o.kind, o.inside+' composition(s) inside the click, '+o.after+' by half a second on; the scheduler '+o.ahead.toFixed(2)+' s ahead');
    must('3  nothing composed inside the click', out.every(o=>o.inside===0), out.map(o=>o.inside).join(', ')+' (v1.489: 1 each, on the main thread)');
    must('3  the scheduler is 0.9 s ahead on the next tick', out.every(o=>o.ahead>=.8), out.map(o=>o.ahead.toFixed(2)+' s').join(', ')+' (v1.489: 0.14 while it composed; widened after, for the kick)');
    must('3  ...and the record is cued a moment later, the window back', out.every(o=>o.cued&&o.after>=1&&o.back), out.map(o=>o.kind+(o.cued?' cued':' not cued')).join(', '));
    must('3  one closer, not two', out[0].closers===1, out[0].closers+' closer(s) in the crate'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
