require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
global.vm=require('vm');
/* v1.490 -- A DRIVEN KICK DOES NOT ALIAS (review-v1.488.md, H19). OpenKick's shapers (the fold, the square, the
   saturator) ran at the output rate, and a folded or clipped body has harmonics far past 22 kHz that fold back into
   the band: on the driven, hardcore and big room families the energy folded into 10-15 kHz sat 16 dB under the kick's
   own content there, into 15-20 kHz 7 dB under. The app now renders a patch whose shapers work at twice the rate and
   decimates it (kickOsFactor, kickOsPatch, kickDecimate), around the engine, which stays as delivered.
     1  the energy the engine's render folds into 10-15 and 15-20 kHz -- read off 32x renders of each record's patch,
        noise layers off, at the rate the engine renders that patch at -- is 25 and 18 dB under the kick's own (6
        records of each family);
     2  and the kick is the kick it was below its top octave: the engine's hit against a render at the output rate,
        30-300 Hz and 300 Hz-3 kHz within 0.2 dB, 3-8 kHz within 1.5;
     3  a patch whose shapers are idle, or that has a part the engine runs per sample (a shell, the bit reducer), is
        rendered at the output rate, sample for sample as before;
     4  the render worker renders exactly what the page renders, an oversampled hit included. */
eval(js+`;(function(){
  AC=new Ctx(); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(62)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const SR=44100, UP=32, RR=SR*UP;
  const fft=(x,n,rr)=>{ const re=new Float64Array(n), im=new Float64Array(n); for(let i=0;i<n;i++) re[i]=(x[i]||0)*(.5-.5*Math.cos(2*Math.PI*i/(n-1)));
    for(let i=1,j=0;i<n;i++){ let b=n>>1; for(;j&b;b>>=1) j^=b; j^=b; if(i<j){ let t=re[i]; re[i]=re[j]; re[j]=t; } }
    for(let len=2;len<=n;len<<=1){ const ang=-2*Math.PI/len, wr=Math.cos(ang), wi=Math.sin(ang); for(let i=0;i<n;i+=len){ let cr=1,ci=0; for(let k=0;k<len/2;k++){ const ar=re[i+k],ai=im[i+k],br=re[i+k+len/2]*cr-im[i+k+len/2]*ci,bi=re[i+k+len/2]*ci+im[i+k+len/2]*cr; re[i+k]=ar+br; im[i+k]=ai+bi; re[i+k+len/2]=ar-br; im[i+k+len/2]=ai-bi; const nr=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=nr; } } }
    const Q=new Float64Array(n/2); for(let k=0;k<n/2;k++) Q[k]=re[k]*re[k]+im[k]*im[k]; return Q; };
  const band=(Q,n,rr,f1,f2)=>{ let s=0; for(let k=Math.max(0,Math.ceil(f1*n/rr));k<=Math.min(Q.length-1,Math.floor(f2*n/rr));k++) s+=Q[k]; return s; };
  /* what a render at rate R folds into [lo, hi]: every band of the 32x render that lands there */
  const folded=(Q,n,R,lo,hi)=>{ let s=0; for(let m=1;m*R-hi<RR/2;m++){ s+=band(Q,n,RR,m*R-hi,m*R-lo); s+=band(Q,n,RR,m*R+lo,m*R+hi); } return s; };
  const dB=(a,b)=>10*Math.log10(Math.max(1e-30,a)/Math.max(1e-30,b));
  const ST=Object.keys(STYLES), fams={driven:[],hardcore:[],big:[],dub:[],deep:[],acoustic:[],lofi:[]};
  for(let i=0;i<9000;i++){ let t; try{ t=composeTrack({seed:(i*2654435761+11)>>>0,style:ST[i%ST.length],camelot:1+(i%12),bpm:128,energy:3+(i%6)}); }catch(e){ continue; }
    const K=t.voice&&t.voice.kick; if(K&&K.patch&&fams[K.family]&&fams[K.family].length<6) fams[K.family].push(K); }
  const rate=p=>typeof kickOsFactor==='function'?kickOsFactor(p):1;

  console.log('1  the energy folded back into the top of the band');
  for(const f of ['driven','hardcore','big']){ const a=[], b=[]; let n9=0;
    for(const K of fams[f]){ const p=kickVariantPatch(K,1,1,SR), q=Object.assign({},p,{n1_level:0,n2_level:0});
      const x=OpenKick.render(q,{velocity:1,sampleRate:RR,maxDur:.25}).data, n=1<<Math.floor(Math.log2(x.length)), Q=fft(x,n,RR), R=SR*rate(p);
      a.push(dB(folded(Q,n,R,10000,15000),band(Q,n,RR,10000,15000))); b.push(dB(folded(Q,n,R,15000,20000),band(Q,n,RR,15000,20000))); n9++; }
    const mx=v=>Math.max(...v);
    must('1  '+f+': 10-15 kHz, 25 dB under its own; 15-20 kHz, 18', n9>=4&&mx(a)<=-25&&mx(b)<=-18, n9+' records, at worst '+mx(a).toFixed(1)+' and '+mx(b).toFixed(1)+' dB (wave 1: -16 and -7)'); }

  console.log('');
  console.log('2  the same kick below its top octave');
  { const off=[0,0,0]; let n9=0;
    for(const f of ['driven','hardcore','big']) for(const K of fams[f]){ const p=kickVariantPatch(K,1,1,SR), e=kickRenderData(K,1,1,SR), o=OpenKick.render(p,{velocity:1,sampleRate:SR,maxDur:kickMaxDur(p)}).data;
      const m=Math.min(16384,1<<Math.floor(Math.log2(Math.min(e.length,o.length)))), Qe=fft(e,m,SR), Qo=fft(o,m,SR);
      [[30,300],[300,3000],[3000,8000]].forEach(([lo,hi],i)=>{ off[i]=Math.max(off[i],Math.abs(dB(band(Qe,m,SR,lo,hi),band(Qo,m,SR,lo,hi)))); }); n9++; }
    must('2  30-300 Hz and 300 Hz-3 kHz within 0.2 dB, 3-8 kHz within 1.5', off[0]<=.2&&off[1]<=.2&&off[2]<=1.5, n9+' hits: at most '+off.map(x=>x.toFixed(2)).join(', ')+' dB'); }

  console.log('');
  console.log('3  what was not shaped renders as it did');
  { let n9=0, same=0; const out=[];
    for(const f of ['dub','deep','acoustic','lofi']) for(const K of fams[f]){ const p=kickVariantPatch(K,1,1,SR); n9++;
      const e=kickRenderData(K,1,1,SR), o=OpenKick.render(p,{velocity:1,sampleRate:SR,maxDur:kickMaxDur(p)}).data;
      if(e.length===o.length&&e.every((x,i)=>x===o[i])) same++; else if(out.length<3) out.push(f); }
    must('3  idle shapers, a shell, the bit reducer: at the output rate', n9>=12&&same===n9, same+' of '+n9+' sample for sample'+(out.length?' (not: '+out.join(', ')+')':'')); }

  console.log('');
  console.log('4  the render worker renders what the page renders');
  { let SRC=null, posted=null; const W0=global.Worker, B0=global.Blob, U0=global.URL;
    global.Blob=function(parts){ this.src=parts.join(''); }; global.URL={createObjectURL:b=>{ SRC=b.src; return 'blob:kick'; }};
    global.Worker=function(u){ this.postMessage=m=>{ posted=m; }; this.terminate=()=>{}; };
    KICK_WORK.ok=null; KICK_WORK.w=null;
    const K=fams.driven[0], key=kickKey(K,SR); kickPost(K,SR,key,1,1,null);
    let got=null; try{ const box={postMessage:m=>{ got=m; }}; vm.runInNewContext(SRC,box); box.onmessage({data:posted}); }catch(e){ got={err:String(e&&e.message||e)}; }
    const here=kickRenderData(K,1,1,SR), same=!!(got&&got.data&&got.data.length===here.length&&Array.prototype.every.call(here,(x,i)=>x===got.data[i]));
    must('4  a driven hit, from the worker: the page\\u2019s own', same, got&&got.err?got.err:(same?here.length+' samples, sample for sample'+(posted&&posted.os>1?', rendered at '+posted.os+'x':''):'they differ'));
    global.Worker=W0; global.Blob=B0; global.URL=U0; KICK_WORK.ok=false; KICK_WORK.w=null; KICK_WORK.jobs.clear(); KICK_WORK.pending.clear(); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
