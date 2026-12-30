require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

/* v1.454 -- THE SPACE MOVE IS A DISTANCE MOVE. From a listening report on the record of bm-chord-motion-heard
   (seed 1876013465, deep minimal, rhodes stabs): "the chord space still cannot be heard". On a whole-song render
   (tools/render-song.js) v1.452's move did reach the echo -- its return 10 dB up, 2 dB over the stabs -- but a soft
   rhodes is nearly all fundamental, so its echo reads as sustain, and the chords' own hall sat 22 dB under them with
   the move and 24 without. Distance is heard as the balance of the direct sound to the room, so the stab now steps
   back as the move widens while its sends do not, and its hall send grows with the move to the power 2.5. Measured
   on the same render at the move's height: the echo 5 dB over the stab, the hall 7 dB under it (18 before). This
   suite plays the record through the REAL scheduler and checks each hit, then the graph that carries it. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  let fails=0; const must=(l,ok,d)=>{ console.log((ok?"  ok   ":"  FAIL ")+l+(d!=null?"   ("+d+")":"")); if(!ok) fails++; };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const rec=JSON.parse(Buffer.from("eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxODc2MDEzNDY1LCJzdHlsZSI6ImRlZXAgbWluaW1hbCIsImJwbSI6MTI0LCJjYW1lbG90Ijo4LCJlbmVyZ3kiOjQsInByb2R1Y2VySWR4IjowLCJwZXJzb25hSWR4IjowLCJzcGVlY2hCb29zdCI6dHJ1ZX0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fSwic291cmNlcyI6eyJ2b3giOnsibmFtZSI6IkFOXzEyNWJwbV9TcG9rZW4gd29yZCAxMyAtIEMud2F2Iiwia2luZCI6InNwb2tlbiIsInJhdGUiOjEsIm1hdGNoZWQiOnRydWV9LCJicmVhayI6bnVsbCwia2l0Ijp7Im5hbWUiOiJGTEYiLCJwaWNrcyI6eyJraWNrIjoiS2lja3MvRkxGX2tpY2swNC53YXYiLCJoYXQiOiJIYXRzL0ZMRl9oYXRzMDIud2F2IiwiY2xhcCI6IlNuYXJlcy9GTEZfY2xhcDAyLndhdiIsInNuYXJlIjoiU25hcmVzL0ZMRl9zbmFyZTA0LndhdiIsInBlcmMiOiJQZXJjcy9GTEZfcGVyYzAxLndhdiJ9fSwiYW1iaWVuY2UiOiJSZWMgMDEud2F2Iiwic3BlZWNoIjpudWxsfSwiY29ycHVzIjoiNzhqcyJ9","base64").toString());
  const tr=composeTrack({musicRecipe:rec});
  /* v1.472: the space move is placed by hand, as bm-chord-motion-heard places it -- the planner draws group moves now,
     and what is checked here is what a space move does to the stab: x2.2 over the peak's first phrase, home again over
     the breakdown's last, at the plan's own size (the MOTION knob at 100%) */
  state.motionAmt=1;
  { const S9=tr.sections; let a9=0; const s9=S9.map(x=>{ const v=a9; a9+=x.b; return v; }), pk9=S9.findIndex(x=>x.n==="peak"), ph=b=>Math.min(1,8/Math.max(1,b));
    tr.music.motion={version:5,intensity:'forward',sections:S9.map((x,i)=>({index:i,start:s9[i],bars:x.b,purpose:x.purpose,budget:1,max:3,motions:[],stateIn:{},stateOut:{}}))};
    tr.music.motion.sections[pk9].motions=[{kind:'chordSpace',from:1,to:2.2,start:0,end:ph(S9[pk9].b),curve:'ease',rank:0}];
    tr.music.motion.sections[pk9+1].motions=[{kind:'chordSpace',from:2.2,to:1,start:1-ph(S9[pk9+1].b),end:1,curve:'ease',home:true}]; }
  function play(override){
    const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; const stepDur=60/tr.bpm/4, hits=[];
    const pc=playChord, mmv=musicMotionValue; if(override) musicMotionValue=function(t,b,k){ return k==="chordSpace"?override:mmv.apply(this,arguments); };
    playChord=function(o,t,n,du,v,c,vc,ds,rs,ch){ if(ch!=="pad"&&ds) hits.push({bar:Math.floor(d.step/16),mv:musicMotionValue(tr,Math.floor(d.step/16),"chordSpace"),dry:vc.dry,rev:vc.rev,dly:vc.dly}); return pc.apply(this,arguments); };
    for(let i=0;i<tr.totalBars*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*stepDur,stepDur); }catch(e){ d.step++; } }
    playChord=pc; musicMotionValue=mmv; return hits; }

  console.log("1  the reported record, through the real scheduler");
  const H=play(null), rest=H.filter(h=>h.mv===1), top=H.reduce((a,h)=>h.mv>a.mv?h:a,{mv:0}), wide=H.filter(h=>h.mv>=top.mv-.001);
  const r0=rest[0]||{}, rv0=r0.rev!=null?r0.rev:.7, dl0=r0.dly!=null?r0.dly:.45;
  must("the peak widens the chords' space", top.mv>1.8&&wide.length>=8, "x"+top.mv.toFixed(2)+" on "+wide.length+" stabs");
  must("where nothing moves, the stab is untouched", rest.length>40&&rest.every(h=>h.dry==null||h.dry===1));
  must("at the move's height the stab steps back", wide.every(h=>Math.abs(h.dry-1/Math.sqrt(h.mv))<.01), "dry x"+top.dry.toFixed(3)+" = "+(20*Math.log10(top.dry)).toFixed(1)+" dB");
  must("its echo send follows the move, to x2.6", wide.every(h=>Math.abs(h.dly/dl0-Math.min(2.6,h.mv))<.01), "x"+(top.dly/dl0).toFixed(2));   // v1.460: the echo stops at x2.6
  must("and its hall send grows with the move to the power 2.5", wide.every(h=>Math.abs(h.rev/rv0-Math.min(10,Math.pow(h.mv,2.5)))<.02), "x"+(top.rev/rv0).toFixed(2)+" = +"+(20*Math.log10(top.rev/rv0)).toFixed(1)+" dB (v1.452: x"+top.mv.toFixed(2)+"; capped at x10 since v1.460, x6 before)");
  const D=play(.5), dh=D.filter(h=>h.mv===.5);
  must("a drying move dries: the hall and the echo fall, the stab is never raised", dh.length>40&&dh.every(h=>(h.dry==null||h.dry===1)&&Math.abs(h.rev/rv0-Math.pow(.5,2.5))<.01&&Math.abs(h.dly/dl0-.5)<.01), dh.length+" stabs at x0.5");

  console.log("2  the graph: the stab steps back, its sends do not");
  const REC=[]; const cg=AC.createGain.bind(AC); AC.createGain=function(){ const n=cg(); REC.push(n); return n; };
  const out=cg(), ds=cg(), rs=cg(); REC.length=0;
  playChord(out,10,[57,60,64,67],.45,.53,2400,Object.assign({},tr.voice.chd,{engine:"rhodes",mode:"stab",dry:.7,dly:.45,rev:.7}),ds,rs,"chd");
  const into=id=>edges.filter(e=>e[1]===id).map(e=>e[0]), byId=id=>REC.find(n=>n.__id===id);
  const dgs=into(out.__id).map(byId).filter(n=>n&&Math.abs(n.gain.value-.7)<1e-9);
  must("the dry output passes through the step-back", dgs.length===1);
  const g=dgs.length?into(dgs[0].__id)[0]:-1, sendsFrom=[...into(ds.__id),...into(rs.__id)].map(id=>into(id)[0]);
  must("and the sends are taken before it", sendsFrom.length===2&&sendsFrom.every(id=>id===g&&id!==dgs[0].__id));
  REC.length=0; const out2=cg();
  playChord(out2,10,[57,60,64,67],.45,.53,2400,Object.assign({},tr.voice.chd,{engine:"rhodes",mode:"stab"}),ds,rs,"chd");
  must("without a move the stab goes straight out, as before", !into(out2.__id).map(byId).some(n=>n&&n.gain.value!==1&&n.gain.value<1&&n.gain.value>.3));
  if(fails){ console.log(fails+" failed"); process.exit(1); }
  console.log("  every check passed"); process.exit(0);
})();`);
