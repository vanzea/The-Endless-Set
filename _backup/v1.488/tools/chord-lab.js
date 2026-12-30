/* ONE CHORD, MEASURED (v1.453; a command line over tools/lib/chord.js since v1.455). Renders a chord through the
   real playChord on tools/wa2.js, once as is and once with its waveshapers made linear, and prints the level and the
   distortion (products against the chord, after matching level) -- the lab the rhodes bark was calibrated in.
   usage:  node tools/chord-lab.js index.html <TC8 code>      (the record supplies the chord voice)
   env:    TONES=1,2.03  VELS=.53,.7,1  NOTES=[57,60,64,67]  ENGINE=organ  EXTRA={"leslie":"slow"}  ROOT=dir */
const {chordLab}=require('./lib/chord.js');
const E=process.env, nums=s=>s.split(',').map(Number);
chordLab({html:process.argv[2],root:E.ROOT,code:process.argv[3],tones:nums(E.TONES||'1,1.5,2.03'),vels:nums(E.VELS||'.53,.7,.9,1'),
  notes:JSON.parse(E.NOTES||'[57,60,64,67]'),engine:E.ENGINE||null,extra:JSON.parse(E.EXTRA||'{}')}).then(rows=>{
  const f=x=>x.toFixed(1);
  for(const r of rows) console.log('centroid '+String(Math.round(r.centroid)).padStart(5)+' Hz  tone x'+r.tone.toFixed(2)+'  v '+r.v.toFixed(2)+'  shapers '+r.shapers
    +'  peak '+f(r.peakDb)+' dBFS  rms '+f(r.rmsDb)+'  vs linear rms '+f(r.linRmsDb)+'  distortion '+(r.distortionDb!=null?f(r.distortionDb):'  none')+' dB');
  process.exit(0);
}).catch(e=>{ console.error('FAILED',e&&e.stack||e); process.exit(1); });
