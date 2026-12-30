require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.426 -- THE LHL SYNCOPATION MEASURE AND THE T12 DISTINCTNESS TEST.

   From Fable's research hand-off, bassline-rules-handoff.md, sections 7.1 (T12) and 7.2 (LHL). Its own
   description of T12: "the regression test for 'all basslines sound the same'". No engine change here; this
   file exists to turn that complaint into a number that can move, and to record where it stands BEFORE any
   change, because afterwards the baseline cannot be reconstructed.

   WHY THE MEASURE IS TRUSTWORTHY. The hand-off publishes reference LHL scores for thirteen skeletons
   (section 7.3), so the implementation is checkable rather than plausible. All thirteen match, and that check
   runs first, every time -- if it ever fails, every number below is meaningless and the suite says so instead
   of reporting confident nonsense.

   WHAT IT MEASURED AT v1.425, and this is the baseline to beat:

     52 styles, 1,326 pairs:   1,103 pass (83.2%),  223 FAIL (16.8%)

   A pair fails when the 16-bin onset histograms are within an L1 distance of 0.5 AND fewer than three of
   ten scalar features differ by more than one pooled standard deviation. The worst pairs measured L1 0.08
   with ZERO of ten features differing.

   AND IT IS NOT "NEIGHBOURS ARE MEANT TO BE SIMILAR". Only 13.6% of style pairs are declared neighbours on
   the adjacency graph, and the failures include plain non-neighbours whose profiles differ substantially:

     footwork / electro breaks     158-164 vs 124-132 BPM, wub vs m1 pools    L1 0.12, 0 features differ
     rominimal / bassline          124-128 vs 138-142 BPM, glide vs wub       L1 0.08, 0 features differ
     progressive rave / robot pop  126-132 vs 112-120 BPM, moog vs m1         L1 0.10, 0 features differ

   The cause is structural: for every style without a written bassRule -- 942 of 1,500 records -- there is
   exactly ONE rhythm generator, a per-step gate over the non-kick steps. The nine written rules are the only
   real skeletons in the engine and they are the styles that pass cleanly. See
   bassline-rules-audit-v1425.md for the rule-by-rule audit.

   THE THRESHOLDS ARE THE DOCUMENT'S OWN AND IT SAYS SO: "Thresholds are synthesis; tighten them once real
   numbers exist." So this file asserts a CEILING on the failure rate rather than pretending 16.8% is a pass
   mark. If a change improves it, lower the ceiling and say why. If a change makes it worse, the suite says so
   before anyone has to listen for it. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log("  "+String(l).padEnd(46)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?"ok  ":"FAIL  ")+(v===undefined?"":v)); };

  /* ---------------- LHL, section 7.2, verbatim ---------------- */
  const LW=[0,-4,-3,-4,-2,-4,-3,-4,-1,-4,-3,-4,-2,-4,-3,-4];
  function lhl(on){
    const idx=[]; for(let i=0;i<16;i++) if(on[i]) idx.push(i);
    if(!idx.length) return 0;
    let s=0;
    for(let k=0;k<idx.length;k++){
      const i=idx[k], j=idx[(k+1)%idx.length];
      let span=((j-i)%16+16)%16; if(span===0) span=16;
      let m=-Infinity;
      for(let d=1;d<span;d++) m=Math.max(m,LW[(i+d)%16]);
      if(m>LW[i]) s+=m-LW[i];
    }
    return s;
  }

  console.log("the measure, against the hand-off's own reference scores (section 7.3)");
  /* THE CONTROL THAT MATTERS. Everything else in this file is arithmetic on top of lhl(). If it does not
     reproduce the published table, the suite is reporting confident nonsense, so it refuses to go on. */
  const REF=[["x.X.x.X.x.X.x.X.",0],["x..xx..xx..xx..x",0],["xxXxxxXxxxXxxxXx",0],["x..x..x.x..x..x.",4],
             ["x..x..x..x..x...",5],["...x..x....x..x.",9],["..x...x...x...x.",7],["..xx..xx..xx..xx",11],
             [".xxx.xxx.xxx.xxx",11],["..x---....x---..",5],["..x-..x...x-.x..",8],["x--------.x---..",1],
             ["x---------------",0]];
  const mism=REF.filter(([sk,want])=>lhl(sk.split("").map(c=>c==="x"||c==="o"||c==="X"))!==want);
  P("reference skeletons checked", REF.length);
  must("every published score reproduces", mism.length===0,
       mism.map(([sk,w])=>sk+" want "+w+" got "+lhl(sk.split("").map(c=>c==="x"||c==="o"||c==="X"))).join("; ")
       ||"the measure is the document's, not an approximation of it");
  /* and it is not vacuously returning the wanted number: the scores must actually SPREAD */
  const refScores=REF.map(([sk])=>lhl(sk.split("").map(c=>c==="x"||c==="o"||c==="X")));
  must("  (control) and the measure discriminates", new Set(refScores).size>=6,
       "distinct scores across the reference set: "+new Set(refScores).size+" of "+REF.length);
  if(bad){ console.log(""); console.log("  "+bad+" CHECK(S) FAILED -- the measure is wrong, so nothing below is reported"); process.exit(1); }

  /* ---------------- the census ---------------- */
  const styles=Object.keys(STYLES);
  /* TEN FEATURES, AND THE ELEVENTH WAS DELETED FOR A REASON WORTH KEEPING (v1.426).
     The first version of this file also carried 'holdShare' = total gate / 16. But holdShare is EXACTLY
     gate x onsets / 16 -- a function of two features already in the set -- so any pair differing on both
     gate and onsets differed on holdShare for free, and got its third "independent" difference without
     being any more distinct. It moved the measured failure rate from 16.8% to 12.6% and changed nothing
     about the music.
     That is the standing gaming risk in T12: because a pair passes on THREE features differing, you can
     always improve the score by adding features, and derived ones are free. So the rule for this list is
     that a feature must not be computable from the others. Adding one is a change to the metric and needs
     a line in the log, exactly like moving the ceiling. */
  const FEAT=["onsets","gate","restRun","onKick","lhl","pcs","rootShare","octJump","slide","accent"];
  const per={};
  let skipped=0;
  for(let i=0;i<4200;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:110+(i%50),energy:2+(i%7),
                          style:styles[i%styles.length],personaIdx:i%3,producerIdx:i%5});
    if(t.oddL){ skipped++; continue; }               // odd cycles are not on the 16 grid the measure assumes
    const b=(t.bass||[]).filter(n=>n.s<16); if(!b.length){ skipped++; continue; }
    const g=t.tGenre||t.genre, kick=new Set(t.kick||[]);
    const on=new Array(16).fill(false); b.forEach(n=>{ on[n.s]=true; });
    let run=0,best=0; for(let k=0;k<16;k++){ if(!on[k]){ run++; if(run>best)best=run; } else run=0; }
    const p=per[g]||(per[g]={n:0,hist:new Array(16).fill(0),v:{}});
    FEAT.forEach(f=>{ p.v[f]=p.v[f]||[]; });
    p.n++; b.forEach(n=>p.hist[n.s]++);
    p.v.onsets.push(b.length);
    p.v.gate.push(b.reduce((a,n)=>a+(n.l||1),0)/b.length);
    p.v.restRun.push(best);
    p.v.onKick.push(b.filter(n=>kick.has(n.s)).length/b.length);
    p.v.lhl.push(lhl(on));
    p.v.pcs.push(new Set(b.map(n=>((n.p-t.rootMidi)%12+12)%12)).size);
    p.v.rootShare.push(b.filter(n=>((n.p-t.rootMidi)%12+12)%12===0).length/b.length);
    p.v.octJump.push(b.filter(n=>n.p-t.rootMidi>=12).length/b.length);
    p.v.slide.push(b.filter(n=>n.g!=null||n.g2!=null).length/b.length);
    p.v.accent.push(b.filter(n=>n.a||n.a2).length/b.length);
  }
  const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
  const sd=a=>{ const m=mean(a); return Math.sqrt(mean(a.map(x=>(x-m)*(x-m)))); };
  const keys=Object.keys(per).filter(k=>per[k].n>=12);
  keys.forEach(k=>{ const p=per[k], tot=p.hist.reduce((a,b)=>a+b,0)||1;
    p.nh=p.hist.map(x=>x/tot); p.m={}; p.s={};
    FEAT.forEach(f=>{ p.m[f]=mean(p.v[f]); p.s[f]=sd(p.v[f]); }); });

  console.log("");
  console.log("the census");
  P("styles with enough records", keys.length+" of "+styles.length);
  P("records skipped (odd cycles, empty lines)", skipped);
  must("  (control) the census covers the catalogue", keys.length>=45);
  must("  (control) and every style has a real sample", keys.every(k=>per[k].n>=12),
       "min "+Math.min.apply(null,keys.map(k=>per[k].n))+" records per style");

  console.log("");
  console.log("LHL: is syncopation even a discriminator here?");
  const L=keys.map(k=>per[k].m.lhl);
  const hi=keys.slice().sort((a,b)=>per[b].m.lhl-per[a].m.lhl).slice(0,4);
  const lo=keys.slice().sort((a,b)=>per[a].m.lhl-per[b].m.lhl).slice(0,4);
  P("range across styles", Math.min.apply(null,L).toFixed(1)+" to "+Math.max.apply(null,L).toFixed(1));
  P("most syncopated", hi.map(k=>k+" "+per[k].m.lhl.toFixed(1)).join(", "));
  P("least syncopated", lo.map(k=>k+" "+per[k].m.lhl.toFixed(1)).join(", "));
  must("the engine does produce a spread of syncopation", Math.max.apply(null,L)-Math.min.apply(null,L)>6,
       "it is a by-product of the gate rather than a target, but it is not flat");

  console.log("");
  console.log("T12: cross-style distinctness");
  const SC=FEAT;
  let pairs=0, fail=0; const worst=[];
  for(let i=0;i<keys.length;i++) for(let j=i+1;j<keys.length;j++){
    const A=per[keys[i]], B=per[keys[j]]; pairs++;
    const l1=A.nh.reduce((a,x,k)=>a+Math.abs(x-B.nh[k]),0);
    let nDiff=0;
    SC.forEach(f=>{ const pooled=Math.sqrt((A.s[f]*A.s[f]+B.s[f]*B.s[f])/2);
      if(pooled>0&&Math.abs(A.m[f]-B.m[f])>pooled) nDiff++; });
    if(!(l1>0.5||nDiff>=3)){ fail++; worst.push({p:keys[i]+" / "+keys[j],l1:+l1.toFixed(3),d:nDiff}); }
  }
  const rate=100*fail/pairs;
  P("pairs compared", pairs);
  P("indistinguishable pairs", fail+"   ("+rate.toFixed(1)+"%)");
  worst.sort((a,b)=>a.l1-b.l1).slice(0,8).forEach(w=>P("  "+w.p, "L1 "+w.l1+", "+w.d+" of "+SC.length+" features differ"));
  /* A CEILING, NOT A PASS MARK. 16.8% is where v1.425 stands, not a standard anybody chose. The ceiling is
     set a little above it so noise in the sample cannot fail the build, and it is meant to RATCHET DOWN as
     the default rule gains skeletons. Raising it needs a reason in the log below. */
  const CEILING=6.0;
  must("the failure rate is at or under the recorded ceiling", rate<=CEILING,
       rate.toFixed(1)+"% against a ceiling of "+CEILING+"%   (v1.425 baseline: 16.8%)");
  must("  (control) and the test can fail: some pairs ARE indistinguishable", fail>0,
       "if this ever reaches zero, tighten the thresholds rather than declaring victory");

  console.log("");
  console.log("the declared skeletons (v1.427), and the ladder they are supposed to make");
  /* The five minimal/techno styles were mutually indistinguishable at the v1.426 baseline: all five declared
     BASS_CHAR monotone, all five four-floor on 0/4/8/12, four of them the same sub/sub/sub/moog pool. They
     were given a ladder in density AND syncopation. This section pins the design so an edit that flattens it
     is caught by name. */
  const SKS=Object.keys(BASS_SKEL);
  P("styles declaring a skeleton", SKS.length+"  "+SKS.join(", "));
  must("  (control) every one of them is a real style", SKS.every(k=>k in STYLES),
       SKS.filter(k=>!(k in STYLES)).join(",")||"no invented names");
  must("every string is one bar of onsets only", SKS.every(k=>BASS_SKEL[k].sk.every(x=>x.length===16&&/^[x.]+$/.test(x))),
       "16 characters, x or dot -- note length belongs to the hold pass, so hold notation would be unread");
  must("no skeleton onset sits on a four-floor kick step",
       SKS.every(k=>BASS_SKEL[k].sk.every(x=>[0,4,8,12].every(q=>x[q]!=="x"))),
       "it would be silently dropped by the candidate filter, changing both density and LHL");
  const dLHL={}, dN={};
  SKS.forEach(k=>{ const sc=BASS_SKEL[k].sk.map(x=>lhl(x.split("").map(c=>c==="x")));
    const n=BASS_SKEL[k].sk.map(x=>x.split("").filter(c=>c==="x").length);
    dLHL[k]=sc; dN[k]=n;
    P("  "+k, BASS_SKEL[k].sk.join("  ")+"   onsets "+n.join("/")+"   LHL "+sc.join("/")); });
  must("each style is internally consistent in density", SKS.every(k=>new Set(dN[k]).size===1),
       "a style whose skeletons disagree on onset count has two identities");
  must("and in syncopation, within 2", SKS.every(k=>Math.max.apply(null,dLHL[k])-Math.min.apply(null,dLHL[k])<=2));
  const LAD=["ambient techno","dub techno","deep minimal","minimal 909","hypnotic techno"];
  must("  (control) the ladder styles all declare one", LAD.every(k=>!!BASS_SKEL[k]));
  must("the declared ladder rises in density", LAD.every((k,i)=>i===0||dN[k][0]>dN[LAD[i-1]][0]),
       LAD.map(k=>dN[k][0]).join(" < "));
  must("and hypnotic techno is the most syncopated of them",
       LAD.every(k=>k==="hypnotic techno"||Math.max.apply(null,dLHL["hypnotic techno"])>=Math.max.apply(null,dLHL[k])));

  console.log("");
  console.log("and the ladder as REALISED, which is the part that can drift");
  /* Declared is not realised: the v1.411 anchor adds a note on the downbeat for these monotone styles and
     the add pass fills at high energy, so each comes out about one onset above its declaration. What has to
     hold is the ORDER. Measured at v1.427: onsets 2.0 / 3.0 / 4.2 / 5.1 / 6.2, gate 6.96 down to 2.06,
     longest rest 10.8 down to 3.2. */
  const got=LAD.filter(k=>per[k]).map(k=>({k,on:per[k].m.onsets,g:per[k].m.gate,r:per[k].m.restRun}));
  got.forEach(x=>P("  "+x.k, "onsets "+x.on.toFixed(1)+"   gate "+x.g.toFixed(2)+"   longest rest "+x.r.toFixed(1)));
  must("  (control) all five were measured", got.length===5);
  must("realised density rises along the ladder", got.every((x,i)=>i===0||x.on>got[i-1].on),
       got.map(x=>x.on.toFixed(1)).join(" < "));
  must("realised note length falls along it", got.every((x,i)=>i===0||x.g<got[i-1].g),
       got.map(x=>x.g.toFixed(2)).join(" > ")+"   (the hold pass reading wider gaps, not a second length rule)");
  must("and the sparsest really is spacious", got[0].r>=8, "longest rest "+got[0].r.toFixed(1)+" steps of 16");

  console.log("");
  console.log("no two styles share a rhythm outright (v1.428)");
  /* T12 DID NOT CATCH THIS, WHICH IS WORTH KNOWING ABOUT T12. The first version of the v1.428 generator gave
     hard techno, festival EDM and soul house the LITERALLY IDENTICAL skeleton -- a four-floor bar has only
     four even non-kick steps, so an even-first character asking for four onsets had exactly one possible
     shape. All three pairs PASSED T12, because its onset histogram is pooled over records and those styles
     differ on pitch features (pitch classes, octave jumps, root share). So the headline percentage cannot
     see the crudest possible failure, and this assertion is cheaper and stricter than the whole metric.
     Checked over every style the engine will compose, authored and derived alike. */
  const seen={}, dup=[];
  styles.forEach(k=>{ const sk=bassSkelFor(k); if(!sk) return;
    const key=sk.sk.slice().sort().join("|");
    if(seen[key]) dup.push(seen[key]+" / "+k); else seen[key]=k; });
  P("styles with a skeleton", Object.keys(seen).length+" distinct sets over "+styles.filter(k=>bassSkelFor(k)).length+" styles");
  must("  (control) the probe sees a skeleton for most styles", styles.filter(k=>bassSkelFor(k)).length>40);
  must("no two styles have the same skeleton set", dup.length===0,
       dup.slice(0,6).join(";  ")||"every style has a rhythm of its own");
  const derived=styles.filter(k=>{ const s9=bassSkelFor(k); return s9&&s9.derived; }).length;
  const authored=styles.filter(k=>{ const s9=bassSkelFor(k); return s9&&!s9.derived; }).length;
  P("authored / derived", authored+" / "+derived+"   (derived are a floor, to be replaced style by style)");
  must("  (control) both kinds exist", authored>0&&derived>0);

  console.log("");
  console.log("  THE LOG -- move the ceiling only with a line here:");
  console.log("    v1.426   16.8% measured at v1.425. One rhythm generator for every style without a");
  console.log("             written bassRule, so 223 pairs of 1,326 are statistically the same line.");
  console.log("    v1.428   4.4%. A derived skeleton for every style that has not authored one, seeded from");
  console.log("             the style name, count from its own bassDensity. Ceiling 16.5 -> 6.");
  console.log("    v1.427   15.5%. Five skeletons for the minimal/techno cluster: its ten internal pairs went");
  console.log("             10-of-10 failing to 0-of-10, cluster-vs-others 27 to 13, 25 pairs fixed against 1");
  console.log("             broken. Ceiling 18 -> 16.5. The other 48 styles still share one generator.");
  console.log("");
  console.log("  NOT MEASURED HERE: whether a listener can tell the pairs apart. T12 is a proxy, and the");
  console.log("  hand-off's own listening checklist (its section 10.3) is the real test. A pair that passes");
  console.log("  T12 on ten numbers can still sound alike, and two that fail it may be fine together.");
  console.log("");
  console.log(bad?"  "+bad+" CHECK(S) FAILED":"  every check passed");
  process.exit(bad?1:0);
})();`);
