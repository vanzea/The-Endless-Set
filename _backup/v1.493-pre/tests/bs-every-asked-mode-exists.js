require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.457 -- EVERY MODE A STYLE ASKS FOR IS ONE ITS VOICE HAS.
   A voice with modes picks a branch by name and plays its last branch for any name it does not know -- perc 2 its
   metal, perc 3 its wood, the snare its classic -- so a style that asks for a mode the voice does not have gets
   another sound, without a word. Until v1.457 psytrance and jersey club asked perc 3 for "click" and hyperpop for
   "metal": both are perc 2's modes, and all three played perc 3's wood.
   Asked, not read: every mode the style profiles and the archetypes name, and every mode 636 composed records
   actually drew (the composer's own fallback lists and the percussion orchestra included), is played on its voice
   and the graph it builds is compared with the graph an unknown name builds. The same graph means the name fell
   through; only the voice's own last branch may do that. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  for(const k of Object.keys(MIX)) MIX[k]=1;
  /* what a voice builds: every node in order, its type, and the value each of its parameters was left at */
  const KINDS9=['createGain','createOscillator','createBiquadFilter','createBufferSource','createWaveShaper','createStereoPanner','createDelay','createConstantSource'];
  const PARAMS9=['gain','frequency','Q','detune','playbackRate','pan','offset','delayTime'];
  function graphOf(play){ const LOG=[], keep={};
    for(const k of KINDS9){ keep[k]=AC[k]; AC[k]=function(){ const n=keep[k].apply(AC,arguments); LOG.push([k,n]); return n; }; }
    RND=mulberry32(11); Math.random=mulberry32(12);
    try{ play(AC.createGain()); } finally { for(const k of KINDS9) AC[k]=keep[k]; }
    return JSON.stringify(LOG.map(([k,n])=>[k,typeof n.type==='string'?n.type:'',...PARAMS9.filter(p=>p in n&&n[p]&&typeof n[p].value==='number').map(p=>p+'='+(+n[p].value).toPrecision(6))])); }
  const VC={tune:1,snappy:.8,f:1,dec:1,pan:0,panR:.02,panD:.1,panPh:0};
  const VOICES={
    prc2:{label:'perc 2',last:'metal',play:m=>graphOf(o=>playPerc2(o,1,.7,Object.assign({},VC,{mode:m}),null))},
    prc3:{label:'perc 3',last:'wood', play:m=>graphOf(o=>playPerc3(o,1,.7,Object.assign({},VC,{mode:m}),null))},
    snr: {label:'snare', last:'classic',play:m=>graphOf(o=>playSnare909(o,1,.7,Object.assign({},VC,{mode:m})))}};
  /* the names: asked by the profiles and the archetypes, and drawn by the composer */
  const ASK={prc2:new Map(),prc3:new Map(),snr:new Map()};
  const note=(v,m,who)=>{ if(m==null) return; const S=ASK[v]; if(!S.has(m)) S.set(m,new Set()); S.get(m).add(who); };
  for(const k of Object.keys(STYLES)){ const S=STYLES[k];
    (S.prc2Modes||[]).forEach(m=>note('prc2',m,k)); (S.prc3Modes||[]).forEach(m=>note('prc3',m,k)); if(S.snrMode) note('snr',S.snrMode,k); }
  for(const g of Object.keys(ARCHETYPES)) for(const a of ARCHETYPES[g]){ const o=a.over||{};
    (o.prc2Modes||[]).forEach(m=>note('prc2',m,g+' / '+a.name)); (o.prc3Modes||[]).forEach(m=>note('prc3',m,g+' / '+a.name)); if(o.snrMode) note('snr',o.snrMode,g+' / '+a.name); }
  let made=0; const STY=Object.keys(STYLES);
  for(let i=0;i<STY.length*12;i++){ let tr; try{ tr=composeTrack({seed:(i*2654435761+31)>>>0,style:STY[i%STY.length],camelot:1+(i%12),bpm:124,energy:1+(i%9)}); }catch(e){ continue; } made++;
    const V=tr.voice||{}; if(V.prc2) note('prc2',V.prc2.mode,'drawn'); if(V.prc3) note('prc3',V.prc3.mode,'drawn'); if(V.snr) note('snr',V.snr.mode,'drawn');
    (tr.percX||[]).forEach(x=>note(x.v2?'prc2':'prc3',x.vc&&x.vc.mode,'drawn (percussion orchestra)')); }
  P('records composed', made);
  console.log('');
  for(const [v,VO] of Object.entries(VOICES)){
    const none=VO.play('__no_such_mode__'), names=[...ASK[v].keys()].sort(), fell=[], built={};
    const fellNames=new Set();
    for(const m of names){ const g=VO.play(m); built[m]=g; if(g===none&&m!==VO.last){ fellNames.add(m); fell.push(m+' (asked by '+[...ASK[v].get(m)].join(', ')+')'); } }
    console.log(VO.label+': '+names.join(', '));
    must('  every name it is asked for is a mode it has', fell.length===0, fell.length?fell.join('; ')+' -- plays the '+VO.last:names.length+' names');
    const real=names.filter(m=>!fellNames.has(m)), distinct=new Set(real.map(m=>built[m])).size;
    must('  (control) the probe tells its modes apart', distinct===real.length, distinct+' different graphs for '+real.length+' modes');
  }
  console.log('');
  /* and the probe catches the defect it is here for: perc 3 asked for perc 2's names */
  must('(control) asked for "click", perc 3 builds its wood -- the probe sees it', VOICES.prc3.play('click')===VOICES.prc3.play('__no_such_mode__')&&VOICES.prc3.play('click')!==VOICES.prc3.play('burst'));
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
