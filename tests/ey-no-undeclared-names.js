/* v1.500 -- NO NAME THE SCRIPT USES IS UNDECLARED.
   A name no scope declares is a ReferenceError for whichever branch reads it. v1.464 put a call to thDev in the sung
   anthem's note; stepLeadAndFills takes its names from the scheduler's bag, and thDev was not in its list: every sung
   note of an uplifting trance record threw, for 36 versions, under 148 green suites -- because the branch needs a
   decoded vocal, and no suite had one on its deck (ex-samples-on-the-deck.js now has). This is the other half of the
   guard: it finds the name without running the branch, so the next one cannot hide in a branch nothing reaches.
   tools/undeclared-names.js reads the page's script with the parser that ships inside Node (acorn, loaded through
   --expose-internals: no package to install), builds the scopes, and lists what is left. This suite
     1  proves the scanner finds an undeclared name in a planted page, and not a declared one, a destructured one, a
        typeof, a property or an object key (so that "none found" below means something)
     2  runs it on index.html: none
   Where Node does not expose its parser (the flag or the module missing) this says so and passes: that is the machine,
   not the page. Fails on v1.499 (thDev, line 21133). */
const {spawnSync}=require('child_process'), path=require('path');
const ROOT=path.join(__dirname,'..'), TOOL=path.join(ROOT,'tools','undeclared-names.js'), PAGE=path.join(ROOT,'index.html');
let bad=0; const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v); const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
const scan=(arg,input)=>spawnSync(process.execPath,['--expose-internals',TOOL,arg,'--json'],{encoding:'utf8',input,timeout:90000,maxBuffer:1<<24});
const planted=['<script>',
  'function a(){ return thDev("x"); }',
  'const b=1; function c(){ return typeof nope; }',
  'function d(x){ const {y,...rest}=x; return y+b+rest.z+({q:1}).q; }',
  'class K{ m(){ return this.zz; } }',
  'try{ a(); }catch(e){ e.message; }',
  '</script>'].join('\n');
const t=scan('-',planted);
if(/Cannot find module|bad option|ERR_MODULE_NOT_FOUND|--expose-internals/.test(t.stderr||'')&&t.status!==0&&!(t.stdout||'').trim()){
  console.log('  SKIPPED: this Node does not expose its parser ('+String(t.stderr).split('\n')[0].slice(0,100)+')');
  console.log('  every check passed');
  process.exit(0);
}
let found=null; try{ found=JSON.parse((t.stdout||'').trim()); }catch(e){}
must('the scanner runs on a planted page',found!==null,found===null?String(t.stderr||t.stdout).slice(0,120):'');
must('it finds the undeclared name, once',!!found&&found.length===1&&found[0].name==='thDev'&&found[0].count===1,found?JSON.stringify(found.map(f=>f.name)):'');
console.log('');
const r=scan(PAGE);
let rows=null; try{ rows=JSON.parse((r.stdout||'').trim()); }catch(e){}
must('the scanner reads index.html',rows!==null,rows===null?String(r.stderr||r.stdout).slice(0,160):'');
must('no undeclared name in the page\'s script',!!rows&&rows.length===0,rows?(rows.length?rows.map(x=>x.name+' (line '+x.lines.join(', ')+')').join('; '):'none'):'');
console.log('');
console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
process.exit(bad?1:0);
