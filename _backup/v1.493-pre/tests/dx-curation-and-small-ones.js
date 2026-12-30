require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE SMALLER ONES (review-v1.488.md, N11): the curation judge decides, a render is its seed's alone, and a
   code's strategy is looked up as an own key.
   THE CURATION. With RISK on (the default) a commission composes its record and two extras, keeps the stronger groove
   contract and, on a tie, the one the judge prefers. The extras were composed plain -- not as four sketches with one
   committed to, as the first is -- and 48 of 80 records that shipped at the shipped defaults were one of them. And
   novelty decided where quality should: inside the judge, "voices identical to the last track" was worth 0.013 of a
   total per voice when two candidates sit a median 0.017 apart, and above VARIANCE 100% a coin flip kept the DIFFERENT
   candidate whatever the judge said.
     1  every record a commission ships was sketched (four takes, one committed to), and the curation runs;
     2  the judged total is quality alone: the same record judged after two records that differ only in their voices
        scores the same, and its novelty is reported beside it;
     3  novelty only breaks a near-tie: at VARIANCE 200% a clearly better candidate is kept over a more novel one (the
        coin flip kept the other), on an exact tie the more novel one is kept, and a difference wider than the tie's
        weight at 100% is the judge's;
   A RENDER IS ITS SEED'S. The Music Lab's learned weights live in the browser's storage, and in a seeded render they
   changed the take on 6 of 40 commissions:
     4  under RENDER.on, a store of learned weights changes no take;
   AN OWN KEY. A TC8 code's options.strategy was looked up on a plain object, so "constructor" found Object and the
   record failed to compose:
     5  a code whose strategy is "constructor" composes, on a strategy of the engine's own; a real one is kept.
   Sections 1, 2, 3, 4 and 5 fail on v1.489. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; const LOG=[]; clog=function(m){ LOG.push(String(m)); };
  global.setTimeout=(f)=>{ try{ f(); }catch(e){ hush('a test timer'); } return 0; };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  state.personaIdx=0; state.catalog=[]; state.history=[]; state.reqQueue=[]; state.fgRisk=true; state.variance=1;
  let WIN=null; const dc0=dealCommit; dealCommit=function(t){ WIN=t; return dc0.apply(this,arguments); };
  const pool=STYLE_NAMES.filter(s=>STYLES[s].fourFloor);
  const commission=(k,cur)=>{ state.queued=null; state.commissioning=false; state.retrySpec=null; state.inTransition=false; LOG.length=0; WIN=null;
    RND=mulberry32(4100+k); commissionNext(cur); return WIN; };
  const mkCur=k=>{ const st=pool[(k*5)%pool.length]; state.curStyle=st; return composeTrack({seed:6100+k*7,camelot:1+(k%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:5+(k%3),style:st}); };

  console.log('1  every record a commission ships was sketched');
  { let n=0, sk=0, groove=0, judged=0, ties=0, errs=0;
    for(let k=0;k<12;k++){ const w=commission(k,mkCur(k)); if(!w) continue; n++;
      if(w.sketch&&w.sketch.scores&&w.sketch.scores.length>=2) sk++;
      if(LOG.some(l=>/compose error/.test(l))) errs++;
      if(LOG.some(l=>/curation [(]foreground[)]/.test(l))) groove++; else if(LOG.some(l=>/^curation: kept/.test(l))){ judged++; if(LOG.some(l=>/broken by novelty/.test(l))) ties++; } }
    must('1  every winner is the best of its own takes', n===12&&sk===n, sk+' of '+n+' sketched (v1.489: 48 of 80 shipped plain)');
    must('1  and the curation still runs, without an error', errs===0&&groove+judged===n, groove+' by the groove contract, '+judged+' by the judge ('+ties+' a near-tie broken by novelty)'); }

  console.log('');
  console.log('2  the judged total is quality alone');
  { const t=mkCur(3), a=mkCur(4), b=JSON.parse(JSON.stringify(a));
    b.voice.bass.model=t.voice.bass.model; b.voice.chd.engine=t.voice.chd.engine; b.snare=t.snare; b.arp=t.arp; b.lead=t.lead; b.useBreaks=t.useBreaks;   /* b repeats t's voices, a need not */
    a.voice.bass.model=t.voice.bass.model==='sub'?'moog':'sub'; a.voice.chd.engine=t.voice.chd.engine==='rhodes'?'organ':'rhodes'; a.arp=!t.arp; a.lead=!t.lead;
    const c={spec:{camelot:t.camelot,bpm:t.bpm,energy:5},phase:'peak'}, ja=judgeTrack(t,Object.assign({prev:a},c)), jb=judgeTrack(t,Object.assign({prev:b},c));
    must('2  after a record with other voices and one with the same, the same total', Math.abs(ja.total-jb.total)<1e-12, ja.total.toFixed(4)+' and '+jb.total.toFixed(4)+' (v1.489: the repeat cost up to 0.04)');
    must('2  and the novelty is reported beside it', !!(ja.novelty&&jb.novelty)&&ja.novelty.score>jb.novelty.score, ja.novelty?ja.novelty.score.toFixed(2)+' against '+jb.novelty.score.toFixed(2):'no novelty in the judgement'); }

  console.log('');
  console.log('3  novelty only breaks a near-tie');
  { const ck=composeOnKey, cs=composeSketched, ct=composeTrack, jt=judgeTrack;
    /* a pair the groove contract cannot tell apart: the first candidate repeats the playing record's voices, the second
       does not; the judge's totals planted, in the order the curation asks for them */
    const run=(k,variance,T1,T2)=>{ const cur=mkCur(20+k); let n=0, inSk=0, cand=0, J=0;
      const shape=t=>{ cand++; t.ilock=null; if(cand===1){ t.voice=JSON.parse(JSON.stringify(t.voice)); t.voice.bass.model=cur.voice.bass.model; t.voice.chd.engine=cur.voice.chd.engine; t.snare=cur.snare; t.arp=cur.arp; t.lead=cur.lead; t.useBreaks=cur.useBreaks; t.__first=true; }
        else { t.voice=JSON.parse(JSON.stringify(t.voice)); t.voice.bass.model=cur.voice.bass.model==='sub'?'moog':'sub'; t.voice.chd.engine=cur.voice.chd.engine==='rhodes'?'organ':'rhodes'; t.arp=!cur.arp; t.lead=!cur.lead; t.useBreaks=!cur.useBreaks; t.__second=true; } return t; };
      if(typeof CURATION_UPGRADES!=='undefined') composeOnKey=function(){ return shape(ck.apply(this,arguments)); };
      else { composeSketched=function(){ inSk++; try{ return shape(cs.apply(this,arguments)); } finally{ inSk--; } }; composeTrack=function(){ const t=ct.apply(this,arguments); return inSk?t:shape(t); }; }
      judgeTrack=function(t,c){ const r=jt.apply(this,arguments); if(c&&c.prev===cur){ J++; r.total=t.__first?T1:T2; } return r; };
      state.variance=variance; state.lastFp={bass:cur.voice.bass.model,chd:cur.voice.chd.engine,sn:!!cur.snare,ar:!!cur.arp,ld:!!cur.lead,bk:!!cur.useBreaks};
      const w=commission(50+k,cur);
      composeOnKey=ck; composeSketched=cs; composeTrack=ct; judgeTrack=jt; state.variance=1;
      return {w:w&&w.__first?'the better':w&&w.__second?'the more novel':'?', judged:J>=2, log:LOG.filter(l=>/curation/.test(l)).map(l=>l.slice(0,70)).join(' | ')}; };
    const A=run(0,2,.90,.80);
    must('3  at VARIANCE 200%, a clearly better candidate over a more novel one', A.judged&&A.w==='the better', 'kept '+A.w+' (v1.489: the coin flip kept the DIFFERENT one) -- '+A.log);
    const B=run(1,1,.85,.85);
    must('3  on an exact tie, the more novel one', B.judged&&B.w==='the more novel', 'kept '+B.w+' -- '+B.log);
    const C=run(2,1,.85,.84);
    must('3  and a difference wider than the tie at 100% is the judge\\u2019s', C.judged&&C.w==='the better', 'kept '+C.w+' -- '+C.log); }

  console.log('');
  console.log('4  a render is its seed\\u2019s: the Music Lab\\u2019s learned weights change no take');
  { const W={}; MUSIC_FEATURES.forEach((k,i)=>W[k]=(i%2?-1.4:1.4)); const store={enabled:true,models:{}}; STYLE_NAMES.forEach(s=>store.models[s+':phrase']={n:6,weights:W});
    const take=(i,on)=>{ if(on) localStorage.setItem('es_music_preferences_v1',JSON.stringify(store)); else localStorage.removeItem('es_music_preferences_v1');
      const st=STYLE_NAMES[(i*7)%STYLE_NAMES.length], S=STYLES[st];
      const t=composeSketched({seed:(i*2654435761+99)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:4+(i%5)},4); return t.sketch&&t.sketch.idx; };
    const was=RENDER.on; RENDER.on=true; let diff=0; for(let i=0;i<40;i++) if(take(i,false)!==take(i,true)) diff++;
    RENDER.on=was; let live=0; for(let i=0;i<40;i++) if(take(i,false)!==take(i,true)) live++; localStorage.removeItem('es_music_preferences_v1');
    must('4  under a render, no take of 40 changes', diff===0, diff+' of 40 (v1.489: 6)');
    must('4  (control) on the live page, where the listener opted in, they still rank', live>0, live+' of 40 takes follow the learned weights'); }

  console.log('');
  console.log('5  a code\\u2019s strategy is the engine\\u2019s own, or none');
  { const t=composeTrack({seed:777,style:'tech house',camelot:5,bpm:124,energy:6}), code=trackCode(t);
    const P8=musicDecode(code.slice(4)); P8.recipe.options=Object.assign({},P8.recipe.options,{strategy:'constructor'}); if(P8.recipe.baseOptions) P8.recipe.baseOptions=Object.assign({},P8.recipe.baseOptions,{strategy:'constructor'});
    let t2=null, err=''; try{ t2=composeTrack(parseTrackCode('TC8:'+musicEncode(P8))); }catch(e){ err=String(e&&e.message||e); }
    must('5  a code naming "constructor" composes, on a strategy of the engine\\u2019s', !!t2&&ownKey(MUSIC_STRATEGIES,t2.music.strategy), t2?t2.music.strategy:'threw: '+err.slice(0,60)+' (v1.489)');
    const t3=composeTrack(parseTrackCode(code));
    must('5  (control) a real one is kept', t3.music.strategy===t.music.strategy, t3.music.strategy); }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
