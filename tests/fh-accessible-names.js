require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.501 -- THE PAGE CAN BE READ AND OPERATED WITHOUT SIGHT OR A STEADY HAND (review-v1.499.md, 4.2, 4.3, 4.4).
   98% of the text was 11 px or smaller, the dim text had 3.4:1 against its panel, 52 of 56 inputs were named only by a long
   tooltip, the glyph-only buttons and the six canvases had no name, the page had no main or navigation landmark, 130 of 151
   controls were under 24 px, and nothing answered prefers-reduced-motion.
     1  the markup: every control has a name (its text, a label, or an aria-label); the six canvases are role=img with a
        label; a main and a navigation landmark
     2  the style sheet: no text under 11 px (sheet, markup, and the strings the script builds markup from); --dim reads at
        4.5:1 or better on the page and on both panel colours; 24 px minimum for buttons, selects and inputs; a
        prefers-reduced-motion rule
     3  the controls the script builds: nameControls gives a control with no words its title's first clause, and leaves
        alone one that has a name
     4  reduced motion: with the preference on, the live canvases are painted on one frame in eight, not every one
   Fails on v1.500 (1: 56 unnamed controls; 2: 55 sizes under 11 px; 3 and 4: no such functions). */
const G=globalThis; const HTML=G.HTML; G.matchMedia=(q)=>({matches:false,media:q});
let bad=0; const P=(l,v)=>console.log('  '+String(l).padEnd(78)+v), must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
const lum=h=>{ const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)); return .2126*c[0]+.7152*c[1]+.0722*c[2]; };
const cr=(a,b)=>{ let x=lum(a), y=lum(b); if(x<y) [x,y]=[y,x]; return (x+.05)/(y+.05); };
const sheet=HTML.slice(HTML.indexOf('<style'),HTML.indexOf('</style>'));
const markup=HTML.replace(/<script\b[\s\S]*?<\/script>/g,m=>' '.repeat(m.length)).replace(/<style\b[\s\S]*?<\/style>/g,m=>' '.repeat(m.length));

console.log('1  the markup');
{ const labelFor=new Set([...markup.matchAll(/<label\b[^>]*\bfor="([^"]+)"/g)].map(m=>m[1]));
  const wraps=[...markup.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/g)].map(m=>m[1]);
  const un=[]; let n=0;
  for(const m of markup.matchAll(/<(input|select|textarea|button)\b([^>]*)>/g)){ n++;
    const tag=m[1], at=m[2], id=(at.match(/\bid="([^"]*)"/)||[])[1], ty=(at.match(/\btype="([^"]*)"/)||[])[1];
    if(/\baria-label="[^"]+"|\baria-labelledby=/.test(at)||ty==='hidden') continue;
    if(id&&labelFor.has(id)) continue;
    if(wraps.some(w=>w.indexOf(m[0])>=0)) continue;
    if(tag==='button'){ const inner=markup.slice(m.index+m[0].length, markup.indexOf('</button>',m.index)).replace(/<[^>]*>/g,'').replace(/&#?\w+;/g,''); if(/[A-Za-z0-9]/.test(inner)) continue; }
    un.push(tag+(id?'#'+id:'')); }
  must('1  every one of the '+n+' controls in the markup has a name', un.length===0, un.length?un.length+' without: '+un.slice(0,4).join(', '):'0 unnamed'); }
{ const cv=[...markup.matchAll(/<canvas\b([^>]*)>/g)].map(m=>m[1]);
  must('1  the '+cv.length+' canvases are role=img with a label', cv.length>=6&&cv.every(a=>/role="img"/.test(a)&&/aria-label="[^"]{12,}"/.test(a)), cv.filter(a=>!/role="img"/.test(a)).length+' without'); }
must('1  a main landmark and a navigation landmark', /role="main"/.test(markup)&&/role="navigation"[^>]*aria-label=/.test(markup));

console.log('');
console.log('2  the style sheet');
{ const under=[]; for(const [where,txt] of [['sheet',sheet],['markup',markup],['script',HTML.slice(HTML.indexOf('<script'))]]) for(const m of txt.matchAll(/font-size:\s*([\d.]+)px/g)) if(+m[1]<11) under.push(where+' '+m[1]);
  must('2  no font-size under 11 px (sheet, markup, strings the script builds)', under.length===0, under.length?under.length+' under: '+under.slice(0,4).join(', '):'smallest 11 px'); }
{ const g=n=>(sheet.match(new RegExp('--'+n+':\\s*(#[0-9a-fA-F]{6})'))||[])[1];
  const dim=g('dim'), cs=['bg','panel','panel2'].map(n=>cr(dim,g(n)));
  must('2  --dim reads at 4.5:1 or better on --bg, --panel and --panel2 (was 3.4)', cs.every(x=>x>=4.5), dim+' '+cs.map(x=>x.toFixed(1)).join(' / ')); }
must('2  24 px minimum for buttons, selects, text/number/range inputs', /button, select, input\[type=number\][^{]*\{min-height:24px;\}/.test(sheet)&&/\.mbtn\{[^}]*height:24px/.test(sheet));
must('2  a prefers-reduced-motion rule that stills animation and transition', /@media \(prefers-reduced-motion:reduce\)\{[^@]*animation-duration:\.01ms[^@]*transition-duration:\.01ms/.test(sheet));

console.log('');
console.log('3  the controls the script builds');
const mkEl=(o)=>({tagName:o.tag, type:o.type||'', textContent:o.text||'', id:o.id||'', labels:o.labels||[], _a:Object.assign({},o.attrs), getAttribute(k){ return k in this._a?this._a[k]:null; }, setAttribute(k,v){ this._a[k]=String(v); }});
eval(js+`;(function(){
  const els=[
    mkEl({tag:'BUTTON',text:'\\u2715',attrs:{title:'remove this row -- it cannot be undone'}}),            // a glyph: named from the title
    mkEl({tag:'BUTTON',text:'REC',attrs:{title:'start recording'}}),                                       // words: left alone
    mkEl({tag:'INPUT',type:'range',attrs:{title:'60 Hz band, +/-9 dB -- the last tone stage before the safety'}}),
    mkEl({tag:'SELECT',attrs:{'aria-label':'Mine',title:'something else -- long'}}),                       // named: left alone
    mkEl({tag:'INPUT',type:'checkbox',labels:[{}],attrs:{title:'x'}}),                                       // a label: left alone
    mkEl({tag:'INPUT',type:'hidden',attrs:{title:'hidden'}}),
    mkEl({tag:'INPUT',type:'text',attrs:{placeholder:'paste a code'}}),                                     // the placeholder
    mkEl({tag:'BUTTON',text:'\\u25b6',attrs:{}, id:'playOne'})                                              // nothing but the id
  ];
  const root={querySelectorAll:()=>els};
  const n=nameControls(root);
  const a=i=>els[i].getAttribute('aria-label');
  must('3  a glyph-only button takes the first clause of its title', a(0)==='Remove this row', a(0));
  must('3  a button with words keeps them (no aria-label added)', a(1)===null);
  must('3  a slider takes its title up to the dash', a(2)==='60 Hz band', a(2));
  must('3  a control already named is untouched', a(3)==='Mine'&&a(4)===null&&a(5)===null);
  must('3  placeholder, then id, are the fallbacks', a(6)==='Paste a code'&&a(7)==='PlayOne', a(6)+' / '+a(7));
  must('3  and it counts what it named (4)', n===4, n);
  must('3  run again, it names nothing more', nameControls(root)===0);
  must('3  shortName: entities dropped, capped at 48', shortName('a&#8212;b &amp; c')==='A b c'&&shortName('x'.repeat(80)).length===48, shortName('a&#8212;b &amp; c'));

console.log('');
console.log('4  reduced motion');
{ const paints=(on)=>{ let n=0; REDUCED_MOTION.matches=on; for(let f=0;f<64;f++){ uiFrame=f; if(!calmFrame(1)) n++; } return n; };
  must('4  off: the spectrum is painted every frame (64 of 64)', paints(false)===64, paints(false));
  must('4  on: one frame in eight (8 of 64), and the others each their own frame', paints(true)===8, paints(true));
  let ks=new Set(); REDUCED_MOTION.matches=true; for(let k=0;k<6;k++){ for(let f=0;f<8;f++){ uiFrame=f; if(!calmFrame(k)) ks.add(k+':'+f); } }
  must('4  the six canvases are spread over different frames (6 paints in 8 frames, none doubled)', ks.size===6&&new Set([...ks].map(x=>x.split(':')[1])).size===6, ks.size+' paints on '+new Set([...ks].map(x=>x.split(':')[1])).size+' frames');
  REDUCED_MOTION.matches=false; }

})();`);


console.log('');
console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
process.exit(bad?1:0);
