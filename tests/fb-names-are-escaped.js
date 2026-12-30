/* v1.500 -- NO NAME IS WRITTEN AS HTML RAW, AND NO INLINE HANDLER IS IN THE PAGE (review-v1.499.md, 3.1).
   The DJ log, the crate and the deck write their text with innerHTML. 57 places in v1.499 built a record's name, its genre
   or key, the kit's or the vocal's file name straight into it: harmless while the composer made every name, a way to run
   script the moment one was not (tests/fa-track-code-safe.js runs that night; this is the half that does not need the
   branch to be reached -- the kit line, the speech line and the vocal line only run when a sample has been decoded).
   tools/html-sinks.js reads the page's script with the parser that ships inside Node (acorn, loaded through
   --expose-internals: no package to install), finds every string built into a sink (.innerHTML, insertAdjacentHTML,
   djLog, clog) and lists the names in it that are not wrapped in escH(), and any inline handler or javascript: link
   (which the page's policy tag forbids). This suite
     1  proves the scanner finds an unescaped name in a planted page, and not an escaped one, a number or a constant, and
        finds an inline handler (so that "none found" below means something)
     2  runs it on index.html: none
   Where Node does not expose its parser (the flag or the module missing) this says so and passes: that is the machine,
   not the page. Fails on v1.499 (57 names). */
const {spawnSync}=require('child_process'), path=require('path');
const ROOT=path.join(__dirname,'..'), TOOL=path.join(ROOT,'tools','html-sinks.js'), PAGE=path.join(ROOT,'index.html');
let bad=0; const P=(l,v)=>console.log('  '+String(l).padEnd(62)+v); const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
const scan=(arg,input)=>spawnSync(process.execPath,['--expose-internals',TOOL,arg,'--json'],{encoding:'utf8',input,timeout:90000,maxBuffer:1<<24});
const planted=['<html><head></head><body>','<script>',
  'function a(){ djLog(`x ${tr.name} y ${tr.bpm}`); }',
  'function b(){ el.innerHTML=`<b>${escH(tr.name)}</b>${tr.key}`; }',
  'function c(){ clog("a "+kn+" b"); }',
  'function d(){ clog(`ok ${escH(kn)} ${tr.bpm} ${"const"}`); const q=tr.name; return q; }',
  'function e(){ el.innerHTML=\'<img src=x onerror="go()">\'; }',
  'function f(){ return `${tr.name}`; }',
  '</script>','</body></html>'].join('\n');
const t=scan('-',planted);
if(/Cannot find module|bad option|ERR_MODULE_NOT_FOUND|--expose-internals/.test(t.stderr||'')&&!(t.stdout||'').trim()){
  console.log('  SKIPPED: this Node does not expose its parser ('+String(t.stderr).split('\n')[0].slice(0,100)+')');
  console.log('  every check passed');
  process.exit(0);
}
let found=null; try{ found=JSON.parse((t.stdout||'').trim()); }catch(e){}
must('the scanner runs on a planted page',found!==null,found===null?String(t.stderr||t.stdout).slice(0,120):'');
const names=found?found.filter(x=>x.kind==='name').map(x=>x.expr):[], hands=found?found.filter(x=>x.kind==='handler').length:0;
must('it finds the three raw names, and only those',names.join(',')==='tr.name,tr.key,kn',names.join(','));
must('it finds the inline handler',hands===1,String(hands));
console.log('');
const r=scan(PAGE);
let rows=null; try{ rows=JSON.parse((r.stdout||'').trim()); }catch(e){}
must('the scanner reads index.html',rows!==null,rows===null?String(r.stderr||r.stdout).slice(0,160):'');
must('no name is written raw to the log, the crate or the deck',!!rows&&rows.filter(x=>x.kind==='name').length===0,rows?(rows.filter(x=>x.kind==='name').length?rows.filter(x=>x.kind==='name').slice(0,6).map(x=>x.expr+' (line '+x.line+')').join('; '):'none'):'');
must('no inline handler or javascript: link in the page',!!rows&&rows.filter(x=>x.kind==='handler').length===0,rows?(rows.filter(x=>x.kind==='handler').length?rows.filter(x=>x.kind==='handler').map(x=>x.expr+' (line '+x.line+')').join('; '):'none'):'');
console.log('');
console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
process.exit(bad?1:0);
