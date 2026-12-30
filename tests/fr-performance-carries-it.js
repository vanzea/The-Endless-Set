require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.510 -- WHAT THE SWITCHES OF v1.505-v1.509 DO, ASKED OF THE PERFORMANCE AND NOT OF THE SCHEDULER'S CALLS. Every record carries a music
   recipe, so every record plays -- and exports -- through the music layer's dispatch: a voice call can be refused there (a withheld or
   incomplete statement, a phrase that ends on a stop), its level and its length are touched there (a 'finger' bass is clipped to the gap to
   the next written note), and what comes out is what is heard and what the performed export writes (musicRenderJob planOnly, the events
   musicMidi turns into the file). The suites of v1.506 and v1.508 watched the call BEFORE the dispatch, and missed what it did with it:
     a tie held its first note only as far as the music layer's clip let it -- on a 'finger' bass that is the gap to the note it was tied
     into -- while the second note was no longer struck: a hole where the note was (230 of 1,278 ties over 540 records at v1.509).
     1  every record has a music recipe (the control: this is the path that plays and exports)
     2  ties, through the performance, 'finger' records among them: every note that is no longer struck is covered by the note before it,
        on its pitch (fails on v1.509); a tie is one long note in the export, never a gap
     3  ghosts: the same pitch on the same step at the ghost level, nothing else moved
     4  the return's changed ending is IN the performed events: the only pitched events that differ are one bass note a fifth up, or one
        stab with its lowest note an octave up, in a return window's last bar
     5  the dub tone's exposed gap: the only events that differ are stabs missing on the bars the arc withholds
     6  the lead's voice changes no note: the lead events are the same on or off
     7  the hat performance reaches the events: deep minimal's offbeats and soft pickup, ambient techno's two ticks and nothing else
        (its ghost hat stands down, v1.510: 118 of 322 hats were ghosts), no open hat
   The DJ's own gestures (an echo throw's snare) are in the events too and depend on the desk, so the comparisons read the lanes they are
   about. Fails on v1.509 (checks 2 and 7). */
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(92)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const J=JSON.stringify, styles=Object.keys(STYLES);
  const perf=async t=>musicRenderJob({track:musicClone(t),startBar:0,bars:Math.min(1024,t.totalBars),planOnly:true,mix:musicClone(MIX)});
  const key=e=>Math.round(e.step), spec=k=>({seed:(k*2654435761)>>>0,camelot:1+(k%12),bpm:118+(k%20),energy:3+(k%6),style:styles[k%styles.length],personaIdx:k%3,producerIdx:k%5});
  const sig=(R,lanes)=>{ const m=new Map(); for(const e of R.events){ if(!e.notes||!e.notes.length||lanes.indexOf(e.lane)<0) continue; const k=e.lane+'@'+key(e); m.set(k,(m.get(k)||[]).concat(e.notes.map(n=>Math.round(n)))); } for(const [k,v] of m) m.set(k,v.sort((a,b)=>a-b)); return m; };
  const diff=(A,B,lanes)=>{ const a=sig(A,lanes), b=sig(B,lanes), out=[]; for(const [k,v] of a){ const w=b.get(k); if(!w) out.push({k,on:v,off:null}); else if(J(v)!==J(w)) out.push({k,on:v,off:w}); } for(const [k,w] of b) if(!a.has(k)) out.push({k,on:null,off:w}); return out; };
  const onOff=async(sw,t)=>{ sw.on=true; const A=await perf(t); sw.on=false; const B=await perf(t); sw.on=true; return [A,B]; };

  console.log('1  the path');
  let noMusic=0; for(let k=0;k<108;k++){ if(!composeTrack(spec(k)).music) noMusic++; }
  must('1  every record carries a music recipe, so every record plays and exports through the dispatch', noMusic===0, '108 records, '+noMusic+' without');

  console.log('');
  console.log('2  ties, and 3  ghosts, through the performance');
  const cand=[]; let nFin=0, nSeq=0, nGh=0;
  for(let k=0;k<1400&&(nFin<3||nSeq<2||nGh<2);k++){ const sp=spec(k), t=composeTrack(sp); if(!(t.voice&&t.voice.bass&&t.voice.bass.model==='sub'&&t.bass&&t.bass.length&&!t.oddL)) continue;
    const L=[...t.bass,...(t.bassB||[])], tieC=L.some(b=>b.l>=2&&L.some(n=>n.s===b.s+b.l&&n.p===b.p&&!n.a&&n.g==null)), ghC=L.some(b=>b.l===1&&b.s%2===1&&!b.a&&b.g==null), fin=t.music.performance.bass.kind==='finger';
    if(tieC&&fin&&nFin<3){ nFin++; cand.push(t); } else if(tieC&&!fin&&nSeq<2){ nSeq++; cand.push(t); } else if(ghC&&!tieC&&nGh<2){ nGh++; cand.push(t); } }
  let ties=0, held=0, holes=0, finTies=0, ghosts=0, ghostBad=0, moved=0, errs=0; const where=[];
  for(const t of cand){ const [A,B]=await onOff(BASS_ART,t); errs+=A.errors.length+B.errors.length;
    const a=A.events.filter(e=>e.instrument==='playBass'), b=B.events.filter(e=>e.instrument==='playBass'), am=new Map(a.map(e=>[key(e),e]));
    for(const e of b){ const x=am.get(key(e));
      if(!x){ ties++; if(t.music.performance.bass.kind==='finger') finTies++;
        const prev=a.filter(y=>key(y)<key(e)).sort((p,q)=>key(q)-key(p))[0];
        if(prev&&prev.notes[0]===e.notes[0]&&(prev.time+prev.duration)>=e.time+e.duration*.5) held++; else { holes++; if(where.length<3) where.push(t.genre+' seed '+t.seed+' step '+key(e)); } }
      else if(x.velocity<e.velocity-1e-9){ ghosts++; if(!(Math.abs(x.velocity/e.velocity-BASS_ART.ghostLevel)<.02&&J(x.notes)===J(e.notes))) ghostBad++; }
      else if(J(x.notes)!==J(e.notes)||Math.abs(x.velocity-e.velocity)>1e-9) moved++; } }
  P('records played on and off / ties / of them on a finger bass / ghosts', cand.length+' / '+ties+' / '+finTies+' / '+ghosts);
  must('2  (control) ties are played, some of them on a finger bass, and ghosts', ties>0&&finTies>0&&ghosts>0, 'or the checks below pass on nothing');
  must('2  every note no longer struck is held by the note before it, on its pitch: no hole', holes===0&&held===ties, holes+' hole(s) of '+ties+(where.length?' ('+where.join('; ')+')':'')+' (v1.509: 230 of 1,278 over 540 records, all on finger basses)');
  must('3  a ghost is the same pitch on the same step at the ghost level', ghostBad===0, ghostBad+' of '+ghosts+' not');
  must('3  and no other bass note moved; no step threw', moved===0&&errs===0, moved+' moved, '+errs+' error(s)');

  console.log('');
  console.log('4  the return\\u2019s changed ending is in the performed events');
  const R4={bass:{recs:0,notes:0,bad:0},stabs:{recs:0,notes:0,bad:0}};
  for(let k=0;k<540&&(R4.bass.recs<3||R4.stabs.recs<2);k++){ const sp=spec(k), t=composeTrack(sp), m=t.theme&&t.theme.motif;
    if(!(m==='bass'||m==='stabs')||t.theme.plan.indexOf('return')<0||t.music.ending!=='loop') continue; if(R4[m].recs>=(m==='bass'?3:2)) continue;
    const [A,B]=await onOff(RETURN_END,t), d=diff(A,B,['bass','chd']); if(!d.length) continue; R4[m].recs++;
    for(const x of d){ const lane=x.k.split('@')[0], bar=Math.floor(+x.k.split('@')[1]/16), okBar=returnEndBar(t,bar,sectionAt(t,bar),m);
      const lo=x.off&&Math.min.apply(null,x.off), inv=x.off&&x.off.map(n=>n===lo?n+12:n).sort((p,q)=>p-q);
      const ok=okBar&&x.on&&x.off&&(m==='bass'?(lane==='bass'&&x.on.length===1&&x.on[0]-x.off[0]===RETURN_END.bassStep):(lane==='chd'&&J(inv)===J(x.on)));
      if(ok) R4[m].notes++; else R4[m].bad++; } }
  P('bass themes / changed notes; stab themes / changed stabs', R4.bass.recs+' / '+R4.bass.notes+'; '+R4.stabs.recs+' / '+R4.stabs.notes);
  must('4  a bass theme\\u2019s return ends a fifth up in the events, and nothing else differs', R4.bass.recs>0&&R4.bass.notes>0&&R4.bass.bad===0, R4.bass.bad+' other difference(s)');
  must('4  a stab theme\\u2019s return ends inverted in the events, and nothing else differs', R4.stabs.recs>0&&R4.stabs.notes>0&&R4.stabs.bad===0, R4.stabs.bad+' other difference(s)');

  console.log('');
  console.log('5  the dub tone\\u2019s exposed gap');
  let dRecs=0, dLost=0, dBad=0;
  for(let k=0;k<40&&dRecs<3;k++){ const t=composeTrack({seed:(k*40503+11)>>>0,style:'dub techno',bpm:122,camelot:1+(k%12),energy:4+(k%3),producerIdx:k%5,personaIdx:k%3});
    if(!dubToneOn(t)||t.dubPlan.gaps.some(g=>g>=12&&g<=15)) continue; const [A,B]=await onOff(DUB_TONE,t), d=diff(A,B,['chd','bass','pad']); dRecs++;
    for(const x of d){ const lane=x.k.split('@')[0], bar=Math.floor(+x.k.split('@')[1]/16); if(lane==='chd'&&x.on===null&&dubToneExposeGap(t,phraseAt(t,bar).rel%16)) dLost++; else dBad++; } }
  must('5  the stabs the arc withholds are missing from the events, and only those', dRecs>0&&dLost>0&&dBad===0, dRecs+' records, '+dLost+' stabs withheld, '+dBad+' other difference(s)');

  console.log('');
  console.log('6  the lead\\u2019s voice');
  let lRecs=0, lDiff=0, lEv=0; const voices={};
  for(let k=0;k<400&&lRecs<5;k++){ const t=composeTrack(spec(k)); if(!t.lead) continue; const [A,B]=await onOff(LEAD_VOICES,t); lRecs++; voices[leadVoiceOf(t)]=1;
    lEv+=A.events.filter(e=>e.lane==='lead').length; if(diff(A,B,['lead','bass','chd']).length||A.events.filter(e=>e.lane==='lead').length!==B.events.filter(e=>e.lane==='lead').length) lDiff++; }
  must('6  the lead plays the same notes whichever voice plays them', lRecs>0&&lEv>0&&lDiff===0, lRecs+' records, '+lEv+' lead notes, voices '+Object.keys(voices).join('/'));

  console.log('');
  console.log('7  the hat performance');
  for(const [st,want,soft,share] of [['deep minimal',{0:[2,6,10,14],1:[2,6,10,13,14]},13,.8],['ambient techno',{0:[2,10],1:[2]},null,.97]]){
    const t=composeTrack({style:st,seed:100,producerIdx:0}), R=await perf(t), hats=R.events.filter(e=>e.lane==='hat'), oh=R.events.filter(e=>e.lane==='oh').length;
    let on=0, vAcc=[], vSoft=[]; for(const e of hats){ const stp=key(e), par=Math.floor(stp/16)%2, s=stp%16; if(want[par].indexOf(s)>=0){ on++; if(soft!=null&&par===1&&s===soft) vSoft.push(e.velocity); else vAcc.push(e.velocity); } }
    const mean=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
    must('7  '+st+(share>.9?': the written steps are the hats (no ghost hat where the space is the point), no open hat':': the written steps carry the hats (the rest are the bar\\u2019s ghost and fills), no open hat'), hats.length>40&&on/hats.length>share&&oh===0, on+' of '+hats.length+' hats on the performance\\u2019s steps, '+oh+' open'+(share>.9?' (v1.509: 204 of 322, a ghost in nearly every bar)':''));
    if(soft!=null) must('7  '+st+': the pickup on 14 of bar two is the soft one', vSoft.length>10&&mean(vSoft)<mean(vAcc)*.6, mean(vSoft).toFixed(2)+' against '+mean(vAcc).toFixed(2)); }
  console.log(bad?('\\n  '+bad+' CHECK(S) FAILED'):'\\n  every check passed'); process.exit(bad?1:0);
})()`);
