const {render,laneDb,barDiff,range,RECORDS}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.453, LISTENED TO -- "this song also distorts" (seed 1876013465, deep minimal, rhodes stabs).
   The fault was the rhodes bark: fed the raw sum of the chord and keyed on the brightness, so peak II's x2.03 tone
   move made 53 of the record's stabs bark, and from bar 101 its products sat 16 dB under the WHOLE MIX.
   1. The record, at the top of that move (bars 104-111), rendered as is and with the chord engine's waveshapers made
      linear: the difference between the two is the chord engine's distortion, heard against the mix. It must stay
      30 dB under it in every bar -- and the stabs must be playing there, or the check proves nothing.
   2. The bark's own law, one chord at a time (tools/lib/chord.js): a soft stab never barks however bright a tone
      move makes it, a hard one does, and a barking chord is a bark -- its products 25 dB under it -- and as loud as
      the same chord unbarked. */
const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
(async()=>{
  const job={code:RECORDS.rhodes1876,start:104,bars:8};
  const [a,b,lab]=await Promise.all([render(job),render(Object.assign({linear:['playChord']},job)),
    render({kind:'chord',code:RECORDS.rhodes1876,tones:[1,2.03],vels:[.53,1]})]);
  console.log('the record, bars 104-111 (peak II, the x2.03 tone move at its height)');
  const bars=range(0,8), chd=laneDb(a,'lane:chd',bars), out=laneDb(a,'OUT',bars);
  must('the stabs are playing', chd>-50, 'the chord lane at '+chd.toFixed(1)+' dBFS, the mix at '+out.toFixed(1));
  const d=barDiff(a,b,a.track.bpm).slice(0,8), worst=Math.max(...d);
  must('the chord engine distortion stays 30 dB under the mix', worst<=-30, 'worst bar '+(Number.isFinite(worst)?worst.toFixed(1)+' dB':'none at all: no stab barks')+' (v1.452: -16)');
  console.log('');
  console.log('one chord, the bark itself');
  const row=(t,v)=>lab.rows.find(r=>Math.abs(r.tone-t)<1e-9&&Math.abs(r.v-v)<1e-9);
  const soft=row(2.03,.53), hard=row(1,1), hardBright=row(2.03,1), softRest=row(1,.53);
  must('a soft stab never barks, even under the x2.03 move', soft.shapers===0&&softRest.shapers===0, 'v .53: '+softRest.shapers+' and '+soft.shapers+' waveshapers');
  must('but it does get brighter', soft.centroid>softRest.centroid*1.08, 'centroid '+Math.round(softRest.centroid)+' -> '+Math.round(soft.centroid)+' Hz');
  must('a hard hit barks', hard.shapers===1&&hardBright.shapers===1);
  must('a bark, not a fuzz: its products 25 dB under the chord', hard.distortionDb<=-25&&hardBright.distortionDb<=-25, hard.distortionDb.toFixed(1)+' dB, and '+hardBright.distortionDb.toFixed(1)+' under the move (v1.452: -9)');
  must('as loud as the same chord unbarked', Math.abs(hard.rmsDb-hard.linRmsDb)<1&&Math.abs(hardBright.rmsDb-hardBright.linRmsDb)<1, (hard.rmsDb-hard.linRmsDb).toFixed(1)+' dB');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
