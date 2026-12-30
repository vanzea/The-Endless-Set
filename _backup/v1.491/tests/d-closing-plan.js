require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* THE CLOSER: reduced means reduced (v1.283) -- never above where the set already was, inside the listener's tempo
   window, out of the outgoing record's EXIT key (the key it PLAYS since v1.471: the label walk put a closer up to three
   steps off it) -- and the CLOSE button and the automatic close compose the same one.
   ASSERTED SINCE v1.455: this suite used to print its table and exit 0 whatever it showed, and its "both callers
   agree" line called closingPlan twice and compared it with itself. It now presses the button and runs the
   automatic close, and compares the two records they queue. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(52)+v);
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  const T=(bpm,cam,camOut,win)=>{ state.tempoWin=win||null; return closingPlan({bpm,camelot:cam,camelotOut:camOut}); };
  console.log("D  the review's exact case: outgoing 100 BPM, window 90-110, exit key changed");
  const p=T(100,5,12,[90,110]);
  must('style / bpm / key', p.bpm<=100&&p.bpm>=90&&p.bpm<=110&&p.camPlay===12, p.style+'  '+p.bpm+' BPM  '+p.camelot+'A, plays '+p.camPlay+'A   (was: ambient techno, 116 BPM, 5A -- window ignored, key ignored, tempo LIFTED)');
  console.log('');
  console.log('  the four rules, across a spread of sets:');
  console.log('  '+'outgoing'.padEnd(11)+'window'.padEnd(11)+'->  style'.padEnd(22)+'bpm'.padEnd(7)+'key   lift?  in window?');
  const cases=[[124,null],[124,[120,130]],[100,[90,110]],[128,[126,132]],[92,[86,100]],[174,[160,180]],[100,null],[88,[84,92]]];
  let lifts=0, outside=0, wrongKey=0;
  cases.forEach(([b,w])=>{
    const pl=T(b,5,12,w);
    const lift=pl.bpm>b, out=w?(pl.bpm<w[0]||pl.bpm>w[1]):false;
    /* the exit key as PLAYED (v1.471): the closer's label is that key less its own mode's shift, and the record composed
       from the plan lands there */
    const k9=camPlayed(composeOnKey(Object.assign({},pl),composeTrack));
    if(lift) lifts++; if(out) outside++; if(pl.camPlay!==12||k9!==12) wrongKey++;
    console.log('  '+String(b+' BPM').padEnd(11)+String(w?w.join('-'):'none').padEnd(11)+('->  '+pl.style).padEnd(22)+String(pl.bpm).padEnd(7)+(pl.camelot+'A>'+k9+'A').padEnd(8)+(lift?'LIFT':'no ')+'    '+(out?'OUTSIDE':'yes')+(pl._relaxed?'   [style relaxed]':''));
  });
  console.log('');
  must('no set has its tempo LIFTED by closing', lifts===0, lifts+' of '+cases.length);
  must('no closer outside the tempo window', outside===0, outside+' of '+cases.length);
  must('every closer plays in the outgoing EXIT key', wrongKey===0, wrongKey+' of '+cases.length);

  /* the two callers: the CLOSE button, and the automatic close (commissionCloser), each queueing its record */
  console.log('');
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const cur=composeTrack({seed:11,style:'downtempo',camelot:5,bpm:100,energy:4}); cur.camelotOut=12; cur.bpm=100;
  const T9=[]; global.setTimeout=(f)=>{ T9.push(f); return 0; };
  const fresh=()=>{ state.tempoWin=[90,110]; state.closing=false; state.nightOver=false; state.queued=null; state.afterBridge=null; state.primary=0; decks[0].track=cur; decks[0].playing=true; };
  fresh(); const plan=closingPlan(cur);
  fresh(); commissionCloser(cur); while(T9.length) T9.shift()();
  const viaHelper=state.queued;
  fresh(); const btn=document.querySelector('#closeBtn'); try{ btn.onclick({}); }catch(e){ console.log('  the button threw: '+e.message); }
  while(T9.length) T9.shift()();   /* the button composes its closer a moment after the click (v1.490, N11) */
  const viaButton=state.queued;
  const said=t=>t?(t.genre+' '+t.bpm+' BPM '+t.camelot+'A, plays '+camPlayed(t)+'A'):'nothing queued';
  must('the automatic close queues the planned closer', !!viaHelper&&viaHelper.closer===true&&viaHelper.genre===plan.style&&viaHelper.bpm===plan.bpm&&camPlayed(viaHelper)===plan.camPlay, said(viaHelper)+' (plan: '+plan.style+' '+plan.bpm+' BPM, plays '+plan.camPlay+'A)');
  must('the CLOSE button queues the same one', !!viaButton&&viaButton.closer===true&&!!viaHelper&&viaButton.genre===viaHelper.genre&&viaButton.bpm===viaHelper.bpm&&camPlayed(viaButton)===camPlayed(viaHelper), said(viaButton));
  state.tempoWin=null;
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
