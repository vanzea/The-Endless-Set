const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.490 -- THE HATS ARE METAL (review-v1.488.md, S5; and H15 where the hats are concerned).
   The hat was white noise through one highpass -- on every record without the sample library and on 58% with it.
   Measured on the emulator, its centroid sat at 13.6-13.8 kHz with 40-42% of its energy above 15 kHz, against 7.3 kHz
   and 0.4% for the 117 hat one-shots of the kit library (medians, measured with the library): air, not metal, and the
   part above 15 kHz is the part Bluetooth and MP3 drop. And a quieter hat rang longer (H15): to -20 dB 25 ms at v .25,
   19 at v 1. Now the TR-808's six squares with a fifth of noise, rendered once and struck through a band at the
   producer's hat frequency and a highpass under it, the touch the hit's own. Rendered (tools/lib/voices.js, 'hats'): the
   closed and the open hat at v .7, means over three producers' frequencies (7, 8.5 and 10.4 kHz):
     1  the closed hat's centroid in 7-10 kHz, where the kit's sit, and under 5% of its energy above 15 kHz;
     2  the open hat the same;
     3  metal, not air: the open hat's 6-12 kHz is lines -- its spectral flatness under .4 (white noise's is about .56);
     4  harder is brighter and longer: struck at v .25, .7 and 1, the centroid climbs by at least 0.8 kHz, and the time to
        -20 dB grows with it;
     5  ECO's cheaper path (the band without the highpass) at the full hat's level, within 0.5 dB;
     6  and with the switch off (VOICE_UPGRADES.metalHats) the hat is wave 1's noise again (its centroid over 12 kHz).
   Fails on wave 1 (ENDLESS_HTML=<base2>/index.html node tests/sound/sv-metal-hats.js). */
const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const k=x=>x.toFixed(1)+' kHz', pc=x=>x.toFixed(1)+'%', ms=x=>(x*1000).toFixed(1)+' ms';
(async()=>{
  const r=await render({kind:'voices',only:['hats']}), H=r.hats.on, O=r.hats.off;
  console.log('the closed and the open hat, at v .7 (means over 7, 8.5 and 10.4 kHz)');
  must('1  the closed hat’s centroid where the kit’s hats sit', H.closed.centroid>=7&&H.closed.centroid<=10, k(H.closed.centroid)+' (wave 1: 13.8; the kit: 7.3)');
  must('1  ... and little above 15 kHz', H.closed.above15<5, pc(H.closed.above15)+' (wave 1: 42%; the kit: 0.4%)');
  must('2  the open hat’s the same', H.open.centroid>=6&&H.open.centroid<=10&&H.open.above15<5, k(H.open.centroid)+', '+pc(H.open.above15)+' above 15 kHz (wave 1: 13.1 kHz, 37%)');
  must('3  metal, not air: lines in 6-12 kHz', H.open.flat<.4, 'flatness '+H.open.flat.toFixed(2)+' (wave 1: '+O.open.flat.toFixed(2)+'; white noise about .56)');
  console.log('');
  console.log('the closed hat struck at v .25, .7 and 1');
  const v=H.vel;
  must('4  harder is brighter', v[2].centroid-v[0].centroid>=.8&&v[1].centroid>v[0].centroid, v.map(x=>k(x.centroid)).join(' / '));
  must('4  ... and longer', v[2].t20>v[1].t20&&v[1].t20>v[0].t20, 'to -20 dB '+v.map(x=>ms(x.t20)).join(' / ')+' (wave 1: 25.1 / 20.5 / 18.9, a quieter hat longer)');
  console.log('');
  must('5  ECO’s cheaper hat at the full one’s level', Math.abs(H.ecoDb)<=.5, (H.ecoDb>=0?'+':'')+H.ecoDb.toFixed(2)+' dB');
  must('6  and off, wave 1’s noise hat', O.closed.centroid>12, k(O.closed.centroid)+', '+pc(O.closed.above15)+' above 15 kHz');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
