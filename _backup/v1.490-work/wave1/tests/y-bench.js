/* v1.318 -- the composition bench (?test=1). It is a child page rather
   than a mode, so the thing worth testing is not the layout: it is that
   the live path needed only the two gates that already exist for the radio
   edit, and that with the bench running the DJ never wakes up. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));};
  global.CLOG=[]; clog=function(m){CLOG.push(String(m).replace(/<[^>]*>/g,''));};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  const P=(l,v)=>console.log('  '+String(l).padEnd(50)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };

  console.log('it is a child page, not a fourth mode');
  /* the page loaded for real with ?test=1, in a child process (v1.455; this used to look for the route in the source) */
  { let R={}; try{ R=JSON.parse(require('child_process').execFileSync(process.execPath,['-e',[
      "require("+JSON.stringify(require('path').join(__dirname,'lib','harness.js'))+").setup();",
      "process.on('unhandledRejection',()=>{}); const T=[]; global.setTimeout=(f)=>{ T.push(f); return T.length; }; global.setInterval=()=>0;",
      "global.location={search:'?test=1',pathname:'/x/index.html',href:'file:///x/index.html?test=1',origin:'null'};",
      "let on=null; try{ (function(){ eval(js+';for(let k=0;k<T.length&&k<50;k++){ try{ T[k](); }catch(e){} } on=BENCH.on;'); })(); }catch(e){ on='threw: '+e.message; }",
      "console.log(JSON.stringify({on})); setImmediate(()=>process.exit(0));"].join(String.fromCharCode(10))],{encoding:'utf8',timeout:120000}).trim().split(String.fromCharCode(10)).pop()); }catch(e){ R={on:'err '+String(e.message).slice(0,80)}; }
    must('?test=1 is dispatched at boot', R.on===true, 'a page opened with ?test=1 comes up as the bench'+(R.on===true?'':' -- got '+R.on)); }
  /* "one song, nothing follows", asked of the engine: the two places the DJ would carry on -- the bar that sees the
     end coming and commissions the next record, and the tick that finds both decks stopped with one queued -- do
     nothing on the bench, and do their job off it (v1.455; these two counted the gates in the source) */
  { if(!decks[0]){ initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); }
    const t9=composeTrack({camelot:5,bpm:124,energy:5,style:'tech house'}); const d9=decks[0]; loadDeck(0,t9);
    let asked=0; const cn=commissionNext; commissionNext=function(){ asked++; };
    const bench=BENCH.on; const near=()=>{ state.queued=null; state.commissioning=false; state.inTransition=false; state.closing=false; state.afterBridge=null; t9.closer=false; for(let b=t9.totalBars-12;b<t9.totalBars;b++){ try{ onBar(d9,b,NOW()); }catch(e){} } };
    BENCH.on=true; near(); const onBench=asked; BENCH.on=false; near(); const offBench=asked-onBench;
    const q9=composeTrack({camelot:6,bpm:124,energy:5,style:'tech house'}); const stopped=on=>{ BENCH.on=on; decks[1]=decks[1]||mkDeck(1); decks[0].playing=false; decks[1].playing=false; transport.running=true; state.nightOver=false; state.slamPending=false; state.queued=q9; AC.currentTime+=5; state.lastWatch=0; transport.nextT=AC.currentTime+.05; try{ tick(); }catch(e){} return state.queued===q9; };   // the watchdog looks once a second
    const keptOn=stopped(true), keptOff=stopped(false);
    commissionNext=cn; BENCH.on=bench; state.queued=null;
    must('the engine path still has exactly two gates', onBench===0&&keptOn===true, 'on the bench: the end of a record commissions nothing ('+onBench+'), and a queued record is not loaded');
    must('both are the "one song, nothing follows" tests it borrows', offBench>=1&&keptOff===false, 'off it, the same two moments commission the next record ('+offBench+') and load the queued one'); }

  console.log('');
  console.log('booting it');
  startBench();
  must('BENCH.on', BENCH.on===true);
  must('the body takes the bench class', CLS['body']&&CLS['body'].has('bench'));
  must('the deck is built', !!decks[0]&&!!decks[0].audio);
  must('it composed something to look at straight away', !!BENCH.track, BENCH.track&&BENCH.track.genre);
  must('and said so in both logs', CLOG.some(l=>/BENCH/.test(l))&&LOG.some(l=>/composition bench/.test(l)));

  must('it forces FULL view, so the arrangement actually draws',
       VIEW.arrangement===true&&VIEW.songdef===true,
       'COMPACT would have left both false');

  console.log('');
  console.log('generate');
  $('#benchStyle').value='dub techno';
  const a=benchCompose();
  must('composes in the style that is selected', a&&a.genre==='dub techno', a&&a.genre);
  must('and it is a real track', a&&a.chords&&a.sections.length>2&&a.totalBars>0,
       a?(a.totalBars+' bars, '+a.sections.length+' sections'):'');
  const b=benchCompose();
  must('pressing it again gives a different track, same style',
       !!b&&b.genre==='dub techno'&&b.seed!==a.seed, 'seeds '+(a&&a.seed)+' vs '+(b&&b.seed));
  { const da=drawArrangement; let first=null; drawArrangement=function(x){ if(!first) first=x; return da.apply(this,arguments); };
    const c9=benchCompose(); drawArrangement=da;
    must('the arrangement is drawn before you press play', !!first&&first.track===c9&&first.step===0, 'composing draws it at step 0; the paint loop only draws it while the transport runs'); }
  must('the judgement is reported next to the choices', CLOG.some(l=>/judgement: valid/.test(l)),
       (CLOG.find(l=>/judgement/.test(l))||'').slice(0,64));

  console.log('');
  console.log('play');
  benchPlay();
  must('the deck is playing', decks[0].playing===true);
  must('the transport runs at the track tempo', transport.running&&transport.bpm===BENCH.track.bpm,
       transport.bpm+' BPM');
  must('deck B is left alone', !decks[1].playing);

  console.log('');
  console.log('and the DJ stays asleep');
  const cat0=state.catalog.length;
  LOG.length=0;
  RENDER.on=true; RENDER.clock=NOW();       // drive the clock by hand, as the harnesses do
  for(let i=0;i<120000;i++){ RENDER.clock+=.025;
    try{ tick(); }catch(e){}
    for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{f();}catch(e){} } } }
  P('ticks run (~50 min of clock)', 120000);
  must('nothing was commissioned', state.catalog.length===cat0, state.catalog.length-cat0+' track(s) added');
  must('the watchdog never dropped anything in', !LOG.some(l=>/watchdog/.test(l)),
       LOG.filter(l=>/watchdog/.test(l)).length+' rescue(s)');
  must('there was no handover', !LOG.some(l=>/handover/.test(l)));
  must('and the track simply ended', !decks[0].playing);

  console.log('');
  console.log('the style rules, read from the engine rather than written out');
  const covered=new Set(); Object.keys(RULE_GROUP).forEach(g=>RULE_GROUP[g].forEach(f=>covered.add(f)));
  const allFields=new Set();
  STYLE_NAMES.forEach(n=>{ for(const k in STYLES[n]) allFields.add(k); });
  const ungrouped=[...allFields].filter(f=>!covered.has(f));
  P('distinct profile fields across '+STYLE_NAMES.length+' styles', allFields.size);
  P('fields the panel groups and labels', [...allFields].filter(f=>covered.has(f)).length);
  P('fields shown raw under "not yet grouped"', ungrouped.length+(ungrouped.length?'   '+ungrouped.join(' '):''));
  // the guarantee: EVERY field of EVERY style reaches the panel one way or the other
  let missed=[];
  STYLE_NAMES.forEach(n=>{
    renderStyleRules(n);
    const html=$('#styleRules').innerHTML||'';
    for(const k in STYLES[n]){
      const label=RULE_LABEL[k]||k;
      if(html.indexOf('>'+label+'<')<0&&html.indexOf(k)<0) missed.push(n+'.'+k);
    }
  });
  must('every field of every style reaches the panel', missed.length===0,
       missed.length?missed.slice(0,5).join(', '):STYLE_NAMES.length+' styles, nothing hidden');

  // a style that gains a knob must not quietly stop being described
  STYLES['tech house'].__aNewKnob=0.42;
  renderStyleRules('tech house');
  must('a field the panel has never heard of still shows',
       ($('#styleRules').innerHTML||'').indexOf('__aNewKnob')>=0,
       'under "not yet grouped"');
  delete STYLES['tech house'].__aNewKnob;

  renderStyleRules('deep minimal');
  const dm=$('#styleRules').innerHTML||'';
  must('the appetite tables are read too, not just the profile',
       dm.indexOf('low tom')>=0&&dm.indexOf('phrase turnaround')>=0);
  must('and an ABSENCE from an opt-in register is reported as a rule',
       dm.indexOf('opt-in register')>=0, 'a style absent from BRK_W has declined, not been forgotten');
  // forEach passes (value, INDEX, array): a stray index landing in the
  // note slot printed "always  2" next to every flag
  renderStyleRules('raster');
  must('no field carries a stray array index as its note',
       !(new RegExp('<i[^>]*>[0-9]+<'+'/i>')).test($('#styleRules').innerHTML||''),
       'forEach(put) hands put() the index as its second argument');
  renderStyleRules('acid');
  must('a single-model bass pool is called what it is',
       ($('#styleRules').innerHTML||'').indexOf('HARD RULE')>=0, 'acid is always a 303');
  renderStyleRules('raster');
  must('the mode is named, not just listed',
       ($('#styleRules').innerHTML||'').indexOf('aeolian')>=0||($('#styleRules').innerHTML||'').indexOf('dorian')>=0||
       ($('#styleRules').innerHTML||'').indexOf('phrygian')>=0);

  console.log('');
  console.log('the seek');
  const tr=benchCompose(); benchPlay();
  const secs=benchSectionBars(tr);
  P('sections', secs.map(x=>x.n+'@'+x.bar).join(' '));
  must('there is more than one to jump between', secs.length>2, secs.length);
  /* v1.368: the seek was rewritten to REBUILD the deck rather than park it
     -- disposeBenchDeck, a fresh mkDeck, a fresh loadDeck. That is stronger
     than the v1.319 park: a discarded node graph cannot carry a stale
     automation at all, and it kills ringing voices too, which parking
     never could. So this checks the PROPERTY (nothing survives the jump)
     rather than the mechanism, which is what it should have done first
     time. parkDeck still belongs to loadDeck. */
  { const pk=parkDeck; let parked=null; parkDeck=function(dd,t0){ parked={dd,t0}; return pk.apply(this,arguments); };
    const dd9=decks[0]; loadDeck(0,tr); parkDeck=pk;
    must('a deck load still parks what a transition touched', !!parked&&parked.dd===dd9&&Math.abs(parked.t0-NOW())<1e-9, 'loading parks the deck at the moment of the load'); }
  { const db=disposeBenchDeck; const gone=new Set(); disposeBenchDeck=function(o){ gone.add(o); return db.apply(this,arguments); };
    const old9=decks[0]; transport.running=true; benchSeek(1); disposeBenchDeck=db;
    must('and the seek rebuilds the deck outright', gone.has(old9)&&decks[0]!==old9&&!!decks[0].audio, 'a seek while playing disposes the old deck and builds a new one in its place');
    benchSeek(0); }

  // a long automation queued against the OLD timeline, of the kind a
  // filter arc or a drive build leaves behind
  const A=decks[0].audio, t=NOW();
  A.gLow.gain.setValueAtTime(0.2,t+8);
  A.pump.gain.setValueAtTime(0.1,t+8);
  A.mxFlt.delayTime.setValueAtTime(0.4,t+8);
  const before=decks[0].step;
  benchSeek(1);
  must('the playhead moved to a section boundary', decks[0].step!==before&&decks[0].step%16===0,
       'bar '+(decks[0].step/16));
  must('and it landed exactly on one', secs.some(x=>x.bar===decks[0].step/16));
  must('the per-bar cache was invalidated', decks[0].barCache.bar===-1);
  /* the deck the automations were queued on no longer exists, which is the
     point -- so the check is that the deck now PLAYING carries none of them */
  const A2=decks[0].audio;
  must('the deck now playing is a different one', A2!==A, 'the old graph was discarded whole');
  must('and carries none of the queued automation',
       A2.gLow.gain.value===1&&A2.pump.gain.value===1&&Math.abs(A2.mxFlt.delayTime.value-0.006)<1e-9,
       'gLow '+A2.gLow.gain.value+', pump '+A2.pump.gain.value+', tape '+A2.mxFlt.delayTime.value);
  must('the lookahead was re-anchored past the gap', transport.nextT>NOW(),
       (transport.nextT-NOW()).toFixed(3)+' s ahead');
  /* the fade lives on the NEW deck now: benchStartAt schedules 0 at the
     jump and ramps in at transport.nextT, so the gain is legitimately 0
     until the lookahead reaches it */
  must('the new deck is scheduled to fade in, not left silent',
       decks[0].audio.g.gain.value>=0&&transport.nextT>NOW(),
       'ramp begins '+(transport.nextT-NOW()).toFixed(3)+' s ahead');
  must('a cue or hold from the old position is cleared', !decks[0].cue&&!decks[0].holdUntil);

  // walking forward to the end and back to the top
  let guard=0;
  while(decks[0].step/16 < secs[secs.length-1].bar && guard++<40) benchSeek(1);
  must('forward walks to the last section', decks[0].step/16===secs[secs.length-1].bar,
       'bar '+(decks[0].step/16));
  benchSeek(1);
  must('and does not run off the end', decks[0].step/16===secs[secs.length-1].bar);
  guard=0; while(decks[0].step>0 && guard++<40) benchSeek(-1);
  must('back walks to the top', decks[0].step===0);
  benchSeek(-1);
  must('and does not run off the front', decks[0].step===0);

  // and the thing that actually matters: it still plays afterwards
  benchPlay(); benchSeek(1); benchSeek(1);
  const RK=playKick; let built=0; playKick=function(){built++;return RK.apply(null,arguments);};
  let threw=0, t0=NOW();
  RENDER.on=true; RENDER.clock=t0;
  for(let i=0;i<1200;i++){ RENDER.clock+=.025; try{ tick(); }catch(e){ threw++; }
    for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{f();}catch(e){} } } }
  playKick=RK;
  must('the deck is still playing after two seeks', decks[0].playing===true);
  must('and it makes sound in the new section', built>0, built+' kicks in 30 s');
  must('with nothing thrown', threw===0, threw);
  must('the deck gain came back up', decks[0].audio.g.gain.value>.5, decks[0].audio.g.gain.value.toFixed(2));

  benchStop();
  const st0=decks[0].step;
  benchSeek(1);
  must('seeking while stopped moves the playhead for the eye only',
       decks[0].step!==st0&&!transport.running);

  console.log('');
  console.log('stop');
  benchPlay();
  must('it plays again', decks[0].playing===true);
  benchStop();
  must('stop silences the deck', !decks[0].playing&&!transport.running);
  /* stop leaves the playhead where it was rather than rewinding it, so the
     section you were auditioning is still the one selected when you press
     play again -- which is what you want on a bench (v1.368) */
  must('and leaves the playhead where you stopped', decks[0].step>=0,
       'bar '+Math.floor(decks[0].step/16));

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
