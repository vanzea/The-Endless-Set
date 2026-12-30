const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.489 -- THE BASS'S LOW END HOLDS, NOTE BY NOTE (review-v1.488.md, H11; the sixth of its ten).
   The 303 ran two saws 7 cents apart for the whole record, free, and their beat cancelled the fundamental every 2.7-4.5
   s: on a real acid techno patch the level under 120 Hz went up and down 18 dB from note to note. It is one oscillator
   now, as the TB-303 has. The moog's three saws start in phase on every note, so its short notes were never the
   problem, but a held low note at the widest drawn detune lost its fundamental within a second; the pair's detune is
   now capped by the note's length (tools/lib/voices.js renders both, on the Web Audio emulator):
     1  the 303 of an acid techno record, sixteenths on its root for 16 s: the low band holds within 6 dB note to note;
     2  a moog held 1.2 s on A1 at 8.9 cents: its fundamental falls no more than 2.5 dB further than the plain note's.
   Both fail on v1.488 (ENDLESS_HTML=_backup/v1.488/index.html node tests/sound/sm-bass-low-end-holds.js). */
const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const f1=x=>Number.isFinite(x)?x.toFixed(1):String(x);
(async()=>{
  const r=await render({kind:'voices',only:['acid','moogHeld']});
  console.log('1  the 303, every other sixteenth over 16 s ('+r.acid.notes+' notes at '+f1(r.acid.hz)+' Hz)');
  must('1  the level under 120 Hz holds note to note', r.acid.lowSpreadDb<6, f1(r.acid.lowSpreadDb)+' dB from the quietest to the loudest (v1.488: 18)');
  must('1  ... and so does the whole note', r.acid.fullSpreadDb<3, f1(r.acid.fullSpreadDb)+' dB (v1.488: 15)');
  console.log('');
  console.log('2  a moog held 1.2 s on A1');
  must('2  the widest detune keeps the fundamental', r.moogHeld.fallDb<2.5, f1(r.moogHeld.fallDb)+' dB further than the plain note falls (v1.488: 4.3)');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
