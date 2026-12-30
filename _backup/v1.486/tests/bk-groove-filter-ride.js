require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

/* v1.446 -- "in this song I cannot hear the segment motions" (seed 598394244, deep minimal / soul house), the third
   report on the same record. Every move reached the graph; what it moved was one rhodes pluck a bar and a near-sine
   sub. Chosen remedy: the whole-groove filter ride. This plays the record through the scheduler and checks the arc
   where it is heard -- the hats' and percussion's lowpass and the chords' tone -- and checks the planner catalogue-wide. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  let fails=0; const must=(l,ok,d)=>{ console.log((ok?"  ok   ":"  FAIL ")+l+(d!=null?"   ("+d+")":"")); if(!ok) fails++; };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const rec=JSON.parse(Buffer.from("eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjo1OTgzOTQyNDQsInN0eWxlIjoiZGVlcCBtaW5pbWFsIiwiYnBtIjoxMjYsImNhbWVsb3QiOjgsImVuZXJneSI6NSwicHJvZHVjZXJJZHgiOjAsInBlcnNvbmFJZHgiOjAsIm1peCI6eyJiIjoic291bCBob3VzZSIsInciOjAuMjF9fSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJlbXB0eSIsInNwZWVjaCI6ImZ1bGwiLCJ2b3giOiJmdWxsIiwic3Bva2VuIjoiZnVsbCJ9fSwic291cmNlcyI6eyJ2b3giOm51bGwsImJyZWFrIjpudWxsLCJhbWJpZW5jZSI6IjI0LURhcmstQW1iaWVudC1Tb3VuZC1FZmZlY3Qud2F2Iiwia2l0Ijp7Im5hbWUiOiJBbmFsb2cgUGVyY3Vzc2lvbiIsInBpY2tzIjp7ImNsYXAiOiJBbmFsb2cgUGVyY3Vzc2lvbi9DbGFwX0FuYWxvZ19UQ18xMS53YXYiLCJoYXQiOiJBbmFsb2cgUGVyY3Vzc2lvbi9IaUhhdF9BbmFsb2dfUldfNS53YXYiLCJraWNrIjoiQW5hbG9nIFBlcmN1c3Npb24vS2lja19BbmFsb2dfVENfMTEud2F2IiwicGVyYyI6IkFuYWxvZyBQZXJjdXNzaW9uL1BlcmNfQW5hbG9nX1JXXzcud2F2Iiwic25hcmUiOiJBbmFsb2cgUGVyY3Vzc2lvbi9TbmFyZV9BbmFsb2dfUldfNS53YXYifX0sInNwZWVjaCI6IkNhc2V5IFN0ZW5nZWwgLSBCYXNlYmFsbCBDb25ncmVzcy53YXYifSwiY29ycHVzIjoiNzhqcyJ9","base64").toString());
  const tr=composeTrack({musicRecipe:rec}), M=tr.music.motion.sections;
  const gi=tr.sections.findIndex(s=>s.n==="groove"), bi=tr.sections.findIndex(s=>s.n==="build");
  const gm=M[gi].motions.find(m=>m.kind==="grooveFilter"), bm=M[bi].motions.find(m=>m.kind==="grooveFilter");
  must("the groove closes the groove filter, deep (v1.447)", !!gm&&gm.to<=.15, gm&&(gm.from.toFixed(2)+" -> "+gm.to.toFixed(2)));
  must("the build opens it all the way, spread to the drop", !!bm&&bm.to===1&&bm.end>=.95, bm&&("to "+bm.to+", ends at "+(bm.end*100).toFixed(0)+"% of the build"));
  const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; const stepDur=60/tr.bpm/4;
  /* v1.447: the record names a sample kit, and in "replace" mode every sampled hat, percussion hit and clap went to
     the dry drum bus, past the filter the groove move rides. Load a kit, so the path the listener hears is the one
     under test. */
  d.kit={kick:mkBuf(1,8,44100),hat:mkBuf(1,8,44100),oh:mkBuf(1,8,44100),clap:mkBuf(1,8,44100),snare:mkBuf(1,8,44100),perc:mkBuf(1,8,44100)};
  const pb9=d.audio.percBus.__id, route={}; const pk9=playKitHit;
  playKitHit=function(dd,role,out){ route[role]=route[role]||{ridden:0,dry:0}; if(out.__id===pb9) route[role].ridden++; else route[role].dry++; return pk9.apply(this,arguments); };
  const plq={}, mlp={}, mq={};
  /* v1.448: "on that song is also a modular track that is not affected, it should be". Count the modular's blips
     and where their dry path lands, and read the modular bus's lowpass bar by bar. */
  const plp={}, tone={}; const pc=playChord; playChord=function(o,t,n,du,v,c,vc){ tone[Math.floor(d.step/16)]=(vc&&vc.toneMul)||1; return pc.apply(this,arguments); };
  for(let i=0;i<tr.totalBars*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*stepDur,stepDur); }catch(e){ d.step++; } if(i%16===15){ const b9=Math.floor(i/16); plp[b9]=d.audio.percLp.frequency.value; plq[b9]=d.audio.percLp.Q.value; mlp[b9]=d.audio.mLp.frequency.value; mq[b9]=d.audio.mLp.Q.value; } }
  let acc=0; const st={}; tr.sections.forEach(s=>{ st[s.n]=acc; acc+=s.b; });
  const endG=st.groove+tr.sections[gi].b-2, endB=st.build+tr.sections[bi].b-1;
  must("at playback the top of the groove closes with it", plp[endG]<1500, Math.round(plp[st.groove])+" Hz -> "+Math.round(plp[endG])+" Hz");
  must("and sings as it closes: the resonance rises with the closure", plq[endG]>4&&plq[st.groove]<1, plq[st.groove].toFixed(1)+" dB -> "+plq[endG].toFixed(1)+" dB");
  must("the record's sample kit plays through the ridden bus: every sampled hat, percussion hit and clap", tr.kitMode!=="replace"||Object.keys(route).every(k=>route[k].dry===0&&route[k].ridden>0), JSON.stringify(route));
  /* read over the groove's last bars, not on one of them: since v1.464 the generic per-bar mutations -- the stab skip
     among them -- act on every lane but the motif's, so the stabs may rest on any given bar */
  const tEnd=[endG-3,endG-2,endG-1,endG,endG+1].map(b9=>tone[b9]).filter(Number.isFinite);
  must("the rhodes darkens with the groove", tEnd.length>0&&Math.min(...tEnd)<.6, tEnd.length?Math.min(...tEnd).toFixed(2):"no stab in the groove's last bars");
  must("the record has a modular lane", !!tr.modular);
  const mbId=d.audio.mBus.__id, blipsIn=edges.filter(e=>e[1]===mbId&&names[e[0]]==="pan").length;
  { const pans=new Set(edges.filter(e=>e[1]===mbId&&names[e[0]]==="pan").map(e=>e[0])), pumpId=d.audio.pump.__id;
    must("its blips play into their own bus, not straight into the pump", pans.size>50&&!edges.some(e=>pans.has(e[0])&&e[1]===pumpId), pans.size+' blips on the modular bus, none of them also wired to the pump'); }
  must("at playback the blips arrive on that bus", blipsIn>50, blipsIn+" blips");
  must("and that bus closes with the groove, resonant", mlp[endG]<1500&&mq[endG]>3&&mlp[st.groove]>15000, Math.round(mlp[st.groove])+" Hz -> "+Math.round(mlp[endG])+" Hz, Q "+mq[endG].toFixed(1)+" dB");
  must("and is open again as the peak lands", mlp[endB]>15000, Math.round(mlp[endB])+" Hz");
  { const adj={}; edges.forEach(e=>{ (adj[e[0]]=adj[e[0]]||[]).push(e[1]); });
    const reach=(a,b)=>{ const seen=new Set([a]), q=[a]; while(q.length){ const n=q.shift(); if(n===b) return true; for(const m of (adj[n]||[])) if(!seen.has(m)){ seen.add(m); q.push(m); } } return false; };
    const A9=d.audio;
    must("the modular's echo returns through the same bus, and the arp has one too", reach(A9.mDl.__id,A9.mBus.__id)&&reach(A9.aDl.__id,A9.aLp.__id)&&reach(A9.aBus.__id,A9.aLp.__id), 'the modular delay comes back into its bus; the arp and its delay both pass its own lowpass'); }
  must("and everything is open again as the peak lands", plp[endB]>15000&&(tone[st.peak]||1)>=.98, Math.round(plp[endB])+" Hz, tone "+((tone[st.peak]||1).toFixed(2)));
  { const bus={}; const V9={playKick,playClap,playSnare909,playHClap909,playRide909,playHat}; const A9=d.audio;
    const tag=o=>o===A9.dry?'dry':o===A9.percBus?'ridden':'other';
    let throwing=false; const et=echoThrow; echoThrow=function(){ throwing=true; try{ return et.apply(this,arguments); } finally{ throwing=false; } };   // a thrown clap goes into its own delay, on purpose
    for(const k of Object.keys(V9)){ const f=V9[k]; eval(k+'=function(o){ if(!throwing) (bus[k]=bus[k]||new Set()).add(tag(o)); return f.apply(this,arguments); }'); }
    const kitR={}; const pk=playKitHit; playKitHit=function(dd,role,o){ if(!throwing) (kitR[role]=kitR[role]||new Set()).add(tag(o)); return pk.apply(this,arguments); };
    for(let r9=0;r9<30;r9++){ const t9=composeTrack({seed:(r9*2654435761+17)>>>0,style:Object.keys(STYLES)[(r9*5)%Object.keys(STYLES).length],camelot:1+(r9%12),bpm:124,energy:6});
      loadDeck(0,t9); d.kit={kick:mkBuf(1,8,44100),hat:mkBuf(1,8,44100),oh:mkBuf(1,8,44100),clap:mkBuf(1,8,44100),snare:mkBuf(1,8,44100),perc:mkBuf(1,8,44100)};
      transport.running=true; for(let k=0;k<32*16;k++){ try{ scheduleDeckStep(d,AC.currentTime+k*stepDur,stepDur); }catch(e){ d.step++; } } }
    for(const k of Object.keys(V9)) eval(k+'=V9[k]'); playKitHit=pk; echoThrow=et;
    const one=(set,want)=>!set||(set.size===1&&set.has(want));
    const ok=bus.playKick&&one(bus.playKick,'dry')&&bus.playClap&&one(bus.playClap,'ridden')&&one(bus.playSnare909,'ridden')&&one(bus.playHClap909,'ridden')&&one(bus.playRide909,'ridden')&&bus.playHat&&one(bus.playHat,'ridden')
      &&one(kitR.kick,'dry')&&['clap','snare','hat','oh','perc'].every(r=>one(kitR[r],'ridden'));
    must("only the kick stays on the unfiltered drum bus; clap, snare, handclap, ride, hats and kit samples ride", ok,
      Object.keys(bus).map(k=>k.replace('play','')+' '+[...bus[k]].join('/')).join(', ')+'; kit '+Object.keys(kitR).map(r=>r+' '+[...kitR[r]].join('/')).join(', ')); }
  // catalogue
  const ST=Object.keys(STYLES); let lead=0, leadArc=0, fh=0;
  for(let i=0;i<200;i++){ const s0=ST[i%ST.length], bpm=Math.round((STYLES[s0].tempo[0]+STYLES[s0].tempo[1])/2);
    const t=composeTrack({seed:(i*2654435761+29)>>>0,style:s0,bpm,camelot:1+(i%12),energy:2+(i%7),producerIdx:i%5,personaIdx:i%3});
    const mm=t.music&&t.music.motion; if(!mm) continue;
    let c=false,o=false; mm.sections.forEach(ms=>ms.motions.forEach(m=>{ if(m.kind==="grooveFilter"){ if(m.to<m.from) c=true; else if(c) o=true; } }));
    if(t.filterRide&&mm.sections.some(ms=>ms.motions.some(m=>m.kind==="grooveFilter"))) fh++;
    if((STYLE_MOTION_DATA[t.tGenre||t.genre]||{p:[]}).p[0]==="grooveFilter"){ lead++; if(c&&o) leadArc++; } }
  must("styles that lead with it get the arc most of the time", leadArc/lead>=.7, leadArc+" of "+lead);
  must("filter house keeps its own ride and never draws this one", fh===0, fh);
  must("declared in the registry's motion seed data", (STYLE_MOTION_DATA["deep minimal"]||{p:[]}).p[0]==="grooveFilter"&&MOTION_KINDS.grooveFilter.lane==="grv");
  if(fails){ console.log(fails+" failed"); process.exit(1); }
  console.log("  every check passed"); process.exit(0);
})();`);
