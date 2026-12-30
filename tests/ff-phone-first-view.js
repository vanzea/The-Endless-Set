require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.501 -- A PHONE'S FIRST VISIT OPENS COMPACT, AND THE GRID SHRINKS (review-v1.499.md, 4.1).
   FULL laid out 452 px wide on a 390 px phone because the pattern grid's columns were 1fr (= minmax(auto,1fr), floored by
   their content: 409 px), and body{overflow-x:hidden} cut the right 22-92 px off without a scrollbar.
     1  the page, booted fresh: a screen under 480 px with nothing remembered opens COMPACT; a desk (1440) opens FULL
     2  what is remembered wins (a phone that chose FULL, or QUIET, keeps it); the browser's restored menu value wins
        over the default (Safari puts the select back by itself)
     3  the style sheet: the grid's columns are minmax(0,1fr), and a phone width has its own narrower label column
   Fails on v1.500 (1: a 390 px screen opens FULL; 3: 1fr). */
const G=globalThis;
function boot(screenW, stored, restored){
  G.LS.clear(); if(stored) G.LS.set('endless-view',stored);
  G.screen={width:screenW}; G.innerWidth=screenW;
  const sel=G.document.getElementById('viewMode'); if(sel) sel.value=restored||'full';
  let mode=null;
  eval(G.js+`;mode=VIEW.mode;`);
  return mode;
}
let bad=0; const P=(l,v)=>console.log('  '+String(l).padEnd(74)+v), must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
console.log('1  the first visit');
/* the menu's own value is WIDE since v1.503 (the option is `selected`), FULL before; a first visit reads it */
for(const w of [360,390,430,479]){ const m=boot(w,null,'wide'); must('1  a '+w+' px screen, nothing remembered', m==='compact', m); }
for(const w of [480,768,1440]){ const m=boot(w,null,'wide'); must('1  a '+w+' px screen, nothing remembered: WIDE, the menu\'s default', m==='wide', m); }
{ const m=boot(1440,null,'full'); must('1  a desk whose browser put the menu back to FULL: that stands', m==='full', m); }
console.log('');
console.log('2  what is remembered');
{ let m=boot(390,'full','full'); must('2  a phone that chose FULL keeps FULL', m==='full', m);
  m=boot(390,'quiet','full'); must('2  a phone that chose QUIET keeps QUIET', m==='quiet', m);
  m=boot(1440,'compact','wide'); must('2  a desk that chose COMPACT keeps COMPACT', m==='compact', m);
  m=boot(390,null,'quiet'); must('2  the browser put the menu back to QUIET: that stands', m==='quiet', m); }
console.log('');
console.log('3  the style sheet');
{ const H=G.HTML, css=H.slice(H.indexOf('<style'),H.indexOf('</style>'));
  const rule=(css.match(/\.pgrid\{[^}]*\}/)||[''])[0];
  must('3  .pgrid: 16 columns of minmax(0,1fr), none a bare 1fr', /repeat\(16,\s*minmax\(0,1fr\)\)/.test(rule)&&!/repeat\(16,\s*1fr\)/.test(css), rule.slice(0,90));
  must('3  a phone width narrows the label column and the gap', /@media \(max-width:480px\)\{[^}]*\.pgrid\{[^}]*grid-template-columns:\d+px repeat\(16, minmax\(0,1fr\)\)/.test(css)); }
console.log('');
console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
process.exit(bad?1:0);
