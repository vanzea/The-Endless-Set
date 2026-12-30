const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.489 -- THE DJ'S MIXER COMES AFTER THE RECORD (review-v1.488.md, H20; the second of its ten). The fader, the
   isolators and the loudness trim sat in front of each record's own compressor, saturator and mastering, so every
   move the DJ made went through the record's dynamics: a tech house record's fader pulled -3 / -6 / -12 dB moved its
   output -0.9 / -2.3 / -6.8 dB (its compression relaxed as it faded: crossfades bent, a record "un-mastered" on its
   way out), a low kill lifted everything above it 2.6-2.9 dB, and the trim delivered 18-52% of its dB. Rendered on
   the Web Audio emulator, eight bars of a tech house peak, measured where the deck arrives at the night's master
   (fx.in, before the master's own finisher), each gain held for the whole stretch:
     1  the fader at -6 dB takes the deck down 6 dB;
     2  a low kill leaves the rest where it was (above 600 Hz, clear of the crossover's skirt: within half a dB);
     3  the trim at -6 dB takes the deck down 6 dB.
   Fails on v1.488 (ENDLESS_HTML=_backup/v1.488/index.html node tests/sound/so-mixer-after-chain.js). */
const P=(l,v)=>console.log('  '+String(l).padEnd(56)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const SR=44100;
const rms=(x,from)=>{ let s=0, n=0; for(let i=from*2;i<x.length;i++){ s+=x[i]*x[i]; n++; } return Math.sqrt(s/Math.max(1,n)); };
const db=x=>20*Math.log10(Math.max(1e-12,x));
/* a 4th-order highpass on an interleaved stereo buffer */
const hp=(x,fc)=>{ const w=2*Math.PI*fc/SR, c=Math.cos(w), s=Math.sin(w), al=s/(2*.7071), b0=(1+c)/2/(1+al), b1=-(1+c)/(1+al), a1=-2*c/(1+al), a2=(1-al)/(1+al);
  const out=new Float64Array(x.length);
  for(let ch=0;ch<2;ch++){ let x1=0,x2=0,y1=0,y2=0; for(let i=ch;i<x.length;i+=2){ const v=b0*x[i]+b1*x1+b0*x2-a1*y1-a2*y2; x2=x1; x1=x[i]; y2=y1; y1=v; out[i]=v; } }
  return out; };
(async()=>{
  const base={spec:{seed:2041739573,style:'tech house',camelot:8,bpm:125,energy:7},start:40,bars:8,rawnode:['fx.in']};
  const job=(set)=>render(Object.assign({},base,{set:Object.assign({g:.9,trim:1,gLow:1},set||{})}));
  const [a,f6,lk,t6]=await Promise.all([job(),job({g:.45}),job({gLow:0}),job({trim:.5})]);
  const from=Math.floor(1*SR);   // past the first second: the chain has settled
  const lv=r=>db(rms(r.raw['fx.in'],from)), top=r=>db(rms(hp(hp(r.raw['fx.in'],600),600),from));
  console.log('a tech house peak, 8 bars, where the deck arrives at the master');
  const dF=lv(f6)-lv(a), dK=top(lk)-top(a), dT=lv(t6)-lv(a);
  must('1  the fader at -6 dB takes the deck down 6 dB', Math.abs(dF+6.02)<=.3, dF.toFixed(2)+' dB (v1.488: -4.8 here; the review\u2019s record -2.3)');
  must('2  a low kill leaves the rest where it was', Math.abs(dK)<=.5, (dK>=0?'+':'')+dK.toFixed(2)+' dB above 600 Hz (v1.488: +0.6 here; the review\u2019s records +2.6 to +2.9)');
  must('3  the trim at -6 dB takes the deck down 6 dB', Math.abs(dT+6.02)<=.3, dT.toFixed(2)+' dB (v1.488: -4.8 here; 18-52% of it on the review\u2019s records)');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
