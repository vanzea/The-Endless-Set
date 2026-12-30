require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE GEAR CHANGE'S KICK HAS EVERY TONE ITS BARS ASK FOR (review-v1.488.md, H9). From a last peak's gear
   change a record plays its kick a semitone up, a voice of its own (kickShifted) whose hits are rendered ahead, with
   the record (kickPrepare) -- but its KICK TONE variants were built from the moves of the sections that reach past the
   change, and a section with no tone move of its own plays the tone the last move left, which can lie before the change.
   Hard techno seed 543445232 asked its shifted kick for x0.9 at its change (bar 72) on 1,728 of 3,456 gear-change specs
   at MOTION 300%: a step nobody rendered, so playKick rendered it inside the scheduler -- 9-46 ms of OpenKick on the
   main thread, at the drop. The shifted kick now takes every step the whole record's plan reaches.
     1  that record, played through the scheduler from two bars before its change to its end at MOTION 300%, its kick
        prepared as a commission prepares it: not one kick is rendered inside the scheduler;
     2  every bar from the change, on every gear-change spec of that seed tried (12 keys, 9 energies, 2 tempi, 5
        producers): the shifted kick was prepared with the step the bar asks for, at every velocity;
     3  and a census of 1,200 records of every style at 300%: the same. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push(f); return Q.length; }; global.clearTimeout=()=>{};
  const flush=()=>{ let n=0; while(Q.length&&n<5000){ const f=Q.shift(); n++; try{ f(); }catch(e){} } return n; };
  state.motionAmt=3;
  const VELS=[.3,.5,.62,.75,.9,1,1.2], sr=AC.sampleRate;
  /* the steps the shifted kick was prepared with, as kickPrepare hands them over (a commission: nothing rendered here) */
  const prepared=tr=>{ const W=new Map(), f=kickPrepareOne; kickPrepareOne=function(K,s,want){ W.set(kickKey(K,s),new Set(want.map(x=>x[0]+'|'+x[1]))); };
    try{ kickPrepare(tr); }finally{ kickPrepareOne=f; } return W; };
  const misses=tr=>{ const K=kickVoiceOf(tr.voice.kick), KS=kickShifted(K,kickShiftOf(tr)); if(KS===K) return null;
    const W=prepared(tr).get(kickKey(KS,sr))||new Set(), out=[];
    for(let bar=tr.harm.shiftBar;bar<tr.totalBars;bar++){ const tone=musicMotionValue(tr,bar,'kickTone');
      for(const v of VELS){ const st=kickSteps(KS,v,tone), k=st[0]+'|'+st[1]; if(!W.has(k)){ out.push('bar '+bar+' x'+st[1]+' (v '+st[0]+')'); break; } } }
    return out; };

  console.log('1  hard techno seed 543445232, through the scheduler at MOTION 300%');
  { const tr=composeTrack({seed:543445232,camelot:1,bpm:130,energy:1,style:'hard techno',producerIdx:2});
    const sb=tr.harm&&tr.harm.shiftBar;
    must('1  the record has its gear change', sb>=0&&kickShiftOf(tr)===1, 'at bar '+sb+' of '+tr.totalBars);
    initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
    kickPrepare(tr); flush();                                   /* the commission: its hits rendered ahead, in tasks of their own */
    loadDeck(0,tr); flush();
    const D=decks[0], f=kickVariant; let inSched=0, shifted=0; const why=[];
    kickVariant=function(K,E,vs,ts,s){ inSched++; if(why.length<3) why.push('x'+ts+' v'+vs); return f.apply(this,arguments); };
    const pk=playKick; playKick=function(o,t,v,vc){ if(vc&&vc.patch&&kickVoiceOf(vc).patch.osc1_pitch>kickVoiceOf(tr.voice.kick).patch.osc1_pitch*1.03) shifted++; return pk.apply(this,arguments); };
    const stepDur=60/tr.bpm/4; D.step=(sb-2)*16; let when=1;
    try{ while(D.step<tr.totalBars*16){ const s0=D.step; try{ scheduleDeckStep(D,when,stepDur); }catch(e){} if(D.step===s0) D.step++; when+=stepDur; AC.currentTime=when-.1; } }
    finally{ kickVariant=f; playKick=pk; }
    must('1  the shifted kick plays from the change', shifted>0, shifted+' hit(s) in the new key');
    must('1  and not one kick is rendered inside the scheduler', inSched===0, inSched?inSched+' render(s): '+why.join(', ')+' (wave 1: x0.9 at the change)':'none, over '+(tr.totalBars-sb+2)+' bars'); }

  console.log('');
  console.log('2  every gear-change spec of that seed: what each bar from the change asks for');
  { let n=0, missed=0; const ex=[];
    for(let cam=1;cam<=12;cam++) for(let e=1;e<=9;e++) for(const bpm of [130,145]) for(let pi=0;pi<5;pi++){
      let tr; try{ tr=composeTrack({seed:543445232,camelot:cam,bpm,energy:e,style:'hard techno',producerIdx:pi}); }catch(x){ continue; }
      if(!(tr.harm&&tr.harm.shiftBar>=0)) continue; const m=misses(tr); if(!m) continue; n++;
      if(m.length){ missed++; if(ex.length<2) ex.push('camelot '+cam+', energy '+e+', '+bpm+' BPM, producer '+pi+': '+m[0]); } }
    must('2  the specs with a gear change', n>=300, n);
    must('2  on every one, every bar finds its step prepared', missed===0, missed?missed+' of '+n+' miss one, e.g. '+ex.join('; ')+' (wave 1: 432 of 864)':'all '+n); }

  console.log('');
  console.log('3  a census, every style, MOTION 300%');
  { const ST=Object.keys(STYLES); let n=0, missed=0; const ex=[];
    for(let i=0;i<1200;i++){ let tr; try{ tr=composeTrack({seed:((i+7)*2654435761)>>>0,camelot:1+(i%12),bpm:110+(i%50),energy:1+(i%9),style:ST[i%ST.length],producerIdx:i%5}); }catch(x){ continue; }
      if(!(tr.harm&&tr.harm.shiftBar>=0)||!tr.voice.kick||!tr.voice.kick.patch) continue; const m=misses(tr); if(!m) continue; n++;
      if(m.length){ missed++; if(ex.length<2) ex.push(tr.genre+' '+tr.seed+': '+m[0]); } }
    must('3  every gear-change record finds every step prepared', n>=5&&missed===0, missed?missed+' of '+n+': '+ex.join('; '):n+' record(s) with a gear change'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
