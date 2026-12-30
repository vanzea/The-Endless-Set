require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.471 -- THE SCAN'S INSTRUMENT FINDINGS, FIXED (scan-v1.470 B3, B5-B10). Heard, and meant:
     1  a sampled kit hit sat over the synth voice it replaces -- a clap 13-16 dB, the perc 3-11, the hats 3-7, the
        snare 0-5, and "layer", meant to tuck the samples "quietly under the synthesized drums", put a clap 8 dB over
        the synth clap: the hit was scaled by its file's PEAK, and the "role targets [that] MATCH the synth voices they
        replace" never measured a thing. Now each one-shot is measured when it is decoded, on the level plan's meter,
        and brought to its role's lane in LEVEL_PLAN (the closed hat's level for the hat and the perc -- "every perc
        hit delivers the closed hat's per-hit loudness" -- the synth open hat's, clap's and snare's for theirs); a
        layer sits a fixed KIT_LAYER_DB under. Asked here of one-shots made for the purpose (mono and stereo, short
        and long, hot and quiet), each hit's output worked out from the gain and the panner playKitHit builds and
        measured with tools/lib/loudness.js -- an independent BS.1770 meter -- and of a played record in layer mode.
        (The sound tier, tests/sound/se-level-plan.js, measures every file of the real library.)
     2  without cancelAndHoldAtTime (Firefox) the 909 choke held the param's value as read when it was written: an
        open hat not yet sounding was held at the gain's default, 1 -- 10-12 dB over the hit -- and the cancel took
        its decay away, so it rang flat up to the choke (v1.463's bug). The voice states its envelope and the
        fallback holds that: asked on a param that, like a browser's, reads its intrinsic value, with no hold call,
        alone and over played records.
     3  the pad's sub-octave had a stab's envelope -- up in 20 ms, falling over the note -- under a pad that swells
        for 0.22-0.72 s (24 dB over the swell at 25 ms), and the pad lane never passed noSub under a bass, which the
        chord lane has done since v1.444. The swelled pad's sub-octave swells with it; the stab keeps its own; and a
        pad strike drops its sub-octave exactly where the section's bass plays.
     4  a vox chop and a micro-cut read their syllable and stopped the source where it ends, before the gate closed
        (a click with the gate open): the gate now closes with the source, alone and over the chops of records.
     5  the pad foundation was a second bed the plan never measured: the lane as it plays is one gain behind the
        engine, its sub-octave and the foundation (LEVEL_CAL.padLane), for every engine a pad draws. (The level, the
        warm lane at -18.4 LK and every engine on it, is held by tests/sound/se-level-plan.js.)
     6  the strings stopped at t+dur+.1 while their release ran to t+dur*1.2, cut 27-33 dB under the peak: every
        oscillator, the vibrato and the ensemble's sweep now last as long as the release.
     7  the air pad drifted "oo -> oh" on half its chords where it is meant to go "from oo toward ah, or oh toward
        ah": every chord ends on ah.
   Every section fails on v1.470. */
/* this suite's own param mock: every automation call is kept (ev); BROWSER=true makes the params a browser's -- the
   value reads the intrinsic value whatever is scheduled, and a gain's is 1 -- and NOHOLD drops the hold calls */
global.BROWSER=false; global.NOHOLD=false;
global.mkParam=function mkParam(k){ const o={name:k,value:(global.BROWSER&&k==='gain')?1:0,ev:[]}, br=global.BROWSER;
  const ms=['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','setValueCurveAtTime'].concat(global.NOHOLD?[]:['cancelAndHoldAtTime']);
  for(const m of ms) o[m]=function(){ const a=[].slice.call(arguments); o.ev.push([m].concat(a)); if(!br&&m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
global.LOUD=require('../tools/lib/loudness.js');   // the meter, independent of the engine's
eval(js+`;(async function(){
  const MADE=[], BYID=new Map(); let CAP=true;
  for(const m of ['createGain','createBiquadFilter','createOscillator','createBufferSource','createDelay','createWaveShaper','createConstantSource','createStereoPanner','createDynamicsCompressor','createConvolver']){
    const f0=Ctx.prototype[m]; Ctx.prototype[m]=function(){ const n=f0.apply(this,arguments);
      if(CAP){ MADE.push(n); BYID.set(n.__id,n); for(const fn of ['start','stop']) if(typeof n[fn]==='function'){ const f1=n[fn]; n[fn]=function(){ n['__'+fn]=[].slice.call(arguments); return f1.apply(this,arguments); }; } }
      return n; }; }
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  CAP=false; MADE.length=0;
  const capture=fn=>{ MADE.length=0; CAP=true; try{ fn(); } finally{ CAP=false; } return MADE.slice(); };
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const spec=(i,style,o)=>Object.assign({seed:S9(i,o&&o.salt),style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:3+(i%6),personaIdx:i%PERSONAS.length,producerIdx:i%PRODUCERS.length},o||{});
  const outIds=n=>[...(OUT.get(n.__id)||[])].map(e=>e[1]);
  const f1=x=>Number.isFinite(x)?x.toFixed(1):String(x), f2=x=>Number.isFinite(x)?x.toFixed(2):String(x);
  const dB=x=>20*Math.log10(Math.max(1e-12,x));
  /* the value a param's kept automation gives at time T (setValue, the two ramps, setTarget, cancelScheduledValues) */
  function valueAt(p,T,def){ let ev=[];
    for(const e of p.ev){ const m=e[0];
      if(m==='cancelScheduledValues'){ ev=ev.filter(x=>x.t<e[1]); continue; }
      const k={setValueAtTime:'s',linearRampToValueAtTime:'l',exponentialRampToValueAtTime:'e',setTargetAtTime:'g'}[m]; if(!k) continue;
      const x={k,v:e[1],t:e[2],tc:e[3]}; let i=ev.length; while(i>0&&ev[i-1].t>x.t) i--; ev.splice(i,0,x); }
    let vp=def, tp=0, tg=null;
    for(const e of ev){
      if(e.t>T){ if(e.k==='l') return vp+(e.v-vp)*(T-tp)/(e.t-tp); if(e.k==='e') return vp*Math.pow(e.v/vp,(T-tp)/(e.t-tp)); break; }
      if(e.k==='g'){ const v0=tg?tg.v+(tg.v0-tg.v)*Math.exp(-(e.t-tg.t)/tg.tc):vp; tg={v:e.v,v0,t:e.t,tc:e.tc}; vp=v0; tp=e.t; }
      else { vp=e.v; tp=e.t; tg=null; } }
    return tg?tg.v+(tg.v0-tg.v)*Math.exp(-(T-tg.t)/tg.tc):vp; }
  /* play a record through the real scheduler, step by step */
  function play(tr,bars,before){ const d=decks[0]; loadDeck(0,tr); if(before) before(d); transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; d.xGain=1;
    const sd=60/tr.bpm/4, n=Math.min(tr.totalBars,bars||tr.totalBars)*16;
    for(let k=0;k<n;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); }
    AC.currentTime+=4; fireEnded(); prune(); return d; }

  console.log('1  the sampled kit is on the level plan');
  const SR=44100, LANES={hat:'kitHat',oh:'kitOh',clap:'kitClap',snare:'kitSnare',perc:'kitPerc'};
  /* the synth voice each role replaces, as the plan measures it (v1.470 named none: these are the same numbers) */
  const SYN={hat:-35.8,oh:-26.3,clap:-38.4,snare:-25.5,perc:-35.8};
  const target=r=>{ const L=typeof LEVEL_PLAN!=='undefined'&&LEVEL_PLAN.lanes[LANES[r]]; return L?L.lk:SYN[r]; };
  const MIX0=Object.assign({},MIX); for(const k of Object.keys(MIX)) MIX[k]=1;   // the plan is set before the fader
  { const L=LEVEL_PLAN.lanes, named=Object.keys(LANES).filter(r=>L[LANES[r]]&&L[LANES[r]].sameAs);
    must('1  the plan names every kit role at a synth voice', named.length===5, named.length?named.map(r=>r+' at the '+L[LANES[r]].ref+' ('+L[LANES[r]].lk+')').join(', '):'none'); }
  /* one-shots made for the purpose: a hot click, a quiet long tail, a mid noise hit, a dual-mono stereo file, a wide one */
  const rr=mulberry32(4711), noise=()=>rr()*2-1;
  function shot(ch,secs,peak,decay,corr){ const n=Math.round(secs*SR), b=AC.createBuffer(ch,n,SR); const L=new Float32Array(n), R=new Float32Array(n);
    for(let i=0;i<n;i++){ const e=Math.exp(-i/(decay*SR)), a=noise(), c=noise(); L[i]=a*e; R[i]=(corr*a+(1-corr)*c)*e; }
    let pk=0; for(let i=0;i<n;i++) pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));
    for(let i=0;i<n;i++){ L[i]*=peak/pk; R[i]*=peak/pk; }
    b.getChannelData=c=>c?R:L; return b; }
  const SHOTS={'hot click':shot(1,.012,.95,.002,1),'quiet tail':shot(1,.6,.08,.25,1),'mid hit':shot(1,.15,.5,.03,1),'dual-mono stereo':shot(2,.2,.7,.05,.97),'wide stereo':shot(2,.35,.4,.08,.1)};
  /* what playKitHit makes of it, worked out from the gain and the panner it builds, measured on the independent meter */
  function hitLk(role,buf,v,pan){ const d={kit:{},kitVoice:null}; d.kit[role]=buf;
    const made=capture(()=>playKitHit(d,role,decks[0].audio.pIn,1,v,pan));
    const g=made.find(n=>n.__kind==='gain'), pn=made.find(n=>n.__kind==='pan'), gv=g.gain.ev.find(e=>e[0]==='setValueAtTime')[1];   // the level it holds until its cap fades
    const n=Math.max(buf.length,SR), L=new Float64Array(n), R=new Float64Array(n), xL=buf.getChannelData(0), xR=buf.numberOfChannels>1?buf.getChannelData(1):xL, st=buf.numberOfChannels>1;
    for(let i=0;i<buf.length;i++){ const a=xL[i]*gv, b=xR[i]*gv;
      if(!pn){ L[i]=a; R[i]=b; continue; }
      const p=pn.pan.value;
      if(!st){ const x=(p+1)/2*Math.PI/2; L[i]=a*Math.cos(x); R[i]=a*Math.sin(x); }
      else if(p<=0){ const x=(p+1)*Math.PI/2; L[i]=a+b*Math.cos(x); R[i]=b*Math.sin(x); }
      else { const x=p*Math.PI/2; L[i]=a*Math.cos(x); R[i]=b+a*Math.sin(x); } }
    const lk=LOUD.momentaryMax(L,R,SR); let pk=0; for(let i=0;i<buf.length;i++) pk=Math.max(pk,Math.abs(xL[i]),Math.abs(xR[i]));
    hitLk.capped=typeof KIT_PEAK==='number'&&gv/v*pk>=KIT_PEAK-1e-9;   // a file that reaches its level only past the cap sits at it
    return lk; }
  const PAN={hat:[.09,-.27],oh:[.15],clap:[0],snare:[0],perc:[.2,-.31]};   // where the step puts each role
  { let worst=0, worstAt='', spread=0, capped=[], capBad=0; const rows=[];
    for(const role of Object.keys(LANES)){ const lks=[];
      for(const [nm,b] of Object.entries(SHOTS)) for(const pan of PAN[role]){ const lk=hitLk(role,b,.7,pan), off=lk-target(role);
        if(hitLk.capped){ capped.push(role+' / '+nm+' '+f1(off)); if(!(off<0)) capBad++; continue; }
        lks.push(lk); if(Math.abs(off)>Math.abs(worst)){ worst=off; worstAt=role+' / '+nm+' at pan '+pan; } }
      if(lks.length) spread=Math.max(spread,Math.max(...lks)-Math.min(...lks)); rows.push(role+' '+f1(Math.min(...lks)-target(role))+' to '+f1(Math.max(...lks)-target(role))); }
    /* the five files brought to one peak, as a peak normalisation leaves them */
    const byPeak=Object.values(SHOTS).map(b=>{ const n=Math.max(b.length,SR), L=new Float64Array(n), R=new Float64Array(n), xL=b.getChannelData(0), xR=b.numberOfChannels>1?b.getChannelData(1):xL; let pk=0;
      for(let i=0;i<b.length;i++) pk=Math.max(pk,Math.abs(xL[i]),Math.abs(xR[i])); for(let i=0;i<b.length;i++){ L[i]=xL[i]/pk; R[i]=xR[i]/pk; } return LOUD.momentaryMax(L,R,SR); });
    must('1  every one-shot, every role: on its synth voice, at v .7', Math.abs(worst)<.25&&rows.length===5, 'the furthest '+f2(worst)+' dB ('+worstAt+'); '+rows.join(', ')+' dB');
    must('1  ... whatever the file: hot, quiet, short, long, mono, stereo', spread<.5, 'the files within '+f2(spread)+' dB of one another (at one peak they span '+f1(Math.max(...byPeak)-Math.min(...byPeak))+' dB)');
    must('1  ... unless only full scale gets it there: it waits there', capBad===0&&capped.length<=3, capped.length?capped.join(', ')+' dB, held at the peak cap':'none capped'); }
  { const KL=typeof KIT_LAYER==='number'?KIT_LAYER:.45;   // what kitDo multiplies a layer by (v1.470: .45)
    let dev=0, at=0; const want=typeof KIT_LAYER_DB==='number'?KIT_LAYER_DB:-7;
    for(const role of Object.keys(LANES)) for(const b of Object.values(SHOTS)){ const off=hitLk(role,b,.7*KL,PAN[role][0])-target(role); if(hitLk.capped) continue; if(Math.abs(off-want)>dev){ dev=Math.abs(off-want); at=off; } }
    must('1  "layer" sits a fixed '+want+' dB under the voice it layers', dev<.25&&want<=-6, 'every layer within '+f2(dev)+' dB of it'+(dev>=.25?' (one at '+f1(at)+')':'')); }
  Object.assign(MIX,MIX0);
  { /* the layer as the step plays it: the sampled hit at KIT_LAYER of the synth hit it sits under, on every role */
    let tr=null; for(let i=0;i<80&&!tr;i++){ const t=composeTrack(spec(i,['tech house','minimal 909','soul house','filter house'][i%4],{salt:4711})); if(t.ohSteps&&t.ohSteps.length&&t.clap&&t.clap.length) tr=t; }
    const kit={hat:SHOTS['mid hit'],oh:SHOTS['quiet tail'],clap:SHOTS['dual-mono stereo'],snare:SHOTS['mid hit'],perc:SHOTS['hot click']};
    const SYNV={}, KITV=[]; const k0=playKitHit, h0=playHat, c0=playClap, p0=playPerc;
    const keyT=t=>Math.round(t*1e5);
    playHat=function(out,t,v,open){ SYNV[(open?'oh':'hat')+keyT(t)]=v; return h0.apply(this,arguments); };
    playClap=function(out,t,v){ SYNV['clap'+keyT(t)]=v; return c0.apply(this,arguments); };
    playPerc=function(out,t,v){ SYNV['perc'+keyT(t)]=v; return p0.apply(this,arguments); };
    playKitHit=function(d,role,out,t,v){ KITV.push([role,t,v]); return k0.apply(this,arguments); };
    try{ if(tr) play(Object.assign(tr,{kitMode:'layer'}),24,d=>{ d.kit=kit; }); } finally{ playKitHit=k0; playHat=h0; playClap=c0; playPerc=p0; }
    const want=typeof KIT_LAYER==='number'?KIT_LAYER:.45; let n=0, off=0; const roles=new Set();
    for(const [role,t,v] of KITV){ const sv=SYNV[role+keyT(t)]; if(sv==null) continue; n++; roles.add(role); if(Math.abs(v/sv-want)>1e-9) off++; }
    const MIX1=Object.assign({},MIX); for(const k of Object.keys(MIX)) MIX[k]=1; const lk=hitLk('clap',kit.clap,.7*want,0)-target('clap'); Object.assign(MIX,MIX1);
    must('1  a played layer record: each sampled hit under its synth hit', !!tr&&n>100&&off===0&&roles.size>=3&&Math.abs(lk-(typeof KIT_LAYER_DB==='number'?KIT_LAYER_DB:-7))<.25, n+' layered hits ('+[...roles].join(', ')+'), '+off+' off the layer gain; a layered clap here '+f1(lk)+' dB from the synth clap (v1.470: +8 over)'); }
  { /* measured once, when it is decoded */
    const f9=global.fetch, dec=AC.decodeAudioData; const b=shot(1,.15,.5,.03,1); let got=null, mark=null;
    global.fetch=()=>Promise.resolve({ok:true,arrayBuffer:()=>Promise.resolve(new ArrayBuffer(8))});
    AC.decodeAudioData=()=>Promise.resolve(b);
    try{ got=await fetchKitFile('co471/probe.wav'); mark=got&&(got._klk||null); }
    finally{ global.fetch=f9; AC.decodeAudioData=dec; delete KITS.cache['co471/probe.wav']; }
    must('1  a one-shot is measured as it is decoded, before any hit', !!(mark&&Number.isFinite(mark.lk)), mark?'its loudness '+f1(mark.lk)+' LK, kept with the file':'nothing measured until a hit asks'); }

  console.log('');
  console.log('2  the 909 choke where the browser has no cancelAndHoldAtTime');
  /* the decay the hat was struck with, as its first two automation calls wrote it */
  const envOf=p=>{ const s=p.ev.find(e=>e[0]==='setValueAtTime'), x=p.ev.find(e=>e[0]==='exponentialRampToValueAtTime');
    const f=T=>s[1]*Math.pow(x[1]/s[1],Math.min(1,Math.max(0,(T-s[2])/(x[2]-s[2])))); f.v0=s[1]; f.t0=s[2]; return f; };
  { global.BROWSER=true; global.NOHOLD=true; const vc={hp:8200,dec:.045,odec:.32}, t0=1, tC=1.125;
    let g; capture(()=>{ g=playHat(decks[0].audio.pIn,t0,.8,true,vc,.15,null); });
    const p=g.gain; cancelHold(p,tC); p.setTargetAtTime(.0001,tC,.008); global.BROWSER=false; global.NOHOLD=false;
    const env=envOf(p), v0=env.v0, mid=(t0+tC)/2;
    const a=valueAt(p,mid,1), b=valueAt(p,tC-1e-6,1), c=valueAt(p,tC+1e-6,1);
    must('2  the open hat decays up to the choke', Math.abs(dB(a/env(mid)))<.1, 'halfway to the choke '+f1(dB(a/v0))+' dB from its strike, its decay says '+f1(dB(env(mid)/v0))+' (v1.470: flat at the strike level)');
    must('2  ... and the choke lands where the decay is: no step', Math.abs(dB(c/b))<.1&&Math.abs(dB(c/env(tC)))<.1, 'into the choke '+f2(dB(c/b))+' dB (v1.470: the gain\\u2019s default, 1: '+f1(dB(1/v0))+' dB over the strike, '+f1(dB(1/env(tC)))+' over the decay there)'); }
  { /* over played records: every open hat a closed hat chokes, on params that cannot hold */
    let ohs=0, chk=0, flat=0, step=0, recs=0;
    for(let i=0;i<60&&recs<3;i++){ const tr=composeTrack(spec(i,['tech house','minimal 909','filter house','soul house'][i%4],{salt:4713}));
      if(!tr.ohSteps||!tr.ohSteps.length) continue; recs++;
      const OH=[], k0=playHat;
      playHat=function(out,t,v,open){ global.BROWSER=!!open; global.NOHOLD=!!open; try{ const g=k0.apply(this,arguments); if(open&&g&&g.gain&&g.gain.ev) OH.push({g,t}); return g; } finally{ global.BROWSER=false; global.NOHOLD=false; } };
      try{ play(tr,24); } finally{ playHat=k0; global.BROWSER=false; global.NOHOLD=false; }
      for(const h of OH){ ohs++; const ev=h.g.gain.ev, cs=ev.find(e=>e[0]==='cancelScheduledValues'); if(!cs) continue; const tC=cs[1]; if(!(tC>h.t+.01)) continue; chk++;
        const env=envOf(h.g.gain), mid=(h.t+tC)/2;
        if(Math.abs(dB(valueAt(h.g.gain,mid,1)/env(mid)))>.2) flat++;
        if(Math.abs(dB(valueAt(h.g.gain,tC+1e-6,1)/valueAt(h.g.gain,tC-1e-6,1)))>.2) step++; } }
    must('2  played: every choked open hat decays, then stops in place', chk>20&&flat===0&&step===0, chk+' chokes of '+ohs+' open hats on '+recs+' records: '+flat+' rang flat, '+step+' stepped at the choke'); }

  console.log('');
  console.log("3  the pad's sub-octave");
  const subOf=made=>{ const o=made.find(n=>n.__kind==='osc'&&n.type==='triangle'&&outIds(n).some(id=>{ const g=BYID.get(id); return g&&g.__kind==='gain'&&g.gain.ev.some(e=>e[0]==='exponentialRampToValueAtTime'); }));
    return o?BYID.get(outIds(o).find(id=>BYID.get(id)&&BYID.get(id).__kind==='gain')):null; };
  { const t=1, dur=4.4, atk=.38;
    const made=capture(()=>playChord(decks[0].audio.padIn,t,[48,55,60,63],dur,.5,2600,{engine:'warm',type:'sawtooth',det:12,cut:.9,attack:atk,mode:'pad',dly:0,rev:0},null,null,'pad'));
    const sg=subOf(made), top=sg?Math.max(...sg.gain.ev.filter(e=>e[0]==='linearRampToValueAtTime').map(e=>e[1])):0;
    const at25=sg?valueAt(sg.gain,t+.025,0)/top:1, held=sg?valueAt(sg.gain,t+dur*.6,0)/top:0;
    must('3  a pad\\u2019s sub-octave swells with the pad', !!sg&&dB(at25)<-20, sg?'at 25 ms '+f1(dB(at25))+' dB under its hold; the swell is at '+f1(dB(.025/atk))+' (v1.470: 0, full level at 20 ms)':'no sub-octave found');
    must('3  ... and holds with it', !!sg&&dB(held)>-1, sg?'at 60% of the note '+f1(dB(held))+' dB (v1.470: falling all along, -26)':''); }
  { const made=capture(()=>playChord(decks[0].audio.cBus,1,[57,60,64,67],.45,.7,2400,{engine:'ensemble',type:'sawtooth',det:12,cut:1,mode:'stab',dly:0,rev:0},null,null,'chd'));
    const sg=subOf(made), up=sg&&sg.gain.ev.find(e=>e[0]==='linearRampToValueAtTime');
    must('3  a stab keeps the struck shape: up in 20 ms', !!up&&Math.abs(up[2]-1.02)<1e-9, up?'up at +'+((up[2]-1)*1000).toFixed(0)+' ms':'no sub-octave'); }
  { /* the pad lane drops its sub-octave where the section's bass plays, as the chords do */
    let strikes=0, under=0, wrong=0, bare=0, recs=0;
    for(let i=0;i<120&&recs<6;i++){ const tr=composeTrack(spec(i,['dub techno','ambient techno','trance','progressive house','downtempo','chillwave'][i%6],{salt:4717}));
      if(!tr.pad||!tr.bass||!tr.bass.length) continue; recs++;
      const pc=playPadChord;
      playPadChord=function(d,t,notes,dur,tr9,h,noSub){ const bar=Math.floor(d.step/16), bs=!!(sectionAt(tr9,bar).m.bs&&tr9.bass&&tr9.bass.length);
        strikes++; if(bs) under++; else bare++; if(!!noSub!==bs) wrong++; return pc.apply(this,arguments); };
      try{ play(tr,Math.min(tr.totalBars,96)); } finally{ playPadChord=pc; } }
    must('3  the pad lane drops its sub-octave where the bass plays', strikes>20&&under>5&&wrong===0, strikes+' pad strikes on '+recs+' records, '+under+' over a playing bass, '+bare+' without; '+wrong+' with the wrong sub-octave (v1.470: every one over the bass kept it)'); }

  console.log('');
  console.log('4  a vox chop closes its gate with its source');
  const gateCheck=(fn,d)=>{ const made=capture(fn), src=made.find(n=>n.__kind==='buffer'&&n.__start);
    if(!src) return null; const hp=BYID.get(outIds(src)[0]), gg=BYID.get(outIds(hp).find(id=>BYID.get(id)&&BYID.get(id).__kind==='gain'));
    const [when,off,len]=src.__start, rate=src.playbackRate.value||1, end=when+Math.min(len,d.vox.buf.duration-off)/rate;
    const shut=Math.max(...gg.gain.ev.filter(e=>e[0]==='linearRampToValueAtTime'&&e[1]===0).map(e=>e[2]));
    return {end,shut,open:valueAt(gg.gain,end-1e-6,0)}; };
  { const buf=AC.createBuffer(1,SR*2,SR); const on=[]; for(let k=0;k<40;k++) on.push(k*.05);   // syllables 50 ms apart
    const d=decks[0]; d.vox={buf,name:'probe',rate:1,kind:'vox',meta:{onsets:on,slices:[]},trim:1}; d.track=d.track||composeTrack(spec(1,'uk garage',{salt:4719}));
    const vch0=d.track.voxChop; d.track.voxChop={pat:[1],pit:[0,3,7,12,-5,0,5,7,0,3,7,12,-5,0,5,7],offs:[.1,.3,.5,.7,.2,.4,.6,.8,.15,.35,.55,.75,.25,.45,.65,.85],gate:.16};
    let n=0, late=0, worst=0;
    for(let st=0;st<16;st++){ const r=gateCheck(()=>playVoxChop(d,1+st*.2,st,.13),d); if(!r) continue; n++; if(r.shut>r.end+1e-9){ late++; worst=Math.max(worst,r.shut-r.end); } }
    let nm=0, lateM=0;
    for(let k=0;k<12;k++){ const r=gateCheck(()=>playVoxMicro(d,5+k*.2,{off:k/12,rt:1+k*.03,pan:0}),d); if(!r) continue; nm++; if(r.shut>r.end+1e-9) lateM++; }
    d.track.voxChop=vch0;
    must('4  every chop: the gate is shut when its source ends', n===16&&late===0, late+' of '+n+' chops with the gate open at the source\\u2019s end'+(late?' (by up to '+(worst*1000).toFixed(0)+' ms)':'')+' (v1.470: every one past a short syllable)');
    must('4  ... and every micro-cut', nm===12&&lateM===0, lateM+' of '+nm+' micro-cuts'); }

  console.log('');
  console.log('5  the pad lane as it plays, on the plan');
  { let tr=null; for(let i=0;i<40&&!tr;i++){ const t=composeTrack(spec(i,'dub techno',{salt:4723})); if(t.pad) tr=t; }
    const engines=new Set(), d={audio:{padIn:decks[0].audio.padIn}};
    for(let i=0;i<300;i++){ const t=composeTrack(spec(i,STYLE_NAMES[i%STYLE_NAMES.length],{salt:4729})); if(t.pad) engines.add(t.pad.engine||'ensemble'); }
    const T=(typeof LEVEL_CAL!=='undefined'&&LEVEL_CAL.padLane)||{}, missing=[...engines].filter(e=>!(T[e]>0));
    must('5  every engine a pad draws has its lane calibration', engines.size>=4&&missing.length===0, [...engines].map(e=>e+' '+(T[e]>0?f2(dB(T[e]))+' dB':'none')).join(', '));
    let one=0, n=0, direct=0;
    for(const e of engines){ const P9=Object.assign({},tr.pad||{},{engine:e,lvl:.45}); n++;
      const made=capture(()=>playPadChord(d,1,[48,55,60,63],4,{pad:P9},null,false)), pin=decks[0].audio.padIn.__id;
      const into=made.filter(x=>outIds(x).indexOf(pin)>=0);
      if(into.length===1&&into[0].__kind==='gain'&&Math.abs(into[0].gain.value-(T[e]||1))<1e-9&&(OUT.get(into[0].__id)||new Set()).size===1) one++; else direct+=into.length; }
    must('5  the engine and its foundation reach the pad bus as one', one===n, one+' of '+n+' engines through one lane gain at its calibration; '+direct+' direct connections (v1.470: the foundation and the engine, each its own)'); prune(); }

  console.log('');
  console.log('6  the strings play their release out');
  { const t=1, dur=4; let made=capture(()=>playChord(decks[0].audio.padIn,t,[48,55,60,63],dur,.5,2600,{engine:'strings',type:'sawtooth',det:12,cut:.9,attack:.38,mode:'pad',dly:0,rev:0},null,null,'pad'));
    const g=made.find(n=>n.__kind==='gain'&&n.gain.ev.some(e=>e[0]==='exponentialRampToValueAtTime'&&Math.abs(e[2]-(t+dur*1.2))<1e-9));
    const relEnd=t+dur*1.2, saws=made.filter(n=>n.__kind==='osc'&&n.type==='sawtooth'), sines=made.filter(n=>n.__kind==='osc'&&n.type==='sine');
    const early=saws.filter(o=>!(o.__stop&&o.__stop[0]>=relEnd)), lfoEarly=sines.filter(o=>!(o.__stop&&o.__stop[0]>=relEnd));
    const cut=saws.length?Math.min(...saws.map(o=>o.__stop?o.__stop[0]:0)):0;
    must('6  every string saw sounds to the end of its release', !!g&&saws.length>=12&&early.length===0, early.length+' of '+saws.length+' stop before t+dur*1.2'+(g&&early.length?' -- at '+f1(dB(valueAt(g.gain,cut,0)/valueAt(g.gain,t+dur*.5,0)))+' dB under the peak':'')+' (v1.470: all of them, 27-33 dB under)');
    must('6  ... and so do the vibrato and the ensemble\\u2019s sweep', sines.length>=3&&lfoEarly.length===0, lfoEarly.length+' of '+sines.length+' modulators stop before it'); }

  console.log('');
  console.log('7  the air pad sings toward ah');
  { const AH=[700,1150,2480]; let n=0, ah=0;
    for(let k=0;k<40;k++){ const made=capture(()=>playChord(decks[0].audio.padIn,1+k*.137,[48,55,60,63],4,.5,2600,{engine:'air',type:'sawtooth',det:12,cut:.9,attack:.38,mode:'pad',dly:0,rev:0},null,null,'pad'));
      const bps=made.filter(x=>x.__kind==='filter'&&x.type==='bandpass'&&x.frequency.ev.some(e=>e[0]==='linearRampToValueAtTime'));
      if(bps.length!==3) continue; n++;
      const ends=bps.map(x=>x.frequency.ev.filter(e=>e[0]==='linearRampToValueAtTime').pop()[1]);
      if(ends.every((f,i)=>f===AH[i])) ah++; }
    must('7  every air chord ends its vowel on ah', n===40&&ah===n, ah+' of '+n+' chords end on ah (v1.470: about half end on oh)'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
