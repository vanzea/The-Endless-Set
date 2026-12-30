/* v1.439 -- "I'm not hearing segment motion". It was applied, but 69% of moves were on the drums, whose bounds
   are tight by design. Moves now favour the musical lanes (chords, pad, arp, bass, vocal) four times in five. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  let fails=0; const must=(l,ok,d)=>{ console.log((ok?"  ok   ":"  FAIL ")+l+(d!=null?"   ("+d+")":"")); if(!ok) fails++; };
  const ST=Object.keys(STYLES), MUS={ch:1,pad:1,arp:1,bs:1,vox:1,grv:1};   // grv: the whole-groove filter counts as music, as it does in the planner (v1.446)
  /* what plays (v1.472: the plan holds every move the MOTION knob can reach): at the plan's own size (100%) the musical
     tracks take most of the moves, as since v1.439; the moves the knob adds past it take the musical tracks first,
     one move a track a section, and then the drums, so at the default (150%) a little under half land there */
  const share=A=>{ state.motionAmt=A; let moves=0, drum=0, recs=0, withMus=0;
    for(let i=0;i<160;i++){ const st=ST[i%ST.length], bpm=Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2);
      const t=composeTrack({seed:(i*2654435761+11)>>>0,style:st,bpm,camelot:1+(i%12),energy:2+(i%7),producerIdx:i%5,personaIdx:i%3});
      const M=t.music&&t.music.motion; if(!M) continue; recs++; let mus=0;
      musicMotionPlan(t).forEach(sc=>sc.motions.forEach(m=>{ if(m.home) return; moves++; if(MUS[MOTION_KINDS[m.kind].lane]) mus++; else drum++; }));   // a homecoming is no drawn move: it spends no budget, and since v1.489 every outro makes one for each kind away from home
      if(mus) withMus++; }
    return {moves,drum,recs,withMus}; };
  const S1=share(1), S15=share(MOTION_AMT_DEFAULT); let {moves,drum,recs,withMus}=S15;
  must("most moves are on musical lanes", S1.drum/S1.moves<.45&&drum/moves<.5, (100*S1.drum/S1.moves).toFixed(0)+"% on the drums at the plan's own size, "+(100*drum/moves).toFixed(0)+"% at the MOTION default; was 69%");
  must("nearly every record has a musical move", withMus/recs>.9, withMus+" of "+recs+", was 85%");
  must("the drums still move sometimes", drum>0, drum+" drum moves");
  /* v1.440 -- "a peak section that is boring": seed 554389401, deep minimal. Its 24-bar peak got one move, the
     hats 4.4 dB quieter, because an expose section gets one move and may not touch the idea (the pad). */
  const t=composeTrack({seed:554389401,style:"deep minimal",bpm:124,camelot:8,energy:4,producerIdx:0,personaIdx:0,speechBoost:true});
  const pi=t.sections.findIndex(s=>s.n==="peak"), pm=t.music.motion.sections[pi].motions;
  must("the reported peak gets two moves", pm.length>=2, pm.map(m=>m.kind).join(", "));
  must("and they build", pm.every(m=>m.to>m.from), pm.map(m=>m.kind+" x"+(m.to/m.from).toFixed(2)).join(", "));
  /* v1.480: and not on a track the peak does not play. The idea here is the pad, and the pad is pulled in a peak (the
     scheduler plays it where there is room and under a groove; musicRoleAudible says so too) -- so the move v1.440
     released onto it developed nothing anyone heard. The idea's own lane is released after a peak's first move where
     it plays there. */
  must("and none of them is on a track the peak does not play", pm.every(m=>MOTION_KINDS[m.kind].lane!=="pad"), "idea: "+t.theme.motif+", pulled in the peak");
  let peaks=0, thin=0, pmv=0, dn=0;
  for(let i=0;i<120;i++){ const st=ST[i%ST.length], bpm=Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2);
    const u=composeTrack({seed:(i*2654435761+3)>>>0,style:st,bpm,camelot:1+(i%12),energy:2+(i%7),producerIdx:i%5,personaIdx:i%3});
    if(!u.music||!u.music.motion) continue;
    u.sections.forEach((s,j)=>{ if(!/^peak/.test(s.n)||s.b<16) return; peaks++; const ms=u.music.motion.sections[j].motions; if(ms.length<2) thin++;
      ms.forEach(m=>{ pmv++; if(m.to<m.from) dn++; }); }); }
  must("every peak of 16+ bars has two moves or more", thin===0, thin+" of "+peaks);
  must("peak moves go up, bar a return from above", dn/pmv<.1, dn+" of "+pmv+" go down");
  /* v1.445 -- the second report: "long sections, there I still don't hear the impact of the segment motions" (seed
     598394244, deep minimal / soul house). Its musical moves all landed on one rhodes pluck a bar, as filter moves
     a keyboard cannot hear; its 20-bar groove moved only the hats; its build lowered the chords. */
  const rec=JSON.parse(Buffer.from("eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjo1OTgzOTQyNDQsInN0eWxlIjoiZGVlcCBtaW5pbWFsIiwiYnBtIjoxMjYsImNhbWVsb3QiOjgsImVuZXJneSI6NSwicHJvZHVjZXJJZHgiOjAsInBlcnNvbmFJZHgiOjAsIm1peCI6eyJiIjoic291bCBob3VzZSIsInciOjAuMjF9fSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJlbXB0eSIsInNwZWVjaCI6ImZ1bGwiLCJ2b3giOiJmdWxsIiwic3Bva2VuIjoiZnVsbCJ9fSwic291cmNlcyI6eyJ2b3giOm51bGwsImJyZWFrIjpudWxsLCJhbWJpZW5jZSI6IjI0LURhcmstQW1iaWVudC1Tb3VuZC1FZmZlY3Qud2F2Iiwia2l0Ijp7Im5hbWUiOiJBbmFsb2cgUGVyY3Vzc2lvbiIsInBpY2tzIjp7ImNsYXAiOiJBbmFsb2cgUGVyY3Vzc2lvbi9DbGFwX0FuYWxvZ19UQ18xMS53YXYiLCJoYXQiOiJBbmFsb2cgUGVyY3Vzc2lvbi9IaUhhdF9BbmFsb2dfUldfNS53YXYiLCJraWNrIjoiQW5hbG9nIFBlcmN1c3Npb24vS2lja19BbmFsb2dfVENfMTEud2F2IiwicGVyYyI6IkFuYWxvZyBQZXJjdXNzaW9uL1BlcmNfQW5hbG9nX1JXXzcud2F2Iiwic25hcmUiOiJBbmFsb2cgUGVyY3Vzc2lvbi9TbmFyZV9BbmFsb2dfUldfNS53YXYifX0sInNwZWVjaCI6IkNhc2V5IFN0ZW5nZWwgLSBCYXNlYmFsbCBDb25ncmVzcy53YXYifSwiY29ycHVzIjoiNzhqcyJ9","base64").toString());
  const r2=composeTrack({musicRecipe:rec}), M2=r2.music.motion.sections;
  /* the first DRAWN move (v1.472: a homecoming the section before could not take stands first, and it is not drawn);
     and a section where every musical track is already at its top in a rising section says so (noMusFirst) -- the
     group moves of v1.472 open the music fully in this record's build, so its peak has only the drums left to raise */
  const firsts=M2.filter(x=>x.motions.some(m=>m.rank===0)).map(x=>[x.motions.find(m=>m.rank===0).kind,!!x.noMusFirst]);
  must("the reported record: every section's first move is musical where it can be", firsts.every(([k,nm])=>MUS[MOTION_KINDS[k].lane]||nm), firsts.map(([k,nm])=>k+(nm?" (no musical track could rise)":"")).join(", "));
  const bi=r2.sections.findIndex(x=>x.n==="build");
  must("and its build rises", M2[bi].motions.every(m=>m.to>m.from), M2[bi].motions.map(m=>m.kind+" x"+(m.to/m.from).toFixed(2)).join(", "));
  must("and its sub bass is moved", M2.some(x=>x.motions.some(m=>m.kind==="bassFilter")));
  let secs2=0, fm=0, nul=0, mv2=0, rd=0;
  for(let i=0;i<120;i++){ const st=ST[i%ST.length], bpm=Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2);
    const u=composeTrack({seed:(i*2654435761+13)>>>0,style:st,bpm,camelot:1+(i%12),energy:2+(i%7),producerIdx:i%5,personaIdx:i%3});
    if(!u.music||!u.music.motion) continue;
    u.music.motion.sections.forEach((ms,j)=>{ const f0=ms.motions.find(m=>m.rank===0); if(!f0||ms.noMusFirst) return; secs2++; if(MUS[MOTION_KINDS[f0.kind].lane]) fm++;   // the first drawn move, where a musical one could be drawn (v1.472)
      const rising=/^peak|^build/.test(u.sections[j].n)||ms.purpose==="build";
      ms.motions.forEach(m=>{ mv2++; if(Math.abs(m.to/m.from-1)<.05) nul++; if(rising&&m.to<m.from*.99&&m.from<=1.01) rd++; }); }); }
  must("across the catalogue a section's first move is musical where it can be", fm/secs2>.85, fm+" of "+secs2);
  must("no move that does not move", nul===0, nul+" of "+mv2);
  must("peaks and builds only rise", rd===0, rd);
  /* the three below are asked of the scheduler and the instruments (v1.455; they used to look for lines in the source):
     a move is forced to a known value for a whole record, and what reaches the voice is read back */
  if(!AC||!decks[0]){ initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); }
  const forced=(t,kinds,fn)=>{ const mmv=musicMotionValue; musicMotionValue=function(t9,b,k){ return (k in kinds)?kinds[k]:mmv.apply(this,arguments); };
    const d=decks[0]; loadDeck(0,t); transport.running=true; transport.bpm=t.bpm; const sd=60/t.bpm/4;
    try{ for(let i=0;i<Math.min(t.totalBars,48)*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*sd,sd); }catch(e){ d.step++; } } } finally{ musicMotionValue=mmv; } };
  const findRec=pred=>{ for(let i=0;i<600;i++){ const st=ST[i%ST.length]; const t=composeTrack({seed:(i*2654435761+97)>>>0,style:st,bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),camelot:1+(i%12),energy:5}); if(pred(t)) return t; } return null; };
  { const t=findRec(t=>t.chords&&t.chords.length&&t.voice&&t.voice.chd&&t.voice.chd.engine==='rhodes'); const H=[];
    const pc=playChord; playChord=function(o,tt,n,du,v,c,vc,ds,rs,ch){ if(ch!=='pad'&&ds) H.push(vc); return pc.apply(this,arguments); };
    forced(t,{chordSpace:2},()=>{}); const at2=H.map(v=>v.dly).filter(Number.isFinite); H.length=0;
    forced(t,{chordSpace:1},()=>{}); const at1=H.map(v=>v.dly).filter(Number.isFinite); playChord=pc;
    const r=at1.length&&at2.length?at2[0]/at1[0]:0;
    must("the chords' space is a move", MOTION_KINDS.chordSpace.lane==='ch'&&Math.abs(r-2)<.01, 'held at x2, every stab sends twice as hard into the echo (x'+r.toFixed(2)+')'); }
  { const t=findRec(t=>t.chords&&t.chords.length&&t.voice&&t.voice.chd&&(t.voice.chd.engine==='rhodes'||t.voice.chd.engine==='felt'||t.voice.chd.engine==='piano')); const H=[];
    const pc=playChord; playChord=function(o,tt,n,du,v,c,vc,ds,rs,ch){ if(ch!=='pad'&&ds) H.push({tm:vc.toneMul,cut:c}); return pc.apply(this,arguments); };
    forced(t,{chordFilter:1.8,grooveFilter:1},()=>{}); const k18=H.slice(); H.length=0;
    forced(t,{chordFilter:1,grooveFilter:1},()=>{}); const k1=H.slice(); playChord=pc;
    const tone=k18.length&&k18.every(h=>Math.abs((h.tm||1)-1.8)<1e-9), cutSame=k18.length&&k1.length&&Math.abs(k18[0].cut/k1[0].cut-1)<.25;
    must("a keyboard hears the filter move as tone", tone&&cutSame, t.voice.chd.engine+': held at x1.8, every stab carries toneMul 1.8, and its cutoff is not where the move went'); }
  { const t=findRec(t=>t.bass&&t.bass.length&&t.voice&&t.voice.bass&&t.voice.bass.model==='sub'); const M9=[];
    const pb=playBass; playBass=function(o,tt,m,du,v,c,vc){ M9.push(vc&&vc.mvF); return pb.apply(this,arguments); };
    forced(t,{bassFilter:2},()=>{}); playBass=pb;
    const lpAt=mv=>{ const F=[]; const cf=AC.createBiquadFilter; AC.createBiquadFilter=function(){ const n=cf.call(AC); F.push(n); return n; };
      try{ playBass(AC.createGain(),10,40,.4,.8,800,Object.assign({},t.voice.bass,{model:'sub',mvF:mv})); } finally{ AC.createBiquadFilter=cf; }
      return Math.max(0,...F.filter(n=>n.type==='lowpass').map(n=>n.frequency.value)); };
    const l1=lpAt(1), l2=lpAt(2);
    must("and the sub reads the bass move on its harmonic layer", M9.length>0&&M9.every(x=>x===2)&&l1>0&&Math.abs(l2/l1-2)<.02, 'held at x2: every note carries it, and the harmonic layer opens '+Math.round(l1)+' -> '+Math.round(l2)+' Hz');
    /* v1.487: as far as the bass filter plays (it was held to x0.3-2.8, inside the bounds) */
    const PB=MOTION_KINDS.bassFilter.play||MOTION_KINDS.bassFilter.lim, lLo=lpAt(PB[0]), lPast=lpAt(PB[0]/2);
    must("...as far down as the bass filter plays", Math.abs(lLo/l1-PB[0])<.01&&Math.abs(lPast/l1-PB[0])<.01, 'at x'+PB[0]+' the layer closes to '+Math.round(lLo)+' Hz (x'+(lLo/l1).toFixed(2)+'), and no further past it (was held at x0.3)'); }
  /* v1.450 -- "place the ramps at the beginning or ending of a section, and make them 8 or 16 bars long"; v1.493 --
     "make the segment motion longer, when the section is longer": still whole phrases against an edge, now as long as
     the section allows (motionSpan; tests/eo-motion-spans.js) */
  let ph=0, phLen=0, phEdge=0, bEnd=0, bMoves=0;
  for(let i=0;i<120;i++){ const st=ST[i%ST.length], bpm=Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2);
    const u=composeTrack({seed:(i*2654435761+31)>>>0,style:st,bpm,camelot:1+(i%12),energy:2+(i%7),producerIdx:i%5,personaIdx:i%3});
    if(!u.music||!u.music.motion) continue;
    u.music.motion.sections.forEach((ms,j)=>ms.motions.forEach(m=>{ ph++; const bars=(m.end-m.start)*ms.bars;
      if((bars>=8-1e-6&&Math.abs(bars/8-Math.round(bars/8))<1e-6)||(ms.bars<8&&Math.abs(bars-ms.bars)<1e-6)) phLen++;
      if(m.start===0||m.end===1) phEdge++;
      if(u.sections[j].n==="build"){ bMoves++; if(m.end===1) bEnd++; } })); }
  must("every ramp is whole phrases: a multiple of 8 bars", phLen===ph, phLen+" of "+ph);
  must("and sits against a section edge", phEdge===ph, phEdge+" of "+ph);
  must("a build's moves arrive at the drop", bEnd===bMoves, bEnd+" of "+bMoves);
  /* v1.451 -- "I still see motions that are not 8 or 16 measures long": the return sections reset every moved
     parameter at their first bar, a zero-bar jump. Homecomings are phrases now; nothing may jump. */
  let jumps=0, homes=0, jx="";
  for(let i=0;i<80;i++){ const st=ST[i%ST.length], bpm=Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2);
    const u=composeTrack({seed:(i*2654435761+31)>>>0,style:st,bpm,camelot:1+(i%12),energy:2+(i%7),producerIdx:i%5,personaIdx:i%3});
    if(!u.music||!u.music.motion) continue; const ks=new Set();
    u.music.motion.sections.forEach(ms=>ms.motions.forEach(m=>{ ks.add(m.kind); if(m.home) homes++; }));
    for(const k of ks){ let pv=musicMotionValue(u,0,k); for(let x=1;x<=u.totalBars*8;x++){ const b=Math.min(u.totalBars-.001,x/8), v=musicMotionValue(u,b,k);
      if(Math.abs(Math.log2(v/pv))>.2){ jumps++; if(!jx) jx=u.genre+" "+k+" at bar "+b.toFixed(2); } pv=v; } } }
  must("no parameter ever jumps: every change is a ramp", jumps===0, jumps?jumps+", e.g. "+jx:"0");
  must("and the returns bring things home by ramping", homes>0, homes+" homecomings");
  if(fails){ console.log(fails+" failed"); process.exit(1); }
  console.log("  every check passed"); process.exit(0);
})();`);
