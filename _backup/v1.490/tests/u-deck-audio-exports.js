/* v1.316 -- the sweep that would have caught the mxFlt bug on the day it
   was written: every name the source reads off a deck's audio object must
   actually be ON that object. A node can be created, wired into the graph
   and driven by an LFO, and still be invisible to the rest of the file if
   it is missing from one comma-separated list 4,000 lines away -- and the
   only symptom is a TypeError inside a try/catch. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; initAudio(); initMeters();
  decks[0]=mkDeck(0);
  const A=decks[0].audio;
  const have=new Set(Object.keys(A));
  /* Two shapes are read in the file: the explicit \`<deck>.audio.NAME\` and
     the local alias (\`const A=d.audio\`). The alias is only counted when
     what follows is unmistakably an AudioNode member, because single-letter
     locals are reused for other things and a style profile also has a
     \`swing\` and a \`crush\`. */
  const MEM='(?:gain|delayTime|frequency|detune|Q|pan|type|curve|buffer|oversample|reduction|connect|disconnect|threshold|ratio|knee|attack|release|playbackRate)';
  const want=new Map();
  const add=re=>{ let m; while((m=re.exec(js))) want.set(m[1],(want.get(m[1])||0)+1); };
  add(/(?:\\bd|\\bb|\\bd2|\\bdd|\\bd9|\\bo)\\.audio\\.([a-zA-Z_$][\\w$]*)/g);
  add(new RegExp('\\\\bA[0-9]?\\\\.([a-zA-Z_$][\\\\w$]*)\\\\.'+MEM,'g'));
  const missing=[...want.keys()].filter(k=>!have.has(k)).sort((a,b)=>want.get(b)-want.get(a));
  const P=(l,v)=>console.log('  '+String(l).padEnd(46)+v);
  P('nodes exported on the deck audio object', have.size);
  P('names the source reads off it', want.size);
  P('reads in total', [...want.values()].reduce((a,b)=>a+b,0));
  if(missing.length){
    console.log('');
    console.log('  NOT EXPORTED -- every read of these is undefined:');
    missing.forEach(k=>console.log('    '+k.padEnd(16)+want.get(k)+' read(s)'));
  }
  console.log('');
  P('missing', (missing.length?'FAIL  ':'ok  ')+(missing.length||'none'));
  console.log('');
  console.log('  (mxFlt was on this list until v1.316: created, wired into the');
  console.log('   master chain, driven by the flutter LFO, and read 13 times');
  console.log('   through a name that did not exist. Measured over 250 minutes');
  console.log('   of set: 70 swallowed scheduler exceptions, now 0.)');
  process.exit(missing.length?1:0);
})();`);
