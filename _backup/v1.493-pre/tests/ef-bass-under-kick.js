require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE BASS UNDER THE KICK WHERE THE KICK LEADS (review-v1.488.md, S2). The bass lane played louder than the
   kick lane in 47 of 53 styles of the wave-1 survey (median +3.7 dB), and in the deep and tech styles as much as where
   the bass is the lead: four records each, micro house +7.7, minimal 909 +5.5, dub techno +4.8, deep minimal +4.5,
   tech house +3.8, deep house +3.1, hypnotic techno +2.6. Those seven take their bass down 2-3 dB at the deck, after
   the voice (bassLvl, bassLvlF), so the voice still meets the level plan and its tone is the same:
     1  the registry gives the seven their amount (the profile's bassUnderKick), and no style whose bass is its lead;
     2  a record's load sets both of its deck's bass gains to its style's offset, and every other style's to unity;
     3  every bass note goes through them: bassOutFor gives the lane's gain on both of the bass's ways in, and each of
        them reaches the deck where the bass reached it before (the split's highpass, the fast lanes' line); the voice
        itself is untouched, which tests/sound/se-level-plan.js holds;
     4  the auto-gain's bass term moves with it (the trim knows the bass is quieter), and off (BASS_UNDER_KICK.on false)
        everything is unity again. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const db=x=>20*Math.log10(Math.max(1e-12,x));
  const SEVEN=['deep minimal','dub techno','minimal 909','micro house','tech house','deep house','hypnotic techno'], LEADS=['acid','dubstep 140','bassline','drum & bass','EBM','uk garage','amapiano'];
  const has=SEVEN.every(s=>STYLES[s]&&Number.isFinite(STYLES[s].bassUnderKick)), mix=s=>(typeof styleBassMix==='function')?styleBassMix({genre:s}):1;
  console.log('1  the registry');
  must('1  the seven deep and tech styles, 2 to 3 dB down', has&&SEVEN.every(s=>db(mix(s))<=-1.99&&db(mix(s))>=-3.01), SEVEN.map(s=>db(mix(s)).toFixed(1)).join(' ')+(has?' (STYLES[style].bassUnderKick)':' (wave 1: no such field)'));
  must('1  ... and never a style whose bass is its lead', LEADS.every(s=>mix(s)===1), LEADS.map(s=>s+' '+db(mix(s)).toFixed(1)).join(', '));
  console.log('');
  console.log('2  a load sets the lane gains');
  const spec=(st,i)=>({seed:(i*2654435761+31)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:6});
  const A=decks[0].audio, g=()=>[A.bassLvl,A.bassLvlF].map(x=>x?x.gain.value:NaN);
  const dm=composeTrack(spec('deep minimal',3)), ac=composeTrack(spec('acid',4));
  setLowEnd(decks[0],dm); const gd=g(); setLowEnd(decks[0],ac); const ga=g();
  must('2  deep minimal: both at -3 dB', gd.every(x=>Math.abs(db(x)+3)<.01), gd.map(x=>db(x).toFixed(2)).join(' / ')+' dB');
  must('2  acid: both at unity', ga.every(x=>x===1), ga.map(x=>db(x).toFixed(2)).join(' / ')+' dB');
  console.log('');
  console.log('3  every bass note goes through them');
  const reach=(a,b)=>[...(OUT.get(a.__id)||[])].some(e=>e[1]===b.__id);
  const split=Object.assign({},dm,{voice:Object.assign({},dm.voice,{bass:Object.assign({},dm.voice.bass,{split:{hp:100}})})});
  const o1=bassOutFor(decks[0],dm), o2=bassOutFor(decks[0],split);
  must('3  the plain way in is the lane gain, into the fast lanes', !!A.bassLvlF&&o1===A.bassLvlF&&reach(A.bassLvlF,A.fastIn), A.bassLvlF?'bassLvlF -> fastIn':'wave 1: straight into fastIn');
  must('3  the split way in is the lane gain, into its highpass', !!A.bassLvl&&o2===A.bassLvl&&reach(A.bassLvl,A.bassHP), A.bassLvl?'bassLvl -> bassHP':'wave 1: straight into bassHP');
  console.log('');
  console.log('4  the trim knows, and the switch takes it all back');
  const SW=typeof BASS_UNDER_KICK!=='undefined'?BASS_UNDER_KICK:null, Fon=autoGainFeatures(dm), on0=SW&&SW.on;
  if(SW) SW.on=false; const Foff=autoGainFeatures(dm); setLowEnd(decks[0],dm); const goff=g();
  if(SW) SW.on=on0;
  must('4  the low term is lower with the bass down', Fon.low<Foff.low-.3, Fon.low.toFixed(2)+' against '+Foff.low.toFixed(2)+' off');
  must('4  off: deep minimal plays its bass at unity', goff.every(x=>x===1), goff.map(x=>db(x).toFixed(2)).join(' / ')+' dB');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
