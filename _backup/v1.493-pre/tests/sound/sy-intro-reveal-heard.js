const {render,barDiff}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.491, LISTENED TO -- EVERY STYLE'S INTRO REVEALS THE RECORD ("why are there no segment motions in track intros?",
   then "yes, for every style"). Each record is rendered over its 16-bar intro and the first bars of its groove twice:
   as it plays, and with its reveal held at home (nomotion) -- the same record, the same notes, nothing else changed.
   Three of the reveals, each heard where it acts:
   - tech house (the groove filter, 341 of the 520 reveals): the hats after the drums' lowpass (percLp), the share of
     their energy above 6 kHz;
   - jazz electronic (the keys' filter, 83): the chords after their bus lowpass (cLp), the share above 1 kHz;
   - dub techno (the chords' space, 10): the dub echo's return (cwet) against the dry stab (cLp).
   Each opens over the intro, where the held record stays as it is; each starts well under the held one; each is
   home by the groove, where the two renders are one record again; and each is tone or space, not level. */
const P=(l,v)=>console.log('  '+String(l).padEnd(62)+v);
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
/* a stretch's rms level (dB) */
function rms(raw,bpm,b0,b1){ const bar=Math.round(44100*240/bpm); let s=0,n=0; for(let i=b0*bar;i<Math.min(raw.length/2,b1*bar);i++){ s+=raw[2*i]*raw[2*i]+raw[2*i+1]*raw[2*i+1]; n+=2; } return 10*Math.log10(s/Math.max(1,n)+1e-30); }
const f1=x=>x.toFixed(1), SAME=(a,b,bpm,b0,b1)=>{ const d=barDiff({left:a.left,right:a.right},{left:b.left,right:b.right},bpm); let w=-Infinity; for(let i=b0;i<b1;i++) if(d[i]!=null&&d[i]>w) w=d[i]; return w; };
(async()=>{
  const TH={spec:{seed:39595,style:'tech house',camelot:8,bpm:127,energy:5},start:0,bars:19,rawnode:['percLp']};
  const JE={spec:{seed:7919,style:'jazz electronic',camelot:8,bpm:114,energy:5},start:0,bars:19,rawnode:['cLp']};
  const DT={spec:{seed:7919,style:'dub techno',camelot:8,bpm:121,energy:5},start:0,bars:19,rawnode:['cwet','cLp']};
  const held=(J,k)=>Object.assign({},J,{nomotion:[k]});
  const [th,th0,je]=await Promise.all([render(TH),render(held(TH,'grooveFilter')),render(JE)]);   // three at a time: each render is a process
  const [je0,dt,dt0]=await Promise.all([render(held(JE,'chordFilter')),render(DT),render(held(DT,'chordSpace'))]);
  for(const [nm,r] of [['tech house',th],['jazz electronic',je],['dub techno',dt]]) if(!r.track.sections||r.track.sections[0][0]!=='intro'||r.track.sections[0][1]!==16) must(nm+': a 16-bar intro', false, JSON.stringify(r.track.sections&&r.track.sections[0]));

  console.log('tech house, seed 39595: the hats after the drums’ lowpass, the share above 6 kHz');
  { const H=th.raw.percLp, H0=th0.raw.percLp, bpm=127;
    const a=above(H,bpm,0,4,6000), b=above(H,bpm,12,16,6000), a0=above(H0,bpm,0,4,6000), b0=above(H0,bpm,12,16,6000), g=above(H,bpm,16,19,6000), g0=above(H0,bpm,16,19,6000);
    must('1  the hats open over the intro', b-a>=6, f1(a)+' -> '+f1(b)+' dB, bars 0-3 to 12-15');
    must('   (the record held: they stay as they are)', Math.abs(b0-a0)<=1.5, f1(a0)+' -> '+f1(b0)+' dB');
    must('   at the intro’s start, well under the held record', a0-a>=6, f1(a0-a)+' dB under it');
    must('   home by the groove', Math.abs(g-g0)<=.5&&SAME(th,th0,bpm,17,19)<=-40, f1(g)+' / '+f1(g0)+' dB; the mix, bars 17-18: '+f1(SAME(th,th0,bpm,17,19))+' dB apart');
    const l=rms(H,bpm,0,16), l0=rms(H0,bpm,0,16);
    must('   as tone, not level', Math.abs(l-l0)<=1.5, f1(l0)+' -> '+f1(l)+' dB over the intro'); }

  console.log('');
  console.log('jazz electronic, seed 7919: the keys after their bus lowpass, the share above 1 kHz');
  { const C=je.raw.cLp, C0=je0.raw.cLp, bpm=114;
    const a=above(C,bpm,0,4,1000), b=above(C,bpm,12,16,1000), a0=above(C0,bpm,0,4,1000), b0=above(C0,bpm,12,16,1000), g=above(C,bpm,16,19,1000), g0=above(C0,bpm,16,19,1000);
    must('2  the keys open over the intro', b-a>=10, f1(a)+' -> '+f1(b)+' dB, bars 0-3 to 12-15');
    must('   (the record held: they stay as they are)', Math.abs(b0-a0)<=1.5, f1(a0)+' -> '+f1(b0)+' dB');
    must('   at the intro’s start, well under the held record', a0-a>=10, f1(a0-a)+' dB under it');
    must('   home by the groove', Math.abs(g-g0)<=.5&&SAME(je,je0,bpm,17,19)<=-40, f1(g)+' / '+f1(g0)+' dB; the mix, bars 17-18: '+f1(SAME(je,je0,bpm,17,19))+' dB apart');
    const l=rms(C,bpm,0,16), l0=rms(C0,bpm,0,16);
    must('   as tone, not level', Math.abs(l-l0)<=1.5, f1(l0)+' -> '+f1(l)+' dB over the intro'); }

  console.log('');
  console.log('dub techno, seed 7919: the dub echo’s return against the dry stab');
  { const E=dt.raw.cwet, D=dt.raw.cLp, E0=dt0.raw.cwet, D0=dt0.raw.cLp, bpm=121;
    const er=(e,d,b0,b1)=>rms(e,bpm,b0,b1)-rms(d,bpm,b0,b1);
    const a=er(E,D,0,4), a0=er(E0,D0,0,4), b=er(E,D,14,16), b0=er(E0,D0,14,16);
    must('3  the echo blooms over the intro: at first far under the held', a0-a>=8, 'echo re stab '+f1(a)+' dB against '+f1(a0)+', bars 0-3');
    must('   home by its end', Math.abs(b-b0)<=1.5, f1(b)+' against '+f1(b0)+' dB, bars 14-15');
    must('   and the record one again in the groove', SAME(dt,dt0,bpm,17,19)<=-40, 'the mix, bars 17-18: '+f1(SAME(dt,dt0,bpm,17,19))+' dB apart');
    const l=rms(D,bpm,0,4), l0=rms(D0,bpm,0,4);
    must('   the stab itself is not lowered', l-l0>=-1.5, f1(l0)+' -> '+f1(l)+' dB, bars 0-3'); }

  const errs=[th,th0,je,je0,dt,dt0].reduce((n,r)=>n+(r.errors||[]).length,0);
  must('4  the six renders without an error', errs===0, errs+' error(s)');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
