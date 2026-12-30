/* THE KICK'S VARIETY (v1.486). How different two records' kicks are, and whether a varied kick still sounds like its
   family and its style -- the yardstick for the flavours and the neighbouring families (KICK_VARIETY).
     node tools/kick-variety.js [--per 24] [--off] [--out /tmp/kick-variety.json] [--html index.html]
   1. THE RECORDS. --per records a style, all 53 styles, composed exactly as the set composes them (composeTrack), at
      tempos across the style's range, keys 1-12, energies 1-9, every producer and resident. --off composes them with
      KICK_VARIETY switched off (every record its style's main family, every kick its family's classic), so one build
      measures both sides.
   2. THE SOUND. Each record's base hit (velocity 1, no tone move) is rendered with the engine itself, as the worker
      renders it (OpenKick.render on kickVariantPatch), and measured exactly as tools/kick-lab.js measures it: a 1/3-
      octave spectrum normalised to its own energy and a 5 ms envelope over 900 ms, floored at -45 and -50 dB; punch
      (-12 dB) and ring (-40 dB) times, click (2-10 kHz in the first 15 ms), sub (< 70 Hz), brightness, tail pitch.
   3. HOW DIFFERENT. Two kicks differ by the dB RMS of their spectra and of their envelopes (kick-lab's distance), and
      of their attacks (the spectrum of the first 20 ms):
      every pair of records of one style, a fixed sample of pairs of any two records, and per family.
   4. STILL ITSELF. Each family's classic kicks (no flavour) give it a centre; every kick is ranked by how near its own
      family's centre is among all the families' centres (1 = nearest), and each flavour by how far it moves its
      kicks from that centre, against how far the family's centre sits from the nearest other family's. */
const fs=require('fs'), path=require('path');
const {setupPage}=require('./lib/page.js');
const ARGS=process.argv.slice(2), arg=(k,d)=>{ const i=ARGS.indexOf('--'+k); return (i>=0&&ARGS[i+1]!=null)?ARGS[i+1]:d; };
const ROOT=path.join(__dirname,'..');
const O={per:+arg('per',24), off:ARGS.includes('--off'), out:arg('out',null), html:arg('html',path.join(ROOT,'index.html'))};
const SR=44100, LEN=Math.round(SR*1.5), T0=.05;

/* ---------- the measurement: tools/kick-lab.js's, unchanged ---------- */
function fft(re,im){ const n=re.length;
  for(let i=1,j=0;i<n;i++){ let b=n>>1; for(;j&b;b>>=1) j^=b; j^=b; if(i<j){ let t=re[i]; re[i]=re[j]; re[j]=t; t=im[i]; im[i]=im[j]; im[j]=t; } }
  for(let len=2;len<=n;len<<=1){ const a=-2*Math.PI/len, wr=Math.cos(a), wi=Math.sin(a);
    for(let i=0;i<n;i+=len){ let cr=1,ci=0; for(let j=0;j<len/2;j++){ const ur=re[i+j],ui=im[i+j], k=i+j+len/2, vr=re[k]*cr-im[k]*ci, vi=re[k]*ci+im[k]*cr;
      re[i+j]=ur+vr; im[i+j]=ui+vi; re[k]=ur-vr; im[k]=ui-vi; const nr=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=nr; } } } }
function power(x,a,b,N,hann){ const re=new Float64Array(N), im=new Float64Array(N), L=b-a;
  for(let i=0;i<L&&a+i<x.length;i++){ const w=hann?.5-.5*Math.cos(2*Math.PI*i/(L-1)):1; re[i]=(x[a+i]||0)*w; }
  fft(re,im); const P=new Float64Array(N/2); for(let i=0;i<N/2;i++) P[i]=re[i]*re[i]+im[i]*im[i]; return P; }
function peakHz(P,N,lo,hi){ const df=SR/N; let bi=-1,bv=0; for(let i=Math.ceil(lo/df);i<=Math.floor(hi/df);i++) if(P[i]>bv){ bv=P[i]; bi=i; }
  if(bi<=0) return null; const a=Math.log(P[bi-1]+1e-30), b=Math.log(P[bi]+1e-30), c=Math.log(P[bi+1]+1e-30), den=a-2*b+c, d=den<0?Math.max(-.5,Math.min(.5,(a-c)/(2*den))):0;
  return (bi+d)*df; }
const BANDS=[]; for(let n=-16;n<=11;n++) BANDS.push(1000*Math.pow(2,n/3));   // 25 Hz .. 12.7 kHz
function features(x){
  const on=Math.round(T0*SR), FR=Math.round(.005*SR), NF=180;
  let pk=0; for(let i=0;i<x.length;i++) pk=Math.max(pk,Math.abs(x[i]));
  if(!(pk>1e-6)) return null;
  const env=[]; for(let f=0;f<NF;f++){ let s=0; for(let i=0;i<FR;i++){ const v=x[on+f*FR+i]||0; s+=v*v; } env.push(10*Math.log10(s/FR+1e-20)); }
  const em=Math.max(...env), envN=env.map(v=>Math.max(-50,v-em));
  const last=th=>{ let l=0; for(let f=0;f<NF;f++) if(envN[f]>=th) l=f; return (l+1)*5; };
  const NB=65536, P=power(x,on,Math.min(x.length,on+Math.round(.9*SR)),NB,false), df=SR/NB;
  let tot=0, low=0; const band=BANDS.map(()=>0);
  for(let i=1;i<P.length;i++){ const f=i*df; if(f<20) continue; tot+=P[i]; if(f<70) low+=P[i];
    for(let b=0;b<BANDS.length;b++) if(f>=BANDS[b]*Math.pow(2,-1/6)&&f<BANDS[b]*Math.pow(2,1/6)){ band[b]+=P[i]; break; } }
  const bandDb=band.map(v=>10*Math.log10(v/tot+1e-20)), bmx=Math.max(...bandDb), bandN=bandDb.map(v=>Math.max(bmx-45,v)-bmx);
  const NC=4096, PC=power(x,on,on+Math.round(.015*SR),NC,false); let ck=0; for(let i=1;i<PC.length;i++){ const f=i*SR/NC; if(f>=2000&&f<=10000) ck+=PC[i]; }
  let Etot=0; for(let i=on;i<x.length;i++) Etot+=x[i]*x[i];
  const P50=power(x,on,on+Math.round(.05*SR),8192,true); let cw=0, cs=0; for(let i=1;i<P50.length;i++){ const f=i*SR/8192; if(f<20||f>16000) continue; cw+=P50[i]*f; cs+=P50[i]; }
  const pC=power(x,on+Math.round(.15*SR),on+Math.round(.45*SR),32768,true), late=envN.slice(30,90).some(v=>v>-45);
  /* THE ATTACK (v1.486): the same 1/3-octave shape over the first 20 ms only -- the click, the knock, the snap, which
     the whole-hit spectrum (900 ms, ruled by the body) barely registers */
  const NA=4096, PA=power(x,on,on+Math.round(.02*SR),NA,false), bandA0=BANDS.map(()=>0); let totA=0;
  for(let i=1;i<PA.length;i++){ const f=i*SR/NA; if(f<20) continue; totA+=PA[i]; for(let b=0;b<BANDS.length;b++) if(f>=BANDS[b]*Math.pow(2,-1/6)&&f<BANDS[b]*Math.pow(2,1/6)){ bandA0[b]+=PA[i]; break; } }
  const bandAdb=bandA0.map(v=>10*Math.log10(v/totA+1e-20)), amx=Math.max(...bandAdb), bandA=bandAdb.map(v=>Math.max(amx-45,v)-amx);
  return {t12:last(-12), t40:last(-40), clickDb:10*Math.log10((ck/NC)/Etot+1e-20), lowDb:10*Math.log10(low/tot+1e-20), centroid:cs>0?cw/cs:null, fC:late?peakHz(pC,32768,25,200):null, bandN, envN, bandA};
}
const rmsd=(a,b)=>{ let s=0; for(let i=0;i<a.length;i++){ const d=a[i]-b[i]; s+=d*d; } return Math.sqrt(s/a.length); };
const dist=(A,B)=>({spec:rmsd(A.bandN,B.bandN), env:rmsd(A.envN,B.envN), atk:rmsd(A.bandA,B.bandA)});

const PG=setupPage({html:O.html,root:ROOT,samples:false});
const {js,EMU}=PG; EMU.verbose=false;
global.__KV={O,SR};

/* ---------- the engine side ---------- */
function KICK_VARIETY_PAGE(){
  djLog=function(){}; clog=function(){};
  if(__KV.O.off&&typeof KICK_VARIETY!=='undefined'){ KICK_VARIETY.flavours=false; KICK_VARIETY.near=false; }
  const STY=Object.keys(STYLES), rows=[];
  for(let si=0;si<STY.length;si++){ const style=STY[si], S=STYLES[style], tw=(S&&S.tempo)||[120,130];
    for(let j=0;j<__KV.O.per;j++){
      const u=mulberry32((si*7919+j*104729+11)>>>0)();
      const spec={seed:((si*1000+j)*2654435761+101)>>>0, style, camelot:1+((j*5+si)%12), bpm:Math.round(tw[0]+u*(tw[1]-tw[0])),
        energy:1+((j+si)%9), producerIdx:j%PRODUCERS.length, personaIdx:(j>>1)%PERSONAS.length};
      let tr; try{ tr=composeTrack(spec); }catch(e){ rows.push({style,err:String(e&&e.message||e)}); continue; }
      const K=kickVoiceOf(tr.voice.kick), p=kickVariantPatch(K,1,1,__KV.SR);
      const data=OpenKick.render(p,{velocity:1,sampleRate:__KV.SR,maxDur:kickMaxDur(p)}).data;
      /* the level the bank gives it (kickEntryFrom): the plan's, unless the peak cap holds it under -- in dB against the plan */
      let pk=0; for(let i=0;i<data.length;i++){ const a=Math.abs(data[i]); if(a>pk) pk=a; }
      const lk=kickLoudness(data,__KV.SR), want=Math.pow(10,(kickTarget(K)-lk)/20), norm=Math.min(want,KICK_RENDER.peakCap/Math.max(1e-6,pk));
      rows.push({style,family:K.knock?K.family+' knock':K.family,flavour:K.flavour||'classic',near:!!K.near,deg:K.deg,f1:K.f1,lvlDb:20*Math.log10(norm/want),data});
    } }
  return {rows,styles:STY.length};
}

const t0=Date.now();
const res=eval(js+';('+KICK_VARIETY_PAGE.toString()+')()');
const R=[]; let ERR=0;
for(const r of res.rows){ if(r.err){ ERR++; continue; } const x=new Float32Array(LEN), on=Math.round(T0*SR); for(let i=0;i<r.data.length&&on+i<LEN;i++) x[on+i]=r.data[i];
  const f=features(x); if(!f){ ERR++; continue; } delete r.data; r.f=f; R.push(r); }
const q=(a,p)=>{ const b=a.filter(Number.isFinite).sort((x,y)=>x-y); if(!b.length) return null; const i=(b.length-1)*p, lo=Math.floor(i), hi=Math.ceil(i); return b[lo]+(b[hi]-b[lo])*(i-lo); };
const sum=a=>({p10:q(a,.1),p50:q(a,.5),p90:q(a,.9),n:a.filter(Number.isFinite).length});
const by=key=>{ const o={}; for(const r of R) (o[r[key]]=o[r[key]]||[]).push(r); return o; };
const pairsIn=L=>{ const out=[]; for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++) out.push(dist(L[i].f,L[j].f)); return out; };
const rnd=(()=>{ let s=12345; return ()=>((s=Math.imul(s^(s>>>15),2246822507)+0x9E3779B9|0)>>>0)/4294967296; })();
const anyPairs=[]; for(let t=0;t<6000;t++){ const i=(rnd()*R.length)|0, j=(rnd()*R.length)|0; if(i!==j) anyPairs.push(dist(R[i].f,R[j].f)); }
const STY=by('style'), FAM=by('family'), withinStyle=[], perStyle={};
for(const [s,L] of Object.entries(STY)){ const P=pairsIn(L); withinStyle.push(...P); perStyle[s]={n:L.length,spec:q(P.map(p=>p.spec),.5),env:q(P.map(p=>p.env),.5),atk:q(P.map(p=>p.atk),.5),
  families:L.reduce((a,r)=>(a[r.family]=(a[r.family]||0)+1,a),{}), flavours:L.reduce((a,r)=>(a[r.flavour]=(a[r.flavour]||0)+1,a),{})}; }
/* the families' centres, from their classic kicks (all of them where a family has fewer than four) */
const mean=V=>V[0].map((_,i)=>V.reduce((s,v)=>s+v[i],0)/V.length);
const centre={}; for(const [fm,L] of Object.entries(FAM)){ const C=L.filter(r=>r.flavour==='classic'), U=C.length>=4?C:L; centre[fm]={bandN:mean(U.map(r=>r.f.bandN)),envN:mean(U.map(r=>r.f.envN)),bandA:mean(U.map(r=>r.f.bandA))}; }
const cd=(f,c)=>{ const d=dist(f,c); return Math.hypot(d.spec,d.env); };
const famNames=Object.keys(centre), rank=r=>{ const own=cd(r.f,centre[r.family]); return 1+famNames.filter(fm=>fm!==r.family&&cd(r.f,centre[fm])<own).length; };
for(const r of R){ r.rank=rank(r); r.toOwn=cd(r.f,centre[r.family]); }
const famSep={}; for(const fm of famNames){ famSep[fm]=Math.min(...famNames.filter(x=>x!==fm).map(x=>cd(centre[fm],centre[x]))); }
const FLV={}; for(const r of R){ const k=r.family+' '+r.flavour; (FLV[k]=FLV[k]||[]).push(r); }
const flav=Object.fromEntries(Object.entries(FLV).sort().map(([k,L])=>{ const fm=L[0].family; return [k,{n:L.length,toOwn:q(L.map(r=>r.toOwn),.5),sep:famSep[fm],rankMed:q(L.map(r=>r.rank),.5),rank1:L.filter(r=>r.rank===1).length/L.length,
  t12:q(L.map(r=>r.f.t12),.5),t40:q(L.map(r=>r.f.t40),.5),click:q(L.map(r=>r.f.clickDb),.5),low:q(L.map(r=>r.f.lowDb),.5),cent:q(L.map(r=>r.f.centroid),.5),
  capped:L.filter(r=>r.lvlDb<-.05).length/L.length, lvlMin:Math.min(...L.map(r=>r.lvlDb))}]; }));
const out={version:'v'+((fs.readFileSync(O.html,'utf8').match(/>v(\d+\.\d+)<\/span>/)||[])[1]||'?'), off:O.off, records:R.length, errors:ERR,
  withinStyle:{spec:sum(withinStyle.map(p=>p.spec)),env:sum(withinStyle.map(p=>p.env)),atk:sum(withinStyle.map(p=>p.atk))}, anyTwo:{spec:sum(anyPairs.map(p=>p.spec)),env:sum(anyPairs.map(p=>p.env)),atk:sum(anyPairs.map(p=>p.atk))},
  sound:{t12:sum(R.map(r=>r.f.t12)),t40:sum(R.map(r=>r.f.t40)),click:sum(R.map(r=>r.f.clickDb)),low:sum(R.map(r=>r.f.lowDb)),cent:sum(R.map(r=>r.f.centroid)),tail:sum(R.map(r=>r.f.fC))},
  rank:{own:R.filter(r=>r.rank===1).length/R.length, top3:R.filter(r=>r.rank<=3).length/R.length},
  flavoured:R.filter(r=>r.flavour!=='classic').length/R.length, nearShare:R.filter(r=>r.near).length/R.length,
  perStyle, flavours:flav, seconds:Math.round((Date.now()-t0)/1000)};
if(O.out) fs.writeFileSync(O.out,JSON.stringify(out,(k,v)=>typeof v==='number'?+v.toFixed(3):v,1));
const f=(x,d)=>x==null?'-':(+x).toFixed(d==null?1:d);
console.log('KICK VARIETY  '+out.version+(O.off?'  (KICK_VARIETY off)':'')+'  '+R.length+' records, '+ERR+' errors, '+out.seconds+' s');
console.log('  two records of one style differ by  '+f(out.withinStyle.spec.p50)+' / '+f(out.withinStyle.env.p50)+' / '+f(out.withinStyle.atk.p50)+' dB (spectrum / envelope / attack; p90 '+f(out.withinStyle.spec.p90)+' / '+f(out.withinStyle.env.p90)+' / '+f(out.withinStyle.atk.p90)+')');
console.log('  two records of any style            '+f(out.anyTwo.spec.p50)+' / '+f(out.anyTwo.env.p50)+' / '+f(out.anyTwo.atk.p50)+' dB');
console.log('  flavoured '+f(100*out.flavoured,0)+'%, a neighbouring family '+f(100*out.nearShare,0)+'%; nearest its own family\'s centre '+f(100*out.rank.own,0)+'%, among the nearest three '+f(100*out.rank.top3,0)+'%');
console.log('  punch '+f(out.sound.t12.p10,0)+'-'+f(out.sound.t12.p90,0)+' ms, ring '+f(out.sound.t40.p10,0)+'-'+f(out.sound.t40.p90,0)+' ms, click '+f(out.sound.click.p10)+' to '+f(out.sound.click.p90)+' dB, brightness '+f(out.sound.cent.p10,0)+'-'+f(out.sound.cent.p90,0)+' Hz (middle 80%)');
console.log('STYLES (median within-style distance, spectrum / envelope / attack)');
for(const [s,v] of Object.entries(perStyle)) console.log('  '+s.padEnd(20)+f(v.spec).padStart(6)+f(v.env).padStart(6)+f(v.atk).padStart(6)+'   '+Object.entries(v.families).map(([k,n])=>k+' '+n).join(', ')+' | '+Object.entries(v.flavours).map(([k,n])=>k+' '+n).join(', '));
console.log('FLAVOURS (n, distance to own family centre / family\'s nearest other, median rank, punch/ring ms, click dB, sub dB, brightness Hz)');
for(const [k,v] of Object.entries(flav)) console.log('  '+k.padEnd(26)+String(v.n).padStart(4)+f(v.toOwn).padStart(7)+' /'+f(v.sep).padStart(5)+'  rank '+f(v.rankMed,0).padStart(2)+' ('+f(100*v.rank1,0)+'% own)  '+f(v.t12,0)+'/'+f(v.t40,0)+'  '+f(v.click)+'  '+f(v.low)+'  '+f(v.cent,0)+(v.capped>0?'  at the peak cap '+f(100*v.capped,0)+'% (to '+f(v.lvlMin)+' dB)':''));
