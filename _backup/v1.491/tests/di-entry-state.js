require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- A RECORD ARRIVES AS ITSELF (review-v1.488.md, H8). The chord bus, pad, drum, arp and modular lowpasses, the
   chord and arp levels and the echo guard's gains are written per bar with 0.6-0.9 s glides, the trim at a load with a
   0.3 s one, and nothing set them when a record loaded: a deck started its next record from where the last one had left
   it. A blend hides that under its fader; a slam and a double drop enter at full level -- and since v1.489 the trim
   sits after the record's chain, so a trim still gliding at the drop is heard in full. The review measured a slam's
   chord lowpass at 6.9 kHz at the drop against the 2.1 kHz its bar asked for, 3.4 kHz a second later; and a record
   with no motion plan (an old code) kept the last record's chord and arp levels for its whole length.
   A night through the real scheduler (the opener of seed 4, then the records the DJ commissions): the first record
   plays out on deck A, the second blends in on deck B, and the third is slammed -- onto deck A, which still holds the
   first record's settings (v1.489 here: its chord lowpass at 1.4 kHz on the drop against the 3.0 its bar writes, 2.5 a
   second later; its pad's 1.8 against 2.8; its trim 0.4 dB off). Read at the drop, each against what its bar writes:
     1  the chord bus lowpass, the drum, arp and modular lowpasses and the pad's are AT their target on the drop, and
        still there a second later (no glide from the first record's);
     2  the chord level, the echo guard's gains and the trim the same;
     3  a double drop the same, on the deck it lands on (v1.489: a fresh deck's 3 kHz against its bar's 2.5);
     4  a record with no motion plan does not keep the last record's chord and arp levels: it plays at its own. */
global.mkParam=function mkParam(k){ const o={name:k,v0:0,ev:[]};   /* every automation call kept, so a value can be read back at any time */
  const now=()=>(global.AC&&AC.currentTime)||0;
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); o.ev.push([m].concat(a)); if(o.ev.length>600) o.ev.splice(0,200); return o; };
  Object.defineProperty(o,'value',{get(){ return valAt(o,now()); },set(x){ o.ev.push(['setValueAtTime',+x,now()]); },enumerable:true});
  return o; };
/* the value an AudioParam has at time T: the calls in the order they were made, each cancel dropping what it covers */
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
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } }
    for(const I of __IV){ I.acc+=25; if(I.acc>=I.ms){ I.acc=0; try{ I.f(); }catch(e){} } } };
  const run=(secs,o)=>{ o=o||{}; const n=Math.round(secs/.025); for(let k=0;k<n;k++){ AC.currentTime+=.025; try{ tick(); }catch(e){} drain(); if(k%40===39) fireEnded(); if(o.stop&&o.stop()) return true; } return false; };
  /* the first bar each record plays on its deck, and when */
  const FIRST=new Map(); { const ob=onBar; onBar=function(d,bar,when){ if(d&&d.track&&!FIRST.has(d.track)) FIRST.set(d.track,{d,bar,when}); return ob.apply(this,arguments); }; }
  const open=()=>{ decks[0]=mkDeck(0); decks[1]=mkDeck(1); for(const d of decks) deckSleep(d,NOW());
    Object.assign(state,{inTransition:false,queued:null,slamPending:null,afterBridge:null,commissioning:false,preMatch:false,closing:false,nightOver:false,jamOn:false,loopOn:false,jamState:null,primary:0});
    seedRender(4); state.personaIdx=0; state.personaRun=0; state.personaLen=4; AC.currentTime+=1; LOG.length=0;
    transport.startedAt=NOW(); transport.running=true; state.curStyle='deep minimal'; state.lastJump=NOW(); state.nightMotif=[0,3,7,10]; state.lastNightQuote=NOW();
    const tr=composeTrack({camelot:8,bpm:124,energy:4,style:state.curStyle,speechBoost:true}); tr.status='queued'; state.catalog.push(tr);
    transport.bpm=transport.targetBpm=tr.bpm; loadDeck(0,tr); decks[0].audio.g.gain.setTargetAtTime(.9,NOW(),.3); decks[0].xGain=1; transport.nextT=NOW()+.1; return tr; };
  /* the target a bar's own writer gives a parameter at the bar's first step: its setTargetAtTime at that time */
  const target=(p,t)=>{ let v=null; for(const e of p.ev) if(e[0]==='setTargetAtTime'&&Math.abs(e[2]-t)<1e-6) v=e[1]; return v; };
  const near=(a,b,tol)=>a!=null&&b!=null&&Math.abs(a-b)<=tol*Math.max(1e-6,Math.abs(b));
  const show=v=>v==null?'-':(Math.abs(v)>=100?Math.round(v)+'':v.toFixed(3));
  const check=(label,d,t,list)=>{ let ok=true; const said=[];
    for(const [nm,p,tol] of list){ if(!p) continue; const want=target(p,t); if(want==null) continue; const at=valAt(p,t+.001), later=valAt(p,t+1);
      const good=near(at,want,tol)&&near(later,want,tol); if(!good) ok=false; said.push(nm+' '+show(at)+(good?'':' (wants '+show(want)+', '+show(later)+' a second on)')); }
    must(label,ok&&said.length>0,said.join('; ')); };
  const lp=d=>{ const A=d.audio; return [['chord lowpass',A.cLp&&A.cLp.frequency,.01],['drum lowpass',A.percLp&&A.percLp.frequency,.01],['arp lowpass',A.aLp&&A.aLp.frequency,.01],['modular lowpass',A.mLp&&A.mLp.frequency,.01],['pad lowpass',A.padLp&&A.padLp.frequency,.02]]; };
  const lv=d=>{ const A=d.audio; return [['chord level',A.cMk&&A.cMk.gain,.01],['arp level',A.aBus&&A.aBus.gain,.01]]; };

  console.log('1  a slam onto the deck the first record played on');
  let slamTr=null, slamD=null, slamT=null;
  { const tr1=open(); run(1200,{stop:()=>!!state.queued});
    run(1200,{stop:()=>state.inTransition}); run(1200,{stop:()=>!state.inTransition});   /* the second record blends in on deck B */
    run(1200,{stop:()=>!!state.queued}); const q=state.queued; if(q){ q.slam=true; q.ddrop=false; }
    run(1200,{stop:()=>!!(q&&FIRST.has(q))}); run(8);
    const F=q&&FIRST.get(q); slamTr=q; slamD=F&&F.d; slamT=F&&F.when;
    must('1  the slam drops onto the first record\\u2019s deck', !!F&&F.d===decks[0]&&decks[0].track===q&&LOG.some(x=>/SLAM \\u2014/.test(x[1])), F?('deck '+(F.d.i?'B':'A')+', bar '+F.bar+' of '+q.genre+' at '+F.when.toFixed(1)+' s'):'no slam reached');
    if(F){ check('1  its filters are its own at the drop, and stay there',F.d,F.when,lp(F.d));
      const A=F.d.audio, tw=(q.gainTrim||1)*Math.pow(10,(q._earBias||0)/20)*(q._earMul||1), tAt=valAt(A.trim.gain,F.when);
      check('2  its chord and arp levels, its echo guard',F.d,F.when,lv(F.d).concat([['echo guard in',A.cEchoPre&&A.cEchoPre.gain,.01],['echo guard out',A.cEchoPost&&A.cEchoPost.gain,.01]]));
      must('2  and its trim, from the first sample of the drop', near(tAt,tw,.005), 'trim '+show(tAt)+' at the drop against its own '+show(tw)+' (v1.489: a 0.3 s glide from the load)'); } }

  console.log('');
  console.log('3  a double drop');
  { open(); run(1200,{stop:()=>!!state.queued}); const q=state.queued; if(q){ q.slam=false; q.ddrop=true; if(!(q.ddropBar>0)) q.ddropBar=dropBarFor(q); }
    run(1200,{stop:()=>!!(q&&FIRST.has(q))}); run(8); const F=q&&FIRST.get(q);
    must('3  the double drop lands', !!F&&LOG.some(x=>/DOUBLE DROP/.test(x[1])), F?('deck '+(F.d.i?'B':'A')+', bar '+F.bar):'none');
    if(F) check('3  its filters and levels are its own at the drop',F.d,F.when,lp(F.d).concat(lv(F.d))); }

  console.log('');
  console.log('4  a record with no motion plan');
  { open(); const d=decks[1], A=d.audio, t0=NOW();
    A.cMk.gain.setValueAtTime(A.cMk.base*.3,t0); A.aBus.gain.setValueAtTime(.4,t0);   /* the last record left a level move at x0.3 on the chords and x0.4 on the arp */
    let tr=null; for(let i=0;i<200&&!tr;i++){ const t9=composeTrack({seed:(i*2654435761+31)>>>0,style:'deep minimal',camelot:8,bpm:124,energy:5}); if(t9.arp&&t9.chords.length&&t9.music&&t9.music.motion) tr=t9; }
    if(tr){ delete tr.music.motion; loadDeck(1,tr); d.xGain=0; run(12); }
    const c=valAt(A.cMk.gain,NOW()), a=valAt(A.aBus.gain,NOW());
    must('4  it plays at its own chord level', !!tr&&near(c,A.cMk.base,.001), tr?('x'+(c/A.cMk.base).toFixed(2)+' (v1.489: the x0.30 the last record left)'):'no record found');
    must('4  ...and its own arp level', !!tr&&near(a,1,.001), tr?('x'+a.toFixed(2)+' (v1.489: x0.40)'):'-'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
