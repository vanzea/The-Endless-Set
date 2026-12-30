const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
const {integrated}=require('../../tools/lib/loudness.js');
/* v1.490 -- THE 303'S FILTER IS A DIODE LADDER, HEARD (review-v1.488.md, S6). The acid voice ran through two cascaded
   biquads, which cannot thin the bass as the resonance rises or sing on their own at its top; it now runs through a
   zero-delay-feedback diode ladder in an AudioWorklet, which the Web Audio emulator runs from the page's own source
   (tools/wa2.js). Every comparison is against the same build with ACID_FILTER.ladder off -- wave 1's 303, to the bit --
   so it holds however the rest of the mix moves:
     1  THROUGH THE ENGINE'S OWN VOICE (tools/lib/voices.js, acidLadder): one C2 note, its cutoff held at 600 Hz, at
        Q 6, 12, 18, 24 and 30 dB. As the Q rises the body under the cutoff (its first three harmonics) thins -- with the
        switch off it holds -- and the peak grows over it; at Q 30 the ladder sings on its own (energy between the note's
        harmonics as strong as on them) where the biquads do not, and not at Q 12; the hollow colour too; and with the
        switch off the voice is the one a context with no AudioWorklet plays, to the sample.
     2  ON THE LEVEL PLAN (tools/lib/levels.js): the 303 and its hollow colour, over the plan's records, within 0.3 dB
        of where they sit with the switch off.
     3  ON A RECORD: acid 31337001 (fixes-v1.489-ab), the last eight bars of its first peak, where the ACID RIDE reaches
        its top: the ladder is what plays (built and run by the emulator), the render is clean (no error, nothing
        swallowed, every sample finite), and its loudness within 1 LU of the biquads'.
   Fails on wave 1: there is no ladder. */
const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const f1=x=>(x>=0?'+':'')+x.toFixed(1);
const CODE='TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6MzEzMzcwMDEsInN0eWxlIjoiYWNpZCIsImNhbWVsb3QiOjUsImJwbSI6MTMwLCJlbmVyZ3kiOjd9LCJvcHRpb25zIjp7fSwicm9vbSI6eyJicmVhayI6InBlbmRpbmciLCJzcGVlY2giOiJwZW5kaW5nIiwidm94IjoicGVuZGluZyIsInNwb2tlbiI6InBlbmRpbmcifX0sInNvdXJjZXMiOnt9LCJjb3JwdXMiOiI3OGpzIn0=';
const OFF="if(typeof ACID_FILTER!=='undefined') ACID_FILTER.ladder=false;";
const COUNT="(function(){ const D=globalThis.__DIAG={built:0}; const L=[]; Object.defineProperty(D,'processed',{enumerable:true,get(){ return L.reduce((a,w)=>a+w.nproc,0); }}); EMU.onWorklet=(w,n)=>{ if(n==='endless-acid-ladder-1490'){ D.built++; L.push(w); } }; })();";
(async()=>{
  /* one render at a time: the machine is shared */
  const V=(await render({kind:'voices',only:['acidLadder']})).acidLadder;
  const lvOn=await render({kind:'levels',records:6000,lanes:['bass'],voices:['303','303 bp'],perVariant:80});
  const lvOff=await render({kind:'levels',records:6000,lanes:['bass'],voices:['303','303 bp'],perVariant:80,prelude:OFF});
  const on=await render({code:CODE,start:40,bars:8,prelude:COUNT}), off=await render({code:CODE,start:40,bars:8,prelude:OFF+COUNT});

  console.log('1  through the engine’s own voice: a C2 note, its cutoff at 600 Hz');
  const at=(rows,q)=>rows.find(r=>r.q===q);
  for(const [k,rows] of [['ladder',V.ladder],['switch off',V.off],['hollow',V.hollow],['hollow, off',V.offHollow]])
    P('   '+k.padEnd(12)+'Q '+rows.map(r=>r.q).join('/'), 'body '+rows.map(r=>f1(r.bodyDb)).join(' ')+'   peak '+rows.map(r=>f1(r.peakDb)).join(' ')+'   between '+rows.map(r=>f1(r.offDb)).join(' '));
  const L6=at(V.ladder,6), L12=at(V.ladder,12), L24=at(V.ladder,24), L30=at(V.ladder,30), O24=at(V.off,24), O30=at(V.off,30), H12=at(V.hollow,12), H30=at(V.hollow,30);
  const thin=V.ladder.filter(r=>r.q<=24).every((r,i,a)=>!i||r.bodyDb<=a[i-1].bodyDb+.05);
  must('1  as the Q rises the body thins (with the switch off it holds)', thin&&L24.bodyDb<=-2&&Math.abs(O24.bodyDb)<=.5, 'Q 6 to 24: '+f1(L24.bodyDb)+' dB (switch off: '+f1(O24.bodyDb)+')');
  must('1  and the peak grows over it', (L24.peakDb-L24.bodyDb)-(L6.peakDb-L6.bodyDb)>=8, f1((L24.peakDb-L24.bodyDb)-(L6.peakDb-L6.bodyDb))+' dB, Q 6 to 24');
  must('1  at Q 30 it sings on its own, where the biquads do not', L30.offDb>=-6&&O30.offDb<=-10, 'between the harmonics '+f1(L30.offDb)+' dB against on them (switch off: '+f1(O30.offDb)+')');
  must('1  ... and not at Q 12', L12.offDb<=-15&&H12.offDb<=-15, f1(L12.offDb)+' dB, the hollow colour '+f1(H12.offDb)+' (the window’s own leakage)');
  must('1  the hollow colour sings at the top too', H30.offDb>=-6, f1(H30.offDb)+' dB at Q 30 (switch off: '+f1(at(V.offHollow,30).offDb)+')');
  must('1  the switch off is the fallback, to the sample', V.same===true, V.same===null?'no switch in this build':(V.same?'ACID_FILTER.ladder off = a context with no AudioWorklet':'they differ'));

  console.log('');
  console.log('2  on the level plan (momentary loudness max, LK, before the fader)');
  const row=(r,v)=>(r.rows||[]).find(x=>x.lane==='bass'&&x.voice===v);
  for(const v of ['303','303 bp']){ const a=row(lvOn,v), b=row(lvOff,v);
    must('2  the '+v+' sits where the switch off puts it', !!(a&&b)&&Math.abs(a.lk-b.lk)<=.3, a&&b?f1(a.lk)+' LK against '+f1(b.lk)+' ('+f1(a.lk-b.lk)+' dB; '+a.samples+' records, '+a.lkMin.toFixed(1)+' to '+a.lkMax.toFixed(1)+')':'not measured'); }

  console.log('');
  console.log('3  acid 31337001, bars 40-48: the ride’s top');
  const n0=Math.floor(.1*44100), Lon=integrated(on.left.subarray(n0),on.right.subarray(n0),44100), Loff=integrated(off.left.subarray(n0),off.right.subarray(n0),44100);
  must('3  the ladder is what plays', !!(on.diag&&on.diag.built>=1&&on.diag.processed>=4000&&off.diag&&off.diag.built===0), on.diag?on.diag.built+' ladder(s), '+on.diag.processed+' blocks run (switch off: '+(off.diag?off.diag.built:'?')+')':'none');
  const sw=Object.keys((on.caught&&on.caught.swallowed)||{});
  must('3  clean: no error, nothing swallowed, every sample finite', on.errors.length===0&&sw.length===0&&on.metrics.nonfinite===0, on.errors.length+' error(s), '+(sw.join('; ')||'nothing swallowed')+', '+on.metrics.nonfinite+' non-finite; peak '+on.metrics.peak.toFixed(3));
  must('3  and as loud as the biquads, within 1 LU', Math.abs(Lon-Loff)<=1, Lon.toFixed(2)+' LUFS against '+Loff.toFixed(2)+' ('+f1(Lon-Loff)+': the top of the ride sings)');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
