require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- A RESUMED NIGHT PICKS UP WHERE IT STOOD, AND THE DJ'S HABITS ARE SPACED (review-v1.488.md, N10 and S8).
   N10: the snapshot kept the primary deck's record and nothing about where the night stood. Saved mid-blend, the record
        that was leaving restarted; saved during a bridge, the bridge's code came back as a full record (a code cannot
        say "bridge") where a 56-bar drums-only piece had been; saved during the closer, or with the close armed, the
        CLOSE was forgotten; the record that was playing went into the history a second time; and a personaIdx out of
        range, or a themeName "constructor", threw inside start() with the opening screen already gone.
   S8 (a matter of taste, behind DJ_HABITS, on by default): a drums-only bridge came on every tempo gap of 3 BPM or
        more (28 of 152 handovers in eight simulated hours, 18%); a record with echo throws threw one every 8 bars at
        80% odds, each ringing about 12 s, so on those records a throw was ringing most of the time.
   What each section asks:
     1  saveNight in each state, then start() from the snapshot: mid-blend the incoming record comes back; during a
        bridge, the bridge's successor; during the closer, the closer, with the close armed; with the close armed, the
        close; the record already in the history is not entered twice; the snapshot carries a version, and a v1.489
        snapshot (none) still resumes;
     2  a hostile snapshot -- a persona index of 99, a theme and a style named "constructor", nonsense numbers -- plays
        a record with a real persona, no theme and a real style; a start that throws anyway brings the opening screen
        back;
     3  the bridges: a gap of 3 or 5 BPM is ridden, 6 and 9 are bridged, a chapter jump is bridged; with the habit off,
        3 and 5 are bridged again (v1.489);
     4  the echo throws on a record that throws every 8 bars: never two ringing at once, a throw ringing a third of the
        time or less; with the habit off, v1.489's cadence (ringing more than half the time).
   Every section fails on v1.489 (sections 3 and 4 because the switch is not there). */
global.setInterval=()=>0; global.clearInterval=()=>{};
eval(js+`;(async function(){
  const LOG=[]; djLog=function(m){ LOG.push(String(m).replace(/<[^>]*>/g,'')); }; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); initAudio(); CT=()=>AC.currentTime; initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } } };
  const runT=secs=>{ for(let k=0;k<Math.round(secs/.025);k++){ AC.currentTime+=.025; drain(); } };
  const HAS=typeof DJ_HABITS!=='undefined';
  const fresh=()=>{ try{ stopClock(); }catch(e){} decks[0]=mkDeck(0); decks[1]=mkDeck(1); Q.length=0;
    Object.assign(state,{inTransition:false,queued:null,slamPending:null,afterBridge:null,commissioning:false,preMatch:false,closing:false,nightOver:false,jamOn:false,loopOn:false,jamState:null,primary:0,
      forcePending:false,reqQueue:[],retrySpec:null,mixWin:null,played:5,interludeDone:true,history:[],catalog:[],resume:null,themeName:null,themeSet:null,guest:null});
    seedRender(5); state.personaIdx=1; state.personaRun=1; state.personaLen=4; state.curStyle='tech house'; AC.currentTime+=1;
    transport.startedAt=NOW()-900; transport.running=true; transport.bpm=transport.targetBpm=124; LS.clear(); };
  const put=(i,tr,step)=>{ loadDeck(i,tr); decks[i].step=(step||0)*16; decks[i].xGain=1; return decks[i]; };
  const snap=()=>{ saveNight(); const s=JSON.parse(localStorage.getItem('endless-night')||'null'); if(s&&!s.history){ try{ s.history=JSON.parse(localStorage.getItem('endless-night-hist')||'[]'); }catch(e){ s.history=[]; } } return s; };
  const resume=s=>{ Object.assign(state,{closing:false,closeAt:null,queued:null,afterBridge:null,slamPending:null,inTransition:false,history:[],catalog:[],played:0,themeName:null,themeSet:null});   /* as a fresh page has it */
    state.resume=s; let err=null; try{ start(); }catch(e){ err=e; } try{ stopClock(); }catch(e){} const d=decks[0]; return {err,tr:d&&d.track,playing:!!(d&&d.playing)}; };
  const code=t=>t?trackCode(t):null;
  const T=(sd,st,cam,bpm,e)=>composeTrack({seed:sd,style:st,camelot:cam,bpm,energy:e||6});

  console.log('1  a saved night resumes where it stood');
  { fresh(); const A=T(1101,'tech house',5,124), B=T(1103,'tech house',6,125); put(0,A,90); put(1,B,6); state.inTransition=true; state.history=[{code:code(A),title:'a',genre:'tech house',bpm:124,at:10},{code:code(B),title:'b',genre:'tech house',bpm:125,at:900}];
    const s=snap(), r=resume(s);
    must('1  mid-blend: the incoming record comes back', !r.err&&code(r.tr)===code(B), r.err?'start threw: '+r.err.message:(code(r.tr)===code(B)?'the incoming, from its top':code(r.tr)===code(A)?'the record that was leaving (v1.489)':'another record')); }
  { fresh(); const A=T(1201,'tech house',5,124), B=T(1203,'tech house',5,130), br=composeBridge(A,B); put(0,br,20); state.afterBridge=B; B.status='queued';
    const s=snap(), r=resume(s), was=r.tr&&r.tr!==null?(r.tr.totalBars+' bars'+(r.tr.bass&&r.tr.bass.length?', with its bass':'')):'nothing';
    must('1  during a bridge: the bridge\\u2019s successor comes back', !r.err&&code(r.tr)===code(B), r.err?'start threw: '+r.err.message:(code(r.tr)===code(B)?'the record the bridge led to':'a record from the bridge\\u2019s code: '+was+' where a 56-bar drums-only piece had been (v1.489)')); }
  { fresh(); const C=T(1301,'ambient techno',8,118,2); C.closer=true; C.name='Closing \\u00b7 '+C.name; C.sections[C.sections.length-1].b+=16; C.totalBars+=16; put(0,C,30); state.closing=true;
    const s=snap(), r=resume(s), ok=!r.err&&!!r.tr&&r.tr.closer===true&&/^Closing/.test(r.tr.name)&&state.closing===true;
    must('1  during the closer: the closer comes back, the close armed', ok, r.err?'start threw: '+r.err.message:(r.tr&&r.tr.closer?'the closer':'a record that is not the closer')+', closing '+state.closing+' (v1.489: the CLOSE forgotten)'); }
  { fresh(); const A=T(1401,'tech house',5,124), C=T(1403,'ambient techno',5,121,2); C.closer=true; put(0,A,60); state.closing=true; state.queued=C;
    const s=snap(), r=resume(s);
    must('1  with the close armed: the close is still armed', !r.err&&code(r.tr)===code(A)&&state.closing===true, r.err?'start threw: '+r.err.message:'closing '+state.closing+' (v1.489: false, the night played on)'); }
  { fresh(); const A=T(1501,'tech house',5,124); put(0,A,40); state.history=[{code:'x',title:'x',genre:'tech house',bpm:124,at:10},{code:code(A),title:'a',genre:'tech house',bpm:124,at:400}];
    const s=snap(), n0=(s.history||[]).length, r=resume(s), n1=state.history.length;
    must('1  the record playing is not entered twice', !r.err&&n0===2&&n1===2, r.err?'start threw: '+r.err.message:n0+' in the history saved, '+n1+' after the resume (v1.489: 3)');
    must('1  the snapshot carries its version', s&&s.ver===2, 'ver '+(s&&s.ver)); }
  { fresh(); const A=T(1601,'tech house',5,124); const old={ts:Date.now(),secs:1200,played:7,code:code(A),curStyle:'tech house',personaIdx:2,producerIdx:1,personaRun:1,personaLen:4,crowd:60,history:[{code:code(A),title:'a',genre:'tech house',bpm:124,at:900}]};
    const r=resume(old);
    must('1  a v1.489 snapshot still resumes', !r.err&&r.playing&&code(r.tr)===code(A)&&state.played===7, r.err?'start threw: '+r.err.message:(r.playing?'its record playing, '+state.played+' played':'nothing playing')); }

  console.log('');
  console.log('2  a snapshot is input');
  { fresh(); const A=T(1701,'tech house',5,124); const bad9={ts:Date.now(),secs:'soon',played:-4,code:code(A),curStyle:'constructor',personaIdx:99,producerIdx:-7,personaRun:'x',personaLen:0,themeName:'constructor',crowd:'NaN',arcValue:1e9,trim:77,jamAmt:-1,history:[null,{code:code(A),title:{},at:'?'}]};
    const r=resume(bad9), per=currentPersona();
    must('2  a hostile snapshot plays a record', !r.err&&r.playing, r.err?'start threw: '+r.err.message+' (v1.489: the screen gone, nothing playing)':'playing');
    must('2  ...with a real persona, no theme, a real style', !r.err&&!!per&&typeof per.name==='string'&&!state.themeSet&&Object.prototype.hasOwnProperty.call(STYLES,state.curStyle),
      'persona '+(per&&per.name)+', theme '+(state.themeSet?(typeof state.themeSet):'none')+', style '+state.curStyle); }
  { fresh(); const ov=document.getElementById('overlay'); ov.style.display='flex'; const C0=composeTrack; composeTrack=function(){ throw new Error('a planted failure'); };
    const W0=console.warn; console.warn=()=>{}; let threw=null; try{ EL('#startBtn').onclick(); }catch(e){ threw=e; } composeTrack=C0; console.warn=W0; try{ stopClock(); }catch(e){}
    must('2  a start that throws brings the opening screen back', ov.style.display!=='none', 'the screen '+(ov.style.display==='none'?'gone, nothing playing (v1.489)':'is back')+(threw?', the click threw':'')); }

  console.log('');
  console.log('3  the bridges');
  { const rows=[]; const B9=HAS?DJ_HABITS.bridges:null;
    const ask=(gap,jump,habit)=>{ fresh(); if(HAS) DJ_HABITS.bridges=habit; const cur=T(1801,'tech house',5,122); put(0,cur,40);
      state.retrySpec={style:'tech house',bpm:122+gap,camelot:5,energy:6}; state.chapterJumped=!!jump; state.reqDirect=false;
      commissionNext(cur); runT(2.5); const q=state.queued; if(HAS) DJ_HABITS.bridges=B9; return !!(q&&q.bridge); };
    for(const [g,j] of [[3,0],[5,0],[6,0],[9,0],[2,1]]) rows.push({g,j,on:ask(g,j,true),off:HAS?ask(g,j,false):null});
    for(const r of rows) P('   '+(r.j?'a chapter jump, '+r.g+' BPM':'a gap of '+r.g+' BPM'), (r.on?'bridged':'ridden')+(r.off==null?'':' (habit off: '+(r.off?'bridged':'ridden')+')'));
    const by=g=>rows.find(r=>r.g===g&&!r.j);
    must('3  a gap of 3 or 5 BPM is ridden', HAS&&!by(3).on&&!by(5).on, HAS?'':'no DJ_HABITS (v1.489: bridged)');
    must('3  6 and 9 are bridged, and a chapter jump', by(6).on&&by(9).on&&rows.find(r=>r.j).on, '');
    must('3  with the habit off, v1.489: 3 and 5 bridged', HAS&&by(3).off&&by(5).off, HAS?'':'no switch'); }

  console.log('');
  console.log('4  the echo throws');
  { const play=habit=>{ fresh(); const tr=T(111,'minimal 909',5,130); const T9=HAS?DJ_HABITS.throws:null; if(HAS) DJ_HABITS.throws=habit;
      const d=put(0,tr,8); d.audio.g.gain.setTargetAtTime(.9,NOW(),.3); transport.bpm=transport.targetBpm=tr.bpm; transport.nextT=NOW()+.05; state.throwUntil=0;
      const TH=[]; const E0=echoThrow; echoThrow=function(dd,when){ TH.push(when); return E0.apply(this,arguments); };
      const t0=NOW(); for(let k=0;k<Math.round(200/.025);k++){ AC.currentTime+=.025; try{ tick(); }catch(e){} drain(); if(k%40===39) fireEnded(); if(!d.playing||bar(d)>=120) break; }
      echoThrow=E0; if(HAS) DJ_HABITS.throws=T9; const t1=NOW();
      let ring=0, end=-1; for(const t of TH){ const a=Math.max(t,end), b=t+11.8; if(b>a) ring+=b-a; end=Math.max(end,b); }
      let gap=Infinity; for(let i=1;i<TH.length;i++) gap=Math.min(gap,TH[i]-TH[i-1]);
      return {n:TH.length,share:ring/Math.max(1,t1-t0),gap,secs:t1-t0}; };
    const bar=d=>Math.floor((d.step||0)/16);
    const on=play(true), off=HAS?play(false):null;
    P('   with the habit', on.n+' throws in '+on.secs.toFixed(0)+' s, ringing '+(100*on.share).toFixed(0)+'% of the time, the closest two '+(isFinite(on.gap)?on.gap.toFixed(1)+' s apart':'-'));
    if(off) P('   with the habit off', off.n+' throws, ringing '+(100*off.share).toFixed(0)+'% of the time, the closest two '+(isFinite(off.gap)?off.gap.toFixed(1)+' s apart':'-'));
    must('4  never two ringing at once', HAS&&on.n>=2&&on.gap>=11.8, isFinite(on.gap)?on.gap.toFixed(1)+' s between the closest two (v1.489: '+(off&&isFinite(off.gap)?off.gap.toFixed(1):'15')+')':'fewer than two throws');
    must('4  a throw ringing a third of the time or less', HAS&&on.share<=.34&&on.n>=2, (100*on.share).toFixed(0)+'% (v1.489: '+(off?(100*off.share).toFixed(0):'most')+'%)');
    must('4  with the habit off, v1.489\\u2019s cadence', HAS&&!!off&&off.share>.5, off?(100*off.share).toFixed(0)+'% of the time':'no switch'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
