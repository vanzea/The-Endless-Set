const {render,RECORDS}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
const {integrated}=require('../../tools/lib/loudness.js');
/* v1.480, LISTENED TO -- seed 296443335, deep minimal: "darker, more minimal", "let the intro evolve", "I'm missing a filter
   movement in the segment motion on the pad". The pad is heard where it leaves the deck's pad lane, after the lane's
   lowpass (padLp), and its brightness is read as the share of its energy above 1 and 2 kHz, bar by bar.
   - the intro: its pad opens over the 16 bars (v1.479: the same tone throughout, the move it did not have);
   - the build, at its height (bars 48-51, the pad's filter at x3.2) against the same bars with the move held at 1: the
     voice opens with the move (v1.479: a move above the voice, nothing heard), and the lane's loudness stays where it
     was (the opening is tone, not level), the lane's guard idle. */
const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
function fft(re,im){ const n=re.length; for(let i=1,j=0;i<n;i++){ let bit=n>>1; for(;j&bit;bit>>=1) j^=bit; j^=bit; if(i<j){ let t=re[i]; re[i]=re[j]; re[j]=t; t=im[i]; im[i]=im[j]; im[j]=t; } }
  for(let len=2;len<=n;len<<=1){ const a=-2*Math.PI/len, wr=Math.cos(a), wi=Math.sin(a); for(let i=0;i<n;i+=len){ let cr=1,ci=0; for(let j=0;j<len/2;j++){ const k=i+j+len/2, vr=re[k]*cr-im[k]*ci, vi=re[k]*ci+im[k]*cr;
    re[k]=re[i+j]-vr; im[k]=im[i+j]-vi; re[i+j]+=vr; im[i+j]+=vi; const t=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=t; } } } }
/* the share of a stretch's energy above f (dB), from an interleaved stereo buffer: Hann windows of 4096, half overlap */
function above(raw,bpm,b0,b1,f){ const SR=44100, bar=Math.round(SR*240/bpm), N=4096, s0=b0*bar, s1=Math.min(raw.length/2,b1*bar);
  let lo=0, hi=0; const w=new Float64Array(N).map((_,i)=>.5-.5*Math.cos(2*Math.PI*i/(N-1)));
  for(let s=s0;s+N<=s1;s+=N/2){ const re=new Float64Array(N), im=new Float64Array(N); for(let i=0;i<N;i++) re[i]=.5*(raw[2*(s+i)]+raw[2*(s+i)+1])*w[i];
    fft(re,im); for(let k=1;k<N/2;k++){ const p=re[k]*re[k]+im[k]*im[k]; lo+=p; if(k*SR/N>f) hi+=p; } }
  return hi>0?10*Math.log10(hi/lo):-Infinity; }
function lk(raw,bpm,b0,b1){ const SR=44100, bar=Math.round(SR*240/bpm), i0=b0*bar, i1=Math.min(raw.length/2,b1*bar), n=i1-i0, L=new Float64Array(n), R=new Float64Array(n);
  for(let i=0;i<n;i++){ L[i]=raw[2*(i0+i)]; R[i]=raw[2*(i0+i)+1]; } return integrated(L,R,SR); }
function guardDeepest(r){ let w=0; for(const [k,S] of Object.entries(r.stats)) if(/^guard:/.test(k)&&/deckPadLane/.test(k)) for(const s of Object.values(S)) if(s.gr!=null&&s.gr<w) w=s.gr; return w; }
(async()=>{
  const base={code:RECORDS.pad2964,rawnode:['padLp']};
  /* v1.489: each record draws its own section lengths, so the build is found (v1.488's plan put it at bars 36-51) */
  const r0=await render(Object.assign({},base,{start:0,bars:1,rawnode:[]})); let bs=0, bl9=16; { let a9=0; for(const [n9,b9] of r0.track.sections){ if(n9==='build'){ bs=a9; bl9=b9; break; } a9+=b9; } }
  const BL=Math.min(16,bl9), BS=bs+bl9-BL;   // the build's last 16 bars (all of a shorter one): its height is their last four
  const [intro,build,held]=await Promise.all([render(Object.assign({},base,{start:0,bars:16})),render(Object.assign({},base,{start:BS,bars:BL})),
    render(Object.assign({},base,{start:BS,bars:BL,nomotion:['padFilter']}))]);
  const bpm=124, I=intro.raw.padLp, B=build.raw.padLp, H=held.raw.padLp;
  console.log('seed 296443335, its pad after the lane’s lowpass');
  const i1a=above(I,bpm,0,4,1000), i1b=above(I,bpm,12,16,1000), i2a=above(I,bpm,0,4,2000), i2b=above(I,bpm,12,16,2000);
  must('the intro’s pad is playing', lk(I,bpm,0,16)>-45, lk(I,bpm,0,16).toFixed(1)+' LK');
  must('1  it opens over the intro: above 1 kHz', i1b-i1a>=8, i1a.toFixed(1)+' -> '+i1b.toFixed(1)+' dB of its energy, bars 0-3 to 12-15');
  must('   and above 2 kHz', i2b-i2a>=15, i2a.toFixed(1)+' -> '+i2b.toFixed(1)+' dB');
  const b2=above(B,bpm,BL-4,BL,2000), h2=above(H,bpm,BL-4,BL,2000);
  must('2  at the build’s height the voice opens with the move', b2-h2>=4, 'above 2 kHz '+h2.toFixed(1)+' held, '+b2.toFixed(1)+' with the move at x3.2');
  const bl=lk(B,bpm,BL-4,BL), hl=lk(H,bpm,BL-4,BL);
  must('3  as tone, not level', Math.abs(bl-hl)<=1.5, hl.toFixed(1)+' -> '+bl.toFixed(1)+' LK');
  const g=Math.min(guardDeepest(intro),guardDeepest(build));
  must('4  the pad lane’s guard idle', g>=-.5, 'its deepest reduction '+g.toFixed(1)+' dB');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
