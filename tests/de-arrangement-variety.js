require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.489 -- EVERY RECORD ITS OWN PLAN, ON THE 8-BAR GRID (review-v1.488.md, Y1; the eighth of its ten). 45 of 53
   styles played the same section plan on every record (rolling 16-20-16-24-12-24-16 and punchy 8-12-8-16-8-16-8 were
   51% of all records), 66% of records had a section starting off the 8-bar grid, and 19 styles never dropped the kick
   in a body section -- the house wing among them, on the rolling form, whose breakdown keeps it. Section lengths are
   drawn per record in whole phrases around the form's own, and a style may declare that its breakdowns let the kick
   go (bdKickOut). Over composed records of every style:
     1  every section starts on the 8-bar grid (the 4-bar pop cuts of jersey club and hyperpop are their form);
     2  a style's records no longer share one plan;
     3  the form is the form: its sections, in its order, with its masks;
     4  the records keep their length, give or take a phrase or two;
     5  the house wing drops the kick in its breakdown on about 70% of records, and the dub, deep and hypnotic styles
        never do. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const ST=Object.keys(STYLES), CUTS={'jersey club':1,'hyperpop':1};
  const spec=(j,st)=>({seed:((j+1)*2654435761+313)>>>0,style:st,camelot:1+(j%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(j%6)});
  const R={}; for(const st of ST){ R[st]=[]; for(let j=0;j<12;j++) R[st].push(composeTrack(spec(j,st))); }

  console.log('1  the 8-bar grid');
  { let off=0, n=0; const who={};
    for(const st of ST){ if(CUTS[st]) continue; for(const t of R[st]){ n++; let a=0, og=false; for(const sc of t.sections){ if(a%8) og=true; a+=sc.b; } if(og){ off++; who[st]=1; } } }
    must('1  every section starts on a phrase', off===0, off+' of '+n+' records off the grid'+(off?' ('+Object.keys(who).slice(0,4).join(', ')+')':'')+' (v1.488: 66%)'); }

  console.log('');
  console.log('2  a plan per record');
  { const fixed=[]; let least=99, leastSt='';
    for(const st of ST){ if(CUTS[st]) continue; const k=new Set(R[st].map(t=>t.sections.map(sc=>sc.b).join('-'))).size; if(k<least){ least=k; leastSt=st; } if(k<4) fixed.push(st+' '+k); }
    must('2  no style plays one plan on every record', fixed.length===0, fixed.length?fixed.slice(0,5).join(', '):'the fewest: '+leastSt+', '+least+' plans in 12 records (v1.488: 45 styles had one)'); }

  console.log('');
  console.log('3  the form is the form');
  { const broke=[];
    for(const st of ST){ const sig=t=>t.sections.map(sc=>sc.n).join('/'), s0=sig(R[st][0]);
      if(STYLES[st].arr==='strip') continue;   // the strip walks its own phrases
      if(R[st].some(t=>sig(t)!==s0)) broke.push(st); }
    must('3  every record of a style has its form\\u2019s sections, in order', broke.length===0, broke.length?broke.slice(0,4).join(', '):(ST.length-2)+' styles');
    const masks=[]; for(const st of ST){ if(STYLES[st].arr==='strip'||STYLES[st].bdKickOut) continue; const m0=JSON.stringify(R[st][0].sections.map(sc=>sc.m));
      if(R[st].some(t=>JSON.stringify(t.sections.map(sc=>sc.m))!==m0)) masks.push(st); }
    must('3  ... and its masks', masks.length<=2, masks.length?masks.slice(0,4).join(', ')+' (another pass of the composer moves them)':'every one'); }

  console.log('');
  console.log('4  the length of a record');
  { const L=[]; for(const st of ST) for(const t of R[st]) if(!t.interlude) L.push(t.totalBars);
    const mn=Math.min(...L), mx=Math.max(...L);
    const mins=t=>t.totalBars*4*60/t.bpm/60, epic=[].concat(...ST.map(st=>R[st])).filter(t=>t.totalBars>320), tooLong=epic.filter(t=>mins(t)>15.5);
    must('4  from a pop cut to a rominimal epic, never a sketch', mn>=40&&tooLong.length===0, mn+' to '+mx+' bars; the epics '+(epic.length?Math.min(...epic.map(mins)).toFixed(1)+'-'+Math.max(...epic.map(mins)).toFixed(1)+' min':'none')+' (its 10-14)'); }

  console.log('');
  console.log('5  the breakdown lets the kick go where the style says');
  { const drops=st=>{ let n=0, d=0; for(let j=0;j<30;j++){ const t=composeTrack(spec(100+j,st)); const bd=t.sections.filter(sc=>sc.n==='breakdown'); if(!bd.length) continue; n++; if(bd.some(sc=>!sc.m.k)) d++; } return d/Math.max(1,n); };
    const H=['filter house','afro house','micro house','soul house','lo-fi house'].map(st=>[st,drops(st)]), K=['dub techno','deep minimal','hypnotic techno'].map(st=>[st,drops(st)]);
    must('5  the house wing drops it on about 70% of records', H.every(x=>x[1]>=.5&&x[1]<=.9), H.map(x=>x[0]+' '+Math.round(100*x[1])+'%').join(', ')+' (v1.488: never)');
    must('5  the dub, deep and hypnotic styles never', K.every(x=>x[1]===0), K.map(x=>x[0]+' '+Math.round(100*x[1])+'%').join(', ')); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
