require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.502 -- A REQUEST AFTER FORCE, FORCE LEAVES TIME FOR ITS RECORD (review-v1.499.md, 2.5).
   FORCE twice cuts the playing record two bars out for the record that was cued. A REQUEST then shelves that record and
   commissions its own, which takes more than two bars: it landed after the playing one ended, and both decks were silent
   for about a second, until the watchdog dropped it in, with no slam and no cymbal.
     1  FORCE, FORCE, REQUEST: the cut that was a phrase (under eight bars) out is a phrase start at least 20 bars out (what FORCE does with
        nothing cued), the cued record is shelved, and the log says the record is next
     2  the controls: a REQUEST alone cuts at +40 as before; a REQUEST with a cued record and the playing one far from
        its end leaves the cut where it was; a REQUEST when the cued record is a slam leaves it alone
     3  through the scheduler: the record plays on past the old cut
   Fails on v1.501 (1: the cut stays two bars out; 3: a gap). */
global.__IV=[]; global.setInterval=(f,ms)=>{ __IV.push({f,ms:ms||0,acc:0}); return __IV.length; }; global.clearInterval=()=>{};
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){ LOG.push(String(m).replace(/<[^>]*>/g,'')); }; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); CT=()=>AC.currentTime; initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(72)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const R=composeTrack({seed:5150,camelot:8,bpm:124,energy:6,style:'tech house'}), B=composeTrack({seed:5151,camelot:8,bpm:124,energy:6,style:'tech house'});
  let b0=0; for(let b=16;b<R.totalBars-60;b++) if(phraseAt(R,b,8).first&&!phraseAt(R,b+1,8).first){ b0=b+1; break; }
  const open=()=>{ const d=decks[0]=mkDeck(0); decks[1]=mkDeck(1); d.track=R; d.playing=true; d.xGain=1; d.cutBar=null; state.primary=0; state.inTransition=false; transport.running=true; transport.bpm=R.bpm;
    d.step=b0*16+3; d.barCache={bar:-1}; state.reqQueue=[]; state.queued=null; state.forcePending=false; state.forceTrack=null; state.afterBridge=null; state.commissioning=false; state.reqShelve=false; B.status='queued'; LOG.length=0; return d; };
  const bar=d=>Math.floor(d.step/16);
  const setReq=()=>{ EL('#reqGenre').value='tech house'; EL('#reqBtn').onclick(); };

  console.log('1  FORCE, FORCE, REQUEST');
  { const d=open(); state.queued=B; EL('#forceBtn').onclick(); EL('#forceBtn').onclick();
    const c2=endBars(R)-bar(d); setReq(); const c3=endBars(R)-bar(d);
    must('1  after two FORCEs the cut is under eight bars out (the premise: the next phrase)', c2<8, c2+' bars');
    must('1  after the REQUEST it is a phrase start 20 or more bars out', c3>=20&&phraseAt(R,endBars(R),8).first, c3+' bars out, '+(phraseAt(R,endBars(R),8).first?'a phrase start':'mid-phrase'));
    must('1  the cued record is shelved, the request is next', B.status==='shelved'&&state.queued===null&&LOG.some(m=>/request: tech house/.test(m)), B.status);
    d.cutBar=null; }

  console.log('');
  console.log('2  the controls');
  { let d=open(); setReq(); const a=endBars(R)-bar(d);
    must('2  a REQUEST alone cuts forty bars on, on a phrase (as before)', a>=40&&a<=47&&phraseAt(R,endBars(R),8).first, a+' bars');
    d.cutBar=null; d=open(); state.queued=B; setReq(); const b=endBars(R)-bar(d);
    must('2  a cued record and the playing one far from its end: forty bars, as before', b>=40&&b<=47, b+' bars');
    d.cutBar=null; d=open(); state.queued=Object.assign({},B,{slam:true,name:'slam'}); d.cutBar=bar(d)+3; setReq(); const c=endBars(R)-bar(d);
    must('2  a cued slam is not shelved and the cut stays', c<=4&&!!state.queued&&state.queued.slam, c+' bars out'); d.cutBar=null; }

  console.log('');
  console.log('3  the scheduler: the record plays on past the old cut');
  { const d=open(); state.queued=B; B.status='queued'; EL('#forceBtn').onclick(); EL('#forceBtn').onclick(); setReq();
    const ended=endBars(R); let steps=0, thr=0; const was=state._schedErrs?JSON.stringify(state._schedErrs):'';
    for(let k=0;k<Math.round(60/.025)&&bar(d)<ended+1;k++){ AC.currentTime+=.025; try{ tick(); }catch(e){ thr++; } steps++; }
    must('3  the record plays on past the old cut without ending', bar(d)>=b0+8&&thr===0, 'reached bar '+bar(d)+' of the cut at '+ended+' ('+(ended-b0)+' bars on)');
    d.cutBar=null; }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
