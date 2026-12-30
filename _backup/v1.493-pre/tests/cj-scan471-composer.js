require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.471 -- THE SCAN OF v1.470, THE COMPOSER'S PART. What was heard, and what is meant:
     1  a live commission writes four sketches in one palette, and three in four winners are alternatives. An
        alternative copied a palette that had been developed -- the producer's lean, deep minimal's chord effects,
        the pad's sound family, the trim -- and was developed again: KASKO's kick click +15% meant, +35% heard,
        VELDT's -18% meant, -32% heard, deep minimal's echo send x1.76 meant, x2.04 heard, and every alternative
        played its base record's trim. Meant: one palette, leaned once; each record its own trim.
     2  the auto-gain counted notes and widened the loudness gaps it exists to close (at the first peak of 28
        records, 1.49 LU (SD) without the trims, 1.80 with them). Meant: "THE AUTO-GAIN READS THE RECORD THAT
        SHIPS", records "hand over at matched level". The estimate now hears the kick and the bass as they play,
        through the record's own chain, and the trim is solved through that chain's slope. (Measured on renders:
        tools/gain-lab.js; 0.89 LU with the trims on 28 records none of the fit had seen.) v1.489: the trim comes after
        the record's chain, so it is the target less the estimate, the estimate re-fitted (tools/gain-fit.js).
     3  a dub-techno-led blend took its partner's chord mode or stab patterns under dub techno's stab cycle: two
        stabs on the stab bar, or a held chord every two bars (89 of 800 blends). Meant: the cycle brings its stab.
     4  the pad's ninth made a cluster at the bottom of the bed (F2 against Gb2 over Eb2; a semitone under C3 on
        21% of pads). Meant: the ninth is a colour; where it would make a second under the second's low interval
        limit it is left out.
     5  an archetype's chord articulation (spread, top note late) was never heard live: in a music frame the
        chord is struck together and the touch came from the style alone. Meant: the archetype's articulation is
        the touch.
     6  breakbeat electro's "no kick on 2 and 4" let the TR-808 corpus kicks through (6% of its records).
     7  the text: the anthem is A-A-B-C (it was described as A-A-B-A), and the lift cue puts the voicing's lowest
        note on top (it claimed the root; on a 9-b3-5 voicing that note is the ninth).
   Every section fails on v1.470. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const mid=st=>Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2);
  const med=a=>{ const s=a.slice().sort((x,y)=>x-y); return s.length?s[s.length>>1]:NaN; };
  const AG=typeof autoGainTrim==='function'&&typeof autoGainLoudness==='function';   // v1.471's estimate (v1.470 has none)
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  /* a stretch of a record through the real scheduler, with the music layer's own trace of what it dispatched */
  function trace(tr,from,bars){ const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; d.xGain=1; d.step=from*16;
    const sd=60/tr.bpm/4; MUSIC_FRAME.trace=[];
    try{ for(let k=0;k<bars*16;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); } }
    finally{ var ev=MUSIC_FRAME.trace; MUSIC_FRAME.trace=null; }
    AC.currentTime+=4; fireEnded(); prune(); return ev; }

  console.log('1  a sketch alternative plays its base record\\u2019s palette, leaned once');
  { const ST=['tech house','deep minimal','dub techno','trance','hard techno','acid','uk garage','afro house'];
    let n=0, same=0, sends=0, trimOwn=0, trimBase=0, wonAlt=0, coms=0; const lean={KASKO:[[],[]],VELDT:[[],[]]};
    for(let i=0;i<32;i++){ const st=ST[i%ST.length], spec={seed:S9(i,11),style:st,camelot:1+(i%12),bpm:mid(st),energy:6,producerIdx:i%5,personaIdx:i%4};
      const raw=composeTrackCore(Object.assign({},spec,{musicVersion:0})), base=composeTrack(spec), G=musicCandidateGroup(base,'phrase',4); coms++; if(G.best>0) wonAlt++;
      for(let k=1;k<G.candidates.length;k++){ const a=G.candidates[k].track; n++;
        if(JSON.stringify(a.voice.kick.patch)===JSON.stringify(base.voice.kick.patch)&&JSON.stringify(a.pad)===JSON.stringify(base.pad)) same++;
        if(a.voice.chd.dly===base.voice.chd.dly&&a.voice.chd.rev===base.voice.chd.rev) sends++;
        if(AG&&Math.abs(a.gainTrim-autoGainTrim(a))<1e-12) trimOwn++; if(a.gainTrim===base.gainTrim) trimBase++;
        const L=lean[base.producer]; if(L){ L[0].push(base.voice.kick.patch.n1_level/raw.voice.kick.patch.n1_level); L[1].push(a.voice.kick.patch.n1_level/raw.voice.kick.patch.n1_level); } } }
    must('1  every alternative has its base\\u2019s kick and pad as developed', n>=90&&same===n, same+' of '+n+' alternatives ('+wonAlt+' of '+coms+' commissions won by one; v1.470: 0)');
    must('   ... and its chord sends: no second set of chord effects', sends===n, sends+' of '+n);
    const pc=x=>(x>=1?'+':'')+Math.round((x-1)*100)+'%', K=lean.KASKO, V=lean.VELDT;
    must('   the producer\\u2019s kick lean is heard as meant (KASKO, VELDT)', K[0].length>3&&V[0].length>3&&Math.abs(med(K[1])-med(K[0]))<.005&&Math.abs(med(V[1])-med(V[0]))<.005,
      'click: KASKO '+pc(med(K[0]))+' meant, '+pc(med(K[1]))+' heard; VELDT '+pc(med(V[0]))+', '+pc(med(V[1]))+' (v1.470: twice the lean, +31% and -29%)');
    must('   every sketch is trimmed on its own lanes, not its base\\u2019s', trimOwn===n&&trimBase<n/4, trimOwn+' of '+n+' trims their own, '+trimBase+' equal to the base\\u2019s (v1.470: '+n+' of '+n+' the base\\u2019s)'); }

  console.log('');
  console.log('2  the auto-gain hears the kick, the bass and the record\\u2019s chain');
  { const ok=AG;
    let own=0, n=0, lo=99, hi=-99; const db=x=>20*Math.log10(x);
    for(let i=0;ok&&i<60;i++){ const st=STYLE_NAMES[i%STYLE_NAMES.length], tr=composeTrack({seed:S9(i,21),style:st,camelot:1+(i%12),bpm:mid(st),energy:5+(i%4),producerIdx:i%5,personaIdx:i%4});
      n++; if(Math.abs(tr.gainTrim-autoGainTrim(tr))<1e-12) own++; lo=Math.min(lo,db(tr.gainTrim)); hi=Math.max(hi,db(tr.gainTrim)); }
    must('2  the trim is worked out on the developed record, every record', ok&&own===n&&n===60, ok?own+' of '+n+'; trims '+lo.toFixed(1)+' to '+hi.toFixed(1)+' dB':'no autoGainTrim (v1.470: a note count in composeTrackRaw)');
    must('   ... inside -6..+3 dB, and not one figure for all', ok&&lo>=-6-1e-9&&hi<=3+1e-9&&hi-lo>3, ok?(hi-lo).toFixed(1)+' dB between the extremes':'-');
    let held=null, pl=null, kick1=null, kick2=null, dense=null, airy=null;
    if(ok){ const tr=composeTrack({seed:S9(3,23),style:'dub techno',camelot:4,bpm:121,energy:6,producerIdx:0,personaIdx:0});
      const C=x=>JSON.parse(JSON.stringify(x)); const L=x=>autoGainLoudness(x), T=x=>db(autoGainTrim(x));
      const a=C(tr); a.voice.bass.model='sub'; a.voice.bass.subChar='deep'; const b=C(a); b.voice.bass.subChar='plucked'; held=[L(a),T(a)]; pl=[L(b),T(b)];
      const k=C(tr); for(const s of k.sections) s.m=Object.assign({},s.m,{k:0}); kick1=L(tr); kick2=L(k);
      const m1=C(tr); m1.music.mastering.id='dense'; const m2=C(tr); m2.music.mastering.id='airy'; dense=[L(m1),T(m1)]; airy=[L(m2),T(m2)]; }
    must('2  a plucked sub carries less than a held one, and is trimmed up', ok&&held[0]-pl[0]>1&&pl[1]>held[1], ok?'held '+held[0].toFixed(1)+' LUFS ('+held[1].toFixed(1)+' dB), plucked '+pl[0].toFixed(1)+' ('+pl[1].toFixed(1)+' dB)':'-');
    must('   the kick counts: without it the record is estimated quieter', ok&&kick1-kick2>.5, ok?(kick1-kick2).toFixed(1)+' LU (v1.470: kick hits were not counted)':'-');
    must('   a dense master is estimated under an airy one, and trimmed up', ok&&airy[0]-dense[0]>1&&dense[1]>airy[1],   /* v1.489: 1.5 LU apart in the re-fit on the engine as it is (2.6 in v1.471's) */ ok?'dense '+dense[0].toFixed(1)+' ('+dense[1].toFixed(1)+' dB), airy '+airy[0].toFixed(1)+' ('+airy[1].toFixed(1)+' dB)':'-');
    /* the solve: the estimate plus the trim lands on the target (v1.489: the trim comes after the record's chain, so
       each dB of it is a dB of the output; until then it was solved through the chain's slope, dL/dtrim = a + b*L) */
    let worst=0;
    for(let i=0;ok&&i<40;i++){ const st=STYLE_NAMES[(i*7)%STYLE_NAMES.length], tr=composeTrack({seed:S9(i,29),style:st,camelot:1+(i%12),bpm:mid(st),energy:6});
      const A=AUTO_GAIN, tau=db(autoGainTrim(tr));
      if(tau<=A.trimDb[0]+1e-6||tau>=A.trimDb[1]-1e-6) continue; worst=Math.max(worst,Math.abs(autoGainLoudness(tr)+tau-A.target)); }
    must('   the trim lands the estimate on the target', ok&&worst<.01, ok?'within '+worst.toFixed(4)+' LU over the unclamped records':'-');
    /* a drums-only bridge is trimmed for what it plays, and never lifted to a full record's level */
    let bn=0, bOwn=0;
    for(let i=0;ok&&i<8;i++){ const st=['dub techno','tech house','ambient techno','trance','hard techno','deep minimal','acid','afro house'][i];
      const cur=composeTrack({seed:S9(i,81),style:st,camelot:3,bpm:mid(st),energy:6}), nx=composeTrack({seed:S9(i,83),style:st,camelot:4,bpm:mid(st)+8,energy:6}), br=composeBridge(cur,nx);
      bn++; if(Math.abs(br.gainTrim-Math.min(1,autoGainTrim(br)))<1e-12) bOwn++; }
    must('   a bridge is trimmed for its drums, never above unity', ok&&bn===8&&bOwn===bn, ok?bOwn+' of '+bn+' (v1.470: it kept its source record\\u2019s trim)':'-'); }

  console.log('');
  console.log('3  a stab cycle brings its own stab into a blend');
  { const NEAR=STYLES['dub techno'].adj; let n=0, off=0, ex='';
    for(let i=0;i<400;i++){ const w=[.2,.25,.3,.35,.4,.45,.5][i%7], b=NEAR[i%NEAR.length];
      const tr=composeTrack({seed:S9(i,31),style:'dub techno',mix:{b,w},camelot:1+(i%12),bpm:120,energy:3+(i%6),personaIdx:i%PERSONAS.length,producerIdx:i%PRODUCERS.length});
      if(!(tr.stabEvery>1)) continue; n++; if(tr.chords.length>1||tr.voice.chd.mode!=='stab'){ off++; if(!ex) ex=' e.g. '+b+' w '+w+': '+tr.voice.chd.mode+' on steps '+tr.chords.map(c=>c.s).join('/'); } }
    must('3  dub-techno-led blends: one stab, struck, on the cycle', n>300&&off===0, off+' of '+n+' with the partner\\u2019s pattern or a held chord'+ex+' (v1.470: 41 of 400)'); }

  console.log('');
  console.log('4  the pad\\u2019s ninth is a colour, not a cluster at the bottom');
  { let pads=0, clusters=0, ninth=0, ex=''; const lil=[0,52,51];
    for(let i=0;i<300;i++){ const st=STYLE_NAMES[i%STYLE_NAMES.length], tr=composeTrack({seed:S9(i,41),style:st,camelot:1+(i%12),bpm:mid(st),energy:5});
      if(!tr.pad||!tr.chords.length) continue; pads++; let cl=false, nn=false;
      for(let bar=0;bar<tr.totalBars;bar+=4){ const h=harmFor(tr,bar,0,'pad'), ns=PLAN.pad(tr,tr.chords[0],h,{bassPlaying:true}); if(!ns) continue;
        const ch=PLAN.chord(tr,tr.chords[0],h,{}), rt=ch.root!=null?ch.root:ch[0];
        for(let a=0;a<ns.length;a++) for(let b=a+1;b<ns.length;b++){ const d=Math.abs(ns[a]-ns[b]); if(d>0&&d<3&&Math.min(ns[a],ns[b])<lil[d]){ cl=true; if(!ex) ex=' e.g. '+st+' '+ns.join('/'); } }
        if(ns.some(v=>{ const iv=((v-rt)%12+12)%12; return iv===1||iv===2; })) nn=true; }
      if(cl) clusters++; if(nn) ninth++; }
    must('4  no pad voices a second under its low interval limit', pads>80&&clusters===0, clusters+' of '+pads+' pads'+ex+' (v1.470: 82 of 121)');
    P('   (the ninth still sounds where it is a ninth)', ninth+' of '+pads+' pads'); }

  console.log('');
  console.log('5  an archetype\\u2019s chord articulation is heard live');
  { const cands=['soul house','jazz electronic','amapiano','soul house','jazz electronic','amapiano'], got={spread:[],topLate:[]};
    for(let i=0;i<120&&(got.spread.length<3||got.topLate.length<2);i++){ const st=cands[i%cands.length];
      const tr=composeTrack({seed:S9(i,28),style:st,camelot:1+(i%12),bpm:mid(st),energy:6,producerIdx:i%5,personaIdx:0}), ar=tr.voice.chd.artic;
      if(!(ar==='spread'||ar==='topLate')||!tr.chords.length||tr.voice.chd.resample||got[ar].length>=3) continue;
      let at=0; for(const s of tr.sections){ if(/^peak/.test(s.n)) break; at+=s.b; }
      const ev=trace(tr,at,8).filter(e=>e.lane==='chd'&&e.instrument==='playChord'), G={};
      for(const e of ev){ const k=Math.floor(e.step+1e-6); (G[k]=G[k]||[]).push(e); }
      const sp=[], late=[];
      for(const g of Object.values(G)){ const ns=g.flatMap(e=>e.notes); if(ns.length<3) continue; const t0=Math.min(...g.map(e=>e.time)), top=Math.max(...ns);
        const tTop=Math.min(...g.filter(e=>e.notes.includes(top)).map(e=>e.time)), rest=g.filter(e=>!e.notes.includes(top)).map(e=>e.time);
        sp.push(1000*(tTop-t0)); late.push(1000*(tTop-Math.max(...rest))); }
      if(sp.length) got[ar].push({st,top:med(sp),late:med(late),n:sp.length}); }
    const S=got.spread, L=got.topLate;
    must('5  a spread chord rolls: the top note 24 ms after the first', S.length>=2&&S.every(x=>Math.abs(x.top-24)<1.5), S.map(x=>x.st+' '+x.top.toFixed(0)+' ms').join(', ')+' (v1.470: the style\\u2019s 48-60 ms roll, or none)');
    must('   a top-late chord holds its top note back 60-110 ms', L.length>=1&&L.every(x=>x.late>=59&&x.late<=111), L.map(x=>x.st+' '+x.late.toFixed(0)+' ms after the rest').join(', ')+' (v1.470: none)'); }

  console.log('');
  console.log('6  breakbeat electro keeps 2 and 4 free of the kick');
  { let n=0, hit=0;
    for(let i=0;i<400;i++){ const tr=composeTrack({seed:S9(i,29),style:'electro breaks',camelot:1+(i%12),bpm:128,energy:4+(i%5)});
      const A=(MUSIC_KNOWLEDGE.styles['electro breaks'].archetypes||[]).find(a=>a.name===(tr.arche&&tr.arche.name)), RY=A&&A.rhythm;
      if(!RY||!RY.noKick) continue; n++; if(RY.noKick.some(x=>tr.kick.indexOf(x)>=0)) hit++; }
    must('6  no kick on 2 or 4 where the archetype says so, corpus kicks too', n>150&&hit===0, hit+' of '+n+' breakbeat electro records (v1.470: 6%)'); }

  console.log('');
  console.log('7  the text says what the code does');
  { let tr=null; for(let i=0;i<40&&!tr;i++){ const t=composeTrack({seed:S9(i,71),style:'uplifting trance',camelot:1+(i%12),bpm:138,energy:7}); if(t.anthem&&t.anthem.length) tr=t; }
    const ph=k=>tr.anthem.filter(n=>n.s>=k*64&&n.s<(k+1)*64).map(n=>(n.s-k*64)+':'+n.p).join(',');
    const form=tr?(ph(0)===ph(1)?'A-A':'A-B')+'-B-'+(ph(3)===ph(0)?'A':'C'):'?';
    let shown=''; if(tr){ renderSongDef(tr); const h=String(document.getElementById('songDef').innerHTML||''); shown=(h.match(/A-A-B-[AC]/)||[''])[0]; }
    must('7  the anthem is written A-A-B-C, and the panel says so', form==='A-A-B-C'&&shown==='A-A-B-C', 'written '+form+', the deck panel says '+(shown||'nothing')+' (v1.470: A-A-B-A)');
    let nineth=0, n=0;
    for(let i=0;i<60;i++){ const st=STYLE_NAMES[i%STYLE_NAMES.length], t=composeTrack({seed:S9(i,73),style:st,camelot:1+(i%12),bpm:mid(st),energy:5}); if(!t.chords.length) continue;
      const ns=PLAN.chord(t,t.chords[0],harmFor(t,0,0,'chords'),{}), rt=ns.root!=null?ns.root:ns[0]; n++; if(((ns[0]-rt)%12+12)%12===2) nineth++; }
    must('   the lift cue moves the lowest note, and says so (not the root)', !/root on top/.test(CUE_TXT.lift)&&/lowest note/.test(CUE_TXT.lift), nineth+' of '+n+' voicings have the ninth at the bottom; the cue: '+CUE_TXT.lift.split(', ').pop()); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
