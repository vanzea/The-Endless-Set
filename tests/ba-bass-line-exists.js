require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.417 -- THE BASSLINE HAS TO EXIST. From a listener report, which is the strongest evidence there is:
   "In the following song I hear no bass where the bass should be playing", with a TC8 code.

   That record decoded to seed 2079713932 / deep minimal / 124 bpm / camelot 8 / energy 4, and its entire
   bassline was ONE note: {s:0, p:33, l:2}. A single 0.22 s stab at the top of each bar, against 128 kicks,
   151 hats and 129 percussion hits over the same 32 bars -- and the arrangement had made the bass this
   record's motif. Bars 0-15 are the intro and have no bass by design; from bar 16 there was exactly one bass
   event per bar.

   TWO CAUSES, ONE OF THEM MINE.

   1. v1.412's "calm line" was two flat multipliers: density x0.68, odd sixteenths x0.42. Correct for the case
      it was built for (hard techno at 8.9 notes a bar) and wrong for anything already sparse, because a
      multiplier cannot know how busy the line was to begin with. For this record -- density
      (.28+4*.05)*.72*.65 = 0.2246 over the twelve non-kick steps of a four-floor bar:

                                         expected notes    P(the gate writes NOTHING)
        v1.412's flat multipliers              1.43                 20.8%
        without them                           2.61                  4.9%

      A 4.2x regression. One deep minimal record in five.
   2. And underneath that, the writer is a gate over independent steps, so SOME fraction of bars come up empty
      however good the expected yield is. 4.9% was already too high. Censused over 1,500 records at v1.416:

        0 notes  5      1 note  43      2 notes  105      -> 10.2% at two or fewer
        and 3.5% of ALL records sat at two or fewer WHILE the bass was the record's motif
        `monotone` worst at 22.0%, `root` 16.5%, `octave` 15.6%; `rolling`/`walking`/`root-fifth` near zero

   THE FIX, in two parts, by Jeroen's decision ("fix the cause + a floor of 3", "scale it down for sparse
   styles"):
     calm is a COMPRESSOR, not an attenuator. Its weighting now moves weight off the odd sixteenths and onto
       the offbeat eighths, RENORMALISED to the same total -- the character for free, no notes lost -- and only
       pulls the count back if the line would still exceed CALM_MAX (4.2) notes a bar.
     a FLOOR, placed after the bass law rather than after the writer, because the law deletes an unlicensed
       note on step 0 and was taking a just-filled line of three back down to two. Repairs go after every
       writer and every law and before pubBass().

   MEASURED AFTER, same 1,500 records:

     metric                              v1.416        v1.417
     records with 0 notes                    5             0
     records with 1 note                    43             0
     two or fewer                  153 (10.2%)    23 (1.53%)
     ... and the bass is the motif   53 (3.5%)             0
     mean notes a bar                     5.80          6.45
     `monotone` mean / <=2           4.48 / 22.0%   5.13 / 2.6%

   and the nervousness fix v1.412 was asked for is intact, better on the metric that mattered:

     style            notes/bar        on an odd sixteenth
     hard techno    8.9 -> 7.7            45% -> 34%
     acid          11.3 -> 11.5            51% -> 50%   (acid must stay nervous, and does)
     deep minimal          5.0                     16%

   All 23 records still at two are one of exactly three intended cases: an odd cycle (floor scaled to cycle
   length), or a style declaring bassDensity <= .45 (pop ambient .25, raster .42 via its contract). This file
   asserts that nothing else gets there. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log("  "+String(l).padEnd(46)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?"ok  ":"FAIL  ")+(v===undefined?"":v)); };

  console.log("the reported record, pinned by its own seed");
  /* THE REGRESSION PIN. Not a fingerprint of the whole line -- that would break on any future composer
     change and teach nothing -- but the one property the listener reported: it has a bassline. */
  const R=composeTrack({seed:2079713932,style:"deep minimal",bpm:124,camelot:8,energy:4,producerIdx:0,personaIdx:0,speechBoost:true});
  P("style / bassChar / model", R.genre+" / "+R.bassChar+" / "+R.voice.bass.model);
  P("the line", JSON.stringify((R.bass||[]).map(b=>b.s+"@"+b.p+"/l"+b.l)));
  P("low-end occupancy", R.lowEnd.evidence.occupancy+"   (was 0.125 at v1.416)");
  must("it is deep minimal at energy 4", R.genre==="deep minimal"&&R.energy===4, "the spec still resolves as reported");
  must("and it has a bassline, not a note", (R.bass||[]).length>=3, (R.bass||[]).length+" notes");
  must("with the root stated on the one", (R.bass||[]).some(b=>b.s===0));

  console.log("");
  console.log("the guarantee, over 1500 records");
  const styles=Object.keys(STYLES);
  const rows=[];
  for(let i=0;i<1500;i++){
    const r=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:118+(i%26),energy:3+(i%6),
                          style:styles[i%styles.length],personaIdx:i%3});
    const S9=STYLES[r.tGenre||r.genre]||{};
    const L9=r.oddL||16;
    rows.push({n:(r.bass||[]).length, oddL:r.oddL||0, bassChar:r.bassChar, genre:r.genre,
               /* ASK THE ENGINE, DO NOT RE-DERIVE (v1.428). This read BASS_SKEL directly, which is the
                  AUTHORED table only -- so once v1.428 started deriving a skeleton for every other style,
                  the flag said "no skeleton" for forty of them and the buckets below stopped explaining
                  anything. Same mistake as reading STYLES[genre].bassRule instead of tr.bassRule, and as
                  reading raster's base bassDensity while its contract overrides it. Third time. */
               motif:musicMotif(r), declared:S9.bassDensity,
               skel:!!bassSkelFor(r.tGenre||r.genre), authored:!!BASS_SKEL[r.tGenre||r.genre],
               rule:r.bassRule||null, is303:r.voice.bass.model==="303",
               sounding:(r.bass||[]).reduce((a,x)=>a+(x.l||1),0)/L9});
  }
  const N=rows.length, hist={};
  rows.forEach(r=>{ const k=r.n>=8?"8+":String(r.n); hist[k]=(hist[k]||0)+1; });
  P("note-count histogram", JSON.stringify(hist));
  P("mean notes a bar", (rows.reduce((a,r)=>a+r.n,0)/N).toFixed(2)+"   (5.80 at v1.416)");
  must("NO record has an empty bassline", rows.every(r=>r.n>0), "was 5 of 1500");

  console.log("");
  console.log("THE PROPERTY THAT WAS ACTUALLY REPORTED: how much of the bar has bass in it");
  /* THE COUNT FLOOR WAS MEASURING THE WRONG THING, AND v1.427 EXPOSED IT.
     This file used to assert that no record ships a single note, which was right at v1.417: a lone note was
     2 sixteenths long, so one note meant a 0.13 sounding fraction -- the reported record exactly, a 0.22 s
     stab in a 1.9 s bar. But v1.420 made length a fraction of the gap to the successor, so the sounding
     fraction now lands near the character's hold fraction REGARDLESS of count. Then v1.427 gave ambient
     techno a deliberate one-onset skeleton and this file went red on five records.
     Measured at v1.427: every one-note record sounds for 0.75 of its bar; two-note records 0.75; records
     with three or more, 0.69 median. So a one-note line is not a thin line any more, it is one LONG note --
     and it has MORE bass in the bar than the typical multi-note record.
     So the guarantee is restated as the thing the listener reported. It would still have caught his record
     (0.13) and it correctly passes a deliberate one-onset ambient techno line (0.75). Count is reported
     below but no longer asserted, because a count floor now forbids a legitimate musical choice while
     guaranteeing nothing about audibility. */
  const snd=rows.map(r=>r.sounding).sort((a,b)=>a-b);
  const q=x=>snd[Math.floor(x*(snd.length-1))];
  P("sounding fraction of the bar", "min "+q(0).toFixed(2)+"   p5 "+q(.05).toFixed(2)
    +"   median "+q(.5).toFixed(2)+"   max "+q(1).toFixed(2));
  P("the reported record, for scale", "0.13   (1 note of length 2 in a 16-step bar)");
  must("every record has real bass in the bar", rows.every(r=>r.sounding>=0.20),
       "worst "+q(0).toFixed(2)+" against a floor of 0.20; the reported defect measured 0.13");
  must("  (control) and the measure is not saturated", q(0)<0.95&&q(1)>0.4,
       "if every record read 1.0 this assertion would be free");
  must("the bass is never the motif on an inaudible line",
       rows.every(r=>!(r.sounding<0.25&&r.motif==="bass")), "was 53 of 1500 by the old count measure");
  must("and a one-note line is a LONG note, not a short one",
       rows.filter(r=>r.n===1).every(r=>r.sounding>=0.5),
       rows.filter(r=>r.n===1).length+" one-note record(s), all sounding at least half the bar");

  console.log("");
  console.log("everything still under three notes is one of the three INTENDED cases");
  const thin=rows.filter(r=>r.n<3);
  const odd=thin.filter(r=>r.oddL>0), sparse=thin.filter(r=>!r.oddL&&(r.declared<=.45||r.genre==="raster"));
  const skel=thin.filter(r=>r.skel&&!r.oddL);
  const other=thin.filter(r=>!(r.oddL>0)&&!(r.declared<=.45||r.genre==="raster")&&!r.skel);
  P("under three, total", thin.length+"  ("+(100*thin.length/N).toFixed(2)+"%)");
  P("  odd cycles (floor scales with the cycle)", odd.length);
  P("  styles declaring bassDensity <= .45", sparse.length);
  P("  styles declaring a rhythm skeleton (v1.427)", skel.length);
  P("  anything else", other.length+(other.length?"  "+JSON.stringify(other.slice(0,6).map(r=>r.genre+"/"+r.n)):""));
  must("nothing else is thin", other.length===0);
  must("  (control) a declared skeleton really is the reason, not a get-out",
       skel.every(r=>r.sounding>=0.5),
       skel.length+" record(s), every one sounding at least half the bar -- the floor yields to a declared"
       +" skeleton only where the hold pass fills the bar anyway");
  /* THE CONTROLS. Every bucket above has to be non-empty or its rule passed on nothing, and the floor has to
     have actually FIRED somewhere or this whole file is asserting a coincidence. raster is read by genre as
     well as by declared density on purpose: its base STYLES entry says .5 while its STYLE_CONTRACT hard block
     overrides to .42, and the writer sees the resolved value. Reading the base table is what made six raster
     records look unexplained during the work. */
  must("  (control) odd-cycle records exist in the sample", rows.some(r=>r.oddL>0));
  must("  (control) sparse-declared records exist", rows.some(r=>r.declared<=.45));
  must("  (control) monotone records exist", rows.some(r=>r.bassChar==="monotone"),
       "or the monotone figures below are vacuous");
  must("  (control) the floor actually fires: records sit exactly ON it", rows.some(r=>r.n===3)&&rows.some(r=>r.n===2),
       rows.filter(r=>r.n===3).length+" at three, "+rows.filter(r=>r.n===2).length+" at two");

  console.log("");
  console.log("per character: the calm ones are calm without being empty");
  const byC={}; rows.forEach(r=>{ const b=byC[r.bassChar]||(byC[r.bassChar]={n:0,notes:0,thin:0}); b.n++; b.notes+=r.n; if(r.n<=2)b.thin++; });
  Object.keys(byC).sort().forEach(k=>P("  "+k, byC[k].n+" records, mean "+(byC[k].notes/byC[k].n).toFixed(2)+", <=2 in "+(100*byC[k].thin/byC[k].n).toFixed(1)+"%"));
  /* THE GATE POPULATION IS GONE, AND THE ASSERTION HAD TO FOLLOW (v1.428). This section asserted a
     note-count mean for "monotone styles still on the shared gate" -- which was the right population at
     v1.427, when five styles had skeletons and the rest did not. v1.428 derives a skeleton for every style,
     so that bucket is EMPTY and the mean read NaN. An assertion whose population has been designed out of
     existence is not protecting anything, so it is restated on the property that survives the change and is
     the one the listener reported: how much of the bar has bass in it, per character. */
  const byChar={};
  rows.forEach(r=>{ const b=byChar[r.bassChar]||(byChar[r.bassChar]={n:0,snd:0,thin:0,notes:0}); b.n++;
    b.snd+=r.sounding; b.notes+=r.n; if(r.sounding<0.3)b.thin++; });
  Object.keys(byChar).sort().forEach(k=>P("  "+k, byChar[k].n+" records, sounding "
    +(byChar[k].snd/byChar[k].n).toFixed(2)+", mean notes "+(byChar[k].notes/byChar[k].n).toFixed(2)));
  must("  (control) every character is represented", Object.keys(byChar).length>=7);
  must("every character fills a real part of the bar",
       Object.keys(byChar).every(k=>byChar[k].snd/byChar[k].n>=0.45),
       "worst "+Math.min.apply(null,Object.keys(byChar).map(k=>byChar[k].snd/byChar[k].n)).toFixed(2));
  /* A FLAT 0.30 PER-RECORD FLOOR WAS WRONG, AND THE TABLE SAYS SO. rolling declares BASS_HOLD .30 -- a
     trance offbeat IS a pluck -- so a per-record floor of 0.30 sat above that character's own design point
     and failed records that were behaving exactly as declared. The global 0.20 floor above already catches
     the reported defect (0.13). What is worth asserting per character is the thing no other test checks:
     that the hold pass actually DELIVERS what BASS_HOLD declares, which ties the two tables together.
     Measured at v1.428, sounding fraction against declared hold: monotone .79/.75, walking .79/.70,
     root .75/.70, root-fifth .63/.55, octave .59/.45, answering .56/.50, rolling .47/.30 -- every one at or
     above its declaration, because the anchor and the wrap-around gap add a little on top. */
  /* AND IT IS COMPARED ONLY WHERE THE HOLD PASS ACTUALLY RUNS (v1.431). This first compared every
     character's sounding fraction against BASS_HOLD and passed -- including 'rolling' at .47 against a
     declared .30. But the hold pass is guarded !bassRuleX && !is303, and EVERY rolling style (trance,
     uplifting trance, psytrance) and every walking style (downtempo, jazz electronic, soul house, organic
     beats) declares a bassRule, so their lines are written wholesale and the hold pass never touches them.
     Those two rows were agreeing by coincidence: the number came from the written rules' own note lengths,
     not from the table the assertion names. A check that passes for the wrong reason is the thing this suite
     exists to avoid, so the population is now the one the pass governs. */
  const govC={};
  rows.forEach(r=>{ if(r.rule||r.is303||r.oddL) return;
    const b=govC[r.bassChar]||(govC[r.bassChar]={n:0,snd:0}); b.n++; b.snd+=r.sounding; });
  P("  characters the hold pass governs", Object.keys(govC).sort().join(", "));
  P("  characters it never sees", Object.keys(byChar).filter(k=>!govC[k]).sort().join(", ")
    +"   (every style declaring them writes its own line)");
  must("  (control) the governed population is not empty", Object.keys(govC).length>=5);
  must("the hold pass delivers what each character declares",
       Object.keys(govC).every(k=>{ const want=BASS_HOLD[k]; if(want==null) return true;
         const got=govC[k].snd/govC[k].n; return got>=want*0.9&&got<=want*2.2; }),
       Object.keys(govC).filter(k=>BASS_HOLD[k]!=null)
         .map(k=>k+" "+(govC[k].snd/govC[k].n).toFixed(2)+"/"+BASS_HOLD[k]).join("  "));
  must("  (control) and BASS_HOLD covers the characters seen",
       Object.keys(byChar).filter(k=>BASS_HOLD[k]!=null).length>=7,
       "a character with no declared hold would pass the check above for free");
  must("the holding characters really do hold longest",
       byChar.monotone&&byChar.rolling&&(byChar.monotone.snd/byChar.monotone.n)>(byChar.rolling.snd/byChar.rolling.n),
       "monotone "+(byChar.monotone?(byChar.monotone.snd/byChar.monotone.n).toFixed(2):"?")
       +" vs rolling "+(byChar.rolling?(byChar.rolling.snd/byChar.rolling.n).toFixed(2):"?"));

  console.log("");
  console.log("v1.412's nervousness fix survived the compressor");
  function prof(style,n,bpm){
    let notes=0,recs=0,oddN=0,tot=0,minN=99;
    for(let i=0;i<n;i++){
      const r=composeTrack({seed:(i*2246822519)>>>0,camelot:1+(i%12),bpm:bpm,energy:5+(i%4),style:style,personaIdx:i%3});
      const b=r.bass||[]; recs++; notes+=b.length; minN=Math.min(minN,b.length);
      b.forEach(x=>{ tot++; if(x.s%2===1) oddN++; });
    }
    return {npb:notes/recs, odd:oddN/Math.max(1,tot), min:minN};
  }
  /* named styles only: "techno" is NOT in STYLES, the sanitiser nulls it and the composer picks at random,
     which is how an earlier suite came to measure 53 random styles and pass for the wrong reason. */
  must("  (control) every style named here exists", ["hard techno","acid","deep minimal","hypnotic techno"].every(s=>s in STYLES));
  const H=prof("hard techno",200,145), A=prof("acid",200,130), D=prof("deep minimal",200,124);
  P("hard techno", H.npb.toFixed(1)+" notes/bar, "+(100*H.odd).toFixed(0)+"% on an odd sixteenth   (8.9 / 45% at v1.412)");
  P("acid", A.npb.toFixed(1)+" notes/bar, "+(100*A.odd).toFixed(0)+"% on an odd sixteenth   (11.3 / 51% baseline)");
  P("deep minimal", D.npb.toFixed(1)+" notes/bar, "+(100*D.odd).toFixed(0)+"% on an odd sixteenth");
  must("acid is still the nervous one", A.odd>H.odd+.1&&A.npb>H.npb+2,
       "acid must not be calmed -- it is the one style whose character IS restlessness");
  must("hard techno is calmer than acid on both counts", H.odd<.40&&H.npb<9.5);
  must("the calm styles are the calmest", D.odd<H.odd&&D.odd<.25);
  must("and no named style can go thin", H.min>=3&&A.min>=3&&D.min>=3,
       "mins: hard "+H.min+", acid "+A.min+", deep minimal "+D.min);

  console.log("");
  console.log("v1.420: AND THE NOTES HAVE TO LAST -- length is taken from the gap to the next note");
  /* Second report on the same record: "there is a bass sound, but it's far too short to be really heard".
     Censused at v1.419 over 7,724 written notes: the DEFAULT RULE HAD NEVER WRITTEN A NOTE LONGER THAN TWO
     SIXTEENTHS -- max l 2, mean 1.39, 4,761 of them a single sixteenth. Only roller (max 10, mean 5.45) and
     dembow (max 3) held anything. A monotone character, whose description is "states a note and holds it",
     had no mechanism with which to hold. The reported record was 242 / 242 / 121 ms in a 1,935 ms bar.

     Length now comes from the gap to the successor, scaled by BASS_CHAR. Measured after, at record level
     through musicRenderJob, 4 bars, master bus, loudness at matched peak -- including the cases where the
     longer notes reclassify the record as 'sustained' and so switch the kick-relative highpass ON:

       the reported record  (sub, hp stays 0)      +0.66 dB at matched peak, +1.47 dB low band, 31% -> 81% sounding
       hard techno / moog   (hp 0 -> 73)           +0.23 dB
       drum & bass / reese  (hp 0 -> 72)           +0.86 dB

     Net positive everywhere measured, which is consistent with the v1.416 finding: sustained low-frequency
     energy is what fills between kick transients, so it pays for the highpass it triggers. */
  const R2=composeTrack({seed:2079713932,style:"deep minimal",bpm:124,camelot:8,energy:4,producerIdx:0,personaIdx:0,speechBoost:true});
  const sd2=15/R2.bpm;
  P("the reported record, note lengths", JSON.stringify((R2.bass||[]).map(b=>b.s+"@l"+b.l))+"  =  "+
    (R2.bass||[]).map(b=>Math.round((b.l||1)*sd2*1000*.92)+"ms").join(" / "));
  P("sounding fraction of the bar", ((R2.bass||[]).reduce((a,b)=>a+(b.l||1),0)/16).toFixed(3)+"   (0.313 at v1.419)");
  must("its longest note is no longer a click", Math.max.apply(null,(R2.bass||[]).map(b=>(b.l||1)*sd2*1000*.92))>420,
       "over 420 ms; it was 242 ms");

  const Lstat={}; const ruleL={};
  for(let i=0;i<900;i++){
    const r=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:118+(i%26),energy:3+(i%6),
                          style:styles[i%styles.length],personaIdx:i%3});
    /* READ THE ENGINE'S OWN JUDGEMENT, NOT A RE-DERIVATION (v1.420). This line first said
       STYLES[genre].bassRule, and got five records wrong: bassRuleX is also drawn probabilistically from
       analordOdds/accentOdds, and the resolved spec can pick up a bassRule from a producer, persona or
       archetype overlay that the base STYLES table does not show. Those five looked like default-rule
       records overlapping their successors -- i.e. like a bug in the hold pass -- when in fact the hold pass
       had correctly declined to touch them. So the track publishes tr.bassRule now, and this reads it. Same
       mistake as reading raster's base bassDensity while the contract overrides it. */
    const rule=r.bassRule||"(default)", L9=r.oddL||16;
    const ord=(r.bass||[]).slice().sort((a,b)=>a.s-b.s);
    ord.forEach((nb,k)=>{
      const nx=ord[(k+1)%ord.length];
      const gap=ord.length===1?L9:((((nx.s-nb.s)%L9)+L9)%L9||L9);
      const c=Lstat[r.bassChar]||(Lstat[r.bassChar]={n:0,sum:0,max:0,over:0,dflt:0,dfltOver:0});
      c.n++; c.sum+=(nb.l||1); if((nb.l||1)>c.max)c.max=(nb.l||1); if((nb.l||1)>gap)c.over++;
      if(!r.bassRule&&r.voice.bass.model!=="303"){ c.dflt++; if((nb.l||1)>gap) c.dfltOver++; }
      const q=ruleL[rule]||(ruleL[rule]={n:0,sum:0,max:0}); q.n++; q.sum+=(nb.l||1); if((nb.l||1)>q.max)q.max=(nb.l||1);
    });
  }
  Object.keys(Lstat).sort().forEach(k=>P("  "+k, "mean l "+(Lstat[k].sum/Lstat[k].n).toFixed(2)+", max "+Lstat[k].max));
  must("  (control) the pass fired: notes longer than the old ceiling of 2 exist",
       Object.keys(Lstat).some(k=>Lstat[k].max>2), "or nothing below is testing anything");
  /* The guarantee is the hold pass's, so it is asserted over the lines the hold pass OWNS: the default rule
     on a non-303 model. The written rules overlap on purpose and always have -- measured at v1.420: roller
     33.3% of its notes (worst excess 6 steps, l8 into a gap of 2), groove 15.1%, dembow 7.4%, log 1.0%, and
     the 303's own articulation 3.7%. Those are legato by design and predate this work; asserting over them
     would be asserting someone else's intent. */
  const dfltN=Object.values(Lstat).reduce((a,v)=>a+v.dflt,0), dfltOver=Object.values(Lstat).reduce((a,v)=>a+v.dfltOver,0);
  P("default-rule notes examined", dfltN);
  must("  (control) the default rule is well represented", dfltN>2000, "or the guarantee below is thin");
  must("NO default-rule note outlasts the gap to its successor", dfltOver===0,
       dfltOver+" of "+dfltN+" -- the hold pass clamps to the gap, so two of its notes never overlap");
  must("the pedal-and-hold characters hold longest",
       Lstat.monotone&&Lstat.rolling&&(Lstat.monotone.sum/Lstat.monotone.n)>(Lstat.rolling.sum/Lstat.rolling.n),
       "monotone "+(Lstat.monotone?(Lstat.monotone.sum/Lstat.monotone.n).toFixed(2):"?")+" vs rolling "+(Lstat.rolling?(Lstat.rolling.sum/Lstat.rolling.n).toFixed(2):"?"));
  must("and rolling stays a pluck", Lstat.rolling&&Lstat.rolling.max<=1,
       "the trance offbeat is a pluck by identity, not a held note");

  console.log("");
  console.log("  and the written rules were not touched: a style that wrote its own line owns its own line");
  ["psylock","trance","ebm","analord"].forEach(k=>{ if(ruleL[k]) P("  "+k, "mean l "+(ruleL[k].sum/ruleL[k].n).toFixed(2)+", max "+ruleL[k].max); });
  must("  (control) those rules are present in the sample", ["psylock","trance","ebm","analord"].every(k=>!!ruleL[k]));
  must("the l:1 rules are still all l:1", ["psylock","trance","ebm","analord"].every(k=>ruleL[k].max===1),
       "psylock/trance/ebm/analord write a single sixteenth on purpose");
  must("and roller still sustains on its own terms", !ruleL.roller||ruleL.roller.max>=6);

  console.log("");
  console.log("v1.432: no third on the downbeat, and why the register rule was declined");
  /* R11, the actionable half. Measured before: 24 records of 2,339 put a third -- interval 3 or 4 above the
     root -- on step 0. The hand-off forbids it and its own evidence says why (E25: a third in the bass can
     sound sour; in the sub register roots and fifths work best), and on the downbeat it is the note the ear
     takes as the harmony's foundation. The anchor licence always writes the root, so these came from the
     gate or from the persona motif quote landing on step 0. Repaired by moving the PITCH to the root rather
     than deleting the note, because deleting it would re-open the "bass off the one" question the v1.411
     licence settled. Runs for every rule and every model: no written rule intends a third there either. */
  let zN=0, zThird=0, zRoot=0;
  const ivH={};
  for(let i=0;i<1200;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:110+(i%50),energy:2+(i%7),
                          style:styles[i%styles.length],personaIdx:i%3,producerIdx:i%5});
    (t.bass||[]).filter(n=>n.s===0).forEach(n=>{ zN++;
      const iv=(((n.p-t.rootMidi)%12)+12)%12; ivH[iv]=(ivH[iv]||0)+1;
      if(iv===3||iv===4) zThird++; if(iv===0) zRoot++; });
  }
  P("notes on step 0", zN);
  P("intervals above the root", JSON.stringify(ivH));
  must("  (control) there are step-0 notes to check", zN>500);
  must("not one third on the downbeat", zThird===0, "was 24 of 2,339 records");
  must("and the downbeat is overwhelmingly the root", zRoot/zN>0.85,
       (100*zRoot/zN).toFixed(1)+"% of step-0 notes");

  console.log("");
  console.log("  R9, THE REGISTER RULE: DECLINED, and the arithmetic is the reason.");
  /* The hand-off asks for the tonic fundamental in 40-55 Hz. That window spans 12*log2(55/40) = 5.51
     semitones. Twelve chromatic keys span 12. So AT MOST 6 OF 12 KEYS CAN BE INSIDE IT whatever the base --
     and the engine already has exactly 6, which is the 49.9% the audit recorded as a shortfall.
     Applying its octave rule literally (per key, the octave at least 36 Hz and closest to 48) moves only C
     and C#, and moves them UP an octave to 65.4 and 69.3 Hz, making C the highest-rooted key of the twelve.
     Both arrangements span 1.89:1. The only difference is the centre: ours 44.9 Hz against its 50.4, where
     it targets 48 -- a tie, bought by inverting the chromatic order.
     And the base cannot simply shift: rootMidi 24 is pinned by key CORRECTNESS, not by register taste. It
     was 26 until v1.143, when every track was found to sound two semitones above its printed key. */
  const F=m=>440*Math.pow(2,(m-69)/12);
  P("window 40-55 Hz, in semitones", (12*Math.log2(55/40)).toFixed(2));
  P("twelve keys span", "12.00");
  P("so the most keys that can fit", Math.floor(12*Math.log2(55/40))+1+" of 12");
  P("our span", F(24).toFixed(1)+" to "+F(35).toFixed(1)+" Hz, centre "+Math.sqrt(F(24)*F(35)).toFixed(1));
  must("the window cannot hold more than half the keys", 12*Math.log2(55/40)<6,
       "5.51 semitones against 12 -- the rule is unachievable as a target, not unimplemented");
  /* asked of composed records (v1.455; this used to look for the line in the source): every record's root has the
     pitch class its printed key names, and sits in the octave above C1 */
  { const sty9=Object.keys(STYLES); let n9=0, wrong=0, low=0, ex9='';
    for(let i=0;i<300;i++){ const t=composeTrack({seed:(i*2654435761)>>>0,style:sty9[i%sty9.length],camelot:1+(i%12),bpm:118+(i%18),energy:3+(i%6)});
      const nm=String(t.key||'').split(' ')[0]; if(!(nm in NOTE_IDX)) continue; n9++;
      if(((t.rootMidi%12)+12)%12!==NOTE_IDX[nm]){ wrong++; if(!ex9) ex9=t.key+' on MIDI '+t.rootMidi; }
      if(t.rootMidi<24||t.rootMidi>38) low++; }
    must("and our base is the one key correctness requires", n9>200&&wrong===0&&low===0,
         wrong+' of '+n9+' records off their printed key'+(ex9?' (e.g. '+ex9+')':'')+'; rootMidi 24 = C1. It was 26 until v1.143, when every track sounded two semitones sharp'); }

  console.log("");
  console.log(bad?"  "+bad+" CHECK(S) FAILED":"  every check passed");
  process.exit(bad?1:0);
})();`);
