require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.479 -- THE REWIND IS A BACKSPIN; THE SLAM BRAKES ON ITS LAST BEAT. Reported as a fault: "Every now and then there
   are some timing problems. The engine slows down or stops, a few seconds later it starts again. It sounds like some CPU
   problem", and asked what the sound did: "pitch drops, then silence". It was the DJ: the rewind stopped the record like
   a turntable losing its power (two beats of tape slowing to nothing, silence to the next bar, the drop again), and the
   slam spun the outgoing record down over 1.6 bars and left the rest of its last two bars silent. A machine that cannot
   keep up sounds just like that. What a DJ does instead, and what this suite asks:
     1  the rewind, through a real deck on the Web Audio emulator (tools/lib/spin.js, a 440 Hz tone): the record is
        caught (its speed falls to nothing in 35 ms), thrown back -- the tape reads its past backwards, three and a half
        times the record's speed -- and slows as it spins; the spin fades, nothing sounds until the drop, and the drop
        comes half a bar after the catch, on the pulse the spin interrupted, at full level and the original pitch;
     2  the slam: the outgoing record plays at its own speed until its last beat, brakes over that beat to a stop, and is
        silent from the stop to its end;
     3  at every tempo from 60 to 200 BPM the backspin's tape stays inside the tape line's two seconds, plays the record
        backwards, and drops on a beat with a breath of silence before it;
     4  through the scheduler: once the record is caught nothing new is scheduled until it drops, the tape's output comes
        back to full on the drop, and a deck parked mid-spin is not left silent.
   Sections 1 to 3 fail on v1.478 (a tape stop of two beats, the drop a bar after it; the slam's 1.6-bar spin-down).
   v1.483 -- THE REWIND IS OFF FOR NOW ("for now, disable the rewind"): DJ_MOVES.rewind. Sections 1 to 4 switch it on to
   hear and schedule it;
     5  with it off, the draw is still made where it always was and spends the record's chance (so every later decision
        of the night is the same), and nothing is caught: no backspin, no hold, the record plays on. */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};   // every automation call is kept, in order, on the param (ev)
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<600) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){ LOG.push(String(m).replace(/<[^>]*>/g,'')); }; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const HAS=typeof backspin==='function'&&typeof BACKSPIN==='object';
  const near=(r,t)=>{ let b=null; for(const x of r.rows) if(!b||Math.abs(x.t-t)<Math.abs(b.t-t)) b=x; return b; };
  const {render}=require('./sound/lib/render');

  console.log('1  the rewind is a backspin');
  { let rw=null; try{ rw=await render({kind:'spin',move:'rewind',bpm:124,seconds:5.2,at:2.5,win:.02}); }catch(e){ console.log('  '+String(e.message||e).split(String.fromCharCode(10))[0]); }
    const beat=60/124, len=HAS?BACKSPIN.len:2*beat;
    const caught=rw?near(rw,.03):null;
    must('1  the record is caught: its speed falls to nothing', !!caught&&caught.ratio!=null&&caught.ratio<.35, caught?'x'+(caught.ratio==null?'-':caught.ratio.toFixed(2))+' 30 ms after the catch (v1.478: .97, a tape slowing over two beats)':'no render');
    const spin=rw?rw.rows.filter(x=>x.t>.06&&x.t<len-.06&&x.ratio!=null):[], peak=spin.reduce((a,x)=>Math.max(a,x.ratio),0);
    must('   thrown back, its past read at three and a half times the speed', peak>3.2&&peak<3.9, 'fastest x'+peak.toFixed(2)+' (the tone\\u2019s pitch reads the speed, not its direction; section 3 reads the direction)');
    const tail=spin.filter(x=>x.t>.15), mono=tail.every((x,i)=>i===0||x.ratio<=tail[i-1].ratio+.02), last=tail.length?tail[tail.length-1].ratio:0;
    must('   and slows as it spins', tail.length>10&&mono&&last<1.6, tail.length?'x'+tail[0].ratio.toFixed(2)+' falling to x'+last.toFixed(2)+' by '+tail[tail.length-1].t.toFixed(2)+' s':'-');
    const quiet=rw?rw.rows.filter(x=>x.t>len+.03&&x.t<rw.restart-.02):[], loud=quiet.reduce((a,x)=>Math.max(a,x.db),-200);
    must('   the spin fades, and nothing sounds until the drop', quiet.length>8&&loud<-40, 'loudest '+loud.toFixed(0)+' dB re the record over '+quiet.length+' windows');
    const sdr=beat/4, first=rw?rw.rows.filter(x=>x.t>rw.restart+.021&&x.t<rw.restart+.08):[];
    const fl=first.reduce((a,x)=>Math.min(a,x.db),0), fp=first.length?first[0].ratio:null;
    must('   the drop: half a bar on, on the pulse, at full level', !!rw&&Math.abs(rw.restart-8*sdr)<1e-6&&first.length>1&&fl>-1&&fp!=null&&Math.abs(fp-1)<.02,
         rw?(rw.restart/sdr).toFixed(1)+' sixteenths after the catch, then '+fl.toFixed(1)+' dB at x'+(fp==null?'-':fp.toFixed(2))+' (v1.478: 16, a bar on)':'no render'); }

  console.log('');
  console.log('2  the slam brakes on its last beat');
  { let sl=null; try{ sl=await render({kind:'spin',move:'slam',bpm:124,seconds:6,at:1,win:.02}); }catch(e){ console.log('  '+String(e.message||e).split(String.fromCharCode(10))[0]); }
    const beat=60/124, end=sl?sl.end:0;
    const before=sl?sl.rows.filter(x=>x.t>.05&&x.t<end-beat-.02):[], steady=before.every(x=>x.ratio!=null&&Math.abs(x.ratio-1)<.02&&Math.abs(x.db)<1);
    must('1  the record plays at its own speed until its last beat', !!sl&&before.length>50&&steady, sl?(before.length*.02).toFixed(2)+' s at x1 and full level (v1.478: slowing from 1.75 bars before its end)':'no render');
    const sp=sl?[.25,.5,.75].map(u=>near(sl,end-beat+u*beat)).map(x=>x&&x.ratio):[];
    must('   it brakes over that beat, in a straight line to a stop', sp.length===3&&sp.every((v,i)=>v!=null&&Math.abs(v-[.75,.5,.25][i])<.06), 'speed '+sp.map(v=>v==null?'-':v.toFixed(2)).join(', ')+' at a quarter, half and three quarters of it');
    const after=sl?sl.rows.filter(x=>x.t>end-.05&&x.t<end+.3):[], al=after.reduce((a,x)=>Math.max(a,x.db),-200);
    must('   and is silent from the stop', after.length>5&&al<-40, 'loudest '+al.toFixed(0)+' dB re the record (the next one drops on the downbeat)'); }

  console.log('');
  console.log('3  at every tempo');
  { const rows=[]; const d=decks[0], A=d.audio;
    d.track=composeTrack({seed:5,style:'tech house',camelot:5,bpm:124,energy:5}); d.i=0;
    for(const bpm of [60,80,100,124,140,160,174,190,200]){
      transport.bpm=bpm; const beat=60/bpm, when=AC.currentTime+1;
      A.tapeSpin.ev.length=0; doRewind(d,when);
      const ramps=A.tapeSpin.ev.filter(e=>e[0]==='linearRampToValueAtTime'), maxD=ramps.reduce((a,e)=>Math.max(a,e[1]),0);
      let back=0; for(let k=1;k<ramps.length;k++){ const sl=(ramps[k][1]-ramps[k-1][1])/(ramps[k][2]-ramps[k-1][2]); if(sl>1) back=Math.max(back,sl-1); }
      const sd=beat/4; let tR=when; while(tR<d.holdUntil-1e-9) tR+=sd; const beats=(tR-when)/beat, len=HAS?BACKSPIN.len:0;
      rows.push({bpm,maxD,back,beats,breath:tR-when-len});
      d.holdUntil=null; d.holdFrom=null; rewindRelease(d,tR); }
    const inside=rows.every(r=>r.maxD+.006+.01<2), backward=rows.every(r=>r.back>3), onBeat=rows.every(r=>HAS&&Math.abs(r.beats-Math.round(r.beats))<1e-6&&r.breath>=.1);
    must('1  the tape stays inside its two seconds', HAS&&inside, 'at most '+Math.max(...rows.map(r=>r.maxD)).toFixed(2)+' s behind (the line holds 2 s)');
    must('   and plays the record backwards', HAS&&backward, 'the delay grows at up to '+Math.min(...rows.map(r=>r.back+1)).toFixed(1)+' s a second: '+Math.min(...rows.map(r=>r.back)).toFixed(1)+'x in reverse (v1.478: never faster than time)');
    must('   the drop on a beat, with a breath before it', onBeat, rows.map(r=>r.bpm+': '+r.beats.toFixed(1)+' beats ('+r.breath.toFixed(2)+' s)').join(', ')); }

  console.log('');
  console.log('4  through the scheduler');
  { const d=decks[0]; decks[0]=mkDeck(0); decks[1]=mkDeck(1); state.inTransition=false; state.queued=null; state.commissioning=false; state.closing=false; state.loopOn=false; state.jamOn=false; state.primary=0; Q.length=0; transport.running=true;
    state.personaIdx=0; state.personaLen=1e9; state.personaRun=0; state.guest=null;
    const tr=composeTrack({seed:707,style:'deep minimal',camelot:5,bpm:124,energy:5}); AC.currentTime+=10; loadDeck(0,tr); const D=decks[0], A=D.audio; D.xGain=1;
    transport.bpm=transport.targetBpm=tr.bpm; transport.nextT=AC.currentTime+.05; D.step=16*16;
    const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } } };
    let t0=null, tR=null; const W=doRewind, R=rewindRelease, cdb=currentDjBehaviour, rw0=DJ_MOVES.rewind; DJ_MOVES.rewind=true;   // switched on to schedule it (v1.483)
    doRewind=function(dd,when){ if(t0==null) t0=when; return W.apply(this,arguments); };
    rewindRelease=function(dd,when){ if(tR==null) tR=when; return R.apply(this,arguments); };
    currentDjBehaviour=function(){ return Object.assign({},cdb(),{rewind:1e3}); };   // the draw let through
    const hits=[]; const k0={playKick,playHat,playBass}; const cnt=f=>function(out,t){ hits.push(t); return f.apply(this,arguments); };
    playKick=cnt(k0.playKick); playHat=cnt(k0.playHat); playBass=cnt(k0.playBass);
    try{ for(let k=0;k<6000;k++){ AC.currentTime+=.025; try{ tick(); drain(); }catch(e){} if(k%40===39) fireEnded(); if(tR!=null&&AC.currentTime>tR+1) break; } }
    finally{ doRewind=W; rewindRelease=R; currentDjBehaviour=cdb; playKick=k0.playKick; playHat=k0.playHat; playBass=k0.playBass; DJ_MOVES.rewind=rw0; }
    const held=t0!=null&&tR!=null?hits.filter(t=>t>t0+.04&&t<tR-.005).length:-1, after=tR!=null?hits.filter(t=>t>=tR-.005&&t<tR+.6).length:0;
    must('1  once the record is caught, nothing new until it drops', t0!=null&&tR!=null&&held===0&&after>0, t0==null?'no rewind':held+' notes inside the hold, '+after+' in the first 0.6 s after the drop');
    const ev=A.mdIn.gain.ev, lastRamp=ev.filter(e=>e[0]==='linearRampToValueAtTime').pop();
    must('   the tape\\u2019s output comes back to full on the drop', HAS&&!!lastRamp&&lastRamp[1]===1&&tR!=null&&Math.abs(lastRamp[2]-tR)<1e-9, lastRamp?'ramped to '+lastRamp[1]+' at the drop':'never written (v1.478: the rewind never touched it)');
    doRewind(D,AC.currentTime+.2); parkDeck(D,AC.currentTime+.3); const lt=A.mdIn.gain.ev.filter(e=>e[0]==='setTargetAtTime').pop();
    must('   and a deck parked mid-spin is not left silent', HAS&&!!lt&&lt[1]===1, lt?'parked to '+lt[1]:'not reset'); }

  console.log('');
  console.log('5  the rewind is off for now (v1.483)');
  { /* the same record and the same forced draw, the switch as it ships, then on: where the draw is spent, and what is played */
    const once=on=>{ decks[0]=mkDeck(0); decks[1]=mkDeck(1); state.inTransition=false; state.queued=null; state.commissioning=false; state.closing=false; state.loopOn=false; state.jamOn=false; state.primary=0; Q.length=0; transport.running=true;
      state.personaIdx=0; state.personaLen=1e9; state.personaRun=0; state.guest=null;
      const tr=composeTrack({seed:707,style:'deep minimal',camelot:5,bpm:124,energy:5}); AC.currentTime+=10; loadDeck(0,tr); const D=decks[0]; D.xGain=1;
      transport.bpm=transport.targetBpm=tr.bpm; transport.nextT=AC.currentTime+.05; D.step=16*16;
      const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } } };
      let called=null, spentAt=null; const W=doRewind, cdb=currentDjBehaviour, rw0=DJ_MOVES.rewind; if(on!=null) DJ_MOVES.rewind=on;
      doRewind=function(dd,when){ if(called==null) called=Math.floor(dd.step/16); return W.apply(this,arguments); };
      currentDjBehaviour=function(){ return Object.assign({},cdb(),{rewind:1e3}); };   // the draw let through
      const hits=[]; const k0={playKick}; playKick=function(out,t){ hits.push(t); return k0.playKick.apply(this,arguments); };
      try{ for(let k=0;k<1600;k++){ AC.currentTime+=.025; try{ tick(); drain(); }catch(e){} if(k%40===39) fireEnded(); if(spentAt==null&&D.didRewind) spentAt=Math.floor((D.step-1)/16); if(spentAt!=null&&Math.floor(D.step/16)>spentAt+4) break; } }
      finally{ doRewind=W; currentDjBehaviour=cdb; playKick=k0.playKick; DJ_MOVES.rewind=rw0; }
      return {called,spentAt,kicks:hits.length,held:!!D.holdUntil,cut:D.audio.gCut.gain.value}; };
    must('5  it ships switched off', DJ_MOVES.rewind===false);
    const off=once(null), on=once(true);
    must('5  the draw is still made, at the same bar, and spends the record\u2019s chance', off.spentAt!=null&&off.spentAt===on.spentAt, 'spent at bar '+off.spentAt+' (switched on: '+on.spentAt+')');
    must('5  and nothing is caught: no backspin, no hold, the record plays on', off.called==null&&!off.held&&off.cut>.99&&off.kicks>0, off.called==null?(off.kicks+' kicks through the bars after it, the cut at '+off.cut):'rewound at bar '+off.called);
    must('5  switched on, the same draw is a rewind again', on.called!=null, on.called!=null?'at bar '+on.called:'never'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });`);
