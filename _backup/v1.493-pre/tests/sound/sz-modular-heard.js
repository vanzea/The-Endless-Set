/* v1.492, LISTENED TO -- THE MODULAR LANE'S FAMILIES, HEARD ("The sounds that the modular tracks uses, are much too
   similar for each track. Could you add more variation in the sounds used?"; asked, the sound and how it plays, clearly
   different and still in style). The modular lab (tools/lib/modular.js) plays the lane of real records of the fifteen
   styles that grow one -- twice, in two processes: as v1.492 plays it, and with MODULAR_VARIETY off, which is v1.491's
   patch -- and describes what it hears (each record's dry voice over two bars, and one strike alone):
     1  the lane sits where the blip's sat: as it plays, all families together within 2.5 dB of the blip of before,
        each family between 7.5 dB under it (a family that strikes hard for its loudness, held to its peaks) and 4 dB
        over, and no family's loudest strikes more than 5 dB over the blip's;
     2  the families sound apart: their centres lie apart in what a strike sounds like (how far over its note its
        energy sits, its flatness and peakiness, how long it falls) and in how the lane sounds (its crest, how much of
        the time it sounds), and the blip family's strike is still the blip's;
     3  records of a style are further apart than they were, every style at least as far, and the styles further
        from each other. */
const {execFile}=require('child_process'), fs=require('fs'), os=require('os'), path=require('path');
const LAB=path.join(__dirname,'..','..','tools','lib','modular.js');
const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
function lab(prelude){ return new Promise((res,rej)=>{ const out=path.join(os.tmpdir(),'endless-modlab-'+process.pid+'-'+Math.random().toString(36).slice(2,9)+'.json');
  execFile(process.execPath,[LAB,out,'12','2',prelude||''],{maxBuffer:16<<20,timeout:600000},(e,so,se)=>{
    try{ if(e) throw new Error('the lab failed: '+String(se||e.message).split('\n').slice(-6).join(' ')); res(JSON.parse(fs.readFileSync(out,'utf8'))); }
    catch(x){ rej(x); } finally{ try{ fs.unlinkSync(out); }catch(x){} } }); }); }
const med=a=>{ const s=a.filter(Number.isFinite).sort((x,y)=>x-y); return s.length?s[s.length>>1]:NaN; };
(async()=>{
  const [on,off]=await Promise.all([lab(''),lab('MODULAR_VARIETY.on=false')]);
  console.log('the modular lane of '+on.length+' records of '+new Set(on.map(r=>r.style)).size+' styles, as v1.492 plays it and with the families off');
  must('0  with the switch off every record plays the blip', off.length===on.length&&off.every(r=>r.fam==='blip'), off.length+' records');

  console.log('');
  console.log('1  the lane where the blip’s sat');
  { const q=(a,p)=>{ const s=a.filter(Number.isFinite).sort((x,y)=>x-y); return s.length?s[Math.floor(p*(s.length-1))]:NaN; };
    const ref=med(off.map(r=>r.lk)), refP9=q(off.map(r=>r.peakDb),.9), F={}; for(const r of on) (F[r.fam]=F[r.fam]||[]).push(r);
    const lv=Object.entries(F).map(([f,R])=>[f,med(R.map(r=>r.lk))-ref,q(R.map(r=>r.peakDb),.9)-refP9]);
    const lo=lv.reduce((a,b)=>b[1]<a[1]?b:a), hi=lv.reduce((a,b)=>b[1]>a[1]?b:a), hot=lv.reduce((a,b)=>b[2]>a[2]?b:a), all9=med(on.map(r=>r.lk))-ref;
    /* the lane as it plays (two bars, dry): the families that strike hard for their loudness sit lower, the ringing ones
       a little higher, and the whole of it where it was */
    must('1  the lane, all families together, within 2.5 dB of where it sat', Math.abs(all9)<=2.5, (all9>=0?'+':'')+all9.toFixed(1)+' dB (the blip of before '+ref.toFixed(1)+' LK over two bars)');
    must('1  ... each family between 7.5 dB under and 4 dB over it', lv.length===10&&lo[1]>=-7.5&&hi[1]<=4, lv.map(([f,d])=>f+' '+(d>=0?'+':'')+d.toFixed(1)).join(', ')+' dB');
    must('1  ... and its loudest strikes (p90) no more than 5 dB over the blip’s', hot[2]<=5, 'the hottest '+hot[0]+', '+(hot[2]>=0?'+':'')+hot[2].toFixed(1)+' dB'); }

  console.log('');
  console.log('2  the families sound apart');
  /* a strike's own sound (how many octaves over its note its energy sits, its flatness and peakiness, how long it falls
     20 dB) and how the lane sounds over two bars (its crest and how much of the time it sounds) */
  const keys=[['hitOver',x=>x],['hitFlat',x=>x],['hitPeaky',x=>x],['hitDecayMs',x=>Math.log2(Math.max(5,x))],['crest',x=>x],['sustain',x=>x]];
  const all=on.concat(off), mu={}, sd={};
  for(const [k,f] of keys){ const v=all.map(r=>f(r[k])).filter(Number.isFinite), m=v.reduce((a,b)=>a+b,0)/v.length; mu[k]=m; sd[k]=Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/v.length)||1; }
  const vec=r=>keys.map(([k,f])=>{ const v=f(r[k]); return Number.isFinite(v)?(v-mu[k])/sd[k]:0; });
  const centre=V=>V[0].map((_,i)=>med(V.map(v=>v[i]))), dist=(a,b)=>Math.sqrt(a.reduce((s,x,i)=>s+(x-b[i])*(x-b[i]),0));
  { const F={}; for(const r of on) (F[r.fam]=F[r.fam]||[]).push(vec(r)); const C={}; for(const [f,V] of Object.entries(F)) C[f]=centre(V);
    const fs9=Object.keys(C); let min=Infinity, pair='', sum=0, n=0;
    for(let i=0;i<fs9.length;i++) for(let j=i+1;j<fs9.length;j++){ const x=dist(C[fs9[i]],C[fs9[j]]); sum+=x; n++; if(x<min){ min=x; pair=fs9[i]+' and '+fs9[j]; } }
    must('2  the families’ centres lie apart', sum/n>=2&&min>=.4, 'a mean '+(sum/n).toFixed(2)+' apart, the closest '+pair+' at '+min.toFixed(2)+' (in standard deviations)');
    const k4=v=>v.slice(0,4), cb=centre(off.map(r=>k4(vec(r)))), Bv=on.filter(r=>r.fam==='blip').map(r=>k4(vec(r))), d9=Bv.length?dist(cb,centre(Bv)):Infinity;
    must('2  ... and the blip family\u2019s strike is still the blip\u2019s', d9<=1.2, d9.toFixed(2)+' from the blip of before (its notes are the new pools\u2019)'); }

  console.log('');
  console.log('3  records of a style further apart');
  { const keys3=keys.concat([['midi',x=>x],['hitsPerBar',x=>Math.log2(1+x)],['pitchSd',x=>x],['period',x=>Math.log2(x)],['dlBeats',x=>Math.log2(x)],['fb',x=>x]]);
    const mu3={}, sd3={}; for(const [k,f] of keys3){ const v=all.map(r=>f(r[k])).filter(Number.isFinite), m=v.reduce((a,b)=>a+b,0)/v.length; mu3[k]=m; sd3[k]=Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/v.length)||1; }
    const v3=r=>keys3.map(([k,f])=>{ const v=f(r[k]); return Number.isFinite(v)?(v-mu3[k])/sd3[k]:0; });
    const within=R=>{ const by={}; for(const r of R) (by[r.style]=by[r.style]||[]).push(v3(r)); const o={}; for(const [st,V] of Object.entries(by)){ let s=0,n=0; for(let i=0;i<V.length;i++) for(let j=i+1;j<V.length;j++){ s+=dist(V[i],V[j]); n++; } o[st]=n?s/n:0; } return o; };
    const between=R=>{ const by={}; for(const r of R) (by[r.style]=by[r.style]||[]).push(v3(r)); const C=Object.values(by).map(V=>V[0].map((_,i)=>V.reduce((s,v)=>s+v[i],0)/V.length)); let s=0,n=0; for(let i=0;i<C.length;i++) for(let j=i+1;j<C.length;j++){ s+=dist(C[i],C[j]); n++; } return s/n; };
    const wa=within(off), wb=within(on), ratios=Object.keys(wa).map(st=>[st,wb[st]/wa[st]]).sort((a,b)=>a[1]-b[1]);
    must('3  the records of a style further apart (11 descriptors, the median style)', med(ratios.map(x=>x[1]))>=1.25, 'x'+med(ratios.map(x=>x[1])).toFixed(2)+' (the least x'+ratios[0][1].toFixed(2)+', '+ratios[0][0]+'; the most x'+ratios[ratios.length-1][1].toFixed(2)+', '+ratios[ratios.length-1][0]+')');
    must('3  ... no style less varied than it was', ratios[0][1]>=.95, ratios.filter(x=>x[1]<1).map(x=>x[0]+' x'+x[1].toFixed(2)).join(', ')||'every style');
    const ba=between(off), bb=between(on);
    must('3  and the styles further from each other', bb>=2*ba, ba.toFixed(2)+' -> '+bb.toFixed(2)+' between the styles’ centres (they all drew from one table)'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
