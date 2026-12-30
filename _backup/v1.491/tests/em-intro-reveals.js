require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.491 -- EVERY STYLE'S INTRO REVEALS THE RECORD (by request: "why are there no segment motions in track intros?",
   then "yes, for every style"). An intro is a frame, and a frame takes no moves, so the DJ mixes over a record that
   holds still; until v1.491 only deep minimal declared a reveal (its pad's filter, v1.480), and 10 of 540 records moved
   anything in their intro. Every style now names one (STYLE_INTRO_DATA): the first of its kinds whose track plays in
   the opening frame opens over the frame's last phrase. Over composed records of every style:
     1  every style declares a reveal the recipe accepts;
     2  every opening frame of 8 bars or more carries exactly one move, the reveal, on one of its style's kinds (the
        groove filter on a drum-led intro with hats); a shorter one (the 4-bar pop cuts) none;
     3  it opens from where its style says to the record's own setting at the frame's end, over 16 bars or all of a
        shorter frame -- the groove filter from about 3.4 kHz on the hats at the MOTION default, fully open at the groove;
     4  nothing else moves: the plan after the intro is the plan without the reveal, to the bit;
     5  with MOTION at 0 it holds still, and with INTRO_REVEAL.all off only deep minimal reveals (v1.490);
     6  the view says it, as the record arrives. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(74)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  state.motionAmt=MOTION_AMT_DEFAULT;
  const ST=Object.keys(STYLES);
  const spec=(i,st)=>({seed:(i*2654435761+11)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(i%6)});
  const N=540, recs=[]; for(let i=0;i<N;i++){ const st=ST[i%ST.length]; recs.push({st,t:composeTrack(spec(i,st))}); }

  console.log('1  every style declares a reveal');
  { const off=[]; for(const st of ST){ const F=styleMotionFacet(st), I=F&&F.intro;
      const ok=!!I&&Array.isArray(I.kinds)&&I.kinds.length&&I.kinds.every(k=>MOTION_KINDS[k])&&I.from>0&&I.from<1&&(!I.fromBy||Object.keys(I.fromBy).every(k=>MOTION_KINDS[k]&&I.fromBy[k]>0&&I.fromBy[k]<1));
      if(!ok) off.push(st); }
    must('1  each of the '+ST.length+' styles names its reveal', off.length===0, off.length?off.join(', '):'the groove filter on '+ST.filter(st=>styleMotionFacet(st).intro.kinds[0]==='grooveFilter').length+', the keys or the chords\\u2019 space on the rest');
    let bad9=0; for(const r of recs){ const R9=musicTrackRecipe(r.t), I=R9&&R9.motion&&R9.motion.intro; if(!I||I.kinds[0]!==styleMotionFacet(r.st).intro.kinds[0]) bad9++; }
    must('1  ... and every record\\u2019s recipe (t.rules) carries it', bad9===0, bad9+' of '+N+' without'); }

  console.log('');
  console.log('2  one move in the opening frame, the reveal');
  { let long=0, one=0, wrong=0, short=0, shortQuiet=0, grvAsked=0, grvGot=0; const kinds={};
    for(const r of recs){ const t=r.t, s0=t.sections[0], M=t.music.motion, m0=(M.sections[0].motions||[]).filter(m=>!m.home), I=styleMotionFacet(r.st).intro;
      if(s0.purpose!=='frame') continue;
      if(s0.b<8){ short++; if(m0.length===0) shortQuiet++; continue; }
      long++; if(m0.length===1&&m0[0].reveal&&I.kinds.indexOf(m0[0].kind)>=0) one++; else wrong++;
      if(m0[0]) kinds[m0[0].kind]=(kinds[m0[0].kind]||0)+1;
      if(I.kinds[0]==='grooveFilter'&&s0.m&&s0.m.h&&!t.filterRide){ grvAsked++; if(m0[0]&&m0[0].kind==='grooveFilter') grvGot++; } }
    must('2  every opening frame of 8 bars or more: one move, the reveal', long>400&&wrong===0, one+' of '+long+' ('+Object.keys(kinds).map(k=>k+' '+kinds[k]).join(', ')+'; v1.490: 10 of 540 records)');
    must('2  ... the groove filter, on a drum-led intro with hats', grvAsked>200&&grvGot===grvAsked, grvGot+' of '+grvAsked);
    must('2  a frame under 8 bars holds still', shortQuiet===short, shortQuiet+' of '+short+' (the 4-bar pop cuts)'); }

  console.log('');
  console.log('3  its shape');
  { let shapeBad=0, n=0; const hz0=[], hzEnd=[];
    for(const r of recs){ const t=r.t, s0=t.sections[0], m=(t.music.motion.sections[0].motions||[]).find(x=>x.reveal); if(!m) continue; n++;
      const I=styleMotionFacet(r.st).intro, f=(I.fromBy&&I.fromBy[m.kind])||I.from, L=s0.b>=16?16:8;
      const e9=s0.b-1e-4, v0=musicMotionValue(t,0,m.kind), v1=musicMotionValue(t,e9,m.kind);   /* the frame's last instant: at s0.b the groove's own plan begins */
      if(!(Math.abs(m.from-f)<1e-9&&m.to===1&&m.end===1&&Math.abs((1-m.start)*s0.b-Math.min(L,s0.b))<1e-9&&Math.abs(v0-motionDepth(m.kind,f))<1e-9&&v0<.9&&Math.abs(v1-1)<1e-3)) shapeBad++;
      if(m.kind==='grooveFilter'){ hz0.push(grooveLps(t,0).perc.f); hzEnd.push(grooveLps(t,e9).perc.f); } }
    const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
    must('3  from its style\\u2019s start to home, over the frame\\u2019s last phrase', n>400&&shapeBad===0, (n-shapeBad)+' of '+n);
    must('3  the groove filter: the hats from about 3.4 kHz, open by the groove', hz0.length>200&&Math.abs(med(hz0)-3350)<400&&Math.min(...hzEnd)>=17000, 'at bar 0 '+Math.round(med(hz0))+' Hz (median), at the frame\\u2019s end '+Math.round(Math.min(...hzEnd))+' Hz or more'); }

  console.log('');
  console.log('4  nothing else moves');
  { const was=INTRO_REVEAL.all; INTRO_REVEAL.all=false; let same=0, diff0=0, n=0;
    for(let i=0;i<216;i++){ const st=ST[i%ST.length], a=recs[i].t, b=composeTrack(spec(i,st)); n++;
      if(JSON.stringify(a.music.motion.sections.slice(1))===JSON.stringify(b.music.motion.sections.slice(1))) same++;
      const ra=(a.music.motion.sections[0].motions||[]).filter(m=>!m.reveal), rb=(b.music.motion.sections[0].motions||[]).filter(m=>!m.reveal);
      if(JSON.stringify(ra)!==JSON.stringify(rb)) diff0++; }
    INTRO_REVEAL.all=was;
    must('4  the plan after the intro is the plan without the reveal', same===n, same+' of '+n+' to the bit');
    must('4  ... and in the intro only the reveal is new', diff0===0, diff0+' intros with anything else changed'); }

  console.log('');
  console.log('5  the knob and the switch');
  { const r=recs.find(x=>x.st==='tech house'&&x.t.sections[0].b>=8), t=r.t, m=t.music.motion.sections[0].motions.find(x=>x.reveal);
    const amt=state.motionAmt; state.motionAmt=0; let still=true; for(let b=0;b<=t.sections[0].b;b++) if(musicMotionValue(t,b,m.kind)!==1) still=false; state.motionAmt=amt;
    must('5  with MOTION at 0 it holds still', still, 'a tech house intro, '+t.sections[0].b+' bars');
    const was=INTRO_REVEAL.all; INTRO_REVEAL.all=false; const who={};
    for(let i=0;i<108;i++){ const st=ST[i%ST.length], t2=composeTrack(spec(i,st)); if((t2.music.motion.sections[0].motions||[]).some(x=>x.reveal)) who[st]=1; }
    INTRO_REVEAL.all=was;
    must('5  INTRO_REVEAL.all off: only deep minimal reveals, as v1.490', Object.keys(who).join(',')==='deep minimal', Object.keys(who).join(', ')||'none'); }

  console.log('');
  console.log('6  the view');
  { const r=recs.find(x=>x.st==='tech house'&&x.t.sections[0].b>=8), t=r.t, m=t.music.motion.sections[0].motions.find(x=>x.reveal);
    const say=motionMoveText(t,0,m);
    must('6  it says what it does, as the record arrives', /as the record arrives/.test(say)&&/intro/.test(say), say); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
