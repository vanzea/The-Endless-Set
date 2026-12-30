const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.490 -- THE SMALLER VOICE UPGRADES, HEARD (review-v1.488.md, S7; the graph is tests/ej-voice-upgrades.js).
   Rendered on the emulator (tools/lib/voices.js), each with its VOICE_UPGRADES switch on and off (wave 1's voice):
     1  the clap: four hands where there were three, a room that rings past the last of them (to -30 dB at least 120 ms;
        wave 1's mono tail 99), and wide: its left and right under .3 correlated (wave 1: 1, mono);
     2  perc 1, a struck bar: on a long hit after its knock, the energy around 2.76 times its fundamental (a free bar's
        second mode) at least 10 dB over the energy around 3 times (a square's third harmonic; wave 1: 23 dB under);
     3  the piano: a hard low chord (C2 G2 C3 E3, v 1) at least 3 dB brighter above 2 kHz with its 60 partials than
        with 16; the soundboard under a high note (C6, whose partials all lie over 1 kHz): the board's 205 Hz mode at
        least 6 dB over the note without it; and the level plan's chord at v .7 and v 1 within 0.5 dB of wave 1's;
     4  the ladder basses' drive: over the first eight records of each style that draw the model with a drive, the
        moog's worst products at least 11 dB under the note on tech house, uplifting trance and EBM (wave 1: 7.6, 9.4,
        11.0), psy's at least 9.5 on psytrance (8.5).
   Fails on wave 1 (ENDLESS_HTML=<base2>/index.html node tests/sound/sw-voice-upgrades.js). */
const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const dB=x=>(x>=0?'+':'')+x.toFixed(1)+' dB';
(async()=>{
  const r=await render({kind:'voices',only:['clap','perc1','piano','drive'],driveRecords:8});
  console.log('1  the clap');
  const C=r.clap.on, Co=r.clap.off;
  must('1  four hands', C.bursts===4, C.bursts+' (off: '+Co.bursts+')');
  must('1  a room past the last of them', C.tail>=.12&&C.tail>Co.tail, (C.tail*1000).toFixed(0)+' ms to -30 dB (off: '+(Co.tail*1000).toFixed(0)+')');
  must('1  ... wide', C.corr<.3, 'left against right '+C.corr.toFixed(2)+' (off: '+Co.corr.toFixed(2)+')');
  console.log('');
  console.log('2  perc 1');
  must('2  a free bar’s second mode, not a square’s third harmonic', r.perc1.on.modeDb>=10, dB(r.perc1.on.modeDb)+' (off: '+dB(r.perc1.off.modeDb)+')');
  console.log('');
  console.log('3  the piano');
  const Pn=r.piano.on, Po=r.piano.off;
  must('3  a hard low chord brightens', Pn.top2k-Po.top2k>=3, dB(Pn.top2k)+' above 2 kHz against '+dB(Po.top2k)+' with 16 partials');
  must('3  the board answers the hammer', Pn.bodyDb-Po.bodyDb>=6, 'its 205 Hz mode '+dB(Pn.bodyDb)+' against the note, '+dB(Po.bodyDb)+' without it');
  must('3  at the level plan’s level', Math.abs(Pn.lab7Db-Po.lab7Db)<=.5&&Math.abs(Pn.lab1Db-Po.lab1Db)<=.5, 'the plan’s chord '+dB(Pn.lab7Db-Po.lab7Db)+' at v .7, '+dB(Pn.lab1Db-Po.lab1Db)+' at v 1');
  console.log('');
  console.log('4  the ladder basses’ drive (worst of the first eight records, products against the note)');
  for(const [st,lim] of [['tech house',-11],['uplifting trance',-11],['EBM',-11],['psytrance',-9.5]]){ const D=r.drive[st];
    must('4  '+st+' ('+D.model+')', D.n>=4&&D.worst<=lim, dB(D.worst)+' at worst, '+dB(D.median)+' median, '+D.n+' records'); }
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
