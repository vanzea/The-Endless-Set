/* THE AUTO-GAIN, MEASURED (v1.471). For a set of records, the first peak (the first section called a peak, else the
   loudest; 16 bars) is rendered twice on the Web Audio emulator -- at unity trim and at the record's own gainTrim --
   and measured as gated integrated loudness (tools/lib/loudness.js), so the spread between records can be read with
   and without the trims, and autoGainLoudness() (the estimate the trim is solved from) against what was measured.
     node tools/gain-lab.js [n per style] [salt] [styles, comma-separated] [parallel]
   e.g. node tools/gain-lab.js 2 404 "dub techno,tech house,deep minimal,ambient techno,trance,drum & bass"
   ENDLESS_HTML=<path> measures another build (as the sound tier does). One render per process, three at a time by
   default; a 16-bar first peak takes about 10 s. Prints one line a record, then the spreads (SD and range, LU) and
   the estimate's error (rms, LU). The samples are not loaded: the estimate is the engine's, and the ears correct the
   sampled lanes live. */
const path=require('path'), ROOT=path.join(__dirname,'..');
const {render}=require(path.join(ROOT,'tests','sound','lib','render.js'));
const {integrated}=require(path.join(__dirname,'lib','loudness.js'));
const N=+(process.argv[2]||2), SALT=+(process.argv[3]||404), PAR=+(process.argv[5]||3);
const STYLES=(process.argv[4]||'dub techno,tech house,deep minimal,ambient techno,trance,drum & bass,downtempo,amapiano,hard techno,uk garage,acid,afro house,psytrance,lo-fi house').split(',');
const H=require(path.join(ROOT,'tests','lib','harness.js')); H.setup();
const recs=[];
(0,eval)(H.app().js+`;(function(STY,N,SALT,recs){ djLog=function(){}; clog=function(){};
  let k=0; for(let j=0;j<N;j++) for(const st of STY){ k++; const S=STYLES[st]; if(!S) continue;
    const spec={seed:((k*2654435761+SALT)>>>0)%2147483647,style:st,camelot:1+((k*5)%12),bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:6,producerIdx:k%5,personaIdx:k%4};
    const tr=composeTrack(spec), P=autoGainSection(tr);
    recs.push({spec,style:st,start:P.at,bars:Math.min(16,P.sec.b),trim:tr.gainTrim,est:autoGainLoudness(tr)}); }
})`)(STYLES,N,SALT,recs);
const SR=44100;
const one=async(r,prelude)=>{ const x=await render({kind:'song',spec:r.spec,start:r.start,bars:r.bars,prelude}); const n0=Math.floor(.1*SR); return integrated(x.left.subarray(n0),x.right.subarray(n0),SR); };
(async()=>{
  let next=0; await Promise.all([...Array(PAR)].map(async()=>{ while(next<recs.length){ const r=recs[next++];
    r.raw=await one(r,'tr.gainTrim=1;'); r.own=await one(r,'');
    console.log(r.style.padEnd(18)+' unity '+r.raw.toFixed(2)+'  trim '+(20*Math.log10(r.trim)).toFixed(2).padStart(6)+' dB  trimmed '+r.own.toFixed(2)+'  estimate '+r.est.toFixed(2)); } }));
  const st=a=>{ const m=a.reduce((x,y)=>x+y,0)/a.length; return 'SD '+Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length).toFixed(2)+' LU, range '+(Math.max(...a)-Math.min(...a)).toFixed(2)+' LU, mean '+m.toFixed(2)+' LUFS'; };
  console.log('\n'+recs.length+' records, first peak');
  console.log('  without the trims: '+st(recs.map(r=>r.raw)));
  console.log('  with the trims:    '+st(recs.map(r=>r.own)));
  const e=recs.map(r=>r.est-r.raw); console.log('  the estimate:      rms error '+Math.sqrt(e.reduce((a,b)=>a+b*b,0)/e.length).toFixed(2)+' LU, mean '+(e.reduce((a,b)=>a+b,0)/e.length).toFixed(2));
  process.exit(0);
})().catch(e=>{ console.error('FAILED',e&&e.stack||e); process.exit(1); });
