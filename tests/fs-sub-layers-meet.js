require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.511 -- THE SUB'S TWO LAYERS MEET IN TIME. Found in the Chrome run of v1.510: the sub's three driven characters were quieter in
   Chrome than on the emulator every level is measured with, by an amount that changed with the note. Measured in Chrome's own Web
   Audio (an OfflineAudioContext, one struck note, the mixer's bass level .63), against the emulator's -17.90 / -24.26 / -18.05 dB:
       written note     C1     D1     E1     F1     G1     A1     B1     C2
       round          -19.66 -20.00 -18.75 -18.83 -19.02 -19.24 -19.51 -19.66      (emulator -17.90 on every note)
       plucked        -25.92 -26.29 -25.04 -25.11 -25.28 -25.50 -25.77 -25.92      (emulator -24.26)
       driven         -19.13 -19.33 -18.60 -18.65 -18.76 -18.89 -19.04 -19.13      (emulator -18.05)
       deep           -18.19 on every note, in both                                 (it has no drive)
   The cause, measured there too: a WaveShaper oversampled 2x is 128 frames late (192 at 4x; v1.471 had measured the same for the
   buses), the sub's harmonic layer went through one and the clean sine beside it did not, so the two fundamentals met 2.9 ms apart --
   42 to 84 degrees at the sub's 40-80 Hz. With the shaper not oversampled (SUB_ALIGN, on) Chrome gives the emulator's figure to the
   hundredth on every note and every character, and the content above 2 kHz stays 72-80 dB under full scale either way.
   The emulator does not model the latency, so this suite reads the graph, as ee-oversample-latency does for the buses:
     1  on: no shaper a sub note builds is oversampled, on any character, so both layers reach the note's envelope with no latency
     2  off: the driven characters' shaper is 2x again (v1.510), and the undriven one builds none
     3  the switch is the sub's alone: the ladder basses' drive (voiceDrive) is as it was, on or off
   Fails on v1.510 (no SUB_ALIGN). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(84)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const made=[]; const cw=AC.createWaveShaper.bind(AC); AC.createWaveShaper=function(){ const n=cw(); made.push(n); return n; };
  const note=vc=>{ made.length=0; playBass(AC.createGain(),1,36,.3,.8,900,vc,null,null); return made.map(n=>n.oversample); };
  const chars=['deep','round','plucked','driven'];
  console.log('1  on');
  SUB_ALIGN.on=true; const on=chars.map(ch=>note({model:'sub',subTrim:1,subChar:ch}));
  must('1  no shaper of a sub note is oversampled, on any character', on.every(a=>a.every(o=>o==='none')), chars.map((c,i)=>c+': '+(on[i].join(',')||'no shaper')).join('; '));
  must('1  (control) the driven characters do build their shaper', on[1].length===1&&on[2].length===1&&on[3].length===1&&on[0].length===0);
  console.log('');
  console.log('2  off');
  SUB_ALIGN.on=false; const off=chars.map(ch=>note({model:'sub',subTrim:1,subChar:ch})); SUB_ALIGN.on=true;
  must('2  switched off, the driven characters shape at 2x again', off[1].join()==='2x'&&off[2].join()==='2x'&&off[3].join()==='2x'&&off[0].length===0, chars.map((c,i)=>c+': '+(off[i].join(',')||'no shaper')).join('; '));
  console.log('');
  console.log('3  the sub alone');
  const moog={model:'moog',q:7,cut:1,det:7,dec:1,drive:.5,subMix:.22,lfoRate:.05,lfoPh:0,lfoDepth:.8,wave:'sawtooth'};
  SUB_ALIGN.on=true; const mOn=note(moog); SUB_ALIGN.on=false; const mOff=note(moog); SUB_ALIGN.on=true;
  must('3  a driven moog keeps its 2x drive, on or off', mOn.join()==='2x'&&mOff.join()==='2x', mOn.join()+' / '+mOff.join());
  console.log(bad?('\\n  '+bad+' CHECK(S) FAILED'):'\\n  every check passed'); process.exit(bad?1:0);
})()`);
