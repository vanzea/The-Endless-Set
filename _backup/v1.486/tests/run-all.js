/* THE REGRESSION SUITE. One file per reproduced defect.
     node tests/run-all.js            every suite, in parallel (one worker per CPU but one), then the @serial ones alone
     node tests/run-all.js --serial   one at a time, as it used to run
     node tests/run-all.js --sound    the sound tier as well (tests/sound/: whole-song and single-chord renders)
     node tests/run-all.js ab bm      only the suites whose names start with these
   Since v1.455 the suites share tests/lib/harness.js and keep the app's script in memory, so they can run at the same
   time; before that every one of them wrote it to the same temporary file. A suite that measures wall-clock time says
   @serial in its header and runs alone, after the others, so it never times itself against its neighbours. */
const {execFileSync,execFile}=require("child_process"), path=require("path"), fs=require("fs"), os=require("os");
const ARGS=process.argv.slice(2), SERIAL=ARGS.includes("--serial"), SOUND=ARGS.includes("--sound"), ONLY=ARGS.filter(a=>!a.startsWith("--"));
let files=fs.readdirSync(__dirname).filter(f=>/^[a-z]+-.*\.js$/.test(f)&&f!=='run-all.js').sort();
if(SOUND&&fs.existsSync(path.join(__dirname,"sound"))) files=files.concat(fs.readdirSync(path.join(__dirname,"sound")).filter(f=>/^[a-z]+-.*\.js$/.test(f)).sort().map(f=>"sound/"+f));
if(ONLY.length) files=files.filter(f=>ONLY.some(o=>path.basename(f).startsWith(o)));

/* ---------------------------------------------------------------------------
   PRE-FLIGHT: A BACKTICK INSIDE AN EVAL'D TEMPLATE IS NOT A TEST FAILURE,
   IT IS A PARSE FAILURE, AND IT LOOKS LIKE NEITHER (added v1.423).

   Every suite here works the same way: it reads the <script> block out of
   index.html into `js`, then runs its assertions inside a template literal --
   eval(js+`;(function(){ ... })();`). Which means a stray backtick anywhere in
   that template, including inside a comment, closes the literal early. The
   file then dies with "SyntaxError: missing ) after argument list" and a stack
   pointing at the eval line, which says nothing whatever about the real cause.

   I have made this exact mistake five times in one working session -- writing
   `lvl`, `hold`, `sustained`, `id` in prose inside a test comment -- and each
   time spent minutes reading the wrong thing. Five repeats of one mistake is a
   tooling gap, not a concentration problem, so the tool now catches it: the
   check below finds the eval template in each suite and reports any backtick
   between its delimiters, by file and line, before a single test runs.

   In these files the quoting of a comment is executable. Use ' in prose.
   --------------------------------------------------------------------------- */
let lintBad=0;
for(const f of files){
  const lines=fs.readFileSync(path.join(__dirname,f),"utf8").split("\n");
  const open=lines.findIndex(l=>/eval\(\s*js\s*\+\s*`/.test(l));
  if(open<0) continue;                                  // a suite that does not use the pattern
  let close=-1;
  for(let i=lines.length-1;i>open;i--) if(/`\s*\)\s*;?\s*$/.test(lines[i])){ close=i; break; }
  if(close<0) continue;
  /* An ESCAPED backtick is legal inside a template literal and several suites use one deliberately
     (u-deck-audio-exports quotes `<deck>.audio.NAME` in a comment that way). So strip escaped backslashes
     first, then escaped backticks, and only complain about what is left. Getting this wrong in the other
     direction -- flagging the legal ones -- would make the lint the thing people learn to ignore. */
  const bare=l=>l.split("\\\\").join("").split("\\`").join("").indexOf("`")>=0;
  for(let i=open+1;i<close;i++){
    if(bare(lines[i])){
      lintBad++;
      process.stdout.write("LINT  "+f+":"+(i+1)+"  backtick inside the eval template -- it closes the "
        +"literal early and the file will not parse:\n      "+lines[i].trim().slice(0,120)+"\n");
    }
  }
}
if(lintBad){
  process.stdout.write("\n"+lintBad+" backtick(s) inside eval templates. Replace them with ' and re-run.\n");
  process.exit(1);
}

/* ---------------------------------------------------------------------------
   PRE-FLIGHT: THE PAGE IS ONE SCRIPT TO THE BROWSER (added v1.467).

   v1.466 embedded the OpenKick engine with its header comment as delivered;
   the header's usage line held a closing script tag, the browser ended the
   app's script there -- mid-comment, a syntax error -- and ran none of it, so
   Start did nothing. Every suite passed: they took the script up to the LAST
   closing tag in the file, and the browser takes it to the first. The suites
   now read it the browser's way (tools/lib/page-script.js) and would each
   fail; this says why, once, before any of them runs.
   --------------------------------------------------------------------------- */
try{ require(path.join(__dirname,"..","tools","lib","page-script.js")).pageScript(fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8"),"run-all"); }
catch(e){ process.stdout.write("PAGE  "+e.message+"\n\nIn a browser the page would run none of the app. Fix it and re-run.\n"); process.exit(1); }

const isSerial=f=>SERIAL||/@serial\b/.test(fs.readFileSync(path.join(__dirname,f),"utf8").slice(0,4000));
const RES={}; const t0=Date.now();
function runOne(f){ return new Promise(res=>{ const a=Date.now();
  execFile(process.execPath,[path.join(__dirname,f)],{encoding:"utf8",maxBuffer:64<<20},(err,out,errOut)=>{
    RES[f]={ok:!err,out:(out||"")+(err?(errOut||"")+"\nFAILED: "+(err.message||"").split("\n")[0]+"\n":""),s:(Date.now()-a)/1000}; res(); }); }); }
(async()=>{
  const par=files.filter(f=>!isSerial(f)), ser=files.filter(isSerial), N=Math.max(1,(os.cpus()||[]).length-1);
  let next=0; const worker=async()=>{ while(next<par.length){ const f=par[next++]; await runOne(f); } };
  await Promise.all(Array.from({length:Math.min(N,par.length)},worker));
  for(const f of ser) await runOne(f);
  let bad=0;
  for(const f of files){ const r=RES[f]; if(!r.ok) bad++; process.stdout.write("\n── "+f+(isSerial(f)&&!SERIAL?"  (alone)":"")+"  "+r.s.toFixed(1)+" s\n"+r.out); }
  process.stdout.write("\n"+files.length+" suite(s), "+bad+" failed"+(bad?": "+files.filter(f=>!RES[f].ok).join(", "):"")+"   ("+((Date.now()-t0)/1000).toFixed(0)+" s, "+(SERIAL?"one at a time":N+" at a time, "+ser.length+" alone")+")\n");
  process.exit(bad?1:0);
})();
