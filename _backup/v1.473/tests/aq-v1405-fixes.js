require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
const js0=HTML;
/* v1.405 -- the fixes taken from the v1.403 review, each with a check that
   can be shown failing. The corpus tables ARE loaded in this suite (the
   shared harness loads them for every suite since v1.455): without them the open-hat lane
   below is drawn by Euclid, which never produces the adjacent hits that
   section 2.11 is about, and the whole measurement would be vacuous. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){LOG.push(String(m));}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(52)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };

  console.log('2.9  a style name out of a pasted code is an OWN key or nothing');
  must('the corpus is loaded for this suite', typeof WAIVOPS==='object'&&!!WAIVOPS, 'without it 2.11 below is vacuous');
  /* THE TRAP WAS CLOSED STRUCTURALLY AT v1.433, SO THIS ASSERTION HAD TO INVERT.
     Until then STYLES was a plain object literal, so STYLES['constructor'] answered with Object's own
     constructor and every call site had to be routed through ownKey() -- which is what v1.405 did, and
     what the line below still checks. v1.433 made STYLES a Proxy whose get trap reads
     MUSIC_KNOWLEDGE.styles[key]?.profile, so a prototype name now resolves to undefined and the hazard
     cannot be reached at all. A guard at every call site is weaker than a hazard that does not exist, so
     this is an improvement and the test follows it rather than pinning the old behaviour.
     ownKey stays asserted: the call sites still use it, and if the facade is ever replaced by a plain
     object again the guard is what stands between a pasted style name and Object.prototype. */
  must('a prototype name no longer resolves through STYLES', STYLES['constructor']===undefined,
       'v1.433: the Proxy get trap reads an own key of the registry, so the trap is unreachable');
  must('  (control) and a real style still does', !!STYLES['tech house'],
       'or the assertion above would pass on a facade that resolves nothing');
  must('ownKey agrees', ownKey(STYLES,'constructor')===false);
  must('  and the other prototype names are closed too',
       ['toString','valueOf','__proto__','hasOwnProperty','isPrototypeOf'].every(k=>STYLES[k]===undefined));
  let threw=0, made=0;
  ['constructor','toString','valueOf','__proto__','hasOwnProperty'].forEach(t=>{
    [{seed:1,camelot:3,bpm:124,energy:5,style:t},
     {seed:2,camelot:3,bpm:124,energy:5,style:'deep minimal',mix:{b:t,w:.5}}].forEach(sp=>{
      try{ const tr=composeTrack(sp); if(!tr||!tr.genre) throw new Error('composed without a genre'); made++; }
      catch(e){ threw++; P('  threw on '+t, e.message); }
    });
  });
  must('none of the ten prototype-name specs throws', threw===0, made+' composed');

  console.log('');
  console.log('2.11  the open-hat law is applied where the lane is WRITTEN');
  const styles=Object.keys(STYLES);
  let ohV=0, closePairs=0, n=0, withOh=0;
  for(let i=0;i<900;i++){
    const tr=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:100+(i%60),
                           energy:1+(i%9),style:styles[i%styles.length],personaIdx:i%PERSONAS.length});
    n++;
    if(tr.violations&&tr.violations.indexOf('open-hat spacing')>=0) ohV++;
    const o=tr.ohSteps;
    if(Array.isArray(o)&&o.length>1){ withOh++; for(let k=1;k<o.length;k++) if(o[k]-o[k-1]<2) closePairs++; }
  }
  P('records composed', n);
  P('of those, carrying two or more open hats', withOh);
  must('none is marked as having needed a repair', ohV===0, ohV+' of '+n);
  must('and the law still holds in what they play', closePairs===0, closePairs+' pair(s) under 2 steps apart');


  console.log('');
  console.log('2.2  the four sample caches');
  const ord=['a','b','c']; touch(ord,'a');
  must('a cache hit moves that name to the back', ord.join('')==='bca', ord.join(''));
  const cache={}, order=[], big=n9=>({length:n9,numberOfChannels:2});
  cacheAdd(cache,order,'x',big(1000000),99,16*1048576);
  cacheAdd(cache,order,'y',big(1000000),99,16*1048576);
  cacheAdd(cache,order,'z',big(1000000),99,4*1048576);
  must('the byte cap evicts while under the count cap', order.length<3, order.join(',')+'   count cap was 99');
  must('the newest buffer is never the one evicted', order.indexOf('z')>=0);
  let calls=0;
  const slow=()=>{ calls++; return new Promise(r=>setTimeout(()=>r('buf'),5)); };
  Promise.all([once('k',slow),once('k',slow),once('k',slow)]).then(async rs=>{
    must('three simultaneous asks fetch once', calls===1, calls+' fetch(es)');
    must('and all three get the same buffer', rs[0]==='buf'&&rs[1]===rs[0]&&rs[2]===rs[0]);

    console.log('');
    console.log('the rest, asked of the running engine (v1.455; these were read out of the source)');
    initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
    { /* 2.7  the night's one interlude is spent when it is heard (v1.455: asked of the planner and the deck; this used
         to read three lines of the source). A low arc, a night eight records in, and the planner asked again and again. */
      const dl9=djLog; djLog=function(){}; const cur9={camelot:5,bpm:122,camelotOut:null}, am9=state.arcManual, av9=state.arcValue;
      state.arcManual=true; state.arcValue=4; state.closing=false; state.interludeDone=false; state.queued=null; decks.forEach(d9=>{ if(d9) d9.track=null; });
      const do9=state.danceOnly; state.danceOnly=false;   // a beatless interlude is planned only when the rhythm is open (v1.473)
      if(!STYLES[state.curStyle]) state.curStyle='soul house';
      const plan=n=>{ let k=0; for(let i=0;i<n;i++){ state.played=8; let o=null; try{ o=planCommission(cur9); }catch(e){} if(o&&o.interlude) k++; } return k; };
      const planned=plan(300);
      must('2.7  a low night plans its interlude', planned>0, planned+' of 300 plans');
      must('2.7  and planning one does not spend it', state.interludeDone===false);
      state.queued={interlude:true}; const whileQueued=plan(200); state.queued=null;
      must('2.7  while one waits in the queue, no second is planned', whileQueued===0, whileQueued+' of 200');
      const afterShelf=plan(300);   // derived from the queue and the decks: nothing had to remember to clear a flag
      must('2.7  shelved, it is not lost: it can be planned again', afterShelf>0, afterShelf+' of 300');
      const t9=composeTrack({camelot:5,bpm:122,energy:3,style:'soul house'}); t9.interlude=true; loadDeck(0,t9);
      must('2.7  it is spent where the record reaches a deck', state.interludeDone===true);
      decks[0].track=null; const spent=plan(300);
      must('2.7  and once heard, the night has no other', spent===0, spent+' of 300');
      state.interludeDone=false; state.arcManual=am9; state.arcValue=av9; state.danceOnly=do9; djLog=dl9; }
    { let rel; const res={arrayBuffer:()=>new Promise(r=>{ rel=r; })}; const p9=decodeTracked(res); const during=pendingMedia()!==null; rel(new ArrayBuffer(8)); p9.catch(()=>{});
      must('2.1  download and decode are ONE tracked promise', during, 'while the body is still downloading, pendingMedia() already waits for it'); }
    must('2.1  DECODES, which nothing ever read, is gone', typeof DECODES==='undefined', 'the comments that explain it stay');
    { const sdp=window.showDirectoryPicker; window.showDirectoryPicker=async()=>({getFileHandle:async()=>{ throw new Error('permission withdrawn'); }}); rec=null;
      try{ await startSeg({style:{},textContent:''}); }catch(e){}
      window.showDirectoryPicker=sdp;
      must('2.3  startSeg publishes rec only after the first file', rec===null, 'its first file failed, and no recorder was left claiming to run'); }
    { const order=[]; const sds=scheduleDeckStep; state.inTransition=true; state.primary=0;
      transport.running=true; transport.bpm=124; transport.targetBpm=124;
      loadDeck(0,composeTrack({camelot:5,bpm:124,energy:5,style:'tech house'})); loadDeck(1,composeTrack({camelot:6,bpm:124,energy:5,style:'tech house'}));
      decks[0].playing=true; decks[1].playing=true; decks[0].xGain=1; decks[1].xGain=0;
      scheduleDeckStep=function(d9){ order.push(d9.i); return sds.apply(this,arguments); };
      transport.nextT=AC.currentTime+.05; for(let k=0;k<8;k++){ AC.currentTime+=.025; order.push('|'); tick(); }
      scheduleDeckStep=sds; state.inTransition=false;
      const ticks=order.join(',').split('|').map(x=>x.split(',').filter(Boolean).map(Number)).filter(a=>a.length>=2);
      must('2.4  the incoming deck runs first during a blend', ticks.length>0&&ticks.every(a=>a[0]===1), ticks.length+' ticks with both decks: '+(ticks[0]||[]).join(' then ')); }
    { const was=state.nightOver; state.nightOver=true; LOG.length=0; const tr0=state.inTransition, q0=state.reqQueue.length;
      byId('forceBtn').onclick(); const forced=state.inTransition===tr0;
      const cued0=JSON.stringify(state.cue||null); cueCodeTrack({camelot:5,bpm:124,energy:5,style:'tech house'}); const cued=JSON.stringify(state.cue||null)===cued0;
      $('#reqGenre').value='tech house'; byId('reqBtn').onclick(); const asked=state.reqQueue.length===q0;
      const said=LOG.filter(l=>/the night is closed/.test(l)).length; state.nightOver=was;
      must('2.5  the desk entry points ask deskLive', forced&&cued&&asked&&said>=3, 'force, cue and request after the closer: nothing moved, '+said+' refusals said'); }
    { const win0=state.tempoWin; state.tempoWin=[124,132]; let msg='', band='';
      try{ const pl=closingPlan({bpm:118,camelot:8,camelotOut:8,style:'soul house'}); msg=String(pl&&pl._relaxed||''); }catch(e){ msg='threw: '+e.message; }
      state.tempoWin=[100,140]; try{ const pl=closingPlan({bpm:300,camelot:8}); band=String(pl&&pl._relaxed||''); }catch(e){}
      state.tempoWin=win0;
      must('2.6  the closing log can blame the window, not the band', /sits above the outgoing/.test(msg)&&!/0 BPM past/.test(msg), msg.replace(/<[^>]*>/g,'').slice(0,120)); }
    { const CL=[]; const cl0=clog; clog=m=>CL.push(String(m)); const f0=global.fetch; global.fetch=()=>Promise.resolve({ok:false,status:404,arrayBuffer:()=>Promise.resolve(new ArrayBuffer(0))});
      const evil='<img src=x onerror=boom>.wav';
      try{ await Promise.all([fetchKitFile('K/'+evil),fetchAmbient(evil),fetchSampleBuffer(SPOKEN,evil)]); }catch(e){}
      global.fetch=f0; clog=cl0;
      const named=CL.filter(m=>m.indexOf('onerror')>=0);
      must('2.12 sample names are escaped into the log', named.length>=3&&named.every(m=>m.indexOf('<img')<0&&m.indexOf('&lt;img')>=0), named.length+' failure lines carry the name, every one escaped');
    }
    { const Q9=[]; const st0=global.setTimeout; global.setTimeout=(f,ms)=>{ Q9.push(f); return 1; }; const CL=[]; const cl0=clog; clog=m=>CL.push(String(m));
      const lines=[];
      for(const q of [true,false]){ Q9.length=0; CL.length=0; state.retrySpec={camelot:5,bpm:124,energy:5,style:'tech house',nightQuote:q};
        try{ commissionNext(decks[state.primary].track||composeTrack({camelot:5,bpm:124,energy:5,style:'tech house'})); }catch(e){}
        for(let k=0;k<Q9.length&&k<400;k++){ try{ Q9[k](); }catch(e){} }
        lines.push(CL.find(m=>/motif bank/.test(m))||''); }
      global.setTimeout=st0; clog=cl0; state.retrySpec=null;
      must('2.13 the narration no longer invents a motif quote', /quotes the night/.test(lines[0])&&/no quote/.test(lines[1]), 'it says what the commission holds: '+lines.map(x=>x.replace('motif bank: ','')).join(' / ')); }
    { const Q9=[], AT9=[]; const st0=global.setTimeout; global.setTimeout=(f,ms)=>{ Q9.push(f); return 1; };
      /* since v1.459 the closer's four seconds are counted on the audio clock (atTime), as a render counts them */
      const at0=atTime; atTime=function(t,fn){ AT9.push({t,fn}); };
      let stopped=0, suspended=0; const sc0=stopClock, su0=AC.suspend; stopClock=function(){ stopped++; return sc0.apply(this,arguments); }; AC.suspend=function(){ suspended++; return Promise.resolve(); };
      const d9=decks[0]; loadDeck(0,composeTrack({camelot:5,bpm:124,energy:3,style:'tech house'})); d9.track.closer=true; state.closing=true; transport.running=true;
      const t09=NOW();
      try{ endTrack(d9,AC.currentTime); }catch(e){}
      Q9.forEach(f=>{ try{ f(); }catch(e){} }); AT9.forEach(a=>{ try{ a.fn(); }catch(e){} });
      global.setTimeout=st0; atTime=at0; stopClock=sc0; AC.suspend=su0;
      must('2.14 the closer stops the clock and the context', stopped>=1&&suspended>=1&&!transport.running&&state.nightOver, 'after the last record: the metronome '+(stopped?'stopped':'RUNNING')+', the context '+(suspended?'suspended':'RUNNING'));
      must('     four seconds later on the audio clock (v1.459)', AT9.some(a=>Math.abs(a.t-t09-4)<.01), AT9.map(a=>'+'+(a.t-t09).toFixed(2)+' s').join(', ')||'not on the audio clock');
      state.nightOver=false; }
    { const t9=composeTrack({camelot:5,bpm:124,energy:5,style:'tech house'}); const d9=decks[0]; const sd=60/124/4;
      state.fgContrast=true; loadDeck(0,t9); transport.running=true; const seen=new Set(); let steps=0;
      for(let k=0;k<8*16;k++){ try{ scheduleDeckStep(d9,AC.currentTime+k*sd,sd); }catch(e){ d9.step++; } steps++; if(d9.barCache&&d9.barCache.fgC) seen.add(d9.barCache.fgC); }
      must('3.7  the per-bar foreground facts are cached per bar', seen.size>0&&seen.size<=9, seen.size+' distinct sets of facts worked out over '+steps+' steps: once a bar, not once a step'); }
    { const was=RENDER.on; let reads=0; const an=LUFS&&LUFS.anL; const g0=an&&an.getFloatTimeDomainData; if(an) an.getFloatTimeDomainData=function(){ reads++; return g0&&g0.apply(this,arguments); };
      RENDER.on=true; try{ meterLUFS(); meterLUFS(); }catch(e){} RENDER.on=was; if(an) an.getFloatTimeDomainData=g0;
      must('the ears do not run under a render', !!an&&reads===0, reads+' analyser reads under a render'); }
    { const t9=(()=>{ const sty=Object.keys(STYLES); for(let i=0;i<400;i++){ const t=composeTrack({seed:(i*2654435761)>>>0,style:sty[i%sty.length],camelot:5,bpm:124,energy:5}); if(t.voice&&t.voice.chd&&t.voice.chd.resample&&t.chords&&t.chords.length) return t; } })();
      let pend=null; const OCP=OfflineAudioContext.prototype, sr0=OCP.startRendering; OCP.startRendering=function(){ return new Promise(r=>{ pend=r; }); };   // the harness's offline context renders since v1.459
      let tracked=false; if(t9){ t9._rs={}; t9._rsBusy={}; const was=RENDER.on; RENDER.on=true; try{ resamplePerformance(t9,0); }catch(e){} RENDER.on=was; tracked=!!pend&&pendingMedia()!==null; }
      if(pend) pend(mkBuf(2,8,44100)); if(sr0) OCP.startRendering=sr0; else delete OCP.startRendering;
      must('the nested chord render is tracked media', tracked, t9?'while the resample renders, pendingMedia() waits for it':'no resampled record found'); }
    must('5.3  DORIAN and mkDeg are gone', typeof DORIAN==='undefined'&&typeof mkDeg==='undefined');
    must('5.3  ...scoreTrack is NOT, a test asserts it', typeof scoreTrack==='function', 'dead in the app, alive as a contract');
    must('5.6  favicon, description and theme colour', /rel="icon"/.test(js0)&&/name="description"/.test(js0)&&/name="theme-color"/.test(js0));
    console.log('');
    console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
    process.exit(bad?1:0);
  });
})();`);
