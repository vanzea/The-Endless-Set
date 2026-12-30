const {render,laneDb,range}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.490 -- THE PAD FOLDS TO MONO, THE LOW END STAYS IN THE MIDDLE, THE BASS SITS UNDER THE KICK (review-v1.488.md, S4,
   S2). The pad's widener multiplied its side (above 220 Hz) by 1.55-2.23 with an LFO of up to +/-0.43 on it: a dub
   techno record's breakdown, its dry pad as wave 1 plays it, correlates 0.17 left to right and loses 2.3 dB folded to
   mono. And in the deep and tech styles the bass lane played over the kick (four records each: deep minimal +4.5 dB).
     1  the dry pad correlates at least 0.5 and folds to mono at most 1.2 dB down;
     2  under 150 Hz the output stays in the middle: its side at least 30 dB under its mid (the early reflection and
        the widener are above 200 and 220 Hz);
     3  a deep minimal record's bass, after its lane's level in the mix, sits 3 dB lower against its kick than the
        voice does (the lane meter is the voice: the level plan holds it);
     4  and when the hands throw the master echo -- which takes the whole mix and bounces it from side to side -- the
        low end still stays in the middle, bar by bar (wave 1: the side under 150 Hz rose to 4 dB under the mid).
   Fails on wave 1 (ENDLESS_HTML=<wave 1>/index.html node tests/sound/su-stereo-and-bass.js). */
const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const SR=44100, db=x=>10*Math.log10(Math.max(1e-30,x));
/* the dub techno record of the review's mix pass (seed 1520857117, the clean chain, a pad), its first breakdown */
const DUB='eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxNTIwODU3MTE3LCJzdHlsZSI6ImR1YiB0ZWNobm8iLCJicG0iOjEyMSwiY2FtZWxvdCI6NCwiZW5lcmd5Ijo2LCJwcm9kdWNlcklkeCI6MywicGVyc29uYUlkeCI6MH0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoiZnVsbCIsInNwZWVjaCI6ImZ1bGwiLCJ2b3giOiJmdWxsIiwic3Bva2VuIjoiZnVsbCJ9fSwic291cmNlcyI6eyJ2b3giOnsibmFtZSI6IkFOXzEyNWJwbV9TcG9rZW4gd29yZCAyMyBlY2hvIC0gQmJtLndhdiIsImtpbmQiOiJzcG9rZW4iLCJyYXRlIjoxLCJtYXRjaGVkIjp0cnVlfSwiYnJlYWsiOiJCT0JCTEVIRUFELndhdiIsImFtYmllbmNlIjoiMDIgQ2xvc2UgdG8gTmF0dXJlIE11c2ljIEVuc2VtYmxlLCBQcm8gU291bmQgRWZmZWN0cyBMaWJyYXJ5IC0gQ3JpY2tldHMgYW5kIEJpcmRzLndhdiIsImtpdCI6eyJuYW1lIjoiQW5hbG9nIFBlcmN1c3Npb24iLCJwaWNrcyI6eyJjbGFwIjoiQW5hbG9nIFBlcmN1c3Npb24vQ2xhcF9BbmFsb2dfVENfMTAud2F2IiwiaGF0IjoiQW5hbG9nIFBlcmN1c3Npb24vSGlIYXRfQW5hbG9nX1JXXzYud2F2Iiwia2ljayI6IkFuYWxvZyBQZXJjdXNzaW9uL0tpY2tfQW5hbG9nX1RDXzEud2F2IiwicGVyYyI6IkFuYWxvZyBQZXJjdXNzaW9uL1BlcmNfQW5hbG9nX1JXXzIud2F2Iiwic25hcmUiOiJBbmFsb2cgUGVyY3Vzc2lvbi9TbmFyZV9BbmFsb2dfUldfNy53YXYifX0sInNwZWVjaCI6bnVsbH0sImNvcnB1cyI6Ijc4anMifQ';
/* a progressive rave record whose peak has a mid-track echo throw at its bar 80 (seed 2801493075, the survey record) */
const RAVE='eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoyODAxNDkzMDc1LCJzdHlsZSI6InByb2dyZXNzaXZlIHJhdmUiLCJicG0iOjEyOSwiY2FtZWxvdCI6MTAsImVuZXJneSI6NSwicHJvZHVjZXJJZHgiOjMsInBlcnNvbmFJZHgiOjB9LCJvcHRpb25zIjp7fSwicm9vbSI6eyJicmVhayI6InBlbmRpbmciLCJzcGVlY2giOiJwZW5kaW5nIiwidm94IjoicGVuZGluZyIsInNwb2tlbiI6InBlbmRpbmcifX0sInNvdXJjZXMiOnt9LCJjb3JwdXMiOiI3OGpzIn0';
const bq=(type,f0,x)=>{ const w=2*Math.PI*f0/SR, c=Math.cos(w), s=Math.sin(w), al=s/(2*Math.SQRT1_2); let b0,b1,b2; if(type==='lp'){ b0=(1-c)/2; b1=1-c; b2=(1-c)/2; } else { b0=(1+c)/2; b1=-(1+c); b2=(1+c)/2; } const a0=1+al,a1=-2*c,a2=1-al;
  const y=new Float64Array(x.length); let x1=0,x2=0,y1=0,y2=0; for(let i=0;i<x.length;i++){ const v=x[i], o=(b0*v+b1*x1+b2*x2-a1*y1-a2*y2)/a0; x2=x1; x1=v; y2=y1; y1=o; y[i]=o; } return y; };
(async()=>{
  console.log('1  the dry pad, in a dub techno breakdown');
  { const r=await render({code:DUB,start:64,bars:4,rawnode:['padDry']}), a=r.raw.padDry; let ll=0,rr=0,lr=0,mm=0;
    const n=a?a.length>>1:0, s0=Math.floor(.5*SR); for(let i=s0;i<n;i++){ const l=a[2*i], q=a[2*i+1]; ll+=l*l; rr+=q*q; lr+=l*q; mm+=((l+q)/2)**2; }
    const corr=lr/Math.sqrt(ll*rr+1e-30), fold=db(mm)-db((ll+rr)/2);
    must('1  left to right, it correlates', corr>=.5, corr.toFixed(3)+' (wave 1: 0.17)');
    must('1  ... and folds to mono', fold>=-1.2, fold.toFixed(2)+' dB (wave 1: -2.34)'); }
  console.log('');
  console.log('2  and 3  a deep minimal peak');
  { const spec={seed:2452033587,style:'deep minimal',camelot:2,bpm:123,energy:5,producerIdx:1};
    const r0=await render({spec,bars:1,start:0}); let start=0,acc=0; for(const [nm,b] of r0.track.sections){ if(/^peak/.test(nm)){ start=acc; break; } acc+=b; }
    const r=await render({spec,start,bars:8,probe:['bassLvlF','bassLvl']}), s0=Math.floor(.1*SR);
    const L=bq('lp',150,bq('lp',150,r.left.subarray(s0))), R=bq('lp',150,bq('lp',150,r.right.subarray(s0))); let m=0,s=0; for(let i=0;i<L.length;i++){ m+=((L[i]+R[i])/2)**2; s+=((L[i]-R[i])/2)**2; }
    must('2  under 150 Hz, the side under the mid', db(s)-db(m)<=-30, (db(s)-db(m)).toFixed(1)+' dB');
    const bars=range(0,8), kick=laneDb(r,'lane:kick',bars), voice=laneDb(r,'lane:bass',bars);
    const ss=['node:bassLvlF','node:bassLvl'].map(k=>r.stats[k]).filter(Boolean); let e=0,nn=0; for(const S of ss){ let n1=0; for(const b of bars){ const x=S[b]; if(x){ e+=x.ss; n1+=x.n; } } nn=Math.max(nn,n1); }
    const mix=nn?10*Math.log10(Math.max(1e-30,e/nn)):NaN, d=(mix-kick)-(voice-kick);
    must('3  the bass in the mix against its kick: 3 dB down', Math.abs(d+3)<=.3, Number.isFinite(d)?((voice-kick).toFixed(1)+' -> '+(mix-kick).toFixed(1)+' dB over the kick ('+d.toFixed(2)+')'):'wave 1: no lane level'); }
  console.log('');
  console.log('4  an echo throw on a progressive rave peak');
  { const r=await render({code:RAVE,start:76,bars:8,probe:['fx.echoSend']}), bar=16*15/r.track.bpm, s0=Math.floor(.1*SR);
    const L=bq('lp',150,bq('lp',150,r.left)), R=bq('lp',150,bq('lp',150,r.right)); let worst=-Infinity;
    for(let b=0;b<8;b++){ const a=s0+Math.floor(b*bar*SR), e=Math.min(L.length,s0+Math.floor((b+1)*bar*SR)); let m=0,s=0; for(let i=a;i<e;i++){ m+=((L[i]+R[i])/2)**2; s+=((L[i]-R[i])/2)**2; } worst=Math.max(worst,db(s)-db(m)); }
    const thrown=laneDb(r,'node:fx.echoSend',range(4,7));
    must('4  the master echo is thrown in these bars', thrown>-45, thrown.toFixed(1)+' dB through its send, bars 80-82');
    must('4  ... and under 150 Hz the side stays under the mid', worst<=-25, 'its worst bar '+worst.toFixed(1)+' dB (wave 1: -3.7)'); }
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
