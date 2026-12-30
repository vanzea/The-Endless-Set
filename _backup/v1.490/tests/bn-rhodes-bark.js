require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

/* v1.453 -- THE RHODES BARK, CALIBRATED. From a listening report on the record of bm-chord-motion-heard (seed
   1876013465, deep minimal, rhodes stabs): "this song also distorts". It did, from bar 101 to the end -- measured on a
   whole-song offline render of the real engine, the bark's products came to -16 dB against the entire mix. The v1.444
   bark fed the raw sum of the chord (about one unit a note) into a curve whose knee sits near one unit, and it was
   keyed on the brightness, which a tone move multiplies -- so the move in peak II made every stab bark, and bark as a
   fuzz. This suite plays the record through the REAL scheduler and then checks the bark's own graph: that a tone move
   no longer triggers it, that a hard hit still does, that it is level-neutral, and how much it distorts a chord. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  let fails=0; const must=(l,ok,d)=>{ console.log((ok?"  ok   ":"  FAIL ")+l+(d!=null?"   ("+d+")":"")); if(!ok) fails++; };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const rec=JSON.parse(Buffer.from("eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxODc2MDEzNDY1LCJzdHlsZSI6ImRlZXAgbWluaW1hbCIsImJwbSI6MTI0LCJjYW1lbG90Ijo4LCJlbmVyZ3kiOjQsInByb2R1Y2VySWR4IjowLCJwZXJzb25hSWR4IjowLCJzcGVlY2hCb29zdCI6dHJ1ZX0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fSwic291cmNlcyI6eyJ2b3giOnsibmFtZSI6IkFOXzEyNWJwbV9TcG9rZW4gd29yZCAxMyAtIEMud2F2Iiwia2luZCI6InNwb2tlbiIsInJhdGUiOjEsIm1hdGNoZWQiOnRydWV9LCJicmVhayI6bnVsbCwia2l0Ijp7Im5hbWUiOiJGTEYiLCJwaWNrcyI6eyJraWNrIjoiS2lja3MvRkxGX2tpY2swNC53YXYiLCJoYXQiOiJIYXRzL0ZMRl9oYXRzMDIud2F2IiwiY2xhcCI6IlNuYXJlcy9GTEZfY2xhcDAyLndhdiIsInNuYXJlIjoiU25hcmVzL0ZMRl9zbmFyZTA0LndhdiIsInBlcmMiOiJQZXJjcy9GTEZfcGVyYzAxLndhdiJ9fSwiYW1iaWVuY2UiOiJSZWMgMDEud2F2Iiwic3BlZWNoIjpudWxsfSwiY29ycHVzIjoiNzhqcyJ9","base64").toString());
  const tr=composeTrack({musicRecipe:rec});

  console.log("1  the reported record, through the real scheduler");
  const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; const stepDur=60/tr.bpm/4;
  const cws=AC.createWaveShaper.bind(AC); let inRh=false, barks=0, rhHits=0, toneHits=0, toneMax=1;
  AC.createWaveShaper=function(){ if(inRh) barks++; return cws(); };
  const pc=playChord; playChord=function(o,t,n,du,v,c,vc,ds,rs,ch){ const rh=ch!=="pad"&&vc&&vc.engine==="rhodes";
    if(rh){ rhHits++; const tm=vc.toneMul||1; if(tm>1.3) toneHits++; toneMax=Math.max(toneMax,tm); } inRh=rh; try{ return pc.apply(this,arguments); } finally{ inRh=false; } };
  for(let i=0;i<tr.totalBars*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*stepDur,stepDur); }catch(e){ d.step++; } }
  playChord=pc; AC.createWaveShaper=cws;
  must("its stabs are rhodes, and a tone move lifts them", rhHits>100&&toneHits>30&&toneMax>1.9, rhHits+" stabs, "+toneHits+" under the move, up to x"+toneMax.toFixed(2));
  must("the tone move no longer makes them bark", barks===0, barks+" barked (v1.452: 53 of them, from bar 101 to the end)");

  console.log("2  the bark's own graph");
  const REC=[]; const cg=AC.createGain.bind(AC), cw=AC.createWaveShaper.bind(AC);
  const wrap=p=>{ p.ev=[]; ["setValueAtTime","setTargetAtTime"].forEach(k=>{ const f=p[k]; p[k]=function(v,t,tc){ p.ev.push([k,v,t]); return f.call(p,v,t,tc); }; }); return p; };
  AC.createGain=function(){ const n=cg(); wrap(n.gain); REC.push({k:"gain",n}); return n; };
  AC.createWaveShaper=function(){ const n=cw(); REC.push({k:"shaper",n}); return n; };
  const NOTES=[57,60,64,67];
  function hit(v,tone,notes){ REC.length=0; const out=cg(); playChord(out,10,notes||NOTES,.45,v,2400,Object.assign({},tr.voice.chd,{engine:"rhodes",mode:"stab",toneMul:tone}),null,null,"chd"); return REC.slice(); }
  const byId=id=>REC.find(r=>r.n.__id===id);
  // the tine's brightness, read back from the FM index each note is struck with (f0*.78*hard, settling to f0*.05)
  const bright=rs=>{ const h=rs.filter(r=>r.k==="gain"&&r.n.gain.ev.length>=2&&r.n.gain.ev[0][0]==="setValueAtTime"&&r.n.gain.ev[1][0]==="setTargetAtTime"&&r.n.gain.ev[1][1]>0)
      .map(r=>r.n.gain.ev[0][1]/r.n.gain.ev[1][1]/15.6); return h.length?h[0]:0; };
  const soft1=hit(.53,1), soft2=hit(.53,2.03);
  must("a soft stab under a tone move does not bark", soft2.filter(r=>r.k==="shaper").length===0);
  const b1=bright(soft1), b2=bright(soft2);
  must("but it rings brighter, one for one with the move", Math.abs(b2/b1-2.03)<.05, "brightness x"+(b2/b1).toFixed(2)+" for a move of x2.03");
  const hard=hit(1.0,1), sh=hard.filter(r=>r.k==="shaper");
  must("a hard hit still barks", sh.length===1);
  const bs=sh[0].n, biE=edges.find(e=>e[1]===bs.__id), boE=edges.find(e=>e[0]===bs.__id);
  const bi=biE&&byId(biE[0])&&byId(biE[0]).n, bo=boE&&byId(boE[1])&&byId(boE[1]).n;
  must("through an input level and a level put back after the curve", !!(bi&&bo&&bi.gain&&bo.gain));
  const C=bs.curve, N=C.length, cv=u=>{ const x=(u+1)*.5*(N-1); if(x<=0) return C[0]; if(x>=N-1) return C[N-1]; const k=Math.floor(x), f=x-k; return C[k]*(1-f)+C[k+1]*f; };
  const dl=2/(N-1), slope=(cv(dl)-cv(-dl))/(2*dl), gi=bi.gain.value, go=bo.gain.value;
  must("so a barking stab is as loud as one that does not bark", Math.abs(gi*slope*go-1)<.02, "small-signal gain "+(gi*slope*go).toFixed(3));
  // a four-note chord at the hardest hit: each tine at full strength, on the side of the room the rhodes pans it to
  // (the left channel of its stab table, -.35 -.12 .12 .35, through the equal-power law) -- the tines' FM colour and
  // decay left out, which only makes the case harder
  const sr=44100, L=Math.floor(.25*sr), f=NOTES.map(m=>440*Math.pow(2,(m-69)/12)), pan=[-.35,-.12,.12,.35].map(p=>Math.cos((p+1)*Math.PI/4));
  const dist=(pre,curve,post)=>{ let sxz=0,sxx=0,szz=0; const z=new Float64Array(L), x=new Float64Array(L);
    for(let i=0;i<L;i++){ let s=0; f.forEach((fr,k)=>{ s+=pan[k]*Math.sin(2*Math.PI*fr*i/sr); }); x[i]=s; z[i]=post*curve(pre*s); sxz+=x[i]*z[i]; sxx+=s*s; szz+=z[i]*z[i]; }
    const g=sxz/sxx; let r=0; for(let i=0;i<L;i++){ const e=z[i]-g*x[i]; r+=e*e; } return 10*Math.log10(r/szz); };
  const now=dist(gi,cv,go);
  const Cold=makeSatCurveHR(1+1.4*(musicClamp(1/.7,.35,1.45)-.95)), cvo=u=>{ const x=(u+1)*.5*(Cold.length-1); if(x<=0) return Cold[0]; if(x>=Cold.length-1) return Cold[Cold.length-1]; const k=Math.floor(x), fr=x-k; return Cold[k]*(1-fr)+Cold[k+1]*fr; };
  const was=dist(1/SAT_K,cvo,1);
  must("and a chord struck as hard as it can be barks, it does not fuzz", now<-22&&now<was-12, "products "+now.toFixed(1)+" dB under the chord (v1.444-1.452: "+was.toFixed(1)+" dB)");
  if(fails){ console.log(fails+" failed"); process.exit(1); }
  console.log("  every check passed"); process.exit(0);
})();`);
