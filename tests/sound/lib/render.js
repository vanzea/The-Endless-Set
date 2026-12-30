/* THE SOUND TIER'S SHARED SETUP (v1.455). The suites in tests/sound/ listen to what the engine actually produces:
   they render stretches of real records through the app's own offline path on the Web Audio emulator (tools/wa2.js,
   driven by tools/lib/song.js and tools/lib/chord.js) and measure the audio. They are slow next to the rest, so they
   run only when asked:  node tests/run-all.js --sound   (or  node tests/sound/<name>.js).
   - Every render runs in a process of its own (the emulator's bookkeeping is process-wide), writes its result to a
     temporary file of its own (a name no other render can have), and the file is deleted as soon as it is read.
   - ENDLESS_HTML=<path> renders another build instead of index.html -- an old version, or a deliberately broken
     copy, to see a suite fail where it should.
   - Renders are made WITHOUT the sample library unless a suite asks for it: "no samples means the layer is silent",
     so what is measured is the engine, and a suite gives the same answer on a machine with no samples/ folder.
     render(job)  job: {kind:'song', code|spec, bars, start, linear, nomotion, probe, rawnode, mute, bypassGuard,
                        samples} or {kind:'chord', code|spec, tones, vels, notes, engine|engines, extra, seed}
                  or {kind:'levels', records, vRef} (tools/lib/levels.js: every voice against the level plan)
                  or {kind:'wow', code|spec, decks, legacyRates, vinylNight, seconds} (tools/lib/wow.js: a tone
                  through a deck's tape stage, its pitch in cents, v1.470)
                  or {kind:'spin', move:'rewind'|'slam', bpm, seconds, at, win} (tools/lib/spin.js: a
                  tone through a rewind or a slam's spin-down, its pitch and level, v1.471)
                  or {kind:'horizon', style, seed, bpm, source, shim, swell, seconds, eco} (tools/lib/horizon.js: a
                  sound through a deck's far field, its return alone -- tail, width, low end, shimmer, swell, v1.477;
                  v1.478 the swell for the freeze)
                  or {kind:'modular', perStyle, bars, prelude} (tools/lib/modular.js: the modular lane of records of
                  the styles that grow one, as it plays, and one strike of it alone -- v1.492)
                  or {kind:'voices'} (tools/lib/voices.js: single voices at their edges -- the choke without a hold,
                  the strings' release, the pad's sub-octave, a chop's end -- v1.471)
                  resolves the result: for a song {track, metrics, stats, left, right, raw, warnings, errors, seconds};
                  for a chord {rows}; for levels {rows, plan}; for voices {choke, strings, padSub, voxChop}
     laneDb(r, label, bars)  the rms level (dBFS) of a probe or lane meter ('lane:chd', 'node:cwet', 'OUT') over
                             the given bars of the stretch (numbered from its start)
     barDiff(a, b, bpm)      per bar, how much of render a is not in render b after matching level (dB re a)
     RECORDS                 the records the suites listen to, by name */
const {execFile}=require('child_process'), fs=require('fs'), os=require('os'), path=require('path');
const {barDiff}=require('../../../tools/lib/song.js');
const CHILD=path.join(__dirname,'child.js');
let N=0;
function render(job){
  job=Object.assign({kind:'song',samples:false},job||{});
  if(!job.html&&process.env.ENDLESS_HTML) job.html=process.env.ENDLESS_HTML;   // listen to another build: ENDLESS_HTML=old.html node tests/sound/<name>.js
  if(job.html&&!job.root) job.root=path.join(__dirname,'..','..','..');
  return new Promise((resolve,reject)=>{
    const base=path.join(os.tmpdir(),'endless-sound-'+process.pid+'-'+(++N)+'-'+Math.random().toString(36).slice(2,10));
    const files=[base+'.job.json',base+'.json',base+'.f32'].concat((job.rawnode||[]).map((k,i)=>base+'.'+i+'.f32'));
    const clean=()=>files.forEach(f=>{ try{ fs.unlinkSync(f); }catch(e){} });
    fs.writeFileSync(base+'.job.json',JSON.stringify(job));
    execFile(process.execPath,[CHILD,base+'.job.json',base],{maxBuffer:64<<20,timeout:job.timeout||900000},(err,stdout,stderr)=>{
      try{
        if(err) throw new Error('the render failed: '+String(stderr||err.message).split('\n').filter(l=>!/^\s*block /.test(l)).slice(-12).join('\n'));
        const r=JSON.parse(fs.readFileSync(base+'.json','utf8'));
        if(job.kind==='song'){
          const f32=p=>{ const b=fs.readFileSync(p); return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)); };
          const f=f32(base+'.f32'); r.left=f.subarray(0,r.n); r.right=f.subarray(r.n);
          r.raw={}; (job.rawnode||[]).forEach((k,i)=>{ if(fs.existsSync(base+'.'+i+'.f32')) r.raw[k]=f32(base+'.'+i+'.f32'); });
        }
        resolve(r);
      }catch(e){ reject(e); }
      finally{ clean(); }
    });
  });
}
const db=x=>x>0?20*Math.log10(x):-Infinity;
function laneDb(r,label,bars){ const L=r.stats[label]||{}; let ss=0,n=0; for(const b of bars){ const s=L[b]; if(s){ ss+=s.ss; n+=s.n; } } return n?10*Math.log10(Math.max(1e-30,ss/n)):-Infinity; }
function range(a,b){ const o=[]; for(let i=a;i<b;i++) o.push(i); return o; }
/* the record of v1.452-v1.454: seed 1876013465, deep minimal, rhodes stabs two a bar ("this song distorts", "the
   chord space cannot be heard") */
const RECORDS={
  /* the record of v1.480: seed 296443335, deep minimal, a rhodes stab over a pad ("the string pad" in its intro) */
  pad2964:'eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoyOTY0NDMzMzUsInN0eWxlIjoiZGVlcCBtaW5pbWFsIiwiYnBtIjoxMjQsImNhbWVsb3QiOjgsImVuZXJneSI6NCwicHJvZHVjZXJJZHgiOjAsInBlcnNvbmFJZHgiOjAsInNwZWVjaEJvb3N0Ijp0cnVlfSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7ImJyZWFrIjpudWxsLCJraXQiOnsibmFtZSI6IkFuYWxvZyBQZXJjdXNzaW9uIiwicGlja3MiOnsiY2xhcCI6IkFuYWxvZyBQZXJjdXNzaW9uL0NsYXBfQW5hbG9nX1RDXzQud2F2IiwiaGF0IjoiQW5hbG9nIFBlcmN1c3Npb24vSGlIYXRfQW5hbG9nX1JXXzUud2F2Iiwia2ljayI6IkFuYWxvZyBQZXJjdXNzaW9uL0tpY2tfU3ViX1JXXzIud2F2IiwicGVyYyI6IkFuYWxvZyBQZXJjdXNzaW9uL05vaXNlX0FuYWxvZ19SV18zLndhdiIsInNuYXJlIjoiQW5hbG9nIFBlcmN1c3Npb24vU25hcmVfQW5hbG9nX1JXXzUud2F2In19LCJzcGVlY2giOm51bGwsInZveCI6eyJuYW1lIjoiQU5fMTI1YnBtX1Nwb2tlbiB3b3JkIDEwIC0gRW0ud2F2Iiwia2luZCI6InNwb2tlbiIsInJhdGUiOjEsIm1hdGNoZWQiOnRydWV9LCJhbWJpZW5jZSI6IjExIENsb3NlIHRvIE5hdHVyZSBNdXNpYyBFbnNlbWJsZSwgUHJvIFNvdW5kIEVmZmVjdHMgTGlicmFyeSAtIExpdHRsZSBJbmhhYml0YW50cyBvZiBGb3Jlc3QgV2V0bGFuZHMud2F2In0sImNvcnB1cyI6Ijc4anMifQ',
  rhodes1876:'eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxODc2MDEzNDY1LCJzdHlsZSI6ImRlZXAgbWluaW1hbCIsImJwbSI6MTI0LCJjYW1lbG90Ijo4LCJlbmVyZ3kiOjQsInByb2R1Y2VySWR4IjowLCJwZXJzb25hSWR4IjowLCJzcGVlY2hCb29zdCI6dHJ1ZX0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fSwic291cmNlcyI6eyJ2b3giOnsibmFtZSI6IkFOXzEyNWJwbV9TcG9rZW4gd29yZCAxMyAtIEMud2F2Iiwia2luZCI6InNwb2tlbiIsInJhdGUiOjEsIm1hdGNoZWQiOnRydWV9LCJicmVhayI6bnVsbCwia2l0Ijp7Im5hbWUiOiJGTEYiLCJwaWNrcyI6eyJraWNrIjoiS2lja3MvRkxGX2tpY2swNC53YXYiLCJoYXQiOiJIYXRzL0ZMRl9oYXRzMDIud2F2IiwiY2xhcCI6IlNuYXJlcy9GTEZfY2xhcDAyLndhdiIsInNuYXJlIjoiU25hcmVzL0ZMRl9zbmFyZTA0LndhdiIsInBlcmMiOiJQZXJjcy9GTEZfcGVyYzAxLndhdiJ9fSwiYW1iaWVuY2UiOiJSZWMgMDEud2F2Iiwic3BlZWNoIjpudWxsfSwiY29ycHVzIjoiNzhqcyJ9'
};
module.exports={render,laneDb,barDiff,db,range,RECORDS};
