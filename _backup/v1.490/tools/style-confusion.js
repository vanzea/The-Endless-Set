/* WHICH STYLE A RECORD SITS NEAREST TO (v1.490; review-v1.488.md, Y7). A simple feature-centroid confusion measure
   over composed records: the yardstick for "big room techno is hard techno by another name" -- in v1.488 9 of 20 big
   room records sat nearest hard techno's centroid, sharing the arrangement, the driven kick, the scale and the pools.
     node tools/style-confusion.js [--per 20] [--style "big room techno"] [--vs "hard techno"] [--set eight|wide] [--top 8] [--out x.json]
   (it reads the index.html next to this folder: run it in the copy you want to measure)
   1. THE RECORDS. --per records a style, every style, composed exactly as the set composes them (composeTrack):
      seeds 0..per-1 salted by the style's index, keys 1-12, energies 3-8, every producer and resident, at the middle
      of the style's tempo band.
   2. THE FEATURES, one vector a record. --set eight (the default) is the review's eight:
        numbers  the kick's drive (its saturation), the rumble, the tempo, the percussion's density (hits a bar of
                 perc 1, 2 and 3);
        flags    the riff;
        names    the arrangement's form, the chord engine, the bass model.
      --set wide adds the swing, the chords' hits a bar, the share of bars with the kick and the record's length
      (numbers), the low tom, the ride, a breakdown without the kick and a build section (flags), and the kick family
      and the scale (names) -- with that many a style is nearly always nearest itself.
      Each number is z-scored over all the records; a flag is 0 or 1, and each name is one-hot, scaled so that two
      records that differ in it are as far apart as one standard deviation of a number (a z-scored flag would weigh a
      rare one -- the riff, on 3% of all records -- six times over).
   3. THE CENTROIDS. A style's centroid is the mean of its records' vectors; each record is assigned to the nearest
      centroid (Euclidean), its own style's taken without it (leave one out, so a record does not pull its own style
      towards itself). A style's share is how many of its records sit nearest its own centroid; the pairs most
      confused are listed with how many records of the first sit nearest the second. For --style it also says which
      centroid is nearest its own and how far (in standard deviations), and the margin of its records: how much
      nearer their own centroid they sit than the nearest other one, on average. */
const path=require('path'), fs=require('fs');
const ARGS=process.argv.slice(2), arg=(k,d)=>{ const i=ARGS.indexOf('--'+k); return (i>=0&&ARGS[i+1]!=null)?ARGS[i+1]:d; };
global.__SC={per:+arg('per',20), style:arg('style','big room techno'), vs:arg('vs','hard techno'), set:arg('set','eight'), top:+arg('top',8), out:arg('out',null), fs};
require(path.join(__dirname,'..','tests','lib','harness.js')).setup();
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const O=__SC, ST=Object.keys(STYLES), recs=[];
  const bars=(tr,pred)=>{ let n=0; for(const sc of tr.sections) if(pred(sc)) n+=sc.b; return n; };
  const dens=(p,L)=>p&&L?p.reduce((a,b)=>a+(b?1:0),0)*16/L:0;
  for(let si=0;si<ST.length;si++){ const st=ST[si], S=STYLES[st];
    for(let i=0;i<O.per;i++){
      const tr=composeTrack({seed:((i*2654435761)+977*(si+1))>>>0,style:st,camelot:1+(i%12),bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:3+(i%6),producerIdx:i%5,personaIdx:i%3});
      const V=tr.voice||{}, K=V.kick||{}, P=K.patch||{};
      const body=tr.sections.filter(sc=>!/intro|outro|prelude|interlude|re-entry/.test(sc.n));
      const R={st,
        num:[(P.sat_drive||0)/100, V.rum||0, tr.bpm, dens(tr.percPat,tr.percLen)+dens(tr.prc2Pat,tr.prc2Len)+dens(tr.prc3Pat,tr.prc3Len)],
        flag:[tr.riff?1:0],
        cat:[tr.arrForm||'?', (V.chd&&V.chd.engine)||'?', (V.bass&&V.bass.model)||'?']};
      if(O.set==='wide'){ R.num.push((tr.groove&&tr.groove.swingMs)||0, new Set((tr.chords||[]).map(c=>c.s)).size, bars(tr,sc=>sc.m&&sc.m.k)/Math.max(1,tr.totalBars), tr.totalBars);
        R.flag.push(tr.tom?1:0, tr.ride?1:0, body.some(sc=>sc.m&&!sc.m.k&&/breakdown|dub|middle8|strip/.test(sc.n))?1:0, tr.sections.some(sc=>sc.n==='build')?1:0);
        R.cat.push(K.family||'?', (tr.scale||[]).join(' ')); }
      recs.push(R); } }
  const NN=recs[0].num.length, NC=recs[0].cat.length, mu=[], sd=[];
  for(let k=0;k<NN;k++){ const a=recs.map(r=>r.num[k]), m=a.reduce((x,y)=>x+y,0)/a.length, v=a.reduce((x,y)=>x+(y-m)*(y-m),0)/a.length; mu.push(m); sd.push(Math.sqrt(v)||1); }
  const levels=[]; for(let k=0;k<NC;k++) levels.push(Array.from(new Set(recs.map(r=>r.cat[k]))).sort());
  recs.forEach(r=>{ const v=r.num.map((x,k)=>(x-mu[k])/sd[k]).concat(r.flag); for(let k=0;k<NC;k++) for(const l of levels[k]) v.push(r.cat[k]===l?Math.SQRT1_2:0); r.v=v; });
  const D=recs[0].v.length, cen={};
  for(const st of ST){ const R=recs.filter(r=>r.st===st), c=new Array(D).fill(0); R.forEach(r=>r.v.forEach((x,k)=>{ c[k]+=x/R.length; })); cen[st]=c; }
  const dist=(a,b)=>{ let s=0; for(let k=0;k<a.length;k++){ const d=a[k]-b[k]; s+=d*d; } return Math.sqrt(s); };
  const M={}; for(const st of ST) M[st]={};
  const NS={}; for(const st of ST) NS[st]=recs.filter(r=>r.st===st).length;
  const loo=r=>{ const n=NS[r.st], c=cen[r.st]; return n>1?c.map((x,k)=>(x*n-r.v[k])/(n-1)):c; };
  recs.forEach(r=>{ let best=null, bd=1e9, bo=1e9; const own=loo(r);
    for(const st of ST){ const d=dist(r.v,st===r.st?own:cen[st]); if(d<bd){ bd=d; best=st; } if(st!==r.st&&d<bo) bo=d; }
    r.near=best; r.margin=bo-dist(r.v,own); M[r.st][best]=(M[r.st][best]||0)+1; });
  const own=ST.map(st=>[st,(M[st][st]||0)]), mean=own.reduce((a,x)=>a+x[1],0)/ST.length;
  const pairs=[]; for(const a of ST) for(const b of ST) if(a!==b&&M[a][b]) pairs.push([a,b,M[a][b]]);
  pairs.sort((x,y)=>y[2]-x[2]);
  const S0=O.style, row=M[S0]||{};
  console.log('style confusion over '+recs.length+' records ('+O.per+' a style, '+ST.length+' styles; the '+O.set+' features, '+D+' dimensions)');
  console.log('  '+S0+': nearest its own centroid '+(row[S0]||0)+' of '+O.per+'; '+(Object.entries(row).filter(x=>x[0]!==S0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]+' '+x[1]).join(', ')||'no other'));
  if(cen[S0]){ const nb=ST.filter(st=>st!==S0).map(st=>[st,dist(cen[S0],cen[st])]).sort((a,b)=>a[1]-b[1]), R0=recs.filter(r=>r.st===S0);
    const vs=nb.find(x=>x[0]===O.vs), RV=recs.filter(r=>r.st===S0), mV=cen[O.vs]?RV.reduce((a,r)=>a+dist(r.v,cen[O.vs])-dist(r.v,loo(r)),0)/RV.length:null;
    console.log('  its nearest centroids: '+nb.slice(0,3).map(x=>x[0]+' '+x[1].toFixed(2)).join(', ')+'; its records sit '+(R0.reduce((a,r)=>a+r.margin,0)/R0.length).toFixed(2)+' nearer their own than the nearest other, on average');
    if(vs) console.log('  against '+O.vs+': the centroids '+vs[1].toFixed(2)+' apart; '+S0+' records '+mV.toFixed(2)+' nearer their own, on average'); }
  const rev=ST.filter(st=>st!==S0&&M[st][S0]).map(st=>st+' '+M[st][S0]);
  console.log('  records of other styles nearest '+S0+': '+(rev.length?rev.join(', '):'none'));
  console.log('  nearest their own centroid: '+mean.toFixed(1)+' of '+O.per+' on average; the least: '+own.slice().sort((a,b)=>a[1]-b[1]).slice(0,5).map(x=>x[0]+' '+x[1]).join(', '));
  console.log('  the pairs most confused (records of the first nearest the second):');
  pairs.slice(0,O.top).forEach(p=>console.log('    '+p[0]+' -> '+p[1]+'  '+p[2]));
  if(O.out) O.fs.writeFileSync(O.out,JSON.stringify({per:O.per,matrix:M},null,1));
  process.exit(0);
})();`);
