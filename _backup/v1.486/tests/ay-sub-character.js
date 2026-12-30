require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.413 -- THE SUB HAS A CHARACTER, and the fundamental stays clean.

   The `sub` model is drawn on 41.8% of all records and on roughly two in three
   across the techno family, and it read exactly ONE patch field: sine an
   octave down, triangle at pitch, 12 ms attack, one envelope, every time.
   Three more models (latex, bassgtr, m1) read none at all, so 54.2% of records
   carried a fixed or near-fixed bass sound.

   Worth recording that the first diagnosis was the opposite one. I counted 27
   independent r() draws in the patch and concluded the space had incoherent
   corners. It does -- but almost no model READS those fields: sub reads one,
   three read none, and only moog, motif and reese (26% of records between
   them) have a real patch space. The complaint was not incoherent variety, it
   was no variety. Measure which fields the generator consumes before
   designing a patch for it.

   The law this file mainly guards: drive and brightness act on the harmonic
   layer only. The sine fundamental is never distorted and never filtered,
   because that is how a sub chain is built -- colour the harmonic above it and
   leave the bottom alone. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log("  "+String(l).padEnd(46)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?"ok  ":"FAIL  ")+(v===undefined?"":v)); };

  console.log("the table is a set of joint states");
  /* DO NOT CALL THIS ONE names (v1.413). The mock's node-id to kind map is called names, and a local of that
     name shadowed it, so the lookup below returned undefined, every hop read undefined-to-undefined, and two of
     the three law checks passed on an empty set. The third failed and is the only reason it was noticed. */
  const chars=Object.keys(SUB_CHAR);
  must("four characters", chars.length===4, chars.join(", "));
  must("each carries every field", chars.every(k=>{ const c=SUB_CHAR[k];
        return ["atk","hold","rel","pluck","wave","tri","drive","bright"].every(f=>c[f]!==undefined); }));
  /* joint, not a cloud: the fields move together. The brightest is also the most plucked and the fastest to
     attack; the deepest has no drive and no brightness at all. */
  must("deep is the clean one", SUB_CHAR.deep.drive===0&&SUB_CHAR.deep.bright===0&&SUB_CHAR.deep.pluck===0);
  must("plucked attacks fastest and decays", SUB_CHAR.plucked.atk<SUB_CHAR.deep.atk&&SUB_CHAR.plucked.pluck>.5);
  must("driven is the dirtiest", chars.every(k=>SUB_CHAR[k].drive<=SUB_CHAR.driven.drive));
  must("and only driven changes the waveform", chars.filter(k=>SUB_CHAR[k].wave!=="triangle").length===1);

  console.log("");
  console.log("every character is reachable, and the weighting follows the declared character");
  const styles=Object.keys(STYLES);
  const seen={}, byBC={};
  let subs=0;
  for(let i=0;i<900;i++){
    const tr=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:110+(i%50),energy:4+(i%5),
                           style:styles[i%styles.length],personaIdx:i%3});
    const V=tr.voice&&tr.voice.bass; if(!V||V.model!=="sub") continue;
    subs++; seen[V.subChar]=(seen[V.subChar]||0)+1;
    const m=byBC[tr.bassChar]||(byBC[tr.bassChar]={}); m[V.subChar]=(m[V.subChar]||0)+1;
  }
  P("sub records examined", subs);
  must("all four characters are drawn", chars.every(k=>seen[k]>0), chars.map(k=>k+" "+(seen[k]||0)).join(", "));
  const share=(bc,ch)=>{ const m=byBC[bc]||{}; const t=Object.values(m).reduce((a,b)=>a+b,0); return t?(m[ch]||0)/t:0; };
  must("monotone leans deep", share("monotone","deep")>share("monotone","plucked"),
       "deep "+(share("monotone","deep")*100).toFixed(0)+"% vs plucked "+(share("monotone","plucked")*100).toFixed(0)+"%");
  must("octave leans plucked", share("octave","plucked")>share("octave","deep"),
       "plucked "+(share("octave","plucked")*100).toFixed(0)+"% vs deep "+(share("octave","deep")*100).toFixed(0)+"%");
  must("root leans driven over deep", share("root","driven")>share("root","deep"),
       "driven "+(share("root","driven")*100).toFixed(0)+"% vs deep "+(share("root","deep")*100).toFixed(0)+"%");

  console.log("");
  console.log("the graph each character builds");
  function build(ch){
    const before=Object.assign({},KINDS);
    const e0=edges.length;
    const out=node("gain");
    playBass(out,1,36,.3,.8,900,{model:"sub",subTrim:1,subChar:ch},null,null);
    const made={}; Object.keys(KINDS).forEach(k=>{ const d=(KINDS[k]||0)-(before[k]||0); if(d>0) made[k]=d; });
    /* every edge added by this call, as kind -> kind */
    const hops=edges.slice(e0).map(([a,b])=>names[a]+">"+names[b]);
    return {made,hops};
  }
  const G={}; chars.forEach(k=>G[k]=build(k));
  chars.forEach(k=>P(k, JSON.stringify(G[k].made)));
  must("deep builds no waveshaper", !G.deep.made.shaper, JSON.stringify(G.deep.made));
  must("driven does", G.driven.made.shaper===1);
  must("round and plucked do too (they carry drive)", G.round.made.shaper===1&&G.plucked.made.shaper===1);
  must("every character adds exactly one filter", chars.every(k=>G[k].made.filter===1));

  console.log("");
  console.log("THE LAW: the sine fundamental is never coloured");
  /* Two oscillators are made. The sine goes straight to the envelope gain; the harmonic layer is the one that
     may pass a shaper and must pass the filter. If the fundamental ever reached either, this is where it shows. */
  chars.forEach(k=>{
    const hops=G[k].hops;
    const oscToFilter=hops.filter(h=>h==="osc>filter").length;
    const oscToShaper=hops.filter(h=>h==="osc>shaper").length;
    const oscToGain=hops.filter(h=>h==="osc>gain").length;
    P(k+": osc>gain / osc>filter / osc>shaper", oscToGain+" / "+oscToFilter+" / "+oscToShaper);
    must("  "+k+": both oscillators reach a gain first", oscToGain===2, "sine and harmonic both enter a gain");
    must("  "+k+": no oscillator touches a filter directly", oscToFilter===0);
    must("  "+k+": no oscillator touches a shaper directly", oscToShaper===0);
  });

  console.log("");
  console.log("the character reaches the graph as DISTINCT VALUES, not just a distinct shape");
  /* The mock keeps only each AudioParam's latest value, so the envelope's timing cannot be read back here --
     that part needs a real render, and the server was down when this was written. What CAN be checked offline
     is that the two values the character sets directly arrive different for all four: the harmonic layer's
     level and the lowpass above it. If a character were wired but inert, these would collapse. */
  function values(ch){
    const fs=[], gs=[];
    const cf=AC.createBiquadFilter.bind(AC), cg=AC.createGain.bind(AC);
    AC.createBiquadFilter=()=>{ const n=cf(); fs.push(n); return n; };
    AC.createGain=()=>{ const n=cg(); gs.push(n); return n; };
    try{
      const out=node("gain");
      playBass(out,1,36,.3,.8,900,{model:"sub",subTrim:1,subChar:ch},null,null);
    } finally { AC.createBiquadFilter=cf; AC.createGain=cg; }
    return { cutoff:fs.length?Math.round(fs[0].frequency.value):null,
             harmonicGain:gs.length>1?+gs[1].gain.value.toFixed(3):null };
  }
  const V={}; chars.forEach(k=>V[k]=values(k));
  chars.forEach(k=>P(k, "lowpass "+V[k].cutoff+" Hz   harmonic layer gain "+V[k].harmonicGain));
  const cuts=chars.map(k=>V[k].cutoff);
  must("all four lowpass cutoffs differ", new Set(cuts).size===4, cuts.join(" / ")+" Hz");
  must("deep is the darkest", V.deep.cutoff===Math.min.apply(null,cuts));
  must("plucked is the brightest", V.plucked.cutoff===Math.max.apply(null,cuts));
  must("and the harmonic level moves with it", V.plucked.harmonicGain>V.deep.harmonicGain,
       "plucked "+V.plucked.harmonicGain+" vs deep "+V.deep.harmonicGain);
  console.log("");
  console.log("the level trim that was measured, built, and then removed (v1.414 -> v1.415)");
  /* MEASURED IN CHROMIUM, one note per character into a 0.9 s OfflineAudioContext at 48 kHz, midi 36, v=.28,
     subTrim 1, fundamental 32.7 Hz:

       character   attack to 90%   above half until   h2+h3     RMS      peak
       deep            55.3 ms          304 ms        0.0030   -17.7    -8.56
       round           27.2 ms          273 ms        0.0092   -18.0    -7.15
       plucked         25.9 ms           90 ms        0.0036   -24.5    -5.29
       driven          29.1 ms          292 ms        0.0254   -17.6    -8.29

     The four ARE audibly different: driven carries 8.6x deep's upper-partial energy and plucked decays in a
     third of the time. So the v1.413 table is real. But plucked came out 6.9 dB down on RMS with its peak
     matched, nothing downstream corrects for it, and v1.414 therefore added a 'lvl' peak trim and pushed
     plucked up to 1.12 / hold .46.

     THEN THE SAME QUESTION WAS ASKED OF A WHOLE RECORD. musicRenderJob, four bars through the full chain,
     master-bus RMS, the same record and the same baked gainTrim in every row:

       record             deep      plucked, no trim      gap        with the v1.414 trim      gap
       big room techno   -9.58        -11.46             1.88 dB          -11.01             1.43 dB
       deep minimal      -9.77        -11.69             1.92 dB          -11.26             1.49 dB
       tech house        -9.84        -11.44             1.60 dB          -11.16             1.32 dB

     6.9 dB solo is 1.6-1.9 dB in a mix, and the trim bought 0.3-0.45 dB of that: inaudible, and well inside
     the 3 dB the ears already correct live. It cost 1.2 dB of low-end PEAK headroom -- the thing the limiter
     fights -- and 34% of the decay that makes a pluck a pluck. So v1.415 removed it. A plucked bass 1.5 dB
     under a sustained one is not a defect; it is what "different sound" means.

     What this file guards now is the absence, so nobody re-adds it without re-running the record-level
     measurement. MEASURE AT THE SCALE OF THE CLAIM: a note said 6.9 dB, a record said 1.7 dB, and the easy
     number was the wrong one. */
  chars.forEach(k=>P(k, "hold "+SUB_CHAR[k].hold+"   rel "+SUB_CHAR[k].rel+"   pluck "+SUB_CHAR[k].pluck+"   lvl "+(SUB_CHAR[k].lvl==null?"(none, by measurement)":SUB_CHAR[k].lvl)));
  must("no character carries a level trim", chars.every(k=>SUB_CHAR[k].lvl==null),
       "solo RMS parity is worth 0.3-0.45 dB at the master and costs 1.2 dB of low-end peak");
  /* ASKED OF THE VOICE, NOT ITS SOURCE (v1.456; this read playBass's text, and broke the day playBass became the
     level plan's wrapper round bassModels): give a character a level trim and play the same note with and
     without it -- if anything reads it, some gain the note writes moves. The control gives it a brightness change
     instead, which the voice does read, so the probe is shown able to see a difference. */
  const gainsOf=(patch)=>{ const G9=[], made=[]; const cg=AC.createGain; AC.createGain=function(){ const n=cg.call(AC), p=n.gain, sv=p.setValueAtTime, lr=p.linearRampToValueAtTime;
      p.setValueAtTime=function(v){ G9.push(+v); return sv.apply(this,arguments); }; p.linearRampToValueAtTime=function(v){ G9.push(+v); return lr.apply(this,arguments); }; made.push(n); return n; };
    const keep=Object.assign({},SUB_CHAR.deep); Object.assign(SUB_CHAR.deep,patch);
    try{ playBass(AC.createGain(),1,36,.3,.8,900,{model:"sub",subTrim:1,subChar:"deep"},null,null); }catch(e){}
    for(const k of Object.keys(SUB_CHAR.deep)) delete SUB_CHAR.deep[k]; Object.assign(SUB_CHAR.deep,keep); AC.createGain=cg;
    return JSON.stringify(G9.concat(made.map(n=>+n.gain.value))); };   // the scheduled writes and every plain .value
  const plain=gainsOf({}), trimmed=gainsOf({lvl:4}), louder=gainsOf({tri:SUB_CHAR.deep.tri+.5});
  must("  (control) the probe sees a change the voice does read", louder!==plain, 'more of the harmonic layer (tri) changes the gains it writes');
  must("and playBass does not read a lvl", trimmed===plain, 'the same note with a lvl of 4 on its character writes the same gains');
  must("plucked keeps the fastest decay", chars.every(k=>k==="plucked"||SUB_CHAR.plucked.hold<SUB_CHAR[k].hold),
       "hold "+SUB_CHAR.plucked.hold+" vs "+chars.filter(k=>k!=="plucked").map(k=>SUB_CHAR[k].hold).join("/"));
  must("and by a wide margin: at most half the next shortest",
       SUB_CHAR.plucked.hold <= .5*Math.min.apply(null,chars.filter(k=>k!=="plucked").map(k=>SUB_CHAR[k].hold)),
       "the envelope IS the character, so it is not traded for level");
  must("plucked is the only one with a pluck transient",
       chars.filter(k=>SUB_CHAR[k].pluck>0).length===1);

  console.log("");
  console.log("  (the fundamental's cleanliness is structural: the sine's only edge is into the envelope gain,");
  console.log("   while the harmonic layer's gain is what feeds the shaper and the filter)");
  console.log("");
  console.log("v1.422: the pool agrees with how long the character holds");
  /* v1.420 gave the root-centred characters long notes and did not revise the pools, so a monotone record
     (hold .75) could still draw the one envelope that discards the length -- one draw in seven, and the
     reported record got it. Measured at 668 ms, midi 33, v .78, time above half the note's own peak:

       deep 686 ms (1.03 of the note)   round 612 (0.92)   driven 687 (1.03)   plucked 175 ms (0.26), -6.6 dB RMS

     Checked against BASS_HOLD, not against a list of names, so adding a character or changing a fraction
     cannot silently break the pairing. */
  const HOLDS=Object.keys(BASS_HOLD);
  P("characters with a hold fraction", HOLDS.length+"  "+HOLDS.map(k=>k+" "+BASS_HOLD[k]).join(", "));
  must("  (control) every pooled character has a hold fraction",
       Object.keys(SUB_POOL).every(k=>BASS_HOLD[k]!=null),
       "otherwise it silently falls back to the default and this check skips it");
  must("  (control) and every character with a fraction has a pool",
       HOLDS.every(k=>Array.isArray(SUB_POOL[k])));
  const holders=HOLDS.filter(k=>BASS_HOLD[k]>=.65), movers=HOLDS.filter(k=>BASS_HOLD[k]<.65);
  P("  hold >= .65 (must not draw plucked)", holders.join(", "));
  P("  hold <  .65 (a short envelope is the point)", movers.join(", "));
  must("  (control) both sides of the line are populated", holders.length>0&&movers.length>0);
  must("no character that HOLDS can draw a plucked sub",
       holders.every(k=>!SUB_POOL[k].includes("plucked")),
       holders.map(k=>k+" "+(SUB_POOL[k].includes("plucked")?"HAS plucked":"clean")).join(", "));
  must("and the ones that move keep it", movers.some(k=>SUB_POOL[k].includes("plucked")),
       "plucked must remain reachable, or the character is dead code");
  must("octave still LEANS plucked", (()=>{ const p=SUB_POOL.octave.filter(x=>x==="plucked").length;
       return p>SUB_POOL.octave.length/3; })(), "garage and drum & bass are what plucked is for");
  /* and the pools still say what they said: each one's lean is its identity, and replacing plucked must not
     have quietly inverted it. */
  const lean=(k,c)=>SUB_POOL[k].filter(x=>x===c).length;
  must("monotone still leans deep", lean("monotone","deep")>=lean("monotone","round"));
  must("rootPedal leans deepest of all", lean("rootPedal","deep")>=lean("monotone","deep"));
  must("root still leans driven over deep", lean("root","driven")>lean("root","deep"));
  must("every pool still offers at least three characters",
       Object.keys(SUB_POOL).every(k=>new Set(SUB_POOL[k]).size>=3),
       "a pool of two is a switch, not a draw");

  console.log("");
  console.log("every key in the character tables is reachable, or knowingly is not (v1.431)");
  /* THE DEAD-KNOB SCAN, TURNED ON MY OWN TABLES. Six tables are keyed by BASS_CHAR value -- BASS_HOLD,
     SUB_POOL, ACC_SHARE, SLIDE_ODDS, SKEL_ONSETS, SKEL_LHL -- and three of those keys turn out unreachable:
       rolling    136 records, and every rolling style (trance, uplifting trance, psytrance) declares a
                  bassRule, so the writer passes never see one
       walking    180 records, and all four walking styles declare bassRule "groove" -- which already slides
                  on 57.7% of its onsets, so nothing is missing musically
       rootPedal  NO STYLE DECLARES IT AT ALL
     None of that is a bug; it is dead data, which this project removes or documents rather than leaving for
     the next reader to hunt through. It is documented here, with a tripwire: if a style ever adopts one of
     these characters the list below goes stale and this check says so, rather than the note quietly lying. */
  const UNREACHED=["rolling","walking","rootPedal"];
  const declared=new Set(Object.values(BASS_CHAR));
  P("characters any style declares", [...declared].sort().join(", "));
  must("rootPedal is declared by no style", !declared.has("rootPedal"),
       "its entries in all six tables are reserved, not live");
  must("  (control) the other characters ARE declared",
       ["monotone","root","root-fifth","octave","answering"].every(c=>declared.has(c)));
  must("every table carries the same key set", (()=>{
      const keys=Object.keys(BASS_HOLD).sort().join(",");
      return Object.keys(SUB_POOL).sort().join(",")===keys; })(),
      "BASS_HOLD and SUB_POOL must agree, or a character gets a hold with no sub pool or the reverse");
  /* THIS CHECK FOUND SOMETHING BETTER THAN IT WAS LOOKING FOR (v1.431). Its first version failed, and not
     because a rolling or walking style had dropped its bassRule: BASS_CHAR carried EIGHT keys naming styles
     the engine cannot compose -- deep house, disco house, french house, soulful house, big beat, breaks,
     techno, industrial -- so (STYLES[k]||{}).bassRule was undefined for them and the every() collapsed.
     They were dead keys, removed at v1.431. The one that mattered is techno: it looks like a style, it is
     not one, and twice in this project a test asked the composer for it, had the name nulled, and measured
     fifty-three random styles believing it had measured techno. So the assertion below is the one that would
     have prevented the trap rather than tripping over it. */
  const ghosts=Object.keys(BASS_CHAR).filter(k=>!(k in STYLES));
  P("keys naming a style that does not exist", ghosts.length+(ghosts.length?"   "+ghosts.join(", "):""));
  must("every character key names a real style", ghosts.length===0,
       "a plausible non-style in this table is a trap, not documentation");
  must("and every real style declares a character",
       Object.keys(STYLES).every(k=>BASS_CHAR[k]!=null),
       Object.keys(STYLES).filter(k=>BASS_CHAR[k]==null).join(",")||"all 53, none on the fallback");
  must("the unreachable list is accurate", UNREACHED.every(c=>{
      if(c==="rootPedal") return !declared.has(c);
      const named=Object.keys(BASS_CHAR).filter(k=>BASS_CHAR[k]===c);
      return named.length>0&&named.every(k=>!!(STYLES[k]||{}).bassRule); }),
      "a style adopting one of these without a bassRule would make its table entries live and this note stale");

  console.log("");
  console.log("v1.434: the sine is in a register a speaker can play");
  /* From a listener report, deep minimal in A minor: "the bass is almost not sounding". The sine sat an
     octave below the written note unconditionally, and written roots run C1-B1 (32.7-61.7 Hz), so it ran
     16.4-30.9 Hz: 89% of sub records sounded their fundamental below 30 Hz, 99% below 40. Checked at the
     oscillator, for every written pitch the engine can use, and for every character. */
  const regRows=[];
  for(let m=24;m<=47;m++) for(const ch of chars){
    const os=[]; const co=AC.createOscillator.bind(AC);
    AC.createOscillator=()=>{ const o=co(); os.push(o); return o; };
    try{ playBass(node("gain"),1,m,.5,.8,900,{model:"sub",subTrim:1,subChar:ch},null,null); }
    finally{ AC.createOscillator=co; }
    regRows.push({m,ch,sine:os[0]&&os[0].frequency.value,harm:os[1]&&os[1].frequency.value});
  }
  must("  (control) the probe read both oscillators", regRows.every(r=>r.sine>0&&r.harm>0));
  must("the sine never sits below 40 Hz", regRows.every(r=>r.sine>=40),
       "lowest "+Math.min.apply(null,regRows.map(r=>r.sine)).toFixed(1)+" Hz; it was 16.4");
  must("and never climbs past one octave above that", regRows.every(r=>r.sine<80),
       "highest "+Math.max.apply(null,regRows.map(r=>r.sine)).toFixed(1)+" Hz");
  /* v1.435: and the harmonic layer stays on the written note. v1.434 kept it an octave over the sine, which
     moved the body of the bass up an octave with it -- the next listener report was "no oomph". Unison where
     the sine lands on the written note, the original octave layout where it lands below. */
  must("the harmonic layer is on the written note, or its first audible octave",
       regRows.every(r=>{ let hm=r.m; while(440*Math.pow(2,(hm-69)/12)<40) hm+=12;
         return Math.abs(r.harm-440*Math.pow(2,(hm-69)/12))<1e-6; }));
  must("it is never below the sine, and at most an octave above it",
       regRows.every(r=>r.harm>=r.sine-1e-9&&r.harm<=2*r.sine+1e-9));
  must("the reported records' A1 sounds 55 Hz in both layers", (()=>{ const r=regRows.find(x=>x.m===33);
       return Math.abs(r.sine-55)<.01&&Math.abs(r.harm-55)<.01; })(),
       "27.5 + 55 at v1.433 (inaudible sine), 55 + 110 at v1.434 (no oomph)");
  must("an octave-jumped note keeps the original layout", (()=>{ const r=regRows.find(x=>x.m===45);
       return Math.abs(r.harm/r.sine-2)<1e-6; })(), "sine an octave under the harmonic");

  console.log("");
  console.log(bad?"  "+bad+" CHECK(S) FAILED":"  every check passed");
  process.exit(bad?1:0);
})();`);
