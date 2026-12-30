/* v1.312 -- F35 and F40, the two halves of "data that should be data":
   the seven per-style appetite tables now live at module level where they
   can be checked for coverage, and the validator FINDS its note lanes by
   shape instead of keeping a list of them by hand. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(46)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };

  console.log('F35  the appetite tables are module-level data');
  /* THE SEVEN TABLES ARE NAMESPACED NOW (v1.433). They were module-level globals since v1.312; the
     MUSIC_KNOWLEDGE refactor moved them under STYLE_APPETITE_DATA and folded a per-style copy into
     styles[name].appetite. This suite crashed with "BRK_W is not defined" rather than failing, which is
     what a renamed global does to a test that reads it directly. Read from the namespace, and assert below
     that the per-style appetite agrees with it -- the fold is the part that could silently drift. */
  [['BRK_W',STYLE_APPETITE_DATA.BRK_W],['IL_W',STYLE_APPETITE_DATA.IL_W],['TOM_W',STYLE_APPETITE_DATA.TOM_W],
   ['PAD_W',STYLE_APPETITE_DATA.PAD_W],['FX_W',STYLE_APPETITE_DATA.FX_W],['MOD_W',STYLE_APPETITE_DATA.MOD_W],
   ['GEAR_W',STYLE_APPETITE_DATA.GEAR_W]]
    .forEach(([n,t])=>must(n+' is reachable outside composeTrack', t&&typeof t==='object', Object.keys(t).length+' entries'));
  { const A9=musicKnowledgeStyle('tech house').appetite, was=A9.tom; const toms=v=>{ A9.tom=v; let n=0; for(let i=0;i<24;i++){ if(composeTrack({seed:(i*2654435761+9)>>>0,style:'tech house',camelot:1+(i%12),bpm:124,energy:5}).tom) n++; } return n; };
    const none=toms(0), all=toms(1); A9.tom=was;
    must('composeTrack no longer rebuilds them', none===0&&all===24, 'it reads the shared appetite: tech house with its tom appetite at 0 drew '+none+' toms in 24 records, at 1 drew '+all); }

  console.log('');
  console.log('F35  and now that they can be seen, they are checked');
  const gaps=styleCoverage();
  must('every style has an answer in all four defaulted tables', gaps.length===0, gaps.join(' | ')||'IL_W TOM_W PAD_W FX_W TURN_W');
  const saved=STYLE_NAMES.slice();
  STYLE_NAMES.push('a fifty-fourth style');
  const g2=styleCoverage();
  must('a new style without entries is reported', g2.length===5, g2.map(x=>x.split(':')[0]).join(' '));
  must('the three opt-in registers are NOT called gaps', !/BRK_W|MOD_W|GEAR_W/.test(g2.join(' ')),
       'a style absent from those has declined, not been forgotten');
  STYLE_NAMES.length=0; saved.forEach(x=>STYLE_NAMES.push(x));
  must('and the register is quiet again', styleCoverage().length===0);

  console.log('');
  console.log('F40  the validator finds its lanes instead of listing them');
  const styles=Object.keys(STYLES), N=1500, seen={};
  let viol=0, notes=0;
  for(let i=0;i<N;i++){
    const tr=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:100+(i%60),
                           energy:1+(i%9),style:styles[i%styles.length],personaIdx:i%PERSONAS.length});
    if(tr.violations&&tr.violations.length) viol++;
    noteLanes(tr).forEach(L=>{ const k=L.label+' ['+L.pitchKey+']'; seen[k]=(seen[k]||0)+1; notes+=L.get().length; });
  }
  console.log('');
  Object.entries(seen).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>console.log('    '+k.padEnd(22)+String(v).padStart(6)+'  '+(v/N*100).toFixed(1)+'%'));
  console.log('');
  const named=['bass [p]','chords [n]','bassB [p]','lead.steps [p]','boxMel [p]','dropRiff [p]','anthem [p]'];
  must('the seven hand-named lanes are all found', named.every(k=>seen[k]>0), named.length+' / 7');
  const extra=Object.keys(seen).filter(k=>!named.includes(k));
  /* the count is not the point and asserting it made this fail the moment a
     lane was added, which is the opposite of what a sweep is for: what has
     to be true is that lanes NOT on the hand-kept list are found at all,
     and that the three the list missed are still among them (v1.368) */
  must('and the lanes the hand-kept list missed are found',
       ['ghost [pit]','voxHook.notes [pit]','vocode [pit]'].every(k=>extra.includes(k)),
       extra.length+' beyond the seven: '+extra.join(', '));
  must('no lane is falsely claimed', !Object.keys(seen).some(k=>/^(sections|field|kick|percPat)/.test(k)));
  must('nothing valid was stripped', viol===0, viol+' / '+N+' tracks repaired');
  P('notes surviving the sweep', notes);

  console.log('');
  console.log('F40  and a broken note in a newly-enrolled lane is caught');
  let hit=null;
  for(let i=0;i<4000&&!hit;i++){
    const tr=composeTrack({seed:(i*2654435761)>>>0,camelot:5,bpm:124,energy:6,
                           style:styles[i%styles.length],personaIdx:0});
    if(tr.ghost&&tr.ghost.length) hit=tr;
  }
  if(!hit){ must('a ghost-vox track was found to poison', false); }
  else{
    const n0=hit.ghost.length;
    hit.ghost[0].pit=NaN; hit.violations=[];
    validateTrack(hit);
    must('the NaN is stripped', hit.ghost.length===n0-1, n0+' -> '+hit.ghost.length);
    must('and the repair is recorded', (hit.violations||[]).some(v=>/ghost/.test(v)), (hit.violations||[]).join(', '));
  }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
