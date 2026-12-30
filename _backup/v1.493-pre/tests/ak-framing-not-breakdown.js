/* v1.396 -- A RECORD'S FRAMING IS NOT A BREAKDOWN.
   Reported by ear: "seems to be playing a major triad, although the song is
   in minor". The record was A minor and its INTRO played C major, the
   relative major, for sixteen bars -- so the ear took C as home and heard
   the real tonic as the departure -- and its OUTRO played C major too, so
   it never resolved. `isBreakdown` is a behavioural test (the energy drops,
   the drums step back) and an intro, a prelude, an outro and a re-entry all
   do that by nature, so `breakShift` borrowed its chord in the two places a
   key is supposed to be stated and settled. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)


eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(52)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0);

  console.log('the predicate');
  const quiet={e:1,m:{k:0,p:0,ch:1,h:1,o:1,c:1,bs:1}};
  const fake={sections:[{n:'x',b:16,e:5},{n:'y',b:16,e:5}],_eAvg:null};
  ['intro','prelude','outro','re-entry'].forEach(n=>
    must('a quiet, drumless '+n+' is not a breakdown', !isBreakdown({...quiet,n},fake)));
  ['breakdown','middle8','dub','interlude'].forEach(n=>
    must('but a '+n+' still is', isBreakdown({...quiet,n},fake)));
  must('and so is an unnamed section that behaves like one',
       isBreakdown({...quiet,n:'jam'},fake), 'the v1.283 test still does its job');

  console.log('');
  /* FOUND, NOT PINNED (v1.411). This block used to compose seed 2132118796 and assert it was on a breakShift
     plan. That seed WAS on one when the bug was reported, and stopped being on one the moment anything upstream
     changed how many numbers were drawn -- which v1.411's bass anchor did. The property under test is "wherever
     a breakShift plan occurs, the breakdown is where it borrows and the framing sections are not", and that is
     a property of the plan, not of one seed. So: search for a record on the plan, then test it. If none is
     found the test says so rather than passing quietly on an empty search. */
  let tr=null, tried=0;
  for(let i=0;i<4000&&!tr;i++){
    tried++;
    /* not deep minimal any more (v1.438): that style now declares minor chords only, so it never borrows the
       major chord this block needs. The property is the plan's, not the style's -- search the styles that still can. */
    const t=composeTrack({seed:(i*2654435761)>>>0,style:["tech house","dub techno","hypnotic techno","lo-fi house"][i%4],bpm:124,camelot:8,energy:4,producerIdx:0,personaIdx:0,speechBoost:true});
    if(t.harm&&t.harm.plan==='breakShift'&&!t.isMaj&&t.harm.alt&&t.harm.alt.mj
       &&t.sections.some(sc=>sc.n==='intro')&&t.sections.some(sc=>sc.n==='breakdown')&&t.sections.some(sc=>sc.n==='outro')) tr=t;
  }
  must('a minor record on a breakShift plan exists', !!tr, tr?('found after '+tried+' compose(s): seed 0x'+(tr.seed>>>0).toString(16)+', '+tr.key):('none in '+tried+' composes'));
  if(!tr){ console.log(''); console.log('  1 CHECK(S) FAILED'); process.exit(1); }
  console.log('the record under test: '+tr.key+', '+tr.genre+', seed 0x'+(tr.seed>>>0).toString(16));
  must('it is in a minor key', !tr.isMaj&&tr.harm&&tr.harm.plan==='breakShift', tr.key+', plan '+(tr.harm&&tr.harm.plan));
  must('and its borrowed chord is major', !!(tr.harm.alt&&tr.harm.alt.mj), JSON.stringify(tr.harm.alt));
  let bar=0; const where={};
  tr.sections.forEach(sc=>{ where[sc.n]={b0:bar,borrowed:harmAt(tr,bar).o!==0}; bar+=sc.b; });
  P('   section -> borrowed?', Object.keys(where).map(k=>k+':'+(where[k].borrowed?'MAJOR':'tonic')).join('  '));
  must('the intro states the tonic', where.intro&&!where.intro.borrowed);
  must('the outro resolves to it', where.outro&&!where.outro.borrowed);
  must('and the breakdown is where it borrows', where.breakdown&&where.breakdown.borrowed,
       'which is the whole point of a breakShift plan');

  console.log('');
  console.log('across the catalogue');
  const styles=Object.keys(STYLES);
  const FRAME=new Set(['intro','prelude','outro','re-entry']);
  let recs=0, framed=0, proper=0;
  for(let i=0;i<900;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,style:styles[i%styles.length],camelot:(i%12)+1,bpm:118+(i%18),energy:3+(i%6),producerIdx:i%5,personaIdx:i%3});
    if(!t.harm||t.harm.plan!=='breakShift') continue; recs++;
    let hitF=false, hitP=false;
    t.sections.forEach(sc=>{ if(!isBreakdown(sc,t)) return; if(FRAME.has(sc.n)) hitF=true; else hitP=true; });
    if(hitF) framed++; if(hitP) proper++;
  }
  P('records on a breakShift plan', recs);
  must('none of them borrows in its framing', framed===0, framed+' (was 93% in the intro, 83% in the outro)');
  must('and they still borrow in their breakdowns', proper>recs*.9, proper+' of '+recs);
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
