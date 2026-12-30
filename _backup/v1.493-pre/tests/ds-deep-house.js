require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- DEEP HOUSE, THE 54TH STYLE (review-v1.488.md, Y9; the user's choice over reshaping soul house).
   There was no deep house: soul house was the nearest, with no organ bass, one chord on most of its records, dusty
   sampled keys and the shared groove bass. The canonical warm deep house -- Larry Heard, Kerri Chandler, the
   Moodymann side of Detroit -- is a style of its own now: four on the floor with a modest swing, minor seventh and
   ninth chords on organ and rhodes over a pad, an organ (m1) or sub bass, an i7-iv7 vamp at two bars a chord, the
   rolling form, breakdowns that may lose the kick. Each check asks:
     1  it is the 54th style, appended last (a track code names its style by index), the codes' count agrees, and
        the request list offers it;
     2  it has an entry wherever the house wing has one: its contract, its appetites, its pad, horizon, motion and
        harmony facets, its bass character and cell, its archetypes, its composition row, its ambience, the night's
        phases, the regression corpus;
     3  its neighbours on the graph, both ways;
     4  its records: they compose and validate, four on the floor at 118-124 BPM, an organ or sub bass, warm keys,
        the contract met, and judged valid;
     5  the vamp: i7-iv7, both minor, two bars a chord, on most records;
     6  the house wing's laws reach it on their own: open hats off the clap, breakdowns that may drop the kick, the
        house tempo window and the four-on-the-floor walk. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(60)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const sect=(f)=>{ try{ f(); }catch(e){ must('the section ran', false, String(e&&e.message||e).slice(0,100)); } };
  const DH='deep house', has=ownKey(STYLES,DH);

  console.log('1  the 54th style');
  sect(()=>{ must('1  a style of its own', has, has?'deep house':'no deep house (v1.489: soul house was the nearest)');
    must('1  appended last, so no code moves', STYLE_NAMES[STYLE_NAMES.length-1]===DH&&STYLE_NAMES.length===54, STYLE_NAMES.length+' styles, the last '+STYLE_NAMES[STYLE_NAMES.length-1]);
    must('1  the codes\\u2019 count agrees', STYLE_COUNT_AT_V1283===STYLE_NAMES.length, STYLE_COUNT_AT_V1283+' recorded');
    must('1  the request list offers it', HTML.indexOf('<option>deep house</option>')>=0); });
  if(!has){ console.log(''); console.log('  '+bad+' CHECK(S) FAILED'); process.exit(1); }

  console.log('');
  console.log('2  an entry wherever the house wing has one');
  sect(()=>{ const K=MUSIC_KNOWLEDGE.styles[DH], H=MUSIC_KNOWLEDGE.styles['soul house'];
    const miss=[];
    for(const k of Object.keys(H.appetite)) if(H.appetite[k]!=null&&K.appetite[k]==null) miss.push('appetite '+k);
    for(const f of ['pad','horizon','harm','kick','pump']) if(H.profile[f]!=null&&K.profile[f]==null) miss.push(f);
    if(!K.contract) miss.push('contract'); if(!K.motion) miss.push('motion'); if(!K.archetypes) miss.push('archetypes');
    if(!MUSIC_STYLE_ROWS.some(r=>r[0]===DH)) miss.push('composition row');
    if(!BASS_CHAR[DH]) miss.push('BASS_CHAR'); if(!BASS_CELL[DH]) miss.push('BASS_CELL'); if(!ambPrefFor(DH)) miss.push('ambience');
    if(!MUSIC_RECIPE_REGRESSION_CORPUS.some(x=>x.spec.style===DH)) miss.push('regression corpus');
    const phases=Object.keys(PHASE_POOLS).filter(p=>PHASE_POOLS[p].includes(DH));
    if(phases.length<2) miss.push('the night\\u2019s phases');
    must('2  every table the house wing is in', miss.length===0, miss.length?'missing: '+miss.join(', '):'contract, '+Object.keys(K.appetite).filter(k=>K.appetite[k]!=null).length+' appetites, pad, horizon, harm, motion, archetypes, bass, ambience, phases '+phases.join('/'));
    must('2  its contract holds it to four on the floor', !!K.contract.strictFourFloor&&K.contract.hard.fourFloor===true, K.contract.label);
    must('2  its kick family is one the registry has', !!MUSIC_KNOWLEDGE.kicks[K.profile.kick.family], K.profile.kick.family); });

  console.log('');
  console.log('3  its neighbours, both ways');
  sect(()=>{ const out=STYLES[DH].adj, back=STYLE_NAMES.filter(n=>n!==DH&&STYLES[n].adj.includes(DH));
    must('3  the house and deep wings', ['soul house','lo-fi house','micro house','filter house','afro house','deep minimal'].every(n=>out.includes(n)), out.join(', '));
    must('3  ... and each of them lists it back', out.every(n=>back.includes(n)), back.join(', ')); });

  console.log('');
  console.log('4  its records');
  const N=40, T=[]; let thrown=0;
  for(let j=0;j<N;j++){ try{ T.push(composeTrack({seed:((j+29)*2654435761+3)>>>0,style:DH,camelot:1+(j%12),bpm:118+(j%7),energy:2+(j%7),producerIdx:j%5,personaIdx:j%3})); }catch(e){ thrown++; } }
  sect(()=>{ must('4  they compose', thrown===0&&T.length===N, T.length+' of '+N);
    const four=T.filter(t=>t.fourFloor&&t.kick.join()==='0,4,8,12').length, bpm=T.filter(t=>t.bpm>=118&&t.bpm<=124).length;
    must('4  four on the floor, 118-124 BPM', four===N&&bpm===N, four+' and '+bpm+' of '+N);
    const B={}; T.forEach(t=>{ B[t.voice.bass.model]=(B[t.voice.bass.model]||0)+1; });
    must('4  an organ or a sub bass, the organ most', Object.keys(B).every(m=>['m1','sub','glide'].includes(m))&&(B.m1||0)>=N*.3, JSON.stringify(B));
    const E={}; T.forEach(t=>{ E[t.voice.chd.engine]=(E[t.voice.chd.engine]||0)+1; });
    must('4  warm keys: organ, rhodes, piano', Object.keys(E).every(e=>['organ','rhodes','piano'].includes(e))&&(E.organ||0)>0&&(E.rhodes||0)>0, JSON.stringify(E));
    const sc=T.filter(t=>{ const c=styleContractScore(t); return c&&c.score===1; }).length;
    must('4  the contract met', sc===N, sc+' of '+N);
    let v=0, j9=0; const why=[];
    T.forEach((t,i)=>{ const jj=judgeTrack(t,{spec:{camelot:t.camelot,bpm:t.bpm,energy:2+(i%7),style:DH},prev:null,phase:'building'}); j9++; if(jj.valid.score===1) v++; else if(why.length<3) why.push(jj.valid.why.join(' | ')); });
    must('4  judged valid', v===N, v+' of '+j9+(why.length?' -- '+why.join('; '):'')); });

  console.log('');
  console.log('5  the vamp');
  sect(()=>{ const sw=T.filter(t=>t.harm.plan==='swing');
    const vamp=sw.filter(t=>t.harm.per===2&&t.harm.degs.length===2&&t.harm.degs[0].o===0&&t.harm.degs[1].o===5&&!t.harm.degs[0].mj===!t.isMaj&&(t.isMaj||!t.harm.degs[1].mj)).length;
    must('5  most records vamp', sw.length>=N*.5, sw.length+' of '+N+' swing (its odds: .7; static .2, a breakdown shift .1)');
    must('5  ... i7 to iv7, two bars each', vamp===sw.length, vamp+' of '+sw.length+' (in a minor record both chords minor)'); });

  console.log('');
  console.log('6  the house wing\\u2019s laws, on their own');
  sect(()=>{ const ohOn=T.reduce((a,t)=>a+(t.ohSteps||[]).filter(s=>s===4||s===12).length,0), ohN=T.reduce((a,t)=>a+(t.ohSteps||[]).length,0);
    must('6  open hats off the clap', ohN>0&&ohOn===0, ohOn+' of '+ohN+' open-hat steps on 4 or 12');
    let bd=0, bdOut=0; T.forEach(t=>t.sections.forEach(sc=>{ if(sc.n==='breakdown'){ bd++; if(sc.m&&!sc.m.k) bdOut++; } }));
    must('6  a breakdown may drop the kick', bd>0&&bdOut>0&&bdOut<bd, bdOut+' of '+bd+' breakdowns without it');
    const winOk=STYLES[DH].tempo[0]<=128&&STYLES[DH].tempo[1]>=118;
    must('6  inside the house tempo window, on the four-on-the-floor walk', winOk&&fourFloorStyle(DH), 'tempo '+STYLES[DH].tempo.join('-')+', four on the floor '+fourFloorStyle(DH)); });

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
