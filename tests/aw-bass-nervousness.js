require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.412 -- HOW BUSY THE BASSLINE IS, per declared character.

   By request: "for techno related styles the bassline can be much less
   nervous, except of course acid house". The writer always had a calm/frantic
   split, but it was keyed on the MODEL -- is303 -- so a 303 was licensed to be
   restless and everything else got one middling setting. Measured before the
   change: hard techno 8.9 notes a bar, 75% of them one sixteenth long, 45% on
   an odd sixteenth, against acid's 11.3 / 89% / 51%. A relentless root figure
   was being written almost as busily as an acid line.

   The classifier is the style's declared BASS_CHAR now -- the same table the
   v1.411 anchor licence reads -- and `is303` still overrides it.

   THE CONTROL IS THE POINT. acid and techno both declare BASS_CHAR "root".
   They differ only in the exemption: acid draws a 303, techno draws a sub. If
   the mechanism works they must come out sharply different, and a test on
   character alone would have calmed the one style that must not be calmed. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log("  "+String(l).padEnd(38)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?"ok  ":"FAIL  ")+(v===undefined?"":v)); };

  /* A STYLE NAME THAT DOES NOT EXIST IS NULLED BY THE SANITISER AND THE COMPOSER PICKS AT RANDOM. The first
     version of this suite asked for "techno", which is not a style name -- there is no bare "techno" in the
     roster -- so that bucket measured 53 random styles and the control passed for the wrong reason. Asserted
     here rather than trusted. */
  function stat(style,n){
    if(!ownKey(STYLES,style)) { console.log("  FAIL  no such style: "+style); bad++; return {recs:0,notes:0,short:0,odd:0,pcs:0,ebm:0,perBar:0,shortPct:0,oddPct:0,pcsPer:0}; }
    const o={recs:0,notes:0,short:0,odd:0,pcs:0,ebm:0};
    for(let i=0;i<n;i++){
      const tr=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:120+(i%40),energy:4+(i%5),style:style,personaIdx:i%3});
      if(!tr.bass||!tr.bass.length||tr.oddL) continue;
      /* the 16-note accent figure is a different rule, not a busy markov line: counted apart */
      if(tr.bass.length>=14&&tr.bass.every(b=>(b.l||1)<2)){ o.ebm++; continue; }
      o.recs++; o.notes+=tr.bass.length;
      tr.bass.forEach(b=>{ if((b.l||1)<2) o.short++; if(b.s%2===1) o.odd++; });
      o.pcs+=new Set(tr.bass.map(b=>(((b.p-tr.rootMidi)%12)+12)%12)).size;
    }
    o.perBar=o.notes/Math.max(1,o.recs);
    o.shortPct=o.short/Math.max(1,o.notes);
    o.oddPct=o.odd/Math.max(1,o.notes);
    o.pcsPer=o.pcs/Math.max(1,o.recs);
    return o;
  }
  const show=(label,o)=>P(label, o.perBar.toFixed(1)+" notes/bar   "+(o.shortPct*100).toFixed(0)+"% short   "
    +(o.oddPct*100).toFixed(0)+"% odd-16th   "+o.pcsPer.toFixed(1)+" pitch classes"
    +(o.ebm?"   ("+o.ebm+" accent-rule record(s) counted apart)":""));

  const acid=stat("acid",240);
  const techno=stat("big room techno",240);   // root character, sub/moog pool, no accentOdds: the clean comparison
  const hard=stat("hard techno",240);
  const dubt=stat("dub techno",240);
  const minimal=stat("deep minimal",240);
  const house=stat("tech house",240);

  console.log("the calm characters");
  show("big room techno (root, sub/moog)", techno);
  show("hard techno (root, sub)", hard);
  show("dub techno (monotone)", dubt);
  show("deep minimal (monotone)", minimal);
  console.log("");
  console.log("the exemption, and a non-calm character for scale");
  show("acid (root, but 303)", acid);
  show("tech house (root-fifth)", house);

  console.log("");
  console.log("the control: same declared character, different exemption");
  /* asked of the tables (v1.490, review-v1.488.md N8: this passed a literal true, so the control could not fail) */
  const pA=STYLES.acid.bass||[], pB=STYLES["big room techno"].bass||[];
  must("acid and big room techno both declare root", BASS_CHAR.acid==="root"&&BASS_CHAR["big room techno"]==="root"&&pA.length>0&&pA.every(m=>m==="303")&&pB.length>0&&pB.indexOf("303")<0,
       "BASS_CHAR "+BASS_CHAR.acid+" and "+BASS_CHAR["big room techno"]+"; acid draws "+pA.join("/")+", big room techno "+pB.join("/"));
  must("acid stays nervous", acid.perBar>9&&acid.shortPct>.8,
       acid.perBar.toFixed(1)+" notes/bar, "+(acid.shortPct*100).toFixed(0)+"% short");
  must("big room techno does not", techno.perBar<6.5&&techno.shortPct<.75,
       techno.perBar.toFixed(1)+" notes/bar, "+(techno.shortPct*100).toFixed(0)+"% short");
  must("and the gap between them is wide", acid.perBar-techno.perBar>4,
       (acid.perBar-techno.perBar).toFixed(1)+" notes/bar apart");
  must("acid uses more of the scale", acid.pcsPer>techno.pcsPer+1,
       acid.pcsPer.toFixed(1)+" vs "+techno.pcsPer.toFixed(1)+" pitch classes");

  console.log("");
  console.log("the calm characters are calm");
  must("the monotone styles are the quietest", dubt.perBar<5.5&&minimal.perBar<5.5,
       "dub techno "+dubt.perBar.toFixed(1)+", deep minimal "+minimal.perBar.toFixed(1));
  must("they sit mostly off the odd sixteenths", dubt.oddPct<.3&&minimal.oddPct<.3,
       (dubt.oddPct*100).toFixed(0)+"% and "+(minimal.oddPct*100).toFixed(0)+"%");
  must("and state very few pitches", dubt.pcsPer<2&&minimal.pcsPer<2,
       dubt.pcsPer.toFixed(1)+" and "+minimal.pcsPer.toFixed(1));
  must("a non-calm character is left alone", house.perBar>5,
       "tech house "+house.perBar.toFixed(1)+" notes/bar, root-fifth");
  must("every bucket examined real records", techno.recs>100&&acid.recs>100,
       techno.recs+" big room techno, "+acid.recs+" acid");

  console.log("");
  console.log(bad?"  "+bad+" CHECK(S) FAILED":"  every check passed");
  process.exit(bad?1:0);
})();`);
