const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
const {integrated}=require('../../tools/lib/loudness.js');
const H=require('../lib/harness.js'); H.setup();
/* v1.497 -- THE TRIM MEASURED AT THE FIRST PEAK, HEARD (AUTO_GAIN_MEASURE; review-v1.488.md, S3). Eight records of eight
   styles, each measured as the page measures it: its first peak (autoGainMeasureJob: from the peak's first bar, up to
   sixteen bars) heard at the trim its estimate gives it, by the page's own meter (lufsIntegrated) and the
   calibration's (tools/lib/loudness.js); heard again, if it is more than AUTO_GAIN_MEASURE.tol off, at the trim the
   master's typical slope asks for, and once more if that has not crossed the target and is still off; trimmed through
   the slope between two hearings (autoGainSolveDb) -- and rendered at that trim to hear where it lands.
     1  the two meters agree on real records, and every render played at the trim it was given;
     2  the estimate misses the target as the calibration says it does (about 1 LU rms) -- what there is to correct;
     3  the master gives less than the trim: between the first two hearings, 0.2-1 LU of output a dB (why one step at
        face value is not enough), and most records need no more than two;
     4  the measured trim lands every record the trim can reach within a quarter of an LU of the target, and the eight
        within a tenth rms; a record past the trim's -6..+3 dB stops at its limit, nearer than it was.
   Fails on v1.496, which has no measured trim (autoGainMeasureJob and the rest do not exist). */
const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const ALL=['tech house','deep minimal','dub techno','trance','drum & bass','amapiano','hard techno','uk garage'];
/* TA_PART=1 or 2: half of them (four records, about 90 s instead of about 160) -- the whole is the suite */
const STY=process.env.TA_PART==='1'?ALL.slice(0,4):process.env.TA_PART==='2'?ALL.slice(4):ALL;
const recs=[], OUT={}; let TARGET=null, LIM=null;
(0,eval)(H.app().js+`;(function(STY,recs,out,ALL){ djLog=function(){}; clog=function(){};
  STY.forEach((st)=>{ const k=ALL.indexOf(st), S=STYLES[st], spec={seed:((k*2654435761+505)>>>0)%2147483647,style:st,camelot:1+((k*7)%12),bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:4+(k%5),producerIdx:k%5,personaIdx:k%4};
    const tr=composeTrack(spec), J=autoGainMeasureJob(tr);
    recs.push({spec,style:st,name:tr.name,start:J.startBar,bars:J.bars,atDb:20*Math.log10(tr.gainTrim||1),solve:H=>autoGainSolveDb(H),bracketed:H=>autoGainBracketed(H),meter:(L,R)=>lufsIntegrated(L,R,44100)}); });
  out.target=AUTO_GAIN.target; out.lim=AUTO_GAIN.trimDb.slice(); out.tol=AUTO_GAIN_MEASURE.tol; out.passes=AUTO_GAIN_MEASURE.passes; })`)(STY,recs,OUT,ALL);
TARGET=OUT.target; LIM=OUT.lim; const TOL=OUT.tol, PASSES=OUT.passes;
const pool=async(items,fn,k)=>{ const out=[]; let i=0; await Promise.all([...Array(k)].map(async()=>{ while(i<items.length){ const j=i++; out[j]=await fn(items[j],j); } })); return out; };
const rms=a=>Math.sqrt(a.reduce((p,q)=>p+q*q,0)/Math.max(1,a.length));
(async()=>{
  const n0=Math.floor(.1*44100), T0=Date.now(), dB=x=>20*Math.log10(x);
  const at=(r,gDb)=>render({spec:r.spec,start:r.start,bars:r.bars,prelude:(gDb!=null?'tr.gainTrim='+Math.pow(10,gDb/20)+';':'')+'globalThis.__DIAG={trim:tr.gainTrim};'});
  const hear=x=>({L:integrated(x.left.subarray(n0),x.right.subarray(n0),44100), at:dB((x.diag&&x.diag.trim)||1), x});
  /* the hearings, as autoGainRun takes them: at the estimate; then, while a record is off and not bracketed, at the trim
     the hearings so far ask for -- every record of a round rendered together */
  (await pool(recs,r=>at(r,null),4)).forEach((x,i)=>{ const r=recs[i], h=hear(x); r.H=[{L:h.L,at:h.at}]; r.L1p=r.meter(x.left.subarray(n0),x.right.subarray(n0)); r.asked=[r.atDb];
    r.done=Math.abs(TARGET-h.L)<=TOL; });
  for(let k=1;k<PASSES;k++){
    const go=recs.filter(r=>!r.done).map(r=>({r,g:r.solve(r.H)})).filter(o=>{ if(o.r.H.some(h=>Math.abs(h.at-o.g)<.05)){ o.r.done=true; return false; } return true; });
    if(!go.length) break;
    (await pool(go,o=>at(o.r,o.g),4)).forEach((x,i)=>{ const {r,g}=go[i], h=hear(x); r.H.push({L:h.L,at:h.at}); r.asked.push(g);
      if(Math.abs(TARGET-h.L)<=TOL||r.bracketed(r.H)) r.done=true; });
  }
  for(const r of recs){ r.db=r.solve(r.H); r.clamped=r.db<=LIM[0]+1e-9||r.db>=LIM[1]-1e-9; r.p1=r.H[0]; r.p2=r.H[1]||null; r.slope=r.p2?(r.p2.L-r.p1.L)/(r.p2.at-r.p1.at):null; }
  /* and where the measured trim lands */
  (await pool(recs,r=>at(r,r.db),4)).forEach((x,i)=>{ const r=recs[i], h=hear(x); r.L3=h.L; r.at3=h.at; });
  const N=recs.reduce((a,r)=>a+r.H.length+1,0);
  console.log(recs.length+' first peaks, sixteen bars each where the peak is that long ('+N+' renders, '+((Date.now()-T0)/1000).toFixed(0)+' s)');
  const sg=x=>(x>=0?'+':'')+x.toFixed(2);
  for(const r of recs) console.log('    '+r.style.padEnd(13)+' bars '+String(r.start).padStart(3)+'-'+String(r.start+r.bars-1).padEnd(4)+' heard '+r.H.map(h=>'at '+sg(h.at)+' dB '+sg(h.L-TARGET)).join(', then ')+' LU'+
    '   ->  '+sg(r.db)+' dB: '+sg(r.L3-TARGET)+' LU'+(r.clamped?'  [the trim\u2019s limit]':''));
  console.log('');
  const dm=Math.max(...recs.map(r=>Math.abs(r.L1p-r.p1.L)));
  must('1  the page\u2019s meter is the calibration\u2019s on real records', dm<.002, 'they differ by at most '+dm.toFixed(4)+' LU');
  must('1  ...and every render played at the trim it was given', recs.every(r=>Math.abs(r.p1.at-r.atDb)<1e-6&&r.H.every((h,i)=>Math.abs(h.at-r.asked[i])<1e-6)&&Math.abs(r.at3-r.db)<1e-6), 'the estimate as composed, each hearing\u2019s trim, the measured trim');
  const e1=rms(recs.map(r=>r.p1.L-TARGET));
  must('2  the estimate misses the target by about an LU rms', e1>.4&&e1<2.5, e1.toFixed(2)+' LU rms (the calibration: 1.1 on its own records)');
  const sl=recs.filter(r=>r.slope!=null).map(r=>r.slope);
  must('3  the master gives less than the trim: 0.2-1 LU a dB', sl.length>=Math.min(3,recs.length-1)&&sl.every(x=>x>.2&&x<1), sl.map(x=>x.toFixed(2)).join(', '));
  const nH=recs.map(r=>r.H.length);
  must('3  ...and most records are heard no more than twice', nH.filter(n=>n<=2).length>=recs.length-2&&nH.every(n=>n<=PASSES), nH.join(', ')+' hearing(s)');
  const free=recs.filter(r=>!r.clamped), e3=rms(free.map(r=>r.L3-TARGET)), w3=Math.max(...free.map(r=>Math.abs(r.L3-TARGET)));
  must('4  the measured trim: every record within 0.25 LU of the target', free.length>=recs.length-2&&w3<=.25, 'at most '+w3.toFixed(3)+' LU off, '+free.length+' of '+recs.length+' within the trim\u2019s reach');
  must('4  ...and within a tenth rms', e3<=.1, e3.toFixed(3)+' LU rms, from '+e1.toFixed(2));
  for(const r of recs.filter(r=>r.clamped)) must('4  a record past the trim\u2019s reach stops at its limit, nearer', Math.abs(r.L3-TARGET)<Math.abs(r.p1.L-TARGET), r.style+': '+sg(r.p1.L-TARGET)+' -> '+sg(r.L3-TARGET)+' LU at '+sg(r.db)+' dB');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });
