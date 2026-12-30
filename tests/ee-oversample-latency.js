require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- EVERY PATH OUT OF A DECK TAKES THE SAME TIME, AND ECO NEVER MOVES IT WHILE MUSIC PLAYS (review-v1.488.md,
   H22). An oversampled WaveShaper delays what it shapes (measured in Chrome at v1.471: 128 frames at 2x, 192 at 4x; the
   emulator does not model it, so this suite walks the graph and counts it). The producers' five mastering chains did not
   agree -- clean and airy passed no shaper, glue and dense one at 2x, punch one at 4x -- so a punch record blending with
   a clean one came out 192 frames (4.4 ms) after it, a flam on every kick; and setEco flipped seven bus shapers live,
   five of them in series on the way out (768 frames, 17 ms), a jump of the whole mix, from the button or from auto-ECO.
     1  each chain, plugged in alone, has one latency on every path from the chain's input to its output, and the five
        agree (wave 1: 0, 128, 192, 128, 0 frames);
     2  ... and so does the whole deck, from the drums' and the tonal lanes' buses to where the deck reaches the master;
     3  ECO switched on while a deck plays changes no bus shaper's oversampling (wave 1: seven change at once);
     4  ... and the next load that finds no deck playing applies it to both decks and the master together, and ECO off
        does the same the other way;
     5  the identity stages that give clean and airy their latency are unity to +12 dB. */
eval(js+`;(function(){
  const BYID=new Map();
  for(const m of ['createGain','createBiquadFilter','createOscillator','createBufferSource','createDelay','createWaveShaper','createConstantSource','createStereoPanner','createDynamicsCompressor','createConvolver','createChannelSplitter','createChannelMerger']){
    const f0=Ctx.prototype[m]; Ctx.prototype[m]=function(){ const n=f0.apply(this,arguments); BYID.set(n.__id,n); return n; }; }
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const LAT={'2x':128,'4x':192};
  const latOf=id=>{ const n=BYID.get(id); return (names[id]==='shaper'&&n&&LAT[n.oversample])||0; };
  /* every path from one node to another, as the set of the latencies its shapers add (a loop is cut where it repeats) */
  function paths(from,to){ const out=new Set(); const seen=new Set();
    const go=(id,acc,depth)=>{ if(depth>200) return; if(id===to){ out.add(acc); return; } const key=id+'|'+acc; if(seen.has(key)) return; seen.add(key);
      for(const e of (OUT.get(id)||[])){ const t=e[1]; go(t,acc+latOf(t),depth+1); } };
    go(from,latOf(from),0); return out; }
  const A=decks[0].audio, IDS=Object.keys(A.mdGate);
  console.log('1  the five mastering chains, each plugged in alone');
  const per={};
  for(const id of IDS){ for(const k of IDS) A.mdGate[k].closeNow(); A.mdGate[id].open(); per[id]=[...paths(A.mdIn.__id,A.mdSum.__id)]; }
  for(const k of IDS) A.mdGate[k].closeNow();
  const one=IDS.every(id=>per[id].length===1), vals=new Set(IDS.map(id=>per[id][0]));
  must('1  each chain has one latency on every path', one, IDS.map(id=>id+' '+per[id].join('/')).join(', ')+' frames');
  must('1  ... and the five agree', one&&vals.size===1, vals.size===1?([...vals][0]+' frames each'):'wave 1: clean 0, glue 128, punch 192, dense 128, airy 0');
  console.log('');
  console.log('2  the whole deck, lane bus to the master, at every chain');
  const ins=['pump','dry'].map(k=>A[k]).filter(Boolean), all=new Set(); let ok2=true;
  for(const id of IDS){ for(const k of IDS) A.mdGate[k].closeNow(); A.mdGate[id].open(); for(const n of ins){ const s=paths(n.__id,fx.in.__id); if(s.size!==1) ok2=false; s.forEach(v=>all.add(v)); } }
  for(const k of IDS) A.mdGate[k].closeNow();
  must('2  one latency from the lanes to the master, at every chain', ok2&&all.size===1, [...all].join(', ')+' frames');
  console.log('');
  console.log('3  ECO switched on while a deck plays');
  const busShapers=()=>{ const L=[]; if(sat&&sat.ws) L.push(['sat',sat.ws]); if(imcShapers){ L.push(['xf',imcShapers.xf],['clip',imcShapers.clip]); }
    for(const d of decks){ const B=d.audio; for(const k of ['mxSat','dws','dwsDryOs','rSat','mdGlueSat','mdPunchClip','mdDenseSat','mdCleanOs','mdAirOs']) if(B[k]) L.push([d.i+':'+k,B[k]]); } return L; };
  const snap=()=>busShapers().map(([k,n])=>k+'='+n.oversample).join(' ');
  const before=snap(); decks[0].playing=true;
  try{ setEco(true); }catch(e){ P('  setEco threw',String(e&&e.message||e)); }
  const during=snap(), changed=busShapers().filter(([k,n],i)=>before.split(' ')[i]!==k+'='+n.oversample).map(([k])=>k);
  must('3  no bus shaper changes its oversampling', changed.length===0, changed.length?changed.length+' changed: '+changed.slice(0,4).join(', '):busShapers().length+' bus shapers kept theirs');
  console.log('');
  console.log('4  ... and the next load that finds nothing playing takes it, everywhere at once');
  decks[0].playing=false;
  const tr=composeTrack({seed:424242,style:'tech house',camelot:5,bpm:126,energy:6});
  try{ loadDeckBody(1,tr); }catch(e){ P('  loadDeckBody threw',String(e&&e.message||e)); }
  const after=busShapers(), allNone=after.every(([k,n])=>n.oversample==='none');
  must('4  both decks and the master: none, in ECO', allNone, allNone?after.length+' shapers':after.filter(([k,n])=>n.oversample!=='none').map(([k,n])=>k+' '+n.oversample).slice(0,4).join(', '));
  decks[1].playing=false; try{ setEco(false); }catch(e){}
  const back=busShapers(), want={sat:'4x',xf:'2x',clip:'4x',mxSat:'2x',dws:'2x',dwsDryOs:'2x',rSat:'2x',mdGlueSat:'4x',mdPunchClip:'4x',mdDenseSat:'4x',mdCleanOs:'4x',mdAirOs:'4x'};
  const wrong=back.filter(([k,n])=>n.oversample!==want[k.replace(/^[0-9]:/,'')]);
  must('4  ECO off, nothing playing: every factor back at once', wrong.length===0, wrong.length?wrong.slice(0,4).map(([k,n])=>k+' '+n.oversample).join(', '):'2x and 4x as the table says');
  console.log('');
  console.log('5  the identity stages');
  const idOk=['mdCleanOs','mdAirOs'].map(k=>{ const sh=A[k]; if(!sh||!sh.curve) return null; const inp=[...edges].filter(e=>e[1]===sh.__id).map(e=>BYID.get(e[0]))[0], trim=inp&&inp.gain?inp.gain.value:NaN, C=sh.curve, n=C.length;
    let worst=0; for(let x=-3.9;x<=3.9;x+=.05){ const u=x*trim, v=(u+1)*.5*(n-1), k2=Math.max(0,Math.min(n-2,Math.floor(v))), f=v-k2; worst=Math.max(worst,Math.abs(C[k2]*(1-f)+C[k2+1]*f-x)); } return worst; });
  must('5  clean and airy pass an identity, unity to +/-3.9', idOk.every(w=>w!=null&&w<1e-6), idOk.map(w=>w==null?'none (wave 1)':w.toExponential(1)).join(', '));
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
