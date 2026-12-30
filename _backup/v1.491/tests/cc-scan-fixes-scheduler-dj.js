require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.464 -- THE SCAN'S FINDINGS, FIXED: THE SCHEDULER, THE MUSIC LAYER AND THE DJ (parts D and E; A is
   tests/ca-scan-fixes.js, B and C tests/cb-scan-fixes-voices-mix.js). Each fix is asked of the engine as
   behaviour: records played through the real scheduler with the voices intercepted, the DJ's own functions called
   at the moment they act, the composer's plans read as the scheduler reads them. Every check fails on v1.463.
     D  no commission under a slam, the faders on the downbeat, JAM's tempo and length, the percussion orchestra's
        bus, the pad motif in an exposure, one note of a split chord, no voice struck twice on a step, the ghost
        hat's gates, the filter dip's lease, no pickup in a silence, the loop a bar at a time and only at its own
        tempo, the answering bar's line;
     E  the markers outside the budget, the deal's seed and decks, the bridge's own plan, the interruption's
        window, develop moves that play, a sketch's own low end, the tempo band, home is home, the kit's moves, a
        vocal motif's own events. */
/* this suite's own param mock: every automation call is kept, in order, on the param (ev) */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<4000) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const spec=(i,style,o)=>Object.assign({seed:S9(i,o&&o.salt),style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:3+(i%6),personaIdx:i%PERSONAS.length,producerIdx:i%PRODUCERS.length},o||{});
  const find=(styles,ok,salt,cap)=>{ for(let i=0;i<(cap||600);i++){ const tr=composeTrack(spec(i,styles[i%styles.length],{salt})); if(ok(tr)) return tr; } return null; };
  const near=(a,b,e)=>Math.abs(a-b)<=(e||1e-6);
  const reset=()=>{ state.queued=null; state.slamPending=null; state.inTransition=false; state.commissioning=false; state.closing=false; state.afterBridge=null; state.jamOn=false; state.primary=0; transport.running=true; };
  /* play a record through the real scheduler, step by step, from a bar */
  function play(tr,bars,from,bpm){ const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=bpm||tr.bpm; transport.targetBpm=transport.bpm; state.primary=0; d.xGain=1; d.step=(from||0)*16;
    const sd=60/transport.bpm/4, n=Math.min(tr.totalBars-(from||0),bars||tr.totalBars)*16;
    for(let k=0;k<n;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); }
    AC.currentTime+=4; fireEnded(); prune(); return d; }

  console.log('D  the scheduler');
  { /* 35. nothing is commissioned under a slam */
    reset(); const tr=composeTrack(spec(1,'tech house',{salt:201})), d=decks[0]; loadDeck(0,tr);
    let n=0; const k0=commissionNext; commissionNext=function(){ n++; };
    state.slamPending=composeTrack(spec(2,'drum & bass',{salt:203}));
    try{ barCommission(d,tr.totalBars-2,AC.currentTime+.1,tr,2); } finally{ commissionNext=k0; }
    reset();
    must('35 nothing is commissioned while a slam spins down', n===0, n+' commission(s) for the record being thrown out (v1.463: one a bar)'); }
  { /* 36. the double drop and the slam open their fader on the downbeat */
    reset(); const tr=composeTrack(spec(3,'tech house',{salt:205})), d=decks[0]; loadDeck(0,tr);
    const nx=composeTrack(spec(4,'tech house',{salt:207})); nx.ddrop=true; if(!(nx.ddropBar>0)) nx.ddropBar=16; state.queued=nx;
    const when=AC.currentTime+.2; barCommission(d,tr.totalBars-8,when,tr,8);
    const r1=decks[1].audio.g.gain.ev.filter(e=>e[0]==='linearRampToValueAtTime'&&e[1]===.9).pop();
    reset(); const tr2=composeTrack(spec(5,'tech house',{salt:209})); loadDeck(0,tr2); const nx2=composeTrack(spec(6,'drum & bass',{salt:211})); nx2.slam=true; state.slamPending=nx2;
    const T=AC.currentTime+.3; try{ endTrack(decks[0],T); }catch(e){}
    const r2=decks[1].audio.g.gain.ev.filter(e=>e[0]==='linearRampToValueAtTime'&&e[1]===.9).pop();
    reset();
    must('36 the double drop and the slam are open at their downbeat', !!r1&&near(r1[2],when)&&!!r2&&near(r2[2],T), 'full level '+(r1?((r1[2]-when)*1000).toFixed(1):'?')+' ms and '+(r2?((r2[2]-T)*1000).toFixed(1):'?')+' ms after the downbeat (v1.463: 20 ms, into the first kick)'); }
  { /* 37. JAM: the record's own tempo, and a release cuts back what the jam grew */
    reset(); const tr=composeTrack(spec(7,'tech house',{salt:213})), d=decks[0]; loadDeck(0,tr);
    state.queued=composeTrack(spec(8,'tech house',{salt:215})); state.preMatch=true; transport.targetBpm=tr.bpm+8;
    EL('#jamBtn').onclick({});
    const tempoBack=transport.targetBpm===tr.bpm&&!state.preMatch&&state.queued==null;
    const L0=tr.totalBars; let bar=L0-40; if(bar%8===0||bar===18) bar--; d.step=bar*16; d.barCache=barMutations(tr,bar); d.barCache.bar=bar;
    try{ barPrimary(d,bar,AC.currentTime+.1,tr,L0-bar); }catch(e){}
    const grown=tr.totalBars; EL('#jamBtn').onclick({}); const cut=tr.totalBars;
    reset();
    must('37 JAM plays at its record\\'s tempo, and a release cuts back what it grew', tempoBack&&grown>L0&&cut<grown&&cut>=bar+16, 'tempo '+(tempoBack?'back to the record\\'s':'left where the ride had walked it')+'; '+L0+' bars grown to '+grown+', released to '+cut+' (v1.463: every grown bar played out)'); }
  { /* 38. the percussion orchestra plays on the percussion bus */
    const tr=find(['rominimal'],t9=>t9.percX&&t9.percX.length>0,217,60); let n=0, onBus=0;
    if(tr){ const vcs=new Set(tr.percX.map(x=>x.vc)), k2=playPerc2, k3=playPerc3, A=decks[0].audio;
      const w=f=>function(out,t,v,vc){ if(vcs.has(vc)){ n++; if(out===A.percBus) onBus++; } return f.apply(this,arguments); };
      playPerc2=w(k2); playPerc3=w(k3); try{ play(tr,48); } finally{ playPerc2=k2; playPerc3=k3; } }
    must('38 the percussion orchestra plays where the percussion plays', n>20&&onBus===n, onBus+' of '+n+' orchestra hits on the percussion bus (v1.463: the dry bus, past the percussion moves)'); }
  { /* 39. a pad motif is never sat back to expose another part */
    let tr=null, bar=-1;
    for(let i=0;i<1500&&!tr;i++){ const t9=composeTrack(spec(i,['chillwave','ambient techno','pop ambient','downtempo','electronica','dub techno'][i%6],{salt:219}));
      if(!(t9.pad&&t9.theme&&t9.theme.motif==='pad'&&t9.producerEditPreferences)) continue;
      let a=0; for(const sc of t9.sections){ if(sc.purpose==='expose'&&/groove|verse|build|chorus/.test(sc.n)) for(let b=a;b<a+sc.b;b++) if(b%t9.pad.bars===0&&!themeAt(t9,b,sc)||(b%t9.pad.bars===0&&themeAt(t9,b,sc).st!=='withhold')){ tr=t9; bar=b; break; } if(tr) break; a+=sc.b; } }
    let lv={};
    if(tr){ const d=decks[0], A=d.audio;
      for(const ex of ['bass',null]){ loadDeck(0,tr); tr.producerEditPreferences={...tr.producerEditPreferences,expose:ex}; d.step=bar*16; d.barCache={bar:-1}; transport.bpm=tr.bpm; state.primary=0;
        try{ scheduleDeckStep(d,AC.currentTime+.05,60/tr.bpm/4); }catch(e){} const e9=A.padDry.gain.ev.filter(e=>e[0]==='setTargetAtTime').pop();
        /* v1.490 (review-v1.488.md, H3): the exposure, the room and the level move act at the head of the pad's lane (padLvl), the dry pad keeps its distance: the pad's level is the two together */
        const l9=A.padLvl?A.padLvl.gain.ev.filter(e=>e[0]==='setTargetAtTime').pop():null; lv[ex||'none']=e9?e9[1]*(A.padLvl?(l9?l9[1]:NaN):1):NaN; } prune(); }
    must('39 a pad that IS the motif keeps its level through an exposure', !!tr&&lv.bass>0&&near(lv.bass,lv.none,1e-9), tr?'the pad at '+(+lv.bass).toFixed(4)+' exposed against '+(+lv.none).toFixed(4)+' not (v1.463: x.7, the idea 3.1 dB down)':'no pad-motif record with an exposure'); }
  { /* 40. each note of a split chord is one note of the chord */
    const tr=find(['soul house','jazz electronic','lo-fi house','deep minimal','organic beats','uk garage'],t9=>t9.music&&t9.music.performance&&t9.music.performance.keys&&t9.music.performance.keys.kind!=='together'&&t9.chords.length>0,221,600);
    const G=[]; let CUR=null;
    if(tr){ const ENG=['chordDubstab','chordOrgan','chordRhodes','chordPiano','chordFelt','chordDusty','chordPluckstr','chordStrings','chordHoover','chordWarm','chordAir','chordEnsemble'], keep={};
      for(const k of ENG){ keep[k]=eval(k); const f=keep[k]; eval(k+'=function(C){ if(CUR) CUR.calls.push({n:C.notes.length,nN:C.nN,noSub:!!(C.vc&&C.vc.noSub)}); return f.apply(this,arguments); }'); }
      const k0=playChord; playChord=function(out,t,notes,dur,v,cutoff,vc){ const rec={n:Array.isArray(notes)?notes.length:0,sub:!!(vc&&vc.noSub),calls:[]}; CUR=rec; try{ return k0.apply(this,arguments); } finally{ CUR=null; if(rec.calls.length>1) G.push(rec); } };
      try{ play(tr,32); } finally{ playChord=k0; for(const k of ENG) eval(k+'=keep[k]'); } }
    const wrongN=G.filter(g=>g.calls.some(c=>c.nN!==g.n)).length, subs=G.filter(g=>!g.sub&&g.calls.filter(c=>!c.noSub).length!==1).length;
    must('40 a chord played note by note is still one chord: its size, one sub-octave', G.length>10&&wrongN===0&&subs===0, G.length+' split chords: '+wrongN+' normalised as single notes, '+subs+' with a sub-octave on more than one note (v1.463: every note a chord of its own)'); }
  { /* 41. no voice struck twice on one step */
    const NAMES=['playKick','playHat','playPerc','playPerc2','playPerc3','playSnare909'], keep={}; for(const k of NAMES) keep[k]=eval(k);
    const sig=(k,a)=>k==='playHat'?'o'+!!a[1]:k==='playPerc'?'h'+!!a[1]+'p'+((a[2]&&a[2].pan)||0):(k==='playPerc2'||k==='playPerc3')?((a[1]||{}).mode+'f'+(+((a[1]||{}).f||1)).toFixed(3)):'';
    let step=[], at=-1, dup=0, recs=0; const where={}; let D9=null, style9='';
    const mk=k=>function(out,t){ const a=[].slice.call(arguments,2,6); if(D9.step!==at){ at=D9.step; step=[]; } const s9=sig(k,a);
      if(step.some(e=>e.k===k&&e.s===s9&&Math.abs(e.t-t)<.008)){ dup++; where[style9]=(where[style9]||0)+1; } step.push({k,s:s9,t}); return keep[k].apply(this,arguments); };
    for(const k of NAMES){ const w=mk(k); eval(k+'=w'); }
    try{ const ST=['tech house','afro house','amapiano','uk garage','jersey club','IDM','hard techno','festival EDM','uplifting trance','progressive rave','trance','dubstep 140','wizard techno','braindance','hyperpop','drum & bass'];
      for(let i=0;i<ST.length*2;i++){ const tr=composeTrack(spec(i,ST[i%ST.length],{salt:223})); D9=decks[0]; style9=ST[i%ST.length]; at=-1; play(tr,64); recs++; } }
    finally{ for(const k of NAMES) eval(k+'=keep[k]'); }
    must('41 no voice is struck twice on one step', dup===0, dup+' doubled strikes over '+recs+' records'+(dup?' ('+Object.entries(where).map(([k,v])=>k+' '+v).join(', ')+')':'')+' (v1.463: 23 here -- fills, rolls, the gesture and the triplets on the pattern\\'s own hits)'); }
  { /* 42. the ghost hat goes where the closed hats go */
    let lone=0, bars=0; const k0=playHat; let D9=null, cur=null;
    playHat=function(out,t,v,open){ if(!open&&D9){ const b=Math.floor(D9.step/16), s=D9.step%16; if(!cur||cur.b!==b){ if(cur) flush(); cur={b,n:0,ghost:0}; } cur.n++; if(D9.barCache&&s===D9.barCache.ghostStep) cur.ghost++; } return k0.apply(this,arguments); };
    let TR=null; const flush=()=>{ const sec=sectionAt(TR,cur.b); if(sec.m.h&&TR.chPat.filter(x=>x).length>=3){ bars++; if(cur.n===1&&cur.ghost===1) lone++; } };
    try{ for(let i=0;i<10;i++){ TR=composeTrack(spec(i,['tech house','micro house','minimal 909','deep minimal','soul house'][i%5],{salt:225})); D9=decks[0]; cur=null; play(TR,64); if(cur) flush(); } }
    finally{ playHat=k0; }
    must('42 no lone ghost hat in a bar whose closed hats are cut', bars>100&&lone===0, lone+' lone ghost ticks in '+bars+' hat bars (v1.463: 12 here, 470 bars on 130 of 208 records in the scan)'); }
  { /* 43. the filter dip holds the filter for its length */
    reset(); const tr=find(['filter house'],t9=>!!t9.filterRide,227,40); let last=null;
    if(tr){ const d=decks[0]; loadDeck(0,tr); state.primary=0; d.holdUntil=null; d.handsBar=-1; const bar=24; d.step=bar*16;
      const seq=[0,.2]; let k=0; d.barCache=barMutations(tr,bar); d.barCache.bar=bar; d.barCache.r=()=>(k<seq.length?seq[k++]:.5);
      const when=AC.currentTime+.1, ev0=d.audio.f.frequency.ev.length;
      try{ barPrimary(d,bar,when,tr,tr.totalBars-bar); barFilters(d,bar,when,tr); }catch(e){ console.log(e); }
      last=d.audio.f.frequency.ev.slice(ev0).filter(e=>e[0]==='setTargetAtTime'&&near(e[2],when)).pop(); }
    reset();
    must('43 a filter dip on a filter-ride record is heard', !!last&&last[1]===180, 'the lowpass on the dip\\'s downbeat: '+(last?Math.round(last[1])+' Hz':'?')+' (v1.463: the ride wrote over it, only the Q was heard)'); }
  { /* 44. no pickup into a silence */
    let tr=null, bar=-1;
    for(let i=0;i<900&&!tr;i++){ const t9=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:229}));
      if(!t9.music||t9.phrase||!['bass','stabs'].includes(t9.music.motif)||(t9.music.motif==='bass'&&!t9.bass.length)||(t9.music.motif==='stabs'&&!t9.chords.length)) continue;
      for(let b=t9.music.bars-1;b<t9.totalBars;b+=t9.music.bars){ const F=musicalFrame(t9,b,14,sectionAt(t9,b)); if(F&&F.active&&F.ending==='pickup'&&F.phraseBar===t9.music.bars-1){ tr=t9; bar=b; break; } } }
    let played=-1;
    if(tr){ const d=decks[0]; loadDeck(0,tr); state.primary=0; d.step=bar*16+14; d.barCache=barMutations(tr,bar); d.barCache.bar=bar;
      played=0; const c0=scheduleDeckStepCore, keep={playBass,play303,playChord};
      scheduleDeckStepCore=function(d2){ d2.step++; return "silence"; };
      playBass=function(){ played++; }; play303=function(){ played++; }; playChord=function(){ played++; };
      try{ scheduleDeckStep(d,AC.currentTime+.05,60/tr.bpm/4); }catch(e){} finally{ scheduleDeckStepCore=c0; playBass=keep.playBass; play303=keep.play303; playChord=keep.playChord; } }
    must('44 the phrase\\'s pickup does not play into an engineered silence', played===0, played<0?'no pickup record':played+' pickup note(s) on step 14 of a silent step (v1.463: a lone note in the two silent beats)'); }
  { /* 45. the loop: a window a bar, and only at its own tempo */
    const tr=find(['dub techno','chillwave'],t9=>t9.voice.chd.resample&&t9.voice.chd.rsMode!=='slice'&&t9.chords.length>0,231,900);
    let wins=[], slices=0, winsOff=0, msg='no loop record';
    if(tr){ const RS={buf:mkBuf(2,44100*8,44100),hits:[0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30].map(s=>({s,t:s*60/tr.bpm/4}))};
      tr._rs={}; for(let k=-24;k<=24;k++) tr._rs[String(k)]=RS;
      let a=0, from=0; for(const sc of tr.sections){ if(sc.m.ch&&sc.b>=8){ from=a; break; } a+=sc.b; }
      const k0=playResampled, sd=60/tr.bpm/4; let D9=null;
      playResampled=function(out,t,buf,off,dur){ if(buf===RS.buf) wins.push({bar:Math.floor(D9.step/16),off,dur}); return k0.apply(this,arguments); };
      try{ D9=decks[0]; play(tr,8,from); const at=wins.slice(); wins=[]; play(tr,8,from,tr.bpm*1.03); const off9=wins; wins=at;
        winsOff=off9.filter(w=>near(w.dur,16*60/(tr.bpm*1.03)/4,1e-6)).length; slices=off9.length-winsOff; } finally{ playResampled=k0; }
      /* a bar the lane rests (a dub gap, a skipped bar) opens no window: that is the point of a window a bar */
      const full=wins.filter(w=>near(w.dur,16*sd,1e-6)), placed=full.filter(w=>near(w.off,(w.bar%2)*16*sd,1e-6)), long=wins.filter(w=>w.dur>16*sd+1e-6);
      msg=full.length+' one-bar windows over 8 bars ('+placed.length+' from their bar\\'s place, '+long.length+' longer); at +3% tempo '+winsOff+' windows, '+slices+' slices'; wins=full.length>=6&&placed.length===full.length&&long.length===0; }
    must('45 the loop opens a bar at a time, and plays as slices off its tempo', wins===true&&winsOff===0&&slices>0, msg+' (v1.463: two-bar windows, at any tempo)'); }
  { /* 46. the answering bar by the bass's own rule */
    const F={tr:{music:{performance:{bass:{kind:'finger'}}},bass:[{s:2,p:36,l:1,v:.8}],bassB:[{s:4,p:36,l:1,v:.8}],bassAlt:'4bar'},bar:1,s:0,sd:.1,plan:{}};
    const a=musicTouch('playBass',MUSIC_VOICES.playBass,[decks[0].audio.pump,1,36,1,.8,1000,{}],F);
    must('46 a note is clipped against the line that plays on its bar', near(a[3],2*.1*.98,1e-9), 'bar 1 of a four-bar answer: held '+(+a[3]).toFixed(3)+' s, to the main line\\'s next note at '+(2*.1*.98).toFixed(3)+' (v1.463: against the answer\\'s, '+(4*.1*.98).toFixed(3)+')'); }

  console.log('');
  console.log('E  the music layer and the DJ');
  { /* 47. the arrangement's markers are not generic edits */
    let rising=0, kept=0;
    for(let i=0;i<160;i++){ const tr=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:301})); if(!tr.music||tr.precise||!tr.bounds) continue;
      for(const b of tr.bounds){ if(!(b.to.e>b.from.e)) continue; const bar=b.bar-1; if(bar<1) continue;
        const sec=sectionAt(tr,bar), F=musicalFrame(tr,bar,0,sec);
        const deliberate=tr.consequential&&tr.consequential.some(e=>e.bar===bar);
        if(deliberate||(F&&F.foreground==='brk')) continue;   // the fill's own reason to stand down, and drums that are the idea (v1.471: a corpus or phrase fill on the bar no longer cancels it)
        rising++; if(barMutations(tr,bar).bigFill) kept++; } }
    must('47 the fill into a rising boundary plays wherever the arrangement draws it', rising>60&&kept===rising, kept+' of '+rising+' fills kept (v1.463: 57 of 441)'); }
  { /* 48. the deal: a seed of its own, both libraries, one deck each */
    const was={vl:VOX.loaded,vf:VOX.files,sl:SPOKEN.loaded,sf:SPOKEN.files};
    VOX.loaded=true; VOX.files=[0,1,2,3,4,5,6,7,8,9].map(i=>'vox_Am_'+i+'.wav'); SPOKEN.loaded=true; SPOKEN.files=[0,1,2,3,4,5,6,7,8,9].map(i=>'spoken_Am_'+i+'.wav');
    for(const k of Object.keys(SOURCE_DEAL.bags)) delete SOURCE_DEAL.bags[k];
    const cam=parseKeyCam('vox_Am_0.wav'), kinds={}, seen=new Set(); let repeats=0, seeded=0, dealt=0;
    for(let k=0;k<10;k++){ const sp={style:'tech house',camelot:k%2?cam:(cam%12)+1,bpm:124,energy:5}; const r=dealSources(sp); if(sp.seed!=null) seeded++;
      if(r&&r.musicDealt&&r.musicDealt.vox){ dealt++; const D=r.musicDealt.vox, nm=r.musicSources.vox.name; kinds[r.musicSources.vox.kind]=(kinds[r.musicSources.vox.kind]||0)+1; if(seen.has(nm)) repeats++; seen.add(nm); dealTake(D.key,D.name); } }
    VOX.loaded=was.vl; VOX.files=was.vf; SPOKEN.loaded=was.sl; SPOKEN.files=was.sf; for(const k of Object.keys(SOURCE_DEAL.bags)) delete SOURCE_DEAL.bags[k];
    must('48 a dealt record has its seed, and the night deals from both libraries', seeded===10&&Object.keys(kinds).length===2, seeded+' of 10 seeded before the deal; dealt '+Object.entries(kinds).map(([k,v])=>k+' '+v).join(', ')+' (v1.463: every record seeded 0, every vocal from one library)');
    must('   one deck per library: no file dealt twice while the deck lasts', dealt===10&&repeats===0, repeats+' repeats in '+dealt+' deals across neighbouring keys (v1.463: a deck per neighbourhood)'); }
  { /* 49. a bridge is planned as the drums-only piece it is */
    let n=0, stale=0, sustain=0, cons=0;
    for(let i=0;i<12;i++){ const cur=composeTrack(spec(i,STYLE_NAMES[(i*5)%STYLE_NAMES.length],{salt:305})), nx=composeTrack(spec(i+1,STYLE_NAMES[(i*7+3)%STYLE_NAMES.length],{salt:307}));
      const br=composeBridge(cur,nx); n++; let st=false;
      for(let b=0;b<br.totalBars&&!st;b++) for(const k of ['grooveFilter','bassFilter','padFilter','chordFilter','drumLow','hatGain','percGain','hatFilter','percTone']) if(Math.abs(musicMotionValue(br,b,k)-1)>1e-9){ st=true; break; }
      if(st) stale++; if(br.pad||br.drone||br.granPad||br.cloud) sustain++; if((br.consequential||[]).length) cons++; }
    must('49 a bridge carries no plan of the record it was composed from', stale===0&&sustain===0&&cons===0, n+' bridges: '+stale+' with its moves, '+sustain+' with a pad or drone, '+cons+' with a drums-out bar (v1.463: 10, 5 and 2 of 12)'); }
  { /* 50. an interruption withholds its motif where it is heard */
    /* possible where the motif is heard on both sides of a window it plays in; then the window is withheld and the
       motif returns, and the drums-out bar is in it. Where it is not, nothing pretends to interrupt. */
    let n=0, w9=0, none=0, noneOK=0;
    for(let i=0;i<1400&&n<40;i++){ const tr=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:309})); if(!tr.music||tr.music.strategy!=='interruption'||!tr.theme||!tr.theme.plan) continue;
      const au=tr.theme.aud, can=au.some((x,w)=>x&&au.slice(0,w).some(Boolean)&&au.slice(w+1).some(Boolean));
      if(!can){ none++; if(tr.theme.plan.indexOf('withhold')<0&&!(tr.consequential||[]).some(e=>e.kind==='planned interruption')) noneOK++; continue; }
      n++; const w=tr.theme.plan.indexOf('withhold'), back=w>=0&&tr.theme.plan.indexOf('return',w)>w, cut=(tr.consequential||[]).some(e=>e.kind==='planned interruption'&&e.bar===phraseStarts(tr,tr.theme.win)[w]);   // the window's first bar: its phrases count from each section (v1.471)
      if(w>=0&&au[w]&&back&&cut) w9++; }
    must('50 an interruption withholds its motif where it plays, and the motif returns', n>10&&w9===n&&noneOK===none, w9+' of '+n+' records interrupted, the drums-out bar in the window; '+noneOK+' of '+none+' with nothing to interrupt left alone (v1.463: 30 of 40, and a drums-out bar where nothing was withheld)'); }
  { /* 51. develop moves are moves the lane plays */
    const PLAYS={bass:['octave','filter','articulate'],stabs:['echo','open'],pad:['open','distant'],hook:['distant','half'],mantra:['distant','half'],chops:['distant','half'],anthem:['distant'],break:['half','flip'],gesture:['distance','envelope','drop']};
    let n=0, ok9=0; const odd={};
    for(let i=0;i<900;i++){ const tr=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:311})); if(!tr.theme||!tr.theme.plan||tr.theme.plan.indexOf('develop')<0) continue; n++;
      const m=tr.theme.motif, dv=tr.theme.dev; if((PLAYS[m]||[]).includes(dv)) ok9++; else odd[m+':'+dv]=(odd[m+':'+dv]||0)+1; }
    must('51 a theme develops with a move its lane plays', n>100&&ok9===n, ok9+' of '+n+' developing records'+(ok9<n?' ('+Object.entries(odd).map(([k,v])=>k+' x'+v).join(', ')+')':'')+' (v1.463: 829 of 875 -- the break and the anthem developed with a filter nothing reads)'); }
  { /* 52. a sketch's low end is its own */
    let n=0, own=0;
    for(let i=0;i<12;i++){ const w=composeSketched(spec(i,STYLE_NAMES[(i*11+2)%STYLE_NAMES.length],{salt:313}),4); if(!w.music||!w.sketch||!w.bass.length) continue; n++;
      const c=musicClone(w); musicLowEnd(c); if(JSON.stringify(w.lowEnd&&w.lowEnd.evidence)===JSON.stringify(c.lowEnd&&c.lowEnd.evidence)) own++; }
    must('52 a sketch that wins reads its low end off its own line', n>5&&own===n, own+' of '+n+' winners (v1.463: 7 of 12 -- the base sketch\\'s gate, duck and highpass)'); }
  { /* 53. a commission out of the crawl's reach is made inside its band */
    const ns0=nextStyle, S=STYLES['hypnotic techno']; let n=0, inBand=0, bpms=[];
    nextStyle=function(){ return 'hypnotic techno'; };
    try{ for(let k=0;k<10;k++){ state.chapterJumped=false; const sp=planCommission({bpm:S.tempo[0]-6,camelot:5,genre:'hypnotic techno',style:'hypnotic techno',energy:5}); n++; bpms.push(sp.bpm); if(sp.bpm>=S.tempo[0]&&sp.bpm<=S.tempo[1]) inBand++; } } finally{ nextStyle=ns0; }
    must('53 a style 6 BPM away is commissioned inside its own band', inBand===n, 'from '+(S.tempo[0]-6)+' BPM into '+S.tempo.join('-')+': '+[...new Set(bpms)].join(', ')+' (v1.463: '+(S.tempo[0]-3)+', three BPM a record)'); }
  { /* 54. a homecoming lands home */
    /* a homecoming carried past home by the section's reach leaves its trace in the numbers: to = from + (1 - from) x
       depth, the section's own reach (recorded on the section) -- a move that went exactly that far toward 1 and beyond
       it was a homecoming, overshot. The ones marked home must land on 1. */
    let far=0, over=0, homes=0, off=0;
    for(let i=0;i<240;i++){ const tr=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:315})); const M=tr.music&&tr.music.motion; if(!M) continue;
      for(const sc of (M.sections||M)) for(const mv of (sc.motions||[])){ if(!(mv.from>0&&mv.to>0)) continue;
        if(mv.home){ homes++; if(Math.abs(mv.to-1)>1e-9) off++; }
        if(Math.abs(Math.log2(mv.from))>.35){ far++; const ratio=(mv.to-mv.from)/(1-mv.from); if(sc.depth>1.001&&Math.abs(ratio-sc.depth)<.002) over++; } } }
    must('54 a drifted value drawn home lands home, not past it', far>200&&over===0&&off===0, over+' of '+far+' moves from a drifted value carried past home by the reach; '+off+' of '+homes+' marked homecomings off 1 (v1.463: 25 of 1052 overshot)'); }
  { /* 55. a kit that replaces the synth hats and perc gets no moves for them */
    const was={l:KITS.loaded,n:KITS.names,k:KITS.kits};
    KITS.loaded=true; KITS.names=['kitA','kitB']; KITS.kits={kitA:{kick:['k.wav'],hat:['h.wav'],oh:['o.wav'],perc:['p.wav'],snare:['s.wav'],clap:['c.wav']},kitB:{kick:['k2.wav'],hat:['h2.wav'],oh:['o2.wav'],perc:['p2.wav'],snare:['s2.wav'],clap:['c2.wav']}};
    let recs=0, deaf=0;
    try{ for(let i=0;i<200;i++){ const tr=composeTrack(spec(i,['tech house','minimal 909','micro house','soul house','deep minimal','afro house'][i%6],{salt:317}));
        if(tr.kitMode!=='replace'||!(tr.music&&tr.music.sources&&tr.music.sources.kit)) continue; recs++;
        const M=tr.music.motion; for(const sc of ((M&&(M.sections||M))||[])) for(const mv of (sc.motions||[])) if(['hatFilter','hatDecay','percTone'].includes(mv.kind)) deaf++; } }
    finally{ KITS.loaded=was.l; KITS.names=was.n; KITS.kits=was.k; }
    must('55 a replacing kit gets no hat-filter, hat-decay or perc-tone moves', recs>20&&deaf===0, deaf+' such moves on '+recs+' replace-kit records (v1.463: 35 on 101 records, planned and never heard)'); }
  { /* 56. a vocal motif is its phrases */
    const fr={motif:'hook',foreground:'vox',theme:'withhold',incomplete:false,active:true};
    const micro=musicalAllow(fr,'vox',undefined), hook=musicalAllow(fr,'vox','hook');
    must('56 a withheld hook silences the hook, not the other vocal events', micro===true&&hook===false, 'a vox event with no phrase id '+(micro?'plays':'is withheld')+', the hook itself '+(hook?'plays':'is withheld')+' (v1.463: every vox event withheld with it)'); }
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });`);
