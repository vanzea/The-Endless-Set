/* WHERE EACH LANE SITS IN THE MIX (v1.457). For a set of records, a stretch of each record's first peak is rendered
   once, and what each lane's meter hears is kept (the lane's voices after the fader, before the pan, the bus and the
   sends: tools/lib/song.js rawnode 'lane:<ch>'). Each lane and the whole output are measured as gated integrated
   loudness (tools/lib/loudness.js) -- a lane's level while it plays -- in LU against the whole mix.
     const {laneBalance}=require('./tools/lib/balance.js');
     const {rows,median}=await laneBalance({n:12, bars:16, lanes:['perc','prc2','prc3','hat'], html});
   rows: {spec, start, style, prc2, prc3 (the modes drawn), mix (LK), lanes:{lane: LU against the mix}};
   median: {lane: the median over the records}. The records are taken across the styles, in the engine's own order,
   keeping those whose first peak plays all three percussion lanes; they are composed in this process on the test
   harness and rendered one process each, as the sound tier renders (tests/sound/lib/render.js).
   A solo is no use for this: the risers, impacts and sirens do not answer the mixer, and a sparse lane soloed is
   measured by whatever else is left playing. */
const path=require('path');
const ROOT=path.join(__dirname,'..','..');
function pickRecords(n){
  const H=require(path.join(ROOT,'tests','lib','harness.js')); H.setup();
  const pick=[];
  (0,eval)(H.app().js+`;(function(pick,N){ djLog=function(){}; clog=function(){};
    const STY=Object.keys(STYLES);
    for(let i=0;i<STY.length*3&&pick.length<N*4;i++){ const spec={seed:(i*2654435761+7)>>>0,style:STY[i%STY.length],camelot:1+(i%12),bpm:124,energy:5+(i%4)};
      let tr; try{ tr=composeTrack(spec); }catch(e){ continue; }
      let at=0, pk=null; for(const s of tr.sections){ if(/^peak/.test(s.n)&&s.m&&s.m.p){ pk=s; break; } at+=s.b; }
      const has=k=>Array.isArray(tr[k])&&tr[k].some(Boolean);
      if(!pk||!has('percPat')||!has('prc2Pat')||!has('prc3Pat')) continue;
      pick.push({spec,start:at,style:tr.genre,prc2:tr.voice.prc2&&tr.voice.prc2.mode,prc3:tr.voice.prc3&&tr.voice.prc3.mode}); }
  })`)(pick,n);
  return pick.filter((p,i)=>i%Math.max(1,Math.floor(pick.length/n))===0).slice(0,n);
}
async function laneBalance(O){
  O=Object.assign({n:12,bars:16,lanes:['perc','prc2','prc3','hat'],parallel:3},O||{});
  const {render}=require(path.join(ROOT,'tests','sound','lib','render.js'));
  const {integrated}=require(path.join(__dirname,'loudness.js'));
  const SR=44100, recs=pickRecords(O.n);
  const split=f=>{ const n=f.length>>1, L=new Float32Array(n), R=new Float32Array(n); for(let i=0;i<n;i++){ L[i]=f[2*i]; R[i]=f[2*i+1]; } return [L,R]; };
  const rows=new Array(recs.length); let next=0;
  await Promise.all([...Array(O.parallel)].map(async()=>{ while(next<recs.length){ const i=next++, r=recs[i];
    const x=await render({kind:'song',spec:r.spec,start:r.start,bars:O.bars,rawnode:O.lanes.map(l=>'lane:'+l),html:O.html});
    const mix=integrated(x.left,x.right,SR), L={};
    for(const ln of O.lanes){ const f=x.raw['lane:'+ln]; L[ln]=f?integrated(...split(f),SR)-mix:-Infinity; }
    rows[i]=Object.assign({},r,{mix,lanes:L}); } }));
  const med=a=>{ const s=a.filter(Number.isFinite).sort((x,y)=>x-y); return s.length?s[Math.floor(s.length/2)]:NaN; };
  const median={}; for(const ln of O.lanes) median[ln]=med(rows.map(r=>r.lanes[ln]));
  return {rows,median};
}
module.exports={laneBalance,pickRecords};
