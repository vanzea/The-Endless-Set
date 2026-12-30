require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.460 -- HARMONY IN EVERY SECTION. From a listening report: "the following song has a lot of sections without any
   melody or harmony" (seed 128390777, minimal 909 x hypnotic techno). v1.438's floor asks per RECORD whether anything
   melodic exists, and that record passed it with a warm pad 17 to 21 LU under the mix -- the bed, not the harmony --
   while its chord stab never played: the strip walk never toggled it on. Measured over 312 records before the change,
   16% of all body bars had no melodic or harmonic part in front of the pad, and 44% of records had a body section
   mostly without one.
   Played through the scheduler, counting what actually sounds:
   1. The reported record: every section of its body plays its chords (it played them in none).
   2. Across the catalogue: nearly every body bar has a part in front of the pad -- the chord lane, the arp, the music
      box, the modular, a 303 or the lead-bass, a lead, a hook on the tuned toms -- and no body section of eight bars or more is mostly without
      one. What may still rest is short and on purpose: CONTRAST's bare bar, the theme's withhold, a dub gap.
   3. The frame is left alone: the intros and outros the floor did not touch keep what their grammar wrote.
   4. A record given its chord lane by the sections' floor has its pad judged against those stabs (two notes in
      common, in the same octave, would be one layer).
   5. An exposure thins the harmony and never silences it: a record whose stabs all fall where the thinning rests
      them keeps every other bar. */
const CODE='TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxMjgzOTA3NzcsInN0eWxlIjoibWluaW1hbCA5MDkiLCJicG0iOjEyNywiY2FtZWxvdCI6OSwiZW5lcmd5Ijo1LCJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwibWl4Ijp7ImIiOiJoeXBub3RpYyB0ZWNobm8iLCJ3IjowLjQ1fX0sInJvb20iOnsiYnJlYWsiOiJlbXB0eSIsInNwZWVjaCI6ImZ1bGwiLCJ2b3giOiJmdWxsIiwic3Bva2VuIjoiZnVsbCJ9LCJjb21wYXJpc29uIjp7ImtpbmQiOiJwaHJhc2UiLCJpbmRleCI6MiwiY291bnQiOjR9LCJiYXNlT3B0aW9ucyI6eyJzdHJhdGVneSI6InBlcnNpc3RlbnQiLCJlbmRpbmciOiJsb29wIn0sIm9wdGlvbnMiOnsic3RyYXRlZ3kiOiJwZXJzaXN0ZW50IiwiZW5kaW5nIjoibG9vcCJ9fSwic291cmNlcyI6eyJ2b3giOm51bGwsImJyZWFrIjpudWxsLCJhbWJpZW5jZSI6IjAyLURhcmstQW1iaWVudC1Tb3VuZC1FZmZlY3Qud2F2Iiwia2l0Ijp7Im5hbWUiOiJGTEYiLCJwaWNrcyI6eyJraWNrIjoiS2lja3MvRkxGX2tpY2swMS53YXYiLCJoYXQiOiJIYXRzL0ZMRl9oYXRzMDcud2F2IiwiY2xhcCI6IlNuYXJlcy9GTEZfY2xhcDAxLndhdiIsInNuYXJlIjoiU25hcmVzL0ZMRl9zbmFyZTAzLndhdiIsInBlcmMiOiJQZXJjcy9GTEZfcGVyYzAzLndhdiJ9fSwic3BlZWNoIjoiRHdpZ2h0IEVpc2VuaG93ZXIgLSBBdG9taWMud2F2In0sImNvcnB1cyI6Ijc4anMifQ';
global.__CODE=CODE;
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(60)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  /* what sounds, by bar: the stab lane apart from the pad (the pad strikes through playChord too) */
  const CAT={playChord:'stab',playResampled:'stab',playStabLead:'stab',playPadChord:'pad',playPadFoundation:'pad',playLead:'mel',playArpNote:'mel',playModularBlip:'mel',
    playMusicBox:'mel',playSteelNote:'mel',playVocodeNote:'mel',playVoxMelNote:'mel',playFlipNote:'mel',play303:'mel',playTomNote:'mel',playBass:'bass'};   // playTomNote: the tuned toms that teach a hook in a build
  let inPad=0, CUR=null; const keep={};
  for(const v of Object.keys(CAT)){ keep[v]=eval(v);
    eval(v+'=function(){ const isPad=("'+CAT[v]+'"==="pad"); if(isPad) inPad++; try{ if(CUR&&!(inPad&&!isPad)){ const b=Math.floor(decks[0].step/16); const c="'+CAT[v]+'"; (CUR[c]||(CUR[c]=new Set())).add(b); } return keep["'+v+'"].apply(this,arguments); } finally{ if(isPad) inPad--; } }'); }
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  function play(tr){ CUR={}; const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; state.primary=0; d.xGain=1;
    /* played on the audio clock, a step at a time, with the ended sources swept as they would be (the sweeper keeps a
       chain until its source ends: never ending them, a hundred records fill the heap) */
    const sd=60/tr.bpm/4; for(let k=0;k<tr.totalBars*16;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); }
    AC.currentTime+=4; fireEnded(); const H=CUR; prune(); return H; }
  const frame=sc=>/^(intro|outro|prelude|re-entry|interlude)$/.test(sc.n);
  const has=(H,c,b,back)=>{ const S=H[c]; if(!S) return false; for(let x=b-(back||0);x<=b;x++) if(S.has(x)) return true; return false; };
  const leadBass=tr=>{ const m=tr.voice&&tr.voice.bass&&tr.voice.bass.model; return m==='303'||m==='motif'; };
  const front=(H,tr,b)=>has(H,'stab',b,1)||has(H,'mel',b,1)||(leadBass(tr)&&has(H,'bass',b,0));

  console.log('1  the reported record');
  { const tr=composeTrack(parseTrackCode(globalThis.__CODE)), H=play(tr);
    let a=0, body=0, full=0; const rows=[];
    /* a stab the theme's budget skips is a variation the budget is for (v1.464), not harmony taken away: since v1.471 its
       cycles are the record's phrases counted from each section, and on this strip record one falls on a body section */
    for(const sc of tr.sections){ if(!frame(sc)){ body++; let n=0, sk=0; for(let b=a;b<a+sc.b;b++){ if(has(H,'stab',b,0)) n++; else if(barMutations(tr,b).stabSkip) sk++; } if(n+sk>=sc.b-1) full++; rows.push(n+'/'+sc.b+(sk?'+'+sk:'')); } a+=sc.b; }
    P('record', tr.genre+' x '+(tr.mixSpec&&tr.mixSpec.b)+', '+tr.sections.length+' sections, '+tr.arrForm+' form');
    P('the body sections the floor gave their chords', tr.harmSecs);
    must('every body section plays its chords', body>=10&&full===body, full+' of '+body+' (bars with a stab: '+rows.join(' ')+'; v1.459: none)'); }

  console.log('');
  console.log('2  across the catalogue (two records a style, the whole record played)');
  { let B=0, F=0, bareSec=0, recs=0; const worst=[];
    for(let i=0;i<STYLE_NAMES.length*2;i++){ const style=STYLE_NAMES[i%STYLE_NAMES.length], Pf=MUSIC_KNOWLEDGE.styles[style].profile;
      const tr=composeTrack({seed:(i*2654435761+12345)>>>0,style,camelot:1+(i%12),bpm:Math.round((Pf.tempo[0]+Pf.tempo[1])/2),energy:4+(i%5)});
      if(tr.totalBars>200) continue;   // the long rominimal takes keep the run short; their form is the same
      const H=play(tr); recs++; let a=0;
      for(const sc of tr.sections){ if(!frame(sc)){ let f=0; for(let b=a;b<a+sc.b;b++){ B++; if(front(H,tr,b)){ F++; f++; } }
          if(sc.b>=8&&f<sc.b*.5){ bareSec++; worst.push(tr.genre+' '+sc.n+' '+f+'/'+sc.b); } } a+=sc.b; } }
    P('records played', recs);
    must('nearly every body bar has a part in front of the pad', F/B>=.97, (100*F/B).toFixed(1)+'% of '+B+' (v1.459: 84.0% over 312 records)');
    must('no body section is mostly without one', bareSec===0, bareSec?worst.slice(0,6).join('; '):'none of eight bars or more (v1.459: 44% of records had one)'); }

  console.log('');
  console.log('3  the frame is left alone');
  { let n=0, lit=0;
    for(let i=0;i<212;i++){ const style=STYLE_NAMES[i%STYLE_NAMES.length];
      const tr=composeTrack({seed:(i*977+31)>>>0,style,camelot:1+(i%12),bpm:124,energy:5});
      if(!(tr.arrForm==='standard'||tr.arrForm==='punchy')||!(tr.harmSecs>0)) continue; n++;
      for(const sc of tr.sections) if((sc.n==='intro'||sc.n==='outro')&&sc.m&&sc.m.ch) lit++; }
    must('found records of the standard and punchy forms the floor changed', n>=3, n+' records');
    must('their intros and outros still keep the chords out, as the grammar wrote them', lit===0, lit+' frame sections given chords'); }

  console.log('');
  console.log('4  a pad judged against the stabs the floor gave it');
  { let found=0, layered=0;
    for(let i=0;i<400&&found<12;i++){ const style=STYLE_NAMES[i%STYLE_NAMES.length];
      const tr=composeTrack({seed:(i*2654435761+999)>>>0,style,camelot:1+(i%12),bpm:124,energy:5});
      if(!(tr.harmSecs>0&&tr.harmFloor&&tr.pad&&tr.chords.length)) continue; found++;
      for(const barN of [0,4]){ const Hh=harmAt(tr,barN);
        const st=new Set(PLAN.chord(tr,tr.chords[0],Hh,{rootless:!!tr.rootless})), pd=(PLAN.pad(tr,tr.chords[0],Hh,{bassPlaying:true})||[]).filter(x=>st.has(x)).length;
        if(pd>=2){ layered++; break; } } }
    must('found padded records the floor gave a chord lane', found>=4, found);
    must('none of them has its pad on two of the stabs\\' notes', layered===0, layered+' of '+found); }

  console.log('');
  console.log('5  an exposure thins the harmony, never silences it');
  { let tr=null, sec=null, at=0;
    for(let i=0;i<3000&&!tr;i++){ const style=STYLE_NAMES[i%STYLE_NAMES.length];
      const t=composeTrack({seed:(i*7919+5)>>>0,style,camelot:1+(i%12),bpm:124,energy:5,producerIdx:(i%2)?0:4});   // MIRA exposes the bass, TESSA the hook
      const pr=t.producerEditPreferences&&t.producerEditPreferences.expose; if(!(pr==='bass'||pr==='hook')||!t.chords.length) continue;
      if(t.theme&&(t.theme.motif==='stabs'||t.theme.motif==='pad')) continue;
      if(!t.chords.every(c=>((c.s>>2)&1)===1)) continue;
      let a=0; for(const sc of t.sections){ if(sc.purpose==='expose'&&sc.m&&sc.m.ch&&sc.b>=8){ tr=t; sec=sc; at=a; break; } a+=sc.b; } }
    must('found a record whose stabs all sit where the exposure rests them', !!tr, tr?tr.genre+', stabs on '+tr.chords.map(c=>c.s).join('/'):'');
    if(tr){ const H=play(tr); let n=0; for(let b=at;b<at+sec.b;b++) if(has(H,'stab',b,0)) n++;
      must('in its exposed section the stabs still sound, every other bar', n>=sec.b/2-1&&n<sec.b, n+' of '+sec.b+' bars (v1.459: 0)'); } }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
