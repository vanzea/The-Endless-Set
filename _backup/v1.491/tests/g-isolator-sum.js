require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* GAIN-STAGING SELF-TEST: the three isolator bands must sum FLAT.
   Models the Web Audio spec's own biquad coefficients -- including the fact that Q is a dB figure for lowpass and
   highpass -- and asserts the summed magnitude is within tolerance across the band. This is the test that would
   have caught the v1.276 crossover regression on the day it was written.
   READ FROM THE DECK THE ENGINE BUILDS (v1.455). This used to read three numbers out of index.html with regular
   expressions (the Q constant and two corners), so it trusted that the graph was wired the way the source text
   suggested. It now builds a deck and walks the graph itself: every path from the deck's input to its trim, each
   filter's type, corner and Q as the engine set them. A band wired to the wrong filter, a corner changed in one of
   a pair, or a fourth path would all show here.
   Run: node tests/g-isolator-sum.js */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const BY=new Map(), cb=Ctx.prototype.createBiquadFilter, cg=Ctx.prototype.createGain;
  Ctx.prototype.createBiquadFilter=function(){ const n=cb.call(this); BY.set(n.__id,n); return n; };
  Ctx.prototype.createGain=function(){ const n=cg.call(this); BY.set(n.__id,n); return n; };
  initAudio(); initMeters(); const d=mkDeck(0), A=d.audio;
  Ctx.prototype.createBiquadFilter=cb; Ctx.prototype.createGain=cg;
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; console.log('  '+String(l).padEnd(54)+(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };

  /* every path from the deck input (A.g) to the trim, through filters and gains only */
  const paths=[]; const walk=(id,path)=>{ if(path.length>8) return; const o=OUT.get(id); if(!o) return;
    for(const e of o){ const nx=e[1]; if(nx===A.trim.__id){ paths.push(path); continue; } const n=BY.get(nx); if(n) walk(nx,path.concat([n])); } };
  walk(A.g.__id,[]);
  const bands=paths.map(p=>p.filter(n=>n.__kind==='filter'));
  const FS=48000;
  /* Web Audio spec, BiquadFilterNode "Filter characteristics": alpha = sin(w0) / (2 * 10^(Q/20)), Q in dB for
     lowpass and highpass */
  const coeffs=(type,f0,QdB)=>{ const w0=2*Math.PI*f0/FS, cw=Math.cos(w0), sw=Math.sin(w0), alpha=sw/(2*Math.pow(10,QdB/20));
    let b0,b1,b2; if(type==='lowpass'){ b0=(1-cw)/2; b1=1-cw; b2=(1-cw)/2; } else { b0=(1+cw)/2; b1=-(1+cw); b2=(1+cw)/2; }
    const a0=1+alpha, a1=-2*cw, a2=1-alpha; return [b0/a0,b1/a0,b2/a0,a1/a0,a2/a0]; };
  const H=(c,f)=>{ const w=2*Math.PI*f/FS, c1=Math.cos(w), s1=Math.sin(w), c2=Math.cos(2*w), s2=Math.sin(2*w);
    const nr=c[0]+c[1]*c1+c[2]*c2, ni=-(c[1]*s1+c[2]*s2), dr=1+c[3]*c1+c[4]*c2, di=-(c[3]*s1+c[4]*s2), dd=dr*dr+di*di;
    return [(nr*dr+ni*di)/dd,(ni*dr-nr*di)/dd]; };
  const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]], add=(a,b)=>[a[0]+b[0],a[1]+b[1]], dB=a=>20*Math.log10(Math.hypot(a[0],a[1]));
  const C=bands.map(b=>b.map(n=>coeffs(n.type,n.frequency.value,n.Q.value)));
  /* all three bands at unity: the band gains are the listener's, and the sum is asked of the crossover */
  const sum=f=>C.reduce((acc,b)=>add(acc,b.reduce((h,c)=>mul(h,H(c,f)),[1,0])),[0,0]);

  console.log('isolator crossover, all three bands at unity, as the deck is built');
  const desc=b=>b.map(n=>(n.type==='lowpass'?'LP':'HP')+Math.round(n.frequency.value)).join(' > ');
  bands.forEach((b,i)=>console.log('  path '+(i+1)+'   '+desc(b)));
  const Qs=[...new Set(bands.flat().map(n=>n.Q.value.toFixed(4)))];
  console.log('  Q on every section : '+Qs.join(', ')+' dB   (Butterworth = '+(20*Math.log10(Math.SQRT1_2)).toFixed(4)+' dB, linear 0.7071)');
  must('three paths from the deck input to its trim', bands.length===3, bands.length+' path(s)');
  must('each is a pair of second-order sections per corner', bands.every(b=>b.length===2||b.length===4), bands.map(b=>b.length).join(', ')+' sections');
  must('every section is Butterworth', Qs.length===1&&Math.abs(+Qs[0]-20*Math.log10(Math.SQRT1_2))<1e-3, Qs.join(', '));
  console.log('');
  console.log('      Hz     summed');
  [20,50,100,150,200,280,400,800,1500,2000,2500,3200,5000,10000,16000].forEach(f=>{ const v=dB(sum(f)); console.log('  '+String(f).padStart(7)+'   '+(v>=0?'+':'')+v.toFixed(2)+' dB'+(Math.abs(v)>.5?'   <-- ':'')); });
  let worst=0, worstF=0; for(let f=20;f<20000;f*=1.01){ const v=Math.abs(dB(sum(f))); if(v>worst){ worst=v; worstF=f; } }
  const TOL=.5;
  console.log('');
  must('the bands sum flat, 20 Hz - 20 kHz', bands.length>0&&worst<=TOL, 'worst '+worst.toFixed(2)+' dB at '+Math.round(worstF)+' Hz (tolerance '+TOL+' dB)');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
