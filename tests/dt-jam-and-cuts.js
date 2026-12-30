require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- A JAM HOLDS THE SECTION IT STARTED IN, AND EVERY CUT ENDS ON A PHRASE (review-v1.488.md, N2 and N3).
   N2: past the written sections sectionAt returned sections[3]. A jam grows a record 64 bars at a time, so a jammed
       record played its fourth section from its written end on (a breakdown or a middle 8 on 61 of 400 records), and
       an interlude -- three sections -- threw on every step past them (610 in 38 bars: the deck went silent); the live
       mask renamed the section "jam", so the anthem, the vocal hook, the drop riff and the lead stopped; and JAM grew
       a bridge or an interlude as readily as a record.
   N3: every cut a hand makes ended the record where a sum fell -- a request at bar + 40, FORCE at the next bar plus the
       blend (or + 24), a code or a favourite at + 40 or + 16, CLOSE at + 34, a jam's release at the blend's window plus
       16 -- and a blend starts a whole number of phrases before the end, so it started where the cut put it: in
       simulated nights 14 of 37 handovers after a cut started on the outgoing record's phrase, 146 of 152 uncut ones.
   What each section asks, through the real scheduler:
     1  JAM pressed on the night's interlude: no step throws, the interlude keeps its length and hands over, and the
        jam holds the record after it;
     2  JAM pressed in a record's second peak and held past its written sections: every bar plays under the peak's
        own name, and past the written end the section is still that peak (not the fourth, the first peak); released,
        the bars it left past the end are still that peak, its outro closes it, and the handover starts on its phrase;
        pressed in the intro, it holds the first section after it (a frame is not held);
     3  JAM pressed on a drums-only bridge: the bridge keeps its 56 bars, its successor is not shelved and comes in
        after it, and the jam holds the successor;
     4  each cut -- a request, FORCE with and without a record cued and pressed again, a code, a favourite, CLOSE, a
        jam's release -- lands on a phrase start, at most 7 bars after the sum it rounds, never past the record's end;
     5  a night with a hand on the buttons every few minutes: every handover after a cut starts on the outgoing
        record's phrase, and the log says "phrase-aligned" only of those that do.
   Every section fails on v1.489. */
global.__IV=[]; global.setInterval=(f,ms)=>{ __IV.push({f,ms:ms||0,acc:0}); return __IV.length; }; global.clearInterval=()=>{};
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){ LOG.push([AC.currentTime,String(m).replace(/<[^>]*>/g,'')]); }; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); CT=()=>AC.currentTime; initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } }
    for(const I of __IV){ I.acc+=25; if(I.acc>=I.ms){ I.acc=0; try{ I.f(); }catch(e){} } } };
  const run=(secs,o)=>{ o=o||{}; const n=Math.round(secs/.025); for(let k=0;k<n;k++){ AC.currentTime+=.025; try{ tick(); }catch(e){} drain(); if(k%40===39) fireEnded(); if(o.each) o.each(k); if(o.stop&&o.stop()) return true; } return false; };
  const flush=()=>{ for(let k=0;k<12;k++){ AC.currentTime+=.025; drain(); } };
  const errs=()=>Object.values(state._schedErrs||{}).reduce((a,b)=>a+b,0);
  const bar=d=>Math.floor((d.step||0)/16);
  const written=t=>t.sections.reduce((a,s)=>a+s.b,0);
  const open=(tr,seed)=>{ decks[0]=mkDeck(0); decks[1]=mkDeck(1); for(const d of decks) deckSleep(d,NOW());
    Object.assign(state,{inTransition:false,queued:null,slamPending:null,afterBridge:null,commissioning:false,preMatch:false,closing:false,nightOver:false,jamOn:false,loopOn:false,jamState:null,primary:0,
      forcePending:false,reqQueue:[],retrySpec:null,mixWin:null,_schedErrs:{},played:6,interludeDone:true,closerDue:false,heavyTask:0});
    seedRender(seed||4); state.personaIdx=0; state.personaRun=0; state.personaLen=4; AC.currentTime+=1; LOG.length=0; Q.length=0;
    transport.startedAt=NOW()-600; transport.running=true; state.curStyle=tr.genre||'deep minimal'; state.lastJump=NOW(); state.nightMotif=[0,3,7,10]; state.lastNightQuote=NOW();
    tr.status='queued'; state.catalog.push(tr); transport.bpm=transport.targetBpm=tr.bpm; loadDeck(0,tr); decks[0].audio.g.gain.setTargetAtTime(.9,NOW(),.3); decks[0].xGain=1; transport.nextT=NOW()+.1; return decks[0]; };
  const jam=()=>EL('#jamBtn').onclick({});

  console.log('1  JAM on the night\\u2019s interlude');
  { const il=composeTrack({seed:9011,camelot:8,bpm:124,energy:3,style:'deep minimal',interlude:true}), W=written(il), L0=il.totalBars;
    const d=open(il,7); run(6); jam(); let next=null;
    run(300,{stop:()=>{ const p=decks[state.primary]; if(p&&p.playing&&p.track&&p.track!==il&&!state.inTransition){ if(!next) next={tr:p.track,at:bar(p)}; return bar(p)>=next.at+24; } return false; }});
    const e1=errs();
    must('1  no step throws', e1===0, e1+' step(s) caught (v1.489: 610 in 38 bars, the deck silent)');
    must('1  the interlude keeps its length', il.totalBars===L0&&W===L0, il.totalBars+' bars, written '+L0+' (v1.489: grown by 64)');
    const held=!!next&&state.jamOn&&!state.queued&&!state.commissioning&&!state.inTransition&&decks[state.primary].track===next.tr;
    must('1  it hands over, and the jam holds the record after it', held, next?('a '+next.tr.genre+' record came in; 24 bars later '+(held?'it is still the one playing, nothing cued':'the set moved on')):'nothing came after it'); }

  console.log('');
  console.log('2  JAM in a record\\u2019s second peak, held past its written sections');
  { const tr=composeTrack({seed:1208,camelot:5,bpm:125,energy:6,style:'tech house'}); const W=written(tr);
    let pk=0, pkS=null, acc9=0; tr.sections.forEach((s,i)=>{ if(i>3&&s.n.indexOf('peak')===0&&!pkS){ pkS=s; pk=acc9; } acc9+=s.b; });
    const d=open(tr,11); d.step=pk*16; d.barCache={bar:-1};
    const SEEN=[]; const SD=stepDrums; stepDrums=function(X){ if(X.d===d&&X.s===0) SEEN.push({bar:X.bar,n:X.sec.n,sec:sectionAt(tr,X.bar),jam:state.jamOn}); return SD.apply(this,arguments); };
    run(1); jam();
    run(900,{stop:()=>bar(d)>=W+24||!d.playing});
    const during=SEEN.filter(x=>x.jam&&x.bar>pk), names=[...new Set(during.map(x=>x.n))], past=during.filter(x=>x.bar>=W);
    must('2  every bar under the peak\\u2019s own name', during.length>0&&names.length===1&&names[0]===pkS.n, during.length+' bars: '+names.join(', ')+' (v1.489: "jam")');
    must('2  past the written end, still that peak', past.length>=16&&past.every(x=>x.sec===pkS), past.length+' bars past bar '+W+': '+[...new Set(past.map(x=>x.sec&&x.sec.n))].join(', ')+' (v1.489: the fourth section, '+(tr.sections[3]&&tr.sections[3].n)+')');
    jam(); const rel=bar(d); let blend=null; const M0=mixWinStart; mixWinStart=function(kind,oD,iD,len,ob){ if(oD===d&&!blend) blend={ob,len}; return M0.apply(this,arguments); };
    run(900,{stop:()=>!d.playing||d.track!==tr});
    mixWinStart=M0; stepDrums=SD;
    const after=SEEN.filter(x=>!x.jam&&x.bar>rel), last=tr.sections[tr.sections.length-1], tail=after.filter(x=>x.sec===last), body=after.filter(x=>x.sec!==last);
    must('2  released: the bars past the end are the peak, the outro closes it', after.length>0&&body.every(x=>x.sec===pkS||x.bar<W)&&tail.length>0&&tail.length<=8,
      body.length+' bar(s) of '+[...new Set(body.map(x=>x.sec&&x.sec.n))].join(', ')+', then '+tail.length+' of '+last.n);
    must('2  ...and the handover starts on its phrase', !!blend&&phraseAt(tr,blend.ob,8).first, blend?('a '+blend.len+'-bar blend from bar '+blend.ob+(phraseAt(tr,blend.ob,8).first?', a phrase start':', '+phraseAt(tr,blend.ob,8).at+' bar(s) into a phrase')):'no blend');
    /* a frame is not held: JAM pressed in the intro holds the first section after it */
    const t2=composeTrack({seed:1208,camelot:5,bpm:125,energy:6,style:'tech house'}), first2=t2.sections.find(x=>!/^(intro|prelude|outro)$/.test(x.n));
    const d2=open(t2,12); d2.step=2*16; d2.barCache={bar:-1}; const SEEN2=[]; const SD2=stepDrums; stepDrums=function(X){ if(X.d===d2&&X.s===0&&state.jamOn) SEEN2.push(X.sec.n); return SD2.apply(this,arguments); };
    run(1); jam(); run(60); stepDrums=SD2; jam(); const n2=[...new Set(SEEN2)];
    must('2  pressed in the intro, it holds the first section after it', n2.length===1&&n2[0]===first2.n, n2.join(', ')+' (the intro is a frame; v1.489: "jam")'); }

  console.log('');
  console.log('3  JAM on a drums-only bridge');
  { const A=composeTrack({seed:3301,camelot:5,bpm:124,energy:5,style:'tech house'}), B=composeTrack({seed:3303,camelot:5,bpm:129,energy:5,style:'tech house'}), br=composeBridge(A,B);
    const d=open(br,13); B.status='queued'; state.catalog.push(B); state.afterBridge=B; d.step=4*16; d.barCache={bar:-1};
    run(1); jam(); let landed=null;
    run(400,{stop:()=>{ const p=decks[state.primary]; if(p&&p.track===B&&!state.inTransition&&!landed) landed=bar(p); return landed!=null&&bar(decks[state.primary])>=landed+24; }});
    must('3  the bridge keeps its 56 bars', br.totalBars===56, br.totalBars+' bars (v1.489: grown by 64, a jam of drums)');
    must('3  its successor is not shelved, and comes in after it', landed!=null&&B.status!=='shelved', landed!=null?'it came in and went live':'status '+B.status+' (v1.489: shelved by the press)');
    const held=landed!=null&&state.jamOn&&!state.queued&&!state.commissioning&&decks[state.primary].track===B;
    must('3  ...and the jam holds it', held, held?'24 bars on it is still the one playing, nothing cued':'the set moved on'); }

  console.log('');
  console.log('4  every cut lands on a phrase');
  { const R=composeTrack({seed:5150,camelot:8,bpm:124,energy:6,style:'tech house'}), B=composeTrack({seed:5151,camelot:8,bpm:124,energy:6,style:'tech house'});
    let b0=0; for(let b=16;b<R.totalBars-60;b++) if(phraseAt(R,b,8).first&&!phraseAt(R,b+1,8).first){ b0=b+1; break; }
    const rows=[];
    const at=(kind,fn)=>{ const d=open(R,17); d.step=b0*16+3; d.barCache={bar:-1}; state.reqQueue=[]; B.status='queued'; const sum=fn(d); flush();
      const c=d.track===R&&R._writtenBars!=null?R.totalBars:d.cutBar; rows.push({kind,sum,c,ok:c!=null&&phraseAt(R,c,8).first&&c>=sum&&c<=sum+7}); d.cutBar=null; R.totalBars=written(R); R._writtenBars=null; R._jam=null; };
    at('request',()=>{ EL('#reqGenre').value='tech house'; EL('#reqBtn').onclick(); return b0+40; });
    at('FORCE, a record cued',()=>{ state.queued=B; const len=Math.min(blendLenFor(R),R.totalBars-b0-1); EL('#forceBtn').onclick(); return b0+1+len; });
    at('FORCE, nothing cued',()=>{ EL('#forceBtn').onclick(); return b0+24; });
    at('FORCE pressed again',()=>{ state.queued=B; state.forcePending=true; state.forceTrack=R; EL('#forceBtn').onclick(); return b0+2; });
    at('a pasted code',()=>{ cueCodeTrack(parseTrackCode(trackCode(B))); return b0+40; });
    at('a favourite',()=>{ cueCodeTrack(parseTrackCode(trackCode(B)),true); return b0+16; });
    at('CLOSE',()=>{ EL('#closeBtn').onclick({}); return b0+34; });
    at('a jam\\u2019s release',d=>{ const W9=written(R); jam(); d.step=(W9+5)*16+3; R._writtenBars=W9; R.totalBars=W9+5+120; const sum=W9+5+blendCapFor(R)+16; jam(); return sum; });
    R.totalBars=written(R); R._writtenBars=null; R._jam=null;
    for(const r of rows) P('   '+r.kind+': the sum '+r.sum, r.c==null?'no cut':'cut at '+r.c+(r.c!=null&&phraseAt(R,r.c,8).first?' (a phrase start)':' ('+phraseAt(R,r.c,8).at+' bar(s) into a phrase)'));
    must('4  every cut on a phrase start, at most 7 bars on', rows.length===8&&rows.every(r=>r.ok), rows.filter(r=>r.ok).length+' of '+rows.length+' (v1.489: the sums themselves, from a bar a phrase in)'); }

  console.log('');
  console.log('5  a night with a hand on the buttons');
  { const op=composeTrack({camelot:8,bpm:124,energy:4,style:'deep minimal',seed:424242}); open(op,31); state.played=0; state.interludeDone=false;
    const H=[]; const M0=mixWinStart; mixWinStart=function(kind,oD,iD,len,ob){ if(kind==='blend') H.push({cut:oD.cutBar!=null||(oD.track&&oD.track._writtenBars!=null),first:phraseAt(oD.track,ob,8).first,t:AC.currentTime}); return M0.apply(this,arguments); };
    const R9=mulberry32(77); let nextAct=AC.currentTime+150, jamOff=null; const kinds=['request','force','code','fav','jam']; let ki=0;
    run(40*60,{each:k=>{ if(k%40) return; const now=AC.currentTime;
      if(jamOff!=null&&now>=jamOff){ jam(); jamOff=null; nextAct=now+150; return; }
      if(jamOff==null&&now>=nextAct&&!state.inTransition&&!state.slamPending&&!state.jamOn){ const d=decks[state.primary]; if(!d||!d.playing||!d.track||bar(d)<8||d.track.interlude||d.track.bridge){ nextAct=now+10; return; }
        const kind=kinds[(ki++)%kinds.length];
        if(kind==='request'){ EL('#reqGenre').value='tech house'; EL('#reqBtn').onclick(); }
        else if(kind==='force') EL('#forceBtn').onclick();
        else if(kind==='code'||kind==='fav'){ const t9=composeTrack({style:'deep minimal',bpm:Math.round(transport.targetBpm),camelot:8,energy:5,seed:(R9()*2**31)|0}); cueCodeTrack(parseTrackCode(trackCode(t9)),kind==='fav'); }
        else { jam(); jamOff=now+60+R9()*60; }
        nextAct=now+200+R9()*120; } }});
    mixWinStart=M0;
    const cut=H.filter(h=>h.cut), on=cut.filter(h=>h.first);
    const said=LOG.filter(x=>/mix-in/.test(x[1])), honest=said.length===H.length&&said.every((x,i)=>/phrase-aligned/.test(x[1])===H[i].first);
    must('5  every handover after a cut starts on the outgoing\\u2019s phrase', cut.length>=5&&on.length===cut.length, on.length+' of '+cut.length+' after a cut; '+H.filter(h=>!h.cut&&h.first).length+' of '+H.filter(h=>!h.cut).length+' uncut (v1.489: 14 of 37 after a cut)');
    must('5  and "phrase-aligned" is said only of those that are', honest, said.length+' mix-in line(s), '+said.filter(x=>/phrase-aligned/.test(x[1])).length+' saying it, '+H.filter(h=>h.first).length+' on a phrase'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
