require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.489 -- THE EARS HEAR THE RECORD, NOT ITS PRELUDE (review-v1.488.md, H21; with the second of its ten). About 70% of
   nights open on sixteen bars of the ambient bed alone, 20-25 LUFS down, and the ears' set average started there: the
   records after it each took the full -3 dB "too hot" correction. Until v1.489 the trim sat before the record's chain
   and a correction landed as about 1 dB; it lands in full now (tests/sound/so-mixer-after-chain.js), so the ears read
   only bars with the kick and the bass in them, and start their window afresh when a deck is left alone. The master
   meter is stood in for by analysers that read a set level, and the night is played through meterLUFS:
     1  an opener whose 16-bar prelude reads -24 LUFS and whose body reads -12: the ears hear -12, and the set's
        average starts there;
     2  the next record at the same -12 is left alone (v1.488: trimmed 3 dB down as "hot");
     3  the window starts afresh the moment a deck is left alone after a blend. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){ LOG.push(String(m).replace(/<[^>]*>/g,'')); }; clog=function(){};
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(62)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  /* the master meter: a constant level, in LUFS, read the way meterLUFS reads it */
  let LEVEL=-12; const amp=()=>Math.sqrt(Math.pow(10,(LEVEL+.691)/10)/2);   // two channels alike: BS.1770 sums them
  const an={getFloatTimeDomainData(a){ const x=amp(); for(let i=0;i<a.length;i++) a[i]=(i%2?x:-x); }};
  LUFS={anL:an,anR:an,pkL:an,pkR:an,data:new Float32Array(2048),dataR:new Float32Array(2048),blk:[],st:[],hist:[],peak:0,lastAt:0};
  specA={};   // the spectrum tap's sub-heavy allowance is not what is tested here
  transport.running=true; state.inTransition=false; state.slamPending=null; state.loudAvg=null; state.gainBias=0; state.primary=0;
  const opener=composeTrack({seed:1234567,style:'deep minimal',camelot:8,bpm:124,energy:5});
  opener.sections.unshift({n:'prelude',b:16,m:{k:0,h:0,o:0,c:0,p:0,bs:0,ch:1},e:1,f:.4}); opener.totalBars+=16;
  const lv=(tr,bar)=>{ const sc=sectionAt(tr,bar); return (sc&&sc.m&&sc.m.k&&sc.m.bs)?-12:-24; };
  const play=(tr,bars)=>{ const d=decks[0]; loadDeck(0,tr); d.playing=true; d.xGain=1; decks[1].playing=false;
    const spb=60/tr.bpm*4; for(let t=0;t<bars*spb;t+=.1){ AC.currentTime+=.1; d.step=Math.floor(t/spb*16); LEVEL=lv(tr,Math.floor(d.step/16)); meterLUFS(); } return d; };

  console.log('1  an opener with a quiet prelude');
  { play(opener,40); const E=opener._ear, mean=E&&E.n?E.sum/E.n:NaN;
    must('1  the ears hear the record\\u2019s body', Math.abs(mean+12)<.6, (E?E.n:0)+' readings, '+(isFinite(mean)?mean.toFixed(1):'none')+' LUFS (the prelude reads -24; v1.488 heard it)');
    must('1  ... and the set\\u2019s average starts there', state.loudAvg!=null&&Math.abs(state.loudAvg+12)<.6, 'at '+(state.loudAvg==null?'nothing':state.loudAvg.toFixed(1))+' LUFS'); }

  console.log('');
  console.log('2  the next record, as loud');
  { const nx=composeTrack({seed:7654321,style:'deep minimal',camelot:9,bpm:124,energy:5}); LOG.length=0; play(nx,40);
    const hot=LOG.filter(m=>/ears:/.test(m));
    must('2  is left as it is', !hot.length&&!(nx._earMul&&Math.abs(20*Math.log10(nx._earMul))>=.7), hot.length?hot[0]:'no correction (v1.488: 3 dB down, "hot")'); }

  console.log('');
  console.log('3  a deck left alone after a blend');
  { const d=decks[0], o=decks[1]; o.playing=true; o.xGain=.6; LEVEL=-12; for(let k=0;k<20;k++){ AC.currentTime+=.1; meterLUFS(); }
    const before=LUFS.st.length; o.playing=false; AC.currentTime+=.1; meterLUFS();
    must('3  the window starts afresh', before>=10&&LUFS.st.length<=1, before+' readings of the blend, then '+LUFS.st.length); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
