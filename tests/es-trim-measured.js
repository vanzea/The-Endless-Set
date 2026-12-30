require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.497 -- THE TRIM MEASURED AT THE FIRST PEAK (AUTO_GAIN_MEASURE; review-v1.488.md, S3). The estimate misses a record's
   first peak by 1.1 LU rms; a record, once queued, is now heard there by a copy of the engine and trimmed to what it
   measured. The copy itself cannot boot here (the harness has no page to clone), so a stand-in answers for it -- what
   is tested is everything around it, and tests/sound/ta-trim-measured.js renders the real thing:
     1  the page's meter is the tools' meter (lufsIntegrated against tools/lib/loudness.js, the calibration's);
     2  the trim the hearings ask for: one hearing through the master's typical slope, two through the slope between
        them -- the pair either side of the target where there is one -- within -6..+3 dB;
     3  the render it is measured by: from the first peak's first bar, up to sixteen bars of it, the loudness and not
        the audio back, the MOTION and PUMP knobs as they stand, the record as it is (a copy, its caches left behind);
     4  with no page to boot (the harness, the tests, the tools), nothing is asked and every trim is the estimate;
     5  a queued record is measured two seconds after it is asked for, heard again where it is off, and its trim is set
        before it loads; the scheduler's window is wide while each copy boots and schedules and narrow once it renders;
        through a master whose slope steepens as it comes down, a third hearing lands it;
     6  a record already on its deck glides to its measured trim while it is four bars or more short of its first
        peak and the ears have not trimmed it, and keeps its estimate otherwise; one on its deck that has not sounded
        yet is set, as a load sets it; and a measured trim carries none of the ears' learned bias;
     7  not measured: a bridge, the bench, an old code's record, a machine in ECO, a record shelved while it waited,
        and nothing with the switch off;
     8  a copy that fails, or hears silence, leaves the estimate, says so, and leaves the window narrow; three in a row
        and the night stops asking (a record the copy could not load the samples of, or whose render stumbled, does
        not count); a failure after a hearing trims from what was heard;
     9  one at a time, in the order asked;
    10  through the scheduler: the DJ's commission is measured while it is queued and loads at its measured trim;
    11  the copy's side: the render job hands back the loudness and the trim it played at, and no audio.
   Every section fails on v1.496, which had no measurement. */
const LZ=require('../tools/lib/loudness.js');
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
let FAKE=1.7e12; Date.now=()=>FAKE; global.performance.now=()=>FAKE;   /* the clock the measurement waits on, advanced with the mocked timers */
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[], CLOG=[]; djLog=function(m){ LOG.push([AC.currentTime,String(m).replace(/<[^>]*>/g,'')]); }; clog=function(m){ CLOG.push(String(m).replace(/<[^>]*>/g,'')); };
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); CT=()=>AC.currentTime; initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(74)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const drain=()=>{ FAKE+=25; for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } }
    for(const I of __IV){ I.acc+=25; if(I.acc>=I.ms){ I.acc=0; try{ I.f(); }catch(e){} } } };
  const micro=async()=>{ for(let i=0;i<16;i++) await null; };
  const wait=async ms=>{ for(let k=0;k<Math.round(ms/25);k++){ AC.currentTime+=.025; drain(); if(k%8===7) await micro(); } await micro(); };
  const runA=async(secs,o)=>{ o=o||{}; const n=Math.round(secs/.025); for(let k=0;k<n;k++){ AC.currentTime+=.025; try{ tick(); }catch(e){} drain(); if(k%40===39) fireEnded(); if(k%8===7) await micro(); if(o.stop&&o.stop()) return true; } return false; };
  const open=(tr,seed)=>{ decks[0]=mkDeck(0); decks[1]=mkDeck(1); for(const d of decks) deckSleep(d,NOW());
    Object.assign(state,{inTransition:false,queued:null,slamPending:null,afterBridge:null,commissioning:false,preMatch:false,closing:false,nightOver:false,jamOn:false,loopOn:false,jamState:null,primary:0,
      forcePending:false,reqQueue:[],retrySpec:null,mixWin:null,_schedErrs:{},played:6,interludeDone:true,closerDue:false,heavyTask:0,reqShelve:false});
    seedRender(seed||4); state.personaIdx=0; state.personaRun=0; state.personaLen=4; AC.currentTime+=1; LOG.length=0; Q.length=0;
    transport.startedAt=NOW()-600; transport.running=true; state.curStyle=tr.genre||'deep minimal'; state.lastJump=NOW(); state.nightMotif=[0,3,7,10]; state.lastNightQuote=NOW();
    tr.status='queued'; state.catalog.push(tr); transport.bpm=transport.targetBpm=tr.bpm; loadDeck(0,tr); decks[0].audio.g.gain.setTargetAtTime(.9,NOW(),.3); decks[0].xGain=1; transport.nextT=NOW()+.1; return decks[0]; };
  const M=AUTO_GAIN_MEASURE, A=AUTO_GAIN, LV=AUTO_GAIN_LIVE, dB=x=>20*Math.log10(x), f2=x=>(x>=0?'+':'')+x.toFixed(2);
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const rec=(i,st)=>composeTrack({seed:S9(i,97),style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:4+(i%5),producerIdx:i%5,personaIdx:i%4});
  /* a stand-in for the copy: what it was asked, how many at once, and an answer -- a record heard 'loud' LU over the
     target at its estimate, through a master that gives ST.curve(x) LU for x dB of trim off the estimate */
  const ST={asked:[],live:0,most:0,loud:1.6,fail:null,silent:false,heavy:[],slow:0,curve:null,warn:null,errs:null,failAt:null};
  const standIn=async(job,opt)=>{ ST.asked.push(job); ST.live++; ST.most=Math.max(ST.most,ST.live); ST.heavy.push(state.heavyTask);
    try{ await micro(); for(let i=0;i<ST.slow;i++) await micro(); if(opt&&opt.onRendering) opt.onRendering(); ST.heavy.push(state.heavyTask); await micro();
      if(ST.fail||(ST.failAt!=null&&ST.asked.length>ST.failAt)) throw new Error(ST.fail||'no answer');
      const atDb=dB(job.track.gainTrim||1), at0=dB(autoGainTrim(job.track)), x=atDb-at0;
      return {warnings:ST.warn||[],errors:ST.errs||[],metrics:{lufs:ST.silent?-Infinity:(A.target+ST.loud+(ST.curve?ST.curve(x):.5*x)),trimDb:atDb}}; }
    finally{ ST.live--; } };
  const reset=()=>{ LV.queue.length=0; LV.busy=false; LV.timer=null; LV.inflight.clear(); LV.fails=0; LV.broken=false; ST.asked.length=0; ST.heavy.length=0; ST.fail=null; ST.silent=false; ST.loud=1.6; ST.most=0; ST.slow=0; ST.curve=null; ST.warn=null; ST.errs=null; ST.failAt=null; ECO=false; M.on=true; M.via=standIn; state.heavyTask=0; CLOG.length=0; };
  const far=(st,salt)=>{ for(let i=0;i<80;i++){ const t=rec(i+(salt||0),st), Pk=autoGainSection(t); if(Pk&&Pk.at>=24) return t; } return null; };

  console.log('1  the page\\u2019s meter is the tools\\u2019 meter');
  { const sr=44100, mk=(n,f)=>{ const L=new Float32Array(n), R=new Float32Array(n); for(let i=0;i<n;i++){ const v=f(i/sr,i); L[i]=v[0]; R[i]=v[1]; } return [L,R]; };
    let s=1; const rnd=()=>{ s=(s*16807)%2147483647; return s/2147483647*2-1; };
    const sigs={
      'a 1 kHz tone at -20 dBFS':mk(5*sr,t=>{ const v=.1*Math.sin(2*Math.PI*1000*t); return [v,v]; }),
      'noise in bursts, the gates at work':mk(8*sr,t=>{ const on=(Math.floor(t*2)%3)!==2, v=on?.3*rnd():.001*rnd(); return [v,.7*v]; }),
      'a kick at 55 Hz, a hat on top':mk(6*sr,t=>{ const ph=t%.48, k=.8*Math.sin(2*Math.PI*55*ph)*Math.exp(-ph*9), h=(t%.24)<.02?.05*rnd():0; return [k+h,k-h]; })};
    for(const [nm,[L,R]] of Object.entries(sigs)){ const a=lufsIntegrated(L,R,sr), b=LZ.integrated(L,R,sr);
      must('1  '+nm, Number.isFinite(a)&&Math.abs(a-b)<.002, 'the page '+a.toFixed(3)+' LUFS, tools/lib/loudness.js '+b.toFixed(3)); }
    must('1  silence is silence, not a number', lufsIntegrated(new Float32Array(sr),new Float32Array(sr),sr)===-Infinity, String(lufsIntegrated(new Float32Array(sr),null,sr))); }

  console.log('');
  console.log('2  the trim the hearings ask for');
  { const T=A.target, h=(lu,at)=>({L:T+lu,at}), near=(a,b)=>a!=null&&Math.abs(a-b)<1e-9;
    const one=autoGainSolveDb([h(1,0)]);
    must('2  one hearing: through the master\u2019s typical slope', near(one,-1/M.slope), '1 LU loud at 0 dB -> '+f2(one)+' dB (slope '+M.slope+')');
    const two=autoGainSolveDb([h(1.5,-1.3),h(.4,-4.3)]), s2=(.4-1.5)/(-4.3+1.3);
    must('2  two on one side: through the slope between them, from the nearer', near(two,-4.3-.4/s2), f2(two)+' dB (the slope '+s2.toFixed(3)+')');
    const H3=[h(1.51,-1.3),h(.36,-4.31),h(-.24,-5.27)], three=autoGainSolveDb(H3), s3=(.36+.24)/(-4.31+5.27);
    must('2  three: between the two either side of the target', near(three,-5.27+.24/s3)&&autoGainBracketed(H3)&&!autoGainBracketed(H3.slice(0,2)), f2(three)+' dB (the slope between them '+s3.toFixed(3)+')');
    const up=autoGainSolveDb([h(-3,2)]), dn=autoGainSolveDb([h(5,-5)]);
    must('2  within -6..+3 dB', near(up,A.trimDb[1])&&near(dn,A.trimDb[0]), 'wants +8 -> '+f2(up)+', wants -15 -> '+f2(dn));
    const flat=autoGainSolveDb([h(1,0),h(1.05,-2)]);
    must('2  a slope that makes no sense is held to the master\u2019s range', near(flat,-2+(-1.05)/M.slopeLim[0])||near(flat,A.trimDb[0]), 'a wrong-way slope -> '+f2(flat)+' dB (at most '+M.slopeLim[0]+' LU a dB taken)'); }

  console.log('');
  console.log('3  the render it is measured by');
  { const tr=rec(3,'tech house'), Pk=autoGainSection(tr); tr._probe={big:1}; state.motionAmt=1.3; state.pumpAmt=.55;
    const J=autoGainMeasureJob(tr);
    must('3  from the first peak\\u2019s first bar, up to sixteen bars of it', !!J&&J.startBar===Pk.at&&J.bars===Math.min(16,Pk.sec.b)&&J.maxBars===16, J?('bars '+J.startBar+'-'+(J.startBar+J.bars-1)+' ('+Pk.sec.n+', '+Pk.sec.b+' bars)'):'no job');
    must('3  the loudness back, not the audio', !!J&&J.loudness===true&&J.audio===false, J?('loudness '+J.loudness+', audio '+J.audio):'');
    must('3  the MOTION and PUMP knobs as they stand', !!J&&J.motionAmt===motionAmt()&&J.pumpAmt===.55, J?('MOTION '+J.motionAmt+', PUMP '+J.pumpAmt):'');
    must('3  the record as it is, a copy without its caches', !!J&&J.track!==tr&&J.track.seed===tr.seed&&J.track.gainTrim===tr.gainTrim&&J.track._probe===undefined, J?('seed '+J.track.seed+', trim '+f2(dB(J.track.gainTrim))+' dB'):'');
    state.motionAmt=MOTION_AMT_DEFAULT; state.pumpAmt=.8; delete tr._probe; }

  console.log('');
  console.log('4  with no page to boot, nothing is asked');
  { M.via=null; const tr=rec(5,'deep minimal'), g0=tr.gainTrim, p=autoGainAsk(tr,'queued');
    must('4  the harness cannot boot the copy: no transport', autoGainTransport()===null, String(autoGainTransport()));
    must('4  ...so nothing is asked and the estimate is the trim', p===null&&!tr._gainAsk&&LV.queue.length===0&&tr.gainTrim===g0&&!tr.gainMeasured, 'asked '+(p?'yes':'no')+', trim '+f2(dB(tr.gainTrim))+' dB'); }

  console.log('');
  console.log('5  a queued record: measured two seconds on, set before it loads');
  { reset(); const tr=rec(7,'tech house'), g0=tr.gainTrim, at0=dB(autoGainTrim(tr)), p=autoGainAsk(tr,'queued');
    await wait(1500); const early=ST.asked.length;
    await wait(700); const v=await p; const want=at0-ST.loud/.5;
    must('5  not before two seconds', early===0&&ST.asked.length>=1, 'asked '+early+' time(s) by 1.5 s, '+ST.asked.length+' by 2.2 s');
    must('5  heard at its estimate, then where the master\u2019s typical slope says', ST.asked.length===2&&Math.abs(dB(ST.asked[0].track.gainTrim)-at0)<1e-9&&Math.abs(dB(ST.asked[1].track.gainTrim)-(at0-ST.loud/M.slope))<1e-9,
      ST.asked.map(j=>f2(dB(j.track.gainTrim))+' dB').join(', then '));
    must('5  set on the record before it loads', v==='set'&&Math.abs(dB(tr.gainTrim)-want)<1e-6&&tr.gainEst===g0, v+': '+f2(dB(g0))+' -> '+f2(dB(tr.gainTrim))+' dB (heard '+ST.loud+' LU loud; wants '+f2(want)+')');
    must('5  ...and it says what it heard', !!tr.gainMeasured&&Math.abs(tr.gainMeasured.off-ST.loud)<.01&&tr.gainMeasured.renders===2&&CLOG.some(x=>/heard at its first peak/.test(x)), (CLOG.find(x=>/auto-gain/.test(x))||'nothing said').slice(0,120));
    must('5  the window wide while a copy boots and schedules, narrow as it renders', ST.heavy.join()==='1,0,1,0'&&state.heavyTask===0, 'heavyTask '+ST.heavy.join(' -> ')+', then '+state.heavyTask);
    const again=autoGainAsk(tr,'queued');
    must('5  once a record', again===null, again?'asked again':'not asked again');
    reset(); ST.loud=.1; const t2=rec(8,'tech house'), a2=dB(autoGainTrim(t2)); const v2=await (async()=>{ const p=autoGainAsk(t2,'queued'); await wait(2100); return p; })();
    must('5  within 0.15 LU at its estimate: heard once', v2==='set'&&ST.asked.length===1&&Math.abs(dB(t2.gainTrim)-(a2-.1/M.slope))<1e-6, ST.asked.length+' hearing: '+f2(a2)+' -> '+f2(dB(t2.gainTrim))+' dB');
    reset(); ST.loud=1.5; ST.curve=x=>.2*x-.06*x*x; const t3=(()=>{ for(let i=9;i<120;i++){ const t=rec(i,'deep minimal'); if(dB(autoGainTrim(t))>=0) return t; } return null; })(), a3=dB(autoGainTrim(t3));   /* room below it for the 3.6 dB it needs */ const v3=await (async()=>{ const p=autoGainAsk(t3,'queued'); await wait(2100); return p; })();
    const x3=dB(t3.gainTrim)-a3, left=ST.loud+ST.curve(x3);
    must('5  a master that steepens as it comes down: a third hearing lands it', v3==='set'&&ST.asked.length===3&&Math.abs(left)<.05,
      ST.asked.length+' hearings: '+f2(a3)+' -> '+f2(dB(t3.gainTrim))+' dB, '+left.toFixed(3)+' LU off the target there'); }

  console.log('');
  console.log('6  on its deck: a glide before its peak, the estimate after');
  { reset(); const tr=far('deep minimal',11); state.gainBias=1.5;   /* the ears have learned a bias: the estimate's record loads with it */
    const Pk=autoGainSection(tr), d=open(tr,9); await micro(); reset(); delete tr._gainAsk; const b0=tr._earBias;
    d.step=16*(Pk.at-12); d.barCache={bar:Pk.at-12}; const g0=tr.gainTrim;   /* sounding: its bars are being played */
    const p=autoGainAsk(tr,'load'); await wait(6200); const v=await p; const t9=NOW();
    const want=Math.pow(10,(dB(autoGainTrim(tr))-ST.loud/.5)/20), at10=valAt(d.audio.trim.gain,t9+10);
    must('6  twelve bars short of its peak: it glides there', v==='glide'&&Math.abs(tr.gainTrim-want)<1e-9&&Math.abs(dB(at10)-dB(want))<.01, v+': the deck trim '+f2(dB(g0)+b0)+' -> '+f2(dB(at10))+' dB ten seconds on (wants '+f2(dB(want))+')');
    must('6  ...without the ears\u2019 learned bias, which the estimate carried', b0===1.5&&tr._earBias===0&&autoGainHeard(tr), 'the bias '+b0+' dB at the load, '+tr._earBias+' once measured');
    state.gainBias=0;
    const ev=d.audio.trim.gain.ev.slice(-1)[0];
    must('6  ...as a glide, not a step', !!ev&&ev[0]==='setTargetAtTime'&&ev[3]===M.glideTau, ev?(ev[0]+' tau '+ev[3]):'nothing written');
    reset(); const tr2=far('deep minimal',61), P2=autoGainSection(tr2), d2=open(tr2,9); await micro(); reset(); delete tr2._gainAsk;
    d2.step=16*P2.at; d2.barCache={bar:P2.at}; const g2=tr2.gainTrim, w2=d2.audio.trim.gain.ev.length; const v2=await (async()=>{ const p=autoGainAsk(tr2,'load'); await wait(6200); return p; })();
    must('6  at its first peak: the estimate plays it out', v2==='late'&&tr2.gainTrim===g2&&!!(tr2.gainMeasured&&tr2.gainMeasured.late)&&d2.audio.trim.gain.ev.length===w2, v2+': '+f2(dB(tr2.gainTrim))+' dB kept; '+(CLOG.find(x=>/too late/.test(x))||'').slice(0,90));
    reset(); const tr3=far('tech house',141), P3=autoGainSection(tr3), d3=open(tr3,9); await micro(); reset(); delete tr3._gainAsk;
    d3.step=0; d3.barCache={bar:0}; tr3._earDone=true; const g3=tr3.gainTrim; const v3=await (async()=>{ const p=autoGainAsk(tr3,'load'); await wait(6200); return p; })();
    must('6  ...and so it does once the ears have trimmed it', v3==='late'&&tr3.gainTrim===g3, v3+' (bar 0 of a peak at '+P3.at+', the ears done)');
    reset(); const tr4=far('tech house',151), d4=open(tr4,9); await micro(); reset(); delete tr4._gainAsk; d4.barCache={bar:-1}; d4.step=16*autoGainSection(tr4).at;
    const v4=await (async()=>{ const p=autoGainAsk(tr4,'load'); await wait(6200); return p; })(), e4=d4.audio.trim.gain.ev.slice(-1)[0];
    must('6  on its deck but not yet sounding: set, as a load sets it', v4==='set'&&!!e4&&e4[0]==='setValueAtTime'&&Math.abs(e4[1]-tr4.gainTrim)<1e-9, v4+': '+(e4?e4[0]+' '+f2(dB(e4[1]))+' dB':'nothing written')+' (a double drop, loaded at its drop)'); }

  console.log('');
  console.log('7  not measured');
  { reset(); const cur=rec(71,'tech house'), nx=rec(72,'drum & bass'), br=composeBridge(cur,nx);
    must('7  a bridge', autoGainAsk(br,'queued')===null&&!br._gainAsk, 'drums only, under a record\\u2019s level on purpose: '+f2(dB(br.gainTrim))+' dB kept');
    BENCH.on=true; const tb=rec(73,'tech house');
    must('7  the bench', autoGainAsk(tb,'load')===null, 'one record under study'); BENCH.on=false;
    M.on=false; const to=rec(74,'tech house');
    must('7  anything, with the switch off', autoGainAsk(to,'queued')===null&&to.gainTrim===autoGainTrim(to), 'AUTO_GAIN_MEASURE.on false: the estimate, as v1.496'); M.on=true;
    const ts=rec(75,'tech house'), p=autoGainAsk(ts,'queued'); ts.status='shelved'; await wait(2100); const v=await p;
    must('7  a record shelved while it waited', v==='skipped'&&ST.asked.length===0, v+', the copy not booted');
    const tc=Object.assign({},rec(76,'tech house')); delete tc.music;
    must('7  an old code\u2019s record, which has no music layer to render', autoGainAsk(tc,'queued')===null, 'not asked');
    ECO=true; const te=rec(77,'tech house'), pe=autoGainAsk(te,'queued'); ECO=false;
    must('7  a machine in ECO', pe===null, 'not asked (ECO asks for less work)');
    reset(); const tq=rec(78,'tech house'), pq=autoGainAsk(tq,'queued'); LV.broken=true; await wait(2100); const vq=await pq; LV.broken=false;
    must('7  a record that was waiting when the night gave up', vq==='skipped'&&ST.asked.length===0, vq); }

  console.log('');
  console.log('8  a copy that fails');
  { reset(); ST.fail='the copy did not boot'; const tr=rec(81,'trance'), g0=tr.gainTrim; const v=await (async()=>{ const p=autoGainAsk(tr,'queued'); await wait(2100); return p; })();
    must('8  the estimate plays, and it says so', v==='failed'&&tr.gainTrim===g0&&CLOG.some(x=>/could not be heard/.test(x)), v+': '+(CLOG.find(x=>/auto-gain/.test(x))||'').slice(0,100));
    must('8  ...and the window is narrow again', state.heavyTask===0, 'heavyTask '+state.heavyTask);
    reset(); ST.silent=true; const t2=rec(82,'trance'), g2=t2.gainTrim; const v2=await (async()=>{ const p=autoGainAsk(t2,'queued'); await wait(2100); return p; })();
    must('8  a copy that heard silence: the estimate plays', v2==='failed'&&t2.gainTrim===g2&&CLOG.some(x=>/silent/.test(x)), v2);
    reset(); ST.fail='no answer'; const vs=[]; for(let i=0;i<3;i++){ const t=rec(83+i,'trance'); const p=autoGainAsk(t,'queued'); await wait(2100); vs.push(await p); }
    const t4=rec(87,'trance'), p4=autoGainAsk(t4,'queued');
    must('8  three in a row: not asked again tonight, and said once', vs.every(v=>v==='failed')&&p4===null&&LV.broken&&CLOG.filter(x=>/rest of the night/.test(x)).length===1, vs.join(', ')+'; the fourth '+(p4?'asked':'not asked'));
    reset(); LV.fails=2; ST.fail=null; const t5=rec(88,'trance'), p5=autoGainAsk(t5,'queued'); await wait(2100); const v5=await p5, f5=LV.fails;
    ST.fail='once'; const t6=rec(89,'trance'), p6=autoGainAsk(t6,'queued'); await wait(2100); const v6=await p6;
    must('8  ...but an answer starts the count again', v5==='set'&&f5===0&&v6==='failed'&&LV.fails===1&&!LV.broken, 'two failures, then '+v5+' (count '+f5+'), then '+v6+' (count '+LV.fails+'), '+(LV.broken?'given up':'still asking'));
    reset(); LV.fails=2; ST.warn=['vocal: source unavailable']; const t7=rec(90,'trance'), g7=t7.gainTrim; const v7=await (async()=>{ const p=autoGainAsk(t7,'queued'); await wait(2100); return p; })();
    ST.warn=null; ST.errs=[{step:12,message:'TypeError: x'}]; const t8=rec(91,'trance'); const v8=await (async()=>{ const p=autoGainAsk(t8,'queued'); await wait(2100); return p; })(); ST.errs=null;
    must('8  samples it could not load, or a render that stumbled: the estimate, no strike', v7==='failed'&&v8==='failed'&&t7.gainTrim===g7&&LV.fails===2&&!LV.broken&&CLOG.some(x=>/could not load its vocal/.test(x)),
      v7+', '+v8+'; the count still '+LV.fails+' of '+M.giveUp);
    reset(); ST.failAt=1; const t9=rec(92,'trance'), a9=dB(autoGainTrim(t9)); const v9=await (async()=>{ const p=autoGainAsk(t9,'queued'); await wait(2100); return p; })();
    must('8  the second hearing fails: trimmed from the first, and the copy has answered', v9==='set'&&ST.asked.length===2&&Math.abs(dB(t9.gainTrim)-(a9-ST.loud/M.slope))<1e-6&&LV.fails===0,
      v9+': '+f2(a9)+' -> '+f2(dB(t9.gainTrim))+' dB from one hearing; the count '+LV.fails); }

  console.log('');
  console.log('9  one at a time');
  { reset(); ST.slow=6; const a=rec(91,'tech house'), b=rec(92,'deep minimal'), c=rec(93,'acid');
    const ps=[autoGainAsk(a,'queued'),autoGainAsk(b,'queued'),autoGainAsk(c,'queued')]; await wait(2100);
    for(let k=0;k<12;k++) await wait(100); const vs=await Promise.all(ps);
    must('9  three asked at once are measured one after another, in order', ST.most===1&&ST.asked.map(j=>j.track.seed).join()===[a,a,b,b,c,c].map(t=>t.seed).join()&&vs.every(v=>v==='set'), 'at most '+ST.most+' at a time, each heard twice; '+vs.join(', ')); }

  console.log('');
  console.log('10  through the scheduler: the DJ\\u2019s commission');
  { reset(); const R=rec(101,'tech house'), d=open(R,11); await micro(); reset(); state.gainBias=1.2;   /* a learned bias in the night */
    d.step=(R.totalBars-56)*16; d.barCache={bar:-1};
    let L9=null; const ld=loadDeck; loadDeck=function(i,tr){ const r=ld.apply(this,arguments); if(tr!==R&&!L9) L9={i,tr,trim:valAt(decks[i].audio.trim.gain,NOW()+.01),gain:tr.gainTrim,meas:tr.gainMeasured}; return r; };
    await runA(240,{stop:()=>!!L9}); loadDeck=ld;
    const tr=L9&&L9.tr, wv=tr&&deckTrimValue(tr,1);
    must('10  the commission was measured while it was queued', !!tr&&ST.asked.length===2&&ST.asked.every(j=>j.track.seed===tr.seed)&&!!L9.meas&&!L9.meas.late&&Math.abs(L9.meas.db-(dB(autoGainTrim(tr))-ST.loud/.5))<.01, tr?('"'+tr.name+'" ('+tr.genre+'): '+f2(L9.meas?L9.meas.estDb:0)+' -> '+f2(L9.meas?L9.meas.db:0)+' dB'):'nothing loaded');
    must('10  ...and loads at its measured trim, without the learned bias', !!tr&&Math.abs(L9.trim-L9.gain)<1e-6&&Math.abs(L9.trim-wv)<1e-6&&L9.gain!==tr.gainEst, tr?('the deck trim '+f2(dB(L9.trim))+' dB at the load (the bias '+state.gainBias+' dB left off), the estimate '+f2(dB(tr.gainEst||1))):'');
    state.gainBias=0; }

  console.log('');
  console.log('11  the copy\\u2019s side: the render job');
  { const tr=rec(111,'tech house'), J=autoGainMeasureJob(tr); J.motionAmt=1.7; J.pumpAmt=.6; state.gainBias=1.5; let said=0, R=null, E=null;
    J.onRendering=()=>{ said++; };
    musicRenderJob(J).then(r=>{ R=r; },e=>{ E=e; }); for(let k=0;k<20000&&!R&&!E;k++){ drain(); await new Promise(r=>setImmediate(r)); }   /* its yields are messages: a turn of the loop each */
    if(E) must('11  the render job ran', false, String(E&&E.message||E));
    must('11  the loudness and the trim it played at, its own learned bias in it', !!R&&R.metrics&&R.metrics.lufs===-Infinity&&Math.abs(R.metrics.trimDb-(dB(tr.gainTrim)+1.5))<1e-9,
      R?('lufs '+R.metrics.lufs+' (the harness renders silence), trimDb '+f2(R.metrics.trimDb)+' against '+f2(dB(tr.gainTrim))+' + 1.5'):'no result');
    must('11  no audio and no events handed back', !!R&&R.left===undefined&&R.right===undefined&&R.events===undefined&&R.metrics&&R.metrics.nonfinite===0, R?Object.keys(R).join(',')+'; metrics '+Object.keys(R.metrics).join(','):'');
    must('11  it says when its scheduling is done, once', said===1, said+' time(s)');
    must('11  ...and plays at the knobs it was given', state.motionAmt===1.7&&state.pumpAmt===.6, 'MOTION '+state.motionAmt+', PUMP '+state.pumpAmt); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
