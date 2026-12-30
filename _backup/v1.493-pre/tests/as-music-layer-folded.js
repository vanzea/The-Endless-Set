require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
const js0=HTML;
/* v1.406 -- item 5.1 of the v1.403 review: the music layer is no longer
   installed by reassigning function declarations at load.

   That arrangement is what killed ?edit= and every batch child: the boot
   block parsed a track code while the un-wrapped parseTrackCode was still in
   place, got null, and skipped itself without a word. v1.401 fixed the
   ordering; this checks the shape, so the ordering cannot come back. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){LOG.push(String(m));}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(54)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };

  console.log('the installs no longer install anything');
  /* asked of the running script (v1.455; this used to read each body out of the source): call every install and
     see whether any engine function is a different function afterwards */
  const ENGINE=['composeTrack','composeSketched','coordinateBarMutations','scheduleDeckStep','parseTrackCode','trackCode','chordHit','playChord',
    'playBreakSlice','startVox','vocalPhraseMapping','resamplePerformance','playJamRide','playToolLoop','playScratch','exportMidi','loadDeck','tick'].filter(n=>{ try{ return typeof eval(n)==='function'; }catch(e){ return false; } });
  ['musicInstall','musicInstallAudio','musicInstallUI'].forEach(n=>{
    const before=ENGINE.map(k=>eval(k)), pv=PLAN&&PLAN.progVoicing;
    try{ eval(n)(); }catch(e){}
    const moved=ENGINE.filter((k,ix)=>eval(k)!==before[ix]).concat(PLAN&&PLAN.progVoicing!==pv?['PLAN.progVoicing']:[]);
    must(n+' reassigns nothing that is engine behaviour', moved.length===0, moved.length?moved.join(', '):ENGINE.length+' engine functions are the same functions after it ran');
  });

  console.log('');
  console.log('each folded pair is two hoisted declarations');
  /* a declaration is hoisted: ask the script for each name BEFORE its first line runs. A function expression bound
     with const would throw there, one bound with var would answer undefined */
  { const names=['composeTrackCore','composeSketchedCore','coordinateBarMutationsCore','scheduleDeckStepCore','parseTrackCodeCore'];
    const early=(function(){ return eval('const __h={};'+names.map(n9=>'try{ __h.'+n9+'=typeof '+n9+'; }catch(e){ __h.'+n9+'=String(e&&e.name); }').join('')+js+';__h'); })();
    names.forEach(n=>must(n+' is a function declaration', early[n]==='function'&&typeof eval(n)==='function', 'before the first line runs it is a '+early[n])); }

  console.log('');
  console.log('and the behaviour they carried is still there');
  const tr=composeTrack({seed:987654321,camelot:5,bpm:124,energy:5,style:'deep minimal'});
  must('composeTrack still develops a musical record', !!tr.music, tr.music?'carries a music recipe':'NO .music');
  const code=trackCode(tr);
  must('trackCode writes TC8 for it', /^TC8:/.test(code), code.slice(0,20)+'...');

  /* THE ONE THAT ACTUALLY BROKE. parseTrackCode is called by the boot block
     while this script is still being evaluated, so what matters is that the
     TC8 branch is part of the declaration rather than something added later. */
  const back=parseTrackCode(code);
  must('parseTrackCode reads its own TC8 back', !!back&&!!back.musicRecipe, back?'recipe recovered':'NULL -- this is the ?edit= bug');
  const tr2=composeTrack(back);
  must('and recomposing gives the same record', trackCode(tr2)===code, tr2.seed===tr.seed?'same code':'seed '+tr2.seed+' vs '+tr.seed);

  const legacy=parseTrackCode('TC2:not-a-real-code');
  must('a string that is neither still returns null', legacy===null);

  console.log('');
  console.log('the scheduler frame is set and put down again');
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  loadDeck(0,tr);
  const before=MUSIC_FRAME.current;
  let sawFrame=false;
  const realChord=chordHit;
  chordHit=function(...a){ if(MUSIC_FRAME.current) sawFrame=true; return realChord.apply(this,a); };
  /* the step advances itself (the body ends with d.step++): stepping it here too visited only the even steps, so a
     record whose stab sits on an odd one -- deep minimal's own templates since v1.490 -- struck nothing in 4 bars */
  for(let s=0;s<64;s++){ const st0=decks[0].step; try{ scheduleDeckStep(decks[0],s*0.1,0.1); }catch(e){} if(decks[0].step===st0) decks[0].step++; }
  chordHit=realChord;
  must('MUSIC_FRAME is restored after every step', MUSIC_FRAME.current===before,
       'was '+String(before)+', now '+String(MUSIC_FRAME.current));
  /* not an or-true -- a check that cannot fail proves nothing. If four bars of a deep minimal record
     strike no chord at all, that is itself worth knowing about. */
  must('and it was actually set while voices played', sawFrame, sawFrame?'a voice saw the frame':'no voice ran inside a frame in 4 bars');

  console.log('');
  console.log('exportMidi routes a musical record to the performed exporter');
  /* asked of exportMidi itself (v1.455; this used to look for the branch in the source): a record with a music layer
     goes to the performed exporter, with itself on the bench while it does; a grid record does not */
  const mep=musicExportPerformance, calls=[]; musicExportPerformance=function(kind){ calls.push({kind,tr:BENCH.track}); return Promise.resolve(); };
  const benchWas=BENCH.track, trM=composeTrack({camelot:5,bpm:124,energy:5,style:'soul house'});
  const trG=Object.assign({},trM); delete trG.music;
  let pM=null; try{ pM=exportMidi(trM); }catch(e){}
  must('a musical record is exported as performed', calls.length===1&&calls[0].kind==='midi'&&calls[0].tr===trM, calls.length?(calls[0].kind+', with '+(calls[0].tr===trM?'that record':'another record')+' on the bench'):'the performed exporter was never asked');
  try{ exportMidi(trG); }catch(e){}
  must('a grid record is written from its grid', calls.length===1, calls.length===1?'the performed exporter was not asked':'it was asked again');
  const finish=()=>{ musicExportPerformance=mep;
    console.log('');
    console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
    process.exit(bad?1:0); };
  Promise.resolve(pM).then(()=>{ must('and the bench gets its own record back afterwards', BENCH.track===benchWas); finish(); },()=>{ must('and the bench gets its own record back afterwards', false, 'the export promise rejected'); finish(); });
})();`);
