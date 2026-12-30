/* WHOLE-SONG OFFLINE RENDER (v1.453; a command line over tools/lib/song.js since v1.455). Plays a track code through
   the REAL engine -- musicRenderJob, the app's own offline path, with its 32-bar cap lifted -- on tools/wa2.js, a Web
   Audio emulator for Node, with probes on every waveshaper, every compressor, the chord and pad guards, every lane
   meter and the output. Built to answer "this song distorts" with a measurement rather than a guess (it found the
   rhodes bark of v1.453). The sound tier of the tests (tests/sound/) renders through the same module.
   usage:  node tools/render-song.js index.html <TC8 code | base64 recipe> [stats.json] [out.wav]
   env:    RAW=out.f32            float stereo output, for tools/diff.js
           LINEAR=label,label     make the waveshapers whose label contains one of these linear (attribution)
           BYPASS_GUARD=1         the chord/pad guards pass everything
           BARS=n START=bar       render a stretch instead of the whole record
           INSPECT=1              print which mastering topology, drive stage and make-ups are open
           NOMOTION=kind,kind     hold these segment-motion kinds at 1 (an A/B of a move)
           PROBE=cwet,cGuard.out  output level of these deck-0 audio nodes (decks[0].audio.<path>)
           RAWNODE=cwet TAG=_x    also write those nodes' output to /tmp/node_<path><TAG>.f32
           MUTE=cMk,cRvOut        silence these deck-0 gains for the whole render (a lane's share of the mix)
           NOSAMPLES=1            answer 404 for everything under samples/: the engine alone
           ROOT=dir               where samples/ lives, if index.html is a copy elsewhere
   then:   node tools/report.js stats.json [filter]   per section: peak (dBFS) of every lane meter and the output; for
           a waveshaper its input peak / its worst bar's distortion (products against the linear part, dB); for a
           compressor or guard its deepest gain reduction. A stage reports only while it is fed: since v1.456 a stage
           nobody hears is unplugged at its input (the four mastering topologies a record does not use, the drive
           stage while parked, the drum parallel compressor when the record has none), so it measures nothing --
           before v1.456 those were measured at their input although their output was multiplied by zero.
           INSPECT says which are open.
           node tools/diff.js a.f32 b.f32 <bpm> "intro:16,groove:20,..."   how much of the mix differs between two
           renders, per section, after matching level bar by bar -- render once as is and once with LINEAR=<stage>,
           and the difference is that stage's distortion measured against the whole mix. */
const fs=require('fs');
const {renderSong}=require('./lib/song.js');
const HTMLF=process.argv[2], CODE=process.argv[3], OUTJ=process.argv[4]||'/tmp/render.json', WAV=process.argv[5]||'';
const list=k=>(process.env[k]||'').split(',').filter(Boolean);
const E=process.env;
let done=false; process.on('beforeExit',()=>{ if(!done){ console.error('FAILED: the render never finished -- it waited on something that never came'); process.exit(2); } });
renderSong({html:HTMLF,root:E.ROOT,samples:!E.NOSAMPLES,code:CODE,bars:E.BARS,start:E.START,linear:list('LINEAR'),bypassGuard:!!E.BYPASS_GUARD,
  nomotion:list('NOMOTION'),probe:list('PROBE'),rawnode:list('RAWNODE'),mute:list('MUTE'),inspect:!!E.INSPECT,verbose:true}).then(r=>{
  const t=r.track;
  console.error('composed: seed '+t.seed+' '+t.style+' '+t.bpm+' bpm, '+t.bars+' bars; sections '+t.sections.map(s=>s[0]+':'+s[1]).join(' '));
  console.error('rendered in '+r.seconds.toFixed(0)+' s; warnings: '+JSON.stringify(r.warnings)+' errors: '+r.errors.length+(r.errors.length?' first: '+JSON.stringify(r.errors[0]):''));
  const rf=r.refused||{n:0,kinds:{}};   // what the emulator refused as Chrome refuses it (v1.496, tools/wa2.js)
  console.error('calls refused as Chrome refuses them: '+rf.n); for(const [k,v] of Object.entries(rf.kinds)) console.error('  '+String(v).padStart(5)+'x  '+k.slice(0,200));
  fs.writeFileSync(OUTJ,JSON.stringify({track:t,metrics:r.metrics,stats:r.stats}));
  for(const [k,buf] of Object.entries(r.raw)) fs.writeFileSync('/tmp/node_'+k.replace(/\W/g,'_')+(E.TAG||'')+'.f32',Buffer.from(buf.buffer));
  if(E.RAW){ const n=r.left.length, f=new Float32Array(2*n); for(let i=0;i<n;i++){ f[2*i]=r.left[i]; f[2*i+1]=r.right[i]; } fs.writeFileSync(E.RAW,Buffer.from(f.buffer)); }
  if(WAV){ const L=r.left,R=r.right,n=L.length,buf=Buffer.alloc(44+n*4); buf.write('RIFF',0); buf.writeUInt32LE(36+n*4,4); buf.write('WAVE',8); buf.write('fmt ',12); buf.writeUInt32LE(16,16); buf.writeUInt16LE(1,20); buf.writeUInt16LE(2,22); buf.writeUInt32LE(44100,24); buf.writeUInt32LE(44100*4,28); buf.writeUInt16LE(4,32); buf.writeUInt16LE(16,34); buf.write('data',36); buf.writeUInt32LE(n*4,40);
    for(let i=0;i<n;i++){ buf.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(L[i]*32767))),44+i*4); buf.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(R[i]*32767))),46+i*4); } fs.writeFileSync(WAV,buf); }
  console.error('peak '+r.metrics.peak.toFixed(3)+'  rms '+(20*Math.log10(r.metrics.rms)).toFixed(1)+' dBFS');
  done=true; process.exit(0);
}).catch(e=>{ console.error('FAILED',e&&e.stack||e); process.exit(1); });
