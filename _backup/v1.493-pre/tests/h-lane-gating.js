require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* A6-A8 (v1.308): the pad follows its own fader, a muted lane builds nothing, and the chord sub-octave never sits
   under the speaker. ASSERTED SINCE v1.455: this suite used to print each answer and exit 0 whatever it printed. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; initAudio(); initMeters();
  let bad=0; const ok9=(c)=>{ if(!c) bad++; return c; };
  decks[0]=mkDeck(0);
  const d=decks[0], A=d.audio, out=AC.createGain();
  const tr=composeTrack({seed:3,camelot:5,bpm:120,energy:5,style:'dub techno'});
  tr.pad=tr.pad||{engine:'ensemble',type:'sawtooth',det:9,cut:.8,bars:2,oct:-12,lvl:.4,triad:true,ninth:false,lp:2600,drift:.03};
  const build=(fn)=>{ const b=Object.keys(KINDS).reduce((a,k)=>a+KINDS[k],0);
    fn(); return Object.keys(KINDS).reduce((a,k)=>a+KINDS[k],0)-b; };
  const M=(k)=>{ for(const x in MUTES) delete MUTES[x]; MUTES._solo=null; if(k) MUTES[k]=true; };
  console.log('A6  the pad follows the PAD fader, not the CHORD fader');
  M(null);       const a=build(()=>playPadChord(d,0,[48,51,55],1,tr,null));
  M('chd');      const b=build(()=>playPadChord(d,0,[48,51,55],1,tr,null));
  M('pad');      const c=build(()=>playPadChord(d,0,[48,51,55],1,tr,null));
  console.log('    nothing muted : '+a+' nodes   '+(ok9(a>0)?'ok':'FAIL: the pad built nothing'));
  console.log('    CHORDS muted  : '+b+' nodes   '+(ok9(b>0&&b===a)?'pad still plays  ok':'pad silenced  FAIL'));
  console.log('    PAD muted     : '+c+' nodes   '+(ok9(c===0)?'pad silent  ok':'FAIL'));
  M(null);
  console.log('');
  console.log('A7  a muted lane builds nothing');
  const cases=[['kick',()=>playKick(out,0,1,null)],['hcl',()=>playHClap909(out,0,1,null)],
               ['prc2',()=>playPerc2(out,0,1,null,null)],['prc3',()=>playPerc3(out,0,1,null,null)],
               ['bass',()=>playBass(out,0,40,.5,1,800,null,null,null)],
               ['chd',()=>playChord(out,0,[48,51,55],1,1,1200,{engine:'ensemble',type:'sawtooth',det:12,cut:1,mode:'stab'},null,null)]];
  cases.forEach(([ch,fn])=>{
    M(null); const on=build(fn);
    M(ch);   const off=build(fn);
    console.log('    '+ch.padEnd(6)+'unmuted '+String(on).padStart(3)+' nodes   muted '+String(off).padStart(3)+'   '+(ok9(on>0&&off===0)?'ok':(on>0?'FAIL: STILL BUILDS':'FAIL: builds nothing unmuted either')));
  });
  M(null);
  console.log('');
  console.log('A8  the sub-octave never sits under the speaker  (read off the real oscillator)');
  [24,36,48,60].forEach(n=>{
    const before=Object.keys(KINDS).reduce((a,k)=>a+KINDS[k],0);
    const seen=[]; const mkO=AC.createOscillator.bind(AC);
    AC.createOscillator=function(){ const o=mkO(); seen.push(o); return o; };
    playChord(out,0,[n,n+3,n+7],1,1,1400,{engine:'ensemble',type:'sawtooth',det:12,cut:1,mode:'stab'},null,null);
    AC.createOscillator=mkO;
    const tri=seen.filter(o=>o.type==='triangle'), raw=440*Math.pow(2,(n-12-69)/12), f9=tri.length?tri[tri.length-1].frequency.value:0;
    /* at or above 40 Hz, the same note (the raw sub times a power of two), and the lowest octave of it that is */
    const oct=f9>0?Math.log2(f9/raw):NaN, good=f9>=40&&Math.abs(oct-Math.round(oct))<1e-6&&f9/2<40+1e-9||(f9>=40&&Math.abs(f9-raw)<1e-6);
    console.log('    chord root midi '+String(n).padEnd(4)+'raw sub '+raw.toFixed(1)+' Hz  ->  played '+(f9?f9.toFixed(1):'?')+' Hz   '+(ok9(good)?'ok':'FAIL'));
  });
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
