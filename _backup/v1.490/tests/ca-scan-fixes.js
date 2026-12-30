require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.464 -- THE SCAN'S FINDINGS, FIXED. By request ("fix all"): the v1.463 scan of the engine for logic and DSP errors
   that make the music different from what was meant found them in five places -- the composer's notes and rhythms
   (A, this suite), the instruments (B) and the mix and its effects (C) in tests/cb-scan-fixes-voices-mix.js, the
   scheduler (D) and the music layer and the DJ (E) in tests/cc-scan-fixes-scheduler-dj.js. Each fix is asked of
   the engine as behaviour, on composed records and on the mock audio graph; the ones that are heard rather than
   wired are asked of rendered audio in tests/sound/ (the level plan, the bass colours). Every check fails on
   v1.463.
     A  the harmony: one chord register a record, the ninth and the lift where the chord stands, the bass on its root,
        plan chords moved through the scale, the rootless ninth, the cells read through the mode, the walk's fifth,
        cycles that fit the phrase, the fill run in the scale, the pad in every breakdown, the contract's bass law,
        and the small ones (the odd cycle, the kick step, the accents, the polymetric loop, the pivot's sus chord, the
        anthem's export, the auto-gain, the folk run, the dembow dodge, the blend's own style);
     B  the instruments: the 909 choke, the subs' envelopes, the felt's partials, the flip's length, the hollow
        colour's resonance and level, the click's envelope, the kit's cap, the arp's send;
     C  the mix: the chord echo on the transport, the voices' echo of their own, the flat dark loop, the shapers'
        make-up, the drive ride, the lanes in time, the bed's fader, ECO's straight line, the Butterworth corners,
        the stutter on the beat, the duck without cancelAndHold;
     D  the scheduler: no commission under a slam, the fader on the downbeat, JAM's tempo and length, the percussion
        orchestra's bus, the pad motif in an exposure, one note of a split chord, no doubled hits, the ghost hat's
        gates, the filter dip's lease, no pickup in a silence, the loop at another tempo;
     E  the music layer and the DJ: the markers outside the budget, the deal's seed and decks, the bridge's own plan,
        the interruption's window, develop moves that play, a sketch's own low end, the tempo band, home is home, the
        kit's moves, a vocal motif's own events. */
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  const pcOf=(tr,n,sh)=>(((n-tr.rootMidi-(sh||0))%12)+12)%12, inSc=(tr,n,sh)=>tr.scale.indexOf(pcOf(tr,n,sh))>=0;
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const spec=(i,style,o)=>Object.assign({seed:S9(i,o&&o.salt),style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:3+(i%6),personaIdx:i%PERSONAS.length,producerIdx:i%PRODUCERS.length},o||{});
  /* play a record through the real scheduler, step by step, with the given voices intercepted */
  function play(tr,hooks,bars){ const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; d.xGain=1;
    const keep={}; for(const k of Object.keys(hooks)){ keep[k]=eval(k); const h=hooks[k]; eval(k+'=function(){ try{ h.apply(this,[d].concat([].slice.call(arguments))); }catch(e){} return keep["'+k+'"].apply(this,arguments); }'); }
    const sd=60/tr.bpm/4, n=Math.min(tr.totalBars,bars||tr.totalBars)*16;
    try{ for(let k=0;k<n;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); } }
    finally{ for(const k of Object.keys(hooks)) eval(k+'=keep["'+k+'"]'); }
    AC.currentTime+=4; fireEnded(); prune(); return d; }

  console.log('A  the harmony');
  { /* 1. one chord register: a blend does not lerp it */
    const pairs=[]; for(const a of STYLE_NAMES) for(const b of (STYLES[a].adj||[])) if(STYLES[b]&&((STYLES[a].chReg||0)!==0||(STYLES[b].chReg||0)!==0)) pairs.push([a,b]);
    const regs=new Set(); let n=0;
    for(let k=0;k<4;k++) for(const [a,b] of pairs) for(const w of [.2,.3,.4,.5]){ const tr=composeTrack({seed:S9(k*97+n,7),style:a,mix:{b,w},camelot:1+(k%12),bpm:122,energy:5}); n++; regs.add(tr.crBase-tr.rootMidi-24); }
    must('1  a blend takes its chord register from one side, never between', [...regs].every(x=>x===0||x===-5), n+' blends: registers '+[...regs].sort((x,y)=>x-y).join(', ')+' (v1.463: -1 to -4 on most)'); }
  { /* 2. dub techno: the ninth where its chord stands; ambient techno's lift on the IV */
    let n=0, bad2=0, pads=0, padBad=0;
    for(let i=0;i<300;i++){ const tr=composeTrack(spec(i,'dub techno',{salt:31})); const H0={o:0,mj:!!tr.isMaj,sh:0,f:0};
      if(tr.chords.length){ n++; if(PLAN.chord(tr,tr.chords[0],H0,{rootless:false}).some(x=>!inSc(tr,x))) bad2++; }
      if(tr.pad){ pads++; const c9=tr.chords[0]||{n:[tr.crBase,tr.crBase+3,tr.crBase+7]}; if((PLAN.pad(tr,c9,H0,{bassPlaying:true})||[]).some(x=>!inSc(tr,x))) padBad++; } }
    must('2  dub techno: no home stab and no pad outside its scale', n>100&&bad2===0&&padBad===0, bad2+' of '+n+' stabs, '+padBad+' of '+pads+' pads (v1.463: about half had the A natural)');
    let lifts=0, liftBad=0;
    for(let i=0;i<400&&lifts<6;i++){ const tr=composeTrack(spec(i,'ambient techno',{salt:57})); if(!tr.harm.lift||!tr.chords.length) continue;
      play(tr,{playChord:(d,out,t,ns,dur,v,c,vc)=>{ if(vc&&vc.mode==='pluck'&&Array.isArray(ns)&&ns.length===3&&ns[1]-ns[0]===4&&ns[2]-ns[1]===3&&d.step%16===14&&Math.floor(d.step/16)%8===7){ lifts++; if(ns.some(x=>!inSc(tr,x))) liftBad++; } }},48); }
    must('   ambient techno\\'s phrase-end lift is the IV, in its scale', lifts>0&&liftBad===0, liftBad+' of '+lifts+' lifts out of the scale (v1.463: C-E-G against C dorian)'); }
  { /* 3. the bass on the chord's root; 4. plan chords through the scale; 5. the rootless ninth */
    let roots=0, onRoot=0, planN=0, planBad=0, rl=0, rlBad=0;
    for(let i=0;i<1200;i++){ const style=STYLE_NAMES[i%STYLE_NAMES.length], tr=composeTrack(spec(i,style,{salt:3})); const h=tr.harm;
      if(tr.rootless&&tr.chords.length){ rl++; const ns=PLAN.chord(tr,tr.chords[0],{o:0,mj:!!tr.isMaj,sh:0,f:0},{rootless:true}); if(ns.some(x=>!inSc(tr,x))&&!['wizard techno','dark electro'].includes(style)) rlBad++; }
      if(!h||h.plan==='static'||!tr.chords.length) continue;
      const degs=[].concat(h.degs||[],h.alt?[h.alt]:[]).filter(d=>d&&d.o!==0);
      for(const d of degs){ const H={o:d.o,mj:!!d.mj,sh:0,f:d.o>6?d.o-12:d.o};
        if(h.lang!=='fixed'&&!['wizard techno','dark electro'].includes(style)){ planN++; const ns=PLAN.chord(tr,tr.chords[0],H,{rootless:false});
          const lic=h.plan==='prog'&&!tr.isMaj&&d.o===7&&d.mj, out=ns.filter(x=>!inSc(tr,x)&&!(lic&&((pcOf(tr,x)-7+12)%12)===4)); if(out.length) planBad++; }
        if(!h.pedal&&h.lang!=='fixed'&&tr.harm.voic&&tr.harm.voic.indexOf(0)<0){ roots++; const p=PLAN.bass(tr,{s:0,p:tr.rootMidi,l:2,v:.8},H).p; if(pcOf(tr,p)===((tr.crBase+H.f-tr.rootMidi)%12+12)%12) onRoot++; } } }
    must('3  a strong root note on a shifted bar plays the chord\\'s root', roots>20&&onRoot===roots, onRoot+' of '+roots+' (v1.463: 0.0%, the ninth instead)');
    must('4  every plan chord is in the scale (the licensed V aside)', planN>100&&planBad===0, planBad+' of '+planN+' plan chords with a note outside (v1.463: 11.5% of records)');
    must('5  a rootless voicing puts the mode\\'s own ninth at the bottom', rl>50&&rlBad===0, rlBad+' of '+rl+' (v1.463: a natural 9 in phrygian)'); }
  { /* 6. the cells: motif leads, the vocoder and the drop riff in the record's own mode */
    let leads=0, leadBad=0, voc=0, vocBad=0, riff=0, riffBad=0;
    for(let i=0;i<900;i++){ const style=['bass pop','robot pop','festival EDM','soul house','progressive house','chillwave'][i%6], tr=composeTrack(spec(i,style,{salt:11}));
      if(!tr.isMaj) continue;
      if(tr.lead&&!tr.lead.folk&&!tr.nightQuote){ leads++; if(tr.lead.steps.some(n=>!inSc(tr,tr.rootMidi+n.p))) leadBad++; }
      if(tr.vocode){ voc++; if(tr.vocode.some(n=>!inSc(tr,tr.rootMidi+n.pit))) vocBad++; }
      if(tr.dropRiff){ riff++; if(tr.dropRiff.some(n=>!inSc(tr,tr.rootMidi+n.p))) riffBad++; } }
    must('6  under the major pivot the motif lead, the vocoder and the drop riff stay in the mode', leads+voc+riff>20&&leadBad+vocBad+riffBad===0,
         'leads '+leadBad+'/'+leads+', vocoder '+vocBad+'/'+voc+', drop riff '+riffBad+'/'+riff+' outside (v1.463: b3, 4 and b7 over lydian)'); }
  { /* 7. the walk reaches the fifth */
    let lines=0, withFifth=0;
    for(let i=0;i<900;i++){ const style=STYLE_NAMES[i%STYLE_NAMES.length], tr=composeTrack(spec(i,style,{salt:19}));
      if(tr.bassRule||!['root','octave','answering'].includes(tr.bassChar)) continue; lines++;
      if(tr.bass.some(b=>((b.p-tr.rootMidi)%12+12)%12===7)) withFifth++; }
    must('7  a default line can play its fifth', lines>50&&withFifth/lines>.1, withFifth+' of '+lines+' root/octave/answering lines hold a fifth (v1.463: 0)'); }
  { /* 8. cycles that fit the phrase */
    let sw=0, swOff=0, lp=0, lpOK=0;
    for(let i=0;i<1500;i++){ const style=STYLE_NAMES[i%STYLE_NAMES.length], tr=composeTrack(spec(i,style,{salt:23})); const h=tr.harm;
      if(h.plan==='swing'&&!tr.isMaj){ sw++; for(let b=0;b<tr.totalBars;b+=8) if(harmAt(tr,b).f!==0){ swOff++; break; } }
      if(h.plan==='loop4'&&!tr.isMaj&&tr.scale.indexOf(9)>=0){ lp++; if(h.degs.length===6&&h.degs.map(d=>d.o).join()==='0,3,0,10,0,5') lpOK++; } }
    must('8  a minor swing is home on every phrase downbeat', sw>20&&swOff===0, swOff+' of '+sw+' records start a phrase on the borrowed chord (v1.463: a 3-bar cycle)');
    must('   a dorian four-chord loop is i-III-i-VII-i-iv', lp===0||lpOK===lp, lpOK+' of '+lp+' (v1.463: i-i-III-i-VII, a 5-bar loop)'); }
  { /* 9. the fill run steps through the scale; 10. the pad plays in the breakdowns that are not called that */
    let fills=0, fillBad=0, recF=0;
    for(let i=0;i<600&&recF<8;i++){ const style=STYLE_NAMES[i%STYLE_NAMES.length], tr=composeTrack(spec(i,style,{salt:29}));
      if(!(tr.phrase&&tr.phrase.fill&&tr.phrase.fill.part==='chords'&&tr.chords.length)) continue; recF++;
      play(tr,{chordHit:(d,out,t,ns,dur,v,c,vc)=>{ if(Array.isArray(ns)&&ns.length===1&&vc&&vc.mode==='pluck'){ fills++; if(!inSc(tr,ns[0],(d.barCache&&d.barCache.h)?d.barCache.h.sh:0)) fillBad++; } }},64); }
    must('9  the keyboard\\'s fill run stays in the scale', fills>10&&fillBad===0, fillBad+' of '+fills+' fill notes outside, '+recF+' records (v1.463: 23.7%)');
    let padRecs=0, padIn=0;
    for(let i=0;i<500&&padRecs<6;i++){ const style=['chillwave','electronica','robot pop','minimal 909'][i%4], tr=composeTrack(spec(i,style,{salt:37}));
      if(!tr.pad||!tr.sections.some(s=>s.n==='middle8'||s.n==='dub')) continue; padRecs++; let hit=0; let acc=0; const secAt=b=>{ let a=0; for(const s of tr.sections){ if(b<a+s.b) return s.n; a+=s.b; } return ''; };
      play(tr,{playPadChord:(d)=>{ const n=secAt(Math.floor(d.step/16)); if(n==='middle8'||n==='dub') hit++; }}); if(hit) padIn++; }
    must('10 the pad plays in the song form\\'s middle8 and the strip form\\'s dub phrase', padRecs>0&&padIn===padRecs, padIn+' of '+padRecs+' records (v1.463: silent there)'); }
  { /* 11. the contract's bass law */
    let n=0, motif=0;
    for(let i=0;i<60;i++){ const tr=composeTrack(spec(i,'dark electro',{salt:41})); if(!(tr.rules&&tr.rules.contractActive)) continue; n++; if(tr.bassRule==='motif') motif++; }
    must('11 dark electro plays its contract\\'s bass law', n>20&&motif===n, motif+' of '+n+' (v1.463: 23 of 50 played the EBM hammer)'); }
  { /* 12. the small ones */
    let odd=0, oddBad=0, kickRec=0, kickBad=0, acc=0, accBad=0, poly=0, polyBad=0, soul=0, soulBad=0;
    for(let i=0;i<2400;i++){ const style=STYLE_NAMES[i%STYLE_NAMES.length], tr=composeTrack(spec(i,style,{salt:43}));
      if(tr.oddL&&tr.bassRule==='analord'){ odd++; if(tr.bass.some(b=>b.s>=tr.oddL)) oddBad++; }
      /* a default line never sits on a kick step but the licensed downbeat anchor: a note on another kick step can only
         have been moved there, by the vox- or chord-led pass */
      if(tr.arche&&(tr.arche.lead==='vox'||tr.arche.lead==='chord')&&!tr.bassRule){ kickRec++; const ks=new Set(tr.kick); if(tr.bass.some(b=>b.s!==0&&ks.has(b.s))) kickBad++; }
      if(tr.ilock&&tr.bass.length>=3){ acc++; if(tr.ilock.answers>Math.ceil(tr.bass.length/3)+1) accBad++; }
      if(tr.prc2Len&&tr.prc2Len!==16){ poly++; if(tr.prc2Pat.length>tr.prc2Len) polyBad++; }
      if(style==='soul house'&&tr.isMaj&&tr.chords.length){ soul++; if(tr.chords[0].n.some(x=>!inSc(tr,x))) soulBad++; } }
    for(let i=0;i<300;i++){ const tr=composeTrack(spec(i,'braindance',{salt:47})); if(tr.oddL&&tr.bassRule==='analord'){ odd++; if(tr.bass.some(b=>b.s>=tr.oddL)) oddBad++; } }
    must('12 an odd cycle\\'s acid line is written inside its loop', odd>0&&oddBad===0, oddBad+' of '+odd+' (v1.463: 789 of 815 wrote notes that never sound)');
    must('   the archetype pass never moves a default line onto a kick', kickRec>50&&kickBad===0, kickBad+' of '+kickRec+' (v1.463: 16% of them)');
    must('   the groove contract answers the accents, not every note', acc>20&&accBad===0, accBad+' of '+acc+' answered more than the loud third');
    must('   a polymetric perc 2 keeps its own length', poly>20&&polyBad===0, polyBad+' of '+poly+' grew');
    must('   soul house under the major pivot plays its chords in the mode', soul>3&&soulBad===0, soulBad+' of '+soul+' (v1.463: C-F-G-Bb-D-A over C lydian)'); }
  { /* 13. the anthem's export, the auto-gain, the folk run, the dembow dodge, the blend's style */
    let an=0, anBad=0; for(let i=0;i<40&&an<6;i++){ const tr=composeTrack(spec(i,'uplifting trance',{salt:53})); if(!tr.anthem||tr.rootMidi===24) continue; an++;
      let a=0; for(const sc of tr.sections){ if(sc.n==='breakdown'){ for(let b=a;b<a+sc.b;b++) for(let s=0;s<16;s++) for(const x of PLAN.extras(tr,b,s,b*16+s,sc,{o:0,mj:!!tr.isMaj,sh:0,f:0})) if(x.lane==='anthem'&&!inSc(tr,x.p)) anBad++; break; } a+=sc.b; } }
    must('13 the exported anthem is in the record\\'s key', an>0&&anBad===0, anBad+' notes outside, '+an+' records (v1.463: every anthem written in C)');
    let fl=0, flBad=0; for(let i=0;i<1600&&fl<40;i++){ const tr=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:59})); if(!tr.chords.length||tr.ilock) continue;
      if(!tr.harmFloor&&!tr.harmSecs) continue; fl++;
      /* v1.471: the note count is gone; the trim is worked out on the finished record (autoGainTrim, after the
         producer's chain and the low end), so a floored record is trimmed as the record that ships */
      if(Math.abs(tr.gainTrim-autoGainTrim(tr))>1e-12) flBad++; }
    must('   a floored record is trimmed for the lanes it ships', fl>5&&flBad===0, flBad+' of '+fl+' (v1.463: trimmed as the chordless record it was)');
    let fr=0, frBad=0, frShaped=0; for(let i=0;i<4000&&fr<20;i++){ const tr=composeTrack(spec(i,['dub techno','ambient techno'][i%2],{salt:61})); if(!tr.arp||!tr.arp.folk) continue; fr++;
      if(tr.arp.seq.some(n=>!inSc(tr,n))) frBad++; if(tr.arp.shape) frShaped++; }
    must('   a folk run walks the key, unshaped', fr>3&&frBad===0&&frShaped===0, fr+' runs: '+frBad+' with a note outside, '+frShaped+' reshaped (v1.463: walked from the fifth; reshaped on one in seven)');
    let dem=0, demBad=0; for(let i=0;i<1500;i++){ const tr=composeTrack(spec(i,'deep reggaeton',{salt:67})); if(tr.bassRule!=='dembow') continue; dem++; const st=tr.bass.map(b=>b.s); if(new Set(st).size!==st.length) demBad++; }
    must('   the dembow dodge never stacks two notes on a step', dem>200&&demBad===0, demBad+' of '+dem);
    /* big room techno commissioned, a trance style past w .5: the record is the trance style's, and a trance loop is
       voiced -- the fixed language is the sample-loop styles' (filter, french, disco, big room) */
    let bl=0, blOwn=0; for(let i=0;i<450;i++){ const tr=composeTrack({seed:S9(i,71),style:'big room techno',mix:{b:['trance','uplifting trance','progressive house'][i%3],w:.7},camelot:5,bpm:128,energy:5});
      if(tr.harm.plan!=='loop4'||tr.voice.chd.resample||tr.harm.pedal||tr.voice.chd.engine==='dusty') continue; bl++; if(tr.harm.lang==='voiced') blOwn++; }
    must('   a blend past w .5 plays its harmony in the dominant style\\'s language', bl>10&&blOwn===bl, blOwn+' of '+bl+' trance-led loops voiced (v1.463: all in the fixed language of the commissioned name)'); }
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });`);
