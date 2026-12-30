require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.497 -- THE DRUMS MOVE THROUGH THE WHOLE OF A REOPENING (GROOVE_DRUMS). The whole-groove filter takes the drums'
   lowpass with its value to the power 1.25, and the lowpass stops at 900 Hz -- which it reached at .091, a sixth of the
   way (in octaves) up from the groove filter's deepest, .06: closed all the way, the drums sat at their floor while the
   move went on, and the first sixth of a full reopening opened the chords and the pad and left the drums where they
   were. Now, below twice their floor (1.8 kHz), the drums' share bends to meet the floor at the groove filter's floor.
     1  the drums' lowpass against the groove filter: rising at every step of its range, 900 Hz at its deepest, the
        same as before from 1.8 kHz up, with no step at the bend;
     2  a full reopening as it plays, 24 bars from .06 to open, through the scheduler: the drums' lowpass written on
        each bar's first step rises on every bar (v1.496: flat at 900 Hz for its first bars);
     3  the chords', the pad's and the arp's filters are as they were;
     4  off (GROOVE_DRUMS.reach false): v1.496's, to the hertz.
   Sections 1 and 2 fail on v1.496. */
global.mkParam=function mkParam(k){ const o={name:k,v0:0,ev:[]};
  const now=()=>(global.AC&&AC.currentTime)||0;
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); o.ev.push([m].concat(a)); if(o.ev.length>2000) o.ev.splice(0,500); return o; };
  Object.defineProperty(o,'value',{get(){ const e=o.ev.filter(x=>x[0]==='setValueAtTime').pop(); return e?e[1]:o.v0; },set(x){ o.ev.push(['setValueAtTime',+x,now()]); },enumerable:true});
  return o; };
global.__IV=[]; global.setInterval=(f,ms)=>{ __IV.push({f,ms:ms||0,acc:0}); return __IV.length; }; global.clearInterval=()=>{};
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); CT=()=>AC.currentTime; initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(74)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } }
    for(const I of __IV){ I.acc+=25; if(I.acc>=I.ms){ I.acc=0; try{ I.f(); }catch(e){} } } };
  const run=(secs)=>{ const n=Math.round(secs/.025); for(let k=0;k<n;k++){ AC.currentTime+=.025; try{ tick(); }catch(e){} drain(); if(k%40===39) fireEnded(); } };
  let FORCE=null; { const mmv=musicMotionValue; musicMotionValue=function(t,b,k){ if(FORCE){ const v=FORCE(b,k); if(v!=null) return v; } return mmv.apply(this,arguments); }; }
  const tr=composeTrack({seed:4471,style:'tech house',camelot:8,bpm:126,energy:6});
  const gMin=MOTION_KINDS.grooveFilter.play[0], fOf=(g,o)=>{ FORCE=(b,k)=>k==='grooveFilter'?g:(k==='drumLow'||k==='arpFilter')?1:null; const r=grooveLps(tr,8); FORCE=null; return o?r[o]:r.perc.f; };
  const old=g=>lpOpen(Math.max(900,Math.min(18000,Math.max(1600*Math.pow(g,1.25),18000*Math.pow(g,1.25)))));   /* v1.496's, with the drum lowpass at rest (open is the open corner) */
  const oct=n=>Array.from({length:n+1},(_,i)=>gMin*Math.pow(1/gMin,i/n));

  console.log('1  the drums\\u2019 lowpass against the groove filter');
  { const G=oct(200), F=G.map(g=>fOf(g)), rise=F.every((f,i)=>i===0||f>F[i-1]||F[i-1]>=18000);
    must('1  rising at every step of its range', rise, F.length+' steps from '+gMin+' to 1: '+Math.round(F[0])+' Hz to '+Math.round(F[F.length-1])+' Hz');
    must('1  900 Hz at its deepest', Math.abs(fOf(gMin)-900)<1e-6, Math.round(fOf(gMin))+' Hz at '+gMin);
    const gK=Math.pow(2*900/18000,1/1.25), above=G.filter(g=>g>=gK);
    must('1  as before from twice the floor up', above.every(g=>Math.abs(fOf(g)-old(g))<1e-6), above.length+' steps from '+gK.toFixed(4)+' up identical to v1.496');
    const jump=Math.abs(fOf(gK*(1-1e-7))-fOf(gK*(1+1e-7)));
    must('1  ...with no step at the bend', jump<.01, 'the two sides of '+gK.toFixed(4)+' differ by '+jump.toFixed(5)+' Hz');
    const g0=Math.pow(900/18000,1/1.25), d6=Math.log2(fOf(g0)/fOf(gMin)), d6o=Math.log2(old(g0)/old(gMin)), part=Math.log(g0/gMin)/Math.log(1/gMin);
    must('1  the first part of a reopening moves the drums', d6>.3&&Math.abs(d6o)<1e-9, 'from '+gMin+' to '+g0.toFixed(3)+' ('+Math.round(part*100)+'% of it, in octaves): '+d6.toFixed(2)+' octave(s) up (v1.496: '+d6o.toFixed(2)+')'); }

  console.log('');
  console.log('2  a full reopening as it plays, through the scheduler');
  { const ofB=b=>gMin*Math.pow(1/gMin,Math.max(0,Math.min(1,(b-8)/24)));   /* bars 8-32: .06 up to 1, straight in octaves */
    decks[0]=mkDeck(0); decks[1]=mkDeck(1); for(const d of decks) deckSleep(d,NOW());
    Object.assign(state,{inTransition:false,queued:null,slamPending:null,afterBridge:null,commissioning:true,primary:0,closing:false,nightOver:false,jamOn:false,heavyTask:0});
    transport.startedAt=NOW()-600; transport.running=true; transport.bpm=transport.targetBpm=tr.bpm; tr.status='queued'; state.catalog.push(tr);
    loadDeck(0,tr); const d=decks[0]; d.audio.g.gain.setTargetAtTime(.9,NOW(),.3); d.xGain=1; d.step=8*16; d.barCache={bar:-1}; transport.nextT=NOW()+.1;
    FORCE=(b,k)=>k==='grooveFilter'?ofB(b):(k==='drumLow')?1:null;
    const p=d.audio.percLp.frequency, n0=p.ev.length; run(24*16*15/tr.bpm+1); FORCE=null;
    const W=p.ev.slice(n0).filter(e=>e[0]==='setTargetAtTime'), bars=W.length, ups=W.filter((e,i)=>i>0&&e[1]>W[i-1][1]).length, first=W.slice(0,6).map(e=>Math.round(e[1]));
    const oldFirst=Array.from({length:6},(_,i)=>Math.round(old(ofB(8+i))));
    must('2  the drums\\u2019 lowpass rises on every bar of it', bars>=22&&ups===bars-1, bars+' bars written, '+ups+' of '+(bars-1)+' rising; the first six '+first.join(', ')+' Hz (v1.496: '+oldFirst.join(', ')+')'); }

  console.log('');
  console.log('3  the other filters the groove filter rides');
  { const G=oct(40); let same=true; for(const g of G){ GROOVE_DRUMS.reach=true; const a=fOf(g,'arp').f, pa=(FORCE=(b,k)=>k==='grooveFilter'?g:null, padLpTarget(tr,8,0)); FORCE=null;
      GROOVE_DRUMS.reach=false; const b=fOf(g,'arp').f, pb=(FORCE=(b2,k)=>k==='grooveFilter'?g:null, padLpTarget(tr,8,0)); FORCE=null; if(a!==b||(tr.pad&&pa!==pb)) same=false; }
    GROOVE_DRUMS.reach=true;
    must('3  the arp\\u2019s and the modular\\u2019s, and the pad\\u2019s, as they were', same, 'over '+G.length+' steps, with the bend and without'); }

  console.log('');
  console.log('4  off');
  { GROOVE_DRUMS.reach=false; const G=oct(200), off=G.every(g=>Math.abs(fOf(g)-old(g))<1e-6), flat=G.filter(g=>fOf(g)===900).length; GROOVE_DRUMS.reach=true;
    must('4  GROOVE_DRUMS.reach false: v1.496\\u2019s, to the hertz', off, flat+' of '+G.length+' steps at the 900 Hz floor, as before'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
