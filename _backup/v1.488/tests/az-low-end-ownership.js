require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.416 -- ITEM B, MEASURED AND DECLINED: the bass highpass is not missing, it is chosen.

   The plan item read "generalise the kick-relative highpass -- the Math.max(kickHz*1.6, subHz*.85)
   mechanism only fires for split low ends". The premise was that 80% of records carry no bass highpass at
   all and half of those have the kick fundamental sitting at or above the bass register, so kick and bass
   share the bottom octave with nothing separating them. The census confirms the premise exactly, over 900
   composed records:

     no highpass at all (hp === 0)                       722  (80.2%)
     ... and the kick's f1 at or above the bass register 426  (47.3%)
     by relationship: shared 491, sustained 243, offbeat 145, logdrum 21
     every 'shared' and every 'offbeat' record gets hp 0; so does every 'sub' or 'log' model
     kick f1 spans 40-65 Hz; the bass register spans 26-87 Hz -- they overlap almost completely

   WHAT THE PREMISE DID NOT INCLUDE IS WHETHER SEPARATING THEM IS AN IMPROVEMENT. Measured with
   musicRenderJob -- four bars through the full chain, t.lowEnd.hp overridden on the track snapshot, master
   bus, mid sum, a 4th-order 120 Hz lowpass for the low band. "Loudness at matched peak" is rms minus peak,
   which is the figure that matters because the master limiter pins the peak: at a pinned peak, more rms is
   a louder record.

     record                                        d loudness@peak   d low crest   d low rms
     deep minimal      sub / shared                    -1.87 dB        +2.50         -4.34
     electro breaks    m1  / shared                    -0.37 dB        -0.26         -0.68
     uk garage         sub / shared                    -3.31 dB        +3.09         -4.46
     amapiano          log / logdrum                   -0.98 dB        +0.55         -2.65
     hard techno       sub / sustained, occ 1.0,
                       kickOverlap 1.0 -- the worst
                       collision the engine composes   -1.78 dB        +1.67         -2.48

   EVERY ONE IS QUIETER AT THE SAME PEAK, and the reason is the thing the premise called a collision: the
   bass's sustained low-frequency energy is what fills BETWEEN the kick transients. Take it away and the low
   band is kick alone -- isolated hits with nothing between them, which is a higher crest factor by
   definition. So the highpass does buy transient separation (+1.7 to +3.1 dB of low-band crest) and it pays
   for it in loudness at close to 1:1. A gentler 45 Hz on the worst record gave -0.82 for +0.92: the same
   ratio. There is no sweet spot; it is a tilt, not a fix.

   Which makes the engine's existing policy correct rather than incomplete. It routes the trade per record on
   the RIGHT axis -- the time relationship between bass and kick:

     split           the record has a separate sub lane to own the bottom, so the bass proper gets out of
                     the way:  clamp(max(kickHz*1.6, subHz*.85), 65, 120)
     sub / log       the bass IS the low end. Highpassing it removes the record. hp 0.
     sustained       a bass holding long notes THROUGH the kick is the one case where they fight in time as
                     well as in frequency:  clamp(kickHz*1.6, 55, 95)
     shared/offbeat  interleaved in time, so they do not need separating in frequency. hp 0.

   This file pins that policy so nobody "completes" it later without re-running the table above. It is the
   second declined item, after 3.1. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log("  "+String(l).padEnd(50)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?"ok  ":"FAIL  ")+(v===undefined?"":v)); };

  const styles=Object.keys(STYLES);
  const rows=[];
  for(let i=0;i<900;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:118+(i%26),energy:3+(i%6),
                          style:styles[i%styles.length],personaIdx:i%3});
    const LE=t.lowEnd; if(!LE) continue;
    const reg=(t.bass&&t.bass.length)?Math.min(...t.bass.map(n=>n.p)):t.rootMidi;
    rows.push({bm:t.voice.bass.model, rel:LE.relationship, hp:LE.hp||0, split:!!t.voice.bass.split,
               kickHz:t.voice.kick.f1||43, subHz:m2f(reg)});
  }
  P("records with a low-end decision", rows.length);
  must("the census is not empty", rows.length>800);

  console.log("");
  console.log("every branch of the policy is actually exercised (or the assertions below are vacuous)");
  /* THE CONTROL. Each rule is checked against a bucket, and a bucket that came back empty would let its
     rule pass on nothing at all -- which is how the contract scorer turned out tautological and how two of
     ay-sub-character's law checks once passed on an empty set. So the buckets are asserted non-empty first,
     and every count is printed whether it passes or not. */
  const B={
    split:      rows.filter(r=>r.split),
    subOrLog:   rows.filter(r=>!r.split&&(r.bm==="sub"||r.bm==="log")),
    sustained:  rows.filter(r=>!r.split&&r.bm!=="sub"&&r.bm!=="log"&&r.rel==="sustained"),
    interleaved:rows.filter(r=>!r.split&&r.bm!=="sub"&&r.bm!=="log"&&(r.rel==="shared"||r.rel==="offbeat"))
  };
  Object.keys(B).forEach(k=>P("  bucket "+k, B[k].length+" record(s)"));
  must("every bucket has members", Object.keys(B).every(k=>B[k].length>0));

  console.log("");
  console.log("THE POLICY: who owns the bottom, decided per record");
  const cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  must("split: the bass proper gets out of the sub lane's way",
       B.split.every(r=>Math.abs(r.hp-cl(Math.max(r.kickHz*1.6,r.subHz*.85),65,120))<.51),
       B.split.length+" record(s), hp in ["+Math.min.apply(null,B.split.map(r=>Math.round(r.hp)))+", "+Math.max.apply(null,B.split.map(r=>Math.round(r.hp)))+"] Hz");
  must("sub and log are never highpassed: the bass IS the low end",
       B.subOrLog.every(r=>r.hp===0), B.subOrLog.length+" record(s), all at hp 0");
  must("sustained: a bass held through the kick is cut kick-relative",
       B.sustained.every(r=>Math.abs(r.hp-cl(r.kickHz*1.6,55,95))<.51),
       B.sustained.length+" record(s), hp in ["+Math.min.apply(null,B.sustained.map(r=>Math.round(r.hp)))+", "+Math.max.apply(null,B.sustained.map(r=>Math.round(r.hp)))+"] Hz");
  must("shared and offbeat: interleaved in time, so not split in frequency",
       B.interleaved.every(r=>r.hp===0), B.interleaved.length+" record(s), all at hp 0");

  console.log("");
  console.log("and the highpass is always either off or musically placed -- never a token cut");
  const set=rows.filter(r=>r.hp>0).map(r=>r.hp);
  P("records with a highpass", set.length+" of "+rows.length+"  ("+(100*set.length/rows.length).toFixed(1)+"%)");
  P("range", Math.min.apply(null,set).toFixed(1)+" - "+Math.max.apply(null,set).toFixed(1)+" Hz");
  must("nothing sits in the dead zone below 55 Hz", set.every(h=>h>=55),
       "a cut under 55 Hz would remove nothing and cost a filter");
  must("nothing above 120 Hz: that would stop being a bass", set.every(h=>h<=120));
  must("and the kick's own fundamental is never cut by the bass filter",
       rows.filter(r=>r.hp>0).every(r=>r.hp>r.kickHz),
       "the cut is always ABOVE the kick, so it separates rather than masks");

  console.log("");
  console.log("the premise of item B, confirmed -- and why it is still declined");
  const noHP=rows.filter(r=>r.hp===0);
  const collide=noHP.filter(r=>r.kickHz>=r.subHz*.9);
  P("no highpass at all", noHP.length+"  ("+(100*noHP.length/rows.length).toFixed(1)+"%)");
  P("... and the kick at or above the bass register", collide.length+"  ("+(100*collide.length/rows.length).toFixed(1)+"%)");
  must("the premise is real: most records share the bottom octave", collide.length>rows.length*.3,
       "so the question was worth asking");
  /* and no assertion here about the verdict. "must(..., true, ...)" is not a check, it is a sentence wearing
     a tick, and this project has already been bitten by a scorer whose 126 assertions could not fail. The
     verdict lives in the table at the top of this file, where it can be re-run and contradicted. */
  P("the verdict", "-0.4 to -3.3 dB loudness at matched peak in 5 of 5 renders (table at the top of this file)");

  console.log("");
  console.log("  NOT CHECKED HERE: the perceptual half. Low-band crest factor says the kick stands out MORE");
  console.log("  with the highpass (+1.7 to +3.1 dB), and loudness says the record is quieter for it. Which");
  console.log("  of those a listener prefers is a mix decision, and it is Jeroen's, not a test's. What the");
  console.log("  measurement settles is only that it is a TRADE -- there is no setting that buys separation");
  console.log("  for free, so the engine is not leaving anything on the table.");
  console.log("");
  console.log(bad?"  "+bad+" CHECK(S) FAILED":"  every check passed");
  process.exit(bad?1:0);
})();`);
