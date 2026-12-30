require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.505 -- TWO STYLES, TWO HAT PERFORMANCES (Endless_Set_Musical_Review.md, the first experiment).
   Deep minimal and ambient techno, composed from one seed, wrote the same closed-hat pattern in 20 of 20 pairs.
     1  with the switch on, over 20 matched pairs: deep minimal writes the offbeat eighths (steps 2, 6, 10, 14 counted from
        zero), ambient techno two ticks (2 and 10); no pair matches; both carry `hatFeel`, no other style does
     2  the controls: switched off the two styles share their hat in the old way (HAT_FEEL.on), and no other style's hat moves
     3  the stream: kick, bass line, bpm and title of every record are the same with the switch on or off
     4  played: PLAN.drums gives deep minimal its pickup on step 13 in the SECOND bar only, soft; ambient techno nothing after
        step 2 in its second bar; the velocities are the written ones and the hats are not the ensemble's
   Fails on v1.504 (no HAT_FEEL). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(78)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const J=JSON.stringify, steps=a=>a.map((x,i)=>x?i:-1).filter(i=>i>=0);
  const mk=(st,i)=>composeTrack({style:st,seed:100+i,producerIdx:i%5});
  const A=[],B=[]; for(let i=0;i<20;i++){ A.push(mk('deep minimal',i)); B.push(mk('ambient techno',i)); }
  console.log('1  the two performances');
  must('1  deep minimal: the offbeat eighths, every record', A.every(t=>J(steps(t.chPat))==='[2,6,10,14]'), J(steps(A[0].chPat)));
  must('1  ambient techno: ticks on 2 and 10, every record', B.every(t=>J(steps(t.chPat))==='[2,10]'), J(steps(B[0].chPat)));
  must('1  no pair matches', A.every((t,i)=>J(t.chPat)!==J(B[i].chPat)));
  must('1  both carry hatFeel', A.every(t=>t.hatFeel&&t.hatFeel.bars.length===2)&&B.every(t=>t.hatFeel&&t.hatFeel.bars.length===2));
  const others=Object.keys(STYLES).filter(s=>s!=='deep minimal'&&s!=='ambient techno');
  const O=others.map((s,i)=>mk(s,i)); must('1  no other style carries it', O.every(t=>!('hatFeel' in t)), O.length+' styles');
  console.log('');
  console.log('2  the controls');
  HAT_FEEL.on=false; const A0=[],B0=[]; for(let i=0;i<20;i++){ A0.push(mk('deep minimal',i)); B0.push(mk('ambient techno',i)); }
  const O0=others.map((s,i)=>mk(s,i)); HAT_FEEL.on=true;
  const same=A0.filter((t,i)=>J(t.chPat)===J(B0[i].chPat)).length;
  must('2  switched off, the two share the hat again (the old picture, 20 of 20)', same>=18&&A0.every(t=>!('hatFeel' in t)), same+' of 20');
  must('2  every other style is the same record, bit for bit', O.every((t,i)=>J(t.chPat)===J(O0[i].chPat)&&J(t.bass)===J(O0[i].bass)&&J(t.kick)===J(O0[i].kick)), others.length+' styles');
  console.log('');
  console.log('3  the stream');
  let mv=0; for(let i=0;i<20;i++) for(const [x,y] of [[A[i],A0[i]],[B[i],B0[i]]]) if(J(x.kick)!==J(y.kick)||J(x.bass)!==J(y.bass)||x.bpm!==y.bpm||x.title!==y.title) mv++;
  must('3  kick, bass line, bpm and title identical on or off (40 records)', mv===0, mv+' differ');
  console.log('');
  console.log('4  played');
  const sec={n:'groove',m:{k:1,h:1,o:1,c:1,p:1,bs:1}};
  const hats=(t,bar)=>{ const r=[]; for(let s=0;s<16;s++){ const D=PLAN.drums(t,bar,s,bar*16+s,sec); if(D.hat) r.push([s,D.drumEvents.hat&&D.drumEvents.hat.velocity,D.drumEvents.hat&&D.drumEvents.hat.source]); } return r; };
  const a=A[0], b=B[0];
  const a0=hats(a,0), a1=hats(a,1), b0=hats(b,0), b1=hats(b,1), a2=hats(a,2);
  must('4  deep minimal bar one: 2, 6, 10, 14', J(a0.map(x=>x[0]))==='[2,6,10,14]', J(a0));
  must('4  deep minimal bar two: the soft pickup on 13, then the accents', J(a1.map(x=>x[0]))==='[2,6,10,13,14]'&&a1.find(x=>x[0]===13)[1]<.5&&a1.find(x=>x[0]===14)[1]>.9, J(a1));
  must('4  deep minimal bar three is bar one again', J(a2.map(x=>x[0]))==='[2,6,10,14]');
  must('4  ambient techno: bar one 2 and 10, bar two 2 and nothing after', J(b0.map(x=>x[0]))==='[2,10]'&&J(b1.map(x=>x[0]))==='[2]', J(b0)+' '+J(b1));
  let ohAny=0; for(const t of A.concat(B)) { if(t.ohSteps.length) ohAny++; for(let bar=0;bar<2;bar++) for(let s=0;s<16;s++) if(PLAN.drums(t,bar,s,bar*16+s,sec).oh) ohAny++; }
  must('4  the open hat stands down (it would have masked the offbeats), 40 records', ohAny===0, ohAny+' open hats');
  must('4  none of them is the ensemble\\'s', a0.concat(a1,b0,b1).every(x=>x[2]!=='ensemble'));
  console.log(bad?('\\n  '+bad+' CHECK(S) FAILED'):'\\n  every check passed'); process.exit(bad?1:0);
})()`);
