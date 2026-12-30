require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.441 -- "the bass sound is corny" (seed 655381594, ambient techno): a moog bass with the hollow BANDPASS colour,
   held for 8 steps under a slow resonant filter ride, and its sine sub at 26 Hz, below hearing. The atmospheric
   styles now declare bassColor ladder in their profile, and every synth model's sine is floored at 40 Hz. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  let fails=0; const must=(l,ok,d)=>{ console.log((ok?"  ok   ":"  FAIL ")+l+(d!=null?"   ("+d+")":"")); if(!ok) fails++; };
  const t=composeTrack({seed:655381594,style:"ambient techno",bpm:123,camelot:1,energy:3,producerIdx:0,personaIdx:1});
  must("the reported record's moog is a ladder now", t.voice.bass.model!=="moog"||t.voice.bass.color==="ladder", t.voice.bass.model+" / "+t.voice.bass.color);
  must("declared in the registry's profile", ["ambient techno","dub techno","pop ambient"].every(s=>(MUSIC_KNOWLEDGE.styles[s].profile.bassColor||[]).join()==="ladder"));
  let atm=0, other=0;
  for(let i=0;i<120;i++){ const st=["ambient techno","dub techno","pop ambient","tech house"][i%4];
    const u=composeTrack({seed:(i*2654435761)>>>0,style:st,bpm:120,camelot:1+(i%12),energy:4,personaIdx:i%3});
    if(u.voice.bass.color==="bp"){ if(st==="tech house") other++; else atm++; } }
  must("no atmospheric record draws the bandpass colour", atm===0, atm);
  must("a style that does not declare it still can", other>0, other+" tech house records");
  /* v1.442 -- the second report (seed 2020922202, ambient techno / night bus): a PWM (square) moog on Db1 under a
     near-full-depth resonant ride. The atmospheric styles now also declare bassWave sawtooth and bassRide .4. */
  const t2=composeTrack({seed:2020922202,style:"ambient techno",bpm:120,camelot:12,energy:3,producerIdx:0,personaIdx:1,mix:{b:"night bus",w:.43}});
  must("the second record's moog is a saw", t2.voice.bass.wave==="sawtooth", t2.voice.bass.wave);
  must("and its filter ride is tamed", t2.voice.bass.ride===.4&&t2.voice.bass.lfoDepth<.4, "depth "+t2.voice.bass.lfoDepth.toFixed(2)+", was 0.81");
  let sq=0, deep=0, sqO=0;
  for(let i=0;i<120;i++){ const st=["ambient techno","dub techno","pop ambient","tech house"][i%4];
    const u=composeTrack({seed:(i*2654435761+1)>>>0,style:st,bpm:120,camelot:1+(i%12),energy:4,personaIdx:i%3});
    const w=u.voice.bass.wave; if(st==="tech house"){ if(w&&w!=="sawtooth") sqO++; continue; }
    if(w&&w!=="sawtooth") sq++; if(u.voice.bass.lfoDepth>.4) deep++; }
  must("no square or pwm synth bass in the atmospheric styles", sq===0, sq);
  must("no full-depth ride there", deep===0, deep);
  must("tech house keeps its square and pwm", sqO>0, sqO);
  let low=0, above=0; for(let m=20;m<=60;m++){ const s9=subUnder(m); if(m2f(s9)<40&&s9<m) low++; if(s9>m) above++; }
  must("no synth-bass sine under 40 Hz unless it is the note itself", low===0, low);
  must("and never above the written note", above===0, above);
  must("Ab1's sine is heard", Math.round(m2f(subUnder(32)))===52, m2f(subUnder(32)).toFixed(1)+" Hz, was 26.0");
  /* asked of the four synth models that carry a sine under the note (v1.455; this used to count lines in the source):
     each is played an Ab1, and its sine is read back */
  { if(!AC||!AC.createGain||!decks[0]){ initAudio(); }
    const res={}; const want=m2f(subUnder(32));
    for(const model of ['wub','moog','motif','reese']){ let vc=null;
      for(let i=0;i<900&&!vc;i++){ const ss=Object.keys(STYLES); const t=composeTrack({seed:(i*2654435761+7)>>>0,style:ss[i%ss.length],bpm:124,camelot:1+(i%12),energy:5}); if(t.voice&&t.voice.bass&&t.voice.bass.model===model) vc=t.voice.bass; }
      vc=vc||{model}; const O=[]; const co=AC.createOscillator; AC.createOscillator=function(){ const n=co.call(AC); O.push(n); return n; };
      try{ playBass(AC.createGain(),10,32,.4,.8,800,Object.assign({},vc,{model})); }catch(e){} finally{ AC.createOscillator=co; }
      const sines=O.filter(o=>o.type==='sine').map(o=>o.frequency.value); res[model]=sines; }
    const ok=Object.keys(res).every(k=>res[k].some(f=>Math.abs(f-want)<.5)&&!res[k].some(f=>Math.abs(f-m2f(20))<.5));
    must("every synth model uses the floor", ok, Object.keys(res).map(k=>k+' '+res[k].map(f=>f.toFixed(0)).join('/')).join(', ')+' Hz under an Ab1 (the floor puts its sine at '+want.toFixed(0)+', not 26)'); }
  if(fails){ console.log(fails+" failed"); process.exit(1); }
  console.log("  every check passed"); process.exit(0);
})();`);
