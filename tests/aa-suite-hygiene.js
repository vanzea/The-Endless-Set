require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.455 -- THE SUITES THEMSELVES, CHECKED. Every check here reads the suites' own source: the suites are the
   subject, not the app.
   1. EVERY SUITE CAN FAIL. Eight of them printed their findings and exited 0 whatever they found -- one had printed
      "pad has a dry path: *** NO ***" since v1.366, one had been comparing a track code with itself since the codes
      became TC8 recipes. A suite must have a way to exit non-zero.
   2. EVERY SUITE USES THE SHARED HARNESS, and none writes the app to a temporary file (the old copies all wrote the
      same os.tmpdir()/es-app.js, so two suites at once could read each other's half-written file).
   3. EVERY STYLE A SUITE ASKS FOR IS ONE THE ENGINE HAS. composeTrack({style:'deep house'}) does not fail: an
      unknown name falls back to another style, without a word, because a pasted or old code must still play. So a
      suite that asks for a style that does not exist composes different music from the music it describes. Six
      suites did ('deep house', 'house', 'minimal', 'techno'). A line that means to ask for an unknown name says so
      with the words "unknown style on purpose".
   4. NO SUITE READS AN APP FUNCTION'S SOURCE TEXT (v1.456). ay-sub-character asked playBass.toString() whether it
      read a level trim, and the answer changed the day playBass became the level plan's wrapper round
      bassModels -- the voice had not changed at all. A suite asks the function what it does.
   5. NO CHECK IS TRUE BY CONSTRUCTION (v1.490; review-v1.488.md, N8). "Can fail" was read as "has a non-zero exit
      somewhere", and that let through a check that cannot fail: aw-bass-nervousness passed a literal true as its
      control -- must("...", true, ...) -- and bb-bass-envelope-follows-the-grid ended a check in ||true (which, taken
      out, failed: it asked the wrong question). So no must( may have a literal true for its verdict, and no suite may
      write ||true. */
const path=require('path');
const DIR=__dirname;
eval(js+`;(function(){
  const P=(l,v)=>console.log('  '+String(l).padEnd(52)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const KNOWN=new Set(STYLE_NAMES);
  /* the suites are what run-all runs; benchmark.js is a tool, not a suite, but it composes named styles too */
  const files=fs.readdirSync(DIR).filter(f=>/^[a-z]+-.*[.]js$/.test(f)&&f!=='run-all.js'&&f!==path.basename(__filename)).sort();   // not this file: its own comments quote the names it found
  const tools=fs.readdirSync(DIR).filter(f=>f==='benchmark.js');
  const files2=fs.existsSync(path.join(DIR,'sound'))?fs.readdirSync(path.join(DIR,'sound')).filter(f=>/[.]js$/.test(f)).map(f=>'sound/'+f):[];
  const wrong=[]; let asked=0;
  files.concat(files2).concat(tools).forEach(f=>{
    const lines=fs.readFileSync(path.join(DIR,f),'utf8').split(String.fromCharCode(10));
    lines.forEach((ln,ix)=>{
      if(ln.indexOf('unknown style on purpose')>=0) return;
      const re=/style:\\s*(\\[[^\\]]*\\]|'[^']*'|"[^"]*")/g; let m;
      while((m=re.exec(ln))){ const q=m[1].match(/'[^']*'|"[^"]*"/g)||[];
        q.forEach(x=>{ const n=x.slice(1,-1); if(!n) return; asked++; if(!KNOWN.has(n)) wrong.push(f+':'+(ix+1)+' '+JSON.stringify(n)); }); }
    });
  });
  const NOFAIL=[], NOHARNESS=[], TMP=[];
  files.concat(files2).concat([path.basename(__filename)]).forEach(f=>{ const src=fs.readFileSync(path.join(DIR,f),'utf8');
    const canFail=/process[.]exit[(](?!0[)])[^)]/.test(src)||/process[.]exitCode=1/.test(src);
    if(!canFail) NOFAIL.push(f);
    /* a scan that only hands index.html to a tool in tools/ and never runs the page (v1.500: ey, fb) has no use for the shared setup */
    const code9=src.replace(/[/][*][^]*?[*][/]/g,'').replace(/[/][/].*/g,''), scanOnly=code9.indexOf("'tools'")>=0&&!/eval[(]|new Function[(]/.test(code9);
    if(src.indexOf("require('./lib/harness')")<0&&!scanOnly&&!(/^sound[/]/.test(f)&&src.indexOf("require('./lib/render')")>=0)) NOHARNESS.push(f);   // the sound tier's shared setup is tests/sound/lib/render.js
    if(/tmpdir[(][)]|es-app[.]js/.test(src.replace(/[/][*][^]*?[*][/]/g,'').replace(/[/][/].*/g,''))) TMP.push(f); });
  /* 4: <name>.toString() where <name> is one of the app's own functions (Buffer and number toString are not source) */
  const SRCPROBE=[];
  files.concat(files2).forEach(f=>{ const src=fs.readFileSync(path.join(DIR,f),'utf8').replace(/[/][*][^]*?[*][/]/g,'');
    const re=/([A-Za-z_$][\\w$]*)[.]toString[(][)]/g; let m;
    while((m=re.exec(src))){ let isFn=false; try{ isFn=eval('typeof '+m[1])==='function'&&m[1]!=='Buffer'&&m[1]!=='String'&&m[1]!=='Number'; }catch(e){}
      if(isFn) SRCPROBE.push(f+' '+m[1]); } });
  /* 5: must(label, true ...) and ||true, in the code (comments out); not this file, whose own comments quote them */
  const strip=src=>src.replace(/[/][*][^]*?[*][/]/g,c=>c.replace(/[^\\n]/g,'')).replace(/(^|[ \\t])[/][/].*$/gm,'$1');   /* the lines kept, for the line numbers */
  const VERDICT=[], ORTRUE=[];
  files.concat(files2).forEach(f=>{ const src=strip(fs.readFileSync(path.join(DIR,f),'utf8'));
    const lineOf=k=>src.slice(0,k).split(String.fromCharCode(10)).length;
    const re=/[^A-Za-z0-9_$.]must[ ]*[(]/g; let m;
    while((m=re.exec(src))){ let q=null, dep=0;
      for(let i=m.index+m[0].length;i<src.length;i++){ const c=src[i];
        if(q){ if(c==='\\\\'){ if(src[i+1]==='\\\\'&&src[i+2]===q) i+=2; else i++; continue; } if(c===q) q=null; continue; }
        if(c==="'"||c==='"') { q=c; continue; }
        if(c==='('||c==='['||c==='{') dep++;
        else if(c===')'||c===']'||c==='}'){ if(!dep) break; dep--; }
        else if(c===','&&!dep){ if(/^\\s*true\\s*[,)]/.test(src.slice(i+1,i+40))) VERDICT.push(f+':'+lineOf(m.index)); break; } } }
    const re2=/[|][|]\\s*true\\b/g; while((m=re2.exec(src))) ORTRUE.push(f+':'+lineOf(m.index)); });
  P('suites', files.length+files2.length+1);
  must('every one of them can fail', NOFAIL.length===0, NOFAIL.length?NOFAIL.join(', ')+' exit 0 whatever they find':'each has a way to exit non-zero');
  must('every one uses the shared setup', NOHARNESS.length===0, NOHARNESS.length?NOHARNESS.join(', '):'tests/lib/harness.js, or tests/sound/lib/render.js for the sound tier');
  must('none writes the app to a temporary file', TMP.length===0, TMP.join(', '));
  must('none reads an app function source to judge it', SRCPROBE.length===0, SRCPROBE.length?SRCPROBE.join(', '):'they ask the functions what they do');
  must('no check has a literal true for its verdict', VERDICT.length===0, VERDICT.length?VERDICT.join(', ')+' -- must(label, true, ...) cannot fail':'every must( asks something');
  must('and none ends in ||true', ORTRUE.length===0, ORTRUE.length?ORTRUE.join(', '):'nothing is true by construction');
  console.log('');
  P('styles in the engine', KNOWN.size);
  P('style names the suites ask for', asked);
  must('every one of them exists', wrong.length===0, wrong.length?wrong.join('; '):'no suite composes a substitute without knowing it');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
