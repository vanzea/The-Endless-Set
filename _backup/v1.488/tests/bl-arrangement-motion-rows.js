require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

/* v1.449 -- "add to the arrangement view some way to see the planned actions for the segment motion". The view now
   draws, below the lanes, one row per kind of move the record's plan uses: its value against home, each move's span
   and size, and a hover sentence. This builds the view for the reported record and checks what it would show. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  let fails=0; const must=(l,ok,d)=>{ console.log((ok?"  ok   ":"  FAIL ")+l+(d!=null?"   ("+d+")":"")); if(!ok) fails++; };
  const rec=JSON.parse(Buffer.from("eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjo1OTgzOTQyNDQsInN0eWxlIjoiZGVlcCBtaW5pbWFsIiwiYnBtIjoxMjYsImNhbWVsb3QiOjgsImVuZXJneSI6NSwicHJvZHVjZXJJZHgiOjAsInBlcnNvbmFJZHgiOjAsIm1peCI6eyJiIjoic291bCBob3VzZSIsInciOjAuMjF9fSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJlbXB0eSIsInNwZWVjaCI6ImZ1bGwiLCJ2b3giOiJmdWxsIiwic3Bva2VuIjoiZnVsbCJ9fSwic291cmNlcyI6eyJ2b3giOm51bGwsImJyZWFrIjpudWxsLCJhbWJpZW5jZSI6IjI0LURhcmstQW1iaWVudC1Tb3VuZC1FZmZlY3Qud2F2Iiwia2l0Ijp7Im5hbWUiOiJBbmFsb2cgUGVyY3Vzc2lvbiIsInBpY2tzIjp7ImNsYXAiOiJBbmFsb2cgUGVyY3Vzc2lvbi9DbGFwX0FuYWxvZ19UQ18xMS53YXYiLCJoYXQiOiJBbmFsb2cgUGVyY3Vzc2lvbi9IaUhhdF9BbmFsb2dfUldfNS53YXYiLCJraWNrIjoiQW5hbG9nIFBlcmN1c3Npb24vS2lja19BbmFsb2dfVENfMTEud2F2IiwicGVyYyI6IkFuYWxvZyBQZXJjdXNzaW9uL1BlcmNfQW5hbG9nX1JXXzcud2F2Iiwic25hcmUiOiJBbmFsb2cgUGVyY3Vzc2lvbi9TbmFyZV9BbmFsb2dfUldfNS53YXYifX0sInNwZWVjaCI6IkNhc2V5IFN0ZW5nZWwgLSBCYXNlYmFsbCBDb25ncmVzcy53YXYifSwiY29ycHVzIjoiNzhqcyJ9","base64").toString());
  const tr=composeTrack({musicRecipe:rec}), MS=musicMotionPlan(tr);   // what plays at the MOTION knob (v1.472)
  const moves=MS.reduce((a,s)=>a+s.motions.length,0), kinds=new Set(); MS.forEach(s=>s.motions.forEach(m=>kinds.add(m.kind)));
  buildArrangement(tr,2400,{track:tr});
  const withMotion=arrCache.H, rows=arrCache.motionRows;
  must("one hover target per planned move", rows.length===moves, rows.length+" of "+moves);
  must("one row per kind of move, below the lanes", new Set(rows.map(r=>r.y0)).size===kinds.size, kinds.size+" rows: "+[...kinds].join(", "));
  must("every kind has a name and a colour", [...kinds].every(k=>MOTION_LABEL[k]&&MOTION_LANE_COLOR[MOTION_KINDS[k].lane]));
  // the same record with the motion switched off draws the header only
  const saved=tr.music.motion; tr.music.motion={sections:[]}; arrCache={id:-1}; buildArrangement(tr,2400,{track:tr}); const without=arrCache.H; tr.music.motion=saved;
  must("the view grows by the motion rows", withMotion-without===kinds.size*40+6+24, (withMotion-without)+" px of backing store");
  const gf=rows.find(r=>r.k==="grooveFilter"&&r.m.to<r.m.from), txt=gf?motionMoveText(tr,gf.si,gf.m):"";
  const go=rows.find(r=>r.k==="grooveFilter"&&r.m.to>r.m.from), txo=go?motionMoveText(tr,go.si,go.m):"";
  must("a move back home says so, not x10.00", motionMoveSize(go.m)==="open"&&txo.indexOf("back to fully open")>0, motionMoveSize(go.m)+" | "+txo);
  must("a hover says what the groove close does, where and how much", /the whole groove closes: .0\\.1\\d?, over bars 17.24 of the groove/.test(txt)||(txt.indexOf("the whole groove closes")===0&&txt.indexOf("of the groove")>0), txt);
  const cg=rows.find(r=>/Gain$/.test(r.k)), tg=cg?motionMoveText(tr,cg.si,cg.m):"";   // any level move (v1.472: this record's chord level is no longer drawn)
  must("a level move is said in decibels", /[+-][0-9]+[.][0-9] dB/.test(tg), tg);   // +4.7 until v1.460 widened the level moves to +6 dB
  const ks=Object.keys(MOTION_KINDS).filter(k=>!MOTION_LABEL[k]||!MOTION_SAY[k]);
  must("every motion kind the planner knows has a label and words", ks.length===0, ks.join(", "));
  if(fails){ console.log(fails+" failed"); process.exit(1); }
  console.log("  every check passed"); process.exit(0);
})();`);
