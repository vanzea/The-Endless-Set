require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.471 -- THE HANDOVERS AND THE SCHEDULER, AS THEY WERE MEANT. Heard on v1.470, and what the code's own comments say:
   1  A blend's length never looked at the record it blended into. Under VELDT (x1.5, 48 bars) the drums-only bridge --
      which "blends in under the outgoing track, briefly holds the floor alone" -- was alone for one bar and handed on
      through a 7-bar blend a bar into its phrase; its station ID ("a lone spoken phrase") came 8-18 dB under the
      outgoing record and its siren never (it wanted the bridge primary at bar 10); the interlude, the "palate cleanser",
      was never heard alone; a 48-bar blend into a 44-bar record outlasted it; the new primary's first commission check
      ran a bar late; FORCE started its blend a phrase late, and a second press gave 4 bars of blend with 1 bar left.
   2  Hyperpop and jersey club lost the last 4 bars of their final peak: the last 8 bars of a deck were its outro, and
      their outros are 4.
   3  A rewind -- "a spinback (the flutter delay line stretches out fast = tape slowing to a stop), a breath of silence,
      and the track drops again at the groove" -- held a fixed lower pitch (a constant-rate delay is a constant pitch),
      came back at full level at the original pitch after its spin, bent a single step, and restarted 18 sixteenths
      after its downbeat; and it fired at the absolute bar 18, so only the DJ with 16-bar blends ever rewound.
   4  A slam's first step was scheduled with the outgoing record's step length: the cold drop stood off its own bar.
   5  A finished record's 303, drone and bed stopped at the scheduling time, not at its end.
   6  LOOP on a pad bar struck the pad again on every pass.
   What each section asks:
   1  a VELDT night through the real scheduler: every bridge comes in on no more than its mix-in window, holds the floor
      alone for at least a phrase, hands on through whole phrases, and speaks and sirens while it holds the floor; a
      blend into a 44-bar record, an interlude and a 76-bar record is held to what they allow; the takeover bar runs the
      commission check; FORCE blends from the next bar at full length, and a second press fits what is left; the log
      says why a blend is short.
   2  the final peak of 20 records of each style is the peak to its last bar, and its chords, claps and open hats sound
      there; a deck cut short still ends on its outro.
   3  on the Web Audio emulator, a tone through a real deck's rewind and a slam's spin-down: the pitch falls in a
      straight line to a stop, nothing sounds after it, the drop opens at full level on the next downbeat; through the
      scheduler, the record plays into its spin, and each resident rewinds two bars after the record went live.
   4  slams at 120 -> 92 and 126 -> 172, outgoing on either deck: the drop's steps keep the new tempo from the first.
   5  endTrack with its end 0.89 s ahead: the bed, the drone and the 303 let go at the end.
   6  LOOP held on a 4-bar pad's bar for eight passes: the pad keeps its own cadence.
   Every section fails on v1.470. */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};   // every automation call is kept, in order, on the param (ev)
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<400) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){ LOG.push(String(m).replace(/<[^>]*>/g,'')); }; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const spec=(i,style,o)=>Object.assign({seed:S9(i,o&&o.salt),style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:3+(i%6),personaIdx:i%PERSONAS.length,producerIdx:i%PRODUCERS.length},o||{});
  const persona=k=>{ state.personaIdx=k; state.personaLen=1e9; state.personaRun=0; state.guest=null; };
  const fresh=()=>{ decks[0]=mkDeck(0); decks[1]=mkDeck(1); state.inTransition=false; state.queued=null; state.slamPending=null; state.afterBridge=null; state.commissioning=false; state.preMatch=false; state.closing=false; state.loopOn=false; state.jamOn=false; state.forcePending=false; state.primary=0; state.mixWin=null; Q.length=0; transport.running=true; };
  const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } } };
  const run=(ticks,stop)=>{ for(let k=0;k<ticks;k++){ AC.currentTime+=.025; try{ tick(); drain(); }catch(e){} if(k%40===39) fireEnded(); if(stop&&stop()) break; } };

  console.log('1  a blend is as long as both records allow');
  /* a night through the real scheduler under one resident: every record's blend in, the bar it went live and the bar its
     successor's blend began, the bridge's ID and sirens, handovers that ran out, time with both decks silent */
  function night(dj,win,seed,ticks){
    fresh(); seedRender(seed); persona(dj); state.tempoWin=win==='full'?null:TEMPO_WIN_DEFAULT.slice(); state.curStyle='tech house'; AC.currentTime+=10; LOG.length=0;
    /* the whole graph (v1.474): kept to the floor a night has fewer bridges -- no grid change to bridge -- and this one
       drew one where the checks below need three */
    const do9=state.danceOnly; state.danceOnly=false;
    transport.bpm=transport.targetBpm=124; transport.startedAt=AC.currentTime; transport.nextT=AC.currentTime+.05;
    const REC={}; const rec=tr=>{ if(!tr) return null; return REC[tr.id]||(REC[tr.id]={tr,live:null,inLen:null,inKind:null,outStart:null,outLen:null,ids:[],sirens:0}); };
    const M0=mixWinStart; mixWinStart=function(kind,oD,iD,len,ob){ const RO=rec(oD.track), RI=rec(iD.track); if(RO){ RO.outStart=ob; RO.outLen=len; } if(RI){ RI.inLen=len; RI.inKind=kind; } return M0.apply(this,arguments); };
    const S0=stationID; stationID=function(d){ const R=rec(d.track), o=decks[1-d.i]; if(R) R.ids.push({primary:d.i===state.primary&&!state.inTransition,other:o&&o.playing?o.xGain:0}); return S0.apply(this,arguments); };
    const D0=playDubSiren; playDubSiren=function(d){ const R=rec(d.track); if(R) R.sirens++; return D0.apply(this,arguments); };
    loadDeck(0,composeTrack({seed:2024+seed,camelot:5,bpm:124,energy:5,style:'tech house'})); decks[0].xGain=1; rec(decks[0].track).live=0;
    let lastP=state.primary, out=0;
    try{ for(let k=0;k<ticks;k++){ AC.currentTime+=.025; try{ tick(); drain(); }catch(e){} if(k%40===39) fireEnded();
        if(state.primary!==lastP){ lastP=state.primary; const d=decks[state.primary], R=d&&rec(d.track); if(R&&R.live==null) R.live=Math.floor((d.step-1)/16); }
        if(!decks[0].playing&&!decks[1].playing) out++; } }
    finally{ mixWinStart=M0; stationID=S0; playDubSiren=D0; state.tempoWin=TEMPO_WIN_DEFAULT.slice(); state.danceOnly=do9; }
    return {done:Object.values(REC).filter(r=>r.live!=null&&r.outStart!=null),ranOut:LOG.filter(l=>/ran out/.test(l)).length,silent:out*.025}; }
  const solo=r=>r.outStart-r.live;
  { /* VELDT, the patient resident (x1.5), in the house window: the bridges */
    const N=night(2,'house',4711,160000), br=N.done.filter(r=>r.tr.bridge), mi=br.length?br[0].tr.manifest.mixIn[1]:32;
    const brIn=br.filter(r=>r.inLen<=mi).length, brAlone=br.filter(r=>solo(r)>=8).length, brOut=br.filter(r=>r.outLen>=8&&r.outLen%8===0&&r.outStart%8===0).length;
    const ids=br.reduce((a,r)=>a.concat(r.ids),[]), idsAlone=ids.filter(x=>x.primary&&x.other<.01).length, sir=br.reduce((a,r)=>a+r.sirens,0);
    P('a VELDT night (house window): records handed over', N.done.length+' ('+br.length+' bridges)');
    must('1  every bridge comes in on no more than its mix-in window', br.length>=3&&brIn===br.length, brIn+' of '+br.length+' within '+mi+' bars (v1.470: 48, the DJ\\'s alone)');
    must('   ...holds the floor alone for at least a phrase', br.length>=3&&brAlone===br.length, 'alone '+br.map(solo).join(', ')+' bars (v1.470: 1 bar each)');
    must('   ...and hands on through whole phrases, on a phrase', br.length>=3&&brOut===br.length, br.map(r=>r.outLen+'@'+r.outStart).join(', ')+' (v1.470: 7 bars from bar 49)');
    must('   its station ID sounds while it holds the floor alone', ids.length>=3&&idsAlone===ids.length, idsAlone+' of '+ids.length+' IDs with the bridge primary and the outgoing gone (v1.470: all inside its blend-in)');
    must('   and its siren sounds at all', sir>0, sir+' sirens in '+br.length+' bridges (v1.470: 0; it needed the bridge primary at bar 10)');
    must('   no handover ran out, no silence', N.ranOut===0&&N.silent===0, N.ranOut+' ran out, '+N.silent.toFixed(1)+' s with both decks silent'); }
  { /* VELDT on the full tempo range: every record that came in on a blend keeps a third of itself alone */
    const N=night(2,'full',5,199200), bl=N.done.filter(r=>r.inKind==='blend'), short=bl.filter(r=>solo(r)<Math.floor(r.tr.totalBars/3));
    const worst=bl.slice().sort((a,b)=>solo(a)/a.tr.totalBars-solo(b)/b.tr.totalBars)[0];
    P('a VELDT night (full range): records that came in on a blend', bl.length);
    must('2  every record keeps a third of itself to itself', bl.length>=10&&short.length===0, short.length+' held the floor alone for less'+(worst?' (the least: '+worst.tr.genre+', '+worst.tr.totalBars+' bars, alone '+solo(worst)+')':'')+' (v1.470: a 76-bar record alone 4 bars)');
    must('   and every handover completed through its blend', N.ranOut===0&&N.silent===0, N.ranOut+' ran out, '+N.silent.toFixed(1)+' s with both decks silent'); }
  { /* the lengths themselves, asked the way barCommission asks: VELDT, no tempo gap, a long outgoing record */
    fresh(); persona(2); const A=composeTrack(spec(1,'deep minimal',{salt:601})); loadDeck(0,A); transport.bpm=transport.targetBpm=A.bpm;
    const ask=q=>{ q.bpm=A.bpm; state.queued=q; const n=blendLenFor(A,64); state.queued=null; return n; };
    const jc=composeTrack(spec(2,'jersey club',{salt:603})), il=composeTrack(Object.assign(spec(3,'deep minimal',{salt:605}),{interlude:true})), th=composeTrack(spec(4,'tech house',{salt:607}));
    const ilRe=il.totalBars-il.sections[il.sections.length-1].b, nJ=ask(jc), nI=ask(il), nT=ask(th);
    must('3  a blend into a 44-bar record stays inside it, a third at most', nJ<=Math.floor(jc.totalBars/3), nJ+' bars into '+jc.totalBars+' (v1.470: 48, longer than the record)');
    must('   the interlude is heard alone before its kick returns', nI<=il.manifest.mixIn[1]&&nI<=ilRe-16, nI+'-bar blend in; alone '+Math.max(0,ilRe-nI)+' bars before the re-entry at '+ilRe+' (v1.470: 48, past it)');
    must('   a 76-bar record keeps a third of itself', nT<=Math.floor(th.totalBars/3), nT+' bars of '+th.totalBars+' (v1.470: 48)');
    state.queued=th; th.bpm=A.bpm; const n2=blendLenFor(A,2), n3=blendLenFor(A,3); state.queued=null;
    must('   below a phrase a blend takes what is left', n2===2&&n3===3, '2 and 3 bars left: '+n2+' and '+n3+'-bar blends (v1.470: 4 and 4)'); }
  { /* the takeover bar: a blend completes on the incoming's bar; a record already inside its window is cued then */
    fresh(); persona(0); const A=composeTrack(spec(5,'tech house',{salt:609})), br=composeBridge(A,composeTrack(spec(6,'tech house',{salt:611})));
    const nx=composeTrack(spec(7,'tech house',{salt:613}));
    loadDeck(0,A); loadDeck(1,br); state.primary=0; state.inTransition=true; state.blendLen=48; state.afterBridge=nx; transport.bpm=transport.targetBpm=A.bpm;
    const d=decks[1]; d.step=48*16; d.barCache=barMutations(br,48); d.barCache.bar=48;
    try{ onBar(d,48,AC.currentTime+.1); }catch(e){ console.log(e); }
    must('4  the record that takes over is cued for on its takeover bar', state.primary===1&&state.queued===nx, state.primary===1?(state.queued===nx?'its successor cued on bar 48, its first bar as primary':'nothing cued until the next bar (v1.470)'):'the handover did not complete');
    must('   and the deck it took over from is not loaded before it ends', decks[0].track===A, decks[0].track===A?'the blend waits for the deck to be free':'loaded over the record that was still on its last step'); }
  { /* FORCE with a record cued: the cut counts from the bar the blend starts */
    fresh(); persona(0); const A=composeTrack(spec(8,'deep minimal',{salt:615})), B=composeTrack(spec(9,'deep minimal',{salt:617})); B.bpm=A.bpm;
    AC.currentTime+=10; loadDeck(0,A); const d=decks[0]; d.xGain=1; transport.bpm=transport.targetBpm=A.bpm; transport.nextT=AC.currentTime+.05;
    const bar=40; d.step=bar*16+5; state.queued=B; const want=blendLenFor(A); LOG.length=0;
    EL('#forceBtn').onclick({});
    let at=null; run(4000,()=>{ if(state.inTransition&&at==null){ at={bar:Math.floor((d.step-1)/16),len:state.blendLen}; return true; } return false; });
    const why=(LOG.find(l=>/mix-in/.test(l))||'').replace(/.*[(]/,'(');
    must('5  FORCE blends from the next bar, at the full length', !!at&&at.bar===bar+1&&at.len===want, at?'pressed in bar '+bar+': a '+at.len+'-bar blend from bar '+at.bar+' (v1.470: a phrase late, 8 bars shorter)':'no blend');
    must('   and the log does not blame a tempo ramp that is not there', !!at&&!/tempo ramp/.test(why), why||'(no log line)');
    /* a second press with a record cued */
    fresh(); persona(0); AC.currentTime+=10; loadDeck(0,A); const d2=decks[0]; d2.xGain=1; transport.bpm=transport.targetBpm=A.bpm; transport.nextT=AC.currentTime+.05;
    d2.step=40*16+5; state.forcePending=true; state.forceTrack=A; state.queued=B; LOG.length=0;
    EL('#forceBtn').onclick({});
    let len2=null; run(6000,()=>{ if(state.inTransition&&len2==null) len2=state.blendLen; return len2!=null&&!state.inTransition; });
    const ran=LOG.filter(l=>/ran out/.test(l)).length, left=d2.cutBar!=null?d2.cutBar-41:null;
    must('   a second press: a blend that fits the bars left, completed', len2!=null&&len2===left&&ran===0, (len2==null?'no blend':len2+'-bar blend with '+left+' bar(s) left, '+(ran?'ran out':'completed through the fade'))+' (v1.470: 4 bars with 1 left, ran out)'); }

  console.log('');
  console.log('2  the final peak keeps its last bars');
  { let n=0, kept=0, sounding=0, played=0; const MARK=globalThis.id;
    for(const st of ['jersey club','hyperpop']) for(let i=0;i<20;i++){ const tr=composeTrack(spec(i,st,{salt:701}));
      const last=tr.sections[tr.sections.length-1], prev=tr.sections[tr.sections.length-2], from=tr.totalBars-last.b-Math.min(8,prev.b);
      n++; let ok=true; for(let b=from;b<tr.totalBars-last.b;b++) if(sectionAt(tr,b)!==prev) ok=false; if(ok) kept++;
      if(i<4){ fresh(); loadDeck(0,tr); const d=decks[0]; d.xGain=1; transport.bpm=transport.targetBpm=tr.bpm; const L4=tr.totalBars-last.b-4; let hits=0;
        const k0={playChord,playClap,playHat};
        playChord=function(){ if(Math.floor(d.step/16)>=L4) hits++; return k0.playChord.apply(this,arguments); };
        playClap=function(){ if(Math.floor(d.step/16)>=L4) hits++; return k0.playClap.apply(this,arguments); };
        playHat=function(out,t,v,open){ if(open&&Math.floor(d.step/16)>=L4) hits++; return k0.playHat.apply(this,arguments); };
        d.step=(L4-4)*16; const sd=60/tr.bpm/4;
        try{ for(let k=0;k<8*16;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); } }
        finally{ playChord=k0.playChord; playClap=k0.playClap; playHat=k0.playHat; }
        played++; if(hits>0) sounding++; AC.currentTime+=4; fireEnded();
        for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); } }
    must('1  the final peak is the peak to its last bar', kept===n, kept+' of '+n+' jersey club and hyperpop records (v1.470: 0 -- the last 4 bars were the outro)');
    must('   its last four bars play their chords, claps and open hats', sounding===played, sounding+' of '+played+' records played (v1.470: none)');
    /* a deck cut short still ends on its outro, as many bars of it as the outro has */
    fresh(); const tr=composeTrack(spec(1,'tech house',{salt:703})), jc=composeTrack(spec(2,'jersey club',{salt:705}));
    loadDeck(0,tr); loadDeck(1,jc); decks[0].cutBar=40; decks[1].cutBar=30;
    const oT=tr.sections[tr.sections.length-1], oJ=jc.sections[jc.sections.length-1];
    const cutOK=[32,39].every(b=>sectionAt(tr,b)===oT)&&sectionAt(tr,31)!==oT&&[26,29].every(b=>sectionAt(jc,b)===oJ)&&sectionAt(jc,25)!==oJ;
    must('   a deck cut short still ends on its outro', cutOK, 'cut at 40, bars 32-39 the 8-bar outro; a jersey club record cut at 30, bars 26-29 its 4'); }

  console.log('');
  console.log('3  a rewind is a tape slowing to a stop');
  { const {render}=require('./sound/lib/render');
    const at=(r,t)=>{ let best=null; for(const x of r.rows) if(!best||Math.abs(x.t-t)<Math.abs(best.t-t)) best=x; return best; };
    let rw=null, sl=null; try{ rw=await render({kind:'spin',move:'rewind',bpm:124,seconds:5,at:1,win:.02}); sl=await render({kind:'spin',move:'slam',bpm:124,seconds:6,at:1,win:.02}); }catch(e){ console.log('  '+String(e.message||e).split(String.fromCharCode(10))[0]); }
    const beat=60/124, stop=2*beat, f=rw?[.25,.5,.75].map(u=>at(rw,stop*u)):[], fr=f.map(x=>x&&x.ratio);
    must('1  the rewind\\'s pitch falls in a straight line to a stop', !!rw&&fr.every((v,i)=>v!=null&&Math.abs(v-[.75,.5,.25][i])<.06), rw?'speed at a quarter, half, three quarters of the spin: '+fr.map(v=>v==null?'-':v.toFixed(2)).join(', ')+' (v1.470: 0.57 throughout, -9.7 semitones held)':'no render');
    const after=rw?rw.rows.filter(x=>x.t>stop+.03&&x.t<rw.restart-.02):[], loud=after.reduce((a,x)=>Math.max(a,x.db),-200);
    must('   then nothing, until the drop', !!rw&&after.length>10&&loud<-40, rw?'loudest after the stop '+loud.toFixed(0)+' dB re the record (v1.470: 0 dB at the original pitch for about 0.3 s)':'no render');
    const sdr=beat/4, first=rw?rw.rows.filter(x=>x.t>rw.restart+.007&&x.t<rw.restart+.03):[], fl=first.reduce((a,x)=>Math.min(a,x.db),0);
    must('   and the drop comes on the next downbeat, at full level', !!rw&&Math.abs(rw.restart-16*sdr)<1e-6&&first.length&&fl>-3, rw?'restart '+(rw.restart/sdr).toFixed(1)+' sixteenths after the rewind, first 20 ms at '+fl.toFixed(1)+' dB (v1.470: 18 sixteenths, the first 20 ms 9 dB down)':'no render');
    const sStop=1.6*4*beat, sf=sl?[.25,.5,.75].map(u=>at(sl,sStop*u)).map(x=>x&&x.ratio):[];
    const sAfter=sl?sl.rows.filter(x=>x.t>sStop+.03&&x.t<sl.end):[], sLoud=sAfter.reduce((a,x)=>Math.max(a,x.db),-200);
    must('2  a slam\\'s spin-down slows to a stop, and the stop is silent', !!sl&&sf.every((v,i)=>v!=null&&Math.abs(v-[.75,.5,.25][i])<.06)&&sLoud<-40, sl?'speed '+sf.map(v=>v==null?'-':v.toFixed(2)).join(', ')+', loudest after it '+sLoud.toFixed(0)+' dB (v1.470: 0.84 held, then the original pitch at 0 dB)':'no render'); }
  { /* through the scheduler: the record plays into its spin */
    fresh(); persona(0); const tr=composeTrack(spec(3,'deep minimal',{salt:707})); AC.currentTime+=10; loadDeck(0,tr); const d=decks[0]; d.xGain=1;
    transport.bpm=transport.targetBpm=tr.bpm; transport.nextT=AC.currentTime+.05; d.step=16*16;
    let t0=null, notes=0; const W=doRewind, cdb=currentDjBehaviour; doRewind=function(dd,when){ if(t0==null) t0=when; return W.apply(this,arguments); };
    currentDjBehaviour=function(){ return Object.assign({},cdb(),{rewind:1e3}); };   // the draw let through: what is asked is what the rewind does
    const k0={playKick,playHat,playBass}; const cnt=f=>function(out,t){ if(t0!=null&&t>t0+.01&&t<t0+2*60/tr.bpm) notes++; return f.apply(this,arguments); };
    playKick=cnt(k0.playKick); playHat=cnt(k0.playHat); playBass=cnt(k0.playBass);
    try{ run(4000,()=>t0!=null&&AC.currentTime>t0+3); }
    finally{ doRewind=W; currentDjBehaviour=cdb; playKick=k0.playKick; playHat=k0.playHat; playBass=k0.playBass; }
    must('3  the record plays on into its spin', t0!=null&&notes>0, (t0==null?'no rewind':notes+' kicks, hats and bass notes scheduled inside the spin')+' (v1.470: 0 -- the spin bent the rewind\\'s own step)'); }
  { /* every resident rewinds two bars after the record went live: a blend through the scheduler, the draw let through */
    const res=[]; const cdb=currentDjBehaviour;
    for(const k of [0,1,2]){ fresh(); persona(k); const A=composeTrack(spec(10+k,'deep minimal',{salt:709})), B=composeTrack(spec(20+k,'deep minimal',{salt:711})); B.bpm=A.bpm;
      AC.currentTime+=10; loadDeck(0,A); const d=decks[0]; d.xGain=1; transport.bpm=transport.targetBpm=A.bpm; transport.nextT=AC.currentTime+.05;
      d.step=(A.totalBars-50)*16; state.queued=B; let rw=null, live=null, lastP=0;
      currentDjBehaviour=function(){ return Object.assign({},cdb(),{rewind:1e3}); };
      const W=doRewind; doRewind=function(dd,when){ if(rw==null) rw={bar:Math.floor(dd.step/16),track:dd.track}; return W.apply(this,arguments); };
      try{ run(20000,()=>{ if(state.primary!==lastP&&live==null){ lastP=state.primary; live=Math.floor((decks[state.primary].step-1)/16); } return rw!=null; }); }
      finally{ currentDjBehaviour=cdb; doRewind=W; }
      res.push({dj:PERSONAS[k].name,live,rw:rw&&rw.track===B?rw.bar:null}); }
    const okR=res.every(r=>r.live!=null&&r.rw===Math.max(r.live,16)+2);
    must('4  every resident rewinds two bars after the record went live', okR, res.map(r=>r.dj+' live at '+r.live+', rewind at '+(r.rw==null?'never':r.rw)).join('; ')+' (v1.470: bar 18, inside the longer blends)'); }

  console.log('');
  console.log('4  a slam\\'s first bar is in time');
  { const rows=[];
    for(const [b0,b1,st] of [[120,92,'downtempo'],[126,172,'drum & bass']]) for(const od of [0,1]){
      fresh(); state.primary=od; const A=composeTrack({seed:11,style:'tech house',camelot:5,bpm:b0,energy:5}), B=composeTrack({seed:12,style:st,camelot:5,bpm:b1,energy:5}); B.slam=true;
      AC.currentTime+=10; loadDeck(od,A); const d=decks[od]; d.xGain=1; transport.bpm=transport.targetBpm=b0; transport.nextT=AC.currentTime+.05; d.step=(A.totalBars-4)*16; state.queued=B;
      const steps=[]; const k0=scheduleDeckStep; scheduleDeckStep=function(dd,when){ if(dd.track===B) steps.push(when); return k0.apply(this,arguments); };
      try{ run(1200,()=>steps.length>=6); } finally{ scheduleDeckStep=k0; }
      rows.push({b0,b1,od,off:steps.length>=5?((steps[4]-steps[0])-4*60/b1/4)*1000:NaN}); }
    must('1  the cold drop keeps its own tempo from its first step', rows.every(r=>Math.abs(r.off)<.5), rows.map(r=>r.b0+'->'+r.b1+' (out on '+'AB'[r.od]+') '+r.off.toFixed(1)+' ms').join(', ')+' (v1.470: -38 and +32 ms)'); }

  console.log('');
  console.log('5  a finished record lets go at its end');
  { fresh(); AC.currentTime+=10; const tr=composeTrack(spec(1,'tech house',{salt:801})); loadDeck(0,tr); const d=decks[0]; state.primary=1;
    const g=AC.createGain(), src=AC.createBufferSource(); src.start(0); d.amb={g,src};
    const dg=AC.createGain(), dos=AC.createOscillator(); dos.start(0); d.drone={oscs:[dos],g:dg};
    const vca=AC.createGain(), aos=AC.createOscillator(); aos.start(0); d.audio.acid={vca,oscs:[aos],charge:0,heldUntil:-1};
    const T=AC.currentTime+.89; endTrack(d,T);
    const tg=p=>{ const e=p.ev.filter(x=>x[0]==='setTargetAtTime').pop(); return e?e[2]-T:NaN; }, st=n=>{ const m=META.get(n); return m&&m.stop!=null?m.stop-T:NaN; };
    const v=[tg(g.gain),st(src),tg(dg.gain),st(dos),tg(vca.gain),st(aos)];
    must('1  the bed, the drone and the 303 stop at the record\\'s end', v.every(x=>x>=-1e-9), 'released '+v.map(x=>(x*1000).toFixed(0)).join(', ')+' ms after the end (v1.470: 890 ms before it)'); }

  console.log('');
  console.log('6  LOOP holds the bar, not the pad');
  { let tr=null, bar=-1;
    for(let i=0;i<400&&!tr;i++){ const t9=composeTrack(spec(i,['ambient techno','chillwave','dub techno','pop ambient','downtempo'][i%5],{salt:901})); if(!t9.pad||t9.pad.bars!==4) continue;
      let a=0; for(const sc of t9.sections){ if(/groove|intro|breakdown/.test(sc.n)&&sc.b>=8) for(let b=a;b<a+sc.b;b++) if(b%4===0&&b>=8&&!harmChangedAt(t9,b)){ tr=t9; bar=b; break; } if(tr) break; a+=sc.b; } }
    let strikes=0, deep=0;
    if(tr){ fresh(); AC.currentTime+=10; loadDeck(0,tr); const d=decks[0]; d.xGain=1; state.commissioning=true; transport.bpm=transport.targetBpm=tr.bpm; transport.nextT=AC.currentTime+.05; d.step=bar*16;
      const pads=[]; const k0=playPadChord; playPadChord=function(dd,t,notes,dur){ pads.push({t,dur}); return k0.apply(this,arguments); };
      state.loopOn=true; try{ run(Math.round(8*240/tr.bpm/.025)); } finally{ playPadChord=k0; state.loopOn=false; }
      strikes=pads.length; for(const p of pads) deep=Math.max(deep,pads.filter(q=>q.t<=p.t+1e-6&&q.t+q.dur>p.t+1e-6).length); }
    must('1  a held pad bar keeps the pad\\'s own cadence', !!tr&&strikes<=3&&deep<=2, tr?(tr.genre+', a 4-bar pad held eight passes: '+strikes+' strikes, '+deep+' ringing at once (v1.470: 9 and 5, about 7 dB of wash)'):'no record'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });`);
