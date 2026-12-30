require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* B11 (v1.309): EVERY CHORD DEGREE TAKES THE MODE'S OWN VERSION OF ITSELF, and a chord drawn with a third keeps it.
   ASSERTED SINCE v1.455. This suite used to print its findings and exit 0, and it measured each chord against the
   KEY root -- while dub techno and ambient techno build theirs on the fifth (chReg -5: crBase sits at root+19), so
   their minor chords read as "third lost" (4.4% of all records) when they keep their own third every time. A chord
   is now read against its own root, crBase.
   What is asserted:
   - no chord loses its third unless its style's pool holds a third-less identity voicing (sus, the phrygian b2,
     the gqom tritone), which v1.277 leaves exactly as drawn;
   - chord tones outside the scale stay rare. They are not zero, by design: an identity voicing is not mapped
     into the mode, so on a chord built on the fifth it can carry a degree the mode does not have. Measured 0.50%
     at v1.455 (0.22% at v1.309, before the identity voicings and the fifth-based register); the bound is 1%. */
eval(js+`;(function(){
  djLog=function(){}; clog=function(){};
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; console.log('   '+String(l).padEnd(44)+(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  const NM=["1","b9","9","b3","3","11","#11","5","b13","13","b7","7"];
  const rel=(t,x)=>(((x-t.crBase)%12)+12)%12;
  const thirdless=t=>(STYLES[t.genre].voicings||[]).some(v=>v.indexOf(3)<0&&v.indexOf(4)<0);
  console.log('B11  the four styles that carry an 11th in their pools, composed (degrees from the chord root):');
  ['soul house','jazz electronic','organic beats','chillwave'].forEach(st=>{
    const seen={}; let n=0, third=0, lost=0;
    for(let i=0;i<500;i++){
      const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:118,energy:5,style:st});
      if(!t.chords.length) continue; n++;
      const pcs=[...new Set(t.chords[0].n.map(x=>rel(t,x)))].sort((a,b)=>a-b);
      const k=pcs.map(p=>NM[p]).join(' ');
      seen[k]=(seen[k]||0)+1;
      const hasThird=pcs.indexOf(3)>=0||pcs.indexOf(4)>=0;
      if(hasThird) third++; else if(!thirdless(t)) lost++;
    }
    must(st+' ('+n+' tracks)', lost===0, (third/n*100).toFixed(0)+'% keep a third'+(third<n?'; the rest are the pool sus voicing':'')+(lost?(', and '+lost+' LOST theirs'):''));
    Object.entries(seen).sort((a,b)=>b[1]-a[1]).slice(0,4)
      .forEach(([k,v])=>console.log('      '+String(Math.round(v/n*100)+'%').padStart(5)+'  '+k));
  });
  console.log('');
  let tot=0, out=0, lost=0, all=0; const OUT9={}, LOST9={};
  for(let i=0;i<4000;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:120,energy:5,style:STYLE_NAMES[i%STYLE_NAMES.length]});
    if(!t.chords.length) continue; all++;
    const keyPcs=new Set(t.chords[0].n.map(x=>(((x-t.rootMidi)%12)+12)%12)), own=new Set(t.chords[0].n.map(x=>rel(t,x)));
    [...keyPcs].forEach(p=>{ tot++; if(t.scale.indexOf(p)<0){ out++; OUT9[t.genre]=(OUT9[t.genre]||0)+1; } });
    if(!(own.has(3)||own.has(4))&&!thirdless(t)){ lost++; LOST9[t.genre]=(LOST9[t.genre]||0)+1; }
  }
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>k+' '+v).join(', ');
  console.log('across '+all+' tracks:');
  must('chords that LOST their third', lost===0, (lost/all*100).toFixed(2)+'%'+(lost?'   '+top(LOST9):'   (read from the chord root; a third-less identity voicing is not counted)'));
  must('chord tones outside the scale', out/tot<=.01, (out/tot*100).toFixed(2)+'%   most in '+top(OUT9));
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
