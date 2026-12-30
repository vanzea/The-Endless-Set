require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.471 -- THE MIX AND THE DSP, AS MEANT (the v1.470 scan, package D). What was heard, and what is meant:
     1  an oversampled WaveShaper delays what it shapes (Chrome: 128 frames at 2x, 192 at 4x), and the deck's drive
        stage summed its 2x wet leg with a plain dry one -- every throw, ride, build and burnout combed (notches at 172,
        517, 862, 1207 Hz). A census of every place a shaper's output meets a path that bypasses it, over the deck
        (each stage plugged in in turn), the master chain and the driven voices: the same signal never meets itself
        at two oversampling latencies; the drive's dry leg is an identity on the drive's own oversampling, and ECO
        turns both;
     2  the hands' isolator moves were timed to the step, and the music reaches the isolator LANE_ALIGN later: the
        drop's first kick after a pre-drop or low cut met the lows at 0.24 ("slammed back exactly ON the drop"). A
        snap is now done when its beat arrives, a slow move starts as it arrives;
     3  every wide-open lowpass parked resonant (Q is in dB on a lowpass): the hats +3.0 / +5.0 / +5.6 dB at 14 / 16 /
        17 kHz. At rest each is flat (the deck pair the fourth-order Butterworth hpPark uses), and a ride still sings;
     4  the distortion arc swapped the crusher's curve when a bar was scheduled (0.14-2.4 s early): the curve is set at
        the load, and a bar rides the crusher's wet and dry on the audio clock, as deep as the word length it asks for;
     5  SATURATE ignored its curve's own gain (+1.6 dB at 0%, +6.2 at 100%) against "gain-compensated", and MASTER
        drove the fixed finisher against "changes only output level": SATURATE holds its small-signal level at every
        setting, and the volume sits after the finisher's colour, in front of its guard, the finisher fed at its own
        operating point;
     6  the arp's echo feedback, drawn per record, was never used: it is the record's;
     7  the vinyl needle drop went in before the incoming deck's shut fader: it joins after it;
     8  vinyl night toggled mid-record stepped the tape wow's swing (a click): it glides, and a load still sets it.
   Every section fails on v1.470. */
/* this suite's param mock: every automation call is kept, in order, on the param (ev) */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(async function(){
  /* every node made, by id (the graph walks read a shaper's oversampling off its node) */
  const BYID=new Map(); let CAP=null;
  for(const m of ['createGain','createBiquadFilter','createOscillator','createBufferSource','createDelay','createWaveShaper','createConstantSource','createStereoPanner','createDynamicsCompressor','createConvolver','createChannelSplitter','createChannelMerger']){
    const f0=Ctx.prototype[m]; Ctx.prototype[m]=function(){ const n=f0.apply(this,arguments); BYID.set(n.__id,n); if(CAP) CAP.push(n); return n; }; }
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const db=x=>20*Math.log10(Math.max(1e-12,x)), f2=x=>(x>=0?'+':'')+x.toFixed(2);
  const d=decks[0], A=d.audio;
  const NAME=new Map(); for(const k of Object.keys(A)){ const n=A[k]; if(n&&n.__id&&!NAME.has(n.__id)) NAME.set(n.__id,k); }
  if(fx&&fx.in) NAME.set(fx.in.__id,'fx.in'); if(imcOut) NAME.set(imcOut.__id,'imcOut');
  const nm=id=>{ if(NAME.has(id)) return NAME.get(id); const nx=[...(OUT.get(id)||[])].map(e=>NAME.get(e[1])).find(Boolean); return 'the '+names[id]+(nx?' into '+nx:''); };
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const spec=(i,style,o)=>Object.assign({seed:S9(i,o&&o.salt),style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:3+(i%6)},o||{});
  const find=(styles,ok,salt,cap)=>{ for(let i=0;i<(cap||600);i++){ const tr=composeTrack(spec(i,styles[i%styles.length],{salt})); if(ok(tr)) return tr; } return null; };
  const settle=s=>{ AC.currentTime+=s; fireEnded(); };
  /* the value a param has at time t, by the spec's rules, from the calls kept on it (sets and targets, what these use) */
  const valAt=(prm,t,v0)=>{ let c={k:'c',v:v0,t:0}; const ev=(prm&&prm.ev)||[];
    const at=(c,x)=>c.k==='c'?c.v:c.target+(c.v0-c.target)*Math.exp(-(x-c.t)/Math.max(1e-9,c.tau));
    for(const e of ev){ const m=e[0];
      if(m==='setValueAtTime'){ if(e[2]>t) break; c={k:'c',v:e[1],t:e[2]}; }
      else if(m==='setTargetAtTime'){ if(e[2]>t) break; c={k:'t',v0:at(c,e[2]),target:e[1],t:e[2],tau:e[3]}; } }
    return at(c,t); };

  /* ------------------------------------------------------------------ 1 */
  console.log('1  every oversampled shaper meets its bypass in time');
  /* A walk of the audio graph: each signal source (a deck's input bus, an oscillator, the output of a delay or a reverb,
     which is a signal of its own) is followed through every node, counting the shapers' oversampling and the
     compressors' pre-delay on the way. A node the same source reaches by two paths that count differently is where
     a signal meets itself late: a comb. */
  const osOf=id=>{ const n=BYID.get(id), o=n&&n.oversample; return (typeof o==='string'&&o!=='none')?o:null; };   // never set is 'none', as in a browser
  function census(seeds){
    const sig=new Map(), q=[];
    const push=(n,src,s)=>{ let m=sig.get(n); if(!m) sig.set(n,m=new Map()); let set=m.get(src); if(!set) m.set(src,set=new Set()); if(set.has(s)) return; set.add(s); q.push([n,src,s]); };
    for(const id of seeds) push(id,id,'');
    while(q.length){ const [n,src,s]=q.shift(); const o=OUT.get(n); if(!o) continue;
      for(const e of o){ const t=e[1], k=names[t];
        if(k==='delay'||k==='convolver'){ push(t,t,''); continue; }
        let add=null; if(k==='shaper') add=osOf(t); else if(k==='comp') add='c';
        push(t,src,add?(s?s+'+':'')+add:s); } }
    const norm=s=>s.split('+').filter(Boolean).sort().join('+');
    const bad=[];
    for(const [n,m] of sig) for(const [src,set] of m){ const u=new Set([...set].map(norm)); if(u.size>1){
      const preds=[...edges].filter(e=>e[1]===n).map(e=>e[0]), merge=preds.some(p=>{ const pm=sig.get(p), ps=pm&&pm.get(src); return ps&&new Set([...ps].map(norm)).size===1; });
      if(merge) bad.push(nm(n)+' meets '+nm(src)+' at '+[...u].map(x=>x||'0').join(' and ')); } }
    return bad; }
  const seeds=['pump','dry','percBus','pIn','cBus','cdIn','cRvIn','padIn','rIn','bassHP','aBus','mIn','g','fastIn','vdIn'].map(k=>A[k]).filter(x=>x&&x.__id).map(x=>x.__id).concat([fx.in.__id]);
  { const t0=AC.currentTime+.1, found=new Set();
    driveSet(A,.45,.7,t0,.12);                                                   // the drive stage plugged in, as a throw does
    if(A.crushGate) A.crushGate.open();                                          // the crusher too (v1.471)
    for(const k of ['drumParGate','pRvGate','pDlGate']) if(A[k]) A[k].open();
    for(const id of Object.keys(A.mdGate)){ const g=A.mdGate[id]; g.open(); census(seeds).forEach(x=>found.add(x)); g.closeNow(); }
    must('1  the deck and the master chain, every stage in turn: no comb', found.size===0, found.size?[...found].slice(0,3).join('; '):'5 topologies x the drive, crusher, parallel, rooms'); }
  { const sh=A.dwsDryOs, inp=sh&&[...edges].filter(e=>e[1]===sh.__id).map(e=>BYID.get(e[0]))[0];
    const trim=inp&&inp.gain?inp.gain.value:NaN, C=sh&&sh.curve, n=C?C.length:0;
    const y=x=>{ const u=x*trim, v=(u+1)*.5*(n-1), k=Math.max(0,Math.min(n-2,Math.floor(v))), f=v-k; return C[k]*(1-f)+C[k+1]*f; };
    let worst=NaN; if(n>=2){ worst=0; for(let x=-3.9;x<=3.9;x+=.05) worst=Math.max(worst,Math.abs(y(x)-x)); }
    must('1  the drive dry leg: an identity on the drive own oversampling', !!sh&&sh.oversample===A.dws.oversample&&sh.oversample==='2x'&&worst<1e-6, sh?('oversample '+sh.oversample+' (the wet leg '+A.dws.oversample+'), unity to +/-3.9 within '+worst.toExponential(1)):'v1.470: the dry leg passes no shaper');
    try{ setEco(true); } catch(e){}
    const eco=[A.dws.oversample,sh&&sh.oversample];
    try{ setEco(false); } catch(e){}
    const off=[A.dws.oversample,sh&&sh.oversample];
    must('1  ... and ECO turns both, so they never disagree', eco[0]===eco[1]&&off[0]===off[1]&&eco[0]==='none'&&off[0]==='2x', 'ECO on '+eco.join('/')+', off '+off.join('/')); }
  { /* the voices: a driven bass and every chord engine, as records draw them, followed from their own sources */
    const voiceBad=new Set(); let nV=0, nOs=0; const out=AC.createGain();
    const ST=Object.keys(STYLES);
    for(let i=0;i<60;i++){ let tr; try{ tr=composeTrack(spec(i,ST[i%ST.length],{salt:71})); }catch(e){ continue; }
      const v=tr.voice||{}, srcs=[]; CAP=srcs;
      try{ const vb=Object.assign({},v.bass,{drive:Math.max(.6,(v.bass&&v.bass.drive)||0)});
        if(vb.model==='303'){ const dk={i:0,audio:{pump:out,fastIn:out},track:tr}; play303(dk,1,36,.3,1,900,vb,null,null); }
        else playBass(out,1,36,.3,1,900,vb,null,null);
        for(const eng of ['ensemble','rhodes','organ','piano','felt','strings','dusty','pluckstr','hoover','dubstab'])
          playChord(out,1,[57,60,64,67],.45,1.2,(v.chd&&v.chd.lp)||2400,Object.assign({},v.chd,{engine:eng,mode:'stab',dly:0,rev:0,toneMul:1}),null,null,'chd');
        if(tr.arp) playArpNote(out,null,1,72,.2,Object.assign({},tr.arp,{drv:Math.max(1.5,tr.arp.drv||0)}),1);   // and a driven arp note
      }catch(e){} CAP=null;
      const sources=srcs.filter(n=>['osc','buffer','const'].indexOf(names[n.__id])>=0).map(n=>n.__id);
      nOs+=srcs.filter(n=>names[n.__id]==='shaper'&&osOf(n.__id)).length;
      nV++; census(sources).forEach(x=>voiceBad.add(x)); }
    must('1  the voices (driven bass and arp, ten chord engines): no comb', voiceBad.size===0&&nOs>100, voiceBad.size?[...voiceBad].slice(0,2).join('; '):nV+' records, '+nOs+' oversampled shapers on the way'); }

  /* ------------------------------------------------------------------ 2 */
  console.log('');
  console.log('2  the band gestures land on the music they move');
  { const gest=[['preDrop',['gLow'],8,0,.3,.04],['loCut',['gLow'],8,0,.08,.05],['isoStab',['gLow','gHigh'],1,0,.03,.04],['hatChoke',['gHigh'],1,.05,.05,.15]];
    const rows=[]; let ok=true;
    for(const [kind,bands,beats,depth,tIn,tOut] of gest){
      for(const b of ['gLowFx','gMidFx','gHighFx']){ A[b].gain.ev.length=0; }
      BAND_LEASE[0]={}; const when=AC.currentTime+1, len=beats*.5;
      bandGesture(d,bands,kind,when,len,depth,tIn,tOut);
      const L=A[bands[0]+'Fx'].gain, back=valAt(L,when+len+LANE_ALIGN,1), cutAt=valAt(L,when+LANE_ALIGN,1), first=L.ev.find(e=>e[0]==='setTargetAtTime');
      const snapIn=tIn<=.05, snapOut=tOut<=.05;
      if(snapOut) ok=ok&&back>=.99; else ok=ok&&first&&L.ev.filter(e=>e[0]==='setTargetAtTime')[1][2]>=when+len+LANE_ALIGN-1e-9;
      if(snapIn) ok=ok&&Math.abs(cutAt-depth)<=.01; else ok=ok&&first&&first[2]>=when+LANE_ALIGN-1e-9;
      rows.push(kind+' '+(snapOut?'back '+back.toFixed(2):'')+(snapIn?' cut '+cutAt.toFixed(2):'')); }
    must('2  a snap is done as its beat reaches the isolator, a slow one starts', ok, rows.join(', ')+' (v1.470: the drop kick met the lows at 0.26)'); }
  { BAND_LEASE[0]={}; A.gLowFx.gain.ev.length=0; const when=AC.currentTime+1, len=8*.5;
    bandGesture(d,['gLow'],'preDrop',when,len,0,.3,.04);
    const L=A.gLowFx.gain, k=[0,.003,.006,.012].map(x=>valAt(L,when+len+x,1));
    must('2  the pre-drop cut: the lows whole when the drop arrives, no step', k[3]>=.99&&k[0]<.05&&k[1]<k[2], 'the low band at +0/3/6/12 ms: '+k.map(x=>x.toFixed(2)).join(' / ')); }

  /* ------------------------------------------------------------------ 3 */
  console.log('');
  console.log('3  every lowpass at rest is flat');
  /* the spec's lowpass, Q in dB, at 44.1 kHz */
  const lpMag=(f0,Qdb,f,fs)=>{ fs=fs||44100; const w0=2*Math.PI*f0/fs, al=Math.sin(w0)/(2*Math.pow(10,Qdb/20)), c=Math.cos(w0), b=[(1-c)/2,1-c,(1-c)/2], a=[1+al,-2*c,1-al], w=2*Math.PI*f/fs;
    let re=0,im=0,re2=0,im2=0; for(let k=0;k<3;k++){ re+=b[k]*Math.cos(-k*w); im+=b[k]*Math.sin(-k*w); re2+=a[k]*Math.cos(-k*w); im2+=a[k]*Math.sin(-k*w); } return Math.sqrt((re*re+im*im)/(re2*re2+im2*im2)); };
  const stack=(secs,f,fs)=>db(secs.reduce((p,s)=>p*lpMag(s[0],s[1],f,fs),1));
  const peak=secs=>{ let m=-99; for(let f=1000;f<=17000;f+=250) m=Math.max(m,stack(secs,f)); return m; };
  { const tr=find(['tech house','deep minimal','minimal 909'],t=>!!(t.arp&&t.modular)||!!t.arp,3,400)||composeTrack(spec(1,'tech house'));
    loadDeck(0,tr); parkDeck(d,AC.currentTime);
    const deck=[[A.f.frequency.value,A.f.Q.value],[A.fB.frequency.value,A.fB.Q.value]], master=[[fx.lp.frequency.value,fx.lp.Q.value]];
    let bar0=0; while(bar0<(tr.totalBars||64)-1&&musicMotionValue(tr,bar0,'grooveFilter')!==1) bar0++;   // a bar where the groove filter rests
    d.step=bar0*16; try{ scheduleDeckStep(d,AC.currentTime+.1,.1); }catch(e){}
    const g0=musicMotionValue(tr,bar0,'grooveFilter');
    const perc=[[A.percLp.frequency.value,A.percLp.Q.value]], arp=[[A.aLp.frequency.value,A.aLp.Q.value]], mod=[[A.mLp.frequency.value,A.mLp.Q.value]];
    const lanes={'every lane (the deck pair, the master)':deck.concat(master),'the hats and percussion':perc.concat(deck,master),'the arp':arp.concat(deck,master),'the modular':mod.concat(deck,master)};
    const singles=master.concat(perc,arp,mod);
    must('3  no lowpass rests above 0 dB anywhere to 17 kHz', g0===1&&peak(deck)<=.01&&singles.every(s=>peak([s])<=.01), 'the deck pair '+deck.map(s=>(s[0]/1000).toFixed(2)+'k Q '+s[1].toFixed(2)).join(' + ')+'; the singles '+singles.map(s=>(s[0]/1000).toFixed(2)+'k Q '+s[1].toFixed(2)).join(', '));
    const R=Object.entries(lanes).map(([k,s])=>[k,stack(s,14000),stack(s,16000),stack(s,17000)]);
    must('3  each lane flat within 0.5 dB to 16 kHz (the hats were +5.0)', R.every(r=>r[1]<=.05&&r[2]<=.05&&r[3]<=.05&&r[2]>=-.5&&r[1]>=-.5), R.map(r=>r[0].split(' (')[0]+' '+f2(r[1])+'/'+f2(r[2])+'/'+f2(r[3])).join('; ')+' dB at 14/16/17 kHz');
    must('3  the deck pair parks as one open corner, fourth-order Butterworth', Math.abs(deck[0][0]-deck[1][0])<1e-6&&deck[0][0]>=18000&&Math.abs(stack(deck,deck[0][0])+3.01)<.05, 'poles at '+deck.map(s=>s[0].toFixed(0)).join(' and ')+' Hz, '+stack(deck,deck[0][0]).toFixed(2)+' dB at the corner');
    /* and a ride still sings: the deck filter's own resonance, the groove filter closed */
    lpQ(A,4,AC.currentTime,.1); const sing=peak([[2000,A.f.Q.value],[2240,A.fB.Q.value]]); parkDeck(d,AC.currentTime);
    let gMin=1, barMin=0; for(let b=0;b<(tr.totalBars||128);b++){ const g=musicMotionValue(tr,b,'grooveFilter'); if(g<gMin){ gMin=g; barMin=b; } }
    let qClosed=NaN; if(gMin<.5){ d.step=barMin*16; try{ scheduleDeckStep(d,AC.currentTime+.2,.1); }catch(e){} qClosed=A.percLp.Q.value; }
    must('3  ... and the rides still sing on top of it', sing>3&&(gMin>=.5||qClosed>=BUTTERWORTH_DB+(7.5-BUTTERWORTH_DB)*(1-gMin)-1e-6), 'lpQ 4: +'+sing.toFixed(1)+' dB; the groove filter at '+gMin.toFixed(2)+': percussion Q '+(isFinite(qClosed)?qClosed.toFixed(2):'n/a')); }

  /* ------------------------------------------------------------------ 4 */
  console.log('');
  console.log('4  the distortion arc\\u2019s crush is on the audio clock');
  { const tr=find(Object.keys(STYLES),t=>!!t.mfxRide&&t.sections&&t.sections.some(s=>(s.f-.45)/.55>.7)&&t.sections.some(s=>(s.f-.45)/.55<=.55),5,1500);
    if(!tr){ must('4  a record with the distortion arc', false, 'none found'); }
    else{
      loadDeck(0,tr); const c0=A.mxCrush.curve, hard=[], soft=[];
      let at=0; for(const s of tr.sections){ const amt=Math.max(0,Math.min(1,(s.f-.45)/.55)); (amt>.55?hard:soft).push([at,amt]); at+=s.b; }
      const swaps=[]; const wets=[];
      for(const [bar,amt] of [hard[0],soft[soft.length-1]||soft[0],hard[hard.length-1]]){ if(!bar&&bar!==0) continue;
        const when=AC.currentTime+1; const before=A.mxCrush.curve;
        barTextures(d,bar,when,tr);
        if(A.mxCrush.curve!==before) swaps.push(bar);
        const W=A.crushWet&&A.crushWet.gain.ev.filter(e=>e[0]==='setTargetAtTime').slice(-1)[0];
        wets.push([bar,amt,W,when]); settle(1.5); }
      must('4  no bar swaps the crusher\\u2019s curve; the load set it', swaps.length===0&&c0&&c0.length>1, swaps.length?'swapped on bar(s) '+swaps.join(', ')+' when they were scheduled':'one curve, set at the load ('+(c0?c0.length:0)+' points)');
      const okV=wets.every(([bar,amt,W])=>W&&Math.abs(W[1]-(amt>.55?Math.pow(2,7-(12-amt*5)):0))<1e-9);
      must('4  a bar rides the wet, as deep as the word length asked', okV&&wets.every(([b,a,W])=>W&&W[3]<=.01), wets.map(([b,a,W])=>'bar '+b+' (a '+a.toFixed(2)+'): wet '+(W?W[1].toFixed(2):'none')).join(', '));
      const lag=wets.map(([b,a,W,when])=>W?W[2]-when:NaN);
      must('4  ... landing as the bar reaches the crusher', lag.every(x=>Math.abs(x-(LANE_ALIGN+COMP_LOOKAHEAD))<1e-9), lag.every(isFinite)?'at the bar +'+(lag[0]*1000).toFixed(1)+' ms (the lanes, then the deck compressor)':'v1.470: no wet to ride');
      settle(2); }
    /* the record's own crush: full wet at the load; none: the crusher unplugged */
    const tc=find(Object.keys(STYLES),t=>!t.mfxRide&&t.mfx&&t.mfx.crush>0,7,1500), tn=find(Object.keys(STYLES),t=>!t.mfxRide&&t.mfx&&!(t.mfx.crush>0),9,200);
    let s1='', s2='';
    if(tc){ loadDeck(0,tc); s1=(A.crushWet?A.crushWet.gain.value:'-')+'/'+(A.crushDry?A.crushDry.gain.value:'-')+(A.crushGate&&A.crushGate.on?' plugged':' not plugged'); }
    if(tn){ loadDeck(0,tn); s2=(A.crushWet?A.crushWet.gain.value:'-')+'/'+(A.crushDry?A.crushDry.gain.value:'-')+(A.crushGate&&A.crushGate.on?' plugged':' not plugged'); }
    must('4  a crushing record crushes in full; the rest leave it unplugged', !!A.crushGate&&s1==='1/0 plugged'&&s2==='0/1 not plugged', 'crush record wet/dry '+s1+'; plain record '+s2); }

  /* ------------------------------------------------------------------ 5 */
  console.log('');
  console.log('5  SATURATE holds its level, MASTER only moves the level');
  { const ss=v=>{ setSaturation(v); const C=sat.ws.curve, n=C.length, h=2/(n-1), m=(n-1)/2; const slope=(C[Math.floor(m)+1]-C[Math.ceil(m)-1])/((Math.floor(m)+1-(Math.ceil(m)-1))*h);
      return db(sat.in.gain.value*slope*sat.out.gain.value); };
    const g=[0,20,50,100].map(ss); setSaturation(20);
    must('5  SATURATE: one small-signal level at 0, 20, 50 and 100%', Math.max(...g)-Math.min(...g)<.05, g.map(f2).join(' / ')+' dB (v1.470: +1.6 / +2.4 / +3.8 / +6.2)');
    must('5  ... the default the chain was tuned at, to the bit', Math.fround(sat.out.gain.value)===Math.fround(1/1.18), 'out '+sat.out.gain.value.toFixed(6)); }
  { const el=document.getElementById('masterVol'), xf=imcShapers.xf, clip=imcShapers.clip;
    const between=(a,b)=>{ const seen=new Set(), q=[[a.__id,[]]], paths=[]; while(q.length){ const [n,p]=q.shift(); if(n===b.__id){ paths.push(p); continue; } if(seen.has(n)) continue; seen.add(n); for(const e of (OUT.get(n)||[])) q.push([e[1],p.concat([e[1]])]); } return paths[0]||[]; };
    const pre=between(sat.makeup,xf), post=between(xf,clip);
    const snap=ids=>ids.map(id=>{ const n=BYID.get(id); return n&&n.gain?n.gain.value:null; });
    el.oninput({target:{value:'80'}});   // the slider at its default, as a page opens with it
    const a0=snap(pre), b0=snap(post);
    el.oninput({target:{value:'100'}});
    const a1=snap(pre), b1=snap(post);
    el.oninput({target:{value:'80'}});
    const movedPre=a0.some((v,i)=>v!==a1[i]), movedPost=b0.map((v,i)=>v!==b1[i]?i:-1).filter(i=>i>=0);
    must('5  MASTER: the finisher is fed the same whatever the slider says', !movedPre, movedPre?'v1.470: the volume sits in front of the glue and the transformer':'the feed '+(BYID.get(pre[0])&&BYID.get(pre[0]).gain?BYID.get(pre[0]).gain.value:'?')+', fixed');
    must('5  ... the volume sits after the transformer, before the guard', movedPost.length===1&&Math.abs(b1[movedPost[0]]/b0[movedPost[0]]-1.25)<1e-9, movedPost.length?'80 -> 100: x'+(b1[movedPost[0]]/b0[movedPost[0]]).toFixed(3)+' between the transformer and the guard':'nothing between them moves'); }

  /* ------------------------------------------------------------------ 6 */
  console.log('');
  console.log('6  the arp\\u2019s echo feedback is the record\\u2019s');
  { const got=[]; for(let i=0;i<300&&got.length<6;i++){ const tr=composeTrack(spec(i,['trance','tech house','acid','progressive house'][i%4],{salt:13})); if(!tr.arp) continue;
      loadDeck(0,tr); got.push([tr.arp.fb,A.aFb?A.aFb.gain.value:(A.aDl&&A.aDl.__id?'not exported':'?')]); }
    must('6  each record\\u2019s arp echoes at its own feedback', got.length>=3&&got.every(([w,h])=>typeof h==='number'&&Math.abs(w-h)<1e-9)&&new Set(got.map(g=>g[0].toFixed(3))).size>1,
      got.map(([w,h])=>w.toFixed(2)+(typeof h==='number'?' -> '+h.toFixed(2):' -> '+h)).join(', ')+' (v1.470: .45 for all)'); }

  /* ------------------------------------------------------------------ 7 */
  console.log('');
  console.log('7  the needle drop is heard on a closed fader');
  { const shut=new Set([A.g,A.gCut,A.gLow,A.gMid,A.gHigh].map(x=>x.__id));
    const reach=(from,to)=>{ const seen=new Set([from.__id]), q=[from.__id]; while(q.length){ const n=q.shift(); if(n===to.__id) return true; for(const e of (OUT.get(n)||[])){ const t=e[1]; if(shut.has(t)||seen.has(t)) continue; seen.add(t); q.push(t); } } return false; };
    must('7  the needle reaches the master past the shut fader', reach(A.vinylNeedle,fx.in), reach(A.vinylNeedle,fx.in)?'it joins after the fader and the isolator':'v1.470: only through the fader');
    must('7  ... and the surface bed still crossfades with its deck', !reach(A.vinylGain,fx.in), 'the bed reaches the master only through the fader'); }

  /* ------------------------------------------------------------------ 8 */
  console.log('');
  console.log('8  vinyl night toggled mid-record glides the wow');
  { const tr=composeTrack(spec(4242,'tech house',{camelot:4,bpm:126,energy:5})); state.vinylNight=false;
    loadDeck(0,tr); const G=A.fltAmt.gain, F=A.fltLfo.frequency, n0=G.ev.length, atLoad=G.ev.slice(-1)[0];
    const sw0=valAt(G,AC.currentTime+.001,0);
    settle(2); state.vinylNight=true; const t1=AC.currentTime; vinylReskin();
    const evs=G.ev.slice(n0), glide=evs.filter(e=>e[0]==='setTargetAtTime'), stepped=evs.some(e=>e[0]==='setValueAtTime'||e[0]==='cancelScheduledValues');
    const target=tr.mfx.flutter<.0011?.0011*TAPE_WOW.refHz/tapeWowRate(tr):null;
    must('8  a toggle glides the swing on the clock, never steps it', glide.length>=1&&!stepped&&glide[0][3]>=.05&&(target==null||Math.abs(glide[0][1]-target)<1e-12), glide.length?'to '+(glide[0][1]*1000).toFixed(3)+' ms over tau '+glide[0][3]+' s (from '+(sw0*1000).toFixed(3)+')':'v1.470: wrote .value -- a step');
    const fr=F.ev.filter(e=>e[0]==='setValueAtTime'&&e[2]>=t1-1e-9);
    must('8  ... the rate too: nothing on the LFO steps mid-record', fr.length===0, fr.length?fr.length+' step(s) on the rate':'no step');
    state.vinylNight=false; loadDeck(0,tr);
    const last=G.ev.slice(-1)[0];
    must('8  a load still sets it, the deck silent', !!atLoad&&atLoad[0]==='setValueAtTime'&&last[0]==='setValueAtTime', atLoad?'at the load: '+atLoad[0]:'v1.470: .value at the load'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
