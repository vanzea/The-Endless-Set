/* v1.311 -- the last of the v1.305 re-review's UI, recorder and render
   findings: D25 the opus recorder and the cancelled picker, D26 the clock
   worker's liveness, D27 the LUFS cadence, D28 the live desk on a render
   page, D29 the bounded library retries, D30 the batch child's pageview. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
const HTML=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');

eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  initAudio(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); transport.running=true;
  const P=(l,v)=>console.log('  '+String(l).padEnd(48)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };

  console.log('D25  the opus recorder constructs before it connects');
  const before=edges.filter(e=>e[0]===imcOut.__id).length;
  global.MediaRecorder=function(){ throw new Error('unsupported mimeType'); };
  MediaRecorder.isTypeSupported=()=>true;
  let threw=false;
  try{ startOpus({textContent:'',style:{}}); }catch(e){ threw=true; }
  must('the constructor throw reaches the caller', threw);
  must('and imcOut gained no orphan destination', edges.filter(e=>e[0]===imcOut.__id).length===before,
       before+' -> '+edges.filter(e=>e[0]===imcOut.__id).length+' edge(s)');

  console.log('');
  console.log('D25  a cancelled folder picker puts the label back');
  global.showDirectoryPicker=()=>Promise.reject(new Error('AbortError'));
  const btn={textContent:'REC \\u25cf',style:{color:''}};
  rec=null; $('#recMode').value='seg';
  return toggleRec(btn).then(()=>{
    must('the button no longer reads REC ...', btn.textContent!=='REC \\u2026', JSON.stringify(btn.textContent));
    must('and nothing is recording', !rec);

    console.log('');
    console.log('D26  the liveness check, and the one that comes later');
    clockFallback=null; clockWorker={terminate(){}}; state.lastTick=0;
    LOG.length=0; clockRescue('never ticked');
    must('clockRescue installs the main-thread fallback', !!clockFallback && !clockWorker);
    must('and says so in the log', LOG.some(l=>/fell back to a main-thread timer/.test(l)));
    clearInterval(clockFallback); clockFallback=null;
    /* the clock's two watches, started for real against a stand-in worker, their timers caught and run by hand
       (v1.455; these were read out of the source) */
    { const T=[], I=[]; const st0=global.setTimeout, si0=global.setInterval, W0=global.Worker;
      global.setTimeout=(f,ms)=>{ T.push([ms,f]); return T.length; }; global.setInterval=(f,ms)=>{ I.push([ms,f]); return 100+I.length; };
      global.Worker=class{ constructor(){ this.onmessage=null; } postMessage(){} terminate(){} };
      const why=[]; const cr=clockRescue; clockRescue=function(r){ why.push(r); };
      clockFallback=null; transport.running=true; startClock();
      const once=(T.find(x=>x[0]===900)||[])[1], watch=(I.find(x=>x[0]===2000)||[])[1];
      state.lastTick=NOW()-2; if(once) once(); const ticked=why.length;          // it has ticked, if a while ago: no rescue at 900 ms
      state.lastTick=0; if(once) once(); const never=why.length-ticked;          // it never has: rescue
      why.length=0; AC.currentTime=100; state.lastTick=99; if(watch) watch(); const fresh=why.length;
      state.lastTick=90; if(watch) watch(); const stale=why.slice(fresh);
      clockRescue=cr; global.setTimeout=st0; global.setInterval=si0; global.Worker=W0; stopClock(); clockFallback=null;
      must('the one-shot fires only when it NEVER ticked', !!once&&ticked===0&&never===1, 'no staleness test at 900 ms');
      must('and a recurring watch exists', !!watch&&fresh===0&&stale.length===1&&/stopped/.test(stale[0]||''), 'every 2 s; it rescues a worker silent for more than 4 s, and only that'); }

    console.log('');
    console.log('D27  the LUFS meter runs on the audio clock, not the frame counter');
    const rate=hz=>{ AC.currentTime=0; LUFS.lastAt=0; LUFS.blk.length=0; LUFS.st.length=0;
      let n=0; const was=LUFS.hist.length;
      for(let i=0;i<hz;i++){ AC.currentTime=(i+1)/hz; meterLUFS(); }
      n=LUFS.hist.length-was; return n; };
    const at60=rate(60), at120=rate(120), at30=rate(30);
    P('samples in one second at  60 Hz', at60);
    P('samples in one second at 120 Hz', at120+'   (the frame rule gave 20)');
    P('samples in one second at  30 Hz', at30+'   (the frame rule gave 5)');
    must('the rate does not follow the display', Math.abs(at120-at60)<=1 && Math.abs(at30-at60)<=1);
    { let n=0; const ml=meterLUFS; meterLUFS=function(){ n++; return ml.apply(this,arguments); }; const h0=document.hidden;
      document.hidden=true; transport.running=true; transport.nextT=AC.currentTime+.05; try{ tick(); }catch(e){} document.hidden=h0; meterLUFS=ml;
      must('a hidden tab still gets sampled from tick()', n>=1, n+' sample(s) from one tick on a hidden tab, where the paint loop does not run'); }

    console.log('');
    console.log('D28  a render page has no live desk');
    /* a render page, loaded for real in a child process with ?render=1 (v1.455; these were read out of the source) */
    { let R={}; try{ R=JSON.parse(require('child_process').execFileSync(process.execPath,['-e',[
        "require("+JSON.stringify(require('path').join(__dirname,'lib','harness.js'))+").setup();",
        "process.on('unhandledRejection',()=>{}); global.setTimeout=()=>0; global.setInterval=()=>0;",
        "const LIS=[]; document.addEventListener=(t,f,c)=>LIS.push([t,c,f]);",
        "global.location={search:'?render=1',pathname:'/x/index.html',href:'file:///x/index.html?render=1',origin:'null'};",
        "try{ (function(){ eval(js); })(); }catch(e){}",
        "const cap=LIS.filter(x=>x[1]===true); let stopped=0, prevented=0; const ev={target:{closest:()=>null},cancelable:true,stopImmediatePropagation(){ stopped++; },preventDefault(){ prevented++; }};",
        "const ck=cap.find(x=>x[0]==='click'); if(ck) ck[2](ev);",
        "console.log(JSON.stringify({cls:document.body.classList.contains('rendering'),cap:cap.map(x=>x[0]),stopped,prevented}));",
        "setImmediate(()=>process.exit(0));"].join('\\n')],{encoding:'utf8',timeout:120000}).trim().split('\\n').pop()); }catch(e){ R={err:String(e.message||e).slice(0,120)}; }
      must('the desk takes a body class', R.cls===true, R.err||'body.rendering on a ?render= page');
      must('CSS makes the controls inert', /body[.]rendering button/.test(HTML));
      must('and the events are swallowed in capture', !!R.cap&&['click','pointerdown','input','change'].every(n=>R.cap.indexOf(n)>=0)&&R.stopped===1&&R.prevented===1,
           R.cap?'captured: '+[...new Set(R.cap)].join(', ')+'; a click is stopped and its default refused':R.err); }

    console.log('');
    console.log('D29  the sample layers wait on the load, not on a clock');
    must('the bounded retry counter is gone', typeof libRetry==='undefined'&&typeof LIB_TRIES==='undefined');
    const L={loaded:false}; let fired=0;
    libWhen(L,()=>fired++); libWhen(L,()=>fired++);
    P('callbacks run before the load settles', fired);
    must('nothing fires early', fired===0);
    libDone(L);
    must('both fire when the library lands', fired===2, fired);
    let late=0; libWhen(L,()=>late++);
    must('a layer that arrives afterwards runs at once', late===1);
    libDone(L);
    must('and the queue is not replayed', late===1);
    { const asked=new Set(); const lw=libWhen; libWhen=function(L,f){ asked.add(L===AMBIENT?'ambient':L===BREAKS?'breaks':L===KITS?'kits':L===SPEECH?'speech':'?'); };
      const d9=decks[0]||mkDeck(0); const t9=composeTrack({camelot:5,bpm:124,energy:5,style:'tech house'});
      for(const f of [startAmbient,startBreak,startKit,startSpeech]){ try{ f(d9,Object.assign({},t9,{useBreaks:true,speech:true,ambience:true})); }catch(e){} }
      libWhen=lw;
      must('all four layers use it', ['ambient','breaks','kits','speech'].every(k=>asked.has(k)), 'each layer, started before its library has landed, waits on it: '+[...asked].join(', ')); }

    console.log('');
    console.log('D30  a batch child is not a pageview');
    const tag=(HTML.match(/<script data-gtag="1">([\\s\\S]*?)<\\/script>/)||[])[1]||'';
    const run=search=>{ let added=0;
      const doc={createElement:()=>({}),head:{appendChild(){added++;}}};
      const sandbox={window:{},location:{search},document:doc};
      new Function('window','location','document','dataLayer',tag)(sandbox.window,sandbox.location,doc,[]);
      return added; };
    P('a real visit loads the tag', run('')===1);
    P('a batch child does not', run('?edit=x&post=1')===0);
    must('the gate is on ?post=1 alone', run('')===1 && run('?edit=x&post=1')===0 && run('?render=30')===1);

    console.log('');
    console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
    process.exit(bad?1:0);
  });
})();`);
