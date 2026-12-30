/* v1.392 -- THE GUARDS REPORT THEIR OWN FAILURE.
   Five empty catch blocks sat around real work, and each hid the CHECK
   rather than the error. The worst was validateTrack's violation report --
   acid without a 303, electro breaks with one, every style-contract
   failure -- where a throw would discard the remaining checks and say
   nothing at all. It never fired in 2,000 records, which is exactly why
   nobody would have known if it had. This suite breaks each one on purpose
   and insists it speaks, once. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)


/* classify every empty catch by what it wraps (plain Node: no template-literal escaping).
   A LINT, ON PURPOSE (v1.455). When the suites' source searches were replaced by behaviour checks, this one stayed:
   "no empty catch is wrapped around real work" is a statement about how the code is written, and only reading the
   code can answer it. The rest of this suite is behaviour -- it breaks each guard and listens for it. */
const CATCHES=(function(){
  const src=js;
  const teardown=/\.(disconnect|stop|close|postMessage|revokeObjectURL|cancelScheduledValues|cancelAndHoldAtTime|terminate|removeItem|abort|pause|play|blur|focus|scrollIntoView|replaceChildren|remove)\s*\(/;
  const feature=/navigator\.|mediaSession|audioSession|matchMedia/;
  const storage=/localStorage\.|sessionStorage\./;
  const manifest=/fetch\(|throw 0/;
  /* A LOG THAT CANNOT REPORT ITS OWN FAILURE (widened v1.433). The rule's own comment already names this
     case as legitimate -- "a console.warn that cannot report its own failure" -- but the pattern only
     matched a body STARTING with console.warn(. v1.433 added two log sites the old pattern could not see:
     a console call selected by a ternary, (cond?console.info:console.warn)(...), and a djLog(...) call,
     which is this engine's own listener log and writes to the DOM, so it is exactly as able to throw as a
     console call and exactly as unable to report it. Both were flagged as "wraps real work", which they do
     not. Widened deliberately and narrowly: a log call, at the start of the body, and nothing else. */
  const onlyWarn=/^(console\.(warn|log|error)|djLog|clog|\((?:[^()]|\([^()]*\))*\?\s*console\.\w+\s*:\s*console\.\w+\))\s*\(/;
  const emptyCatch=/^\s*catch\s*\([\w$]*\)\s*\{\s*\}/;
  let total=0; const leftover=[];
  for(let i=0;;){
    const t=src.indexOf("try{",i); if(t<0) break; i=t+4;
    let d=0,k=t+3;
    for(;k<src.length;k++){ if(src[k]==="{")d++; else if(src[k]==="}"){ d--; if(!d) break; } }
    if(!emptyCatch.test(src.slice(k+1,k+80))) continue;
    total++;
    const b=src.slice(t+4,k).trim();
    if(teardown.test(b)||feature.test(b)||storage.test(b)||manifest.test(b)||onlyWarn.test(b)||b.length<=90) continue;
    leftover.push(b.replace(/\s+/g," ").slice(0,70));
  }
  const reporting=(src.match(/catch\s*\([\w$]*\)\s*\{\s*swallowed\(/g)||[]).length;
  const hushing=(src.match(/catch\s*\([\w$]*\)\s*\{\s*hush\(/g)||[]).length;
  return {total,reporting,hushing,leftover};
})();
global.CATCHES=CATCHES;

eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  const WARN=[]; console.warn=m=>WARN.push(String(m));
  global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(52)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0);

  console.log('the reporter');
  must('swallowed() exists', typeof swallowed==='function');
  swallowed('a test guard',new Error('the reason'));
  must('it warns with the place and the reason', WARN.some(w=>/a test guard/.test(w)&&/the reason/.test(w)), WARN[0]||'');
  const n1=WARN.length; swallowed('a test guard',new Error('again'));
  must('and only once per session', WARN.length===n1, 'a per-record failure must not flood the log');
  must('it can also tell the listener', (()=>{ swallowed('a loud guard',new Error('x'),true); return LOG.some(l=>/a loud guard/.test(l)); })());

  console.log('');
  console.log('each guard, broken on purpose');
  /* the night review: break something it genuinely uses. It builds a Blob
     and hands it to URL.createObjectURL, so refuse there. An earlier draft
     of this test broke trackCode instead, which nightReview never calls --
     and it PASSED, by matching the review's own success line. A check that
     has not been shown failing proves nothing, which is the whole reason
     this suite exists. */
  SWALLOWED.clear(); WARN.length=0; LOG.length=0;
  state.history=[{code:'x',artist:'a',title:'t',genre:'techno',bpm:124,key:'8A',e:5,at:0},
                 {code:'y',artist:'b',title:'u',genre:'techno',bpm:126,key:'8A',e:6,at:200}];
  transport.startedAt=0; AC.currentTime=600;
  global.URL={createObjectURL:()=>{ throw new Error('deliberate review failure'); },revokeObjectURL(){}};
  global.Blob=function(){ return {}; };
  try{ nightReview(); }catch(e){}
  must('a broken night review says so, to the listener',
       LOG.some(l=>/night review stopped working/.test(l)),
       (LOG.find(l=>/night review/.test(l))||WARN.find(w=>/night review/.test(w))||'SILENT').slice(0,95));
  must('  and it does not claim to have written one',
       !LOG.some(l=>/the night review is written/.test(l)),
       'the success line must not appear when it failed');

  /* validateTrack: the block that reports acid without a 303, electro
     breaks with one, and every style-contract failure. Break the contract
     scorer it calls. */
  SWALLOWED.clear(); WARN.length=0; LOG.length=0;
  const realSCS=styleContractScore;
  styleContractScore=function(){ throw new Error('deliberate contract failure'); };
  try{ composeTrack({seed:7,style:'acid',bpm:130,camelot:8,energy:6,producerIdx:0,personaIdx:0}); }catch(e){}
  styleContractScore=realSCS;
  must('a validator that cannot check says so',
       WARN.some(w=>/validateTrack style checks/.test(w)),
       (WARN.find(w=>/validateTrack/.test(w))||'SILENT').slice(0,95));
  must('  to the console, not to the listener', !LOG.some(l=>/validateTrack/.test(l)),
       'a developer diagnostic does not belong in the DJ log');

  /* the resume snapshot: make localStorage refuse */
  SWALLOWED.clear(); WARN.length=0; LOG.length=0;
  const realSet=localStorage.setItem;
  localStorage.setItem=()=>{ throw new Error('quota exceeded'); };
  transport.running=true; state.nightOver=false; RENDER.on=false;
  decks[0].track=composeTrack({seed:1,style:'hard techno',bpm:126,camelot:8,energy:5,producerIdx:0,personaIdx:0});
  try{ saveNight(); }catch(e){}
  localStorage.setItem=realSet;
  must('a resume snapshot that cannot be written says so',
       LOG.some(l=>/resume snapshot/.test(l))||WARN.some(w=>/resume snapshot/.test(w)),
       (LOG.find(l=>/resume snapshot/.test(l))||WARN.find(w=>/resume snapshot/.test(w))||'SILENT').slice(0,90));
  must('  and the listener is told, not just the console', LOG.some(l=>/resume snapshot/.test(l)));

  console.log('');
  console.log('no empty catch may wrap real work (v1.392)');
  /* THE RULE, ENFORCED. An empty catch is right where the OPERATION is
     optional -- a disconnect that may already have happened, a manifest
     that may not exist, a storage API a policy has disabled, a console.warn
     that cannot report its own failure. It is wrong where the catch hides
     the CHECK, because then a broken guard looks exactly like a passing
     one: that is how validateTrack's whole violation report sat silent.
     The classification runs in the prologue, in plain Node -- an earlier
     draft ran it inside this template literal, where the regex escapes did
     not survive, and it reported 0 empty catches in a file with 123. It
     passed. */
  P('empty catches in the file', CATCHES.total);
  P('catches that report through swallowed()', CATCHES.reporting);
  P('catches that count an expected failure through hush()', CATCHES.hushing);
  /* SINCE v1.459 THE RULE IS STRICTER: no catch is empty at all. An expected failure says what it expects (hush),
     anything else reports (swallowed); tests/bv-errors-are-seen.js runs a night of every mode and holds it to no
     unexpected failure. */
  must('no catch is empty (v1.459)', CATCHES.total===0, CATCHES.total?CATCHES.leftover.concat(['('+CATCHES.total+' in all)']).slice(0,3).join('  |  '):'');
  must('and the reporters are actually used', CATCHES.reporting>=10, CATCHES.reporting+' sites');

  console.log('');
  console.log('and nothing is left dead');
  must('musicCounterfactual is gone', typeof musicCounterfactual==='undefined');
  must('voxOnset is gone', typeof voxOnset==='undefined');
  must('voxSpan, which replaced it, is not', typeof voxSpan==='function');
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
