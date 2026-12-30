require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.463 -- THE GAPS THE DOCUMENT CHECK FOUND, CLOSED. By request ("fix the issues found"): section 15 of the
   architecture document listed the places where the engine did not do what its own design, comments or How it works
   said. Each is asked of the engine here, as behaviour:
    1. two kicks never share the sub: the lowpass unfold and the thin entry are disciplined, and a double drop rides
       out above the lows;
    2. the lead yields to every vocal lane (chops, hook, mantra, ghost vox, vocoder), not only to shots and speech;
    3. the station ID keeps the 4.2 s voice window;
    4. an ECO toggle keeps the ears' correction of the playing record;
    5. every compressor in the deck is trued at the settings it has, the mastering topologies match, the drum glue
       and squash keep their sound with a make-up that is written;
    6. the granular pad rings on the chord that is playing, major or minor;
    7. the dub stab breathes with the skank;
    8. the chop map and the melt are heard on developed records (holes, rolls, pitch);
    9. filter house draws its gear change; the styles that do not ask still never do;
   10. the archetypes and hybrids are read through the registry, and no hybrid names a style that does not exist;
   11. a calm line adds calmly (the offbeat eighths, not the odd sixteenths);
   12. the night deals the samples: a pool is covered before it repeats, and the code still names the pick;
   13. the night's small things: JAM RATE resumes at its default, PUMP above 100% is deeper, the arc panel draws the
       target the DJ commissions at, a held bar's generator starts where the bar began. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(62)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  const near=(a,b,eps)=>Math.abs(a-b)<=(eps||1e-6)*Math.max(1,Math.abs(b));

  console.log('1  two kicks never share the sub');
  { const A=decks[0].audio, B=decks[1].audio; state.primary=0;
    for(const fx of ['lpIn','hpIn']){
      A.gLow.gain.value=1; B.gLow.gain.value=1; state.transFx=fx; state.inTransition=true;
      armKickDiscipline(decks[1]); applyXfade(.25,0);
      const early=B.gLow.gain.value, outEarly=A.gLow.gain.value;
      applyXfade(.6,0);
      must(fx+': the incoming waits for the trade, the outgoing keeps its lows', early===0&&outEarly===1, 'incoming '+early+', outgoing '+outEarly+' at a quarter');
      must(fx+': at the midpoint the decks trade low ends', A.gLow.gain.value===0&&B.gLow.gain.value===1, 'outgoing '+A.gLow.gain.value+', incoming '+B.gLow.gain.value); }
    state.transFx='lpIn'; applyXfade(0,0);
    must('the lowpass unfold starts at 300 Hz, not a sub-murmur at 90', near(B.f.frequency.value,300,.01), Math.round(B.f.frequency.value)+' Hz');
    A.gLow.gain.value=1; B.gLow.gain.value=1; state.transFx='cut'; applyXfade(.25,0);
    must('(control) the wizard cut is left to trade everything itself', B.gLow.gain.value===1, 'incoming low band '+B.gLow.gain.value);
    state.transFx=null; state.inTransition=false; }
  { let tr=null, nx=null;
    for(let i=0;i<60&&!(tr&&nx);i++){ const t=composeTrack({seed:(i*2654435761+404)>>>0,style:'drum & bass',camelot:1+(i%12),bpm:172,energy:7});
      if(!tr) tr=t; else if(!nx) nx=t; }
    loadDeck(0,tr); state.primary=0; transport.bpm=tr.bpm; const d=decks[0]; d.audio.gLow.gain.value=1;
    let pk=0, acc=0; for(const sc of nx.sections){ if(/^peak/.test(sc.n)){ pk=acc; break; } acc+=sc.b; }
    nx.ddrop=true; nx.ddropBar=pk; state.queued=nx; state.inTransition=false; state.slamPending=null;
    barCommission(d,tr.totalBars-8,AC.currentTime+.1,tr,8);
    must('a double drop: the outgoing rides out above the lows', d.audio.gLow.gain.value===0&&bandHeld(d,'gLow'), 'low band '+d.audio.gLow.gain.value+(bandHeld(d,'gLow')?', leased':', not leased'));
    must('  and the incoming has the bottom', state.primary===1&&decks[1].audio.gLow.gain.value===1);
    state.queued=null; state.primary=0; prune(); }

  console.log('');
  console.log('2  the lead yields to every vocal lane');
  { const buf=mkBuf(1,2,44100);
    let pick=null;
    for(let i=0;i<4000&&!pick;i++){ const st=STYLE_NAMES[i%STYLE_NAMES.length], Pf=MUSIC_KNOWLEDGE.styles[st].profile;
      const t=composeTrack({seed:(i*2654435761+77)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((Pf.tempo[0]+Pf.tempo[1])/2),energy:6,personaIdx:i%3});
      if(!t.lead||!t.voxChop) continue; let a=0;
      for(const sc of t.sections){ if(sc.n==='peak II'&&sc.m&&sc.m.bs&&sc.b>=16){ pick={t,at:a+8}; break; } a+=sc.b; } }
    must('found a record whose chops run under the lead window of its second peak', !!pick, pick?pick.t.genre:'none');
    if(pick){
      const keep={}, CNT={lead:0,chop:0}; for(const v of ['playLead','playVoxChop']){ keep[v]=eval(v); }
      playLead=function(){ CNT.lead++; return keep.playLead.apply(this,arguments); };
      playVoxChop=function(){ CNT.chop++; return keep.playVoxChop.apply(this,arguments); };
      const run=(withVox)=>{ CNT.lead=0; CNT.chop=0; const d=decks[0]; loadDeck(0,pick.t); state.primary=0; d.xGain=1; transport.running=true; transport.bpm=pick.t.bpm;
        d.vox=withVox?{buf,name:'test.wav',kind:'vox'}:null; d.step=pick.at*16; d.barCache={bar:-1}; state.shotBusyUntil=0;
        const sd=60/pick.t.bpm/4; for(let k=0;k<8*16;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); }
        fireEnded(); prune(); return {lead:CNT.lead,chop:CNT.chop,rest:d.resting&&d.resting.lead&&d.resting.lead.why}; };
      const w=run(true), wo=run(false);
      must('with a vocal in the room the chops play and the lead does not', w.chop>0&&w.lead===0, w.chop+' syllables, '+w.lead+' lead notes'+(w.rest?' ("'+w.rest+'")':''));
      must('(control) with no vocal the same window plays its lead', wo.lead>0, wo.lead+' lead notes');
      playLead=keep.playLead; playVoxChop=keep.playVoxChop; }
    const d0={vox:{buf}}, sec={n:'peak',m:{bs:1,ch:1}};
    must('the hook, the mantra, the ghost and the vocoder hold it too', vocalLaneBar({voxHook:{notes:[]}},d0,sec,3,null)&&vocalLaneBar({mantra:{pat:[1]}},d0,sec,16,null)
      &&vocalLaneBar({ghost:[1]},d0,sec,0,null)&&vocalLaneBar({vocode:[1]},d0,sec,0,null));
    must('a lane withheld by the theme does not', !vocalLaneBar({voxChop:{pat:[1]}},d0,sec,0,id=>id==='chops')); }

  console.log('');
  console.log('3  the station ID keeps the voice window');
  { const fsb=fetchSampleBuffer; fetchSampleBuffer=()=>Promise.resolve(null); const sf=SPOKEN.files; SPOKEN.files=['id.wav'];
    const d=decks[0]; if(!d.track) loadDeck(0,composeTrack({seed:5,style:'tech house',camelot:3,bpm:126,energy:5}));
    state.shotBusyUntil=0; const t0=AC.currentTime+1; stationID(d,t0);
    must('it claims the window as it fires', state.shotBusyUntil>=t0+4.2, (state.shotBusyUntil-t0).toFixed(2)+' s claimed');
    state.shotBusyUntil=t0+2; stationID(d,t0);
    must('and waits for a voice still sounding', state.shotBusyUntil>=t0+2+4.2, 'window to +'+(state.shotBusyUntil-t0).toFixed(2)+' s');
    fetchSampleBuffer=fsb; SPOKEN.files=sf; state.shotBusyUntil=0; }

  console.log('');
  console.log('4  an ECO toggle keeps the ears');
  { const d=decks[0], tr=composeTrack({seed:91,style:'deep minimal',camelot:5,bpm:123,energy:5}); loadDeck(0,tr); state.primary=0;
    tr._earMul=Math.pow(10,2.5/20); deckTrim(d,tr,tr._earMul,0); const before=d.audio.trim.gain.value;
    setEco(true); const on=d.audio.trim.gain.value; setEco(false); const off=d.audio.trim.gain.value;
    must('the trim the ears set survives ECO on and off', near(on,before,1e-9)&&near(off,before,1e-9), before.toFixed(4)+' -> '+on.toFixed(4)+' -> '+off.toFixed(4));
    deckTrim(d,tr,undefined,0);
    must('and a re-trim without a factor uses the one the ears set', near(d.audio.trim.gain.value,before,1e-9)); }

  console.log('');
  console.log('5  every compressor is honest, the topologies match');
  { const d=decks[0]; let seen={}, ok=0, n=0, glue=null;
    for(let i=0;i<300&&(Object.keys(seen).length<5||!glue);i++){ const st=STYLE_NAMES[i%STYLE_NAMES.length];
      const t=composeTrack({seed:(i*2654435761+11)>>>0,style:st,camelot:1+(i%12),bpm:124,energy:5,producerIdx:i%5});
      const id9=t.music&&t.music.mastering&&t.music.mastering.id; if(t.voice&&t.voice.drumGlue&&!glue) glue=t;
      if(!id9||seen[id9]) continue; seen[id9]=1; loadDeck(0,t); const A=d.audio;
      const C={clean:[A.mdCleanComp,A.mdCleanTrue],glue:[A.mdGlueComp,A.mdGlueTrue],punch:[A.mdPunchComp,A.mdPunchTrue],dense:[A.mdDenseComp,A.mdDenseTrue],airy:[A.mdAirComp,A.mdAirTrue]}[id9];
      n++; if(near(C[1].gain.value*compMakeup(C[0]),1,1e-6)&&near(A.mdGains[id9].gain.value,(t.music.mastering.ceiling||.97)*MASTERING_STAGE,1e-6)) ok++; prune(); }
    must('each topology is unity below threshold, at its own settings', n===5&&ok===5, ok+' of '+n+' topologies (v1.462: trued against the defaults, 5.4-10.8 dB under)');
    must('the deck delivers the level it always had into the master', near(MASTERING_STAGE,Math.pow(10,-8.8/20),1e-9), '-8.8 dB, written');
    if(glue){ loadDeck(0,glue); const A=d.audio, G=glue.voice.drumGlue, hid=compMakeupAt(G.thr,G.ratio,A.drumComp.knee.value);
      must('the drum glue is trued, and its make-up written', near(A.drumTrue.gain.value,1/hid,1e-6)&&near(A.drumMk.gain.value,hid,1e-6), (20*Math.log10(hid)).toFixed(2)+' dB written');
      must('the parallel squash keeps its level with a written make-up', near(A.drumParTrue.gain.value*DRUM_PAR_MK,1,1e-6)&&near(A.drumParG.gain.value,G.par*DRUM_PAR_MK,1e-6), (20*Math.log10(DRUM_PAR_MK)).toFixed(2)+' dB'); prune(); }
    else must('found a record with drum glue', false); }

  console.log('');
  console.log('6  the granular pad rings on the chord that plays');
  { let tr=null; for(let i=0;i<400&&!tr;i++){ const t=composeTrack({seed:(i*2654435761+3)>>>0,style:'filter house',camelot:1+(i%12),bpm:123,energy:5}); if(t.isMaj&&t.pivot) tr=t; }
    const d=decks[0]; loadDeck(0,tr); d.amb={src:{buffer:mkBuf(2,2,44100)}}; d.step=16*20; d.barCache={bar:-1};
    const mk=AC.createBiquadFilter.bind(AC), fl=[]; AC.createBiquadFilter=function(){ const f=mk(); fl.push(f); return f; };
    playGrainPad(d,AC.currentTime+.1,2,tr); AC.createBiquadFilter=mk;
    const h=harmFor(tr,20,0,'pad'), root=((tr.rootMidi+(h.f||0))%12+12)%12, th=h.mj?4:3;
    const pcs=fl.filter(f=>f.type==='bandpass').map(f=>((Math.round(12*Math.log2(f.frequency.value/440)+69)-root)%12+12)%12);
    must('on a major record every grain is a tone of the chord', pcs.length>0&&pcs.every(x=>x===0||x===th||x===7), 'pitch classes above the root: '+[...new Set(pcs)].sort((a,b)=>a-b).join(',')+' (v1.462: 3 and 15, a flat third)');
    prune(); }

  console.log('');
  console.log('7  the dub stab breathes with the skank');
  /* since v1.465 no style skanks (dub techno's skank was the reggae afterbeat it was asked to lose, and it was the
     only style that declared one): the breath is asked of a dub stab record given the skank, as a style that
     declares it would play it -- the skank's own rhythm, every bar */
  { let tr=null; for(let i=0;i<300&&!tr;i++){ const t=composeTrack({seed:(i*2654435761+29)>>>0,style:'dub techno',camelot:1+(i%12),bpm:121,energy:5}); if(t.voice.chd.engine==='dubstab'&&!t.voice.chd.resample&&t.chords.length) tr=t; }
    if(tr){ tr.voice.chd=Object.assign({},tr.voice.chd,{skank:true,mode:'pluck'}); const c0=tr.chords[0]; tr.chords=[2,6,10,14].map(s9=>Object.assign({},c0,{s:s9})); delete tr.stabEvery; delete tr.stabPhase; }
    must('found a dub stab record to skank', !!tr);
    if(tr){ const keep=playChord, tm={}; playChord=function(out,t,notes,dur,v,cut,vc){ const b=Math.floor(decks[0].step/16); if(vc&&vc.engine==='dubstab'&&vc.mode!=='pad') (tm[b]=tm[b]||[]).push(vc.toneMul||1); return keep.apply(this,arguments); };
      const d=decks[0]; loadDeck(0,tr); state.primary=0; d.xGain=1; transport.bpm=tr.bpm; let a=0, st=0; for(const sc of tr.sections){ if(sc.m&&sc.m.ch&&sc.b>=16&&!/^(intro|outro)$/.test(sc.n)){ st=a; break; } a+=sc.b; }
      d.step=st*16; d.barCache={bar:-1}; const sd=60/tr.bpm/4; for(let k=0;k<16*16;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); }
      playChord=keep; fireEnded(); prune();
      const per=Object.values(tm).map(x=>x[0]), lo=Math.min(...per), hi=Math.max(...per);
      must('its tone follows a 16-bar breath', per.length>=8&&lo<hi*.6, per.length+' bars of stabs, tone x'+lo.toFixed(2)+' to x'+hi.toFixed(2)+' (v1.462: the dub stab never heard it)'); } }

  console.log('');
  console.log('8  the chop map and the melt are heard');
  { const bk={buf:{duration:16},lb:120,bars:4,meta:{onsets:[]}}, sd=60/120/4;
    const ev=(mode,chop,map,pit)=>{ const d={track:{music:{breakMode:mode},chop,arche:null},break:bk,step:0,barCache:{breakMap:map,breakPitch:pit}}; const out=[];
      for(let st=0;st<16;st++){ d.step=st; const E=musicBreakEvent(d,0,st,sd); if(E) out.push([st,E.slot,E.fragmentSteps,E.pitch]); } return out; };
    const id16=[...Array(16).keys()];
    const whole=ev('preserve','shuffle',id16,null);
    must('an untouched preserved bar still plays whole', whole.length===1&&whole[0][0]===0&&whole[0][2]===16, JSON.stringify(whole));
    const shuf=id16.slice(); shuf[11]=-1; const hs=ev('preserve','shuffle',shuf,null);
    must('a shuffle hole in a preserved bar is silent, the bar intact around it', hs.length===2&&hs[0][2]===11&&hs[1][0]===12&&hs[1][2]===4, JSON.stringify(hs)+' (v1.462: the map was dropped)');
    const roll=id16.slice(); for(let i=12;i<16;i++) roll[i]=12; const rr=ev('reconstruct','rave',roll,null);
    must('the rave roll into the turn retriggers slot 12 four times', rr.filter(x=>x[1]===12&&x[2]===1).length===4, JSON.stringify(rr.slice(-4))+' (v1.462: read at step 12 only)');
    const pit=Array(16).fill(0); pit[5]=12; const mm=ev('reconstruct','melt',id16,pit);
    must('a melted slice plays at its pitch', mm.some(x=>x[0]===5&&x[3]===12&&x[2]===1), JSON.stringify(mm.filter(x=>x[0]>=4&&x[0]<=6))+' (v1.462: the pitch was read only by the legacy path)');
    const plain=ev('reconstruct','micro',id16,null);
    must('(control) an untouched reconstructed bar keeps its four-step fragments', plain.length===4&&plain.every(x=>x[2]===4)); }

  console.log('');
  console.log('9  filter house draws its gear change');
  { let fh=0, dub=0; for(let i=0;i<300;i++){ const t=composeTrack({seed:(i*2654435761+71)>>>0,style:'filter house',camelot:1+(i%12),bpm:123,energy:5+(i%4),personaIdx:i%3}); if(t.harm&&t.harm.shiftBar>=0) fh++;
      const u=composeTrack({seed:(i*2654435761+71)>>>0,style:'dub techno',camelot:1+(i%12),bpm:121,energy:5,personaIdx:i%3}); if(u.harm&&u.harm.shiftBar>=0) dub++; }
    must('filter house, which asks for it at 1, now gets it on some records', fh>=8&&fh<=45, fh+' of 300 (v1.462: 0; the odds are .07)');
    must('(control) a rolling style that does not ask never does', dub===0, dub+' of 300 dub techno records'); }

  console.log('');
  console.log('10 archetypes and hybrids are in the registry');
  { const all=Object.keys(MUSIC_KNOWLEDGE.styles);
    must('every style carries its archetypes as a registry facet', all.every(n=>(MUSIC_KNOWLEDGE.styles[n].archetypes||null)===(Object.prototype.hasOwnProperty.call(ARCHETYPES,n)?ARCHETYPES[n]:null)), all.filter(n=>MUSIC_KNOWLEDGE.styles[n].archetypes).length+' styles with archetypes');
    const keys=Object.keys(MUSIC_KNOWLEDGE.hybrids||{}), badK=keys.filter(k=>k.split('|').some(s=>!all.includes(s)));
    must('every hybrid names two styles that exist', keys.length===5&&badK.length===0, badK.length?badK.join(', '):keys.join(' / '));   /* five since v1.490: deep house|soul house, the pair the v1.463 note names, now that there is a deep house */
    const L=archetypeListFor({mix:{b:'soul house',w:.45}},'deep minimal');
    must('the keys-led blend of deep minimal and soul house can be drawn', !!(L&&L[0]&&L[0].name==='keys-led'), L&&L[0]?L[0].name:'none'); }

  console.log('');
  console.log('11 a calm line adds calmly');
  { const calmS=['dub techno','deep minimal','ambient techno','minimal 909','hypnotic techno','rominimal','rubber techno','hard techno','wizard techno','big room techno','gqom','festival EDM','night bus'];
    let n=0, off8=0, odd=0; for(let i=0;i<260;i++){ const st=calmS[i%calmS.length], Pf=MUSIC_KNOWLEDGE.styles[st].profile;
      const t=composeTrack({seed:(i*2654435761+313)>>>0,style:st,camelot:1+(i%12),bpm:Pf.tempo[0]+1,energy:8+(i%2),personaIdx:i%3});
      if(t.bassRule||!t.bass||t.voice.bass.model==='303') continue; for(const b of t.bass){ n++; if(b.s%4===2) off8++; if(b.s%2===1) odd++; } }
    must('at high energy their notes sit on the offbeat eighths', off8/n>=.50, (100*off8/n).toFixed(1)+'% of '+n+' (v1.462: 47.2%)');
    must('and keep off the odd sixteenths', odd/n<=.23, (100*odd/n).toFixed(1)+'% (v1.462: 27.2%)'); }

  console.log('');
  console.log('12 the night deals the samples');
  { const save={amb:[AMBIENT.loaded,AMBIENT.names,AMBIENT.tags],vox:[VOX.loaded,VOX.files],sp:[SPOKEN.loaded,SPOKEN.files],brk:[BREAKS.loaded,BREAKS.files],kit:[KITS.loaded,KITS.names,KITS.kits],spc:[SPEECH.loaded,SPEECH.files]};
    AMBIENT.loaded=true; AMBIENT.names=[...Array(12).keys()].map(i=>'bed'+i+'.wav'); AMBIENT.tags={}; VOX.loaded=false; VOX.files=[]; SPOKEN.loaded=false; SPOKEN.files=[];
    BREAKS.loaded=false; KITS.loaded=false; SPEECH.loaded=false; SOURCE_DEAL.bags={};
    const got=[]; for(let i=0;i<12;i++){ const spec={seed:1000+i,style:'deep minimal',camelot:3,bpm:123,energy:5}; Object.assign(spec,dealSources(spec)); const t=composeTrack(spec); dealCommit(t); got.push(t.music.sources.ambience); }
    must('twelve records, twelve beds: the pool covered before it repeats', new Set(got).size===12, new Set(got).size+' distinct of 12 (seeded picks repeat: the birthday problem)');
    const spec2={seed:4242,style:'deep minimal',camelot:3,bpm:123,energy:5}; Object.assign(spec2,dealSources(spec2)); const t2=composeTrack(spec2); dealCommit(t2);
    const back=composeTrack(parseTrackCode(trackCode(t2)));
    must('a code still names its pick, so a replay plays the same bed', back.music.sources.ambience===t2.music.sources.ambience, t2.music.sources.ambience);
    SOURCE_DEAL.bags={}; const a1=[]; for(let i=0;i<5;i++){ const s9={seed:7+i,style:'deep minimal',camelot:3,bpm:123,energy:5}; Object.assign(s9,dealSources(s9)); const t=composeTrack(s9); dealCommit(t); a1.push(t.music.sources.ambience); }
    SOURCE_DEAL.bags={}; const a2=[]; for(let i=0;i<5;i++){ const s9={seed:7+i,style:'deep minimal',camelot:3,bpm:123,energy:5}; Object.assign(s9,dealSources(s9)); const t=composeTrack(s9); dealCommit(t); a2.push(t.music.sources.ambience); }
    must('the deal is keyed: the same night deals the same beds', a1.join()===a2.join());
    SOURCE_DEAL.bags={}; const s3={seed:9,style:'deep minimal',camelot:3,bpm:123,energy:5}; const dl=dealSources(s3); const top=dl.musicSources.ambience; const again=dealSources({seed:10,style:'deep minimal',camelot:3,bpm:123,energy:5}).musicSources.ambience;
    must('a card is given up only when a record takes it', top===again, 'a peek leaves '+top+' on the deck');
    [AMBIENT.loaded,AMBIENT.names,AMBIENT.tags]=save.amb; [VOX.loaded,VOX.files]=save.vox; [SPOKEN.loaded,SPOKEN.files]=save.sp; [BREAKS.loaded,BREAKS.files]=save.brk; [KITS.loaded,KITS.names,KITS.kits]=save.kit; [SPEECH.loaded,SPEECH.files]=save.spc; SOURCE_DEAL.bags={}; }

  console.log('');
  console.log('13 the night\\u2019s small things');
  { state.jamAmt=undefined; saveNight(); let J=null; try{ J=JSON.parse(localStorage.getItem('endless-night')); }catch(e){}
    must('an untouched JAM RATE is saved at its default, 100%', !!J&&J.jamAmt===1, J?'saved '+J.jamAmt:'no snapshot');
    const f1=duckSettings(.32,.24,1,1).floor, f15=duckSettings(.32,.24,1,1.5).floor;
    must('PUMP above 100% ducks deeper', f15<f1, 'floor '+f1.toFixed(3)+' at 100%, '+f15.toFixed(3)+' at 150%');
    transport.startedAt=AC.currentTime-100*60; state.arcManual=false; state.variance=2; state.crowd=55;
    const m=(NOW()-transport.startedAt)/60;
    must('the arc panel draws what the DJ commissions at', arcTarget()===arcTargetAt(m,true,nightPhase()), 'target '+arcTarget()+' at minute 100, VARIANCE 200%');
    const bare=5.5+2.4*Math.sin(m/4.5)+1.2*Math.sin(m/1.7+2);
    must('  which is not the bare sinusoid it used to draw', Math.abs(arcTargetAt(m,false)-bare)>.3, 'bare '+bare.toFixed(2)+' vs '+arcTargetAt(m,false));
    state.variance=VAR_DEFAULT;
    const tr=composeTrack({seed:12,style:'tech house',camelot:4,bpm:126,energy:6}), m1=barMutations(tr,9), m2=barMutations(tr,9);
    const s1=[m1.r(),m1.r(),m1.r()], s2=[m2.r(),m2.r(),m2.r()];
    must('a bar re-derived from its seed draws the same hits (what LOOP now does)', s1.join()===s2.join()); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
