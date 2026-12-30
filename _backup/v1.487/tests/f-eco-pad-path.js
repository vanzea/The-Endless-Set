require('./lib/harness').setup({strictDisconnect:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* THE ECO TOGGLE AND THE PAD (v1.307, rewritten v1.455).
   ECO takes the pad's widener out of the path and puts it back. The invariant is not "some dry path exists" but
   that ECO OFF GIVES BACK EXACTLY THE GRAPH THE DECK WAS BUILT WITH, however often it is pressed.
   This suite used to look for two hard-coded edges and print the answer, exiting 0 whatever it printed. Since the
   ensemble bloom (v1.366) the pad enters the widener through padBloomDry and two chorus taps, so at startup it
   printed "pad has a dry path: *** NO ***" -- and passed; and after the first ECO off it printed yes, because
   setEco had just ADDED a direct padLp -> padStereo edge beside the bloom, which put the pad centre at 1 + .72 of
   itself. Both are fixed: the toggle touches only the two edges it owns, and this suite compares whole graphs. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  initAudio(); const id0=id; decks[0]=mkDeck(0); const id1=id; decks[1]=mkDeck(1);
  const A=decks[0].audio;
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; console.log('  '+String(l).padEnd(60)+(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  /* the deck graph as a set of edges between its own nodes, as Web Audio holds it: a pair is connected or not */
  const mine=x=>x>id0&&x<=id1;
  const graph=()=>new Set(edges.filter(e=>mine(e[0])&&mine(e[1])).map(e=>e[0]+'>'+e[1]));
  const reach=(a,b)=>{ const seen=new Set([a]), q=[a]; while(q.length){ const n=q.shift(); if(n===b) return true; const o=OUT.get(n); if(o) for(const e of o) if(!seen.has(e[1])){ seen.add(e[1]); q.push(e[1]); } } return false; };
  const has=(a,b)=>edges.some(e=>e[0]===a.__id&&e[1]===b.__id);
  const built=graph();
  const diff=(g)=>{ const add=[...g].filter(e=>!built.has(e)), lost=[...built].filter(e=>!g.has(e)); return add.length+' added, '+lost.length+' lost'; };
  console.log('F  the ECO toggle and the pad');
  must('as built, the pad reaches its dry bus', reach(A.padLp.__id,A.padDry.__id), 'through the bloom and the widener');
  must('  through the widener, not round it', has(A.padMerge,A.padDry)&&!has(A.padLp,A.padDry));
  setEco(true);
  must('ECO on: the pad still reaches its dry bus', reach(A.padLp.__id,A.padDry.__id));
  /* since v1.464 the line round the widener goes through padEcoBy, at the widener's own energy gain, so ECO narrows the
     pad without raising it (a straight padLp -> padDry edge put the dry pad 2.8 dB over its room) */
  must('  round the widener, which reaches nothing', has(A.padLp,A.padEcoBy)&&has(A.padEcoBy,A.padDry)&&!has(A.padMerge,A.padDry)&&!has(A.padLp,A.padDry));
  must('  at the level the widener delivers', Math.abs(A.padEcoBy.gain.value-Math.pow(10,-2.79/20))<1e-6, A.padEcoBy.gain.value.toFixed(3)+' (-2.79 dB)');
  setEco(false);
  const g1=graph();
  must('ECO off: exactly the graph it was built with', g1.size===built.size&&[...g1].every(e=>built.has(e)), diff(g1));
  for(let i=0;i<9;i++) setEco(i%2===0);   // ends on
  setEco(false);
  const g2=graph();
  must('and after ten more presses, still exactly that', g2.size===built.size&&[...g2].every(e=>built.has(e)), diff(g2));
  must('  with no direct padLp -> padStereo edge beside the bloom', !has(A.padLp,A.padStereo), 'the bloom is how the pad enters the widener');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
