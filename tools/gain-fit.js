/* THE AUTO-GAIN'S CONSTANTS, FITTED (v1.489). For a set of records the first peak (autoGainSection; 16 bars) is
   rendered on the Web Audio emulator at the trim it plays at, measured as gated integrated loudness
   (tools/lib/loudness.js) and the trim's dB taken back off (v1.490; it was rendered at unity trim),
   the estimate's terms are read off the record (autoGainFeatures: the kick and bass term, the dense and airy masters,
   the saturator, the tilt, the padded bass, the punch and glue masters), and the constants are fitted by least
   squares: AUTO_GAIN.out490 since v1.490 (AUTO_GAIN.out is v1.489's, kept for AUTO_GAIN_REFIT off). It prints the
   constants to paste into the engine, the fit's error, and the error left out style by style.
     node tools/gain-fit.js [n per style] [salt] [styles, comma-separated] [parallel]
     DUMP=<file> node tools/gain-fit.js ...      also writes the records measured (terms and loudness) to <file>
     node tools/gain-fit.js --fit <file> <file>  fits on records measured before, in several runs
     CACHE=<file> node tools/gain-fit.js ...    keeps every record as it is measured and skips those it has (v1.490): a long
                                                fit runs in pieces, each under a time limit, and --fit <file> fits the lot
   Each record plays at its own trim, which comes off the measurement (v1.490; UNITY=1 measures at unity, as before).
   One render per process, one at a time by default (about 10 s each; the shared machine's rule, v1.490 -- it was three).
   ENDLESS_HTML=<path> fits another build. */
const path=require('path'), ROOT=path.join(__dirname,'..');
const {render}=require(path.join(ROOT,'tests','sound','lib','render.js'));
const {integrated}=require(path.join(__dirname,'lib','loudness.js'));
const FIT=process.argv[2]==='--fit', N=FIT?0:+(process.argv[2]||2), SALT=FIT?0:+(process.argv[3]||505), PAR=FIT?1:+(process.argv[5]||1);
const STY=((FIT?'':process.argv[4])||'dub techno,tech house,deep minimal,ambient techno,trance,drum & bass,downtempo,amapiano,hard techno,uk garage,acid,afro house,psytrance,lo-fi house').split(',');
const H=require(path.join(ROOT,'tests','lib','harness.js')); H.setup();
const recs=[];
(0,eval)(H.app().js+`;(function(STY,N,SALT,recs){ djLog=function(){}; clog=function(){};
  let k=0; for(let j=0;j<N;j++) for(const st of STY){ k++; const S=STYLES[st]; if(!S) continue;
    const spec={seed:((k*2654435761+SALT)>>>0)%2147483647,style:st,camelot:1+((k*7)%12),bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:4+(k%5),producerIdx:k%5,personaIdx:k%4};
    const tr=composeTrack(spec), P=autoGainSection(tr);
    recs.push({spec,style:st,start:P.at,bars:Math.min(16,P.sec.b),F:autoGainFeatures(tr),est:autoGainLoudness(tr),trim:20*Math.log10(tr.gainTrim||1),out:AUTO_GAIN.out}); }
})`)(STY,N,SALT,recs);
const SR=44100, KEYS=['low','dense','airy','sat','tilt','bassPad','punch','glue'];   // punch and glue: v1.490
/* least squares by the normal equations, Gaussian elimination with partial pivoting */
function lsq(X,y){ const n=X[0].length, A=[...Array(n)].map(()=>new Array(n+1).fill(0));
  for(let r=0;r<X.length;r++) for(let i=0;i<n;i++){ for(let j=0;j<n;j++) A[i][j]+=X[r][i]*X[r][j]; A[i][n]+=X[r][i]*y[r]; }
  for(let i=0;i<n;i++) A[i][i]+=1e-6;   // a whisper of ridge: a term no record moves stays at 0
  for(let c=0;c<n;c++){ let p=c; for(let r=c+1;r<n;r++) if(Math.abs(A[r][c])>Math.abs(A[p][c])) p=r; [A[c],A[p]]=[A[p],A[c]];
    for(let r=0;r<n;r++) if(r!==c){ const f=A[r][c]/A[c][c]; for(let j=c;j<=n;j++) A[r][j]-=f*A[c][j]; } }
  return A.map((row,i)=>row[n]/row[i]); }
const row=F=>[1].concat(KEYS.map(k=>F[k]));
(async()=>{
  if(FIT){ recs.length=0; for(const f of process.argv.slice(3)) for(const r of JSON.parse(require('fs').readFileSync(f,'utf8'))) recs.push(r); }
  /* the cache (v1.490): one JSON line per record measured, keyed by its commission */
  const fs=require('fs'), CF=process.env.CACHE, key=r=>r.style+'|'+r.spec.seed, have=new Map();
  if(!FIT&&CF&&fs.existsSync(CF)) for(const l of fs.readFileSync(CF,'utf8').split('\n')) if(l.trim()){ const c=JSON.parse(l); have.set(c.key,c.L); }
  if(!FIT) for(const r of recs) if(have.has(key(r))) r.L=have.get(key(r));
  let next=FIT?recs.length:0; await Promise.all([...Array(PAR)].map(async()=>{ while(next<recs.length){ const r=recs[next++]; if(Number.isFinite(r.L)) continue;
    /* AT THE TRIM IT PLAYS AT, THE TRIM TAKEN BACK (v1.490). Measured at unity, a loud record went into the master's glue
       and output limiter, where at its own trim it does not: its estimate learned a compressed level, and the loud styles
       kept too little trim. The record now plays at the trim the engine gives it, and the trim's dB come off the
       measurement (the trim sits after the record's chain, so they are exact there); UNITY=1 measures as before. */
    const U=!!process.env.UNITY, x=await render(Object.assign({kind:'song',spec:r.spec,start:r.start,bars:r.bars},U?{prelude:'tr.gainTrim=1;'}:{})); const n0=Math.floor(.1*SR);
    r.L=integrated(x.left.subarray(n0),x.right.subarray(n0),SR)-(U?0:r.trim); if(CF) fs.appendFileSync(CF,JSON.stringify({key:key(r),L:r.L})+'\n');
    console.log(r.style.padEnd(18)+' measured '+r.L.toFixed(2)+'  estimate '+r.est.toFixed(2)+'  low '+r.F.low.toFixed(2)); } }));
  const ok=recs.filter(r=>Number.isFinite(r.L)&&r.L>-40);
  if(process.env.DUMP) require('fs').writeFileSync(process.env.DUMP,JSON.stringify(ok.map(r=>({style:r.style,F:r.F,L:r.L,est:r.est}))));
  const b=lsq(ok.map(r=>row(r.F)),ok.map(r=>r.L)), pred=F=>row(F).reduce((a,v,i)=>a+v*b[i],0);
  const rms=a=>Math.sqrt(a.reduce((p,q)=>p+q*q,0)/Math.max(1,a.length));
  console.log('\n'+ok.length+' records');
  console.log('  the engine\'s constants:  rms error '+rms(ok.map(r=>r.est-r.L)).toFixed(2)+' LU, mean '+(ok.reduce((a,r)=>a+r.est-r.L,0)/ok.length).toFixed(2));
  console.log('  fitted:                  rms error '+rms(ok.map(r=>pred(r.F)-r.L)).toFixed(2)+' LU');
  const loo=[]; for(const st of [...new Set(ok.map(r=>r.style))]){ const tr=ok.filter(r=>r.style!==st), te=ok.filter(r=>r.style===st); if(!te.length||tr.length<8) continue;
    const bb=lsq(tr.map(r=>row(r.F)),tr.map(r=>r.L)); for(const r of te) loo.push(row(r.F).reduce((a,v,i)=>a+v*bb[i],0)-r.L); }
  console.log('  a style left out:        rms error '+rms(loo).toFixed(2)+' LU');
  console.log('  out490:{c:'+b[0].toFixed(3)+','+KEYS.map((k,i)=>k+':'+b[i+1].toFixed(3)).join(',')+'}');
  const L=ok.map(r=>r.L), m=L.reduce((a,b2)=>a+b2,0)/L.length; console.log('  the unity first peaks: mean '+m.toFixed(2)+' LUFS, SD '+Math.sqrt(L.reduce((a,x)=>a+(x-m)**2,0)/L.length).toFixed(2)+' LU');
  process.exit(0);
})().catch(e=>{ console.error('FAILED',e&&e.stack||e); process.exit(1); });
