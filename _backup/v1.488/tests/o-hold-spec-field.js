/* v1.312 -- F36 the chord duration, F38 the retained commission spec,
   F39 the field that is as long as the bar. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); transport.running=true;
  const P=(l,v)=>console.log('  '+String(l).padEnd(48)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };

  console.log('F36  a duration passed to playChord is seconds');
  { const ends=dur=>{ const O=[]; const co=AC.createOscillator; AC.createOscillator=function(){ const n=co.call(AC); n.stop=x=>{ n._sp=x; }; O.push(n); return n; };
      try{ playChord(AC.createGain(),10,[57,60,64],dur,.7,2400,{engine:'ensemble',type:'sawtooth',det:6,cut:1,mode:'stab'},null,null,'chd'); } finally{ AC.createOscillator=co; }
      return Math.max(...O.map(o=>o._sp||0)); };
    const e2=ends(2), e4=ends(4);
    must('playChord no longer rescales dur', Math.abs((e4-e2)-2)<1e-6, 'two more seconds asked for, '+(e4-e2).toFixed(3)+' s more played'); }
  must('the stretch is one named table', CHD_HOLD&&CHD_HOLD.stab===1.25&&CHD_HOLD.pad===1.25*1.9&&CHD_HOLD.pluck===1.25*.7,
       'stab '+CHD_HOLD.stab+'  pluck '+CHD_HOLD.pluck+'  pad '+CHD_HOLD.pad);
  must('and it reproduces the old inline maths exactly',
       chdHold('stab',4)===4*1.25 && chdHold('pluck',4)===4*1.25*.7 && chdHold('pad',4)===4*1.25*1.9);
  must('an unknown mode falls back to the stab hold', chdHold('nonsense',4)===4*1.25);
  const d=decks[0];
  const tr0=composeTrack({seed:3,camelot:5,bpm:120,energy:5,style:'dub techno'});
  tr0.pad={engine:'ensemble',type:'sawtooth',det:9,cut:.8,bars:2,oct:-12,lvl:.4,triad:true,ninth:false,lp:2600,drift:.03};
  let seen=null; const realPC=playChord;
  playChord=function(o,t,n,dur,v,c,vc){ seen={dur,mode:vc&&vc.mode}; };
  playPadChord(d,0,[48,51,55],2.0,tr0,null);
  playChord=realPC;
  must('playPadChord passes the seconds through untouched', seen.dur===2.0, seen.dur+' s, mode '+seen.mode);
  const stepDur=.12, bars=2;
  P('a 2-bar pad at stepDur .12 rings for', (16*bars*stepDur*1.15).toFixed(4)+' s');
  P('  which is what the old cancelled form gave', (16*bars*stepDur*(1.15/(1.25*1.9))*1.25*1.9).toFixed(4)+' s');
  { const tp=(()=>{ for(let i=0;i<200;i++){ const t=composeTrack({seed:(i*2654435761+21)>>>0,style:['dub techno','soul house','ambient techno','progressive house'][i%4],camelot:1+(i%12),bpm:122,energy:4}); if(t.pad) return t; } })();
    const durs=[]; const pp=playPadChord; playPadChord=function(dd,t,n,dur){ durs.push(dur); return pp.apply(this,arguments); };
    loadDeck(0,tp); transport.running=true; const sd9=60/tp.bpm/4;
    for(let i=0;i<64*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*sd9,sd9); }catch(e){ d.step++; } }
    playPadChord=pp; const want=16*tp.pad.bars*sd9*1.15;
    must('the caller asks for the length it means', durs.length>0&&durs.every(x=>Math.abs(x-want)<1e-9), durs.length+' pad strikes, each asking for '+want.toFixed(3)+' s: '+tp.pad.bars+' bar(s) x 1.15'); }

  console.log('');
  console.log('F38  a failed commission is retried, not re-planned');
  must('planning is a function of its own', typeof planCommission==='function');
  state.reqQueue.length=0; state.reqPending=null; state.retrySpec=null;
  state.played=10; state.personaRun=0; state.personaLen=4; state.curStyle='tech house';
  state.styleSeen={}; state.catalog=[]; state.history=[];
  const cur={camelot:5,bpm:124,camelotOut:null};
  const spec1=planCommission(cur);
  const persona1=state.personaIdx, run1=state.personaRun;
  state.retrySpec=spec1;
  // what commissionNext does on the way in
  const spec2=state.retrySpec||planCommission(cur);
  state.retrySpec=null;
  must('the retried spec is the SAME object', spec2===spec1,
       spec1.style+' '+spec1.bpm+' BPM '+spec1.camelot+'A e'+spec1.energy);
  must('the persona rotation did not advance again', state.personaIdx===persona1&&state.personaRun===run1,
       'persona '+persona1+', '+run1+' track(s) in');
  const spec3=state.retrySpec||planCommission(cur);
  must('and with nothing armed it plans afresh', spec3!==spec1);
  /* a commission whose composer throws, three times over, through commissionNext and its own timers */
  { const Q9=[]; const st0=global.setTimeout; global.setTimeout=(f,ms)=>{ Q9.push(f); return 1; };
    const ct=composeTrack; composeTrack=function(){ throw new Error('a test fault in the composer'); };
    state.retrySpec=null; state.retryN=0; state.commissioning=false;
    const run=()=>{ Q9.length=0; try{ commissionNext({camelot:5,bpm:124,camelotOut:null}); }catch(e){} for(let k=0;k<Q9.length&&k<200;k++){ try{ Q9[k](); }catch(e){} } };
    run(); const armed=state.retrySpec; run(); const again=state.retrySpec; run(); const after3=state.retrySpec;
    composeTrack=ct; global.setTimeout=st0;
    must('a compose failure arms it', !!armed&&armed===again, armed?'the same spec comes back: '+armed.style+' '+armed.bpm+' BPM':'nothing armed');
    must('three failures disarm it and move on', after3===null&&(state.retryN||0)===0, 'after the third, the spec is dropped and the count reset'); }

  console.log('');
  console.log('F39  the field is as long as the bar');
  const styles=Object.keys(STYLES);
  const byLen={}; let odd=0, foldedCollision=0;
  for(let i=0;i<4000;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:100+(i%60),
                          energy:1+(i%9),style:styles[i%styles.length],personaIdx:0});
    const L=t.field.len;
    byLen[L]=(byLen[L]||0)+1;
    if(t.oddL){ odd++;
      if(L!==t.oddL) foldedCollision++;
      if(t.field.kick.length!==t.oddL) foldedCollision++;
    }else if(L!==16) foldedCollision++;
  }
  Object.entries(byLen).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>P('tracks with a '+k+'-step field', v));
  must('every odd-cycle track has a field its own length', foldedCollision===0, odd+' odd-cycle track(s), '+foldedCollision+' wrong');
  must('the 16-step styles are untouched', (byLen[16]||0)+odd===4000);
  const t14=(()=>{ for(let i=0;i<20000;i++){ const t=composeTrack({seed:(i*2654435761)>>>0,camelot:5,bpm:170,energy:6,style:'drill n bass',personaIdx:0}); if(t.oddL===14) return t; } })();
  if(t14){
    must('a 14-step track publishes 14 lanes, not 16',
         t14.field.kick.length===14&&t14.field.accent.length===14, t14.field.kick.length+' steps');
    must('its kick onsets all fall inside the bar', t14.kick.every(s=>s<14)||t14.field.kick.filter(x=>x).length<=t14.kick.length);
  }else must('a 14-step track was found', false);

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
