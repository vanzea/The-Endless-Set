const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
const fs=require('fs'), path=require('path');
/* v1.490 -- THE BUS SHAPERS COLOUR, A LIMITER CATCHES THE PEAKS (review-v1.488.md, S1). The deck's saturator, the
   producer's punch, glue or dense chain, SATURATE and the finisher's transformer were all driven by the sub: rendered
   with the kit (wave 1), their products sat 7.5 dB under the music at 500 Hz-2 kHz on a punch record and 10.5 on a dense
   one, and the transformer was the output's limiter. Each record here is rendered twice, eight bars of its first peak --
   as it plays, and with every bus shaper replaced by its own small-signal line -- and the difference, matched in level,
   is what the shapers added:
     1  at 500 Hz-2 kHz the products sit at least 14 dB under the music (wave 1, these records: 10.4 and 9.9);
     2  the output's true peak stays under -1 dBTP;
     3  and the limiter that holds it is a backstop, not a pump: never more than 3 dB of gain reduction.
   Fails on wave 1 (ENDLESS_HTML=<wave 1>/index.html node tests/sound/st-bus-clean.js). */
const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const SR=44100;
/* the bus shapers, as the renderer labels them: the master's (made in initAudio) and the deck's saturator and three
   mastering shapers, by the lines that make them in the build being rendered */
const HTML=fs.readFileSync(process.env.ENDLESS_HTML||path.join(__dirname,'..','..','index.html'),'utf8').split('\n');
const lineOf=re=>{ const i=HTML.findIndex(l=>re.test(l)); return i<0?null:i+1; };
const LIN=['initAudio','mkDeckAudio@'+lineOf(/const mxSat=AC\.createWaveShaper/),'deckMastering@'+lineOf(/mdGlueSat=AC\.createWaveShaper/),
  'deckMastering@'+lineOf(/mdPunchClip=AC\.createWaveShaper/),'deckMastering@'+lineOf(/mdDenseSat=AC\.createWaveShaper/)];
function fft(re,im){ const n=re.length; for(let i=1,j=0;i<n;i++){ let bit=n>>1; for(;j&bit;bit>>=1) j^=bit; j^=bit; if(i<j){ let t=re[i]; re[i]=re[j]; re[j]=t; t=im[i]; im[i]=im[j]; im[j]=t; } }
  for(let len=2;len<=n;len<<=1){ const a=-2*Math.PI/len, wr=Math.cos(a), wi=Math.sin(a); for(let i=0;i<n;i+=len){ let cr=1,ci=0; for(let j=0;j<len/2;j++){ const p=i+j+len/2, ar=re[p]*cr-im[p]*ci, ai=re[p]*ci+im[p]*cr; re[p]=re[i+j]-ar; im[p]=im[i+j]-ai; re[i+j]+=ar; im[i+j]+=ai; const t=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=t; } } } }
function bandE(chs,lo,hi){ const N=8192, W=new Float64Array(N); for(let i=0;i<N;i++) W[i]=.5-.5*Math.cos(2*Math.PI*i/N); let e=0; const re=new Float64Array(N), im=new Float64Array(N);
  for(const x of chs) for(let s=0;s+N<=x.length;s+=N/2){ for(let i=0;i<N;i++){ re[i]=x[s+i]*W[i]; im[i]=0; } fft(re,im); for(let k=Math.ceil(lo*N/SR);k<hi*N/SR;k++) e+=re[k]*re[k]+im[k]*im[k]; } return e; }
function products(a,b){ const s0=Math.floor(.1*SR), n=Math.min(a.left.length,b.left.length);
  const A=[a.left.subarray(s0,n),a.right.subarray(s0,n)], B=[b.left.subarray(s0,n),b.right.subarray(s0,n)]; let ab=0,bb=0;
  for(let c=0;c<2;c++) for(let i=0;i<A[c].length;i++){ ab+=A[c][i]*B[c][i]; bb+=B[c][i]*B[c][i]; } const g=ab/bb;
  const D=A.map((x,c)=>x.map((v,i)=>v-g*B[c][i])); return 10*Math.log10(bandE(D,500,2000)/bandE(A,500,2000)); }
function truePeak(x){ let m=0; for(let n=12;n<x.length-12;n++){ const a=Math.abs(x[n]); if(a>m) m=a; if(a<m*.5) continue;
  for(let p=1;p<4;p++){ const t=p/4; let s=0; for(let j=-11;j<=12;j++){ const u=t-j, w=.5+.5*Math.cos(Math.PI*u/12.5); s+=x[n+j]*(Math.sin(Math.PI*u)/(Math.PI*u))*w; } if(Math.abs(s)>m) m=Math.abs(s); } } return m; }
const peakOf=async spec=>{ const r0=await render({spec,bars:1,start:0}); let acc=0; for(const [n,b] of r0.track.sections){ if(/^peak/.test(n)) return acc; acc+=b; } return 0; };
(async()=>{
  const RECS=[{name:'tech house, punch',spec:{seed:20261007,style:'tech house',camelot:5,bpm:126,energy:7,producerIdx:1}},
              {name:'deep minimal, dense',spec:{seed:1013905003,style:'deep minimal',camelot:11,bpm:123,energy:6,producerIdx:2}}];
  for(const R of RECS){ const start=await peakOf(R.spec);
    const [a,b]=[await render({spec:R.spec,start,bars:8}),await render({spec:R.spec,start,bars:8,linear:LIN})];
    const pr=products(a,b), tp=20*Math.log10(Math.max(truePeak(a.left),truePeak(a.right)));
    const gr=Object.entries(a.stats).filter(([k])=>/^guard:/.test(k)&&/initAudio/.test(k)).map(([k,v])=>Math.min(0,...Object.values(v).map(s=>s.gr||0)));
    console.log(R.name+'  (bars '+start+'-'+(start+7)+', '+a.track.style+')');
    must('1  the products at 500 Hz-2 kHz, under the music', pr<=-14, pr.toFixed(1)+' dB');
    must('2  the true peak', tp<=-1, tp.toFixed(2)+' dBTP');
    must('3  the output limiter, at most 3 dB of work', gr.length>0&&Math.min(...gr)>=-3, gr.length?Math.min(...gr).toFixed(2)+' dB':'wave 1: no output limiter');
    console.log(''); }
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
