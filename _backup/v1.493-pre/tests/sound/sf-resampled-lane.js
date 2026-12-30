const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
const {integrated}=require('../../tools/lib/loudness.js');
/* v1.461 -- A RESAMPLED CHORD LANE SITS AT THE PLAN, AND ITS GUARD STAYS A BACKSTOP. Reported after v1.460: some
   records with dense dub-stab or dusty-loop chords ran their chord lane 6-11 dB into its guard at a peak, with every
   move held still. They were the records that RESAMPLE their chords -- 7% of those with a chord lane: dub techno,
   filter house, lo-fi and soul house, organic beats, chillwave, pop ambient -- and two defects made it:
   - the performance's render drove a +/-3-domain curve (makeSatCurveHR) with no 1/3 trim in front of it: three
     times the drive it names, +14 dB at small signals, the performance clipped flat;
   - playback applied the stab's velocity again over a performance rendered at its velocities: every resampled stab
     at its velocity squared.
   Measured on nine resampled records with every move held: their lanes sat 5-11 dB over the same records played
   live and the guard worked 1.5-6 dB deep. Now, on three of them (a looped dub stab, sliced dusty and rhodes):
   1. The chord guard does no more than a decibel of work at the peak.
   2. The resampled lane sits within 4 dB of the same record with its chords played live (RS_CAL, the level plan's
      number for this path), and within 2 dB at the median. */
const H=require('../lib/harness'); H.setup();
const P=(l,v)=>console.log('  '+String(l).padEnd(62)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const pick=[];
(0,eval)(H.app().js+`;(function(pick){ djLog=function(){}; clog=function(){};
  const want=[['dub techno','loop'],['filter house','slice'],['organic beats','slice']];
  for(const [style,mode] of want){
    for(let i=0;i<4000;i++){ const P=MUSIC_KNOWLEDGE.styles[style].profile;
      const spec={seed:(i*2654435761+31)>>>0,style,camelot:1+(i%12),bpm:Math.round((P.tempo[0]+P.tempo[1])/2),energy:6};
      const tr=composeTrack(spec); if(!tr.chords.length||!tr.voice.chd.resample||tr.voice.chd.rsMode!==mode) continue;
      let at=0, pk=null; for(const s of tr.sections){ if(/^peak/.test(s.n)&&s.m.ch){ pk=s; break; } at+=s.b; } if(!pk) continue;
      pick.push({spec,start:at+4,bars:8,style,engine:tr.voice.chd.engine,mode}); break; } } })`)(pick);
const HOLD=['chordGain','chordSpace','dubReturn','chordFilter','grooveFilter'];
const LIVE='tr.voice.chd.resample=false; if(tr.music&&tr.music.derived) tr.music.derived.active=false;';   // the same record, its chords struck live
const split=f=>{ const n=f.length>>1, L=new Float32Array(n), R=new Float32Array(n); for(let i=0;i<n;i++){ L[i]=f[2*i]; R[i]=f[2*i+1]; } return [L,R]; };
const take=x=>{ const f=x.raw['lane:chd']; let gr=0; for(const [k,b] of Object.entries(x.stats)) if(/ceil 0\.9$/.test(k)) for(const s of Object.values(b)) if((s.gr||0)<gr) gr=s.gr;
  return {lk:f?integrated(...split(f),44100):-Infinity, gr}; };
(async()=>{
  must('found the three resampled records', pick.length===3, pick.map(r=>r.style+' ('+r.engine+', '+r.mode+')').join(', '));
  const jobs=[]; for(const r of pick){ jobs.push(render({kind:'song',spec:r.spec,start:r.start,bars:r.bars,nomotion:HOLD,rawnode:['lane:chd']}));
    jobs.push(render({kind:'song',spec:r.spec,start:r.start,bars:r.bars,nomotion:HOLD,rawnode:['lane:chd'],prelude:LIVE})); }
  const R=await Promise.all(jobs), diffs=[];
  console.log('');
  console.log('the first peak of each, every chord move held still');
  pick.forEach((r,i)=>{ const rs=take(R[2*i]), lv=take(R[2*i+1]), d=rs.lk-lv.lk; diffs.push(d);
    P(r.style+': resampled lane '+rs.lk.toFixed(1)+' LK, live '+lv.lk.toFixed(1), 'guard '+rs.gr.toFixed(1)+' dB');
    must('  the guard does no more than a decibel of work', rs.gr>=-1, rs.gr.toFixed(1)+' dB (v1.460: 4.7-6.1 dB on these records)');
    must('  the resampled lane sits within 4 dB of the record played live', Math.abs(d)<=4, (d>=0?'+':'')+d.toFixed(1)+' dB (v1.460: 5-11 dB over)'); });
  const md=diffs.slice().sort((a,b)=>a-b)[1];
  must('and within 2 dB at the median', Math.abs(md)<=2, (md>=0?'+':'')+md.toFixed(1)+' dB');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });
