require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
global.__PEV=[];
function mkParam(){ const o={value:0,ev:[],
  setValueAtTime(v,t){o.value=v;o.ev.push(['set',v,t]);},
  linearRampToValueAtTime(v,t){o.value=v;o.ev.push(['lin',v,t]);},
  exponentialRampToValueAtTime(v,t){o.value=v;o.ev.push(['exp',v,t]);},
  setTargetAtTime(v,t){o.value=v;o.ev.push(['tgt',v,t]);},
  cancelScheduledValues(){},cancelAndHoldAtTime(){}}; return o; }
global.mkParam=mkParam;
/* v1.509 -- THE LEAD HAS THREE VOICES (Endless_Set_Musical_Review.md, 3 "Chords and leads"). LEAD_VOICES, on: the voice is chosen once per
   record from a hash of its seed (40% the glass as before, 30% a legato PULSE, 30% a BREATH wavetable); the pulse glides in from the note
   before only on a CONNECTED note; the breath opens its lowpass slowly on a LONG note.
     1  the choice: deterministic, about 40/30/30 over 1200 seeds, all glass when the switch is off, and the composed record the same on or off
     2  the voices: the pulse and the breath play on their own waves; the glass is untouched
     3  portamento on connected notes only (pulse): a note a sixteenth after the last glides in, a phrase's first note does not, a far note does not
     4  the brightness swell (breath): a long note's lowpass moves, a short one's does not
   Fails on v1.508 (no LEAD_VOICES). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(88)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  console.log('1  the choice');
  const cnt={glass:0,pulse:0,breath:0}; for(let i=0;i<1200;i++){ cnt[leadVoiceOf({seed:(i*2654435761+17)>>>0})]++; }
  P('1200 seeds: glass / pulse / breath', cnt.glass+' / '+cnt.pulse+' / '+cnt.breath);
  must('1  about 40 / 30 / 30', Math.abs(cnt.glass/1200-.4)<.05&&Math.abs(cnt.pulse/1200-.3)<.05&&Math.abs(cnt.breath/1200-.3)<.05);
  must('1  deterministic: one seed, one voice', leadVoiceOf({seed:12345})===leadVoiceOf({seed:12345}));
  LEAD_VOICES.on=false; must('1  switched off, every record is the glass', [1,2,3,4,5,6,7,8].every(i=>leadVoiceOf({seed:i*977})==='glass')); LEAD_VOICES.on=true;
  const sp={seed:99,style:'deep house',bpm:122,camelot:8,energy:5,producerIdx:1,personaIdx:0};
  LEAD_VOICES.on=false; const t1=composeTrack(sp); LEAD_VOICES.on=true; const t2=composeTrack(sp);
  must('1  the composed record is the same on or off (the lead line and its voice settings)', JSON.stringify(t1.lead)===JSON.stringify(t2.lead)&&JSON.stringify(t1.bass)===JSON.stringify(t2.bass));
  console.log('');
  console.log('2  the voices');
  { const A0=decks[0].audio; let ok=true, why=''; try{ playLead(A0,1,60,.4,.8,{vibR:4,vibD:3,glow:2400},'pulse'); playLead(A0,2,60,.4,.8,{vibR:4,vibD:3,glow:2400},'breath'); }catch(e){ ok=false; why=String(e&&e.message); }
    must('2  on a context whose oscillators have no setPeriodicWave (the strict mock), both voices still play', ok, why||'a square and a sine stand in'); }
  const A=decks[0].audio; const made={osc:[],bq:[],wavesSet:0};
  const co=AC.createOscillator.bind(AC), cb=AC.createBiquadFilter.bind(AC), cw=AC.createPeriodicWave.bind(AC);
  AC.createOscillator=function(){ const o=co(); o.frequency.ev=o.frequency.ev||[]; o.detune.ev=o.detune.ev||[]; const sp0=o.setPeriodicWave; o.setPeriodicWave=function(w){ o._wave=true; made.wavesSet++; return (typeof sp0==='function')?sp0.apply(this,arguments):undefined; }; made.osc.push(o); return o; };
  AC.createBiquadFilter=function(){ const b=cb(); made.bq.push(b); return b; };
  const ld={vibR:4,vibD:3,glow:2400,atk:.02,ratio:2,idx:1.6};
  const reset=()=>{ made.osc.length=0; made.bq.length=0; made.wavesSet=0; A._leadLast=null; };
  const stepS=60/122/4;
  reset(); playLead(A,1,60,.4,.8,ld,'glass'); const glassWave=made.wavesSet; const glassOsc=made.osc.length;
  reset(); playLead(A,1,60,.4,.8,ld,'pulse'); const pulseWave=made.wavesSet;
  reset(); playLead(A,1,60,.4,.8,ld,'breath'); const breathWave=made.wavesSet;
  must('2  the glass plays no wavetable', glassWave===0, glassOsc+' oscillators, the FM pair');
  must('2  the pulse and the breath play their own waves', pulseWave===2&&breathWave===2, pulseWave+' / '+breathWave);
  console.log('');
  console.log('3  portamento on connected notes only (pulse)');
  const waveOscs=()=>made.osc.filter(o=>o._wave);
  const glides=oscs=>oscs.filter(o=>o.frequency.ev.some(e=>e[0]==='exp')).length;
  reset(); playLead(A,1,60,stepS*1.1,.8,ld,'pulse'); const first=waveOscs();
  must('3  the first note of a phrase does not glide', glides(first)===0, glides(first)+' of '+first.length);
  playLead(A,1+stepS,64,stepS*1.1,.8,ld,'pulse'); const second=waveOscs().slice(first.length);
  must('3  a note a sixteenth after it glides in from it (both oscillators)', glides(second)===2, glides(second)+' of '+second.length);
  const g0=second[0].frequency.ev; must('3  and starts at the note before, ending on its own', Math.abs(g0[0][1]-m2f(60))<1e-6&&Math.abs(g0[g0.length-1][1]-m2f(64))<1e-6, g0.map(e=>e[1].toFixed(1)).join(' -> '));
  playLead(A,1+stepS*2+stepS*12,67,stepS*1.1,.8,ld,'pulse'); const third=waveOscs().slice(first.length+second.length);
  must('3  a note a bar later does not', glides(third)===0, glides(third)+' of '+third.length);
  reset(); playLead(A,1,60,stepS*1.1,.8,ld,'breath'); playLead(A,1+stepS,64,stepS*1.1,.8,ld,'breath');
  must('3  the breath never glides', glides(waveOscs())===0);
  console.log('');
  console.log('4  the brightness swell (breath)');
  const swells=()=>made.bq.filter(b=>b.type==='lowpass'&&b.frequency.ev.some(e=>e[0]==='exp')).length;
  reset(); playLead(A,1,60,.9,.8,ld,'breath'); const longSw=swells(), lq=made.bq.find(b=>b.type==='lowpass'&&b.frequency.ev.length), lev=lq&&lq.frequency.ev;
  must('4  a long note opens its lowpass, from half to one and a half of the glow', longSw===1&&lev&&Math.abs(lev[0][1]-1200)<1&&Math.abs(lev[lev.length-1][1]-3600)<1, lev&&lev.map(e=>e[1].toFixed(0)).join(' -> '));
  reset(); playLead(A,1,60,.25,.8,ld,'breath');
  must('4  a short note does not', swells()===0);
  console.log(bad?('\\n  '+bad+' CHECK(S) FAILED'):'\\n  every check passed'); process.exit(bad?1:0);
})()`);
