require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE HARMONY PLAN IS THE STYLE'S OWN, AND THE CONTRACTS' FLAGS ARE READ (review-v1.488.md, Y2 and H29).
   Every style drew its harmony plan from one global set of thresholds on one draw -- a two-chord swing below .25, a
   breakdown shift to .37, the four-chord loop to .45 in the epic wing, one chord above -- so measured over 60 records
   a style: filter house changed chord on 55% of its records (19.5 changes in 64 bars) against its contract's "avoid
   constantly changing chord progression", hypnotic techno on 27% against "avoid frequent chord changes", uplifting
   trance, trance, festival EDM, progressive house and soul house held one chord on 53-67% of theirs, and jazz
   electronic changed chord every fourth bar where its progression is "3-4 chords cycling per 4-bar phrase". Each of
   those styles now declares its odds (the profile's harm facet, STYLE_HARM_DATA), read against the same draw. And of
   the two contract flags the review found unread: deep reggaeton's dembow:true was read by nothing -- the dembow is
   carried by its kick pool, its snare cells and its bass rule -- and is gone; strictFourFloor is read, through the
   record's recipe, where the broken cut is drawn, and the helper that asked the same question and was never called
   is gone. Each check asks:
     1  each declaring style's plans come out near its declared odds (v1.489: one distribution for all);
     2  the contract laws: filter house's and hypnotic techno's grooves keep one chord (v1.489: 40% and 22% of their
        records swung or looped), and filter house changes chord a few times a record, not twenty;
     3  jazz electronic's progression turns over in 4 or 8 bars, one or two a chord (v1.489: 4 bars a chord);
     4  soul house swings to its iv where its mode has one; the laws that held the harmony hold it still: dub techno
        one chord, deep minimal no major chord, an interlude one chord;
     5  the plan reads the same draws: with STYLE_IDIOM.harm off a record is v1.489's, and on or off only the plan
        differs -- every other draw of the record stays where it was, for every style;
     6  H29: no strict four-floor record takes the broken cut, and the recipe's flag is what refuses it; every deep
        reggaeton record plays a dembow cell, off its kick, under the dembow bass, and the unread flag is gone. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const sect=(f)=>{ try{ f(); }catch(e){ must('the section ran', false, String(e&&e.message||e).slice(0,100)); } };
  const has=typeof STYLE_IDIOM!=='undefined'&&typeof STYLE_HARM_DATA!=='undefined';
  const spec=(j,st,o)=>Object.assign({seed:((j+11)*2654435761+97)>>>0,style:st,camelot:1+(j%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:2+(j%7),producerIdx:j%5,personaIdx:j%3},o||{});
  const kinds=(st,n)=>{ const K={static:0,swing:0,breakShift:0,loop4:0,prog:0}; const T=[]; for(let j=0;j<n;j++){ const t=composeTrack(spec(j,st)); K[t.harm.plan]++; T.push(t); } return {K,T}; };
  const changes=t=>{ let c=0; for(let b=1;b<t.totalBars;b++) if(harmChangedAt(t,b)) c++; return c; };

  console.log('1  the plan follows the style\\u2019s own odds');
  sect(()=>{ must('1  the registry declares them', has, has?Object.keys(STYLE_HARM_DATA).length+' styles declare a harm facet':'no STYLE_HARM_DATA, no STYLE_IDIOM (v1.489)');
    const want={"filter house":{static:.7,breakShift:.2,loop4:.1},"hypnotic techno":{static:.85,breakShift:.15},"uplifting trance":{static:.05,swing:.25,breakShift:.15,loop4:.55},
      "festival EDM":{static:.2,swing:.2,loop4:.6},"trance":{static:.2,swing:.35,breakShift:.2,loop4:.25},"progressive house":{static:.2,swing:.35,breakShift:.2,loop4:.25},"soul house":{static:.35,swing:.45,breakShift:.2}};
    for(const st of Object.keys(want)){ const {K}=kinds(st,160), w=want[st]; let worst=0, at='';
      for(const k of Object.keys(K)){ const d=Math.abs(K[k]/160-(w[k]||0)); if(d>worst){ worst=d; at=k; } }
      must('1  '+st, worst<=.12, Object.keys(K).filter(k=>K[k]).map(k=>k+' '+Math.round(100*K[k]/160)+'%').join(', ')+'  (furthest from its odds: '+at+' by '+worst.toFixed(2)+')'); } });

  console.log('');
  console.log('2  the contracts that avoid changing chords');
  sect(()=>{ const fh=kinds('filter house',120), ht=kinds('hypnotic techno',120);
    const moves=K=>(K.swing+K.loop4+K.prog)/120;
    const per64=T=>{ let c=0,b=0; T.forEach(t=>{ c+=changes(t); b+=t.totalBars; }); return 64*c/b; };
    must('2  filter house: the groove keeps one chord on most records', moves(fh.K)<=.2, Math.round(100*moves(fh.K))+'% swing or loop (v1.489: 40%; its contract: avoid constantly changing chord progression)');
    must('2  ... and changes chord a few times a record', per64(fh.T)<=6, per64(fh.T).toFixed(1)+' changes in 64 bars (v1.489: 19.5)');
    must('2  hypnotic techno: its groove never swings', moves(ht.K)===0, Math.round(100*moves(ht.K))+'% (v1.489: 22%; avoid frequent chord changes)'); });

  console.log('');
  console.log('3  jazz electronic: a progression on the phrase');
  sect(()=>{ const {K,T}=kinds('jazz electronic',60); const per={}; T.forEach(t=>{ per[t.harm.per]=(per[t.harm.per]||0)+1; });
    const turns=T.filter(t=>t.harm.plan==='prog'&&[4,8].includes(t.harm.per*t.harm.degs.length)).length;
    must('3  every record a progression', K.prog===60, K.prog+' of 60');
    must('3  one or two bars a chord', Object.keys(per).every(p=>p==1||p==2), JSON.stringify(per)+' (v1.489: every record 4)');
    must('3  ... turning over in 4 or 8 bars', turns===60, turns+' of 60'); });

  console.log('');
  console.log('4  the style\\u2019s chord, and the laws that held the harmony');
  sect(()=>{ const {T}=kinds('soul house',120); const sw=T.filter(t=>t.harm.plan==='swing');
    const iv=sw.filter(t=>t.harm.alt&&t.harm.alt.o===5).length, hasIv=sw.filter(t=>{ const S=t.scale||[]; return S.includes(5)&&(S.includes(8)||S.includes(9)); }).length;
    must('4  soul house swings to its iv', sw.length>20&&iv>=Math.min(hasIv,sw.length)*.95, iv+' of '+sw.length+' swings (v1.489: the borrowed chord drawn from five)');
    const dt=kinds('dub techno',40).K; must('4  dub techno: one chord, every record', dt.static===40, dt.static+' of 40');
    const dm=kinds('deep minimal',80).T; const maj=dm.filter(t=>(t.harm.degs||[]).concat(t.harm.alt?[t.harm.alt]:[]).some(d=>d.mj)||t.harm.lift).length;
    must('4  deep minimal: no major chord, no lift', maj===0, maj+' of 80 records');
    let st=0; for(let j=0;j<20;j++){ const t=composeTrack(spec(j,'uplifting trance',{interlude:true})); if(t.harm.plan==='static') st++; }
    must('4  an interlude keeps one chord', st===20, st+' of 20'); });

  console.log('');
  console.log('5  the same draws');
  sect(()=>{ if(!has){ must('5  the switch exists', false, 'no STYLE_IDIOM'); return; }
    const strip=(t,k)=>{ const o=Object.assign({},t); delete o.id; (k||[]).forEach(x=>delete o[x]); return JSON.stringify(o); };
    let same=0, n=0, onlyHarm=0, m=0, moved=0;
    for(const st of STYLE_NAMES){ const declares=!!STYLES[st].harm;
      for(let j=0;j<(declares?14:3);j++){ STYLE_IDIOM.harm=false; const a=composeTrack(spec(j,st)); STYLE_IDIOM.harm=true; const b=composeTrack(spec(j,st));
        if(declares){ m++; if(strip(a,['harm'])===strip(b,['harm'])) onlyHarm++; if(JSON.stringify(a.harm)!==JSON.stringify(b.harm)) moved++; }
        else { n++; if(strip(a)===strip(b)) same++; } } }
    STYLE_IDIOM.harm=true;
    must('5  a style with no harm facet: on and off the same record', same===n, same+' of '+n+' records, '+(STYLE_NAMES.length-Object.keys(STYLE_HARM_DATA).length)+' styles');
    must('5  a style with one: only its plan moves', onlyHarm===m, onlyHarm+' of '+m+' records identical outside the plan');
    must('5  ... and the plan does move', moved>m*.3, moved+' of '+m+' records play another plan than v1.489\\u2019s'); });

  console.log('');
  console.log('6  H29: the contracts\\u2019 flags');
  sect(()=>{ const strict=Object.keys(STYLE_APPETITE_DATA.BRK_W).filter(s=>STYLES[s]&&MUSIC_KNOWLEDGE.styles[s].contract&&MUSIC_KNOWLEDGE.styles[s].contract.strictFourFloor);
    const cut=()=>{ let b=0,n=0; for(const st of strict) for(let j=0;j<16;j++){ n++; if(composeTrack(spec(j,st)).broken) b++; } return [b,n]; };
    const a=cut(); const orig=resolveMusicRules; resolveMusicRules=function(o){ const R=orig(o); R.strictFourFloor=false; return R; };
    let b9; try{ b9=cut(); } finally { resolveMusicRules=orig; }
    must('6  strictFourFloor: no strict record takes the broken cut', a[0]===0&&strict.length>=10, a[0]+' of '+a[1]+' records of '+strict.length+' strict styles that list a BRK_W appetite');
    must('6  ... and the recipe\\u2019s flag is what refuses it', b9[0]>0, 'with the flag ignored: '+b9[0]+' of '+b9[1]);
    must('6  ... and nothing else answers for it', typeof styleContractStrictFour==='undefined', typeof styleContractStrictFour==='undefined'?'one reader, the recipe':'styleContractStrictFour is still defined and still never called');
    let dem=0, off=0, rule=0; const N=60;
    for(let j=0;j<N;j++){ const t=composeTrack(spec(j,'deep reggaeton')), sp=t.snare&&t.snare.pat, on=sp?[...Array(16).keys()].filter(i=>sp[i]):[];
      if([3,6,11,14].filter(x=>on.includes(x)).length>=3) dem++; if(!on.some(x=>t.kick.includes(x))) off++; if(t.bassRule==='dembow') rule++; }
    must('6  every deep reggaeton record plays a dembow cell', dem===N, dem+' of '+N);
    must('6  ... off its kick, under the dembow bass', off===N&&rule===N, off+' and '+rule+' of '+N);
    const C=MUSIC_KNOWLEDGE.styles['deep reggaeton'].contract;
    must('6  ... and the flag nothing read is gone', !('dembow' in STYLES['deep reggaeton'])&&!('dembow' in (C.hard||{})), ('dembow' in STYLES['deep reggaeton'])?'dembow:true is still declared and still unread':'the profile and the contract carry what is read'); });

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
