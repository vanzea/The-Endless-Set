const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.454, LISTENED TO -- the organ's tone move pulls drawbars instead of pushing the drive.
   One chord of a classic 888000000 organ with third-harmonic percussion (tools/lib/chord.js), played at rest, under a
   closing move (x0.5) and under the strongest opening move the planner writes (x2.03):
   - the move brightens: the chord's spectral centroid rises by at least 15% at x2.03, and falls at x0.5;
   - it does not add grit: the tube drive's products stay 16 dB under the chord at every setting, and the move costs
     no more than 3 dB of that (v1.453 pushed the drive's curve 1.3 -> 2.1 at x2: its products went from 20 dB
     under the chord to 14 -- grit, not brightness). */
const P=(l,v)=>console.log('  '+String(l).padEnd(54)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
(async()=>{
  const {rows}=await render({kind:'chord',spec:{seed:7,style:'deep minimal',camelot:8,bpm:124,energy:4},engine:'organ',
    extra:{draw:[8,8,8,0,0,0,0,0,0],perc:3},tones:[.5,1,2.03],vels:[.7]});
  const at=t=>rows.find(r=>Math.abs(r.tone-t)<1e-9), lo=at(.5), mid=at(1), hi=at(2.03);
  console.log('an 888000000 organ with percussion, v .7: x0.5, at rest, x2.03');
  rows.forEach(r=>P('  x'+r.tone.toFixed(2), 'centroid '+Math.round(r.centroid)+' Hz, the drive at '+(r.distortionDb!=null?r.distortionDb.toFixed(1)+' dB':'nothing')+' re the chord'));
  must('the opening move brightens it', hi.centroid>=mid.centroid*1.15, '+'+Math.round(100*(hi.centroid/mid.centroid-1))+'%');
  must('the closing move darkens it', lo.centroid<mid.centroid, Math.round(100*(lo.centroid/mid.centroid-1))+'%');
  must('the drive stays 16 dB under the chord', rows.every(r=>r.distortionDb!=null&&r.distortionDb<=-16), rows.map(r=>r.distortionDb.toFixed(1)).join(', ')+' dB');
  must('and the move adds no more than 3 dB of grit', hi.distortionDb-mid.distortionDb<=3, '+'+(hi.distortionDb-mid.distortionDb).toFixed(1)+' dB (v1.453: +6)');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
