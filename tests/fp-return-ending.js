require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.508 -- THE RETURN HAS ITS CHANGED ENDING (Endless_Set_Musical_Review.md, 4). RETURN_END, on: the last bar of a theme window that RETURNS
   ends on one changed note -- the bass's last note a fifth up, the stabs' last stab in its first inversion -- and nothing else moves.
     1  a record whose theme is the bass and returns: played on against off, the only calls that differ are the last bass note of the
        last bar of each return window, and each is the off note plus seven semitones
     2  the same for a theme of stabs: the only chord hits that differ are the last stab of a return window's last bar, the lowest note an octave up
     3  the controls: a theme that is neither (chops, hooks, pads, gestures, breaks) is note for note the same on or off; a record whose theme
        never returns is the same on or off; the plan's windows are unchanged
   Fails on v1.507 (no RETURN_END).
   This suite watches the scheduler's CALLS. What is performed after the music layer's dispatch -- which can refuse a call and
   clips a 'finger' bass -- is asked in fr-performance-carries-it (v1.510). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(88)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const styles=Object.keys(STYLES); const J=JSON.stringify;
  function find(pred,max){ for(let k=0;k<1200;k++){ const sp={seed:(k*2654435761+3)>>>0,camelot:1+(k%12),bpm:118+(k%20),energy:3+(k%6),style:styles[k%styles.length],personaIdx:k%3,producerIdx:k%5};
      const t=composeTrack(sp); if(pred(t)) return sp; } return null; }
  const hasRet=t=>t.theme&&t.theme.plan.indexOf('return')>=0;
  function run(spec,on,bars){
    RETURN_END.on=on; const tr=composeTrack(spec); const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=spec.bpm;
    const stepDur=60/spec.bpm/4, bass=[], chd=[]; const pb=playBass, ch=chordHit;
    playBass=function(out,t,midi,dur,v,cut,vc){ bass.push({bar:Math.floor(d.step/16),step:d.step,midi}); return pb.apply(this,arguments); };
    chordHit=function(out,t,notes){ chd.push({bar:Math.floor(d.step/16),step:d.step,notes:notes.slice()}); return ch.apply(this,arguments); };
    try{ for(let i=0;i<bars*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*stepDur,stepDur); }catch(e){ d.step++; } } }
    finally{ playBass=pb; chordHit=ch; RETURN_END.on=true; }
    return {tr,bass,chd};
  }
  const endBars=(tr,motif,n)=>{ const out=[]; for(let b=0;b<n;b++){ const sc=sectionAt(tr,b); if(returnEndBar(tr,b,sc,motif)) out.push(b); } return out; };
  console.log('1  a bass theme that returns');
  const spB=find(t=>{ if(!(t.theme&&t.theme.motif==='bass'&&hasRet(t)&&!t.oddL&&t.voice.bass.model!=='303')) return false; const e=endBars(t,'bass',t.totalBars); return e.length>0&&e[0]<62&&!!sectionAt(t,e[0]).m.bs; });
  must('1  such a record is found', !!spB);
  if(spB){ const tr0=composeTrack(spB); const nb=Math.min(tr0.totalBars,endBars(tr0,'bass',tr0.totalBars)[0]+2); const eb=endBars(tr0,'bass',nb);
    P('plan / window / the return windows end on bars', J(tr0.theme.plan)+' / '+(tr0.theme.win||8)+' / '+J(eb));
    must('1  the plan has a return window that is played (the control)', eb.length>0, 'or everything below passes on nothing');
    const A=run(spB,true,nb), B=run(spB,false,nb);
    const offAt=new Map(B.bass.map(c=>[c.step,c])), diffs=[];
    for(const c of A.bass){ const o=offAt.get(c.step); if(!o||o.midi!==c.midi) diffs.push({c,o}); }
    const lastOfBar=(L,bar)=>L.filter(x=>x.bar===bar).reduce((m,x)=>x.step>m.step?x:m,{step:-1});
    must('1  the same number of bass notes on or off', A.bass.length===B.bass.length, A.bass.length+' / '+B.bass.length);
    must('1  every changed note is in the last bar of a return window', diffs.every(x=>eb.indexOf(x.c.bar)>=0), diffs.length+' changed');
    must('1  and is that bar\\'s last bass note, a fifth above the off note', diffs.every(x=>x.o&&x.c.step===lastOfBar(B.bass,x.c.bar).step&&x.c.midi-x.o.midi===7));
    must('1  at least one note is changed', diffs.length>0, diffs.length+' notes in '+eb.length+' bar(s)'); }
  console.log('');
  console.log('2  a stabs theme that returns');
  const spS=find(t=>{ if(!(t.theme&&t.theme.motif==='stabs'&&hasRet(t)&&t.chords&&t.chords.length)) return false; const e=endBars(t,'stabs',t.totalBars); return e.length>0&&e[0]<62&&!!sectionAt(t,e[0]).m.ch; });
  must('2  such a record is found', !!spS);
  if(spS){ const tr0=composeTrack(spS); const nb=Math.min(tr0.totalBars,endBars(tr0,'stabs',tr0.totalBars)[0]+2); const eb=endBars(tr0,'stabs',nb);
    P('plan / window / the return windows end on bars', J(tr0.theme.plan)+' / '+(tr0.theme.win||8)+' / '+J(eb));
    const A=run(spS,true,nb), B=run(spS,false,nb);
    const offAt=new Map(B.chd.map(c=>[c.step,c])), diffs=[];
    for(const c of A.chd){ const o=offAt.get(c.step); if(!o||J(o.notes)!==J(c.notes)) diffs.push({c,o}); }
    must('2  the same number of chord hits on or off', A.chd.length===B.chd.length, A.chd.length+' / '+B.chd.length);
    must('2  every changed hit is in the last bar of a return window', diffs.every(x=>eb.indexOf(x.c.bar)>=0), diffs.length+' changed');
    must('2  and is the same chord with its lowest note an octave up', diffs.every(x=>{ if(!x.o) return false; const lo=Math.min.apply(null,x.o.notes); const e=x.o.notes.map(n=>n===lo?n+12:n).sort((a,b)=>a-b); return J(e)===J(x.c.notes.slice().sort((a,b)=>a-b)); }));
    must('2  at least one hit is changed', diffs.length>0, diffs.length+' hits in '+eb.length+' bar(s)'); }
  console.log('');
  console.log('3  the controls');
  const spC=find(t=>t.theme&&(t.theme.motif==='chops'||t.theme.motif==='hook'||t.theme.motif==='gesture'||t.theme.motif==='pad')&&hasRet(t)&&t.theme.motif!=='bass');
  if(spC){ const tr0=composeTrack(spC); const nb=Math.min(tr0.totalBars,56); const A=run(spC,true,nb), B=run(spC,false,nb);
    must('3  a '+tr0.theme.motif+' theme that returns is the same note for note on or off', J(A.bass)===J(B.bass)&&J(A.chd)===J(B.chd), A.bass.length+' bass notes, '+A.chd.length+' chord hits'); }
  const spN=find(t=>t.theme&&t.theme.motif==='bass'&&!hasRet(t)&&!t.oddL);
  if(spN){ const tr0=composeTrack(spN); const nb=Math.min(tr0.totalBars,48); const A=run(spN,true,nb), B=run(spN,false,nb);
    must('3  a bass theme that never returns is the same on or off', J(A.bass)===J(B.bass), A.bass.length+' notes'); }
  const t1=composeTrack(spB||spS||spN); RETURN_END.on=false; const t2=composeTrack(spB||spS||spN); RETURN_END.on=true;
  must('3  the composed record is the same with the switch on or off (the plan, the windows, the line)', J(t1.theme.plan)===J(t2.theme.plan)&&J(t1.bass)===J(t2.bass)&&J(t1.chords)===J(t2.chords));
  console.log(bad?('\\n  '+bad+' CHECK(S) FAILED'):'\\n  every check passed'); process.exit(bad?1:0);
})()`);
