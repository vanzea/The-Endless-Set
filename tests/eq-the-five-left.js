require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.495 -- THE FIVE LEFT (review-v1.488.md, "found while doing it and left"). Through the real scheduler where the
   night is the subject:
     1  the arp level reaches the arp's room: an arp note's and a steel pan's hall send go in through the arp level
        (aRvLvl), which a bar's arp level move writes with aBus -- the same value, the same glide -- and a record's entry
        sets with it (v1.494: straight into the hall, whatever the move had the dry arp at);
     2  a slam's and a double drop's pad and percussion sends are their own on the drop: the pad's hall and echo and
        the percussion's room and slap at the drop bar's space moves, from the first sample of the drop and a second
        later (v1.494: the load's rest, gliding there over two or three seconds);
     3  the interlude's blend-out starts on a phrase: into a record in its key and tempo it starts at bar 40, the
        re-entry's first bar, for 12 bars (v1.494: bar 44, four bars into the re-entry's phrase); two keys apart, on the
        re-entry's 4-bar phrase at 48; through the scheduler the log says "phrase-aligned"; and across records of every
        style every blend starts on one of the outgoing's phrases, where it did wherever it already did;
     4  CLOSE pressed during a jam releases it: the closer cued at the press comes in within the close's 34-44 bars
        (v1.494: the jam took the close's cut off at the next bar, and the closer waited for JAM to be pressed again);
     5  a code cued while the close is armed plays before the closer: the closer cued for the record before it is
        shelved, the close stays armed, and a closer written for the code's record follows it; a code cued while the
        closer is being written keeps its place; and CLOSE pressed just after a code, while the code is still being
        composed, takes the slot and says the code is shelved -- the later press wins (v1.494: the code took the queued
        closer's place and the closer stayed "queued" in the crate for good; the closer being written took the code's
        place; the code shelved by the close was not said to be).
   Every section fails on v1.494. */
global.mkParam=function mkParam(k){ const o={name:k,v0:0,ev:[]};   /* every automation call kept, so a value can be read back at any time (as tests/di-entry-state.js) */
  const now=()=>(global.AC&&AC.currentTime)||0;
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); o.ev.push([m].concat(a)); if(o.ev.length>600) o.ev.splice(0,200); return o; };
  Object.defineProperty(o,'value',{get(){ return valAt(o,now()); },set(x){ o.ev.push(['setValueAtTime',+x,now()]); },enumerable:true});
  return o; };
global.valAt=function valAt(p,T){ let tl=[];
  for(const e of p.ev){ const m=e[0];
    if(m==='cancelScheduledValues'){ tl=tl.filter(x=>x.t<e[1]); continue; }
    if(m==='cancelAndHoldAtTime'){ const v=evalTl(tl,e[1],p.v0); tl=tl.filter(x=>x.t<=e[1]); tl.push({k:'s',v,t:e[1]}); continue; }
    const x=m==='setValueAtTime'?{k:'s',v:e[1],t:e[2]}:m==='setTargetAtTime'?{k:'g',v:e[1],t:e[2],tc:e[3]}:m==='linearRampToValueAtTime'?{k:'l',v:e[1],t:e[2]}:m==='exponentialRampToValueAtTime'?{k:'e',v:e[1],t:e[2]}:null;
    if(!x) continue; let i=tl.length; while(i>0&&tl[i-1].t>x.t) i--; tl.splice(i,0,x); }
  return evalTl(tl,T,p.v0); };
global.evalTl=function evalTl(tl,T,v0){ let v=v0, t=0, g=null;
  for(let i=0;i<tl.length;i++){ const e=tl[i]; if(e.t>T){ if(e.k==='l'||e.k==='e'){ const vs=g?g.v+(g.v0-g.v)*Math.exp(-(t-g.t)/g.tc):v; const f=(T-t)/Math.max(1e-9,e.t-t); return e.k==='l'?vs+(e.v-vs)*f:(vs*e.v>0?vs*Math.pow(e.v/vs,f):vs); } break; }
    const cur=g?g.v+(g.v0-g.v)*Math.exp(-(e.t-g.t)/g.tc):v;
    if(e.k==='g'){ g={v:e.v,v0:cur,t:e.t,tc:e.tc}; v=cur; t=e.t; } else { v=e.v; t=e.t; g=null; } }
  return g?g.v+(g.v0-g.v)*Math.exp(-(T-g.t)/g.tc):v; };
global.__IV=[]; global.setInterval=(f,ms)=>{ __IV.push({f,ms:ms||0,acc:0}); return __IV.length; }; global.clearInterval=()=>{};
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){ LOG.push([AC.currentTime,String(m).replace(/<[^>]*>/g,'')]); }; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); CT=()=>AC.currentTime; initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(74)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } }
    for(const I of __IV){ I.acc+=25; if(I.acc>=I.ms){ I.acc=0; try{ I.f(); }catch(e){} } } };
  const run=(secs,o)=>{ o=o||{}; const n=Math.round(secs/.025); for(let k=0;k<n;k++){ AC.currentTime+=.025; try{ tick(); }catch(e){} drain(); if(k%40===39) fireEnded(); if(o.stop&&o.stop()) return true; } return false; };
  const flush=secs=>{ const n=Math.round((secs||.3)/.025); for(let k=0;k<n;k++){ AC.currentTime+=.025; drain(); } };
  const bar=d=>Math.floor((d.step||0)/16);
  const open=(tr,seed)=>{ decks[0]=mkDeck(0); decks[1]=mkDeck(1); for(const d of decks) deckSleep(d,NOW());
    Object.assign(state,{inTransition:false,queued:null,slamPending:null,afterBridge:null,commissioning:false,preMatch:false,closing:false,nightOver:false,jamOn:false,loopOn:false,jamState:null,primary:0,
      forcePending:false,reqQueue:[],retrySpec:null,mixWin:null,_schedErrs:{},played:6,interludeDone:true,closerDue:false,heavyTask:0,reqShelve:false});
    seedRender(seed||4); state.personaIdx=0; state.personaRun=0; state.personaLen=4; AC.currentTime+=1; LOG.length=0; Q.length=0;
    transport.startedAt=NOW()-600; transport.running=true; state.curStyle=tr.genre||'deep minimal'; state.lastJump=NOW(); state.nightMotif=[0,3,7,10]; state.lastNightQuote=NOW();
    tr.status='queued'; state.catalog.push(tr); transport.bpm=transport.targetBpm=tr.bpm; loadDeck(0,tr); decks[0].audio.g.gain.setTargetAtTime(.9,NOW(),.3); decks[0].xGain=1; transport.nextT=NOW()+.1; return decks[0]; };
  const jam=()=>EL('#jamBtn').onclick({});
  let FORCE=null; { const mmv=musicMotionValue; musicMotionValue=function(t,b,k){ return (FORCE&&(!FORCE.tr||FORCE.tr===t)&&FORCE[k]!=null)?FORCE[k]:mmv.apply(this,arguments); }; }
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const spec=(i,st)=>({seed:S9(i,77),style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(i%6),personaIdx:i%PERSONAS.length,producerIdx:i%PRODUCERS.length});
  const find=(styles,ok,cap)=>{ for(let i=0;i<(cap||400);i++){ const tr=composeTrack(spec(i,styles[i%styles.length])); if(ok(tr)) return tr; } return null; };
  const into=n=>{ const o=OUT.get(n&&n.__id); return o?[...o].map(e=>e[1]):[]; };
  const last=(p,m)=>{ for(let i=p.ev.length-1;i>=0;i--) if(p.ev[i][0]===(m||'setTargetAtTime')) return p.ev[i]; return null; };
  const near=(a,b,tol)=>a!=null&&b!=null&&Math.abs(a-b)<=tol*Math.max(1e-6,Math.abs(b));
  const show=v=>v==null?'-':v.toFixed(3);

  console.log('1  the arp level reaches the arp\\u2019s room');
  { const tr=find(['progressive house','uplifting trance','trance','deep minimal'],t=>!!(t.arp&&t.music&&t.music.motion&&t.chords.length));
    const d=open(tr,5), A=d.audio;
    const sends=fn=>{ const id0=globalThis.id; fn(); const made=[]; for(let n=id0+1;n<=globalThis.id;n++) made.push(n);
      const to=x=>x?made.filter(n=>{ const o=OUT.get(n); return o&&[...o].some(e=>e[1]===x.__id); }).length:0;
      return {hall:to(A.cRvIn), lvl:to(A.aRvLvl)}; };
    const a1=sends(()=>playArpNote(A.aBus,A.cRvIn,AC.currentTime+.1,60,.25,tr.arp,1));
    must('1  an arp note\\u2019s hall send goes in through the arp level', !!A.aRvLvl&&a1.lvl===1&&a1.hall===0&&into(A.aRvLvl).indexOf(A.cRvIn.__id)>=0,
      a1.lvl+' through it, '+a1.hall+' straight to the hall (v1.494: straight in)');
    const s1=sends(()=>playSteelNote(A.aBus,A.cRvIn,AC.currentTime+.1,60,.25));
    must('1  ...and a steel pan\\u2019s, which plays the arp\\u2019s line on its bus', !!A.aRvLvl&&s1.lvl===1&&s1.hall===0, s1.lvl+' through it, '+s1.hall+' straight in');
    let b9=-1; for(let b=8;b<tr.totalBars-8&&b9<0;b++){ const sc=sectionAt(tr,b); if(sc&&sc.m&&sc.m.ch) b9=b; }
    FORCE={tr,arpGain:.3}; const want=arpLevelAt(tr,b9), t9=AC.currentTime+.2; d.entryOf=tr; d.barCache=barMutations(tr,b9); d.barCache.bar=b9; onBar(d,b9,t9); FORCE=null;
    const ab=last(A.aBus.gain), ar=A.aRvLvl&&last(A.aRvLvl.gain);
    must('1  a bar of an arp level move writes it with aBus: the value, the glide', !!ab&&!!ar&&near(ar[1],want,1e-9)&&near(ab[1],want,1e-9)&&ar[2]===ab[2]&&ar[3]===ab[3]&&Math.abs(ab[2]-t9)<1e-9,
      ab?('aBus x'+ab[1].toFixed(2)+' (tau '+ab[3]+'), the hall send '+(ar?'x'+ar[1].toFixed(2)+' (tau '+ar[3]+')':'not written')+' (v1.494: not written)'):'no arp level written');
    FORCE={tr,arpGain:.5}; const want2=arpLevelAt(tr,b9), t8=AC.currentTime+.6; deckEntry(d,tr,b9,t8); FORCE=null;
    const vB=valAt(A.aBus.gain,t8+.001), vR=A.aRvLvl?valAt(A.aRvLvl.gain,t8+.001):null;
    must('1  a record\\u2019s entry sets it with aBus', near(vR,want2,1e-6)&&near(vB,want2,1e-6), 'aBus x'+show(vB)+', the hall send '+(vR==null?'none':'x'+show(vR))+' at the entry, against x'+show(want2)); }

  console.log('');
  console.log('2  a slam\\u2019s and a double drop\\u2019s sends at the drop');
  { const FIRST=new Map(); { const ob=onBar; onBar=function(d,b,when){ if(d&&d.track&&!FIRST.has(d.track)) FIRST.set(d.track,{d,bar:b,when}); return ob.apply(this,arguments); }; }
    const target=(p,t)=>{ let v=null; for(const e of p.ev) if(e[0]==='setTargetAtTime'&&Math.abs(e[2]-t)<1e-6) v=e[1]; return v; };
    const ok9=t=>!!(t.pad&&t.voice&&t.voice.pfx&&t.voice.pfx.rev>0&&t.voice.pfx.dly>0&&t.music&&t.music.motion&&!t.precise);
    const pick=(salt)=>{ for(let i=0;i<300;i++){ const t=composeTrack({seed:S9(i,salt),style:['deep minimal','progressive house','tech house'][i%3],camelot:8,bpm:124,energy:5}); if(ok9(t)) return t; } return null; };
    const sendsAt=(F,S)=>{ const A=F.d.audio, said=[]; let ok=true, n=0;
      for(const [nm,p] of [['pad hall',A.padRvWet&&A.padRvWet.gain],['pad echo',A.padDlWet&&A.padDlWet.gain],['percussion room',A.pRvWet&&A.pRvWet.gain],['percussion slap',A.pDlWet&&A.pDlWet.gain]]){
        if(!p) continue; const w=target(p,F.when); if(w==null) continue; n++; const at=valAt(p,F.when+.001), later=valAt(p,F.when+1), good=near(at,w,.01)&&near(later,w,.01);
        if(!good) ok=false; said.push(nm+' '+show(at)+(good?'':' (wants '+show(w)+', '+show(later)+' a second on)')); }
      const gates=!!(F.d.audio.pRvGate&&F.d.audio.pRvGate.on&&F.d.audio.pDlGate&&F.d.audio.pDlGate.on);
      return {ok:ok&&n===4&&gates,said:said.join('; ')+(gates?'':' (a percussion send unplugged)')}; };
    const R=composeTrack({seed:7101,camelot:8,bpm:124,energy:5,style:'deep minimal'}), S=pick(13);
    const d=open(R,21); d.step=(R.totalBars-24)*16; d.barCache={bar:-1}; S.status='queued'; S.slam=true; S.ddrop=false; state.catalog.push(S); state.queued=S;
    FORCE={tr:S,padSpace:1.8,percSpace:1.8};
    run(200,{stop:()=>FIRST.has(S)}); run(2); FORCE=null;
    const F=FIRST.get(S);
    must('2  the slam drops', !!F&&LOG.some(x=>/SLAM/.test(x[1])), F?('deck '+(F.d.i?'B':'A')+', bar '+F.bar+' of a '+S.genre+' record, its spaces held at x1.8'):'no slam reached');
    if(F){ const r=sendsAt(F,S); must('2  its pad and percussion sends are its own at the drop, and stay there', r.ok, r.said); }
    const R2=composeTrack({seed:7103,camelot:8,bpm:124,energy:5,style:'deep minimal'}), S2=pick(29);
    const d2=open(R2,23); d2.step=(R2.totalBars-24)*16; d2.barCache={bar:-1}; S2.status='queued'; S2.slam=false; S2.ddrop=true; if(!(S2.ddropBar>0)) S2.ddropBar=dropBarFor(S2); state.catalog.push(S2); state.queued=S2;
    FORCE={tr:S2,padSpace:1.8,percSpace:.5};
    run(200,{stop:()=>FIRST.has(S2)}); run(2); FORCE=null;
    const F2=FIRST.get(S2);
    must('2  the double drop lands', !!F2&&LOG.some(x=>/DOUBLE DROP/.test(x[1])), F2?('deck '+(F2.d.i?'B':'A')+', bar '+F2.bar+', the pad\\u2019s space x1.8, the percussion\\u2019s x0.5'):'none');
    if(F2){ const r=sendsAt(F2,S2); must('2  its sends are its own at the drop', r.ok, r.said); } }

  console.log('');
  console.log('3  the interlude\\u2019s blend-out');
  { const startOf=(tr,q)=>{ const q0=state.queued; state.queued=q; transport.bpm=transport.targetBpm=tr.bpm; state.preMatch=false; const E=endBars(tr); let st=null, len=null;
      for(let R=E;R>=1;R--){ const L=blendLenFor(tr,R); if(R<=L){ st=E-R; len=L; break; } } state.queued=q0; return {st,len}; };
    const asBefore=fn=>{ const PA=phraseAt; phraseAt=function(){ return Object.assign({},PA.apply(this,arguments),{first:true}); }; try{ return fn(); } finally{ phraseAt=PA; } };   /* the snap reads phraseAt alone: with every bar a phrase start, blendLenFor is v1.494's */
    const at9=(tr,b)=>{ const p=phraseAt(tr,b,8); return p.first?'a phrase start':p.at+' bar(s) into a phrase'; };
    state.personaIdx=0; state.personaRun=0;
    const il=composeTrack({seed:9011,camelot:8,bpm:124,energy:3,style:'deep minimal',interlude:true}), re=il.sections.slice(0,-1).reduce((a,s)=>a+s.b,0);
    const nx=composeTrack({seed:9013,camelot:8,bpm:124,energy:5,style:'deep minimal'}), far=composeTrack({seed:9015,camelot:2,bpm:124,energy:5,style:'deep minimal'});
    const a=startOf(il,nx), b=startOf(il,far);
    must('3  into a record in its key: from the re-entry\\u2019s first bar', a.st===re&&a.len===il.totalBars-re&&phraseAt(il,a.st,8).first, 'a '+a.len+'-bar blend from bar '+a.st+' of '+il.totalBars+' ('+at9(il,a.st)+'; the re-entry starts at '+re+'; v1.494: an 8-bar one from 44)');
    must('3  ...two keys apart: on the re-entry\\u2019s last phrase', b.st!=null&&phraseAt(il,b.st,8).first&&b.st>a.st&&keyGap(il,far)>=KEY_CLASH_STEPS, 'a '+b.len+'-bar blend from bar '+b.st+' ('+at9(il,b.st)+', '+keyGap(il,far)+' steps apart on the wheel)');
    /* through the scheduler: the interlude plays, the DJ commissions what follows it, and it blends */
    const d=open(il,7); let W=null; const M0=mixWinStart; mixWinStart=function(kind,oD,iD,len,ob){ if(oD===d&&kind==='blend'&&!W) W={ob,len}; return M0.apply(this,arguments); };
    run(400,{stop:()=>!!W}); mixWinStart=M0; const said=LOG.filter(x=>/mix-in/.test(x[1])).map(x=>x[1]);
    must('3  through the scheduler: the blend starts on its phrase, and is said to', !!W&&phraseAt(il,W.ob,8).first&&said.length>0&&/phrase-aligned/.test(said[0]), W?('a '+W.len+'-bar blend from bar '+W.ob+' ('+at9(il,W.ob)+'): "'+(said[0]||'').slice(0,60)+'"'):'no blend');
    /* across records of every style, into a record of its own style, key and tempo */
    let n=0, onNew=0, onOld=0, moved=0, worse=0; const off=[];
    STYLE_NAMES.forEach((st,si)=>{ for(let k=0;k<2;k++){ const i=si*2+k, tr=composeTrack(spec(i,st)), q=composeTrack(Object.assign(spec(i+1000,st),{camelot:tr.camelot,bpm:tr.bpm}));
      const nw=startOf(tr,q), ol=asBefore(()=>startOf(tr,q)); if(nw.st==null||ol.st==null) continue; n++;
      const fN=phraseAt(tr,nw.st,8).first, fO=phraseAt(tr,ol.st,8).first; if(fN) onNew++; if(fO) onOld++;
      if(nw.st!==ol.st){ moved++; if(fO||!fN) worse++; } else if(!fN) off.push(st+' '+tr.seed+' at '+nw.st); } });
    must('3  every style: each blend starts on the outgoing\\u2019s phrase, as before where it did', n>=100&&onNew===n&&worse===0, onNew+' of '+n+' on a phrase start ('+moved+' moved there; v1.494: '+onOld+')'+(off.length?'; off: '+off.slice(0,4).join(', '):'')); }

  console.log('');
  console.log('4  CLOSE pressed during a jam');
  { const R=composeTrack({seed:1208,camelot:5,bpm:125,energy:6,style:'tech house'});
    const d=open(R,11); d.step=24*16; d.barCache={bar:-1}; run(1); jam(); run(40);
    const held=!!(state.jamOn&&R._jam&&R._jam.held), b0=bar(d);
    let W=null; const M0=mixWinStart; mixWinStart=function(kind,oD,iD,len,ob){ if(oD===d&&iD.track&&iD.track.closer&&!W) W={ob,len,tr:iD.track}; return M0.apply(this,arguments); };
    EL('#closeBtn').onclick({}); const jamAfter=state.jamOn; flush(.3); const C=state.queued;
    run(400,{stop:()=>!!W}); mixWinStart=M0;
    must('4  the jam held the record, and CLOSE released it', held&&!jamAfter&&LOG.some(x=>/jam released \\u2014 the night is closing/.test(x[1])), (held?'held at bar '+b0:'not held')+'; '+(jamAfter?'still jamming after the press (v1.494)':'released'));
    must('4  the closer cued at the press comes in within the close\\u2019s 34-44 bars', !!W&&!!C&&C.closer&&W.tr===C&&W.ob>b0&&W.ob<=b0+44,
      W?('a '+W.len+'-bar blend from bar '+W.ob+', '+(W.ob-b0)+' bars after the press'):'no closer came in within 400 s (v1.494: it waits for JAM to be pressed again)'); }

  console.log('');
  console.log('5  a code cued while the close is armed');
  { const R=composeTrack({seed:5150,camelot:8,bpm:124,energy:6,style:'tech house'}), B=composeTrack({seed:5151,camelot:8,bpm:124,energy:6,style:'tech house'});
    const d=open(R,17); d.step=16*16; d.barCache={bar:-1}; run(1); const n0=state.catalog.length-1;   /* this night's records, from its first */
    EL('#closeBtn').onclick({}); flush(.3); const C1=state.queued;
    cueCodeTrack(parseTrackCode(trackCode(B))); flush(.3); const K=state.queued;
    must('5  the code is next, and the closer cued before it shelved', !!C1&&!!C1.closer&&!!K&&!K.closer&&K.seed===B.seed&&C1.status==='shelved'&&state.closing,
      (C1&&C1.closer?'the closer '+C1.status:'no closer cued')+'; next: '+(K?(K.closer?'the closer':'the code\\u2019s record'):'nothing')+' (v1.494: the closer stays "queued", out of the queue)');
    must('5  ...and the log says the night still closes after it', LOG.some(x=>/still closes after it/.test(x[1])), (LOG.filter(x=>/track code accepted/.test(x[1])).map(x=>x[1])[0]||'no line').slice(0,90));
    let C2=null; run(1500,{stop:()=>{ const p=decks[state.primary]; if(p&&p.track&&p.track.closer&&p.track!==C1&&!state.inTransition){ C2=p.track; return true; } return false; }});
    const plan=K?closingPlan(K):null, stale=state.catalog.slice(n0).filter(t=>t.status==='queued'&&t!==state.queued&&!decks.some(x=>x&&x.track===t));
    must('5  a closer written for the code\\u2019s record follows it', !!C2&&!!plan&&C2.bpm===plan.bpm&&C2.genre===plan.style, C2?('"'+C2.name+'" at '+C2.bpm+' BPM, '+C2.genre+' (planned from the code\\u2019s record: '+(plan?(plan.bpm+' BPM, '+plan.style):'-')+')'):'no closer came in');
    must('5  and nothing is left "queued" in the crate', stale.length===0, stale.length+' record(s)'+(stale.length?': '+stale.map(t=>t.name).join(', '):''));
    /* the closer being written when the code is cued */
    const R3=composeTrack({seed:5160,camelot:8,bpm:124,energy:6,style:'tech house'}), B3=composeTrack({seed:5161,camelot:8,bpm:124,energy:6,style:'tech house'});
    const d3=open(R3,19); d3.step=20*16; d3.barCache={bar:-1}; run(1); state.closing=true; const n3=state.catalog.length;
    commissionCloser(R3); const writing=state.commissioning; cueCodeTrack(parseTrackCode(trackCode(B3))); flush(1.5);
    const K3=state.queued, Cs=state.catalog.slice(n3).filter(t=>t.closer);
    must('5  a code cued while the closer is written keeps its place', writing&&!!K3&&!K3.closer&&K3.seed===B3.seed&&Cs.length===1&&Cs[0].status==='shelved'&&!state.reqShelve&&state.closing,
      'next: '+(K3?(K3.closer?'the closer (v1.494)':'the code\\u2019s record'):'nothing')+'; the closer written '+(Cs[0]?Cs[0].status:'-')+(state.reqShelve?'; a shelve left armed':''));
    /* and the other way round: CLOSE pressed after a code, while the code is still being composed -- the later press wins, and says so */
    const R4=composeTrack({seed:5170,camelot:8,bpm:124,energy:6,style:'tech house'}), B4=composeTrack({seed:5171,camelot:8,bpm:124,energy:6,style:'tech house'});
    const d4=open(R4,29); d4.step=20*16; d4.barCache={bar:-1}; run(1); const n4=state.catalog.length;
    cueCodeTrack(parseTrackCode(trackCode(B4))); flush(.05); EL('#closeBtn').onclick({}); flush(.5);
    const K4=state.queued, k4=state.catalog.slice(n4).find(t=>!t.closer&&t.seed===B4.seed);
    must('5  CLOSE pressed just after a code: the closer is next, and the code is said to be shelved', !!K4&&!!K4.closer&&!!k4&&k4.status==='shelved'&&LOG.some(x=>/CLOSE came after it/.test(x[1])),
      'next: '+(K4?(K4.closer?'the closer':'the code\\u2019s record'):'nothing')+'; the code '+(k4?k4.status:'-')+(LOG.some(x=>/CLOSE came after it/.test(x[1]))?', said':', not said (v1.494)')); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
