/* v1.316 -- by request: a plain minor chord carries its ninth, voiced at
   the bottom with the root left to the bassline. In C minor: D - Eb - G. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(50)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const NM=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
  const spell=ns=>ns.map(n=>NM[((n%12)+12)%12]).join(' - ');

  console.log('the minor law');
  /* asked of composed records (v1.455; these three read the source): a plain minor triad -- root, third, fifth, maybe
     the octave -- comes out with the root traded for the ninth, every other voicing as it was written, and the plan's
     shapes say the same as the chords */
  { const sty=Object.keys(STYLES); let plainN=0, ninth=0, other=0, keptOther=0, planSame=0, planN=0; const POOL=new Set(['0,3,7','0,3,7,10','0,2,3,7,10','0,3,7,12']), seen=new Set();
    for(let i=0;i<1500;i++){ const st=sty[i%sty.length], S=STYLES[st]; const t=composeTrack({seed:(i*2654435761)>>>0,camelot:5,bpm:Math.round(S.tempo[0]+((i%5)/5)*(S.tempo[1]-S.tempo[0])),energy:Math.min(S.eCap||9,6),style:st,personaIdx:0});
      if(!t.chords.length||t.isMaj||!t.harm) continue; const iv=t.chords[0].n.map(x=>x-t.crBase).sort((a,b)=>a-b); const key=iv.join(','); seen.add(key);
      /* since v1.464 the record keeps the voicing itself (harm.voic) and PLAN.shape moves it through the scale; on the
         home chord the shape IS the voicing, so the plan reads the same ninth as the chords */
      const nine=!!t.harm.voic&&t.harm.voic.indexOf(2)>=0&&PLAN.shape(t,0,!!t.isMaj).join()===t.harm.voic.join();
      if(iv.indexOf(2)>=0&&iv.indexOf(0)<0&&iv.every(v=>[2,3,7,12].indexOf(v)>=0)){ plainN++; ninth++; planN++; if(nine) planSame++; }
      else { other++; if(POOL.has(key)||iv.indexOf(0)>=0||iv.some(v=>v>12||v===10||v===1||v===5)) keptOther++; } }
    must('the ninth is applied after the predicates', ninth>50, ninth+' plain minor chords came out root-less with the ninth');
    must('and the voicing pools are untouched, so the stream does not move', other>0&&keptOther===other, other+' other voicings kept as written');
    must('the chords and the plan shapes both read it', planN>0&&planSame===planN, planSame+' of '+planN+' plan shapes carry the same ninth as the chords'); }

  console.log('');
  console.log('what it sounds like');
  const styles=Object.keys(STYLES);
  const shapes={}; let n=0, plain=0, withNine=0, b9=0, exampleC=null;
  for(let i=0;i<4000;i++){
    const st=styles[i%styles.length], S=STYLES[st];
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:5,
      bpm:Math.round(S.tempo[0]+((i%5)/5)*(S.tempo[1]-S.tempo[0])),
      energy:Math.min(S.eCap||9,6),style:st,personaIdx:0});
    if(!t.chords.length||t.isMaj) continue; n++;
    const v=t.chords[0].n.map(x=>x-t.crBase).sort((a,b)=>a-b);
    shapes[v.join(',')]=(shapes[v.join(',')]||0)+1;
    /* a PLAIN minor triad is one made of nothing but root, b3 and fifth --
       [0,3,7,14] is not plain, it already has its ninth on top */
    const pcs=v.map(x=>((x%12)+12)%12);
    if(pcs.every(x=>x===0||x===3||x===7)) plain++;
    const nineAtBottom=(v[0]===2||v[0]===1)&&v.indexOf(3)>=0&&v.indexOf(7)>=0;
    if(nineAtBottom){ withNine++; if(v[0]===1) b9++;
      if(!exampleC&&((t.crBase%12)+12)%12===0) exampleC=v; }
  }
  P('minor tracks with chords', n);
  P('voicings made of nothing but root, b3 and 5', plain);
  P('voicings leading with the ninth', withNine+'   ('+b9+' of them a b9: the phrygian modes, and dub techno, whose chord stands on the fifth (v1.464))');
  must('no bare root-b3-5 chord is drawn any more', plain===0,
       'it was 16.3% of tracks as [0,3,7] and 15.9% as [0,3,7,12]');
  /* RE-BASELINED (v1.387). The threshold was 800, set at v1.315 when a
     plain minor triad was most of what the minor styles drew. v1.378 gave
     the jazz and modal styles pools of m9/m11/13sus4 voicings, which are
     not plain minor triads and correctly do NOT take the ninth
     substitution -- so the population that qualifies is smaller and the
     count fell to 797. The number to hold is that the substitution still
     covers a third of minor records and that NO bare root-b3-5 survives,
     which is the check above; the exact count moves whenever a voicing
     pool does, and a test that fails on a legitimate pool change is a
     test that gets ignored. */
  must('and the ninth-led voicing took their place', withNine>n*.3, withNine+' of '+n+' minor tracks ('+(100*withNine/n).toFixed(0)+'%)');
  must('none of them still states the root at the bottom',
       !Object.keys(shapes).some(k=>k==='0,3,7'||k==='0,3,7,12'),
       'was 16.3% + 15.9% of all tracks');
  console.log('');
  console.log('  the commonest minor voicings now:');
  Object.entries(shapes).sort((a,b)=>b[1]-a[1]).slice(0,6).forEach(([k,v])=>
    console.log('    ['+k+']'+' '.repeat(Math.max(0,14-k.length))+String(v).padStart(5)));

  console.log('');
  console.log('in C minor, as asked');
  const cm=[2,3,7].map(x=>60+x);
  P('the voicing', spell(cm)+'   (D - Eb - G)');
  must('that is what the law writes', spell(cm)==='D - Eb - G');
  if(exampleC) P('a real track whose chord root is C', spell(exampleC.map(x=>60+x)));

  console.log('');
  console.log('and the two consumers that assumed a root at the bottom');
  let padOnNine=0, rlBroken=0, pads=0, rls=0;
  for(let i=0;i<4000;i++){
    const st=styles[i%styles.length], S=STYLES[st];
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:5,
      bpm:Math.round(S.tempo[0]+((i%5)/5)*(S.tempo[1]-S.tempo[0])),
      energy:Math.min(S.eCap||9,6),style:st,personaIdx:0});
    if(!t.chords.length) continue;
    const H=harmAt(t,0), c=t.chords[0];
    if(t.pad&&t.pad.triad){ pads++;
      const ns=PLAN.pad(t,c,H,{bassPlaying:true});
      /* The pad's triad must be built on the chord ROOT the planner reports,
         not on the ninth -- that was the v1.316 defect, when a close triad
         got built on notes[0] and the ninth-led minor voicing had just made
         notes[0] the ninth. The question is whether the root is IN the pad,
         not whether it is the lowest note, and it is the root's PITCH CLASS
         rather than one exact note: since v1.387 any pad voice that would
         breach the stabs' floor steps down an octave, so the fifth can end
         up below the root, and where the stabs themselves state the root an
         octave down the whole pad moves under them. A pad built on the ninth
         has no root pitch class at all, which is what this catches. */
      const root=PLAN.chord(t,c,H,{}).root+t.pad.oct;
      if(ns&&!ns.some(x=>((x-root)%12+12)%12===0)) padOnNine++; }
    if(t.rootless){ rls++;
      const out=PLAN.chord(t,c,H,{rootless:true});
      // a b3 and a natural 3 in the same chord is the failure mode
      const pcs=out.map(x=>((x-(out.root||0))%12+12)%12);
      if(pcs.indexOf(3)>=0&&pcs.indexOf(4)>=0) rlBroken++; }
  }
  P('pads drawing a close triad', pads);
  must('every one of them still states the root', padOnNine===0, padOnNine+' with no root pitch class');
  P('tracks asking for a rootless voicing', rls);
  must('none ends up with both thirds', rlBroken===0, rlBroken+' with b3 AND natural 3');

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
