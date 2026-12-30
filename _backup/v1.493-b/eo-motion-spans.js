require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.493 -- SEGMENT MOTION AS LONG AS ITS SECTION (by request, of a rominimal record, seed 617601908: "there are large
   sections that have no segment motions, e.g. the build section stays static most of the time ... make the segment
   motion longer, when the section is longer"). Since v1.450 a move was a phrase of 8 or 16 bars against an edge of its
   section, whatever the section's length; the reported record's 64-bar build moved in its last 16 bars only, its 64-bar
   groove in its first 16 and last 16, its 80-bar peak in its first 16 and last 8. A move is still whole phrases against
   an edge, now as long as its section allows (motionSpan):
     1  the reported record: its groove, build, peak and second peak move in every bar (v1.492: 48 of its build's 64
        bars held still);
     2  over records of every style, at the MOTION default: a section that moves has a move under way in nearly every
        bar, a build too, and hardly a section holds still for 16 bars;
     3  every move is still whole phrases against an edge, every build move arrives at the drop, and a build's first
        move rises over the whole build;
     4  only where the moves sit has changed: with MOTION_SPANS.long off every move is v1.492's, kind, size, rank and
        curve the same, and on, only its start and end differ. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(74)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  state.motionAmt=MOTION_AMT_DEFAULT;
  const moving=m=>Math.abs(Math.log2(m.to/m.from))>.05;
  const stillBars=ms=>{ const mv=(ms.motions||[]).filter(moving); let n=0; for(let b=0;b<ms.bars;b++){ const rel=(b+.5)/ms.bars; if(!mv.some(m=>rel>=m.start&&rel<m.end)) n++; } return n; };

  console.log('1  the reported record (rominimal, seed 617601908)');
  { const CODE='eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjo2MTc2MDE5MDgsInN0eWxlIjoicm9taW5pbWFsIiwiYnBtIjoxMjQsImNhbWVsb3QiOjksImVuZXJneSI6MywicHJvZHVjZXJJZHgiOjAsInBlcnNvbmFJZHgiOjB9LCJyb29tIjp7ImJyZWFrIjoiZW1wdHkiLCJzcGVlY2giOiJmdWxsIiwidm94IjoiZnVsbCIsInNwb2tlbiI6ImZ1bGwifSwiY29tcGFyaXNvbiI6eyJraW5kIjoicGhyYXNlIiwiaW5kZXgiOjEsImNvdW50Ijo0fSwiYmFzZU9wdGlvbnMiOnsic3RyYXRlZ3kiOiJwZXJzaXN0ZW50IiwiZW5kaW5nIjoiY29sb3IifSwib3B0aW9ucyI6eyJzdHJhdGVneSI6InBlcnNpc3RlbnQiLCJlbmRpbmciOiJjb2xvciJ9fSwic291cmNlcyI6eyJ2b3giOnsibmFtZSI6IkFOXzEyNWJwbV9TcG9rZW4gd29yZCAyMSAtIEJtLndhdiIsImtpbmQiOiJzcG9rZW4iLCJyYXRlIjoxLCJtYXRjaGVkIjp0cnVlfSwiYW1iaWVuY2UiOiIwNC1EYXJrLUFtYmllbnQtU291bmQtRWZmZWN0LndhdiIsImtpdCI6eyJuYW1lIjoiQW5hbG9nIFBlcmN1c3Npb24iLCJwaWNrcyI6eyJjbGFwIjoiQW5hbG9nIFBlcmN1c3Npb24vQ2xhcF9BbmFsb2dfVENfMTEud2F2IiwiaGF0IjoiQW5hbG9nIFBlcmN1c3Npb24vSGlIYXRfQW5hbG9nX1JXXzE1LndhdiIsImtpY2siOiJBbmFsb2cgUGVyY3Vzc2lvbi9LaWNrX1N1Yl9SV183LndhdiIsInBlcmMiOiJBbmFsb2cgUGVyY3Vzc2lvbi9QZXJjX0FuYWxvZ19SV185LndhdiIsInNuYXJlIjoiQW5hbG9nIFBlcmN1c3Npb24vU25hcmVfQW5hbG9nX1JXXzEwLndhdiJ9fSwic3BlZWNoIjpudWxsLCJicmVhayI6bnVsbH0sImNvcnB1cyI6Ijc4anMifQ';
    const rec=JSON.parse(Buffer.from(CODE,'base64').toString());
    const plan=on=>{ MOTION_SPANS.long=on; const t=composeTrack({musicRecipe:rec}); return {t,M:musicMotionPlan(t)}; };
    const A=plan(false), B=plan(true); MOTION_SPANS.long=true;
    const bi=B.t.sections.findIndex(s=>s.n==='build'), body=B.t.sections.map((s,i)=>i).filter(i=>/^(groove|build|peak)/.test(B.t.sections[i].n));
    must('1  its build moves from its first bar to its last', bi>=0&&stillBars(B.M[bi])===0, B.t.sections[bi].b+' bars, '+stillBars(B.M[bi])+' still (v1.492: '+stillBars(A.M[bi])+')');
    const first=(B.M[bi].motions||[]).find(m=>m.rank===0);
    must('1  ... its first move rising over the whole build', !!first&&first.start===0&&first.end===1&&first.to>first.from, first?first.kind+' x'+(first.to/first.from).toFixed(2)+' over bars 0-'+B.t.sections[bi].b:'none');
    must('1  and every groove and peak of it moves in every bar', body.every(i=>stillBars(B.M[i])===0), body.map(i=>B.t.sections[i].n+' '+stillBars(B.M[i])+'/'+B.t.sections[i].b+' (was '+stillBars(A.M[i])+')').join(', ')); }

  console.log('');
  console.log('2  over records of every style, at the MOTION default');
  const ST=Object.keys(STYLES), recs=[];
  for(let i=0;i<324;i++){ const st=ST[i%ST.length]; recs.push({i,st,spec:{seed:(i*2654435761+11)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(i%6)}}); }
  const census=on=>{ MOTION_SPANS.long=on; let still=0, bars=0, bS=0, bB=0, long16=0, secs=0; const T=[];
    for(const r of recs){ const t=composeTrack(r.spec), M=musicMotionPlan(t); T.push(t);
      M.forEach((ms,j)=>{ if(!(ms.motions||[]).some(m=>!m.home&&!m.reveal&&moving(m))) return; secs++;
        const s9=stillBars(ms); still+=s9; bars+=ms.bars; if(ms.purpose==='build'||/^build/.test(t.sections[j].n)){ bS+=s9; bB+=ms.bars; }
        const mv=(ms.motions||[]).filter(moving); let run=0, mx=0; for(let b=0;b<ms.bars;b++){ const rel=(b+.5)/ms.bars; if(!mv.some(m=>rel>=m.start&&rel<m.end)){ run++; mx=Math.max(mx,run); } else run=0; } if(mx>=16) long16++; }); }
    return {still,bars,bS,bB,long16,secs,T}; };
  const C0=census(false), C1=census(true); MOTION_SPANS.long=true;
  const pc=(a,b)=>(100*a/Math.max(1,b)).toFixed(1)+'%';
  must('2  a section that moves has a move under way in nearly every bar', C1.still/C1.bars<.01, pc(C1.still,C1.bars)+' of '+C1.bars+' bars without one (v1.492: '+pc(C0.still,C0.bars)+')');
  must('2  ... a build too', C1.bS/C1.bB<.03, pc(C1.bS,C1.bB)+' of '+C1.bB+' build bars (v1.492: '+pc(C0.bS,C0.bB)+')');
  must('2  ... and hardly a section holds still for 16 bars', C1.long16<=Math.max(2,C0.long16/8), C1.long16+' of '+C1.secs+' sections (v1.492: '+C0.long16+')');

  console.log('');
  console.log('3  whole phrases, against an edge');
  { let n=0, ph=0, edge=0, bMv=0, bEnd=0, bWhole=0, bN=0;
    for(const t of C1.T){ t.music.motion.sections.forEach((ms,j)=>{ const isB=ms.purpose==='build'||/^build/.test(t.sections[j].n);
      for(const m of ms.motions||[]){ n++; const L=(m.end-m.start)*ms.bars; if((L>=8-1e-6&&Math.abs(L/8-Math.round(L/8))<1e-6)||(ms.bars<8&&Math.abs(L-ms.bars)<1e-6)) ph++; if(m.start===0||m.end===1) edge++;
        if(isB&&!m.home){ bMv++; if(m.end===1) bEnd++; } }
      const f=isB&&ms.bars%8===0&&(ms.motions||[]).find(m=>m.rank===0&&!m.home); if(f){ bN++; if(f.start===0&&f.end===1) bWhole++; } }); }
    must('3  every move whole phrases, against an edge of its section', ph===n&&edge===n, ph+' and '+edge+' of '+n);
    must('3  every build move arrives at the drop', bEnd===bMv, bEnd+' of '+bMv);
    must('3  a build\\u2019s first move rises over the whole build', bN>50&&bWhole===bN, bWhole+' of '+bN+' builds of whole phrases'); }

  console.log('');
  console.log('4  only where the moves sit has changed');
  { let same=0, n=0, v492=0, nV=0; const key=m=>[m.kind,m.from,m.to,m.rank,m.curve,m.grp||'',!!m.home,!!m.reveal].join('|');
    for(let k=0;k<C1.T.length;k++){ const a=C0.T[k].music.motion.sections, b=C1.T[k].music.motion.sections;
      for(let j=0;j<a.length;j++){ n++; if(JSON.stringify((a[j].motions||[]).map(key))===JSON.stringify((b[j].motions||[]).map(key))) same++;
        for(const m of a[j].motions||[]){ if(m.home||m.reveal) continue; nV++; const L=(m.end-m.start)*a[j].bars; if(Math.abs(L-8)<1e-6||Math.abs(L-16)<1e-6||Math.abs(L-a[j].bars)<1e-6) v492++; } } }
    must('4  every section\\u2019s moves the same kinds, sizes, ranks and curves', same===n, same+' of '+n+' sections');
    must('4  ... and with the switch off, v1.492\\u2019s spans: 8 or 16 bars', v492===nV, v492+' of '+nV+' moves'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
