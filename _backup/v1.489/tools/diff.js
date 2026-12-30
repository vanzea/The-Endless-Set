/* How much two renders differ, per section, after matching level bar by bar (v1.453). RAWDIFF=1 skips the level
   match; PERBAR=1 prints every bar. usage: node tools/diff.js a.f32 b.f32 <bpm> "intro:16,groove:20,..." */
const fs=require('fs'); const A=new Float32Array(fs.readFileSync(process.argv[2]).buffer.slice(0)), B=new Float32Array(fs.readFileSync(process.argv[3]).buffer.slice(0));
const bpm=+process.argv[4]||124, secs=(process.argv[5]||'').split(',').filter(Boolean).map(x=>x.split(':')), sr=44100, bar=16*15/bpm, T0=.1;
const n=Math.min(A.length,B.length)/2, nb=Math.floor((n/sr-T0)/bar);
const rows=[]; for(let k=0;k<nb;k++){ const a=Math.floor((T0+k*bar)*sr), e=Math.floor((T0+(k+1)*bar)*sr); let sa=0,sd=0,sab=0,sbb=0; for(let i=a;i<e;i++){ for(let c=0;c<2;c++){ const x=A[2*i+c], y=B[2*i+c]; sa+=x*x; sab+=x*y; sbb+=y*y; } } const g=process.env.RAWDIFF?1:sab/Math.max(1e-20,sbb); for(let i=a;i<e;i++){ for(let c=0;c<2;c++){ const x=A[2*i+c], y=g*B[2*i+c]; sd+=(x-y)*(x-y); } } rows.push(10*Math.log10((sd+1e-20)/(sa+1e-20))); }
let acc=0; const out=[]; for(const [nm,b] of secs){ const L=rows.slice(acc,acc+ +b); out.push(nm+' '+(Math.max(...L)).toFixed(1)+'/'+(L.reduce((z,x)=>z+x,0)/L.length).toFixed(1)); acc+=+b; }
console.log('diff dB rel. A (max/mean per section): '+out.join('   '));
if(process.env.PERBAR) console.log(rows.map((x,i)=>i+':'+x.toFixed(0)).join(' '));
