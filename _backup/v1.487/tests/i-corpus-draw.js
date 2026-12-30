require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* THE KICK-GRID GUARD DOES NOT PUSH A LANE BACK TO EUCLID (v1.308).
   wvPattern rejects a pattern that would sit on the kick grid; until v1.308 the guard could reject every candidate,
   and the lane quietly became Euclid. ASSERTED SINCE v1.455: this suite used to print the null rates and exit 0, and
   one of its five roles was 'snr' -- the mixer's name for the snare, not the corpus's -- so that row read 100% null
   with or without the guard, for a role no lane ever asks for. */
eval(js+`;(function(){
  djLog=function(){}; clog=function(){};
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; console.log('   '+String(l).padEnd(44)+(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  const FAM='tech', roles=['clap','snare','perc','ch','kick'];
  must('every role asked of is one the corpus family holds', roles.every(r=>!!(WAIVOPS[FAM]&&WAIVOPS[FAM][r])), roles.filter(r=>!(WAIVOPS[FAM]&&WAIVOPS[FAM][r])).join(', ')||roles.join(', '));
  const rate=(role,avoid)=>{ let z=0; for(let i=0;i<3000;i++){ const rw=mulberry32((i*2654435761)>>>0); if(!wvPattern([FAM],role,rw,avoid)) z++; } return z/3000*100; };
  console.log('wvPattern(["'+FAM+'"], role, rw, avoid=[0,4,8,12]) -- null rate over 3000 draws, with the guard and without:');
  roles.forEach(r=>{ const g=rate(r,[0,4,8,12]), n=rate(r);
    must(r, g<=5&&n<=5, g.toFixed(1)+'% guarded, '+n.toFixed(1)+'% without'+(g>5?'   <- falls back to Euclid':'')); });
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
