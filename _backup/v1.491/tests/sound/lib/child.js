/* ONE RENDER JOB, IN ITS OWN PROCESS (v1.455), for tests/sound/lib/render.js. A render evaluates the whole app on the
   Web Audio emulator and the emulator's bookkeeping is process-wide, so every job gets a process of its own.
   usage: node tests/sound/lib/child.js <job.json> <out-prefix>
   job: {kind:'song'|'chord'|'levels'|'wow'|'spin'|'voices'|'horizon', ...the options of tools/lib/song.js, chord.js,
        levels.js, wow.js, spin.js, voices.js or horizon.js}
   writes <out-prefix>.json (everything but the audio) and, for a song, <out-prefix>.f32 (left then right) and one
   <out-prefix>.<n>.f32 per raw node, in the order of job.rawnode. */
const fs=require('fs'), path=require('path');
const job=JSON.parse(fs.readFileSync(process.argv[2],'utf8')), OUT=process.argv[3];
const TOOLS=path.join(__dirname,'..','..','..','tools','lib');
/* a render whose promise never settles leaves Node with nothing to do, and Node exits 0: say so, and fail */
let wrote=false;
process.on('beforeExit',()=>{ if(!wrote){ process.stderr.write('render child: the render never finished -- it waited on something that never came\n'); process.exit(2); } });
(async()=>{
  if(job.kind==='chord'){
    const rows=await require(path.join(TOOLS,'chord.js')).chordLab(job);
    fs.writeFileSync(OUT+'.json',JSON.stringify({rows}));
  } else if(job.kind==='wow'){
    const rows=await require(path.join(TOOLS,'wow.js')).wowLab(job);   // a tone through a deck's tape stage (v1.470)
    fs.writeFileSync(OUT+'.json',JSON.stringify({rows}));
  } else if(job.kind==='spin'){
    const r=await require(path.join(TOOLS,'spin.js')).spinLab(job);   // a tone through a rewind or a slam's spin-down (v1.471)
    fs.writeFileSync(OUT+'.json',JSON.stringify(r));
  } else if(job.kind==='horizon'){
    const r=await require(path.join(TOOLS,'horizon.js')).horizonLab(job);   // a sound through a deck's far field (v1.477)
    fs.writeFileSync(OUT+'.json',JSON.stringify(r));
  } else if(job.kind==='voices'){
    const r=await require(path.join(TOOLS,'voices.js')).voiceLab(job);   // single voices at their edges (v1.471)
    fs.writeFileSync(OUT+'.json',JSON.stringify(r));
  } else if(job.kind==='instruments'){
    const r=await require(path.join(TOOLS,'instruments.js')).instrumentLab(job);   // single instruments where the review found them wrong (v1.490)
    fs.writeFileSync(OUT+'.json',JSON.stringify(r));
  } else if(job.kind==='levels'){
    const r=await require(path.join(TOOLS,'levels.js')).levelLab(job);
    fs.writeFileSync(OUT+'.json',JSON.stringify(r));
  } else {
    const r=await require(path.join(TOOLS,'song.js')).renderSong(job);
    const n=r.left.length, f=new Float32Array(2*n); f.set(r.left,0); f.set(r.right,n);
    fs.writeFileSync(OUT+'.f32',Buffer.from(f.buffer));
    (job.rawnode||[]).forEach((k,i)=>{ const b=r.raw[k]; if(b) fs.writeFileSync(OUT+'.'+i+'.f32',Buffer.from(b.buffer)); });
    fs.writeFileSync(OUT+'.json',JSON.stringify({track:r.track,metrics:r.metrics,stats:r.stats,warnings:r.warnings,errors:(r.errors||[]).map(e=>String(e&&e.message||e)),seconds:r.seconds,n,diag:r.diag,caught:r.caught}));
  }
  wrote=true; process.exit(0);
})().catch(e=>{ process.stderr.write('render child FAILED: '+(e&&e.stack||e)+'\n'); process.exit(1); });
