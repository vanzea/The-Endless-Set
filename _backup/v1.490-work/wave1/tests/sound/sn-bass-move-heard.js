const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.489 -- THE BASS FILTER MOVE IS HEARD ON EVERY BASS MODEL (review-v1.488.md, H1; the first of its ten). The lane
   handed each model one cutoff with the moves already in it; five models never read it (wub, latex, guitar, glide, m1),
   psy's filter was fixed, and moog, reese, motif and the 303 capped their filter centre where the resting cutoff already
   sat -- so on 58% of records the commonest motion kind did nothing, and the theme's filter develop, the filter
   performance and the consequential edit went the same dead way. The moves now ride after each model's ceiling
   (bassMove). Rendered on the Web Audio emulator (tools/lib/voices.js), a bar of eighths on each model's record root,
   the move held at 1, x2 and x0.45, the level above 300 Hz, 800 Hz and 2 kHz against the whole note's (the band where
   the model's filter sits moves most, and that is the one read):
     1  every model brightens with the move up, by at least 3 dB;
     2  and darkens with it down, by at least 3 dB.
   (The log drum is a drum: the planner draws no bass filter move for it.) v1.488 carried the move inside the cutoff,
   which those ceilings held and five models never read, so the move handed as v1.489 hands it moves nothing there
   (ENDLESS_HTML=_backup/v1.488/index.html node tests/sound/sn-bass-move-heard.js). */
const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const f1=x=>Number.isFinite(x)?(x>0?'+':'')+x.toFixed(1):String(x);
(async()=>{
  const r=await render({kind:'voices',only:['bassMove']}), B=r.bassMove, M=Object.keys(B);
  console.log('the move against rest, in the band that moves most (dB): up x2 / down x0.45');
  for(const m of M) P('   '+m+(B[m].style?' ('+B[m].style+')':''), B[m].missing?'no record found':f1(B[m].upDb)+' / '+f1(B[m].dnDb));
  console.log('');
  const miss=M.filter(m=>B[m].missing), up=M.filter(m=>!B[m].missing&&!(B[m].upDb>=3)), dn=M.filter(m=>!B[m].missing&&!(B[m].dnDb<=-3));
  must('0  a record for every model', miss.length===0, miss.length?'none for '+miss.join(', '):M.length+' models');
  must('1  every model brightens with the move up', up.length===0, up.length?'not: '+up.join(', '):'the least '+f1(Math.min(...M.filter(m=>!B[m].missing).map(m=>B[m].upDb)))+' dB');
  must('2  and darkens with it down', dn.length===0, dn.length?'not: '+dn.join(', '):'the least '+f1(Math.max(...M.filter(m=>!B[m].missing).map(m=>B[m].dnDb)))+' dB');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
