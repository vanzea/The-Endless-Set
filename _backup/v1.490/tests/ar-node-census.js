require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
global.PANNODES=[]; Ctx.prototype.createStereoPanner=function(){ const n=node('pan'); PANNODES.push(n); return n; };   // the census reads every panner
/* v1.406 -- WHAT THE ENGINE ALLOCATES WHILE IT PLAYS, and why section 3.1 of
   the v1.403 review was declined.

   The review proposed skipping the StereoPanner when the pan is near centre,
   sharing one panner per lane with a scheduled pan per hit, and sharing one
   WaveShaper per lane. Measured here, on a fixed seed so the numbers do not
   drift: panners are the FIFTH largest allocator and shapers the seventh,
   and only 4% of panners are anywhere near centre -- so the first idea saves
   about 0.3% of node construction. It is also not gain-neutral: a mono source
   through a StereoPanner at pan 0 comes out at 0.707 per channel by spec,
   while the same source connected straight to a stereo bus is up-mixed at
   unity, so removing the node makes that voice 3 dB louder unless the 0.707
   is folded into the voice's own gain. And a shared per-lane panner is not
   sample-exact at all: setValueAtTime on a shared node re-pans whatever is
   still ringing through it, so a decaying hit is dragged across the stereo
   field when the next one starts.

   What the measurement does show is that the cost is gain, oscillator, filter
   and buffer nodes -- one envelope and one source per note, which is the
   synthesis itself and not an accident. So this file is a tripwire rather
   than an optimisation: if a future change starts allocating materially more
   per second, that is worth knowing before it reaches a phone. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(30)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const BARS=8, BPM=128, secs=BARS*4*60/BPM;
  initAudio(); initMeters();
  decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const base=Object.assign({},KINDS);
  const tr=composeTrack({seed:12345,camelot:5,bpm:BPM,energy:6,style:'tech house'});
  loadDeck(0,tr);
  const D=decks[0];
  for(let s=0;s<16*BARS;s++){ try{ scheduleDeckStep(D,s*0.1,0.1); }catch(e){} D.step++; }
  const rows=[];
  Object.keys(KINDS).forEach(k=>{ const n=(KINDS[k]||0)-(base[k]||0); if(n>0) rows.push([k,n]); });
  rows.sort((a,b)=>b[1]-a[1]);
  const total=rows.reduce((a,r)=>a+r[1],0), perSec=total/secs;
  console.log('one record, '+BARS+' bars at '+BPM+' BPM ('+secs.toFixed(0)+' s of music), seed 12345, tech house');
  rows.forEach(([k,n])=>P(k,String(n).padStart(6)+'   '+(n/secs).toFixed(1)+'/s'));
  P('TOTAL',String(total).padStart(6)+'   '+perSec.toFixed(1)+'/s');
  console.log('');
  must('the record actually played', total>400, total+' node(s) -- a silent record would prove nothing here');
  must('node construction stays near its measured rate', perSec<260, perSec.toFixed(1)+'/s   (measured 146/s at v1.406; a change that allocates half as much again trips it)');

  console.log('');
  console.log('why 3.1 was declined, in numbers');
  const pans=PANNODES.map(n=>{ try{ return n.pan.value; }catch(e){ return 0; } });
  const near=pans.filter(v=>Math.abs(v)<.02).length;
  P('panners created', pans.length);
  P('of those, near centre', near+'   '+(pans.length?(near/pans.length*100).toFixed(1):'0')+'%');
  const panShare=(rows.find(r=>r[0]==='pan')||[0,0])[1]/total*100;
  P('panners as a share of all nodes', panShare.toFixed(1)+'%');
  /* 1.5%: with the music layer's dispatch running as in the browser (v1.464) the share is about 1%, the keyboard touch
     voicing a chord note by note; still nothing worth a shared panner */
  must('skipping centred panners is not worth it', near/Math.max(1,pans.length)*panShare<1.5,
       (near/Math.max(1,pans.length)*panShare).toFixed(2)+'% of all node construction');
  const top=rows.slice(0,4).map(r=>r[0]).join(', ');
  must('the cost is the synthesis, not the panning', /gain/.test(top)&&/osc|buffer/.test(top), 'top four: '+top);

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
