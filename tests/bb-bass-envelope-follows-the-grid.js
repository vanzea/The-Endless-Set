require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* HARNESS UPGRADE (v1.424): this mock used to throw the TIME away -- setValueAtTime(v){o.value=v;} keeps the
   value and drops the `when`. That is why every envelope question in this project has needed a real browser.
   The times are recorded now, so a suite can ask when a note ends without rendering a single sample. */
global.__PEV=[];
function mkParam(){ const o={value:0,ev:[],
  setValueAtTime(v,t){o.value=v;o.ev.push(t);global.__PEV.push(t);},
  linearRampToValueAtTime(v,t){o.value=v;o.ev.push(t);global.__PEV.push(t);},
  exponentialRampToValueAtTime(v,t){o.value=v;o.ev.push(t);global.__PEV.push(t);},
  setTargetAtTime(v,t){o.value=v;o.ev.push(t);global.__PEV.push(t);},
  cancelScheduledValues(){},cancelAndHoldAtTime(){}}; return o; }
global.mkParam=mkParam;
{ const node0=node; global.node=function(kind){ const n=node0(kind); n.stop=function(t){ if(typeof t==="number"&&isFinite(t)) global.__PEV.push(t); }; return n; }; }   // a stop time is recorded too
/* v1.424 -- ITEMS C AND D OF THE BASS SOUND WORK. One is a one-model fix; the other is declined.

   C, GRID-RELATIVE DECAY. The scheduler computes a note's duration as b.l*stepDur*.92, so a model whose
   envelope is written as a fraction of `dur` tracks both tempo and note length for free. Eleven of the twelve
   do. Measured in Chromium on a 668 ms note (the reported record's own longest), as the fraction of the note
   each model stays above half its peak:

     wub 1.22  glide 1.07  sub 1.03  reese .88  motif .85  bassgtr .79  moog .75  303 .73  latex .67
     m1 .32                                  <- capped, not scaled
     log .11   psy .05                        <- percussive on purpose

   m1 used Math.min(dur*.5,.18), Math.min(dur,.34) and a hard stop at t+.4: about a third of a second whatever
   the grid said, inaudible past 307 ms. Harmless while every note was one or two sixteenths; a direct
   contradiction of the v1.420 hold pass, which hands root-fifth and octave records half-second notes. 4.7% of
   the catalogue. Now relative but still short -- measured after, above half: 89 ms / 152 / 334 for notes of
   145 / 290 / 668 ms, so it SCALES while staying under moog. log and psy stay absolute deliberately: a log
   drum is a drum and psytrance's 100 ms blip is the idiom, the same reasoning that leaves rolling a pluck.

   D, CHORD-REGISTER-RELATIVE CUTOFF: DECLINED. The premise was that the bass's upper harmonics muddy the
   chords. Two measurements say there is nothing there.
     1. The registers do not collide. Over 669 records with chords, the gap from the bass's top note to the
        chord voicing's lowest note is a median of 14 semitones (p5 = 7, p25 = 12). ZERO records have a chord
        at or below the bass top; 9.3% sit within a fifth above it.
     2. The bass does not reach the chord band anyway. One note at midi 33 with the cutoff opened to 7 kHz so
        each model's own filter decides, energy in 150-350 Hz where chord fundamentals live (98-294 Hz,
        median 185):

          sub 0.0%   m1 0.1%   wub 0.5%   glide 0.8%   bassgtr 1.2%   motif 3.3%   moog 4.9%   reese 8.2%
          latex 14.7%

        Weighted by how often each model is drawn, about 2% of bass energy sits in the chord band, and for
        the sub model -- 41.2% of all records -- it is zero. 85 to 100% of every model's energy is in
        30-120 Hz; their own filters already do this job.
   So a chord-relative cutoff would have nothing to act on. Second item declined on measurement after B, and
   for the same reason: the collision the premise assumed is not in the audio.

   This file keeps the C guarantee as a tripwire, and it can do so OFFLINE because the harness now records
   AudioParam times (see the prologue) instead of discarding them. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log("  "+String(l).padEnd(48)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?"ok  ":"FAIL  ")+(v===undefined?"":v)); };

  /* the last scheduled moment of a note: the latest AudioParam time or oscillator stop the model asks for */
  function envEnd(model,dur){
    global.__PEV.length=0;
    const out=node("gain");
    playBass(out,1,33,dur,.8,900,{model:model,q:7,cut:1,det:7,dec:1,subTrim:1,subChar:"deep"},null,null);
    const ts=global.__PEV.filter(x=>typeof x==="number"&&isFinite(x)&&x>=1);
    return ts.length?Math.max.apply(null,ts)-1:null;   // relative to t=1
  }
  const MODELS=["sub","moog","reese","motif","glide","latex","bassgtr","wub","m1","log","psy","303"];
  const ABSOLUTE=new Set(["log","psy"]);   // percussive idioms, documented above

  console.log("does the envelope end move when the note gets longer?");
  const rows=MODELS.map(m=>{
    const a=envEnd(m,.15), b=envEnd(m,.60);
    return {m, short:a, long:b, ratio:(a&&b)?+(b/a).toFixed(2):null};
  });
  rows.forEach(r=>P("  "+r.m, "150 ms note ends at "+(r.short!=null?(r.short*1000).toFixed(0)+" ms":"?")
    +",  600 ms note at "+(r.long!=null?(r.long*1000).toFixed(0)+" ms":"?")+"    x"+r.ratio));
  /* THE CONTROL FIRST. If the probe read nothing, every ratio would be null and the assertions below would
     pass on an empty set -- the failure mode that made two of ay-sub-character's law checks vacuous. */
  must("  (control) the probe sees a scheduled envelope for every model",
       rows.every(r=>r.short!=null&&r.long!=null), rows.filter(r=>r.short==null).map(r=>r.m).join(",")||"all 12");
  must("  (control) and the times are real, not the default zero",
       rows.every(r=>r.short>0.005), "a model whose envelope ended at t+0 would pass everything below");

  const rel=rows.filter(r=>!ABSOLUTE.has(r.m)), abs=rows.filter(r=>ABSOLUTE.has(r.m));
  must("every model but the two percussive ones scales with the note",
       rel.every(r=>r.ratio>=2.5), rel.filter(r=>r.ratio<2.5).map(r=>r.m+" x"+r.ratio).join(", ")||"all of them, x2.5 or better on a 4x note");
  must("m1 is one of them now", (()=>{ const r=rows.find(x=>x.m==="m1"); return r.ratio>=2.5; })(),
       "it was capped at Math.min(dur,.34) with a hard stop at t+.4");
  must("and it is still the short one: under moog at the same length",
       (()=>{ const a=rows.find(x=>x.m==="m1"), b=rows.find(x=>x.m==="moog"); return a.long<b.long; })(),
       "a garage pluck should bounce, not growl");
  must("log and psy stay absolute on purpose", abs.every(r=>r.ratio<1.6),
       abs.map(r=>r.m+" x"+r.ratio).join(", ")+" -- a log drum is a drum, and the psy blip is the idiom");

  console.log("");
  console.log("D: the registers the premise said collide");
  const styles=Object.keys(STYLES);
  const gaps=[]; let withChords=0, overlap=0, tight=0;
  for(let i=0;i<1000;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:118+(i%26),energy:3+(i%6),
                          style:styles[i%styles.length],personaIdx:i%3});
    const ns=(t.chords||[]).reduce((a,c)=>a.concat(c.n||[]),[]).filter(Number.isFinite);
    const bs=(t.bass||[]).map(n=>n.p).filter(Number.isFinite);
    if(!ns.length||!bs.length) continue;
    withChords++;
    const g=Math.min.apply(null,ns)-Math.max.apply(null,bs);
    gaps.push(g); if(g<=0) overlap++; else if(g<=7) tight++;
  }
  gaps.sort((a,b)=>a-b);
  const qq=p=>gaps[Math.floor(p*(gaps.length-1))];
  P("records with both chords and bass", withChords);
  P("chord low minus bass top, semitones", "p5 "+qq(.05)+"  p25 "+qq(.25)+"  median "+qq(.5)+"  p95 "+qq(.95));
  must("  (control) the census is not empty", withChords>400);
  must("a chord voicing never descends to the bass top", overlap===0, overlap+" of "+withChords);
  must("and the median gap is more than an octave", qq(.5)>=12, qq(.5)+" semitones");
  P("within a fifth above the bass top", tight+"  ("+(100*tight/withChords).toFixed(1)+"%)");
  console.log("");
  console.log("  D stays declined on the second measurement too: about 2% of bass energy sits in 150-350 Hz");
  console.log("  catalogue-weighted, and 0.0% for the sub model, which is 41.2% of records. Re-measuring that");
  console.log("  needs a real render (the numbers are in the header); the register census above is what can be");
  console.log("  checked here, and it is the half of the premise that turned out to be plainly false.");

  console.log("");
  console.log("v1.429: an accent has to change the TIMBRE, not just the level");
  /* THE STATE THIS REPLACED, measured: 3.7% of all bass onsets carried an accent and 1.6% in the default
     rule; nothing anywhere mapped velocity to cutoff; only the 303 branch READ vc.acc; and the scheduler
     only SET vc.acc inside its own 303 branch. So for eleven of the twelve models an accent could not have
     had an effect even if one had been written -- two dead ends meeting in the middle.
     An accent that only raises level is a louder note. What makes it an accent is the filter moving with it,
     so that is what this asserts: same pitch, same velocity, accent flag flipped, and the colour filter has
     to open. Checked per model rather than once, because each model builds its own filter. */
  function firstFilterHz(model,accent,vel){
    const made=[];
    const cf=AC.createBiquadFilter.bind(AC);
    AC.createBiquadFilter=()=>{ const n=cf(); made.push(n); return n; };
    try{
      const out=node("gain");
      playBass(out,1,33,.5,vel,2600,{model:model,q:7,cut:1,det:7,dec:1,subTrim:1,subChar:"round",acc:accent},null,null);
    } finally { AC.createBiquadFilter=cf; }
    for(const f of made){ const hz=f.frequency&&f.frequency.value; if(hz>0) return hz; }
    return null;
  }
  const LIT=["sub","latex","bassgtr","glide","m1","moog","motif","reese"];
  const rows2=LIT.map(m=>{
    const off=firstFilterHz(m,false,.70), on=firstFilterHz(m,true,.70);
    const quiet=firstFilterHz(m,false,.40), loud=firstFilterHz(m,false,1.0);
    return {m, off, on, accRatio:(off&&on)?+(on/off).toFixed(2):null,
            velRatio:(quiet&&loud)?+(loud/quiet).toFixed(2):null};
  });
  rows2.forEach(r=>P("  "+r.m, "plain "+(r.off!=null?Math.round(r.off)+" Hz":"?")
    +"   accented x"+r.accRatio+"   velocity .4 to 1.0 x"+r.velRatio));
  /* CONTROLS FIRST. A model whose filter the probe never found would make every ratio null and the
     assertions below would pass on nothing -- the failure mode this project keeps meeting. */
  must("  (control) the probe found a filter for every model", rows2.every(r=>r.off>0),
       rows2.filter(r=>!(r.off>0)).map(r=>r.m).join(",")||"all eight");
  must("  (control) and the frequencies are real, not the mock default",
       rows2.every(r=>r.off>50), "lowest "+Math.round(Math.min.apply(null,rows2.map(r=>r.off)))+" Hz");
  must("an accent opens the colour filter on every model", rows2.every(r=>r.accRatio>=1.3),
       rows2.filter(r=>!(r.accRatio>=1.3)).map(r=>r.m+" x"+r.accRatio).join(", ")||"x1.5 by design");
  must("and velocity moves it on its own", rows2.every(r=>r.velRatio>=1.4),
       "quietest to loudest, x"+Math.min.apply(null,rows2.map(r=>r.velRatio))+" at least");
  /* v1.490 (review-v1.488.md, N8): this ended in ||true, and without it it failed -- because it asked the wrong thing.
     The 303 HAS an accent of its own, which opens its cutoff x1.5 (with the Q and the quicker squelch); what it does not
     have is the generic one on top: artF is 1 for it, so velocity leaves its filter where it is and the accent is its
     own x1.5, not x1.5 twice (x2.25). That is what this asks now. */
  { const a=firstFilterHz("303",false,.7), b=firstFilterHz("303",true,.7), q=firstFilterHz("303",false,.4), l=firstFilterHz("303",false,1.0);
    must("the 303 is left to its own accent system", a>0&&b>0&&q>0&&l>0&&Math.abs(l/q-1)<.01&&Math.abs(b/a-1.5)<.01,
      "velocity .4 to 1.0 x"+(l/q).toFixed(2)+" (the others: x1.4 or more), its accent x"+(b/a).toFixed(2)+" (its own x1.5, not x2.25 with artF on top)"); }
  /* and the writer has to actually MARK some notes, or none of the above is ever reached in a real record */
  let ons2=0, acc2=0, weak2=0, bars=0, withAcc=0;
  for(let i=0;i<600;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:110+(i%50),energy:2+(i%7),
                          style:styles[i%styles.length],personaIdx:i%3,producerIdx:i%5});
    const b=t.bass||[]; if(!b.length||t.bassRule||t.voice.bass.model==="303") continue;
    bars++; let n2=0;
    b.forEach(n=>{ ons2++; if(n.a){ acc2++; n2++; if(n.s%2===1) weak2++; } });
    if(n2) withAcc++;
  }
  console.log("");
  P("default/derived lines examined", bars);
  P("onsets accented", (100*acc2/ons2).toFixed(1)+"%   (1.6% at v1.425, 40.3% on the first attempt)");
  P("accents on a weak step", (100*weak2/acc2).toFixed(0)+"%   (the hand-off asks about 65%)");
  must("  (control) the census is not empty", bars>300&&ons2>800);
  must("the writer marks accents", acc2/ons2>0.12&&acc2/ons2<0.32,
       "a share, not a flat count: 1-3 a bar was written for lines of 6-12 onsets and ours average 3.3");
  must("most records get one", withAcc/bars>0.8, (100*withAcc/bars).toFixed(0)+"% of records");
  must("and they lean to the weak steps", weak2/acc2>0.55,
       "60% measured; the residual to 65% is sampling, not bias -- weak onsets are 49.8% of the pool and"
       +" selecting a fifth of them erodes a 2x weighting toward the population share");
  /* AND THE POPULATION HAS TO MATCH THE MECHANISM (v1.429). This first asserted "step 0 is never accented"
     over every record without a bassRule, and failed on 1 of 400 -- an acid record, i.e. a 303. accPass is
     guarded !bassRuleX && !is303, so the assertion was testing a population wider than the thing it was
     about. The 303 has its own articulation system (a2 flags, analord accents, the archetype rescue that
     pushes an articulated note) and is deliberately outside this. Scoped to what accPass owns, which is the
     claim I can actually make. */
  must("the accent pass never marks step 0", (()=>{ let bad2=0;
      for(let i=0;i<400;i++){ const t=composeTrack({seed:(i*7919)>>>0,camelot:3,bpm:124,energy:5,
            style:styles[i%styles.length],personaIdx:0});
        if(t.bassRule||t.voice.bass.model==="303") continue;
        (t.bass||[]).forEach(n=>{ if(n.s===0&&n.a) bad2++; }); }
      return bad2===0; })(), "the anchor is the reference the ear locates the bar against");

  console.log("");
  console.log("v1.430: slides, and never one the voice will ignore");
  /* Measured before: 17.2% of onsets carried a slide overall but about 1% on the default and derived lines.
     Slides were effectively a written-rule feature -- groove 58% of its onsets, dembow 35%, analord 31% --
     and absent from the two thirds of records the shared writer owns.
     The first thing checked here is not the rate but the VOID: eight of the twelve models read gf and three
     ignored it, and the sub -- which ignored it -- is 41% of the catalogue. A slide written for a voice that
     does not implement one is an automation into the void, which is a defect class this engine already has a
     scan for. So the sub was taught portamento and the writer consults BASS_GLIDE before marking anything. */
  const gl=[];
  for(const m of MODELS){
    global.__PEV.length=0;
    const before=KINDS.osc||0;
    const out=node("gain");
    playBass(out,1,33,.4,.75,2600,{model:m,q:7,cut:1,det:7,dec:1,subTrim:1,subChar:"round"},null,28);
    const o1=(KINDS.osc||0)-before;
    gl.push({m, oscs:o1, can:BASS_GLIDE.has(m)});
  }
  P("models declared glide-capable", [...BASS_GLIDE].join(", "));
  must("  (control) BASS_GLIDE is not empty and not everything", BASS_GLIDE.size>=8&&BASS_GLIDE.size<MODELS.length+1);
  must("the three that cannot glide are named and excluded",
       !BASS_GLIDE.has("wub")&&!BASS_GLIDE.has("m1")&&BASS_GLIDE.has("sub"),
       "wub fights its own wobble, m1 is a percussive stab, and sub was taught portamento at v1.430");
  /* and the sub really did learn it: with a source pitch supplied, its oscillators must schedule a ramp */
  global.__PEV.length=0;
  { const out=node("gain");
    playBass(out,1,33,.4,.75,2600,{model:"sub",q:7,cut:1,det:7,dec:1,subTrim:1,subChar:"round"},null,28); }
  const withGf=global.__PEV.length;
  global.__PEV.length=0;
  { const out=node("gain");
    playBass(out,1,33,.4,.75,2600,{model:"sub",q:7,cut:1,det:7,dec:1,subTrim:1,subChar:"round"},null,null); }
  const noGf=global.__PEV.length;
  P("sub: scheduled events with a slide / without", withGf+" / "+noGf);
  must("the sub schedules extra automation when a slide is asked for", withGf>noGf,
       "it ignored gf entirely before v1.430, so these were equal");

  let sOns=0,sSl=0,sRecs=0,sWith=0,sVoid=0,sOct=0,sFar=0,sSame=0;
  for(let i=0;i<900;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:110+(i%50),energy:2+(i%7),
                          style:styles[i%styles.length],personaIdx:i%3,producerIdx:i%5});
    const b=t.bass||[]; if(!b.length||t.bassRule||t.voice.bass.model==="303") continue;
    sRecs++; let n9=0;
    const L=t.oddL||16, ord=b.slice().sort((x,y)=>x.s-y.s);
    ord.forEach((nb,k)=>{ sOns++;
      if(nb.g==null) return;
      sSl++; n9++;
      if(!BASS_GLIDE.has(t.voice.bass.model)) sVoid++;
      if((nb.p-t.rootMidi)>=12) sOct++;
      if(nb.g===nb.p) sSame++;
      if(k>0){ const gp=(((nb.s-ord[k-1].s)%L)+L)%L; if(gp>4) sFar++; }
    });
    if(n9) sWith++;
  }
  console.log("");
  P("default/derived records examined", sRecs);
  P("onsets carrying a slide", (100*sSl/sOns).toFixed(1)+"%   (about 1% before v1.430)");
  P("records with any slide", (100*sWith/sRecs).toFixed(1)+"%");
  P("slides landing on an octave note", (100*sOct/Math.max(1,sSl)).toFixed(0)+"%   (slideIntoOctave)");
  must("  (control) the census found slides at all", sSl>50, sSl+" slides over "+sRecs+" records");
  must("NOT ONE slide is written for a voice that ignores gf", sVoid===0,
       sVoid+" of "+sSl+" -- this is the check the whole mechanism turns on");
  must("a slide connects adjacent onsets only", sFar===0, sFar+" spanning more than four steps");
  must("and never bends to the pitch it is already on", sSame===0, sSame+" same-pitch slides");
  must("the rate is a gesture, not a texture", sSl/sOns>0.03&&sSl/sOns<0.15,
       (100*sSl/sOns).toFixed(1)+"% of onsets");
  must("and it prefers the octave, as the hand-off asks", sOct/Math.max(1,sSl)>0.35,
       (100*sOct/Math.max(1,sSl)).toFixed(0)+"% land on an octave note -- the garage and drum & bass bend");

  console.log("");
  console.log(bad?"  "+bad+" CHECK(S) FAILED":"  every check passed");
  process.exit(bad?1:0);
})();`);
