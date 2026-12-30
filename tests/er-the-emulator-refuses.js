require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js) -- strict, as every suite's is
/* v1.496 -- THE EMULATOR REFUSES WHAT CHROME REFUSES (review-v1.488.md, found while doing N11: "tools/wa2.js is not as
   strict as the harness's mock"). The suites' mock has refused what Chrome refuses since v1.490; the Web Audio emulator
   that renders whole records for the sound tier and the tools accepted all of it -- a NaN time dropped without a word, a
   negative one moved to 0, a ramp to 0, start() twice, connect() to nothing, an Array for a curve -- so a voice Chrome
   would not play played in every render. Asked of tools/wa2.js directly, no render needed:
     1  every call the harness's mock refuses, the emulator refuses too, with the same error (and the calls beside them
        that Chrome takes, it takes);
     2  and what Chrome refuses that the mock does not model: an output or input index that is not there, a node of
        another context, a disconnect from a destination never connected, a convolver buffer of three channels or of
        another rate, a splitter of no outputs, startRendering() twice, a worklet processor never registered, a
        PeriodicWave that is not one; an enumerated value a property does not have is ignored, as Chrome ignores it;
        a second connection with the same termini changes nothing (it summed the signal twice); a curve is copied when
        it is set, so changing the array afterwards changes nothing;
     3  a refused call is counted, under the frame that made it;
     4  EMU.strict=false is the emulator of v1.453-v1.495, which accepts every one of them.
   Fails on v1.495's emulator (WA2=_backup/v1.495/wa2.js node tests/er-the-emulator-refuses.js). */
const path=require('path');
const W=require(process.env.WA2?path.resolve(process.env.WA2):path.join(__dirname,'..','tools','wa2.js')), EMU=W.EMU;
const P=(l,v)=>console.log('  '+String(l).padEnd(70)+v);
let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
const err=fn=>{ try{ fn(); return null; }catch(e){ return (e&&e.name)||'Error'; } };
/* the two worlds: the harness's mock context, and the emulator's */
const mock=()=>new Ctx(), emu=()=>new W.OfflineCtx(2,4096,44100);
const MOCK_OFFLINE=(c,l,r)=>new OfflineCtx(c,l,r), EMU_OFFLINE=(c,l,r)=>new (W.OfflineAudioContext_||W.OfflineCtx)(c,l,r);
const f32=n=>new Float32Array(n);
/* each case: what it does, given a context and the offline constructor, and the error Chrome throws (null: it takes it) */
const CASES=[
  ['a param value of NaN',                         c=>{ c.createGain().gain.value=NaN; },                                  'TypeError'],
  ['setValueAtTime with a NaN value',              c=>{ c.createGain().gain.setValueAtTime(NaN,0); },                       'TypeError'],
  ['setValueAtTime at a negative time',            c=>{ c.createGain().gain.setValueAtTime(1,-1); },                        'RangeError'],
  ['setValueAtTime with one argument',             c=>{ c.createGain().gain.setValueAtTime(1); },                           'TypeError'],
  ['a linear ramp to an infinite time',            c=>{ c.createGain().gain.linearRampToValueAtTime(1,Infinity); },         'TypeError'],
  ['an exponential ramp to 0',                     c=>{ c.createGain().gain.exponentialRampToValueAtTime(0,1); },           'RangeError'],
  ['setTargetAtTime with a negative time constant',c=>{ c.createGain().gain.setTargetAtTime(1,0,-1); },                     'RangeError'],
  ['a value curve of one point',                   c=>{ c.createGain().gain.setValueCurveAtTime(f32(1),0,1); },             'InvalidStateError'],
  ['a value curve of no duration',                 c=>{ c.createGain().gain.setValueCurveAtTime(f32(2),0,0); },             'RangeError'],
  ['a value curve with a NaN in it',               c=>{ c.createGain().gain.setValueCurveAtTime([0,NaN],0,1); },            'TypeError'],
  ['cancelScheduledValues at a negative time',     c=>{ c.createGain().gain.cancelScheduledValues(-1); },                   'RangeError'],
  ['cancelAndHoldAtTime at NaN',                   c=>{ c.createGain().gain.cancelAndHoldAtTime(NaN); },                    'TypeError'],
  ['an oscillator started twice',                  c=>{ const o=c.createOscillator(); o.start(0); o.start(1); },            'InvalidStateError'],
  ['an oscillator stopped before it starts',       c=>{ c.createOscillator().stop(1); },                                    'InvalidStateError'],
  ['an oscillator started at a negative time',     c=>{ c.createOscillator().start(-1); },                                  'RangeError'],
  ['a buffer source started at a negative offset', c=>{ c.createBufferSource().start(0,-1); },                              'RangeError'],
  ['a buffer source given a buffer twice',         c=>{ const s=c.createBufferSource(); s.buffer=c.createBuffer(1,8,44100); s.buffer=c.createBuffer(1,8,44100); }, 'InvalidStateError'],
  ['a constant source started twice',              c=>{ const s=c.createConstantSource(); s.start(); s.start(); },          'InvalidStateError'],
  ['connect() to nothing',                         c=>{ c.createGain().connect(undefined); },                               'TypeError'],
  ['connect() to a plain object',                  c=>{ c.createGain().connect({}); },                                      'TypeError'],
  ['a WaveShaper curve that is an Array',          c=>{ c.createWaveShaper().curve=[-1,0,1]; },                             'TypeError'],
  ['a WaveShaper curve of one point',              c=>{ c.createWaveShaper().curve=f32(1); },                               'InvalidAccessError'],
  ['an oscillator type set to custom',             c=>{ c.createOscillator().type='custom'; },                              'InvalidStateError'],
  ['createDelay of 0 s',                           c=>{ c.createDelay(0); },                                                'NotSupportedError'],
  ['createDelay of 200 s',                         c=>{ c.createDelay(200); },                                              'NotSupportedError'],
  ['createBuffer of no channels',                  c=>{ c.createBuffer(0,8,44100); },                                       'NotSupportedError'],
  ['createBuffer of no frames',                    c=>{ c.createBuffer(2,0,44100); },                                       'NotSupportedError'],
  ['createBuffer at 100 Hz',                       c=>{ c.createBuffer(2,8,100); },                                         'NotSupportedError'],
  ['createPeriodicWave of unequal arrays',         c=>{ c.createPeriodicWave(f32(3),f32(2)); },                             'IndexSizeError'],
  ['createPeriodicWave of one coefficient',        c=>{ c.createPeriodicWave(f32(1),f32(1)); },                             'IndexSizeError'],
  ['createScriptProcessor of 1000 frames',         c=>{ c.createScriptProcessor(1000); },                                   'IndexSizeError'],
  ['an OfflineAudioContext of no frames',          (c,O)=>{ O(2,0,44100); },                                                'NotSupportedError'],
  ['a buffer channel that is not there',           c=>{ c.createBuffer(2,8,44100).getChannelData(5); },                     'IndexSizeError'],
  /* and the calls beside them that Chrome takes */
  ['(takes) setValueAtTime(1, 0)',                 c=>{ c.createGain().gain.setValueAtTime(1,0); },                         null],
  ['(takes) setTargetAtTime with a time constant of 0', c=>{ c.createGain().gain.setTargetAtTime(1,0,0); },                 null],
  ['(takes) an exponential ramp to a small value', c=>{ c.createGain().gain.exponentialRampToValueAtTime(.001,1); },         null],
  ['(takes) start(), stop(), stop() again',        c=>{ const o=c.createOscillator(); o.start(0); o.stop(1); o.stop(2); },  null],
  ['(takes) a curve of two points, then null',     c=>{ const s=c.createWaveShaper(); s.curve=f32(2); s.curve=null; },      null],
  ['(takes) createDelay() and createDelay(179)',   c=>{ c.createDelay(); c.createDelay(179); },                             null],
  ['(takes) createScriptProcessor(0) and (4096)',  c=>{ c.createScriptProcessor(0); c.createScriptProcessor(4096); },       null],
  ['(takes) a PeriodicWave of two coefficients',   c=>{ c.createPeriodicWave(f32(2),f32(2)); },                             null],
  ['(takes) the second channel of a stereo buffer',c=>{ c.createBuffer(2,8,44100).getChannelData(1); },                    null]];

console.log('1  what the harness\u2019s mock refuses, the emulator refuses: '+CASES.length+' calls');
{ const off=[];
  for(const [what,fn,want] of CASES){ const m=err(()=>fn(mock(),MOCK_OFFLINE)), e=err(()=>fn(emu(),EMU_OFFLINE));
    if(m!==want||e!==want) off.push(what+' (Chrome '+(want||'takes it')+'; the mock '+(m||'takes it')+'; the emulator '+(e||'takes it')+')'); }
  must('1  the emulator answers each as the mock and Chrome do', off.length===0, off.length?off.length+' differ: '+off.slice(0,3).join('; '):'all '+CASES.length+', the same error each'); }

console.log('');
console.log('2  and what Chrome refuses that the mock does not model');
{ const c=emu(), g=c.createGain(), g2=c.createGain(), mg=c.createChannelMerger(2);
  must('2  an output index that is not there', err(()=>g.connect(g2,1))==='IndexSizeError', err(()=>g.connect(g2,1))||'taken');
  must('2  an input index that is not there', err(()=>g.connect(mg,0,2))==='IndexSizeError', err(()=>g.connect(mg,0,2))||'taken');
  must('2  a node of another context', err(()=>g.connect(emu().createGain()))==='InvalidAccessError', err(()=>g.connect(emu().createGain()))||'taken');
  must('2  a disconnect from a destination never connected', err(()=>g.disconnect(g2))==='InvalidAccessError'&&err(()=>g.disconnect())===null, (err(()=>g.disconnect(g2))||'taken')+'; disconnect() of everything taken');
  const cv=c.createConvolver(), b3=c.createBuffer(3,8,44100), b48=c.createBuffer(2,8,48000);
  must('2  a convolver buffer of three channels, or of another rate', err(()=>{ cv.buffer=b3; })==='NotSupportedError'&&err(()=>{ cv.buffer=b48; })==='NotSupportedError', (err(()=>{ cv.buffer=b3; })||'taken')+', '+(err(()=>{ cv.buffer=b48; })||'taken'));
  must('2  a splitter of no outputs, a merger of 33 inputs', err(()=>c.createChannelSplitter(0))==='IndexSizeError'&&err(()=>c.createChannelMerger(33))==='IndexSizeError', (err(()=>c.createChannelSplitter(0))||'taken')+', '+(err(()=>c.createChannelMerger(33))||'taken'));
  must('2  setPeriodicWave with something that is not one', err(()=>c.createOscillator().setPeriodicWave({table:f32(8)}))==='TypeError', err(()=>c.createOscillator().setPeriodicWave({table:f32(8)}))||'taken');
  must('2  a worklet processor never registered', err(()=>W.AudioWorkletNode_(c,'never-registered',{}))==='InvalidStateError', err(()=>W.AudioWorkletNode_(c,'never-registered',{}))||'taken (a silent stand-in)');
  const o=c.createOscillator(); o.type='saw'; const bq=c.createBiquadFilter(); bq.type='lowpas'; const ws=c.createWaveShaper(); ws.oversample='8x';
  must('2  a value an enumerated property does not have is ignored', o.type==='sine'&&bq.type==='lowpass'&&ws.oversample==='none', 'type '+o.type+', '+bq.type+', oversample '+ws.oversample+' (v1.495: saw, lowpas and 8x -- a silent oscillator, a pass-through filter)'); }
(async()=>{
  { const c=emu(); let first=null, second=null;
    try{ await c.startRendering(); first='rendered'; }catch(e){ first=e.name; }
    try{ await c.startRendering(); second='rendered'; }catch(e){ second=e.name; }
    must('2  startRendering() twice', first==='rendered'&&second==='InvalidStateError', 'the second: '+second); }
  /* a graph played: a constant 1 through a curve, into the output */
  const play=async build=>{ const c=new W.OfflineCtx(1,256,44100), s=c.createConstantSource(); build(c,s); s.start(0); const b=await c.startRendering(); return b.getChannelData(0)[200]; };
  { const twice=await play((c,s)=>{ s.connect(c.destination); s.connect(c.destination); }), once=await play((c,s)=>{ s.connect(c.destination); });
    must('2  a second connection with the same termini changes nothing', twice===once&&once===1, 'twice '+twice+', once '+once+' (v1.495: twice summed it, 2)'); }
  { const out=await play((c,s)=>{ const ws=c.createWaveShaper(), C=new Float32Array([-1,.5]); ws.curve=C; C[1]=1; s.connect(ws); ws.connect(c.destination); });
    must('2  a curve is copied when it is set', Math.abs(out-.5)<1e-9, 'the shaper gives '+out+' after the array was changed to end on 1 (v1.495: 1)'); }

  console.log('');
  console.log('3  a refused call is counted, under the frame that made it');
  { const R=EMU.refused, n0=R&&R.n; EMU.where=()=>'the suite\u2019s own call';
    err(()=>emu().createGain().gain.setValueAtTime(NaN,0)); EMU.where=null;
    const k=R&&Object.keys(R.kinds).find(x=>/setValueAtTime.*non-finite.* @ the suite/.test(x));
    must('3  counted, and filed with the place', !!R&&R.n>n0&&!!k, R?((R.n-n0)+' more; '+(k||'no kind with the place')):'no register (v1.495: none)'); }

  console.log('');
  console.log('4  EMU.strict=false: the emulator of v1.453-v1.495');
  { EMU.strict=false; const took=CASES.filter(([w,fn])=>err(()=>fn(emu(),EMU_OFFLINE))===null).length; EMU.strict=true;
    must('4  it takes every one of them', took===CASES.length, took+' of '+CASES.length+' taken'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });
