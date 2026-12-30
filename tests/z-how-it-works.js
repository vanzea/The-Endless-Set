/* v1.369 -- HOW IT WORKS rewritten. A description of the rules kept beside
   the rules goes stale; this suite is what stops it. Every number the page
   states is either read off the engine at load or checked here against the
   source, and every mechanism it names has to exist. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)


eval(js+`;(function(){
  AC=new Ctx(); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(50)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const modal=(HTML.split('id="howModal"')[1]||'').split('<header>')[0];
  const text=modal.replace(/<[^>]*>/g,' ').replace(/&#[0-9]+;/g,'-').replace(/\\s+/g,' ');

  console.log('the shape of it');
  P('characters of explanation', modal.length);
  P('paragraphs', (modal.match(/<p[ >]/g)||[]).length);
  P('sections', (modal.match(/<h3>/g)||[]).length);
  must('it is not a summary', modal.length>25000&&(modal.match(/<p[ >]/g)||[]).length>50,
       'the version this replaced was 14,000 characters and 27 paragraphs');

  console.log('');
  console.log('every number it states is read from the engine');
  const uniq=f=>{ const s9=new Set(); STYLE_NAMES.forEach(n=>f(STYLES[n]).forEach(x=>s9.add(x))); return s9.size; };
  const want={howStyleCount:STYLE_NAMES.length,
              howContractCount:Object.keys(STYLE_CONTRACT_DATA).length,   // renamed from STYLE_CONTRACTS at v1.433
              howProducerCount:PRODUCERS.length,
              howPersonaCount:PERSONAS.length,
              howArchCount:Object.keys(ARCHETYPES).length,
              howThemeCount:Object.keys(THEMES).length,
              howBassCount:uniq(S=>S.bass||[]),
              howChdCount:uniq(S=>S.chdEngine||[]),
              howArrCount:uniq(S=>[S.arr||'standard']),
              howScaleCount:uniq(S=>[(S.scale||[]).join(',')]),
              howMixCount:Object.keys(MIX).length,
              howKickCount:Object.keys(KICK_FAMILY_DATA).length};   // the kick families (v1.466)   // the mixer's rows (v1.458): MIX is the register, ap-mixer-defaults holds it to the markup
  let missing=[];
  for(const id in want){
    if(modal.indexOf('id="'+id+'"')<0){ missing.push(id); continue; }
    P('  '+id.replace('how','').replace('Count',''), want[id]);
  }
  must('every derived count has a span in the page', missing.length===0, missing.join(', '));
  { try{ installBenchWiring(); }catch(e){}
    const shown=id=>{ const e9=document.getElementById(id); return e9?String(e9.textContent||e9.innerHTML||''):''; };
    const wrong=Object.keys(want).filter(id=>shown(id)!==String(want[id]));
    must('and the loader fills all of them', wrong.length===0, wrong.length?wrong.map(id=>id+' shows '+JSON.stringify(shown(id))+', not '+want[id]).join('; '):'every span, filled as the page loads, says what the engine holds'); }

  console.log('');
  console.log('the one number it cannot derive');
  /* the one deliberate source probe left in this suite: the page states how many voice generators there are, and
     a count of function declarations can only be made by reading them */
  const voices=new Set((js.match(/^function (play[A-Za-z0-9]+)/gm)||[]).map(x=>x.split(' ')[1]));
  const stated=+((modal.match(/id="howVoiceCount">([0-9]+)/)||[])[1]);
  P('voice generators in the source', voices.size);
  P('the page says', stated);
  must('the stated count is the real one', voices.size===stated,
       'no way to count function declarations at run time, so it is checked here');

  console.log('');
  console.log('every mechanism it names exists');
  /* asked of the running engine wherever the mechanism has a handle (v1.455; most of these were searches of the
     source). The few that live inside the composer with no handle at all are presence probes, each pointing at
     the suite that tests what it does. */
  if(!decks[0]){ global.setTimeout=()=>0; initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); }
  const SEEDS=new Set(); { const m32=mulberry32; mulberry32=function(sd){ SEEDS.add(sd>>>0); return m32(sd); }; }
  const sty9=Object.keys(STYLES), REC9=[]; for(let i=0;i<160;i++) REC9.push(composeTrack({seed:(i*2654435761+3)>>>0,style:sty9[i%sty9.length],camelot:1+(i%12),bpm:124,energy:5}));
  const rec0=REC9[0];
  const streamsSeen=REC9.some(t=>SEEDS.has(((t.seed>>>0)^0x57415601)>>>0))&&REC9.some(t=>SEEDS.has(((t.seed>>>0)^0x42415353)>>>0))&&REC9.some(t=>SEEDS.has(((t.seed>>>0)^0x434F5550)>>>0));
  const contract=(()=>{ let lock=0,push=0,answer=0; REC9.forEach(t=>{ const P2=t.prc2Pat||[], K=new Set((t.kick||[]).map((v,i)=>v?i:-1).filter(i=>i>=0)), B=new Set((t.bass||[]).map(b=>b.s));
      for(let s=0;s<16;s++){ if(!P2[s]) continue; if(B.has(s)) lock++; if(K.has((s+1)%16)) push++; if(B.has((s+14)%16)||B.has((s+13)%16)) answer++; } }); return lock>0&&push>0&&answer>0; })();
  const minorNinth=REC9.some(t=>t.chords.length&&!t.isMaj&&(()=>{ const iv=t.chords[0].n.map(x=>x-t.crBase); return iv.indexOf(2)>=0&&iv.indexOf(0)<0; })());
  const withheld=REC9.some(t=>{ for(let b=0;b<t.totalBars;b++){ const T9=themeAt(t,b,sectionAt(t,b)); if(T9&&T9.st==='withhold') return true; } return false; });
  const padAsks=(()=>{ let n=0; const pp=PLAN.pad; PLAN.pad=function(sh,c,H,o){ if(o&&o.bassPlaying===true) n++; return pp.apply(this,arguments); }; for(let i=0;i<40;i++) composeTrack({seed:(i*7919+5)>>>0,style:['dub techno','soul house','ambient techno'][i%3],camelot:1+(i%12),bpm:122,energy:4}); PLAN.pad=pp; return n; })();
  /* the ears: one deck playing alone, the analysers hearing a steady tone, and after twelve clean readings the
     set has a running loudness it trims toward */
  const ears=(()=>{ const an=LUFS&&LUFS.anL, an2=LUFS&&LUFS.anR; if(!an) return false; const fill=a=>{ for(let i=0;i<a.length;i++) a[i]=.3*Math.sin(i*.05); };
      an.getFloatTimeDomainData=fill; if(an2) an2.getFloatTimeDomainData=fill; if(LUFS.pkL) LUFS.pkL.getFloatTimeDomainData=fill; if(LUFS.pkR) LUFS.pkR.getFloatTimeDomainData=fill;
      loadDeck(0,rec0); state.primary=0; decks[0].playing=true; decks[1].playing=false; state.inTransition=false; state.slamPending=false;
      { let a9=0; for(const sc of rec0.sections){ if(sc.m&&sc.m.k&&sc.m.bs) break; a9+=sc.b; } decks[0].step=a9*16; }   /* v1.489: the ears read a bar with the kick and the bass in it */
      transport.running=true; state.loudAvg=undefined; LUFS.lastAt=-1;
      for(let i=0;i<400&&state.loudAvg==null;i++){ AC.currentTime+=.1; try{ meterLUFS(); }catch(e){} }
      decks[0].playing=false; transport.running=false; return typeof state.loudAvg==='number'&&isFinite(state.loudAvg); })();
  /* the journey: a DJ four records into a night commits, now and then, to a route across the wheel */
  const journey=(()=>{ const dl=djLog; djLog=function(){}; state.journey=null; state.closing=false; if(!STYLES[state.curStyle]) state.curStyle=STYLES[rec0.genre]?rec0.genre:sty9[0];
      for(let i=0;i<400&&!state.journey;i++){ state.played=10; try{ planCommission({camelot:1+(i%12),bpm:124,camelotOut:null}); }catch(e){} }
      djLog=dl; const J=state.journey; state.journey=null; return !!(J&&(J.dir===1||J.dir===-1)&&J.dest>=1&&J.dest<=12&&J.left>=2); })();
  const watchdog=(()=>{ const L9=[]; const dl=djLog; djLog=m=>L9.push(String(m)); const cn=commissionNext; commissionNext=function(){};
      decks[0].playing=false; decks[1].playing=false; transport.running=true; state.nightOver=false; state.slamPending=false; state.queued=null; state.commissioning=false; BENCH.on=false;
      AC.currentTime+=5; state.lastWatch=0; transport.nextT=AC.currentTime+.05; try{ tick(); }catch(e){} djLog=dl; commissionNext=cn; transport.running=false;
      return L9.some(m=>/watchdog: silence detected/.test(m)); })();
  /* the snapshot: a running night writes enough to resume -- the record, the style, the crowd */
  const snapshot=(()=>{ try{ localStorage.removeItem('endless-night'); loadDeck(0,rec0); state.primary=0; state.played=3; transport.running=true; state.nightOver=false; transport.startedAt=AC.currentTime-60;
      saveNight(); }catch(e){} transport.running=false; const raw=localStorage.getItem('endless-night'); let o=null; try{ o=JSON.parse(raw); }catch(e){}
      return !!(o&&o.code&&typeof o.played==='number'&&'curStyle' in o&&'crowd' in o); })();
  const gridEnv=(()=>{ const stops=dur=>{ const O=[]; const co=AC.createOscillator; AC.createOscillator=function(){ const n=co.call(AC); n.stop=x=>{ n._sp=x; }; O.push(n); return n; };
      try{ playBass(AC.createGain(),10,36,dur,.8,800,{model:'m1'}); }catch(e){} finally{ AC.createOscillator=co; } return Math.max(0,...O.map(o=>o._sp||0)); };
      const a9=stops(.5), b9=stops(1); return a9>10&&Math.abs((b9-a9)-.5)<1e-6; })();
  const ruled=REC9.filter(t=>STYLES[t.genre]&&STYLES[t.genre].bassRule);
  const claims=[
    ['mulberry32',      ()=>typeof mulberry32==='function'],
    ['the forked streams', ()=>streamsSeen],
    ['THE FIELD',       ()=>!!rec0.field&&['kick','bass','perc','chord'].every(k=>Array.isArray(rec0.field[k]))],
    ['the groove contract', ()=>contract],   // perc 2 lands with the bass, a sixteenth before a kick, and after a bass note
    ['the minor law',   ()=>minorNinth],
    ['voice leading',   ()=>typeof PLAN==='object'&&typeof PLAN.progVoicing==='function'],
    ['the pad separation guard', ()=>padAsks>0],
    ['style contracts', ()=>Object.keys(STYLE_CONTRACT_DATA).length>0],
    /* and the contract really is reachable through the style, not just as a loose table: the v1.433 fold is
       the part that could silently drift, so check a contracted style resolves one both ways */
    ['contracts reachable per style', ()=>{
        const n=Object.keys(STYLE_CONTRACT_DATA)[0];
        return !!n&&!!MUSIC_KNOWLEDGE.styles[n]&&MUSIC_KNOWLEDGE.styles[n].contract===STYLE_CONTRACT_DATA[n]; }],
    ['archetypes',      ()=>Object.keys(ARCHETYPES).length>0],
    ['producers',       ()=>PRODUCERS.length>0],
    ['the theme grammar', ()=>withheld],
    ['the cue set',     ()=>typeof CUE_TXT==='object'&&Object.keys(CUE_TXT).length===6],
    /* namespaced at v1.433 under STYLE_APPETITE_DATA, and folded per style into styles[name].appetite */
    ['the appetite tables', ()=>typeof STYLE_APPETITE_DATA==='object'
        &&typeof STYLE_APPETITE_DATA.BRK_W==='object'&&typeof STYLE_APPETITE_DATA.TURN_W==='object'],
    ['the music knowledge registry', ()=>typeof MUSIC_KNOWLEDGE==='object'
        &&Object.keys(MUSIC_KNOWLEDGE.styles||{}).length>0
        &&['profile','contract','composition','motion','appetite']
            .every(f=>f in (MUSIC_KNOWLEDGE.styles[Object.keys(MUSIC_KNOWLEDGE.styles)[0]]||{}))],
    ['the lane backstop', ()=>decks[0].audio.padGuard.ceiling===.95&&decks[0].audio.cGuard.ceiling===.9],
    ['the ears',        ()=>ears],
    ['auto-ECO on lateness', ()=>typeof perfPressure==='function'],
    ['the Camelot journey', ()=>journey],
    ['the closing plan', ()=>typeof closingPlan==='function'],
    ['the watchdog',    ()=>watchdog],
    ['the three judgements', ()=>typeof validScore==='function'&&typeof intentScore==='function'&&typeof fitScore==='function'],
    ['the arrangement judgement', ()=>typeof arrangeScore==='function'],
    ['noteLanes',       ()=>typeof noteLanes==='function'],
    ['the bench',       ()=>typeof startBench==='function'],   // the ?test=1 route itself: y-bench loads the page with it
    ['the style rules panel', ()=>typeof renderStyleRules==='function'],
    ['the MIDI export',  ()=>typeof exportMidi==='function'],
    ['the offline render', ()=>typeof renderSet==='function'&&typeof musicRenderJob==='function'],   // the ?render= page: m-render-and-libraries loads it
    ['batch mode',      ()=>typeof batchRun==='function'],
    ['the resume snapshot', ()=>snapshot],
    ['the corpus fingerprint', ()=>typeof wvStamp==='function'],
    ['the shuffle bag', ()=>typeof drawFromBag==='function'],
    ['the silence law', ()=>typeof libWhen==='function'&&typeof libDone==='function'],
    ['resampled chords', ()=>typeof resampleChords==='function'&&typeof resamplePerformance==='function'],
    ['scheduling health', ()=>typeof perfReport==='function'],
    ['the sweeper',      ()=>typeof sweepRelease==='function'&&typeof sweepRestore==='function'&&typeof audioReport==='function'],
    ['the resting readout', ()=>typeof laneResting==='function'&&typeof laneRestingNow==='function'&&typeof paintResting==='function'],
    ['the FOREGROUND switches', ()=>state.fgFocus===false&&state.fgRisk===true&&typeof fgSync==='function'],
    /* the bass-character system the panel now describes at length (v1.411-v1.424). Four passes read ONE
       table, which is the claim that matters, so each pass is named here separately -- a panel paragraph
       that nothing checks is just a nice sentence. */
    /* the characters the styles declare (seven), each one known to every pass that reads the table; the panel
       says so, and names the eighth the tables reserve and no style declares yet */
    ['the bass characters', ()=>{ const dec=[...new Set(Object.values(BASS_CHAR))];
        return dec.length===7&&dec.every(c=>BASS_HOLD[c]!=null&&SKEL_ONSETS[c]&&SKEL_LHL[c]&&SUB_POOL[c])
          &&dec.indexOf('rootPedal')<0&&BASS_HOLD.rootPedal!=null&&text.indexOf('one of seven')>=0&&text.indexOf('rootPedal')>=0; }],
    ['the anchor licence',  ()=>js.indexOf('ANCHOR_ODDS')>=0],   // presence probe: inside the composer; av-bass-integration tests it
    ['calm as a compressor', ()=>js.indexOf('CALM_MAX')>=0&&js.indexOf('calmPull')>=0],   // presence probe: inside the composer; aw-bass-nervousness tests it
    ['the bassline floor',  ()=>js.indexOf('bassFloor')>=0],   // presence probe: inside the composer; ba-bass-line-exists tests it
    ['the hold pass',       ()=>typeof BASS_HOLD==='object'&&js.indexOf('holdPass')>=0],   // the pass itself is inside the composer; bc-bassline-distinctness tests it
    ['the four sub characters', ()=>typeof SUB_CHAR==='object'&&Object.keys(SUB_CHAR).length===4],
    ['the sub pool, and the rule it obeys', ()=>typeof SUB_POOL==='object'
        &&Object.keys(BASS_HOLD).filter(k=>BASS_HOLD[k]>=.65).every(k=>!(SUB_POOL[k]||[]).includes('plucked'))],
    /* PRESENCE ONLY, NEVER ABSENCE (v1.424, learned twice in five minutes). This asked first that
       'Math.min(dur,.34)' was gone from the m1 branch and then that 'o.stop(t+.4)' was, and failed both
       times -- because the comment above that code quotes the old values as the reason it changed. This
       codebase documents its own history in its comments, deliberately, so a source probe cannot tell
       code from prose and may only assert what IS there. Absence is a behavioural question, and
       bb-bass-envelope-follows-the-grid.js answers it by measuring the envelope end at two note lengths. */
    ['grid-relative envelopes', ()=>gridEnv],   // an m1 note asked half a second longer ends half a second later
    ['tr.bassRule as provenance', ()=>REC9.every(t=>'bassRule' in t)&&ruled.length>0&&ruled.every(t=>t.bassRule!=null)],
    /* the three the panel gained at v1.425 */
    ['the low-end relationship', ()=>REC9.every(t=>t.lowEnd&&typeof t.lowEnd.relationship==='string'&&Number.isFinite(t.lowEnd.recoverySeconds)&&Number.isFinite(t.lowEnd.duckAmount))],
    ['the band lease', ()=>typeof bandLease==='function'&&typeof bandHeld==='function'&&typeof BAND_LEASE==='object'],
    ['the recorder worklet tap', ()=>typeof RECORD_TAP_PROCESSOR==='string'&&/registerProcessor/.test(RECORD_TAP_PROCESSOR)&&typeof recordTapReady==='function'&&typeof mkTapBest==='function'],
    /* the one the panel gained at v1.477 (v1.478 without a loop): the chords' far field, its shimmer, bloom and swell, and the facet that sets it */
    ['HORIZON, the chords far field', ()=>typeof deckHorizon==='function'&&typeof deckHorizonShimmer==='function'&&typeof deckHorizonBloom==='function'&&typeof horizonSwellPlan==='function'
        &&typeof horizonIR==='function'&&typeof STYLE_HORIZON_DATA==='object'&&Object.keys(HZ_IR_SEC).length===3&&text.indexOf('HORIZON')>=0&&text.indexOf('shimmer')>=0&&text.indexOf('convolution')>=0],
    /* v1.499: the record lined up, on the deck it will play on (tests/ew-up-next.js plays a night and watches the cards) */
    ['what is next, on its deck', ()=>typeof deckNext==='function'&&typeof nextSync==='function'&&typeof deckStyle==='function'&&text.indexOf('What is next, on the deck it will play on')>=0],
    /* v1.500: the two the panel gained (tests/fc-limiter-release.js, tests/fa-track-code-safe.js) */
    ['the output limiter lets go by the length of the over', ()=>!!BUS_CLEAN_SET.masterRelease&&BUS_CLEAN_SET.masterRelease.on===true&&BUS_CLEAN_SET.masterRelease.fast===.07&&BUS_CLEAN_SET.masterRelease.e1===.04&&BUS_CLEAN_SET.masterRelease.e2===.25
        &&typeof autoGainRange==='function'&&!!AUTO_GAIN.trimCap&&AUTO_GAIN.trimCap.on===false&&AUTO_GAIN.trimCap.max===1.5
        &&text.indexOf('The output limiter lets go by the length of the over')>=0&&text.indexOf('70 ms')>=0&&text.indexOf('0.04 s')>=0],
    ['a code cannot run anything', ()=>typeof musicCleanRecipe==='function'&&typeof applySketchPalette==='function'&&typeof ownKey==='function'&&typeof escH==='function'
        &&/script-src-attr 'none'/.test(HTML)&&text.indexOf('A code cannot run anything')>=0],
    /* v1.501: the two the panel gained (tests/fe-piano-ready.js, fd-filters-below-nyquist.js, fg-hidden-tab-no-stall.js; ff-phone-first-view.js, fh-accessible-names.js) */
    ['the piano is ready before it plays', ()=>typeof pianoPrepare==='function'&&typeof pianoPlan==='function'&&typeof pianoTouch==='function'&&typeof fcap==='function'&&HOOVER_SWEEP.cap===true&&HOOVER_SWEEP.max===18000
        &&typeof tickWhileHidden==='function'&&text.indexOf('The piano is ready before it plays')>=0&&text.indexOf('18 kHz')>=0],
    ['the page is for a phone and for a reader who cannot see it', ()=>typeof nameControls==='function'&&typeof calmFrame==='function'&&/role="main"/.test(HTML)&&/aria-label="[^"]+"/.test(HTML)
        &&text.indexOf('for a phone and for a reader who cannot see it')>=0&&text.indexOf('COMPACT')>=0]
  ];
  const absent=claims.filter(([n,f])=>{ try{ return !f(); }catch(e){ return true; } }).map(x=>x[0]);
  P('mechanisms named and checked', claims.length);
  must('all of them are in the engine', absent.length===0, absent.join(', '));

  console.log('');
  console.log('and it does not claim what is not true');
  must('it does not promise samples it may not have',
       text.indexOf('No samples means the layer is silent')>=0,
       'the silence-when-empty law is stated, not assumed');
  must('it names its own limits', text.indexOf('honest limits')>=0||text.indexOf('the gaps between this and a record')>=0);
  must('nothing is described as uploaded', text.indexOf('Nothing is uploaded')>=0);

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
