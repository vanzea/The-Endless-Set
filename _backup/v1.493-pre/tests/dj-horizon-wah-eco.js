require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE FAR FIELD AND THE CHORD BUS, KEPT WHOLE (review-v1.488.md, H4, H5 and H7).
   H4: a chord-space homecoming over a breakdown's last 8 bars lowers the far field's send while HORIZON's swell raises
   its return: in 37 of 110 swelling breakdowns over 424 records (v1.489) the send fell 2-2.9 dB under the 4 dB rise
   (rendered, a deep minimal breakdown: the far field rose 1.9 dB with the move, 4.6 with the space held).
   H5: the JAM wah's range was fixed in cents, as if the chord bus sat at 2.8 kHz: over a closed groove (its floor
   260 Hz) it swept 33-650 Hz and the chords vanished twice.
   H7: ECO swapped HORIZON's tail for the "short" one -- the same 3.5 s since v1.482, so it saved nothing -- and a new
   buffer empties the convolver: every toggle, auto-ECO's included, stopped the far field dead; and it unplugged the
   bloom and the shimmer before their 0.1 s fade had begun.
     1  over the records, no swelling breakdown's far-field send falls through its swell: the chord space comes home
        in the next section's first 8 bars instead;
     2  over a closed groove the wah stays at or above the bus's own cutoff, and at a 2.8 kHz bus it is the wah it was
        (an eighth of it to 2.5 times it: 350 Hz to 7 kHz around 2.8 kHz);
     3  ECO keeps the tail playing (the same buffer, never swapped), and the bloom and the shimmer stay plugged in
        until their fade has run. */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<4000) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const d=decks[0], A=d.audio;
  let FORCE=null; { const mmv=musicMotionValue; musicMotionValue=function(t,b,k){ return (FORCE&&FORCE[k]!=null)?FORCE[k]:mmv.apply(this,arguments); }; }

  console.log('1  the swell and the chord space');
  { const styles=Object.keys(STYLES); let swells=0, cut=0, moved=0; const ex=[];
    for(let i=0;i<424;i++){ const tr=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:110+(i%50),energy:1+(i%9),style:styles[i%styles.length],personaIdx:i%3,producerIdx:i%5});
      const hz=tr.voice&&tr.voice.chd&&tr.voice.chd.hz; if(!hz||!(hz.send>0)) continue; const Z=horizonSwellPlan(tr); if(!Z.length) continue;
      const M=musicMotionPlan(tr)||[];
      for(const z of Z){ swells++;
        const hm=b=>musicClamp(Math.sqrt(Math.max(1e-3,musicMotionValue(tr,b,'chordSpace'))),.7,1.4), dB=20*Math.log10(hm(z.to-.01)/hm(z.rise));
        if(dB<-1){ cut++; if(ex.length<2) ex.push(tr.genre+' bars '+z.from+'-'+z.to+': '+dB.toFixed(1)+' dB'); }
        const nx=M.find(x=>x.start===z.to), h9=nx&&(nx.motions||[]).find(m=>m.kind==='chordSpace'&&m.home&&m.start===0);
        if(h9&&h9.end*nx.bars<=8+1e-9) moved++; } }
    must('1  no far-field send falls through a swell', swells>50&&cut===0, cut+' of '+swells+' swelling breakdowns cut by more than 1 dB'+(ex.length?' ('+ex.join('; ')+')':'')+' (v1.489: 37 of 110)');
    must('1  ...the chord space comes home after it, over 8 bars', moved>0, moved+' homecomings in the next section\\u2019s first 8 bars'); }

  console.log('');
  console.log('2  the JAM wah');
  { let tr=null; for(let i=0;i<300&&!tr;i++){ const t9=composeTrack({seed:(i*2654435761+5)>>>0,style:'deep minimal',camelot:8,bpm:124,energy:5}); if(t9.chords.length&&t9.music&&t9.music.motion) tr=t9; }
    const wah=(F)=>{ loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; state.primary=0; d.xGain=1; const bar=24, when=AC.currentTime+.1; d.step=bar*16;
      FORCE=F; d.barCache=barMutations(tr,bar); d.barCache.bar=bar; onBar(d,bar,when); const fc=A.cLp.frequency.value; const n0=A.cLp.detune.ev.length;
      const RNDk=RND; RND=()=>0.18; try{ playJamRide(d,when); }finally{ RND=RNDk; FORCE=null; }
      const cents=A.cLp.detune.ev.slice(n0).filter(e=>e[0]==='setTargetAtTime').map(e=>e[1]);
      return {fc,lo:fc*Math.pow(2,Math.min(...cents)/1200),hi:fc*Math.pow(2,Math.max(...cents)/1200)}; };
    const shut=tr&&wah({grooveFilter:.06}), open=tr&&wah({grooveFilter:1,chordFilter:20});   /* the bus shut by the groove, and opened to its top */
    must('2  over a closed groove the chords stay in the wah', !!shut&&shut.fc<350&&shut.lo>=Math.min(350,shut.fc)-1e-6, shut?('the bus at '+Math.round(shut.fc)+' Hz, the wah '+Math.round(shut.lo)+'-'+Math.round(shut.hi)+' Hz (v1.489: '+Math.round(shut.fc/8)+'-'+Math.round(shut.fc*2.5)+')'):'no record');
    must('2  ...and over a bright bus it is the wah it was: an eighth to 2.5 times', !!open&&open.fc>=2800&&Math.abs(open.lo/open.fc-1/8)<1e-6&&Math.abs(open.hi/open.fc-2.5)<1e-6, open?('the bus at '+Math.round(open.fc)+' Hz, the wah '+Math.round(open.lo)+'-'+Math.round(open.hi)+' Hz'):'-'); }

  console.log('');
  console.log('3  ECO and the far field');
  { let tr=null; for(let i=0;i<200&&!tr;i++){ const t9=composeTrack({seed:(i*2654435761+9)>>>0,style:'ambient techno',camelot:5,bpm:120,energy:5}); const h9=t9.voice.chd.hz; if(h9&&h9.send>0&&h9.shim>0&&h9.bloom>0) tr=t9; }
    loadDeck(0,tr); const b0=A.hzConv.buffer; setEco(true); const b1=A.hzConv.buffer, shimOn=A.hzShGate.on, bloomOn=A.hzBloomGate.on;
    AC.currentTime+=1; fireEnded(); const shimOff=!A.hzShGate.on, bloomOff=!A.hzBloomGate.on;
    setEco(false); const b2=A.hzConv.buffer;
    must('3  ECO keeps the tail playing: the same buffer, on and off', !!b0&&b1===b0&&b2===b0, (b1===b0?'kept':'swapped for the '+(b1?b1.duration.toFixed(1):'-')+' s one, which empties the convolver')+' (the record\\u2019s '+(b0?b0.duration.toFixed(1):'-')+' s tail)');
    must('3  the bloom and the shimmer fade before they are unplugged', bloomOn&&shimOn&&bloomOff&&shimOff, 'right after ECO: bloom '+(bloomOn?'plugged':'unplugged')+', shimmer '+(shimOn?'plugged':'unplugged')+'; a second later: '+(bloomOff&&shimOff?'both unplugged':'still plugged')); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
