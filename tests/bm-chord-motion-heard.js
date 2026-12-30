require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

/* v1.452 -- "in this song I don't hear the motion on the chord track" (seed 1876013465, deep minimal: rhodes stabs,
   two a bar, soft). Every planned chord move reached playback, but (1) the chords' own filter sweep swung the bus
   lowpass 300 Hz - 5.7 kHz from one four-bar reading to the next, burying a planned move; (2) the space move only
   raised the sends, not the echo's ring or its return; (3) a keyboard's tone followed a tone move at ^0.8.
   v1.487 (deeper segment motion): a keyboard opened past the plan's bound takes it as tone, and its thinning highpass
   stops at the bound -- following the move to x5 it took the body away (a rhodes 1-4 dB down through a peak). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  let fails=0; const must=(l,ok,d)=>{ console.log((ok?"  ok   ":"  FAIL ")+l+(d!=null?"   ("+d+")":"")); if(!ok) fails++; };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const rec=JSON.parse(Buffer.from("eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxODc2MDEzNDY1LCJzdHlsZSI6ImRlZXAgbWluaW1hbCIsImJwbSI6MTI0LCJjYW1lbG90Ijo4LCJlbmVyZ3kiOjQsInByb2R1Y2VySWR4IjowLCJwZXJzb25hSWR4IjowLCJzcGVlY2hCb29zdCI6dHJ1ZX0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fSwic291cmNlcyI6eyJ2b3giOnsibmFtZSI6IkFOXzEyNWJwbV9TcG9rZW4gd29yZCAxMyAtIEMud2F2Iiwia2luZCI6InNwb2tlbiIsInJhdGUiOjEsIm1hdGNoZWQiOnRydWV9LCJicmVhayI6bnVsbCwia2l0Ijp7Im5hbWUiOiJGTEYiLCJwaWNrcyI6eyJraWNrIjoiS2lja3MvRkxGX2tpY2swNC53YXYiLCJoYXQiOiJIYXRzL0ZMRl9oYXRzMDIud2F2IiwiY2xhcCI6IlNuYXJlcy9GTEZfY2xhcDAyLndhdiIsInNuYXJlIjoiU25hcmVzL0ZMRl9zbmFyZTA0LndhdiIsInBlcmMiOiJQZXJjcy9GTEZfcGVyYzAxLndhdiJ9fSwiYW1iaWVuY2UiOiJSZWMgMDEud2F2Iiwic3BlZWNoIjpudWxsfSwiY29ycHVzIjoiNzhqcyJ9","base64").toString());
  /* v1.472: what is checked here is how a chord move reaches the sound, so the moves are placed by hand on the reported
     record (its rhodes, its sections): the planner draws group moves now, and its draws are tests/af-, bf-, by- and
     cp-motion-groups.js's. A chord-space move over the peak's first phrase, brought home over the breakdown's last, and a
     tone move over the second peak's first phrase; the MOTION knob at 100%, the plan's own size. */
  state.motionAmt=1;
  const tr=composeTrack({musicRecipe:rec}), S9=tr.sections, st0=[]; let acc0=0; S9.forEach(x=>{ st0.push(acc0); acc0+=x.b; });
  const pk=S9.findIndex(x=>x.n==="peak"), p2=S9.findIndex(x=>x.n==="peak II"), ph=b=>Math.min(1,8/Math.max(1,b));
  tr.music.motion={version:5,intensity:'forward',sections:S9.map((x,i)=>({index:i,start:st0[i],bars:x.b,purpose:x.purpose,budget:1,max:3,motions:[],stateIn:{},stateOut:{}}))};
  tr.music.motion.sections[pk].motions=[{kind:'chordSpace',from:1,to:2.6,start:0,end:ph(S9[pk].b),curve:'ease',rank:0}];
  tr.music.motion.sections[p2-1].motions=[{kind:'chordSpace',from:2.6,to:1,start:1-ph(S9[p2-1].b),end:1,curve:'ease',home:true}];
  tr.music.motion.sections[p2].motions=[{kind:'chordFilter',from:1,to:1.8,start:0,end:ph(S9[p2].b),curve:'ease',rank:0}];
  const M=musicMotionPlan(tr), sp=M[pk].motions.find(m=>m.kind==="chordSpace");
  must("the peak plans a chord-space move", !!sp, sp&&("x"+(sp.to/sp.from).toFixed(2)));
  const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; const stepDur=60/tr.bpm/4;
  const fb={}, ret={}, lp={}, tone={}; const pc=playChord; playChord=function(o,t,n,du,v,c,vc,ds,rs,ch){ if(ch!=="pad"){ const b9=Math.floor(d.step/16), tm=(vc&&vc.toneMul)||1; if(tone[b9]==null||Math.abs(Math.log(tm))>Math.abs(Math.log(tone[b9]))) tone[b9]=tm; } return pc.apply(this,arguments); };   /* the stab's, not a phrase-end lift's on the same bar (v1.472) */
  for(let i=0;i<tr.totalBars*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*stepDur,stepDur); }catch(e){ d.step++; }
    if(i%16===15){ const b=Math.floor(i/16); fb[b]=d.audio.cpp.fb.gain.value; ret[b]=d.audio.cwet.gain.value; lp[b]=d.audio.cLp.frequency.value; } }
  let acc=0; const st={}; tr.sections.forEach(s=>{ st[s.n]=acc; acc+=s.b; });
  const endSp=st.peak+Math.round(sp.end*tr.sections[pk].b)-1;
  /* against the record's own ring at rest (v1.468: deep minimal's echo rings longer at rest now, chdFx.ring) */
  must("the space move lengthens the echo's ring", fb[endSp]>.6&&fb[endSp]>fb[st.peak-1]*1.2, fb[st.peak-1].toFixed(2)+" -> "+fb[endSp].toFixed(2));
  must("and lifts its return", ret[endSp]>ret[st.peak-1]*1.25, ret[st.peak-1].toFixed(2)+" -> "+ret[endSp].toFixed(2));
  must("and they come home with the homecoming", Math.abs(fb[st["peak II"]]-fb[st.peak-1])<.02, fb[st["peak II"]].toFixed(2)+" (at rest "+fb[st.peak-1].toFixed(2)+")");
  const cf=M[p2].motions.find(m=>m.kind==="chordFilter");
  const endCf=st["peak II"]+Math.round(cf.end*tr.sections[p2].b)-1;
  /* and what the instrument does with it, read back from the FM index each tine is struck with (f0*.78*hard, settling
     to f0*.05): the brightness at the move against the brightness at home (v1.455; this used to look for the line) */
  const REC9=[]; const cg9=AC.createGain; AC.createGain=function(){ const n=cg9.call(AC); const g=n.gain, sv=g.setValueAtTime, st=g.setTargetAtTime; g.ev=[];
    g.setValueAtTime=function(v,t){ g.ev.push(['s',v]); return sv.apply(this,arguments); }; g.setTargetAtTime=function(v,t,c){ g.ev.push(['g',v]); return st.apply(this,arguments); }; REC9.push(n); return n; };
  const brightAt=tm=>{ REC9.length=0; playChord(AC.createGain(),10,[57,60,64,67],.45,.53,2400,Object.assign({},tr.voice.chd,{mode:'stab',toneMul:tm}),null,null,'chd');
    const g=REC9.find(n=>n.gain.ev.length>=2&&n.gain.ev[0][0]==='s'&&n.gain.ev[1][0]==='g'&&n.gain.ev[1][1]>0); return g?g.gain.ev[0][1]/g.gain.ev[1][1]:0; };
  /* the move's value at that bar, as the scheduler reads it (v1.472: a ramp is even in octaves now, so the bar a move
     ends on is not yet quite its end) */
  const vEnd=musicMotionValue(tr,endCf,'chordFilter');
  const br1=brightAt(1), brM=brightAt(vEnd); AC.createGain=cg9;
  must("the rhodes follows the tone move one for one", Math.abs(tone[endCf]-vEnd)<.05&&br1>0&&Math.abs(brM/br1-vEnd)<.02, 'the stabs carry x'+tone[endCf].toFixed(2)+' of x'+vEnd.toFixed(2)+' (the move goes to x'+cf.to.toFixed(2)+'), and ring x'+(br1?(brM/br1).toFixed(2):'?')+' brighter');
  // the sweep steps back while a chord move ramps: the bus lowpass wanders less there than where nothing ramps
  const spread=bs=>{ const v=bs.map(b=>Math.log2(lp[b])); const m=v.reduce((a,x)=>a+x,0)/v.length; return Math.sqrt(v.reduce((a,x)=>a+(x-m)*(x-m),0)/v.length); };
  const inRamp=[], out=[]; for(let b=0;b<tr.totalBars;b++){ (musicLaneRampingAt(tr,b,["ch","grv"])?inRamp:out).push(b); }
  /* the sweep's own share of the bus lowpass, isolated: the record played with no sweep at all, with the sweep never
     stepping back, and as it is (v1.455; this used to look for the line) */
  const lpRun=(depth,ramping)=>{ const cd9=tr.voice.chd, sd0=cd9.swpDepth, mr=musicLaneRampingAt; if(depth!=null) cd9.swpDepth=depth; if(ramping===false) musicLaneRampingAt=()=>false;
    const L9={}; loadDeck(0,tr); transport.running=true;
    for(let i=0;i<tr.totalBars*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*stepDur,stepDur); }catch(e){ d.step++; } if(i%16===15) L9[Math.floor(i/16)]=d.audio.cLp.frequency.value; }
    cd9.swpDepth=sd0; musicLaneRampingAt=mr; return L9; };
  const L0=lpRun(0), Lfull=lpRun(null,false), Lnow=lpRun(null);
  const rat=inRamp.map(b=>{ const f=Math.log2(Lfull[b]/L0[b]); return Math.abs(f)>.05?Math.log2(Lnow[b]/L0[b])/f:null; }).filter(x=>x!=null).sort((x,y)=>x-y);
  const med=rat.length?rat[rat.length>>1]:1;
  must("while a chord move ramps, the chords' own sweep steps back", inRamp.length>0&&rat.length>4&&Math.abs(med-.3)<.05, inRamp.length+' ramping bars of '+tr.totalBars+': there the sweep moves the lowpass '+Math.round(100*med)+'% as far as it would');
  /* v1.487: opened past the plan's bound -- the deeper motion plays the chord filter to x5 at the MOTION default -- a
     keyboard takes the move as tone, as far as the instrument goes, and its thinning highpass stops at the plan's bound */
  { const pc7=playChord, mmv7=musicMotionValue, HP7=[]; let TM7=0;
    playChord=function(o,t,n,du,v,c,vc,ds,rs,ch){ if(ch!=="pad"&&vc&&vc.bodyHp!=null){ HP7.push(vc.bodyHp); TM7=Math.max(TM7,vc.toneMul||1); } return pc7.apply(this,arguments); };
    musicMotionValue=function(t,b,k){ return k==="chordFilter"?5:mmv7.apply(this,arguments); };
    loadDeck(0,tr); transport.running=true; d.step=st.peak*16;
    for(let i=0;i<16*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*stepDur,stepDur); }catch(e){ d.step++; } }
    playChord=pc7; musicMotionValue=mmv7;
    const hi7=HP7.length?Math.max(...HP7):0, cap7=130*Math.pow(MOTION_KINDS.chordFilter.lim[1],.8);
    must("a keyboard opened to x5: the tone goes on, the thinning stops at the plan's bound", HP7.length>4&&TM7>=5-1e-9&&hi7<=cap7+1e-6&&hi7>cap7-1,
      HP7.length+" chords, tone x"+TM7.toFixed(1)+", their highpass at most "+hi7.toFixed(0)+" Hz (the bound's "+cap7.toFixed(0)+"; following the move it reached 470 Hz)"); }
  if(fails){ console.log(fails+" failed"); process.exit(1); }
  console.log("  every check passed"); process.exit(0);
})();`);
