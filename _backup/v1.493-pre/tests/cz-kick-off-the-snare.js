require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.489 -- A BROKEN KICK STAYS OFF ITS OWN SNARE (review-v1.488.md, H25; the fourth of its ten). An ensemble phrase
   passed if its kick overlapped one of the style's kick templates by half, and the snare was never asked: dubstep took
   phrases with a kick on step 8, under its halftime snare and clap, in 58% of its bars. Some profiles collided by
   themselves -- chillwave's snare on 8 sat on every one of its kicks, deep reggaeton's dembow hit its [0,7,10] kick,
   UK garage's [4,10,12] doubled the two-step kick on 10 -- and the breaks tables' clap ([2,4,6,10,12,14], the kick bled
   into the stem) landed on syncopated kicks for the whole record. Played (PLAN.drums), over the groove's bars:
     1  dubstep never kicks on 2, 3 or 4 (its archetypes say so now), and its snare and clap are alone on 3;
     2  drum & bass keeps the two-step: no kick on 2, 3 or 4, and one on the and of 3;
     3  the styles whose kick is syncopated never put a snare or clap on it off the quarter grid -- the two-steps, the
        dembow, the breaks, the electro (a kick on 4 or 12 under the backbeat is the groove's own stack, and stays; so
        is a phrase's fill bar, where a snare in unison with the kick is the fill);
     4  the profiles: chillwave's snare is the backbeat, garage's third pattern a pickup on 15, and the dembow is drawn
        among the patterns that leave the kick alone. */
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const spec=(i,style)=>({seed:((i*2654435761)+7777)>>>0,style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:2+(i%8),producerIdx:i%5,personaIdx:i%3});
  const census=(style,n)=>{ const A={bars:0,k:new Array(16).fill(0),under:0,offGrid:0,recs:0,ens:0,snares:{}};
    for(let i=0;i<n;i++){ const tr=composeTrack(spec(i,style)); A.recs++; if(tr.ens&&tr.ens.lanes&&tr.ens.lanes.kick) A.ens++;
      if(tr.snare) A.snares[tr.snare.pat.map((x,j)=>x?j:-1).filter(j=>j>=0).join(',')]=1;
      for(let bar=0;bar<tr.totalBars;bar++){ const sec=sectionAt(tr,bar); if(!sec||!/groove|peak|build|chorus|verse|drop/.test(sec.n)) continue;
        const k=[], c=[]; for(let s=0;s<16;s++){ const D=PLAN.drums(tr,bar,s,bar*16+s,sec); if(D.kick) k.push(s); if(D.clap||D.snare) c.push(s); }
        if(!k.length) continue; A.bars++; k.forEach(s=>A.k[s]++);
        const u=k.filter(s=>c.includes(s)); if(u.length) A.under++; if(u.some(s=>s%4!==0)&&!(tr.ens&&ensFillBar(tr,bar))) A.offGrid++; } }
    return A; };
  const pc=(a,b)=>Math.round(100*a/Math.max(1,b))+'%';

  console.log('1  dubstep 140');
  { const A=census('dubstep 140',24);
    must('1  no kick on 2, 3 or 4', A.k[4]+A.k[8]+A.k[12]===0, 'kicks on 4/8/12: '+A.k[4]+'/'+A.k[8]+'/'+A.k[12]+' in '+A.bars+' bars ('+A.ens+' of '+A.recs+' records on a phrase\\u2019s kick)');
    must('1  ... so the snare on 3 is alone', A.under===0, 'a kick under the snare or clap in '+pc(A.under,A.bars)+' of the bars (v1.488: 58%)'); }

  console.log('');
  console.log('2  drum & bass');
  { const A=census('drum & bass',24), on10=A.k[10]/Math.max(1,A.bars);
    must('2  no kick on 2, 3 or 4', A.k[4]+A.k[8]+A.k[12]===0, 'kicks on 4/8/12: '+A.k[4]+'/'+A.k[8]+'/'+A.k[12]+' in '+A.bars+' bars');
    must('2  ... and the and of 3 kicks', on10>=.9, pc(A.k[10],A.bars)+' of the bars'); }

  console.log('');
  console.log('3  no snare or clap on a syncopated kick');
  { const ST=['uk garage','night bus','emotive breaks','electro breaks','deep reggaeton','chillwave','detroit electro','downtempo','raster'], rows=[];
    for(const st of ST){ const A=census(st,16); rows.push([st,A.offGrid,A.bars]); }
    const badR=rows.filter(r=>r[1]>0);
    must('3  off the quarter grid, the kick is the kick\\u2019s alone', badR.length===0, badR.length?badR.map(r=>r[0]+' '+pc(r[1],r[2])).join(', '):ST.length+' styles, '+rows.reduce((a,r)=>a+r[2],0)+' bars'); }

  console.log('');
  console.log('4  the profiles');
  { const cw=census('chillwave',24), cwS=Object.keys(cw.snares);
    must('4  chillwave\\u2019s snare is the backbeat', cwS.length>0&&cwS.every(x=>/^4,12/.test(x)), cwS.join(' | ')+' (v1.488: on 8, under every kick)');
    const gS=STYLES['uk garage'].snPat.map(x=>x.join(','));
    must('4  garage\\u2019s third pattern is a pickup', gS.indexOf('4,10,12')<0&&gS.indexOf('4,12,15')>=0, gS.join(' | '));
    let hit=0, n=0; for(let i=0;i<60;i++){ const tr=composeTrack(spec(200+i,'deep reggaeton')); if(!tr.snare) continue; n++; if(tr.kick.some(x=>tr.snare.pat[x])) hit++; }
    must('4  the dembow leaves its kick alone', hit===0&&n>20, hit+' of '+n+' records with a snare on the kick (v1.488: two of its three patterns hit the [0,7,10] kick)'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
