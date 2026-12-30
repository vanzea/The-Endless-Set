require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.471 -- THE SCAN OF v1.470, THE DJ LAYER (package E). What was heard, and what is meant:
     - a REQUEST for drum & bass was composed at 128 BPM under the house window (v1.470), hard techno and psytrance at
       128, downtempo at 118, and a TONIGHT theme steered to any of its styles with the same squeeze -- where the window's
       own rule says "clamping BPM alone would commission dnb at 95 (broken music, not slow music) ... explicit requests
       still win", and the hint "a REQUEST beats all of them and plays next";
     - a replayed TC8 code picked other vocal-chop slices than the live record ("replaying a TC8 code on the same build
       recomposes the record exactly");
     - the key walk read the Camelot LABEL, not the scale played: "neighbouring" keys that clash;
     - the floor never went flat, so it never asked for something harder;
     - a night whose clock started at 0 stayed in doors;
     - CLOSE pressed during a blend planned the closer from the record leaving;
     - a long ride down started late and ate the blend;
     - a guest's block was composed and credited as UNIT MIRA;
     - the acapella throw ignored the contracts that keep the vocal out of the foreground.
   The sections:
     1  requests outside the window play in their own band, inside it in window and band; the walk comes back to the
        window after one; the theme picker steers only inside the window and says how many wait outside; a stale steer
        is dropped; a code is never re-clamped;
     2  live against replayed, whole records, over 240 commissions planned by the DJ (guests included);
     3  the key walk and the judge on the key a record PLAYS: the report's soul house into gqom, and a 300-record walk;
     4  a guest's sketches are the guest's, and so are their replays;
     5  the acapella throw keeps out of hypnotic techno and rominimal, and still plays elsewhere;
     6  a night started at clock 0 leaves doors;
     7  CLOSE during a blend follows the incoming record;
     8  a ride down of 20 BPM fits before the blend: a scheduler trace, three hands;
     9  the floor's flat and hot sit inside the range a simulated night actually reaches, and flat asks.
   Every section fails on v1.470. */
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){ LOG.push(String(m).replace(/<[^>]*>/g,'')); }; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); CT=()=>AC.currentTime;
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  /* the key a record plays, computed here so the suite can ask v1.470 too: the Camelot number whose diatonic set its
     scale fits best, the label on a tie; out of a gear change a semitone up (+7 on the wheel) */
  const PLAYED=t=>{ const pcs=new Set(t.scale.map(x=>(((t.rootMidi+x)%12)+12)%12)); let best=t.camelot, most=-1;
    for(const k of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6]){ const n=(((t.camelot-1+k)%12)+12)%12+1, r0=NOTE_IDX[CAMELOT[n-1]]; let c=0;
      for(const x of [0,2,3,5,7,8,10]) if(pcs.has((r0+x)%12)) c++; if(c>most){ most=c; best=n; } } return best; };
  const POUT=t=>(((PLAYED(t)-1+(t.camelotOut?t.camelotOut-t.camelot:0))%12)+12)%12+1;
  const CD=(a,b)=>Math.min((a-b+12)%12,(b-a+12)%12);
  const reset=()=>{ state.reqQueue=[]; state.reqPending=null; state.steerTo=null; state.journey=null; state.closing=false; state.queued=null; state.slamPending=null;
    state.inTransition=false; state.afterBridge=null; state.commissioning=false; state.retrySpec=null; state.guest=null; state.themeSet=null; state.themeName=null; };
  const drain=()=>{ while(Q.length) Q.shift()[1](); };

  console.log('1  a request plays in its own band; the walk and the theme stay in the window');
  { reset(); state.tempoWin=TEMPO_WIN_DEFAULT.slice(); seedRender(4711); state.played=10;
    const cur=composeTrack({seed:2024,camelot:8,bpm:124,energy:5,style:'tech house'});
    const out=STYLE_NAMES.filter(n=>!tempoOk(n)), wrong=[];
    for(const st of out){ state.curStyle='tech house'; state.reqQueue=[st]; const sp=planCommission(cur); const b=STYLES[st].tempo;
      if(!(sp.bpm>=b[0]&&sp.bpm<=b[1])) wrong.push(st+' at '+sp.bpm); state.reqQueue=[]; state.reqPending=null; }
    must('1  a request outside the window plays in its own band', wrong.length===0, (out.length-wrong.length)+' of '+out.length+(wrong.length?' -- '+wrong.slice(0,3).join(', ')+' (v1.470: every one at 118 or 128)':', drum & bass at 170-175'));
    const edge=STYLE_NAMES.filter(n=>tempoOk(n)&&(STYLES[n].tempo[0]<118||STYLES[n].tempo[1]>128)), wrongE=[];
    for(const st of edge){ state.curStyle='tech house'; state.reqQueue=[st]; const sp=planCommission(cur), b=STYLES[st].tempo;
      if(!(sp.bpm>=Math.max(118,b[0])&&sp.bpm<=Math.min(128,b[1]))) wrongE.push(st+' at '+sp.bpm); state.reqQueue=[]; state.reqPending=null; }
    must('1  ... one the window touches, inside window and band', edge.length>0&&wrongE.length===0, (edge.length-wrongE.length)+' of '+edge.length+(wrongE.length?' -- '+wrongE.join(', '):''));
    state.curStyle='tech house'; state.reqQueue=['drum & bass']; const sD=planCommission(cur); state.reqQueue=[]; state.reqPending=null;
    const dnb=composeTrack(Object.assign({},sD,{seed:99})); let back=0, n=0, gaps=[];
    for(let i=0;i<24;i++){ state.curStyle='drum & bass'; AC.currentTime+=600; const sp=planCommission(dnb); n++; if(tempoOk(sp.style)&&sp.bpm>=118&&sp.bpm<=128) back++; gaps.push(sp.bpm-dnb.bpm); }
    must('1  the walk comes back into the window after it, by a slam', back===n&&gaps.every(g=>g<-24), back+' of '+n+' back in 118-128, from '+dnb.bpm+' BPM: every hop more than 24 BPM down, the slam door');
    let off=0, steered=0; const L0=LOG.length;
    for(let i=0;i<60;i++){ state.curStyle='soul house'; state.themeSet=null; state.steerTo=null; state.reqQueue=[]; EL('#themeSel').onchange({target:{value:'rave'}}); if(state.steerTo){ steered++; if(!tempoOk(state.steerTo)) off++; } }
    const told=LOG.slice(L0).some(l=>/9 of them wait outside the tempo window/.test(l));
    must('1  the theme steers only to styles the window admits', steered>0&&off===0, off+' of '+steered+' steers outside the window (rave keeps 4 of 13 in it)');
    must('1  ... and says how many of its styles wait outside', told, told?'"9 of them wait outside the tempo window (118-128 BPM): open it"':'not said');
    reset(); state.curStyle='tech house'; state.steerTo='drum & bass'; const s9=nextStyle();
    must('1  a steer the window no longer admits is dropped', s9!=='drum & bass'&&tempoOk(s9), 'the walk took '+s9);
    const rep=composeTrack(parseTrackCode(trackCode(dnb)));
    must('1  a code carries its own record: never re-clamped', rep.bpm===dnb.bpm&&rep.genre==='drum & bass', 'replayed at '+rep.bpm+' BPM'); }

  console.log('');
  console.log('2  live and replayed: the whole record, over 240 commissions');
  { reset(); state.tempoWin=null; seedRender(20261014); state.played=6; state.personaRun=0; state.personaLen=3;
    const DROP=new Set(['id','_rs','_pv','_musicDerived','status','scores']);
    const flat=(o,p,out)=>{ if(o===null||typeof o!=='object'){ out[p]=o; return out; } if(Array.isArray(o)){ o.forEach((x,i)=>flat(x,p+'['+i+']',out)); if(!o.length) out[p]='[]'; return out; }
      for(const k of Object.keys(o)){ if(DROP.has(k)||typeof o[k]==='function') continue; flat(o[k],p?p+'.'+k:k,out); } return out; };
    let cur=composeTrack({seed:2025,camelot:5,bpm:124,energy:5,style:'deep minimal'}); state.curStyle='deep minimal';
    let n=0, differ=0, guests=0; const fields={};
    for(let i=0;i<240;i++){ AC.currentTime+=400; const sp=planCommission(cur); const dl=dealSources(sp); if(dl) Object.assign(sp,dl);
      const live=(typeof composeOnKey==='function')?composeOnKey(sp,s=>composeSketched(s,4)):composeSketched(sp,4);
      const back=composeTrack(parseTrackCode(trackCode(live))); n++; if(state.guest) guests++;
      const A=flat(JSON.parse(JSON.stringify(live)),'',{}), B=flat(JSON.parse(JSON.stringify(back)),'',{}); let d=0;
      for(const k of new Set(Object.keys(A).concat(Object.keys(B)))) if(JSON.stringify(A[k])!==JSON.stringify(B[k])){ d++; const kk=k.replace(/\\[\\d+\\]/g,'[]'); fields[kk]=(fields[kk]||0)+1; }
      if(d) differ++; cur=live; state.curStyle=live.genre; }
    const top=Object.entries(fields).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]+' x'+x[1]).join(', ');
    must('2  every replayed code recomposes its record exactly', differ===0, differ+' of '+n+' records differ'+(differ?' -- '+top:' ('+guests+' under a guest; the sketch scores are the curation, not the record)'));
    state.guest=null; }

  console.log('');
  console.log('3  the key walk and the judge read the key a record plays');
  { reset(); state.tempoWin=TEMPO_WIN_DEFAULT.slice(); seedRender(7); state.played=2;
    const soul=composeTrack({seed:31,style:'soul house',camelot:6,bpm:122,energy:5,personaIdx:0,producerIdx:0});
    const gq0=composeTrack({seed:32,style:'gqom',camelot:5,bpm:122,energy:5,personaIdx:0,producerIdx:0});
    P('3  the report\\'s pair: G dorian soul house, C phrygian gqom', soul.camelot+'A plays '+PLAYED(soul)+'A, '+gq0.camelot+'A plays '+PLAYED(gq0)+'A: a step by label, '+CD(PLAYED(soul),PLAYED(gq0))+' as played');
    const f9=fitScore(gq0,soul,'peak'); const flagged=f9.why.some(w=>/^3 steps around the wheel/.test(w));
    must('3  the judge hears the three steps, not the label\\'s one', flagged, (f9.why.find(w=>/steps around/.test(w))||'no key fault found'));
    let far=0, m=0;
    for(let i=0;i<30;i++){ state.curStyle='soul house'; state.reqQueue=['gqom']; const sp=planCommission(soul); state.reqQueue=[]; state.reqPending=null;
      const g=(typeof composeOnKey==='function')?composeOnKey(sp,composeTrack):composeTrack(sp); m++; if(CD(PLAYED(g),POUT(soul))>1) far++; }
    must('3  gqom asked for after it lands a step from it, as played', far===0, far+' of '+m+' two or more steps away as played (v1.470: 10, two or three steps)');
    seedRender(20261014); let cur=composeTrack({seed:2024,camelot:8,bpm:124,energy:5,style:'deep minimal'}); state.curStyle='deep minimal'; state.played=5;
    let hand=0, off=0, lifts=0, dist={};
    for(let i=0;i<300;i++){ AC.currentTime+=420; const L0=LOG.length; const sp=planCommission(cur);
      const lift=LOG.slice(L0).some(l=>/energy lift/.test(l)); const tr=(typeof composeOnKey==='function')?composeOnKey(sp,composeTrack):composeTrack(sp);
      const d=CD(PLAYED(tr),POUT(cur)); dist[d]=(dist[d]||0)+1; hand++; if(lift) lifts++; else if(d>1) off++; cur=tr; state.curStyle=tr.genre; }
    must('3  a 300-record walk: every hop a step at most, as played', off===0, off+' of '+(hand-lifts)+' hops two or more steps apart (v1.470: 44, one in seven); '+lifts+' energy lifts, +2 by design -- '+Object.keys(dist).sort().map(k=>k+':'+dist[k]).join(' ')); }

  console.log('');
  console.log('4  a guest\\'s sketches are the guest\\'s');
  { reset(); state.tempoWin=null; seedRender(77); state.guest=makeGuest(); const G=state.guest.name; let n=0, his=0, rep=0;
    for(let i=0;i<40;i++){ const st=STYLE_NAMES[(i*11)%STYLE_NAMES.length], S=STYLES[st];
      const tr=composeSketched({seed:(i*2654435761+31)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:5},4); n++;
      if(tr.persona===G&&tr.rules.dj===G) his++;
      const back=composeTrack(parseTrackCode(trackCode(tr))); if(back.persona===tr.persona&&back.rules.dj===tr.rules.dj) rep++; }
    state.guest=null;
    must('4  composed and credited as the guest', his===n, his+' of '+n+' (v1.470: 15 -- the other sketches were UNIT MIRA\\'s)');
    must('4  ... and replayed as the guest', rep===n, rep+' of '+n+' codes recompose under the same DJ'); }

  console.log('');
  console.log('5  the acapella throw keeps the contracts');
  { reset(); const was={l:VOX.loaded,f:VOX.files,k:VOX.keys}, fsb=fetchSampleBuffer;
    VOX.loaded=true; VOX.files=[]; for(const k of ['Am','Em','Bm','F#m','Dbm','Abm','Ebm','Bbm','Fm','Cm','Gm','Dm']) for(let j=0;j<3;j++) VOX.files.push('acap_'+k+'_'+j+'.wav');
    VOX.keys={}; fetchSampleBuffer=()=>Promise.resolve(mkBuf(2,44100*8,44100));
    const throws={};
    try{ for(const st of ['hypnotic techno','rominimal','tech house']){ let t9=0;
      for(let i=0;i<40;i++){ const S=STYLES[st]; const tr=composeTrack({seed:(i*2654435761+13)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:4+(i%5)});
        let acc=0, bd=null; for(const sc of tr.sections){ if(sc.n==='breakdown'){ bd=acc; break; } acc+=sc.b; } if(bd==null) continue;
        loadDeck(0,tr); state.primary=0; const d=decks[0]; d.vox=null; const bar=bd+2; d.step=bar*16; d.barCache=barMutations(tr,bar); d.barCache.bar=bar;
        const L0=LOG.length; state.shotBusyUntil=0;
        try{ barAcapella(d,bar,AC.currentTime+.1,tr); }catch(e){}
        await new Promise(r=>setImmediate(r)); if(LOG.slice(L0).some(l=>/acapella throw/.test(l))) t9++; }
      throws[st]=t9; } }
    finally{ VOX.loaded=was.l; VOX.files=was.f; VOX.keys=was.k; fetchSampleBuffer=fsb; }
    must('5  none over hypnotic techno or rominimal breakdowns', throws['hypnotic techno']===0&&throws['rominimal']===0, throws['hypnotic techno']+' and '+throws['rominimal']+' in 40 records each (v1.470: 11 and 9)');
    must('5  ... and still over a style that wants one', throws['tech house']>4, throws['tech house']+' over tech house breakdowns'); }

  console.log('');
  console.log('6  a night that started at clock 0');
  { const s0=transport.startedAt, t0=AC.currentTime; transport.startedAt=0; AC.currentTime=60*60; const ph=nightPhase();
    transport.startedAt=null; const ph0=nightPhase(); transport.startedAt=s0; AC.currentTime=t0;
    must('6  an hour in, it has left doors', ph==='building', 'an hour in: '+ph+'; before any start: '+ph0); }

  console.log('');
  console.log('7  CLOSE during a blend follows the incoming record');
  { reset(); state.tempoWin=TEMPO_WIN_DEFAULT.slice(); state.nightOver=false; seedRender(31337);
    const outR=composeTrack({seed:41,style:'tech house',camelot:3,bpm:128,energy:6}), inR=composeTrack({seed:42,style:'deep minimal',camelot:10,bpm:119,energy:5});
    loadDeck(0,outR); loadDeck(1,inR); decks[0].playing=true; decks[1].playing=true; state.primary=0; state.inTransition=true; decks[0].step=100*16; decks[1].step=8*16;
    const q9=Q.length; try{ EL('#closeBtn').onclick({}); }catch(e){ console.log('  the button threw: '+e.message); }
    Q.splice(q9).forEach(x=>x[1]());   /* the closer is composed a moment after the click (v1.490, N11) */
    const c=state.queued; const ok=!!(c&&c.closer)&&c.bpm<=inR.bpm&&CD(PLAYED(c),POUT(inR))===0;
    must('7  the closer comes down from the record that stays', ok, c?(c.genre+' at '+c.bpm+' BPM, plays '+PLAYED(c)+'A -- the incoming plays '+POUT(inR)+'A at '+inR.bpm+', the outgoing '+POUT(outR)+'A at '+outR.bpm):'nothing queued');
    reset(); state.inTransition=false; decks[0].playing=false; decks[1].playing=false; drain(); }

  console.log('');
  console.log('8  a ride down of 20 BPM fits before the blend: the trace');
  { const rows=[]; let full=0, arrived=0;
    for(let pi=0;pi<PERSONAS.length;pi++){
      reset(); Q.length=0; decks[0]=mkDeck(0); decks[1]=mkDeck(1); seedRender(5150); state.tempoWin=null; state.personaIdx=pi; state.personaRun=-99; state.personaLen=999; state.fgRisk=false;
      const out=composeTrack({seed:777,style:'tech house',camelot:8,bpm:128,energy:6,personaIdx:pi});
      transport.running=true; transport.bpm=transport.targetBpm=out.bpm; transport.startedAt=0; transport.nextT=AC.currentTime; state.curStyle='tech house'; state.primary=0; state.played=8;
      loadDeck(0,out); decks[0].xGain=1;
      const pc=planCommission; planCommission=function(cur){ const s=pc(cur); s.style='tech house'; s.mix=null; s.interlude=false; s.bpm=cur.bpm-20; return s; };
      const ld=loadDeck; let bl=null; loadDeck=function(i,tr){ if(i!==0&&!bl){ const b=Math.floor(decks[0].step/16); bl={rem:endBars(out)-b,tgt:transport.targetBpm,cur:transport.bpm,inc:tr.bpm}; } return ld.apply(this,arguments); };
      let qRem=null, rRem=null;
      try{ for(let i=0;i<60000&&!bl;i++){ AC.currentTime+=.025;
          try{ tick(); for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } } }catch(e){}
          if(i%40===0) fireEnded();
          const rem=endBars(out)-Math.floor(decks[0].step/16); if(state.queued&&qRem==null) qRem=rem; if(state.preMatch&&rRem==null) rRem=rem; } }
      finally{ planCommission=pc; loadDeck=ld; }
      const cap=blendCapFor(out), want=Math.max(8,Math.floor(cap/8)*8), len=state.blendLen;
      if(bl&&len===want) full++; if(bl&&bl.tgt===bl.inc) arrived++;
      rows.push(PERSONAS[pi].name.padEnd(10)+' cap '+String(cap).padEnd(3)+' commissioned '+String(qRem).padEnd(3)+' ride from '+String(rRem).padEnd(3)+' blend at '+String(bl&&bl.rem).padEnd(3)+' ('+len+' of '+want+' bars)  pitch fader '+(bl?bl.tgt:'?')+' for '+(bl?bl.inc:'?')+', transport '+(bl?bl.cur.toFixed(1):'?'));
      transport.running=false; decks[0].playing=false; decks[1].playing=false; Q.length=0; }
    rows.forEach(r=>console.log('     '+r));
    must('8  every hand gets its whole blend after the ride', full===PERSONAS.length, full+' of '+PERSONAS.length+' (v1.470: 16 of 32, 8 of 16, 32 of 48 -- the ride ate the blend)');
    must('8  ... with the pitch fader on the incoming tempo', arrived===PERSONAS.length, arrived+' of '+PERSONAS.length);
    reset(); state.personaIdx=0; state.personaRun=0; state.personaLen=4; state.fgRisk=true; }

  console.log('');
  console.log('9  the floor: flat and hot where the crowd actually lives');
  { reset(); Q.length=0; decks[0]=mkDeck(0); decks[1]=mkDeck(1); seedRender(22); state.tempoWin=TEMPO_WIN_DEFAULT.slice(); state.crowd=55; state.crowdP=0;
    const FLAT=(typeof CROWD_FLAT!=='undefined')?CROWD_FLAT:44, HOT=(typeof CROWD_HOT!=='undefined')?CROWD_HOT:86;
    transport.running=true; transport.bpm=transport.targetBpm=124; transport.startedAt=AC.currentTime; transport.nextT=AC.currentTime; state.curStyle='deep minimal'; state.primary=0;
    loadDeck(0,composeTrack({seed:2024,camelot:8,bpm:124,energy:4,style:'deep minimal'})); decks[0].xGain=1;
    const t0=AC.currentTime, N=Math.round(100*60/.025), all=[];
    for(let i=0;i<N;i++){ AC.currentTime+=.025;
      try{ tick(); for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } } }catch(e){}
      if(i%40===0) fireEnded(); if(i%400===0&&AC.currentTime-t0>300&&state.crowd!=null) all.push(state.crowd); }
    transport.running=false; all.sort((a,b)=>a-b); const q=x=>all[Math.floor(x*(all.length-1))];
    P('9  a 100-minute night: the crowd from '+all[0].toFixed(1)+' to '+all[all.length-1].toFixed(1), 'bottom 1% '+q(.01).toFixed(1)+', 5% '+q(.05).toFixed(1)+', median '+q(.5).toFixed(1)+', top 5% '+q(.95).toFixed(1));
    must('9  flat sits inside the range the crowd reaches', all[0]<FLAT&&FLAT<q(.5), 'flat under '+FLAT+': '+(100*all.filter(x=>x<FLAT).length/all.length).toFixed(1)+'% of the night (v1.470: 44, under its lowest)');
    must('9  ... and so does hot', q(.5)<HOT&&HOT<all[all.length-1], 'hot over '+HOT+': '+(100*all.filter(x=>x>HOT).length/all.length).toFixed(1)+'% of the night');
    /* the ask itself, at the crowd's bottom twentieth: a quiet groove section, the floor's coin forced */
    const tr=composeTrack({seed:9,camelot:8,bpm:124,energy:4,style:'deep minimal'}); loadDeck(0,tr); state.primary=0; const d=decks[0], bar=40; d.step=bar*16; d.barCache=barMutations(tr,bar); d.barCache.bar=bar;
    state.floorWant=null; state.lastFloorAsk=-1e9; state.crowd=q(.05); state.crowdP=0; const R0=RND, sa=sectionAt; RND=()=>.01; sectionAt=()=>({n:'groove',b:16,e:3,m:{k:1,h:1}});
    const L0=LOG.length; try{ barFilters(d,bar,AC.currentTime+.1,tr); }catch(e){} finally{ RND=R0; sectionAt=sa; }
    const asked=LOG.slice(L0).some(l=>/the floor is flat/.test(l));
    must('9  at its bottom twentieth the floor asks for harder', asked&&!!state.floorWant, 'crowd '+q(.05).toFixed(1)+': '+(asked?('asked for '+state.floorWant.style):'silent'));
    state.floorWant=null; reset(); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
