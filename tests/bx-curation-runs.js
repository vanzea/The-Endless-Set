require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.460 -- THE CURATION RUNS. Found checking the documentation against the engine: with RISK on (the default since
   v1.213) every commission composes its sketched record and then two more, and keeps the strongest groove contract or,
   on a tie, the one the judge prefers. The runner-up started as null, and an extra candidate that did not beat the
   first was compared with it -- gs9(null) threw, the commission's catch logged "compose error ... will retry", and the
   record shipped with no second candidate and no judgement. Measured on this harness before the fix: 9 commissions in
   12. Nothing retried and nothing was lost but the curation itself, which is why nobody heard it.
   1. Twelve commissions with RISK on: none logs a compose error, every one is curated -- by the groove contract or by
      the judge -- and the judge does run (two candidates without a contract tie at zero).
   2. (control) The comparison is still the groove contract's where the candidates differ in it: a planted pair whose
      extra candidate has the stronger contract is kept by it, out loud. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; const LOG=[]; clog=function(m){ LOG.push(String(m)); };
  global.setTimeout=(f)=>{ try{ f(); }catch(e){ hush('a test timer'); } return 0; };   // the commission's narration steps, run in order at once
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  state.personaIdx=0; state.catalog=[]; state.history=[]; state.reqQueue=[]; state.fgRisk=true;
  state.danceOnly=false;   // the whole graph (v1.473): kept to the floor, the groove contract decided all twelve of these commissions and the judge this suite checks was never reached
  const STY=['tech house','deep minimal','dub techno','acid','minimal 909','uk garage','trance','amapiano','IDM','soul house','drum & bass','afro house'];

  console.log('1  twelve commissions, RISK on');
  let errs=0, judged=0, groove=0, other=0; const errMsg=[];
  for(let k=0;k<12;k++){
    const style=STY[k];
    const cur=composeTrack({seed:1000+k,camelot:5,bpm:124,energy:6,style});
    state.curStyle=style; state.queued=null; state.commissioning=false; state.retrySpec=null; state.inTransition=false;
    RND=mulberry32(77+k); LOG.length=0;
    try{ commissionNext(cur); }catch(e){ errs++; errMsg.push(style+': threw '+(e&&e.message)); continue; }
    const err=LOG.find(l=>/compose error/.test(l)); if(err){ errs++; errMsg.push(style+': '+err.replace(/<[^>]+>/g,'').slice(0,90)); }
    if(LOG.some(l=>/^curation: kept/.test(l))) judged++;
    else if(LOG.some(l=>/curation [(]foreground[)]/.test(l))) groove++;
    else other++;
  }
  must('no commission fails on its own curation', errs===0, errs?errMsg.slice(0,3).join(' | '):'0 of 12 (v1.459: 9 of 12 logged "compose error")');
  must('every one is curated', judged+groove===12, judged+' by the judge, '+groove+' by the groove contract'+(other?', '+other+' not at all':''));
  must('and the judge runs', judged>0, judged+' of 12');

  console.log('');
  console.log('2  (control) the groove contract still decides where it differs');
  { const ct=composeTrack, cs=composeSketched, ck=composeOnKey; let n=0;
    const strong=t=>Object.assign(t,{ilock:{answers:9,locks:9,fills:9,push:true},__strong:true});
    if(typeof CURATION_UPGRADES!=='undefined'&&CURATION_UPGRADES.sketchExtras){
      /* v1.490: every candidate is sketched, on the walk's key -- one composeOnKey each, the first the commission's own */
      composeOnKey=function(){ const t=ck.apply(this,arguments); n++; if(n===2) strong(t); else t.ilock=null; return t; };   /* the first extra has the strongest contract, the others none */
    }else{
      /* the sketched record has no contract, and the first plain extra -- a composeTrack outside composeSketched, which
         composes its own takes with it -- the strongest (v1.490: the plant used to land on the sketch's own base) */
      let inSk=0; composeSketched=function(){ inSk++; try{ const t=cs.apply(this,arguments); t.ilock=null; return t; } finally{ inSk--; } };
      composeTrack=function(){ const t=ct.apply(this,arguments); if(!inSk){ n++; if(n===1) strong(t); } return t; };
    }
    let WIN=null; const dc=dealCommit; dealCommit=function(t){ WIN=t; return dc.apply(this,arguments); };
    const cur=ct({seed:4242,camelot:5,bpm:124,energy:6,style:'tech house'}); n=0;
    state.queued=null; state.commissioning=false; LOG.length=0; RND=mulberry32(5);
    commissionNext(cur);
    composeTrack=ct; composeSketched=cs; composeOnKey=ck; dealCommit=dc;
    must('the stronger contract is kept, and the log says why', !!(WIN&&WIN.__strong)&&LOG.some(l=>/curation [(]foreground[)]: kept the stronger groove contract/.test(l))&&!LOG.some(l=>/compose error/.test(l)),
         LOG.filter(l=>/curation|compose error/.test(l)).map(l=>l.replace(/<[^>]+>/g,'').slice(0,80)).join(' | ')); }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
