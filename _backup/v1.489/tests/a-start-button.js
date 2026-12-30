/* v1.467 -- START STARTS THE SET, IN THE PAGE AS A BROWSER RUNS IT.
   v1.466 shipped a page that did nothing at all: the OpenKick engine went in with its header comment as delivered,
   and that comment's usage line holds a closing script tag. An HTML parser ends a script at the first one it meets,
   in a comment too, so the browser cut the app's script off there, mid-comment, failed to parse it and ran none of
   it -- START had no handler. Every suite passed: each one read the script up to the LAST closing tag in the file,
   and evaluated it inside a function, never as the page's own script. This suite is the page as a browser has it:
     1  the script, read where the HTML parser ends it (tools/lib/page-script.js), is the whole script, and compiles;
     2  run as a classic script (vm: its top-level declarations in the global scope, where a script element puts
        them), it runs to its end and wires the START button;
     3  pressed through the button's own handler, START hides the opening screen and starts the clock, and a minute
        of the audio clock plays the record -- its kicks among it -- with no step thrown and no failure swallowed;
     4  with a browser's Worker (here a real thread: messages cloned, buffers transferred), the kick renders off the
        main thread: its worker starts, every job comes back, and no kick is rendered inside the scheduler.
   Section 1 fails on v1.466 (its script ends at line 10688, in a comment), and the harness refuses to load it. */
require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js (tests/lib/harness.js)
const vm=require('vm'), WT=require('worker_threads'), path=require('path');
const {pageScript}=require(path.join(__dirname,'..','tools','lib','page-script.js'));
const P=(l,v)=>console.log('  '+String(l).padEnd(62)+v);
let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
const done=()=>{ console.log(''); console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed'); process.exit(bad?1:0); };

console.log('1  the script, where the browser ends it');
let PG=null, perr='';
try{ PG=pageScript(HTML,'a-start-button'); }catch(e){ perr=e.message; }
must('1  the page holds one script, to its last line', !!PG, PG?'lines '+(PG.a+1)+' to '+(PG.b+1):perr.split('\n')[0]);
let cerr=''; try{ new vm.Script(js,{filename:'index.html'}); }catch(e){ cerr=e.message; }
must('1  ... and it compiles', !cerr, cerr||(js.length/1e6).toFixed(2)+' MB of script');
if(!PG||cerr) done();

/* A browser's Worker, on a real thread: the page builds its workers from blob: sources (the clock's, the kick's), so
   Blob and createObjectURL hand the source over, and the thread runs it with postMessage / onmessage as a worker has
   them. Messages between the two are structured clones, the kick's samples transferred, as in a browser. */
const BLOBS=new Map(), made=[]; let nb=0, werr='';
globalThis.Blob=class{ constructor(parts){ this.src=(parts||[]).join(''); } };
URL.createObjectURL=b=>{ const u='blob:a-start-button/'+(++nb); BLOBS.set(u,b&&b.src||''); return u; }; URL.revokeObjectURL=()=>{};
globalThis.Worker=class{
  constructor(u){ const src=BLOBS.get(u)||''; made.push(/OpenKick/.test(src)?'kick':'clock');
    this.t=new WT.Worker("const {parentPort}=require('worker_threads'); globalThis.postMessage=(m,t)=>parentPort.postMessage(m,t);"+
      " parentPort.on('message',d=>{ if(typeof onmessage==='function') onmessage({data:d}); });\n"+src,{eval:true});
    this.t.on('message',d=>{ if(this.onmessage) this.onmessage({data:d}); });
    this.t.on('error',e=>{ werr=werr||String(e&&e.message||e); if(this.onerror) this.onerror(e); });
    this.t.unref(); }
  postMessage(m,t){ this.t.postMessage(m,t); } terminate(){ this.t.terminate(); } };

console.log('');
console.log('2  run as the page runs it');
let rerr=''; try{ vm.runInThisContext(js,{filename:'index.html'}); }catch(e){ rerr=String(e&&e.stack||e); }
must('2  the script runs to its end as a classic script', !rerr, rerr.split('\n')[0]);
const btn=rerr?null:EL('#startBtn');
must('2  ... and wires the START button', !!btn&&typeof btn.onclick==='function', btn?typeof btn.onclick:'no button');
if(!btn||typeof btn.onclick!=='function') done();

(async()=>{
  console.log('');
  console.log('3  START');
  const LOG=[]; const dj=djLog; djLog=function(m){ LOG.push(String(m).replace(/<[^>]*>/g,'')); return dj.apply(this,arguments); };
  const R={inTick:0, inside:0, outside:0}, real=OpenKick.render;
  OpenKick.render=function(){ if(R.inTick) R.inside++; else R.outside++; return real.apply(this,arguments); };
  let serr=''; try{ btn.onclick(); }catch(e){ serr=String(e&&e.stack||e); }
  must('3  pressing it throws nothing', !serr, serr.split('\n')[0]);
  must('3  it hides the opening screen', $('#overlay').style.display==='none', 'overlay '+$('#overlay').style.display);
  must('3  ... and starts the clock', transport.running===true);
  const sleep=ms=>new Promise(r=>setTimeout(r,ms)), hits0=KICK_BANK.hits; let thrown=0, steps0=decks[0]&&decks[0].step||0;
  for(let i=0;i<2400;i++){ AC.currentTime+=.025; R.inTick++; try{ tick(); }catch(e){ thrown++; } R.inTick--;
    if(i%40===39) fireEnded(); if(i%8===0) await sleep(1); }   // the event loop between ticks: the worker's answers arrive
  for(let k=0;k<50&&KICK_WORK.jobs.size;k++) await sleep(20);
  const d=decks[0], bars=Math.floor(((d&&d.step||0)-steps0)/16);
  must('3  a minute of the clock plays the record', !!(d&&d.track)&&bars>=20, (d&&d.track?bars+' bars of '+(d.track.genre||'a record'):'deck A is empty'));
  must('3  ... its kick among it', KICK_BANK.hits-hits0>20, (KICK_BANK.hits-hits0)+' kick hits');
  must('3  no step threw', thrown===0&&!LOG.some(l=>/caught a bad step/.test(l)), thrown+' thrown');
  const SW=Object.keys(globalThis.__SWALLOWED||{});
  must('3  no failure was swallowed', SW.length===0, SW.length?SW.map(k=>k+' ('+globalThis.__SWALLOWED[k].msg+')').join('; '):'none');

  console.log('');
  console.log('4  the kick renders off the main thread');
  let held=0; for(const E of KICK_BANK.patches.values()) held+=E.v.size;
  must('4  its worker starts', made.indexOf('kick')>=0&&KICK_WORK.ok===true, 'workers: '+made.join(', ')+(werr?'; error: '+werr:''));
  must('4  every job comes back', KICK_WORK.jobs.size===0&&KICK_WORK.pending.size===0, KICK_WORK.id+' posted, '+KICK_WORK.jobs.size+' still out');
  must('4  no kick is rendered inside the scheduler', R.inside===0&&R.outside>=1,
       R.inside+' in a tick; '+R.outside+' at the load (the base hit a deck needs at once); '+held+' hits held');
  done();
})().catch(e=>{ console.log('  FAILED '+(e&&e.stack||e)); process.exit(1); });
