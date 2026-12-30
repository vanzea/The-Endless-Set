/* v1.370 -- the tempo-synced delay lines are SET at load, at the record's
   own tempo, so the first bar's glide finds nothing to do and the echoes of
   a set's first seconds no longer sweep and settle. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
const PLOG=new Map();
/* this suite's own param mock: it logs every automation call */
function mkParam(){ const o={value:0,log:[]}; const rec=(m,v,t)=>{ o.log.push([m,v,t]); if(v!==undefined&&m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime') o.value=v; };
  o.setValueAtTime=(v,t)=>rec('setValueAtTime',v,t); o.linearRampToValueAtTime=(v,t)=>rec('linearRampToValueAtTime',v,t); o.exponentialRampToValueAtTime=(v,t)=>rec('exponentialRampToValueAtTime',v,t);
  o.setTargetAtTime=(v,t,c)=>rec('setTargetAtTime',v,t); o.cancelScheduledValues=t=>rec('cancelScheduledValues',undefined,t); o.cancelAndHoldAtTime=t=>rec('cancelAndHoldAtTime',undefined,t); o.setValueCurveAtTime=()=>{};
  return o; }
global.mkParam=mkParam;


eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  global.setTimeout=()=>0;
  initAudio(); initMeters();
  decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const A=decks[0].audio;
  P('pad ping-pong as built', A.padPP.L.delayTime.value.toFixed(3)+' s');
  P('perc slap as built', A.pDl.delayTime.value.toFixed(3)+' s');
  /* a record that uses every line */
  let tr=null; const styles=Object.keys(STYLES);
  for(let i=0;i<styles.length&&!tr;i++){ const t=composeTrack({camelot:5,bpm:124,energy:6,style:styles[i]}); if(t.pad&&t.arp&&t.voice&&t.voice.pfx) tr=t; }
  must('found a record with a pad, an arp and a perc send', !!tr, tr&&tr.genre);
  transport.bpm=118; transport.targetBpm=118;   // the transport is NOT at the record's tempo yet
  AC.currentTime=3; transport.nextT=3.1;
  loadDeck(0,tr);
  const bt=60/tr.bpm;
  const last=p=>p.log.filter(x=>x[0]!=='cancelScheduledValues').slice(-1)[0];
  const isSet=(p,v)=>{ const l=last(p); return l&&l[0]==='setValueAtTime'&&Math.abs(l[1]-v)<1e-6&&Math.abs(l[2]-3)<1e-9; };
  must('the pad line is set outright at load, at the record tempo', isSet(A.padPP.L.delayTime,bt*.75), JSON.stringify(last(A.padPP.L.delayTime)));
  must('and its right side', isSet(A.padPP.R.delayTime,bt*.75));
  must('the arp echo too', isSet(A.aDl.delayTime,bt*tr.arp.dl), JSON.stringify(last(A.aDl.delayTime)));
  must('the perc slap too', isSet(A.pDl.delayTime,bt*tr.voice.pfx.dlBeats), JSON.stringify(last(A.pDl.delayTime)));
  must('the chord dub line too', isSet(A.cpp.L.delayTime,bt*1.5), JSON.stringify(last(A.cpp.L.delayTime)));
  must('nothing was left gliding from the construction default',
       [A.padPP.L,A.aDl,A.pDl,A.cpp.L].every(x=>last(x.delayTime)[0]==='setValueAtTime'));
  must('the value written is the record tempo, not the transport tempo', Math.abs(A.padPP.L.delayTime.value-bt*.75)<1e-6&&Math.abs(A.padPP.L.delayTime.value-60/118*.75)>1e-3);
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
