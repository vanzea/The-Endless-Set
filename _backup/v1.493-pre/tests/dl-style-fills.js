require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE STYLE'S FILLS AND ITS BUILD (review-v1.488.md, H27 and Y5).
   What was wrong, at v1.489 (24 records a style): every non-precise style played the same phrase-end fill -- the 909
   snare where the record has one and the percussion's accent where the section has percussion, on two or three of
   steps 13-15 of every phrase's last bar: 46 of 53 styles, dub techno on 237 of its 399 phrase ends, ambient techno on
   250 of 406, pop ambient on 135 of 137, the three whose turnaround odds are 0. And every rising boundary drew the 909
   snare roll three times in five whatever the style's snare: dub techno rolled into 38 of its 68 rising boundaries
   (snare odds .02), ambient techno into 41 of 68 (snare odds 0). No style had a fill of its own, and nothing built.
   Now FILL_W says, per style, how often the drum fill plays (p), which fills of its own the style plays (own), and
   whether it builds with a roll; STYLE_FILLS switches the taste half -- the own fills and the roll -- off:
     1  the drum fill follows the style: never in dub techno, ambient techno or pop ambient, at about the style's odds
        in the minimal and dub wing, and where it always played in a style with no entry;
     2  the 909 roll into a rising boundary only where the style's snare odds are at least .1;
     3  the style's own fills, played through the scheduler: the dub throw, the kick drop, the hat roll, the clap flam;
     4  the build rolls: trance, progressive house, rave hardcore, big room and hard techno roll the snare over the last
        8 or 16 bars before a peak, accelerating and rising;
     5  the switch: STYLE_FILLS off, every fill is the drum fill and nothing rolls, and every other draw of the bar is
        the same either way (the fills draw from streams of their own). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const ST=Object.keys(STYLES), HAVE=typeof STYLE_FILLS!=='undefined';
  const spec=(i,st)=>({seed:((i*2654435761)+7+7919*ST.indexOf(st))>>>0,style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(i%6),producerIdx:i%5,personaIdx:i%3});
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  const VOICES=['play303','playArpNote','playBass','playBreakSlice','playBreath','playChord','playClap','playCrash','playHClap909','playHat','playImpact','playKitHit','playKitKick','playLowTom','playPadChord','playPadFoundation','playPerc','playPerc2','playPerc3','playResampled','playRevCym','playRide909','playRiser','playRumbleExciter','playSnare909','playSubLayer','playVoxMelNote','playVoxChop','playStabLead','playKick','chordHit','resamplePerformance','kickPrepare','duckForTrack','duckRumble','commissionNext','doRewind','echoThrow'];
  const quiet=(over,fn)=>{ const keep={}; for(const k of VOICES){ keep[k]=eval(k); const f=over[k]||function(){ return null; }; eval(k+'=f'); }
    try{ return fn(); } finally{ for(const k of VOICES){ const f=keep[k]; eval(k+'=f'); } } };
  let D9=null, W9=0, SD9=0;
  const play=tr=>{ const d=decks[0]; D9=d; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; state.inTransition=false; state.queued=null; d.xGain=1; d.step=0;
    const sd=60/tr.bpm/4; SD9=sd;
    for(let k=0;k<tr.totalBars*16;k++){ W9=AC.currentTime+.05; try{ scheduleDeckStep(d,W9,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%64===63) fireEnded(); }
    AC.currentTime+=4; fireEnded(); prune(); };
  const isRising=(tr,bar)=>tr.bounds&&tr.bounds.some(b=>b.bar===bar+1&&b.to.e>b.from.e);

  console.log('1  the drum fill follows the style');
  const drum={};
  for(const st of ['dub techno','ambient techno','pop ambient','hypnotic techno','minimal 909','deep minimal','hypnagogic techno','uk garage','dubstep 140','IDM','gqom']){
    const A={ends:0,drum:0,own:0,fillBars:0,snareBars:0};
    for(let i=0;i<16;i++){ const tr=composeTrack(spec(i,st));
      for(let bar=0;bar<tr.totalBars;bar++){ const sec=sectionAt(tr,bar); if(!sec) continue; const M=barMutations(tr,bar), CE=tr.consequential&&tr.consequential.some(e=>e.bar===bar);
        const drums=sec.m.k||sec.m.p||sec.m.c||sec.m.h; if(phraseAt(tr,bar).last&&drums) A.ends++;
        if(CE||!M.fill) continue; A.fillBars++; const kind=M.fillType===undefined?'snare':M.fillType; if(kind==='snare') A.snareBars++; else A.own++;
        if(kind==='snare'&&M.fillSteps.length&&((tr.snare&&sec.m.c)||sec.m.p)) A.drum++; } }
    drum[st]=A; }
  { const z=['dub techno','ambient techno','pop ambient'];
    must('1  no drum fill in dub techno, ambient techno or pop ambient', z.every(s=>drum[s].drum===0), z.map(s=>s+' '+drum[s].drum+' of '+drum[s].ends).join(', ')+' phrase ends (v1.489: 237 of 399, 250 of 406, 135 of 137 over 24 records)');
    const w={'hypnotic techno':.25,'minimal 909':.35,'deep minimal':.4,'hypnagogic techno':.25};
    const over=Object.keys(w).filter(s=>drum[s].drum/Math.max(1,drum[s].ends)>w[s]+.12);
    must('1  ... and about its odds in the minimal and dub wing', over.length===0, Object.keys(w).map(s=>s+' '+Math.round(100*drum[s].drum/Math.max(1,drum[s].ends))+'% (p '+w[s]+')').join(', ')+' (v1.489: 55-65%)');
    const dflt=['uk garage','dubstep 140','IDM','gqom'];
    must('1  a style with no entry plays the drum fill wherever it played', dflt.every(s=>drum[s].own===0&&drum[s].snareBars===drum[s].fillBars&&drum[s].drum>0), dflt.map(s=>s+' '+drum[s].drum).join(', ')+' drum fills, none of another kind'); }

  console.log('');
  console.log('2  the 909 roll into a rising boundary where the style has a snare');
  { const R={}; for(const st of ST){ const A={rising:0,roll:0};
      for(let i=0;i<8;i++){ const tr=composeTrack(spec(i,st));
        for(let bar=0;bar<tr.totalBars;bar++){ if(!isRising(tr,bar)) continue; const sec=sectionAt(tr,bar), M=barMutations(tr,bar); if(!sec||!sec.m.k||!M.bigFill) continue; A.rising++; if(M.fillKind==='short'||M.fillKind==='long') A.roll++; } }
      R[st]=A; }
    const low=ST.filter(s=>STYLES[s].snare<.1), hi=ST.filter(s=>STYLES[s].snare>=.1&&!STYLES[s].precise&&R[s].rising>=10);
    const lowRolls=low.reduce((a,s)=>a+R[s].roll,0), lowRising=low.reduce((a,s)=>a+R[s].rising,0);
    must('2  none where the style\\u2019s snare odds are under .1', lowRolls===0&&lowRising>40, lowRolls+' rolls into '+lowRising+' rising boundaries of '+low.join(', ')+' (v1.489: three in five)');
    const hiR=hi.reduce((a,s)=>a+R[s].roll,0)/Math.max(1,hi.reduce((a,s)=>a+R[s].rising,0));
    must('2  ... and three in five, as before, where it has one', hiR>.45&&hiR<.75, Math.round(100*hiR)+'% of the rising boundaries of '+hi.length+' styles'); }

  console.log('');
  console.log('3  the style\\u2019s own fills, played');
  { let throws=0, dubBars=0;
    quiet({echoThrow:function(d,t,tr9,th){ if(th&&th.fill) throws++; }},()=>{
      for(let i=0;i<6;i++){ const tr=composeTrack(spec(i,'dub techno')); for(let b=0;b<tr.totalBars;b++){ const M=barMutations(tr,b), sec=sectionAt(tr,b); if(M.fill&&M.fillType==='echo'&&(sec.m.k||sec.m.p)) dubBars++; } play(tr); } });
    must('3  dub techno throws a hit into the echo on its phrase ends', throws>=6&&throws<=dubBars, throws+' throws on '+dubBars+' echo-fill bars of 6 records (v1.489: none)'); }
  { let dropBars=0, kicksIn=0, rollBars=0, halfHats=0, step=0;
    quiet({playKick:function(){ const M=D9.barCache, s=D9.step%16; if(M&&M.fill&&M.fillType==='kickdrop'&&!M.turn&&s>=8) kicksIn++; },
           playHat:function(o,t){ const M=D9.barCache, s=D9.step%16; if(M&&M.fill&&M.fillType==='hatroll'&&s>=12){ const f=(t-W9)/SD9; if(f>.4&&f<.6) halfHats++; } return null; }},()=>{
      for(let i=0;i<8;i++){ const tr=composeTrack(spec(i,'hard techno'));
        for(let b=0;b<tr.totalBars;b++){ const M=barMutations(tr,b), sec=sectionAt(tr,b); if(M.fill&&M.fillType==='kickdrop'&&sec.m.k&&!M.turn) dropBars++; if(M.fill&&M.fillType==='hatroll'&&sec.m.h) rollBars++; }
        play(tr); } });
    must('3  techno drops its kick for the phrase\\u2019s last two beats', dropBars>=8&&kicksIn===0, dropBars+' kick-drop bars on 8 hard techno records, '+kicksIn+' kicks in their last two beats (v1.489: none drawn)');
    must('3  ... or rolls the closed hat in 32nds across beat four', rollBars>=8&&halfHats>=rollBars*3, rollBars+' hat-roll bars, '+halfHats+' hats on the half steps'); }
  { let flamBars=0, flams=0, last=[], at=-1;
    quiet({playClap:function(o,t){ const M=D9.barCache, s=D9.step%16; if(M&&M.fill&&M.fillType==='flam'&&s===12){ if(D9.step!==at){ at=D9.step; last=[]; } last.push(t); if(last.length===2){ const g=(last[1]-last[0])*1000; if(g>15&&g<30) flams++; } } }},()=>{
      for(const st of ['tech house','soul house','filter house']) for(let i=0;i<5;i++){ const tr=composeTrack(spec(i,st));
        for(let b=0;b<tr.totalBars;b++){ const M=barMutations(tr,b), sec=sectionAt(tr,b); if(M.fill&&M.fillType==='flam'&&sec.m.c) flamBars++; }
        play(tr); }
    });
    must('3  house flams the clap on beat four', flamBars>=6&&flams>=flamBars*.9, flams+' flams, a grace and the clap 20 ms apart, on '+flamBars+' flam bars of 15 house records (v1.489: none drawn)'); }

  console.log('');
  console.log('4  the build rolls');
  { const out=[]; let ok=true, recsWith=0, recs=0;
    for(const st of ['trance','progressive house','rave hardcore','big room techno','hard techno']){
      const per={first:0,last:0,nF:0,nL:0,vF:0,vL:0,recs:0,rolled:0};
      quiet({playSnare909:function(o,t,v,vc){ const M=D9.barCache; if(!M||!(M.roll>0)||!vc||vc.mode!=='tight') return; if(M.roll===M.rollLen){ per.first++; per.vF+=v; } if(M.roll===1){ per.last++; per.vL+=v; } }},()=>{
        for(let i=0;i<4;i++){ const tr=composeTrack(spec(i,st)); per.recs++; recs++;
          let firstBars=0, lastBars=0; for(let b=0;b<tr.totalBars;b++){ const M=barMutations(tr,b); if(M.roll>0&&M.roll===M.rollLen) firstBars++; if(M.roll===1) lastBars++; }
          per.nF+=firstBars; per.nL+=lastBars; if(lastBars){ per.rolled++; recsWith++; } play(tr); } });
      const hF=per.first/Math.max(1,per.nF), hL=per.last/Math.max(1,per.nL), vF=per.vF/Math.max(1,per.first), vL=per.vL/Math.max(1,per.last);
      if(!(per.rolled>=2&&hL>=hF*3&&vL>vF+.2)) ok=false;
      out.push(st+' '+per.rolled+'/4 records, '+hF.toFixed(1)+' then '+hL.toFixed(1)+' hits a bar, velocity '+vF.toFixed(2)+' to '+vL.toFixed(2)); }
    must('4  they roll over the bars before a peak, faster and louder', ok, out.join('; ')+' (v1.489: a 2-bar riser)'); }

  console.log('');
  console.log('5  the switch, and the bar\\u2019s other draws');
  if(!HAVE) must('5  STYLE_FILLS exists', false, 'no switch');
  else { const keepK=STYLE_FILLS.kinds, keepR=STYLE_FILLS.roll; let bars=0, notDrum=0, rolled=0, moved=0, sameFill=0, nFill=0;
    const sig=M=>JSON.stringify([M.ghostStep,M.dropHatBar,M.fillKind,M.fillSteps,M.stabSkip,M.fillVc,M.turn,M.bigFill]);
    try{ for(const st of ['hard techno','tech house','trance']) for(let i=0;i<6;i++){ const tr=composeTrack(spec(i,st));
        for(let b=0;b<tr.totalBars;b++){ STYLE_FILLS.kinds=true; STYLE_FILLS.roll=true; const on=barMutations(tr,b);
          STYLE_FILLS.kinds=false; STYLE_FILLS.roll=false; const off=barMutations(tr,b); bars++;
          if(off.fill&&off.fillType!=='snare') notDrum++; if(off.roll>0) rolled++; if(sig(on)!==sig(off)) moved++;
          if(on.fill||off.fill){ nFill++; if(!!on.fill===!!off.fill) sameFill++; } } } }
    finally{ STYLE_FILLS.kinds=keepK; STYLE_FILLS.roll=keepR; }
    must('5  off: every fill is the drum fill, and nothing rolls', bars>1000&&notDrum===0&&rolled===0, notDrum+' fills of another kind and '+rolled+' rolling bars in '+bars+' bars');
    must('5  ... on the same bars, where the style\\u2019s odds are 1', sameFill===nFill&&nFill>50, sameFill+' of '+nFill+' fill bars the same');
    must('5  and every other draw of the bar is the same either way', moved===0, moved+' bars whose other draws moved'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
