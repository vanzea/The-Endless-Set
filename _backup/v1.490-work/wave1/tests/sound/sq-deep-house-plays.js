const {render,laneDb,range,db}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.490 -- DEEP HOUSE PLAYS (review-v1.488.md, Y9). The 54th style is composed, validated and judged in
   tests/ds-deep-house.js; this listens to one of its records. Four bars where it is at its fullest, its first peak,
   rendered by the engine's own offline path on the Web Audio emulator without the sample library:
     1  every sample a number, under full scale, at a level a record plays at, no bar silent, no error;
     2  the parts that make it deep house are heard: the organ or sub bass and the keys, each within 24 dB of the mix.
   Fails on v1.489, which has no deep house (ENDLESS_HTML=<v1.489>/index.html node tests/sound/ds-deep-house-plays.js). */
const P=(l,v)=>console.log('  '+String(l).padEnd(56)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
(async()=>{
  const job={spec:{seed:2716534981,style:'deep house',camelot:4,bpm:122,energy:6},bars:4};
  const r0=await render(Object.assign({},job,{bars:1,start:0}));
  if(!r0.track||r0.track.style!=='deep house'){ must('a deep house record', false, 'the render composed '+(r0.track&&r0.track.style)); console.log(''); console.log('  '+bad+' CHECK(S) FAILED'); process.exit(1); }
  let acc=0; for(const [n,b] of r0.track.sections){ if(n.indexOf('peak')===0){ job.start=acc+2; break; } acc+=b; }
  if(job.start==null) job.start=Math.floor(acc/2);
  const r=await render(job);
  console.log('deep house ('+r.track.bpm+' BPM, bars '+r.track.start+'-'+(r.track.start+r.track.stretch-1)+', rendered in '+r.seconds.toFixed(0)+' s)');
  let nan=0, pk=0; for(const ch of [r.left,r.right]) for(let i=0;i<ch.length;i++){ const x=ch[i]; if(!Number.isFinite(x)) nan++; else if(Math.abs(x)>pk) pk=Math.abs(x); }
  const bars=range(0,r.track.stretch), perBar=bars.map(b=>laneDb(r,'OUT',[b])), rms=laneDb(r,'OUT',bars);
  must('1  every sample is a number', nan===0, nan+' that are not');
  must('1  under full scale', pk<1, 'peak '+db(pk).toFixed(1)+' dBFS');
  must('1  at a level a record plays at', rms>-30&&rms<-5, 'rms '+rms.toFixed(1)+' dBFS');
  must('1  no bar falls silent', perBar.every(x=>x>-45), 'quietest bar '+Math.min(...perBar).toFixed(1)+' dBFS');
  must('1  and the render reported no errors', !r.errors.length, r.errors.length?r.errors[0]:'');
  const bass=laneDb(r,'lane:bass',bars), chd=laneDb(r,'lane:chd',bars);
  must('2  the bass is heard', bass>rms-24, 'bass lane '+bass.toFixed(1)+' dBFS, the mix '+rms.toFixed(1));
  must('2  ... and the keys', chd>rms-24, 'chord lane '+chd.toFixed(1)+' dBFS');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
