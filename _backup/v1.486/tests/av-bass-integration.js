require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.410 -- HOW THE BASS SITS WITH THE REST OF THE RECORD.

   The baseline for a musical change, so the change can be measured rather
   than hoped for. Jeroen's report: the bass does not integrate, partly the
   sounds and partly the notes.

   READ THIS BEFORE TRUSTING ANY NUMBER HERE. A first pass at this compared
   b.p -- the raw scale degree the Markov walk writes -- against the chord,
   and found 28% of notes off-chord. That number was meaningless. The pitch
   that SOUNDS is PLAN.bass(tr,b,harmFor(...)).p, and PLAN.bass has snapped
   strong notes to chord tones since v1.285. The writer's degree is not the
   played note. Every measurement below goes through the planner, which is
   the same path playback and the MIDI export use.

   The chord a note is measured against is the most recent chord event at or
   before that step, voiced ROOTED even where playback voices it rootless --
   because when the chords drop their root it is precisely because the bass
   is stating it, and a bass playing the root against a rootless voicing is
   correct, not off-chord. Measuring against the voiced notes would count
   every one of those as a clash. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log("  "+String(l).padEnd(40)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?"ok  ":"FAIL  ")+(v===undefined?"":v)); };
  const pc=x=>((Math.round(x)%12)+12)%12;

  /* the chord sounding at a step, as a rooted pitch-class set */
  function chordPcsAt(tr,bar,s){
    if(!tr.chords||!tr.chords.length) return null;
    let c=null;
    for(const e of tr.chords){ if(e.s<=s&&(!c||e.s>=c.s)) c=e; }
    if(!c) c=tr.chords[tr.chords.length-1];
    try{
      const notes=PLAN.chord(tr,c,harmFor(tr,bar,s,"chords"),{rootless:false});
      if(!notes||!notes.length) return null;
      return new Set(notes.map(pc));
    }catch(e){ return null; }
  }
  function lowestChordNote(tr,bar,s){
    if(!tr.chords||!tr.chords.length) return null;
    let c=null; for(const e of tr.chords){ if(e.s<=s&&(!c||e.s>=c.s)) c=e; }
    if(!c) return null;
    try{ const n=PLAN.chord(tr,c,harmFor(tr,bar,s,"chords"),{rootless:!!tr.rootless});
         return n&&n.length?Math.min.apply(null,n):null; }catch(e){ return null; }
  }

  /* one record -> the metrics */
  function measure(tr,mutate){
    const out={notes:0,strong:0,weak:0,strongOff:0,weakOff:0,onBeat:0,onKick:0,
               cmp:0,gapSum:0,gapN:0,tight:0,bars:0,anchorBars:0,rootBars:0};
    if(!tr.bass||!tr.bass.length) return out;
    const kickSet=new Set(tr.kick||[]);
    const L=tr.oddL||16;
    const bars=Math.min(8,Math.max(1,Math.floor((tr.totalBars||16)/4)));
    for(let bar=0;bar<bars;bar++){
      out.bars++;
      let sawRootOnBeat=false, sawRoot=false;
      const line=mutate?mutate(tr.bass,bar):tr.bass;
      line.forEach(b=>{
        const s=b.s%L;
        let sounded;
        try{ sounded=PLAN.bass(tr,b,harmFor(tr,bar,s,"bass")).p; }catch(e){ return; }
        if(!isFinite(sounded)) return;
        out.notes++;
        const strong=(b.s%4===0)||b.l>=2||b.v>=.7;
        if(strong) out.strong++; else out.weak++;
        if(s%4===0) out.onBeat++;
        if(kickSet.has(b.s)) out.onKick++;
        const isRoot=pc(sounded)===pc(tr.rootMidi);
        if(isRoot){ sawRoot=true; if(s%4===0) sawRootOnBeat=true; }
        const pcs=chordPcsAt(tr,bar,s);
        if(pcs){ out.cmp++; if(!pcs.has(pc(sounded))){ if(strong) out.strongOff++; else out.weakOff++; } }
        const lo=lowestChordNote(tr,bar,s);
        if(lo!=null){ out.gapSum+=(lo-sounded); out.gapN++; if(lo-sounded<7) out.tight++; }
      });
      if(sawRootOnBeat) out.anchorBars++;
      if(sawRoot) out.rootBars++;
    }
    return out;
  }
  const add=(a,b)=>{ for(const k in b) a[k]=(a[k]||0)+b[k]; return a; };
  const styles=Object.keys(STYLES);
  function sweep(N,mutate){
    const tot={}; const byRule={};
    for(let i=0;i<N;i++){
      const st=styles[i%styles.length];
      const tr=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:110+(i%50),
                             energy:1+(i%9),style:st,personaIdx:i%3});
      const m=measure(tr,mutate);
      add(tot,m);
      const rule=STYLES[st].bassRule||"markov";
      add(byRule[rule]||(byRule[rule]={}),m);
    }
    return {tot,byRule};
  }
  const pct=(a,b)=>b?(a/b*100).toFixed(1)+"%":"n/a";

  const R=sweep(360,null);
  const t=R.tot;
  console.log("BASS INTEGRATION BASELINE -- 360 records, all 53 styles, up to 8 bars each");
  console.log("");
  P("bass notes measured", t.notes);
  P("bars measured", t.bars);
  P("notes comparable to a chord", t.cmp+"   "+pct(t.cmp,t.notes)+" of notes");
  console.log("");
  console.log("1. THE ANCHOR -- does the line state its root on a beat?");
  P("bars with the root on a downbeat", t.anchorBars+"   "+pct(t.anchorBars,t.bars));
  P("bars stating the root anywhere", t.rootBars+"   "+pct(t.rootBars,t.bars));
  console.log("");
  console.log("2. METRIC PLACEMENT");
  P("notes on a downbeat", pct(t.onBeat,t.notes));
  P("notes coinciding with a kick", pct(t.onKick,t.notes));
  console.log("");
  console.log("3. HARMONY, through PLAN.bass (not the raw degree)");
  P("strong notes off-chord", t.strongOff+" of "+t.strong+"   "+pct(t.strongOff,t.strong));
  P("weak notes off-chord (passing: fine)", t.weakOff+" of "+t.weak+"   "+pct(t.weakOff,t.weak));
  console.log("");
  console.log("4. REGISTER");
  P("mean gap to the chord's lowest note", (t.gapSum/Math.max(1,t.gapN)).toFixed(1)+" semitones");
  P("closer than a fifth", pct(t.tight,t.gapN));
  console.log("");
  console.log("by bass rule:");
  console.log("    rule              notes   anchor bars   on-beat   strong off-chord");
  Object.entries(R.byRule).sort((a,b)=>b[1].notes-a[1].notes).forEach(([k,v])=>
    console.log("    "+k.padEnd(18)+String(v.notes).padStart(5)+"   "+
      pct(v.anchorBars,v.bars).padStart(8)+"      "+pct(v.onBeat,v.notes).padStart(6)+"    "+
      pct(v.strongOff,v.strong).padStart(6)));

  /* ---- THE CONTROLS. A metric that cannot tell a good line from a bad one is not a metric. ---- */
  console.log("");
  console.log("CONTROLS -- the metric must move when the music does");
  const scrambled=sweep(120,(line)=>line.map(b=>Object.assign({},b,{p:(b.p+3)%7})));
  /* The first control tried forcing degree 0 onto step 0 and moved the anchor rate by only 7 points -- because
     PLAN.bass HARMONISES the degree, so degree 0 is the root only when the chord is the tonic. That was a weak
     mutation, not a blind metric. Removing every downbeat note instead is unambiguous: with nothing on a
     downbeat, no bar can state its root on one, so the rate must go to zero. */
  const noDown=sweep(120,(line)=>line.filter(b=>(b.s%4)!==0));
  const base120=sweep(120,null);
  const b0=base120.tot, sc=scrambled.tot, nd=noDown.tot;
  P("baseline strong off-chord", pct(b0.strongOff,b0.strong));
  P("degrees shifted by 3 -> off-chord", pct(sc.strongOff,sc.strong));
  must("scrambling the degrees is measurably worse",
       (sc.strongOff/Math.max(1,sc.strong))>(b0.strongOff/Math.max(1,b0.strong))+0.02,
       "the harmony metric discriminates");
  P("baseline anchor bars", pct(b0.anchorBars,b0.bars));
  P("with every downbeat note removed", pct(nd.anchorBars,nd.bars));
  must("removing the downbeats drives the anchor to zero", nd.anchorBars===0,
       "the anchor metric discriminates");
  P("baseline notes on a downbeat", pct(b0.onBeat,b0.notes));
  P("with every downbeat note removed", pct(nd.onBeat,nd.notes));
  must("and so does the placement metric", nd.onBeat===0);
  must("the sweep examined a real number of notes", t.notes>1500, t.notes+" notes over "+t.bars+" bars");
  must("and a real number of chord comparisons", t.cmp>800, t.cmp+" comparisons");

  console.log("");
  console.log(bad?"  "+bad+" CHECK(S) FAILED":"  every check passed");
  process.exit(bad?1:0);
})();`);
