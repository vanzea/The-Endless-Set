const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.496 -- WHAT A RECORD ASKS OF THE BROWSER, CHROME TAKES. Since v1.496 the emulator refuses what Chrome refuses
   (tools/wa2.js, WHAT CHROME REFUSES, REFUSED; tests/er-the-emulator-refuses.js), so a render now hears what a voice
   that asks for something Chrome will not do would sound like in Chrome -- nothing -- and counts it. One record of every
   style, with the sample library, four bars of it: the odd styles their first four (the intro's reveal, the bed, the
   voice), the even ones from bar 32 (the body). Each:
     1  is rendered without a call the emulator refused (v1.495 counted none: it took everything);
     2  and without a failure the engine caught and swallowed.
   The engine passed this when it was written: the suites' strict mock (v1.490) had already found and fixed what it
   could see, and the renders, which play every voice through its real chain, found nothing more. */
const P=(l,v)=>console.log('  '+String(l).padEnd(56)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const STY=['dub techno','deep minimal','tech house','electro breaks','acid','IDM','ambient techno','filter house','trance','hard techno','detroit electro','uk garage','dubstep 140','drum & bass','amapiano','afro house','psytrance','footwork','rave hardcore','minimal 909','hypnagogic techno','wizard techno','micro house','big room techno','chillwave','night bus','hypnotic techno','emotive breaks','downtempo','dark electro','drill n bass','jazz electronic','soul house','progressive rave','rominimal','lo-fi house','gqom','hyperpop','bassline','pop ambient','rubber techno','jersey club','robot pop','progressive house','bass pop','EBM','deep reggaeton','uplifting trance','festival EDM','electronica','organic beats','raster','braindance','deep house'];
const S9=i=>((i*2654435761+77)>>>0);
(async()=>{
  const rows=[];
  for(let k=0;k<STY.length;k+=3){ const batch=STY.slice(k,k+3).map((st,j)=>{ const i=k+j; return {st,job:{spec:{seed:S9(i+1),style:st,camelot:1+(i%12),energy:5},start:i%2?0:32,bars:4,samples:true}}; });
    const rs=await Promise.all(batch.map(b=>render(b.job).catch(e=>({err:String(e&&e.message||e)}))));
    rs.forEach((r,j)=>rows.push({st:batch[j].st,r})); }
  const failed=rows.filter(x=>x.r.err), done=rows.filter(x=>!x.r.err);
  const refused=done.filter(x=>!(x.r.refused&&x.r.refused.n===0)), swallowed=done.filter(x=>Object.keys((x.r.caught&&x.r.caught.swallowed)||{}).length);
  console.log(rows.length+' records, one of every style, four bars each, with the sample library');
  must('0  every render finished', failed.length===0, failed.length?failed.map(x=>x.st+': '+x.r.err.slice(0,80)).join('; '):rows.length+' of '+rows.length);
  const said=x=>x.r.refused?Object.entries(x.r.refused.seen).map(([k,v])=>k.slice(0,90)+' x'+v).join('; '):'no report (v1.495: the emulator kept none)';
  must('1  no call the emulator refused, as Chrome refuses it', refused.length===0, refused.length?refused.length+' record(s): '+refused.slice(0,3).map(x=>x.st+': '+said(x)).join(' | '):'0 calls in '+done.length+' records');
  must('2  and no failure the engine swallowed', swallowed.length===0, swallowed.length?swallowed.slice(0,3).map(x=>x.st+': '+Object.keys(x.r.caught.swallowed).join(', ')).join(' | '):'none');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
