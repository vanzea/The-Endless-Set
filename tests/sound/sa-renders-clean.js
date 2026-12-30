const {render,laneDb,range,RECORDS,db}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.455 -- THE OUTPUT IS AUDIO: finite, under full scale, never silent where the music plays, and alike from one
   render to the next. Three records, eight bars of each where it is at its fullest, rendered by the engine's own
   offline path without the sample library; and the first of them twice, because a render that cannot reproduce
   itself cannot be measured. Since v1.496 each also asks nothing of the browser that Chrome refuses: the emulator
   refuses it as Chrome does, and counts it (tools/wa2.js). */
const P=(l,v)=>console.log('  '+String(l).padEnd(56)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const JOBS=[
  {name:'deep minimal, rhodes (seed 1876013465), its peak', job:{code:RECORDS.rhodes1876,start:56,bars:8}},
  {name:'tech house at energy 7, its peak', job:{spec:{seed:20261007,style:'tech house',camelot:5,bpm:126,energy:7},peak:true,bars:8}},
  {name:'drum & bass at energy 6, its peak', job:{spec:{seed:4242,style:'drum & bass',camelot:9,bpm:172,energy:6},peak:true,bars:8}}];
(async()=>{
  /* a commission's peak is found by rendering one bar of it first: the track it composes says where its sections are */
  for(const J of JOBS) if(J.job.peak){ const r0=await render(Object.assign({},J.job,{bars:1,start:0}));
    let acc=0; for(const [n,b] of r0.track.sections){ if(n.indexOf('peak')===0){ J.job.start=acc+2; break; } acc+=b; } delete J.job.peak; }
  const rs=await Promise.all(JOBS.map(J=>render(J.job)).concat([render(JOBS[0].job)]));
  JOBS.forEach((J,k)=>{ const r=rs[k];
    console.log(J.name+'  ('+r.track.style+', '+r.track.bpm+' BPM, bars '+r.track.start+'-'+(r.track.start+r.track.stretch-1)+', rendered in '+r.seconds.toFixed(0)+' s)');
    let nan=0, pk=0; for(const ch of [r.left,r.right]) for(let i=0;i<ch.length;i++){ const x=ch[i]; if(!Number.isFinite(x)) nan++; else if(Math.abs(x)>pk) pk=Math.abs(x); }
    const bars=range(0,r.track.stretch), perBar=bars.map(b=>laneDb(r,'OUT',[b])), rms=laneDb(r,'OUT',bars);
    must('every sample is a number', nan===0, nan+' that are not');
    must('under full scale', pk<1, 'peak '+db(pk).toFixed(1)+' dBFS');
    must('at a level a record plays at', rms>-30&&rms<-5, 'rms '+rms.toFixed(1)+' dBFS');
    must('no bar falls silent', perBar.every(x=>x>-45), 'quietest bar '+Math.min(...perBar).toFixed(1)+' dBFS');
    must('and the render reported no errors', !r.errors.length, r.errors.length?r.errors[0]:'');
    const u9=Object.entries((r.caught&&r.caught.swallowed)||{}).map(([k,v])=>k+' x'+v.n+' ('+v.msg+')');
    must('nor caught an unexpected failure (v1.459: the RENDER mode, held like the others)', u9.length===0, u9.join('; '));
    const rf=r.refused;   /* v1.496: the emulator refuses what Chrome refuses (tools/wa2.js), and counts it */
    must('and asked nothing of the browser that Chrome refuses', !!rf&&rf.n===0, rf?(rf.n?rf.n+': '+Object.keys(rf.seen).slice(0,2).join('; ').slice(0,120):'0 refused'):'no report (v1.495: the emulator took everything)');
    console.log(''); });
  const a=rs[0], b=rs[JOBS.length]; let same=a.left.length===b.left.length;
  for(let i=0;same&&i<a.left.length;i++) if(a.left[i]!==b.left[i]||a.right[i]!==b.right[i]) same=false;
  must('the same stretch rendered twice is the same audio', same, same?'sample for sample':'it differs');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
