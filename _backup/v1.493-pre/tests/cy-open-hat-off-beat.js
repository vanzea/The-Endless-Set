require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.489 -- THE OPEN HAT IS THE OFF-BEAT (review-v1.488.md, H24; the third of its ten). The corpus's house table is
   mostly the clap's tail (onset odds .76 on steps 4 and 12, .23-.29 on the off-beats), and nothing kept the open hat
   off the clap, so on the house wing's records half the open hats or more sat on it: 50-70% of the hits on 4/12 and
   16-31% on the off-beat eighths, played (PLAN.drums), with the open hat on the clap in 55-85% of the bars that had one.
   ohOffTheBackbeat moves a hit on the backbeat to the nearer free off-beat eighth, the one the corpus likes better:
     1  the rule itself, on single bars;
     2  over every four-on-the-floor style, as played: no open hat on 4 or 12, and at least two thirds of the house
        wing's on the off-beat eighths (the rest are the syncopated ones, on the kick and the odd sixteenths);
     3  the house wing still plays its open hats (in most of its groove bars);
     4  a phrase's open hats (the ensemble) are moved bar by bar and keep their own velocity and timing;
     5  nothing is drawn: with the rule taken out, everything else about the records is the same. */
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const F=a=>{ const o=new Array(16).fill(0); a.forEach(i=>o[i]=1); return o; }, S=o=>o.map((x,i)=>x?i:-1).filter(i=>i>=0).join(',');
  const spec=(i,style)=>({seed:((i*2654435761)+4242)>>>0,style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:2+(i%8),producerIdx:i%5,personaIdx:i%3});
  const HOUSE=['filter house','micro house','progressive house','soul house','afro house','lo-fi house','tech house'];
  const FF=Object.keys(STYLES).filter(s=>STYLES[s].fourFloor);

  console.log('1  the rule, on single bars');
  { const p=new Array(16).fill(.2); p[2]=.3;
    const cases=[[[4,12],[4,12],null,'6,14'],[[4,12],[4,12],p,'2,14'],[[2,4,6],[4,12],null,'2,6'],[[4,7],[4,12],null,'2,7'],[[12],[12,14],null,'10'],[[2,6,10,14],[4,12],null,'2,6,10,14'],[[0,4,8],[4,12],null,'0,6,8']];
    const got=cases.map(([o,c,pp])=>S(ohOffTheBackbeat(F(o),F(c),pp)[0]));
    must('1  a backbeat hit moves to the free off-beat the corpus likes', got.every((g,k)=>g===cases[k][3]), cases.map((c,k)=>'['+c[0]+'] -> '+got[k]).join('; '));
    const [o9,mv]=ohOffTheBackbeat(F([4]),F([4,12]),null);
    must('1  ... and says where each moved hit came from', mv[6]===4&&S(o9)==='6', JSON.stringify(mv)); }

  console.log('');
  console.log('2  over the four-on-the-floor styles, as played (groove, build and peak bars)');
  const per={}; let ensRec=null;
  for(const st of FF){ const A={hits:0,back:0,off:0,bars:0,ohBars:0};
    for(let i=0;i<(HOUSE.indexOf(st)>=0?14:6);i++){ const tr=composeTrack(spec(i,st));
      if(!ensRec&&tr.ens&&tr.ens.lanes&&tr.ens.lanes.oh&&tr.ens.L>1) ensRec=tr;
      for(let bar=0;bar<tr.totalBars;bar++){ const sec=sectionAt(tr,bar); if(!sec||!/groove|peak|build/.test(sec.n)||!sec.m.o) continue;
        A.bars++; let any=0;
        for(let s=0;s<16;s++){ const D=PLAN.drums(tr,bar,s,bar*16+s,sec); if(!D.oh) continue; any=1; A.hits++; if(s===4||s===12) A.back++; if(s%4===2) A.off++; }
        A.ohBars+=any; } }
    per[st]=A; }
  { const back=FF.filter(s=>per[s].back>0);
    must('2  no open hat on the backbeat, in any of them', back.length===0, back.length?back.map(s=>s+' '+per[s].back).join(', '):FF.length+' styles, '+FF.reduce((a,s)=>a+per[s].hits,0)+' open hats');
    const lo=HOUSE.map(s=>[s,per[s].off/Math.max(1,per[s].hits)]).sort((a,b)=>a[1]-b[1]);
    must('2  the house wing plays them on the off-beat eighths', lo[0][1]>=.65, 'the least '+lo[0][0]+' '+Math.round(100*lo[0][1])+'% (v1.488: 16-31%)'); }

  console.log('');
  console.log('3  and still plays them');
  { const lo=HOUSE.map(s=>[s,per[s].ohBars/Math.max(1,per[s].bars)]).sort((a,b)=>a[1]-b[1]);
    must('3  an open hat in most of the house wing\\u2019s groove bars', lo[0][1]>=.6, 'the fewest '+lo[0][0]+' '+Math.round(100*lo[0][1])+'% of the bars its open-hat lane plays in'); }

  console.log('');
  console.log('4  a phrase\\u2019s own bars');
  { const E=ensRec&&ensRec.ens;
    if(!E) must('4  a record whose open hats are a phrase\\u2019s', false, 'none found');
    else { let back=0, hits=0, noVel=0;
      for(let b=0;b<E.L;b++) for(let s=0;s<16;s++) if(E.bars.oh[b][s]){ hits++; if(s===4||s===12) back++; const v=E.vel.oh[b*16+s]; if(!(Number.isFinite(v)&&v>0)) noVel++; }
      must('4  no hit on the backbeat in any bar of the phrase', back===0&&hits>0, ensRec.genre+' seed '+ensRec.seed+', a '+E.L+'-bar phrase, '+hits+' open hats');
      must('4  ... and each keeps a velocity of its own', noVel===0, noVel+' without one'); } }

  console.log('');
  console.log('5  nothing is drawn');
  { const keep=ohOffTheBackbeat; let same=0, n=0, diffOh=0; const diff=[];
    const key=tr=>JSON.stringify([tr.kick,tr.chPat,tr.clap,tr.bass,tr.chords,tr.percPat,tr.sections,tr.voice]);
    for(let i=0;i<24;i++){ const st=HOUSE[i%HOUSE.length], sp=spec(100+i,st);
      const a=composeTrack(Object.assign({},sp)); ohOffTheBackbeat=(on)=>[on.map(x=>x?1:0),{}];
      let b; try{ b=composeTrack(Object.assign({},sp)); } finally{ ohOffTheBackbeat=keep; }
      n++; if(key(a)===key(b)) same++; else diff.push(st); if(a.ohSteps.join()!==b.ohSteps.join()) diffOh++; }
    must('5  with the rule taken out, every other lane is the same', same===n, same+' of '+n+' records'+(diff.length?' ('+diff.slice(0,3).join(', ')+')':'')+'; their open hats differ on '+diffOh); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
