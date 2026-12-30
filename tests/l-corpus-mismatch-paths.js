require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* E31 -- A CODE WRITTEN AGAINST A DIFFERENT CORPUS SAYS SO, ON EVERY REPLAY PATH (v1.310).
   DRIVEN THROUGH THE PATHS THEMSELVES SINCE v1.455. This suite used to call warnCorpus() five times with five
   labels, so it proved that warnCorpus warns and nothing about the paths: a path that stopped calling it would have
   passed. It now presses the code button, clicks a favourite and a history row, resumes a night, and loads the page
   with ?edit= in a child process (that path runs at page load), and listens for the warning each time. */
const {execFileSync}=require('child_process'), path=require('path');
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  global.setTimeout=()=>0;
  initAudio(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); transport.running=true; state.catalog=[]; state.reqQueue=[];
  let bad=0; const P=(l,v)=>console.log('  '+String(l).padEnd(46)+v);
  const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  console.log('E31  a code written against a different corpus, on every replay path');
  const t=composeTrack({seed:42,camelot:5,bpm:124,energy:5,style:'tech house'});
  const code=trackCode(t);
  /* a TC8 recipe carries its corpus stamp inside the recipe: rewrite that field, as another deployment would */
  const foreign=(()=>{ const m=code.match(/^(TC8:)(.*)$/); if(!m) return code.replace(/[.][0-9a-z]+[.]([0-9a-z]*)$/,'.zzzz.$1');
    const o=JSON.parse(Buffer.from(m[2],'base64').toString()); o.corpus='zzzz'; return m[1]+Buffer.from(JSON.stringify(o)).toString('base64'); })();
  const spec=parseTrackCode(foreign);
  must('detected as a mismatch', !!(spec&&spec.wvMismatch), (spec&&spec.wvMismatch)+' vs '+wvStamp());
  must('a code from this corpus is not', !parseTrackCode(code).wvMismatch);
  console.log('');
  const CUED=[]; const cct=cueCodeTrack; cueCodeTrack=function(s){ CUED.push(s); };
  const warned=()=>LOG.some(l=>/different WaivOps corpus/.test(l));
  const path9=(name,run)=>{ LOG.length=0; CUED.length=0; let err=null; try{ run(); }catch(e){ err=e.message; }
    must(name, warned(), warned()?'warns'+(CUED.length?', and cues it':''):('SILENT'+(err?' (threw: '+err+')':''))); };
  path9('the track code button', ()=>{ document.querySelector('#codeIn').value=foreign; document.querySelector('#codeBtn').onclick(); });
  path9('a favourite', ()=>{ FAVS.length=0; FAVS.push({code:foreign,title:'a foreign favourite'});
    document.querySelector('#favList').onclick({target:{dataset:{},closest:()=>({dataset:{fp:'0'},style:{}})},stopPropagation(){}}); });
  path9('a set history replay', ()=>{ state.history=[{code:foreign,title:'x'}]; document.querySelector('#histList').onclick({target:{dataset:{hplay:'0'}}}); });
  path9('the resumed night', ()=>{ state.resume={code:foreign,secs:60,played:3,curStyle:'tech house',history:[]}; start(); });
  cueCodeTrack=cct;
  /* ?edit= is read once, at page load: a child loads the page with it and reports what was said */
  const child=path.join(__dirname,'lib','edit-load.js');
  let out=''; try{ out=execFileSync(process.execPath,[child,foreign],{encoding:'utf8',timeout:120000}); }catch(e){ out=String(e.stdout||'')+' '+String(e.message||''); }
  const said=(out.match(/EDITWARN (.*)/)||[])[1]||'';
  must('the ?edit= page load', /\\?edit= render/.test(said)&&/different WaivOps corpus/.test(said), said?'warns':'SILENT ('+out.trim().slice(0,120)+')');
  console.log('');
  LOG.length=0; warnCorpus(parseTrackCode(code),'track code');
  must('a MATCHING corpus stays quiet', LOG.length===0, LOG.length?LOG[0].slice(0,80):'');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
