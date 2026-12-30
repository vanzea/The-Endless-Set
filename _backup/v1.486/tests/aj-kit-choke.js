/* v1.395 -- EVERY SAMPLED KIT ROLE IS ONE INSTRUMENT.
   Reported by ear: "the PERC track sounds weird" on a deep minimal record
   whose kit drew Noise_Analog_RW_3.wav for perc -- 1.703 s against a median
   perc one-shot of 0.125 s, so at 124 BPM each hit ran most of a 1.94 s bar
   and stacked on the one before it. v1.238 had diagnosed exactly this for
   hats and choked them; perc, snare, clap and kick were left open. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* this suite's own param mock: it logs the set and target calls */
function mkParam(){ const o={value:0,log:[],setValueAtTime(v){o.log.push(['set',v]);o.value=v;},linearRampToValueAtTime(v){o.value=v;},exponentialRampToValueAtTime(v){o.value=v;},setTargetAtTime(v){o.log.push(['tgt',v]);o.value=v;},cancelScheduledValues(){},cancelAndHoldAtTime(){}}; return o; }
global.mkParam=mkParam;


eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(52)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0);
  const d=decks[0];
  /* a kit whose every role is a LONG sample, the shape that caused the report */
  const longBuf=()=>{ const b=mkBuf(1,Math.round(44100*1.7),44100); b._kn=1; return b; };
  d.kit={kick:longBuf(),snare:longBuf(),clap:longBuf(),perc:longBuf(),hat:longBuf(),oh:longBuf(),crash:longBuf()};
  d.kitVoice=null;
  const gainsOf=()=>{};
  const hit=(role,t)=>{ const before=id; const ok=playKitHit(d,role,decks[0].audio.pIn,t,.8,0);
    return {ok,slot:d.kitVoice&&Object.keys(d.kitVoice)}; };
  console.log('one instrument per role');
  ['kick','snare','clap','perc','hat','oh'].forEach(role=>{
    d.kitVoice=null;
    hit(role,1);
    const first=d.kitVoice&&d.kitVoice[role==='oh'?'hat':role];
    must('a '+role+' hit claims a choke slot', !!first, first?'slot '+(role==='oh'?'hat':role):'NONE');
    hit(role,1.25);
    const g=first&&first.g;
    const log=g&&g.gain&&g.gain.log;
    must('  and the next one chokes it', !!(log&&log.some(e=>e[0]==='tgt'&&e[1]<=.001)),
         log?JSON.stringify(log.slice(-2)):'no envelope recorded');
  });
  console.log('');
  console.log('hat and oh share one slot, which is the 909 behaviour');
  d.kitVoice=null;
  hit('oh',1);
  const openHat=d.kitVoice.hat;
  hit('hat',1.2);
  must('a closed hat chokes a ringing open hat',
       openHat&&openHat.g.gain.log.some(e=>e[0]==='tgt'&&e[1]<=.001));
  must('and they did not take two slots', Object.keys(d.kitVoice).length===1, Object.keys(d.kitVoice).join(','));
  console.log('');
  console.log('what must still be allowed to ring');
  { d.kitVoice=null; const c1=hit('crash',1), slot=d.kitVoice&&d.kitVoice.crash, c2=hit('crash',1.25);
    must('crash is not choked', c1.ok&&c2.ok&&!slot&&!(d.kitVoice&&d.kitVoice.crash), 'two crashes played, and neither claimed a slot: a crash rings, an 808 is a note'); }
  { d.kitVoice=null; hit('kick',1); const held=!!(d.kitVoice&&d.kitVoice.kick);
    loadDeck(0,composeTrack({camelot:4,bpm:124,energy:5,style:'tech house'}));
    must('and the deck resets the slots on load', held&&!d.kitVoice, 'a slot held before the load is gone after it'); }
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
