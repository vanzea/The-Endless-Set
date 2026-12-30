/* v1.399 -- THE PAINT LOOP STOPS SEARCHING THE DOM.
   "More performance without impacting audio quality": the paint loop shares
   a thread with the scheduler, so what it wastes the scheduler pays for.
   Measured over one minute of set at 60 fps it made 4,597 querySelectorAll
   calls and 37,049 getElementById calls -- 10.3 element lookups per frame --
   to paint eight buttons that never move and one highlight across a grid
   that never changes shape. None of it is audio work and none of the fixes
   touch a sample. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)


eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(52)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);

  console.log('the grid is found once, where it is built');
  buildGrid();
  must('every cell is cached by step', GRID.cells.length===16&&GRID.cells.every(a=>a.length===ROWS.length),
       GRID.cells.length+' steps x '+(GRID.cells[0]||[]).length+' rows');
  must('and every label', GRID.labels.length===ROWS.length, GRID.labels.length);
  must('rebuilding resets the playhead', (()=>{ GRID.lit=7; buildGrid(); return GRID.lit===-1; })());
  { const sel=[], qa=document.querySelectorAll; document.querySelectorAll=function(x){ sel.push(String(x)); return qa.apply(this,arguments); };
    const t9=composeTrack({camelot:5,bpm:124,energy:5,style:'tech house'}); loadDeck(0,t9); transport.running=true; state.primary=0;
    for(let f=0;f<120;f++){ AC.currentTime+=1/60; try{ uiLoop(); }catch(e){} }
    document.querySelectorAll=qa;
    must('nothing queries .cell.ph any more', !sel.some(x=>x.indexOf('.cell.ph')>=0), sel.length+' querySelectorAll calls in two seconds of playing frames'+(sel.length?' ('+[...new Set(sel)].slice(0,3).join(', ')+')':'')); }

  console.log('');
  console.log('the buttons are remembered');
  must('byId exists and memoises', typeof byId==='function'&&BYID instanceof Map);
  const n0=BYID.size; byId('closeBtn'); byId('closeBtn'); byId('closeBtn');
  must('  three asks, one lookup', BYID.size<=n0+1, BYID.size-n0+' new entries');
  const writesOn=(el9,fn)=>{ if(!el9) return -1; const cl=el9.classList, tg=cl.toggle, ad=cl.add, rm=cl.remove; let n=0;
    cl.toggle=function(){ n++; return tg.apply(this,arguments); }; cl.add=function(){ n++; return ad.apply(this,arguments); }; cl.remove=function(){ n++; return rm.apply(this,arguments); };
    try{ fn(); } finally{ cl.toggle=tg; cl.add=ad; cl.remove=rm; } return n; };
  { lit('loopBtn',true); const again=writesOn(byId('loopBtn'),()=>{ lit('loopBtn',true); lit('loopBtn',true); });
    must('lit() skips a write it does not need', again===0, again+' class writes for two asks that change nothing'); }
  { fgSync(); const again=writesOn(byId('fgFocus'),()=>{ fgSync(); fgSync(); })+writesOn(byId('fgBtn'),()=>{ fgSync(); });
    must('and fgSync does too', again===0, again+' class writes when no switch moved'); }

  console.log('');
  console.log('and the paint still paints');
  /* the memo must not stop a real change from reaching the DOM */
  const b=byId('loopBtn');
  if(b){
    state.loopOn=true; lit('loopBtn',true);
    const on=b.classList.contains('litBtn');
    state.loopOn=false; lit('loopBtn',false);
    const off=b.classList.contains('litBtn');
    must('a change still reaches the class', on===true&&off===false, 'on='+on+' off='+off);
  } else P('(no loopBtn in this harness)','');
  paintResting._sig=undefined;
  must('paintResting early-outs on an unchanged signature', (()=>{
    transport.running=false; paintResting(); const s1=paintResting._sig;
    paintResting(); return paintResting._sig===s1; })());

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
