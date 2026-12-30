require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.471 -- THE PHRASE COUNTS FROM ITS SECTION, AND THE FILLS PLAY WHERE THEY BELONG (the v1.470 scan, package A:
   S3, S4, S9, S17, S43, S44).
   Heard: on two records in three the phrase devices landed four bars into a section and the bar before the next one
   had none of them -- the eighth-bar fill, the turnaround, the phrase-end lift, the hands, the music layer's withholds
   (which then ran across the drop), the hook's halves, the dub plan; festival EDM's drops opened on eight bars of one
   kick a bar; a blend traded its low end half a phrase off. Organic styles played a drum fill every second bar and none
   into a rising boundary; CONTRAST stood down for a fill that never played; the live jam rides almost never played and
   blocked the bar anyway; the phrase-end lift stacked on a stab, and the stabs' pickup doubled the fill run's note.
   Meant: 'the last bar of a phrase is where producers break the pulse'; 'every hand move starts ON THE PHRASE DOWNBEAT
   ... never drifting against the arrangement'; a borrowed fill is 'the turnaround on the phrase's last bar'; CONTRAST
   'stands down when the bar carries a fill'; a ride is a hand on the hardware.
     1  the phrase grid: P-bar phrases from each section's first bar, its last bar ending one, a tail under half a
        phrase joining the one before; played through the scheduler, every eighth-bar fill and turnaround that sounds
        is on a phrase's last bar; the music layer's phrase ends there too; festival EDM's drops open on the riff; no
        hook section opens on its answer; no withhold crosses a section boundary; a blend trades its lows on a phrase
        start of the incoming, and of the outgoing where one is near;
     2  the borrowed fill: on a phrase's last bar, not every second bar (chillwave seed 801), and the fill into a
        rising boundary stays;
     3  CONTRAST: before a drop into a peak, the fill or the silence -- never neither;
     4  the hands: a jam ride plays where the motif does not own the bar, a ride that stands down does not claim it,
        and every hand move starts on a phrase downbeat;
     5  the chord, once a step: the phrase-end lift on its phrase's last bar and never on a stab, and no top note twice
        from the stabs' pickup and the fill run.
   The phrase grid the checks hold the engine to is worked out here, from the sections, not asked of phraseAt.
   Every section fails on v1.470. */
/* this suite's own param mock: every automation call is kept, in order, on the param (ev) */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<4000) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  let LOGN=0, D9=null; const HANDS=[];   /* the hands: every move the DJ's hand logs, with the bar it starts on (the pre-drop cut is timed from the drop, four bars before it) */
  djLog=function(m){ m=String(m); if(/live jam:/.test(m)) LOGN++; if(m.charCodeAt(0)===0x270b&&!/pre-drop/.test(m)&&D9&&D9.track) HANDS.push({tr:D9.track,bar:Math.floor(D9.step/16),m}); }; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  /* v1.489: the phrase logic is held to sections off the 8-bar grid, and since the arrangement draws its lengths in
     whole phrases only the 4-bar pop cuts make them; the forms' own lengths (ARR_VARIETY off) give this suite the
     records it was written against */
  ARR_VARIETY.lengths=false;
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const spec=(i,style,o)=>Object.assign({seed:S9(i,o&&o.salt),style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:3+(i%6),personaIdx:i%PERSONAS.length,producerIdx:i%PRODUCERS.length},o||{});
  /* THE GRID, FROM THE SECTIONS: a phrase every P bars from a section's first bar, unless fewer than P/2 of the
     section are left (that tail joins the phrase before it); a section's last bar ends a phrase */
  const where=(tr,b)=>{ let a=0; for(const sc of tr.sections){ if(b<a+sc.b) return {rel:b-a,len:sc.b,start:a}; a+=sc.b; } return {rel:b-a,len:1e9,start:a}; };
  const end=(tr,b,Pp)=>{ const w=where(tr,b); return w.rel===w.len-1||((w.rel+1)%Pp===0&&w.len-w.rel-1>=Pp/2); };
  const start=(tr,b,Pp)=>{ const w=where(tr,b); return w.rel%Pp===0&&!(w.rel>0&&w.len-w.rel<Pp/2); };
  const offGrid=tr=>{ let a=0; for(const sc of tr.sections){ if(a%8) return true; a+=sc.b; } return false; };
  /* the voices, quiet: the decisions are the scheduler's and the bar's, the synths only take time; 'over' replaces some */
  const VOICES=['play303','playArpNote','playBass','playBreakSlice','playBreath','playChord','playClap','playCrash','playHClap909','playHat','playImpact','playKitHit','playKitKick','playLowTom','playPadChord','playPadFoundation','playPerc','playPerc2','playPerc3','playResampled','playRevCym','playRide909','playRiser','playRumbleExciter','playSnare909','playSubLayer','playVoxMelNote','playVoxChop','playStabLead','playKick','chordHit','resamplePerformance','kickPrepare','duckForTrack','duckRumble','commissionNext','doRewind'];
  const quiet=(over,fn)=>{ const keep={}; for(const k of VOICES){ keep[k]=eval(k); const f=over[k]||function(){ return null; }; eval(k+'=f'); }
    try{ return fn(); } finally{ for(const k of VOICES){ const f=keep[k]; eval(k+'=f'); } } };
  /* a record through the real scheduler, every step, on deck A as the only record; onBar(bar, the bar's mutations) */
  function play(tr,onBar,from,bars){ const d=decks[0]; D9=d; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; state.inTransition=false; state.queued=null; d.xGain=1; d.step=(from||0)*16;
    const sd=60/tr.bpm/4, n=Math.min(tr.totalBars-(from||0),bars||1e9)*16; const out=[];
    for(let k=0;k<n;k++){ let r; try{ r=scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } out.push(r); AC.currentTime+=sd;
      if(onBar&&(d.step%16)===0&&d.barCache&&d.barCache.bar===d.step/16-1) onBar(d.step/16-1,d.barCache);
      if(k%64===63) fireEnded(); }
    AC.currentTime+=4; fireEnded(); prune(); return out; }

  console.log('1  the phrase counts from its section');
  { const have=typeof phraseAt==='function';
    const shape=(L,Pp)=>{ const t={sections:[{b:L}]}, e=[]; for(let b=0;b<L;b++) if(phraseAt(t,b,Pp).last) e.push(b+1); return e.join(','); };
    const got=have?[shape(12,8),shape(20,8),shape(50,8),shape(20,16),shape(28,16)]:[];
    must('1  one rule: 12 is 8+4, 20 8+8+4, 50 8x5+10; at 16: 20, 16+12', have&&got.join(' | ')==='8,12 | 8,16,20 | 8,16,24,32,40,50 | 20 | 16,28',
         have?'phrase ends '+got.join(' | '):'no phraseAt: every device counted from bar 0'); }
  { let recs=0, fills=0, fillMid=0, turns=0, turnMid=0, pre=0, preF=0;
    quiet({},()=>{ for(let i=0;i<400&&recs<150;i++){ const tr=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:401})); if(!offGrid(tr)) continue; recs++;
      const per=(tr.arrForm==='punchy'||tr.arrForm==='drop')?8:16;
      play(tr,(b,M)=>{ const sec=sectionAt(tr,b), drums=(tr.snare&&sec.m.c)||sec.m.p;
        if(M.fill&&M.fillSteps.length&&drums){ fills++; if(!end(tr,b,8)) fillMid++; }
        if(M.turn&&sec.m.k){ turns++; if(!end(tr,b,per)) turnMid++; }
        const w=where(tr,b); if(drums&&w.rel===w.len-1&&b<tr.totalBars-1){ pre++; if(M.fill||M.bigFill) preF++; } }); } });
    must('1  played: every eighth-bar fill on a phrase\\u2019s last bar', fills>400&&fillMid===0, fillMid+' of '+fills+' fills inside a phrase, on '+recs+' records off the 8-bar grid (v1.470: 611 of 1,079)');
    must('1  ... and every turnaround on its period\\u2019s last bar', turns>100&&turnMid===0, turnMid+' of '+turns+' turnarounds inside a phrase (v1.470: 206 of 300)');
    P('   the last bar of a section carries a fill', preF+' of '+pre+' (v1.470: 268; the rest stand down for a corpus or phrase fill, the motif, the record)'); }
  { /* the music layer's phrase: its last bar -- the echo return, the incomplete statement, the phrase ending, the pickup -- where the section's is */
    let recs=0, bars=0, off=0;
    for(let i=0;i<300;i++){ const tr=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:421})); if(!tr.music||!offGrid(tr)) continue; recs++; const L=tr.music.bars;
      for(let b=0;b<tr.totalBars;b++){ const F=musicalFrame(tr,b,0,sectionAt(tr,b)), last=F.phraseBar===L-1; if(last) bars++; if(last!==end(tr,b,L)) off++; } }
    must('1  the music layer\\u2019s phrase ends where its section\\u2019s does', recs>100&&off===0, off+' bars where the two disagree, over '+recs+' records ('+bars+' phrase ends; v1.470: 2,149 bars)'); }
  { const msg=[]; let ok=0, n=0; const kicks={}, riffs={};
    quiet({playKick:function(){ const b=Math.floor(D9.step/16); kicks[b]=(kicks[b]||0)+1; },playStabLead:function(){ const b=Math.floor(D9.step/16); riffs[b]=(riffs[b]||0)+1; }},()=>{
      for(let i=0;i<4;i++){ for(const k in kicks) delete kicks[k]; for(const k in riffs) delete riffs[k];
        const tr=composeTrack(spec(i,'festival EDM',{salt:403,bpm:128})); play(tr);
        let a=0; const pk=[]; for(const sc of tr.sections){ if(sc.n.indexOf('peak')===0&&sc.b>=16) pk.push(a); a+=sc.b; }
        const avg=(o,b0,b1)=>{ let s=0; for(let b=b0;b<b1;b++) s+=(o[b]||0); return s/(b1-b0); };
        for(const p of pk){ n++; const r1=avg(riffs,p,p+8), k2=avg(kicks,p+8,p+16); if(r1>=2&&k2<=1.6) ok++; msg.push('bar '+p+': riff '+r1.toFixed(1)+'/bar, then '+k2.toFixed(1)+' kicks/bar'); } } });
    must('1  festival EDM: every drop opens on the riff', n>=8&&ok===n, msg.slice(0,2).join('; ')+' (v1.470: no riff for 8 bars, one kick a bar)'); }
  { let secs=0, onAns=0, recs=0;
    for(let i=0;i<160;i++){ const st=['emotive breaks','rave hardcore'][i%2], tr=composeTrack(spec(i,st,{salt:405})); if(!tr.voxHook||!tr.voxHook.answer) continue; recs++;
      let a=0; for(const sc of tr.sections){ if(sc.n.indexOf('peak')===0||sc.n==='build'||sc.n==='chorus'){ secs++; const hn=hookNoteAt(tr,a*16); if(!hn||hn.cell!==0) onAns++; } a+=sc.b; } }
    must('1  every hook section opens on the hook\\u2019s first cell', secs>100&&onAns===0, onAns+' of '+secs+' sections on '+recs+' records open elsewhere (v1.470: 105 of 315, an emotive breaks second peak on its answer)'); }
  { let wh=0, crossing=0;
    for(let i=0;i<1200;i++){ const tr=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:407})); if(!tr.music||!tr.theme||!tr.theme.plan||tr.theme.plan.indexOf('withhold')<0) continue; wh++;
      const S=new Set(); for(let b=0;b<tr.totalBars;b++){ const T=themeAt(tr,b,sectionAt(tr,b)); if(T&&T.st==='withhold') S.add(where(tr,b).start); }
      if(S.size>1) crossing++; }
    must('1  a withheld motif stays inside one section', wh>60&&crossing===0, crossing+' of '+wh+' withholds on both sides of a section boundary (v1.470: 17 of 171)'); }
  { let n=0, onIn=0, near=0, onBoth=0; const lens=[24,40,48], shown=[];
    for(let i=0;i<40;i++){ const trA=composeTrack(spec(i,STYLE_NAMES[(i*3)%STYLE_NAMES.length],{salt:409})), trB=composeTrack(spec(i,STYLE_NAMES[(i*7+1)%STYLE_NAMES.length],{salt:411}));
      for(const L of lens){ if(trA.totalBars<L+8) continue;
        state.primary=0; loadDeck(0,trA); loadDeck(1,trB); state.inTransition=true; state.blendLen=L; state.transFx='bassSwap';
        const o0=trA.totalBars-L; state.mixWin={kind:'blend',out:0,inn:1,outId:trA.id,inId:trB.id,len:L,outBar0:o0,inBar0:0,fx:'bassSwap'};
        let T=-1; const G=decks[1].audio.gLow.gain; G.ev.length=0;
        for(let b=0;b<L&&T<0;b++){ const e0=G.ev.length; applyXfade(b/L,AC.currentTime+b); if(G.ev.slice(e0).some(e=>e[0]==='setTargetAtTime'&&e[1]===1)) T=b; }
        n++; if(start(trB,T,8)) onIn++;
        let exists=false; for(let b=1;b<L;b++) if(Math.abs(b-L/2)<=8&&start(trB,b,8)&&start(trA,o0+b,8)) exists=true;
        if(exists){ near++; if(start(trA,o0+T,8)&&start(trB,T,8)) onBoth++; }
        if(shown.length<3&&L!==32) shown.push(L+' bars: at '+T); } }
    state.inTransition=false; state.mixWin=null; state.transFx=null; decks[0]=mkDeck(0); decks[1]=mkDeck(1); state.primary=0;
    must('1  a blend trades its lows on a phrase start of the incoming', n>80&&onIn===n, onIn+' of '+n+' 24-, 40- and 48-bar bass swaps ('+shown.join(', ')+'; v1.470: 41 of 119, at 12, 20 and 24)');
    must('1  ... and of the outgoing, where one is near the middle', near>40&&onBoth===near, onBoth+' of '+near+' with one within 8 bars of it (v1.470: 28)'); }

  console.log('');
  console.log('2  a borrowed fill is the phrase\\u2019s turnaround');
  { const tr=composeTrack({seed:801,style:'chillwave',camelot:1,bpm:100,energy:5}), hits={};
    quiet({playSnare909:function(){ const b=Math.floor(D9.step/16); hits[b]=(hits[b]||0)+1; }},()=>play(tr));
    let off=0, odd=0, nOdd=0, even=0, nEven=0;
    for(let b=0;b<tr.totalBars;b++){ const sec=sectionAt(tr,b); if(!sec.m.k&&!sec.m.c) continue; const h=hits[b]||0;
      if(b%2){ odd+=h; nOdd++; } else { even+=h; nEven++; } if(h&&!end(tr,b,8)) off++; }
    must('2  chillwave 801 (a two-bar loop): snares on phrase ends only', !!(tr.ens&&tr.ens.borrowed&&tr.ens.L===2)&&off===0&&odd>0,
         off+' bars of snares inside a phrase; '+(odd/nOdd).toFixed(2)+' a bar on odd bars, '+(even/nEven).toFixed(2)+' on even (v1.470: 30 bars, 5.83 a bar on odd bars, none on even)'); }
  { let rec=0, rising=0, kept=0;
    for(const st of ['chillwave','downtempo','jazz electronic','organic beats']) for(let i=0;i<40;i++){
      const tr=composeTrack(spec(i,st,{salt:413})); if(!(tr.ens&&tr.ens.borrowed&&tr.ens.L===2)||tr.precise) continue; rec++;
      for(const bd of tr.bounds){ if(!(bd.to.e>bd.from.e)||bd.bar<2) continue; const b=bd.bar-1, sec=sectionAt(tr,b), F=musicalFrame(tr,b,0,sec);
        if((tr.consequential||[]).some(e=>e.bar===b)||(F&&F.foreground==='brk')) continue; rising++; if(barMutations(tr,b).bigFill) kept++; } }
    must('2  ... and the fill into a rising boundary stays', rising>100&&kept===rising, kept+' of '+rising+' boundaries on '+rec+' two-bar borrowed-fill records keep it (v1.470: 0 of 285)'); }

  console.log('');
  console.log('3  CONTRAST, before a drop: the fill or the silence');
  { let bars=0, sil=0, fill=0, neither=0, kickless=0, kicklessSil=0; let F9=0;
    const fx=()=>{ const M=D9&&D9.barCache; return !!(M&&M.bigFill&&(D9.step%16)>=8); };
    quiet({playSnare909:function(o,t,v,vc){ if(fx()&&vc&&D9.track&&vc!==D9.track.voice.snr) F9++; },playPerc:function(o,t,v){ if(fx()&&v<.9&&D9.barCache.fillKind==='perc') F9++; }},()=>{
      state.fgContrast=true;
      for(let i=0;i<300;i++){ const tr=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:415}));
        const pre=tr.bounds.filter(x=>x.to.e>x.from.e&&x.to.n.indexOf('peak')===0).map(x=>x.bar-1).filter(b=>b>=0); if(!pre.length) continue;
        for(const b of pre){ F9=0; const r=play(tr,null,b,1); const silent=r.filter(x=>x==='silence').length>=4; bars++;
          if(!sectionAt(tr,b).m.k&&!(barMutations(tr,b).roll>0)){ kickless++; if(silent) kicklessSil++; }   /* v1.490: a build that rolls (FILL_W) has a fill that plays without the kick */
          if(silent) sil++; else if(F9>0) fill++; else neither++; } } });
    must('3  every bar before a drop into a peak: the fill, or the silence', bars>200&&neither===0, bars+' bars: silence '+sil+', fill '+fill+', neither '+neither+' (v1.470: 74, 209, 149)');
    must('3  ... the silence where the section has no kick for the fill', kickless>10&&kicklessSil===kickless, kicklessSil+' of '+kickless+' kickless bars before a peak (v1.470: 29)'); }

  console.log('');
  console.log('4  the live jam: a hand on the hardware');
  { let recs=0, drawn=0, played=0, stood=0, claimed=0, wrong=0;
    const pj=playJamRide;
    playJamRide=function(d){ drawn++; const n0=LOGN, F=MUSIC_FRAME.current, own=F&&F.plan?F.plan.owner:'?'; const r=pj.apply(this,arguments); const ok=LOGN>n0; if(ok) played++; else stood++;
      if(ok!==(own==='section')) wrong++; return r; };
    try{ quiet({},()=>{ for(let i=0;i<4000&&recs<40;i++){ const tr=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:417})); if(!tr.liveJam||!tr.music) continue; recs++; state.jamAmt=1;
      const d=decks[0]; D9=d; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; state.inTransition=false; state.queued=null; d.xGain=1; d.step=0;
      const sd=60/tr.bpm/4;
      for(let k=0;k<(tr.totalBars-1)*16;k++){ const n0=drawn, p0=played; try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd;
        if(drawn>n0&&played===p0&&d.handsBar===Math.floor((d.step-1)/16)) claimed++;   /* the bar a ride stood down on, kept from the gesture */
        if(k%64===63) fireEnded(); }
      AC.currentTime+=4; fireEnded(); prune(); } }); } finally{ playJamRide=pj; }
    must('4  a ride plays where the bar is the section\\u2019s, not the motif\\u2019s', drawn>150&&wrong===0&&played>drawn*.2, played+' of '+drawn+' rides played on '+recs+' records, '+wrong+' against the frame (v1.470: 35 of 281, 75 against it: it yielded to the budget)');
    must('4  ... and a ride that stands down leaves the bar to the gesture', drawn>150&&claimed===0, claimed+' of '+stood+' rides that stood down claimed their bar anyway (v1.470: 246 of 246)'); }
  { /* every hand move, on every record played so far: on a phrase's downbeat, counted from its section */
    const offH=HANDS.filter(h=>offGrid(h.tr)), wrongH=offH.filter(h=>!start(h.tr,h.bar,8));
    must('4  every hand move starts on a phrase downbeat of its section', offH.length>100&&wrongH.length===0, wrongH.length+' of '+offH.length+' moves on records off the 8-bar grid start inside a phrase'+(wrongH[0]?' ('+wrongH[0].m.slice(2,30)+'...)':'')+' (v1.470: 112 of 225)'); }

  console.log('');
  console.log('5  one strike of the chord a step');
  { let liftRecs=0, liftOnly=0, lifts=0, liftMid=0, stacked=0, runRecs=0, doubled=0; let st=-1, S=[];
    const mark=(kind,notes)=>{ if(!D9) return; if(D9.step!==st){ st=D9.step; S=[]; } S.push({kind,notes:(notes||[]).slice()}); };
    quiet({chordHit:function(o,t,notes){ mark('hit',notes); },playResampled:function(){ mark('rs',[]); },
           playChord:function(o,t,notes,dur,v,cut,vc){ mark((vc&&vc.mode==='pluck'&&notes&&notes.length===3&&v===.42)?'lift':'chord',notes); }},()=>{
      for(let i=0;i<1500;i++){ const tr=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:23,camelot:1+(i%12),bpm:110+(i%50),energy:1+(i%9),personaIdx:i%3,producerIdx:i%5}));
        const LA=!!(tr.harm&&tr.harm.lift), L9=LA&&tr.chords.some(c=>c.s===14), R9=!!(tr.phrase&&tr.phrase.fill.part==='chords'&&(tr.phrase.lead==='stabs'||tr.phrase.lead==='pad')&&tr.phrase.ending==='pickup');
        const L0=LA&&!L9&&liftOnly<40&&offGrid(tr);   /* and some lift records off the grid, for where the lift goes */
        if(!L9&&!R9&&!L0) continue; if(L9) liftRecs++; if(L0) liftOnly++; if(R9) runRecs++; st=-1;
        const d=decks[0]; D9=d; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; state.primary=0; d.xGain=1; d.step=0;
        const sd=60/tr.bpm/4;
        for(let k=0;k<tr.totalBars*16;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd;
          if(st===d.step-1){ const lf=S.some(x=>x.kind==='lift'); if(lf){ lifts++; if(!end(tr,Math.floor(st/16),8)) liftMid++; } if(lf&&S.some(x=>x.kind!=='lift')) stacked++;
            const one=S.filter(x=>x.kind==='hit'&&x.notes.length===1), many=S.filter(x=>(x.kind==='hit'||x.kind==='chord')&&x.notes.length>1);
            if(one.some(o=>many.some(m=>Math.max.apply(null,m.notes)===o.notes[0]))) doubled++; } }
        prune(); } });
    must('5  the phrase-end lift: on its phrase\\u2019s last bar', liftOnly>=10&&lifts>40&&liftMid===0, liftMid+' of '+lifts+' lifts inside a phrase, '+liftOnly+' lift records off the grid (v1.470: 279 of 613)');
    must('5  ... and never on a stab', liftRecs>=2&&stacked===0, stacked+' lifts on a step the chord already struck, '+liftRecs+' records with a stab on step 14 (v1.470: 93)');
    must('5  the pickup and the fill run: one top note', runRecs>=2&&doubled===0, doubled+' steps with the top note twice on '+runRecs+' records (v1.470: 74 on 6, 48-60 ms apart)'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
