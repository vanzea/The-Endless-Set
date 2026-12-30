require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.503 -- THE WIDE VIEW (by request: "a new screen view, similar to Compact, but with the style rules removed, and spread out
   over the whole width of the window").
     1  the menu offers it; choosing it sets the mode, the body class and the draw flags like COMPACT's (the grid, the spectrum,
        the arrangement and the song definition are not drawn); it is remembered and restored; an unknown value is FULL
     2  the others are as they were: COMPACT and WIDE are the lean views, FULL and QUIET are not
     3  the style sheet: WIDE hides what COMPACT hides, hides the Style rules + contract panel (which has an id for it now, and
        which COMPACT and QUIET still show), and lays the panels out in columns over the whole width, the decks across the top
     4  no draw-loop guard still asks "is it COMPACT" by name (they read VIEW.lean)
   v1.504 (by request: "make this the default mode"): WIDE is what a first visit opens on a desk; the phone rule (COMPACT under
   480 px) and what is remembered are as they were (tests/ff-phone-first-view.js).
   Fails on v1.502 (no WIDE). */
const G=globalThis; let bad=0; const P=(l,v)=>console.log('  '+String(l).padEnd(76)+v), must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
const H=G.HTML, css=H.slice(H.indexOf('<style'),H.indexOf('</style>'));
G.LS.clear(); G.screen={width:1440}; G.innerWidth=1440;
let out={};
eval(G.js+`;(function(){
    const flags=()=>({mode:VIEW.mode,lean:VIEW.lean,grid:VIEW.grid,spectrum:VIEW.spectrum,arrangement:VIEW.arrangement,songdef:VIEW.songdef,floor:VIEW.floor,wide:document.body.classList.contains('vm-wide'),compact:document.body.classList.contains('vm-compact'),quiet:document.body.classList.contains('vm-quiet')});
  out.f={}; for(const m of ['wide','compact','quiet','full','nonsense']){ setViewMode(m); out.f[m]=flags(); out.f[m].stored=LS.get('endless-view'); }
  setViewMode('wide'); out.afterWide=flags();
})()`);
console.log('1  choosing WIDE');
const menu=(H.match(/<select id="viewMode"[\s\S]*?<\/select>/)||[''])[0], opts=[...menu.matchAll(/<option value="(\w+)"[^>]*>/g)].map(m=>m[1]);
must('1  the menu offers full, quiet, compact and wide, in that order', JSON.stringify(opts)==='["full","quiet","compact","wide"]', JSON.stringify(opts));
const w=out.f.wide;
must('1  mode wide, body class vm-wide and no other', w.mode==='wide'&&w.wide&&!w.compact&&!w.quiet, JSON.stringify(w));
must('1  the grid, the spectrum, the arrangement and the song definition are not drawn; the floor is not either', !w.grid&&!w.spectrum&&!w.arrangement&&!w.songdef&&!w.floor);
must('1  it is remembered', w.stored==='wide', w.stored);
must('1  an unknown value is FULL', out.f.nonsense.mode==='full'&&!out.f.nonsense.wide&&out.f.nonsense.stored==='full');
must('1  it is the menu\'s default: its option is selected, and no other is', /<option value="wide" selected>/.test(menu)&&(menu.match(/selected/g)||[]).length===1);
console.log('');
console.log('2  the others');
must('2  COMPACT is lean, with the compact class', out.f.compact.lean&&out.f.compact.compact&&!out.f.compact.wide&&!out.f.compact.grid);
must('2  QUIET and FULL are not lean; FULL draws everything, QUIET not the floor', !out.f.quiet.lean&&!out.f.full.lean&&out.f.full.grid&&out.f.full.floor&&!out.f.quiet.floor&&out.f.quiet.grid);
console.log('');
console.log('3  the style sheet');
must('3  the Style rules panel has an id', /<div class="panel"[^>]*id="styleRulesPanel"[^>]*>\s*<h2>Style rules/.test(H));
must('3  WIDE hides it', /body\.vm-wide #styleRulesPanel\{display:none;?\}/.test(css));
must('3  WIDE hides the full-view and the quiet-view blocks and the hints, as COMPACT does', /body\.vm-compact \[data-vw="f"\], body\.vm-compact \[data-vw="q"\], body\.vm-wide \[data-vw="f"\], body\.vm-wide \[data-vw="q"\]\{display:none !important;\}/.test(css)&&/body\.vm-wide \.hint/.test(css));
must('3  COMPACT and QUIET do not hide it', !/vm-compact #styleRulesPanel|vm-quiet #styleRulesPanel/.test(css));
must('3  the columns dissolve into one grid across the whole width, the decks across the top', /body\.vm-wide \.grid\{[^}]*grid-template-columns:repeat\(auto-fit,minmax\(min\(300px,100%\),1fr\)\)[^}]*max-width:none/.test(css)&&/body\.vm-wide \.grid > div:not\(\.decks\)\{display:contents;\}/.test(css)&&/body\.vm-wide \.decks\{grid-column:1\/-1; grid-row:1;\}/.test(css));
console.log('');
console.log('4  the draw loop');
must('4  nothing in the script asks VIEW.mode!=="compact"', !/VIEW\.mode!==\"compact\"/.test(G.js));
console.log('');
console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
process.exit(bad?1:0);
