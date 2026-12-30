require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.469 -- TWO RECORDS AT ONCE, SHOWN. By request: "when the system mixes between two songs, show the arrangement of
   both songs. Including something for the grid? Maybe fade one pattern out, the other in, and the arrangement shows
   temporary two lanes?" -- and, of the design, "yes".
     1  the views read what the mixer wrote: each deck's fader, cut, bands and filters keep a log of what is scheduled
        on them, and uiAt() evaluates it as Web Audio does (a set, a ramp, a target, a cancel, a write to .value);
     2  a plain blend, run through the scheduler: the view knows which record goes out and which comes in, from which
        bar and for how long; the kick and bass rows change hands where kick discipline trades the lows, the hats
        follow the crossfade; the grid carries both patterns (the outgoing's hits filled, the incoming's outlined from
        the first bar) and the arrangement two strips in the height the panel had; after the handover, one record;
     3  a bass swap, a wizard cut and a double drop read as they sound: lows held until the swap, nothing of the
        incoming before the cut and nothing of the outgoing after it, the outgoing riding out above the lows;
     4  with one record playing, or on the bench, there is no blend view.
   Every section fails on v1.468 (no blendView, no tracker). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  /* the mock page hands back one object per tag name; the grid needs cells of its own, so the grid gets real ones */
  const mkEl=()=>{ const S=new Set(); return {style:{},dataset:{},children:[],className:'',
    classList:{add:c=>S.add(c),remove:c=>S.delete(c),toggle:(c,f)=>{ if(f===undefined?!S.has(c):f) S.add(c); else S.delete(c); },contains:c=>S.has(c)},
    appendChild(x){ this.children.push(x); return x; }, set textContent(v){}, get textContent(){ return ''; }}; };
  const ce=document.createElement; document.createElement=t=>(t==='div'||t==='i')?mkEl():ce.call(document,t);
  const G0=$('#pgrid'); G0.innerHTML=''; buildGrid(); document.createElement=ce;
  const cv=$('#arrCv'); cv.clientWidth=1200;
  const RI=k=>ROWS.findIndex(r=>r[1]===k), cell=(k,s)=>GRID.cells[s][RI(k)], num=x=>+x;
  const f2=x=>(+x).toFixed(2);

  console.log('1  the views read what the mixer wrote');
  { const fp={value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}};
    uiTrack(fp); fp.setValueAtTime(1,0); fp.setTargetAtTime(0,1,.1);
    must('1  a set steps, a target approaches exponentially', Math.abs(uiAt(fp,.5)-1)<1e-9&&Math.abs(uiAt(fp,1.1)-Math.exp(-1))<1e-6&&uiAt(fp,2)<1e-4,
         f2(uiAt(fp,.5))+' -> '+uiAt(fp,1.1).toFixed(3)+' -> '+uiAt(fp,2).toFixed(4));
    fp.setValueAtTime(0,3); fp.linearRampToValueAtTime(1,4);
    const mid=uiAt(fp,3.5); fp.cancelScheduledValues(3.2);
    must('1  a ramp interpolates, a cancel drops what follows', Math.abs(mid-.5)<1e-9&&uiAt(fp,3.5)===0, f2(mid)+', then '+uiAt(fp,3.5));
    AC.currentTime=5; fp.value=.7;
    must('1  a write to .value is a set now, and still reads back', Math.abs(uiAt(fp,5.1)-.7)<1e-9&&Math.abs(fp.value-.7)<1e-9, f2(uiAt(fp,5.1)));
    for(let i=0;i<60;i++) fp.setValueAtTime(i%2,6+i*.1);
    must('1  the log stays short, and right', fp.__ui.ev.length<=2*UI_PARAM_KEEP&&uiAt(fp,6+59*.1+.01)===1&&uiAt(fp,6+58*.1+.01)===0, fp.__ui.ev.length+' events kept of 60');
    const d0=mkDeck(0);
    must('1  every deck tracks its fader, cut, bands and filters', ['g','gCut','gLow','gMid','gHigh','gLowFx','gMidFx','gHighFx'].every(k=>d0.audio[k].gain.__ui)&&d0.audio.f.frequency.__ui&&d0.audio.hpf.frequency.__ui); }

  /* a blend through the scheduler, its move forced where it starts (the start arms the same discipline for every move
     but the cut); samples of the view at the given points of its progress */
  function runBlend(o){
    decks[0]=mkDeck(0); decks[1]=mkDeck(1); state.inTransition=false; state.primary=0; state.queued=null; state.mixWin=null; state.slamPending=null; state.transFx=null;
    gridDualSync(null); UIX.bv=null; ARRX.on=false; ARRX.fold=null;
    const trA=composeTrack(o.a), trB=composeTrack(o.b), A=decks[0];
    AC.currentTime+=10; loadDeck(0,trA); A.xGain=1; A.audio.g.gain.setValueAtTime(.9,AC.currentTime);
    transport.running=true; transport.bpm=trA.bpm; transport.targetBpm=trA.bpm; transport.nextT=AC.currentTime+.05;
    A.step=(trA.totalBars-40)*16; state.queued=trB;
    UIX.bv=null; drawArrangement(A); const singleH=cv.height;
    const R={singleH,at:{},started:false,after:null,trA,trB};
    /* the move, forced where the blend starts -- before the incoming plays a bar (a cut arms no discipline) */
    const mws=mixWinStart; mixWinStart=function(kind,oD,iD){ if(o.fx!==undefined){ state.transFx=o.fx; if(o.fx==='cut') iD.audio.gLow.gain.setValueAtTime(1,NOW()); } return mws.apply(this,arguments); };
    for(let k=0;k<6000;k++){ AC.currentTime+=.025; tick(); if(k%40===39) fireEnded();
      if(state.inTransition) R.started=true;
      const bv=blendView(NOW()); UIX.bv=bv; gridDualSync(bv); drawArrangement(decks[state.primary].playing?decks[state.primary]:decks[1-state.primary]);
      if(bv) for(const q of o.at) if(!R.at[q]&&bv.p>=q){ R.at[q]={bv:{kind:bv.kind,len:bv.len,p:bv.p,outBar0:bv.outBar0,inBar0:bv.inBar0,marks:bv.marks,label:bv.label,
            outI:bv.out.i,inI:bv.inn.i,outName:bv.out.track.name,inName:bv.inn.track.name},kick:[laneShare(bv.Mo,60),laneShare(bv.Mi,60)],hat:[laneShare(bv.Mo,8000),laneShare(bv.Mi,8000)],
          grid:{dual:$('#pgrid').classList.contains('dual'),sa:num(cell('kick',0).style['--sa']),sb:num(cell('kick',0).style['--sb'])},arr:{on:ARRX.on,H:cv.height,rowH:ARRX.c[0]&&ARRX.c[0].rowH,title:$('#arrTitle').textContent},
          alpha:[arrLaneAlpha(bv.Mo,60),arrLaneAlpha(bv.Mi,60)]}; }
      if(R.started&&!bv){ R.after={dual:$('#pgrid').classList.contains('dual'),arrOn:ARRX.on,fold:!!ARRX.fold,primary:state.primary}; break; } }
    mixWinStart=mws; transport.running=false; return R; }
  const SPEC=(i,style,bpm)=>({seed:(i*2654435761+303)>>>0,style,camelot:8,bpm,energy:5,producerIdx:i%5,personaIdx:0});

  console.log('');
  console.log('2  a plain blend, through the scheduler');
  /* the trade is where blendTrades puts it (v1.471): an incoming phrase start near the middle, not p .5 -- so the samples
     are read either side of the mark the view itself shows */
  const AT=[.02,.1,.2,.25,.3,.4,.5,.6,.7,.8,.9];
  const markOf=(R,l)=>{ const s=R.at[.02]; const m=s&&s.bv.marks.find(x=>x.l===l); return m?m.p:.5; };
  const before=(R,p,dp)=>{ let b=null; for(const x of AT) if(R.at[x]&&R.at[x].bv.p<=p-(dp||.05)) b=R.at[x]; return b; };
  const after=(R,p,dp)=>{ for(const x of AT) if(R.at[x]&&R.at[x].bv.p>=p+(dp||.05)) return R.at[x]; return null; };
  { const R=runBlend({a:SPEC(1,'deep minimal',124),b:SPEC(2,'tech house',124),fx:null,at:AT});
    const mid=markOf(R,'lows'), s0=R.at[.02], q=before(R,Math.min(.3,mid)), h=after(R,mid);
    P('2  the blend and its trade', s0?(s0.bv.len+' bars, the lows trade at '+f2(mid)+' (bar '+Math.round(mid*s0.bv.len)+')'):'');
    must('2  the blend is seen: which record goes out and which comes in', !!(s0&&s0.bv.outI===0&&s0.bv.inI===1&&s0.bv.kind==='blend'&&s0.bv.outName===R.trA.name&&s0.bv.inName===R.trB.name), s0?('out A, in B: '+s0.bv.inName):'not seen');
    must('2  ... from which bar of each, for how long', !!(s0&&s0.bv.inBar0===0&&s0.bv.outBar0===R.trA.totalBars-s0.bv.len&&s0.bv.len>=8), s0?('out from bar '+s0.bv.outBar0+' of '+R.trA.totalBars+', in from bar 0, '+s0.bv.len+' bars'):'');
    must('2  a quarter in: the outgoing kick full, the incoming held', !!(q&&q.kick[0]>.85&&q.kick[1]<.02), q?('kick '+f2(q.kick[0])+' / '+f2(q.kick[1])):'');
    must('2  ... while the hats already blend with the fader', !!(q&&q.hat[1]>.25&&q.hat[1]<.5&&q.hat[0]>.85), q?('hat '+f2(q.hat[0])+' / '+f2(q.hat[1])):'');
    must('2  past the trade: the kick has changed hands', !!(h&&h.kick[0]<.02&&h.kick[1]>.7), h?('kick '+f2(h.kick[0])+' / '+f2(h.kick[1])):'');
    must('2  the grid carries both: the kick row follows the trade', !!(q&&h&&q.grid.dual&&h.grid.dual&&q.grid.sa>.85&&q.grid.sb<.02&&h.grid.sa<.02&&h.grid.sb>.7),
         q&&h?('kick row '+f2(q.grid.sa)+'/'+f2(q.grid.sb)+' then '+f2(h.grid.sa)+'/'+f2(h.grid.sb)):'');
    const k0=cell('kick',0), dA=[0,4,8,12].every(s=>num(cell('kick',s).style['--va'])>0);
    must('2  ... outgoing hits filled, incoming outlined from bar one', dA&&num(k0.style['--vb'])>0&&num(k0.style['--ol'])>.5&&k0.children.length===3, 'va '+k0.style['--va']+', vb '+k0.style['--vb']+', outline '+k0.style['--ol']);
    must('2  the arrangement: two strips, rows of 22, at most 1.7x as tall', !!(q&&q.arr.on&&q.arr.H>=R.singleH&&q.arr.H<=R.singleH*1.7+1&&q.arr.rowH>=20&&/\\u2192/.test(q.arr.title)),
         q?('height '+q.arr.H+' from '+R.singleH+', rows '+q.arr.rowH+', '+q.arr.title.slice(0,40)):'');
    must('2  ... each lane at its share: the kick dims above, lights below', !!(h&&h.alpha[0]<.2&&h.alpha[1]>.7), h?('kick lane '+f2(h.alpha[0])+' / '+f2(h.alpha[1])):'');
    must('2  after the handover, one record: one grid, the strips fold', !!(R.after&&!R.after.dual&&!R.after.arrOn&&R.after.fold&&R.after.primary===1),
         R.after?('grid '+(R.after.dual?'dual':'single')+', strips '+(R.after.arrOn?'on':'off')+(R.after.fold?', folding':'')):'not reached'); }

  console.log('');
  console.log('3  the moves read as they sound');
  { const R=runBlend({a:SPEC(3,'tech house',125),b:SPEC(4,'deep minimal',124),fx:'bassSwap',at:AT});
    const mid=markOf(R,'lows'), a=before(R,mid), b=after(R,mid), L9=a&&a.bv.len, onPh=!!(L9&&phraseAt(R.trB,Math.round(mid*L9),L9>=16?8:4).first);
    must('3  a bass swap: the incoming lows held to the swap, then traded', !!(a&&b&&a.kick[1]<.02&&a.kick[0]>.6&&b.kick[0]<.02&&b.kick[1]>.7&&onPh),
         a&&b?('kick '+f2(a.kick[0])+'/'+f2(a.kick[1])+' then '+f2(b.kick[0])+'/'+f2(b.kick[1])):''); }
  { const R=runBlend({a:SPEC(5,'wizard techno',134),b:SPEC(6,'hard techno',134),fx:'cut',at:[.3,.6]});
    const a=R.at[.3], b=R.at[.6];
    must('3  a wizard cut: nothing of B before it, nothing of A after', !!(a&&b&&a.hat[1]<.02&&a.hat[0]>.9&&b.hat[0]<.02&&b.hat[1]>.9),
         a&&b?('hat '+f2(a.hat[0])+'/'+f2(a.hat[1])+' then '+f2(b.hat[0])+'/'+f2(b.hat[1])):''); }
  { decks[0]=mkDeck(0); decks[1]=mkDeck(1); state.inTransition=false; state.mixWin=null; gridDualSync(null);
    let tr=null, nx=null;
    for(let i=0;i<60&&!(tr&&nx);i++){ const t=composeTrack({seed:(i*2654435761+404)>>>0,style:'drum & bass',camelot:1+(i%12),bpm:172,energy:7}); if(!tr) tr=t; else if(!nx) nx=t; }
    loadDeck(0,tr); state.primary=0; transport.bpm=tr.bpm; const d=decks[0]; d.audio.g.gain.setValueAtTime(.9,AC.currentTime);
    let pk=0, acc=0; for(const sc of nx.sections){ if(/^peak/.test(sc.n)){ pk=acc; break; } acc+=sc.b; }
    nx.ddrop=true; nx.ddropBar=pk; state.queued=nx; state.slamPending=null; d.step=(tr.totalBars-8)*16;
    barCommission(d,tr.totalBars-8,AC.currentTime+.1,tr,8); AC.currentTime+=.6;
    const bv=blendView(NOW());
    must('3  a double drop: the outgoing rides out above the lows', !!(bv&&bv.kind==='ddrop'&&laneShare(bv.Mo,60)<.02&&laneShare(bv.Mo,8000)>.9&&laneShare(bv.Mi,60)>.9&&/double drop/.test(bv.label)),
         bv?('out kick '+f2(laneShare(bv.Mo,60))+', out hat '+f2(laneShare(bv.Mo,8000))+', in kick '+f2(laneShare(bv.Mi,60))+' -- '+bv.label.slice(0,40)):'not seen');
    state.queued=null; state.primary=0; }

  console.log('');
  console.log('4  one record, or the bench: no blend view');
  { decks[0]=mkDeck(0); decks[1]=mkDeck(1); state.mixWin=null; const t=composeTrack(SPEC(7,'acid',128)); loadDeck(0,t); decks[1].playing=false;
    must('4  one record playing', blendView(NOW())===null);
    loadDeck(1,composeTrack(SPEC(8,'acid',128))); const on=blendView(NOW())!==null; BENCH.on=true; const bench=blendView(NOW()); BENCH.on=false;
    must('4  two playing, but on the bench', on&&bench===null); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
