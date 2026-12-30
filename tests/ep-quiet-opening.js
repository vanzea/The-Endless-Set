require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.494 -- THE QUIET OPENING IS SET IN FRONT OF THE RECORD, NOT INTO IT (by report, of a night's first record, deep
   minimal, seed 1850537049: "there is a segment motion in the intro on the chords track, while the chord track doesn't
   play in the intro"). About seven nights in ten open on sixteen bars of ambience: startNight put a prelude in front of
   the record after it was composed, and everything the record had planned by the bar stayed where it was planned -- the
   segment motion, the music layer's sections, the consequential edits, the gear change, the harmony's cycle, the theme's
   windows -- so it all played sixteen bars early. graftPrelude moves the record's timeline with the prelude:
     1  the reported record: its chords' reveal sits over its intro, after the prelude, where the chords play; through
        the prelude the chords' tone holds where the reveal starts, and nothing moves;
     2  over records of every style, a record set behind a prelude plays its own plan bar for bar: at bar b+16 every
        motion value, the music layer's frame, the harmony, the theme, the edits and the phrase windows are what they are
        at bar b without one; through the prelude nothing moves and nothing is planned;
     3  the control: the old graft (the prelude put in front and nothing else moved) fails the same comparison;
     4  through the scheduler, the record behind a prelude plays the events it plays without one, step for step from its
        own first bar: the loops that do not divide sixteen bars (an odd percussion length, the modular's register, the
        odd cycle), the bar's and the step's random draws, the build's roll and the DJ's hands (no jam ride, gesture or
        throw in the record's own first 8 bars) all count from the record's own first bar. The night's own clocks (a
        throw's spacing, a shot's) are reset between the runs: they belong to the night, not to the record. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(74)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  state.motionAmt=MOTION_AMT_DEFAULT;
  const N=16;
  /* the graft as it was until v1.494: the prelude in front, the bounds and the length, nothing else */
  const oldGraft=tr=>{ tr.sections.unshift({n:"prelude",b:N,m:{k:0,h:0,o:0,c:0,p:0,bs:0,ch:0},e:1,f:.4}); if(tr.speech) tr.speech.secs.push("prelude");
    tr.totalBars+=N; tr.bounds=[]; let acc=0; tr.sections.forEach((sc,i)=>{ if(i>0) tr.bounds.push({bar:acc,from:tr.sections[i-1],to:sc}); acc+=sc.b; }); return tr; };

  console.log('1  the reported record (deep minimal, seed 1850537049, the night\\u2019s opener)');
  { const CODE='TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxODUwNTM3MDQ5LCJzdHlsZSI6ImRlZXAgbWluaW1hbCIsImJwbSI6MTI0LCJjYW1lbG90Ijo4LCJlbmVyZ3kiOjQsInByb2R1Y2VySWR4IjowLCJwZXJzb25hSWR4IjowLCJzcGVlY2hCb29zdCI6dHJ1ZX0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fSwic291cmNlcyI6eyJicmVhayI6bnVsbCwia2l0Ijp7Im5hbWUiOiJBbmFsb2cgUGVyY3Vzc2lvbiIsInBpY2tzIjp7ImNsYXAiOiJBbmFsb2cgUGVyY3Vzc2lvbi9DbGFwX0FuYWxvZ19UQ18yLndhdiIsImhhdCI6IkFuYWxvZyBQZXJjdXNzaW9uL0hpSGF0X0FuYWxvZ19SV18xMC53YXYiLCJraWNrIjoiQW5hbG9nIFBlcmN1c3Npb24vS2lja19BbmFsb2dfVENfOC53YXYiLCJwZXJjIjoiQW5hbG9nIFBlcmN1c3Npb24vUGVyY19BbmFsb2dfUldfNi53YXYiLCJzbmFyZSI6IkFuYWxvZyBQZXJjdXNzaW9uL1NuYXJlX0FuYWxvZ19SV18zLndhdiJ9fSwic3BlZWNoIjoiV2luc3RvbiBDaHVyY2hpbGwgLSBGaW5lc3QgSG91ci53YXYiLCJhbWJpZW5jZSI6IlJlYyAwMy53YXYifSwiY29ycHVzIjoiNzhqcyJ9';
    const spec=parseTrackCode(CODE), A=composeTrack(spec), B=graftPrelude(composeTrack(spec),N), O=oldGraft(composeTrack(spec));
    const intro=B.sections.findIndex(s=>s.n==='intro'), iStart=B.sections.slice(0,intro).reduce((a,s)=>a+s.b,0), iLen=B.sections[intro].b;
    const MB=musicMotionPlan(B), MO=musicMotionPlan(O);
    const rev=ms=>(ms.motions||[]).find(m=>m.reveal), span=(ms,m)=>[ms.start+m.start*ms.bars,ms.start+m.end*ms.bars];
    const rb=MB.find(ms=>rev(ms)), ro=MO.find(ms=>rev(ms)), sb=rb?span(rb,rev(rb)):null, so=ro?span(ro,rev(ro)):null;
    must('1  the chords\\u2019 reveal opens over the intro, after the prelude', !!sb&&rev(rb).kind==='chordFilter'&&sb[0]>=iStart&&sb[1]<=iStart+iLen&&B.sections[intro].m.ch===1,
      sb?'bars '+sb[0]+'-'+sb[1]+', the intro at '+iStart+'-'+(iStart+iLen)+' (until v1.494: bars '+so[0]+'-'+so[1]+', under the prelude, where the chords do not play)':'none');
    const pre=[...Array(N).keys()].map(b=>musicMotionValue(B,b,'chordFilter')), first=musicMotionValue(A,0,'chordFilter');
    must('1  ... through the prelude the chords\\u2019 tone holds where the reveal starts', pre.every(v=>Math.abs(v-first)<1e-9), 'x'+pre[0].toFixed(2)+' in every bar of the prelude (the record\\u2019s first bar: x'+first.toFixed(2)+')');
    const moving=[...Array(N).keys()].filter(b=>Object.keys(MOTION_KINDS).some(k=>musicLaneRampingAt(B,b,[MOTION_KINDS[k].lane]))).length;
    must('1  ... and nothing ramps there', moving===0, moving+' of '+N+' bars with a move under way');
    const end=musicMotionValue(B,iStart+iLen-1,'chordFilter'), mid=musicMotionValue(B,iStart+Math.round(iLen*.75),'chordFilter');
    must('1  the chords open in the intro and are home by its end', mid>pre[0]*1.5&&end>.9, 'x'+pre[0].toFixed(2)+' -> x'+mid.toFixed(2)+' (bar '+(iStart+Math.round(iLen*.75))+') -> x'+end.toFixed(2)+' (bar '+(iStart+iLen-1)+')'); }

  console.log('');
  console.log('2  over records of every style, a record behind a prelude plays its own plan');
  const ST=Object.keys(STYLES), keys=Object.keys(MOTION_KINDS);
  const frame=(t,b)=>{ const f=musicalFrame(t,b,0,sectionAt(t,b)); return f?[f.owner,f.theme,f.active,f.echo,f.interrupt,f.incomplete,f.supportGain,+(f.filter||1).toFixed(6),f.phraseBar,f.cycle,f.generic].join('|'):''; };
  const harm=(t,b)=>{ const h=harmAt(t,b), h2=harmAtStep(t,b,14); return [h.o,h.mj,h.sh,h.f,h2.o,h2.f,h2.sh].join('|'); };
  const theme=(t,b)=>JSON.stringify(themeAt(t,b,sectionAt(t,b)));
  const edit=(t,b)=>!!(t.consequential||[]).some(e=>e.bar===b);
  const compare=(graft,recs)=>{ const bad9={motion:0,frame:0,harm:0,theme:0,edit:0,phrase:0,ramp:0}, rec9={}; let bars=0, preMoves=0, prePlans=0;
    for(const sp of recs){ const A=composeTrack(sp), B=graft(composeTrack(sp)); let hit=false;
      for(let b=0;b<A.totalBars;b++){ const c=b+N; bars++;
        for(const k of keys) if(Math.abs(musicMotionValue(A,b,k)-musicMotionValue(B,c,k))>1e-9){ bad9.motion++; hit=true; break; }
        if(frame(A,b)!==frame(B,c)){ bad9.frame++; hit=true; }
        if(harm(A,b)!==harm(B,c)){ bad9.harm++; hit=true; }
        if(theme(A,b)!==theme(B,c)){ bad9.theme++; hit=true; }
        if(edit(A,b)!==edit(B,c)){ bad9.edit++; hit=true; }
        if(phraseAt(A,b,8).w!==phraseAt(B,c,8).w||phraseAt(A,b,16).w!==phraseAt(B,c,16).w){ bad9.phrase++; hit=true; }
        if(musicLaneRampingAt(A,b,['ch','grv','pad','bs','h','p','k','arp','vox'])!==musicLaneRampingAt(B,c,['ch','grv','pad','bs','h','p','k','arp','vox'])){ bad9.ramp++; hit=true; } }
      for(let b=0;b<N;b++){ if(keys.some(k=>Math.abs(musicMotionValue(B,b,k)-musicMotionValue(A,0,k))>1e-9)) preMoves++; if(edit(B,b)||themeAt(B,b,sectionAt(B,b))) prePlans++; }
      if(hit) rec9[sp.style]=(rec9[sp.style]||0)+1; }
    return {bad9,bars,preMoves,prePlans,recs:Object.values(rec9).reduce((a,b)=>a+b,0)}; };
  const recs=[]; for(let i=0;i<108;i++){ const st=ST[i%ST.length]; recs.push({seed:(i*2654435761+19)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(i%6)}); }
  const R=compare(t=>graftPrelude(t,N),recs), Q=compare(oldGraft,recs);
  const all=o=>Object.values(o).reduce((a,b)=>a+b,0), say=o=>Object.entries(o).filter(([k,v])=>v).map(([k,v])=>k+' '+v).join(', ')||'none';
  must('2  every motion value at bar b+16 what it is at bar b', R.bad9.motion===0&&R.bad9.ramp===0, R.bad9.motion+' of '+R.bars+' bars differ, over '+recs.length+' records ('+R.bad9.ramp+' ramping differently)');
  must('2  ... the music layer\\u2019s frame, the harmony, the theme and the edits', R.bad9.frame===0&&R.bad9.harm===0&&R.bad9.theme===0&&R.bad9.edit===0, say({frame:R.bad9.frame,harmony:R.bad9.harm,theme:R.bad9.theme,edits:R.bad9.edit}));
  must('2  ... and the phrase windows', R.bad9.phrase===0, R.bad9.phrase+' bars');
  must('2  through the prelude nothing moves and nothing is planned', R.preMoves===0&&R.prePlans===0, R.preMoves+' bars off the record\\u2019s first, '+R.prePlans+' with an edit or a theme');

  console.log('');
  console.log('3  the control: the graft as it was');
  must('3  the old graft fails the same comparison', Q.recs>recs.length/2&&all(Q.bad9)>0, Q.recs+' of '+recs.length+' records out of step: '+say(Q.bad9)+' (bars)');

  console.log('');
  console.log('4  through the scheduler, the record\u2019s own events');
  { global.setTimeout=()=>0; if(!decks[0]){ initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); }
    let LOG=null; const REC=(name,args)=>{ if(!LOG) return; const d=decks[0], desc=MUSIC_VOICES[name]||{}; const a=[];
      for(let i=0;i<args.length;i++){ const x=args[i]; if(i===desc.p) a.push(Array.isArray(x)?x.map(y=>+(+y).toFixed(2)).join(','):(typeof x==='number'?+x.toFixed(2):'o')); }
      LOG.push(recStep(d.track,d.step)+' '+name+' '+a.join(' ')); };
    globalThis.__REC9=REC;
    for(const n of Object.keys(MUSIC_VOICES)) eval('if(typeof '+n+'==="function"){ const f9='+n+'; '+n+'=function(){ __REC9("'+n+'",arguments); return f9.apply(this,arguments); }; }');
    /* until the record's own step BARS*16: a quiet opening with no ambience to play is cut short at its tenth bar (the
       prelude safety, which the harness meets: it has no sample library), so the steps are counted, not the calls */
    const BARS=64, run=(t,off)=>{ off=off||0; LOG=[]; state.throwUntil=0; state.shotBusyUntil=0; const d=decks[0]; loadDeck(0,t); transport.running=true; transport.bpm=t.bpm; const sd=60/t.bpm/4; d.step=0;
      for(let k=0;k<(N+BARS)*32&&recStep(t,d.step)-off<BARS*16;k++){ try{ scheduleDeckStep(d,AC.currentTime+k*sd,sd); }catch(e){ d.step++; } } const L=LOG; LOG=null;
      return L.map(x=>{ const q=x.split(' '); q[0]=String(+q[0]-off); return q.join(' '); }).filter(x=>+x.split(' ')[0]>=0&&+x.split(' ')[0]<BARS*16); };
    const grp=L=>{ const G={}; for(const x of L){ const k=x.split(' ')[0]; (G[k]=G[k]||[]).push(x); } for(const k in G) G[k].sort(); return G; };
    const diffSteps=(LA,LB)=>{ const GA=grp(LA), GB=grp(LB); let n9=0; for(const k of new Set([...Object.keys(GA),...Object.keys(GB)])) if(JSON.stringify(GA[k]||[])!==JSON.stringify(GB[k]||[])) n9++; return n9; };
    let same=0, sameOld=0, dSteps=0, dOld=0, n=0, events=0;
    for(let i=0;i<6;i++){ const st=ST[(i*9)%ST.length]; const sp={seed:(i*2654435761+23)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(i%6),producerIdx:i%5,personaIdx:i%3};
      /* all three composed before any plays: a night that has played reads differently to a spec it has to complete */
      const TA=composeTrack(sp), TB=graftPrelude(composeTrack(sp),N), TO=oldGraft(composeTrack(sp));
      const LA=run(TA), LB=run(TB), LO=run(TO,16*N);   /* the old graft kept no count of its own: the record starts at the deck's step 256 */
      const d9=diffSteps(LA,LB), o9=diffSteps(LA,LO);
      n++; events+=LA.length; if(!d9) same++; dSteps+=d9; if(!o9) sameOld++; dOld+=o9; }
    must('4  every record\u2019s events, step for step from its own first bar', same===n, same+' of '+n+' records the same in every step of their first '+BARS+' bars ('+events+' events; '+dSteps+' steps differ)');
    must('4  ... and with the old graft not', sameOld===0&&dOld>dSteps*10, sameOld+' of '+n+' the same, '+dOld+' steps differ'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
