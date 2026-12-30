/* THE KICK LAB (v1.465, rewritten for the OpenKick kick at v1.466). What the kick engine actually plays, measured --
   the numbers behind kick-drum-engine.md, and the yardstick for tuning it: run it before and after a change.
     node tools/kick-lab.js [--records 1272] [--out /tmp/kick-lab.json] [--html index.html]
   1. THE PATCHES. N records are composed exactly as the set composes them (composeTrack: the composer, then the music
      layer with the producer's lean and the low-end relationship), styles in turn, keys 1-12, energies 1-9, every
      producer, each style at its middle tempo. Per record: the kick voice the scheduler reads (family, patch, the
      degree it is tuned to), the rumble, the low-end relationship, the velocity of every kick hit the planner writes
      over the whole record, and the KICK TONE segment move bar by bar.
   2. THE SOUND. Every record's kick is rendered alone on the Web Audio emulator (tools/wa2.js), one hit at velocity 1,
      through playKick itself, and measured: its pitch at the start, middle and tail, how long it punches (to -12 dB)
      and rings (to -40 dB), how much click and how much sub it has, its brightness, its 1/3-octave spectrum and its
      envelope, its level (LK, as the level lab reads it). The kick samples in samples/kits are measured the same
      way, raw, as the yardstick of what a library of kicks spans; and each record's kick is rendered again with the
      sample layer the browser adds when a kit is bound (playKitKick, at the record's own kit level).
   3. HOW DIFFERENT. Two kicks are compared by their spectral shape (1/3-octave bands, each kick normalised to its own
      energy, dB RMS over the bands, floored 45 dB under the loudest band) and their envelope (dB RMS over 5 ms frames,
      0-900 ms, floored at -50 dB): two records, two of one style, of one family, of one producer, with the kit layer,
      before the music layer (the composer's patch, without the producer's lean and the log drum's knock), two library
      samples (and two from one kit), and what a KICK TONE move or half velocity does to a record.
   4. WHAT EACH KNOB DOES. The default kick (KICK_DEFAULT_VOICE, a 909) is swept one OpenKick parameter at a time; the
      rumble is rendered as the deck builds it (deckRumble) under two bars of four-to-the-floor at 130 BPM, at the
      amounts and ceilings the styles use, and reported in dB under the kick.
   One render job per process (tools/lib/page.js). No samples are loaded into the page itself: the kick parameters do
   not depend on them, and the kit files are read and decoded here. */
const fs=require('fs'), path=require('path');
const {setupPage}=require('./lib/page.js');
const ARGS=process.argv.slice(2), arg=(k,d)=>{ const i=ARGS.indexOf('--'+k); return (i>=0&&ARGS[i+1]!=null)?ARGS[i+1]:d; };
const ROOT=path.join(__dirname,'..');
const O={records:+arg('records',1272), out:arg('out',null), html:arg('html',path.join(ROOT,'index.html')), seed:1876013465};
const SR=44100, LEN=Math.round(SR*1.5), T0=.05;

/* ---------- signal measurement ---------- */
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
  const on=Math.round(T0*SR), FR=Math.round(.005*SR), NF=180;   // 900 ms of envelope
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
  const NC=4096, PC=power(x,on,on+Math.round(.015*SR),NC,false); let ck=0, all=0; for(let i=1;i<PC.length;i++){ const f=i*SR/NC; all+=PC[i]; if(f>=2000&&f<=10000) ck+=PC[i]; }
  const Etot=(()=>{ let s=0; for(let i=on;i<x.length;i++) s+=x[i]*x[i]; return s; })();
  const Eck=ck/NC;   // Parseval: the 2-10 kHz part of the first 15 ms, as energy
  const P50=power(x,on,on+Math.round(.05*SR),8192,true); let cw=0, cs=0; for(let i=1;i<P50.length;i++){ const f=i*SR/8192; if(f<20||f>16000) continue; cw+=P50[i]*f; cs+=P50[i]; }
  const pA=power(x,on,on+Math.round(.025*SR),32768,true), pB=power(x,on+Math.round(.06*SR),on+Math.round(.16*SR),32768,true), pC=power(x,on+Math.round(.15*SR),on+Math.round(.45*SR),32768,true);
  const late=envN.slice(30,90).some(v=>v>-45);   // a tail worth a pitch: something above -45 dB between 150 and 450 ms
  return {E:Etot, pkDb:20*Math.log10(pk), t12:last(-12), t20:last(-20), t40:last(-40), clickDb:10*Math.log10(Eck/Etot+1e-20), lowDb:10*Math.log10(low/tot+1e-20),
    centroid:cs>0?cw/cs:null, fA:peakHz(pA,32768,40,400), fB:peakHz(pB,32768,30,250), fC:late?peakHz(pC,32768,25,200):null, bandN, envN};
}
const rmsd=(a,b)=>{ let s=0; for(let i=0;i<a.length;i++){ const d=a[i]-b[i]; s+=d*d; } return Math.sqrt(s/a.length); };
const dist=(A,B)=>({spec:rmsd(A.bandN,B.bandN), env:rmsd(A.envN,B.envN)});

/* the level lab's reading of a voice (tools/lib/levels.js): K-weighted momentary loudness, the largest 400 ms window */
function kFilter(x){ const bq=(b0,b1,b2,a1,a2)=>{ let x1=0,x2=0,y1=0,y2=0; return v=>{ const y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2; x2=x1; x1=v; y2=y1; y1=y; return y; }; };
  const shelf=(()=>{ const f0=1681.974450955533,G=3.999843853973347,Q=.7071752369554196,K=Math.tan(Math.PI*f0/SR),Vh=Math.pow(10,G/20),Vb=Math.pow(Vh,.4996667741545416),a0=1+K/Q+K*K;
    return bq((Vh+Vb*K/Q+K*K)/a0,2*(K*K-Vh)/a0,(Vh-Vb*K/Q+K*K)/a0,2*(K*K-1)/a0,(1-K/Q+K*K)/a0); })();
  const hp=(()=>{ const f0=38.13547087602444,Q=.5003270373238773,K=Math.tan(Math.PI*f0/SR),a0=1+K/Q+K*K; return bq(1/a0,-2/a0,1/a0,2*(K*K-1)/a0,(1-K/Q+K*K)/a0); })();
  const y=new Float64Array(x.length); for(let i=0;i<x.length;i++) y[i]=hp(shelf(x[i])); return y; }
function lk(x){ const k=kFilter(x), W=Math.round(.4*SR), H=Math.round(.01*SR), cs=new Float64Array(k.length+1); for(let i=0;i<k.length;i++) cs[i+1]=cs[i]+2*k[i]*k[i];
  let best=0; for(let s=0;s+W<=k.length;s+=H){ const ms=(cs[s+W]-cs[s])/W; if(ms>best) best=ms; } return best>0?-0.691+10*Math.log10(best):-Infinity; }

/* ---------- the kit kicks, read and decoded here ---------- */
const PG=setupPage({html:O.html,root:ROOT,samples:false});
const {js,EMU,W}=PG; EMU.verbose=false;
const KITDIR=path.join(ROOT,'samples','kits'); let MAN={}; try{ MAN=JSON.parse(fs.readFileSync(path.join(KITDIR,'manifest.json'),'utf8')); }catch(e){ MAN={}; }
const KITS_IN=Object.keys(MAN).map(name=>({name,kicks:((MAN[name]&&MAN[name].kick)||[]).map(f=>{ try{ return {file:f,buf:W.decodeWav(fs.readFileSync(path.join(KITDIR,f)),SR)}; }catch(e){ return null; } }).filter(Boolean)}));
function placed(buf){ const ch=buf.getChannelData(0); let pk=0; for(let i=0;i<ch.length;i++) pk=Math.max(pk,Math.abs(ch[i]));
  let st=0; while(st<ch.length&&Math.abs(ch[st])<pk*.05) st++; st=Math.max(0,st-Math.round(.001*SR));
  const x=new Float32Array(LEN), on=Math.round(T0*SR); for(let i=0;i+st<ch.length&&on+i<LEN;i++) x[on+i]=ch[st+i]; return x; }
const KL={O,KITS:KITS_IN,features,lk,SR,LEN,T0};

/* ---------- the engine side: runs inside the page's script, so it sees the engine's own names ---------- */
async function KICK_LAB_PAGE(){
  EMU.clock=()=>0; djLog=function(){}; clog=function(){};
  const STY=Object.keys(STYLES), rows=[], MR=Math.random, RND0=RND;
  async function render(fn,len){
    Math.random=mulberry32(KL.O.seed); RND=mulberry32(KL.O.seed^0x5EED);
    const oc=new OfflineAudioContext(2,len||KL.LEN,KL.SR); AC=oc; NOISE_BANK.length=0;
    for(let k=0;k<4;k++){ const b=AC.createBuffer(1,KL.SR,KL.SR), d=b.getChannelData(0); for(let j=0;j<d.length;j++) d[j]=Math.random()*2-1; NOISE_BANK.push(b); } noiseBuf=NOISE_BANK[0];
    const out=AC.createGain(); out.connect(AC.destination); fn(out,KL.T0);
    const buf=await oc.startRendering(); return buf.getChannelData(0).slice(); }
  const allW=style=>KL.KITS.map(k=>kitAffinity(k.name,style));
  const pcOf=hz=>((Math.round(69+12*Math.log2(hz/440))%12)+12)%12;
  for(let i=0;i<KL.O.records;i++){
    const style=STY[i%STY.length], S=STYLES[style], bpm=Math.round((S.tempo[0]+S.tempo[1])/2);
    const spec={seed:(i*2654435761+97)>>>0, style, camelot:1+(i%12), bpm, energy:1+(i%9), producerIdx:i%PRODUCERS.length};   // the set moves the crate every 6-10 records; here every producer meets every style
    let tr, core;
    try{ core=composeTrack(Object.assign({},spec,{musicVersion:0})); tr=composeTrack(Object.assign({},spec)); }catch(e){ rows.push({i,style,err:String(e&&e.message||e)}); continue; }
    const k=tr.voice.kick, vel=[];
    for(let bar=0;bar<tr.totalBars;bar++){ const sec=sectionAt(tr,bar); for(let s=0;s<16;s++){ const DP=PLAN.drums(tr,bar,s,bar*16+s,sec); if(DP.kick) vel.push(Number.isFinite(DP.velocity.kick)?DP.velocity.kick:1); } }
    let ktMin=1, ktMax=1, ktBars=0;
    for(let bar=0;bar<tr.totalBars;bar++){ const m=musicMotionValue(tr,bar,'kickTone'); if(Math.abs(m-1)>1e-6) ktBars++; ktMin=Math.min(ktMin,m); ktMax=Math.max(ktMax,m); }
    vel.sort((a,b)=>a-b);
    const P=k.patch||{}, root=((tr.rootMidi%12)+12)%12, pc=pcOf(k.f1);
    const row={i, style, producer:tr.producer, bpm, energy:spec.energy, bars:tr.totalBars, family:k.family, deg:k.deg, tempo:k.tempo, kitLvl:k.kit,
      f0:k.f0, f1:k.f1, dec:k.dec, click:k.click, drv:!!k.drv, glide:P.sw_time, depth:P.sw_depth, drive:P.sat_drive||0,
      tuned:pc===root?'root':pc===(root+7)%12?'fifth':'other',
      rum:tr.voice.rum, rumCap:tr.voice.rumCap, rel:(tr.lowEnd&&tr.lowEnd.relationship)||null,
      hits:vel.length, velMin:vel.length?vel[0]:null, velMed:vel.length?vel[vel.length>>1]:null, velMax:vel.length?vel[vel.length-1]:null,
      ktBars, ktMin, ktMax, kitAll:allW(style)};
    const vc=JSON.parse(JSON.stringify(k));
    row.sound=KL.features(await render((out,t)=>playKick(out,t,1,vc)));
    row.lkV07=KL.lk(await render((out,t)=>playKick(out,t,LEVEL_PLAN.vRef,vc),KL.SR*3));
    /* the composer's patch, before the music layer: what the producer's lean and the log drum's knock change */
    const vcPre=JSON.parse(JSON.stringify(core.voice.kick));
    row.soundPre=KL.features(await render((out,t)=>playKick(out,t,1,vcPre)));
    /* the sample layer the browser adds: the kit by the page's own affinity weights (a kit with no kick adds none) */
    const wA=row.kitAll, tot=wA.reduce((a,b)=>a+b,0), rr=mulberry32(spec.seed^0x517D); let z=rr()*tot, ki=0; while(ki<wA.length-1&&(z-=wA[ki])>0) ki++;
    const KT=KL.KITS[ki]; row.kit=KT?KT.name:null;
    if(KT&&KT.kicks.length){ const pick=KT.kicks[(rr()*KT.kicks.length)|0]; row.kitKick=pick.file; const dk={kit:{kick:pick.buf}};
      row.soundKit=KL.features(await render((out,t)=>{ playKick(out,t,1,vc); playKitKick(dk,out,t,kickKitLvl(vc)); }));
      const kitAlone=KL.features(await render((out,t)=>playKitKick(dk,out,t,kickKitLvl(vc))));
      row.kitDb=(kitAlone&&row.sound)?10*Math.log10(kitAlone.E/row.sound.E):null; }
    /* what one KICK TONE move does, on the first record of each style, at the move's bounds as the motion table
       declares them (MOTION_KINDS.kickTone.lim); and what half velocity does (a variant where velocity colours it) */
    if(i<STY.length){ const LIM=(typeof MOTION_KINDS!=='undefined'&&MOTION_KINDS.kickTone&&MOTION_KINDS.kickTone.lim)||[.55,1.65];
      row.ktUp=KL.features(await render((out,t)=>playKick(out,t,1,Object.assign({},vc,{tone:LIM[1]}))));
      row.ktDn=KL.features(await render((out,t)=>playKick(out,t,1,Object.assign({},vc,{tone:LIM[0]}))));
      row.vHalf=KL.features(await render((out,t)=>playKick(out,t,.5,vc))); }
    rows.push(row);
  }
  /* one parameter at a time, from the default kick (a 909), across the range the families use and a little past it */
  const SW={osc1_pitch:[41,49,55,62,73],sw_depth:[8,16,26,36,48],sw_time:[8,20,45,90,180],osc1_decay:[25,45,75,120,240],n1_level:[5,20,35,60,100],sat_drive:[0,20,45,70,95]}, sweeps={};
  const base=KL.features(await render((out,t)=>playKick(out,t,1,KICK_DEFAULT_VOICE)));
  for(const [p,vals] of Object.entries(SW)){ sweeps[p]=[]; for(const v of vals){ const vc=Object.assign({},KICK_DEFAULT_VOICE,{patch:Object.assign({},KICK_DEFAULT_VOICE.patch,{[p]:v})}); sweeps[p].push({v,feat:KL.features(await render((out,t)=>playKick(out,t,1,vc)))}); } }
  /* THE RUMBLE, as the deck builds it (deckRumble: the exciter into the 2.8 s dark IR, the mild drive, 32-120 Hz,
     the ceiling, the duck on every kick): two bars of four-to-the-floor at 130 BPM, the kick alone and the rumble
     alone, so their levels compare */
  const rumble=[]; const beat=60/130;
  async function loop2(fn,secs){ Math.random=mulberry32(KL.O.seed); RND=mulberry32(KL.O.seed^0x5EED);
    const oc=new OfflineAudioContext(2,Math.round(KL.SR*secs),KL.SR); AC=oc; NOISE_BANK.length=0;
    for(let k=0;k<4;k++){ const b=AC.createBuffer(1,KL.SR,KL.SR), d=b.getChannelData(0); for(let j=0;j<d.length;j++) d[j]=Math.random()*2-1; NOISE_BANK.push(b); } noiseBuf=NOISE_BANK[0];
    rumbleIR=makeRumbleIR(); const out=AC.createGain(); out.connect(AC.destination); fn(out); const buf=await oc.startRendering(); return buf.getChannelData(0).slice(); }
  const ms=x=>{ let s=0; for(let i=0;i<x.length;i++) s+=x[i]*x[i]; return s/x.length; };
  const kickOnly=await loop2(out=>{ for(let b=0;b<8;b++) playKick(out,.05+b*beat,1,KICK_DEFAULT_VOICE); },8*beat+1);
  for(const [rum,cap] of [[.1,.045],[.25,.045],[.5,.045],[.8,.045],[1.07,.045],[.25,.055],[1,.055],[1.35,.055],[.25,.065],[1.3,.065],[1.7,.065]]){   // the 5.5% and 6.5% ceilings: big room and hard techno
    const x=await loop2(out=>{ const R=deckRumble({pump:out}); for(let b=0;b<8;b++){ playRumbleExciter(R.rIn,.05+b*beat,rum); duckRumble(R.rOut,.05+b*beat,cap); } },8*beat+1);
    rumble.push({rum,cap,dbUnderKick:10*Math.log10(ms(x)/ms(kickOnly)+1e-20)}); }
  Math.random=MR; RND=RND0;
  return {rows,base,sweeps,rumble,styles:STY.length,plan:LEVEL_PLAN.lanes.kick};
}

(async()=>{
  const t0=Date.now();
  const res=await eval(js+';('+KICK_LAB_PAGE.toString()+')()');
  const lib=[]; for(const k of KITS_IN) for(const s of k.kicks){ const f=features(placed(s.buf)); if(f) lib.push(Object.assign({kit:k.name,file:s.file},f)); }
  const R=res.rows.filter(r=>!r.err&&r.sound);
  const q=(a,p)=>{ const b=a.filter(Number.isFinite).sort((x,y)=>x-y); if(!b.length) return null; const i=(b.length-1)*p, lo=Math.floor(i), hi=Math.ceil(i); return b[lo]+(b[hi]-b[lo])*(i-lo); };
  const sum=a=>({min:q(a,0),p10:q(a,.1),p50:q(a,.5),p90:q(a,.9),max:q(a,1)});
  const FEAT=['t12','t20','t40','clickDb','lowDb','centroid','fA','fB','fC','pkDb'];
  const featSum=list=>{ const o={}; for(const k of FEAT) o[k]=sum(list.map(x=>x&&x[k])); return o; };
  /* pairwise distances: every pair when small, a fixed sample of pairs when large */
  const pairs=(A,sel,n)=>{ const out=[]; const rnd=(()=>{ let s=12345; return ()=>((s=Math.imul(s^(s>>>15),2246822507)+0x9E3779B9|0)>>>0)/4294967296; })();
    if(A.length<=80){ for(let i=0;i<A.length;i++) for(let j=i+1;j<A.length;j++) if(!sel||sel(i,j)) out.push(dist(A[i],A[j])); return out; }
    for(let t=0;out.length<n&&t<n*40;t++){ const i=(rnd()*A.length)|0, j=(rnd()*A.length)|0; if(i===j) continue; if(sel&&!sel(i,j)) continue; out.push(dist(A[i],A[j])); } return out; };
  const dsum=P=>({spec:sum(P.map(p=>p.spec)), env:sum(P.map(p=>p.env)), n:P.length});
  const S=R.map(r=>r.sound), SK=R.filter(r=>r.soundKit).map(r=>r.soundKit);
  const anyPair=pairs(S,null,4000), sameStyle=pairs(S,(i,j)=>R[i].style===R[j].style,4000), diffStyle=pairs(S,(i,j)=>R[i].style!==R[j].style,4000);
  const sameFam=pairs(S,(i,j)=>R[i].family===R[j].family,4000), sameProd=pairs(S,(i,j)=>R[i].producer===R[j].producer,4000);
  const withKit=pairs(SK,null,4000), preML=pairs(R.map(r=>r.soundPre),null,4000), libP=pairs(lib,null,4000), libIn=pairs(lib,(i,j)=>lib[i].kit===lib[j].kit,4000);
  const kt=R.filter(r=>r.ktUp&&r.ktDn).map(r=>({up:dist(r.sound,r.ktUp),dn:dist(r.sound,r.ktDn),both:dist(r.ktUp,r.ktDn),half:r.vHalf?dist(r.sound,r.vHalf):null}));
  const by=key=>{ const o={}; for(const r of R){ const k=r[key]; (o[k]=o[k]||[]).push(r); } return o; };
  const cnt=(L,key)=>L.reduce((a,r)=>(a[r[key]]=(a[r[key]]||0)+1,a),{});
  const grp=(G)=>Object.fromEntries(Object.entries(G).map(([k,L])=>[k,{n:L.length,families:cnt(L,'family'),f0:sum(L.map(r=>r.f0)),f1:sum(L.map(r=>r.f1)),dec:sum(L.map(r=>r.dec)),click:sum(L.map(r=>r.click)),
    glide:sum(L.map(r=>r.glide)),drive:sum(L.map(r=>r.drive)),drv:L.filter(r=>r.drv).length/L.length, tuned:cnt(L,'tuned'), rum:sum(L.map(r=>r.rum)), rumCap:sum(L.map(r=>r.rumCap)), rel:cnt(L,'rel'),
    velMed:sum(L.map(r=>r.velMed)), kt:L.filter(r=>r.ktBars>0).length/L.length, lk:sum(L.map(r=>r.lkV07)),
    t12:sum(L.map(r=>r.sound.t12)), t40:sum(L.map(r=>r.sound.t40)), clickDb:sum(L.map(r=>r.sound.clickDb)), lowDb:sum(L.map(r=>r.sound.lowDb)), centroid:sum(L.map(r=>r.sound.centroid)),
    fA:sum(L.map(r=>r.sound.fA)), fC:sum(L.map(r=>r.sound.fC)), pkDb:sum(L.map(r=>r.sound.pkDb)), kitKick:L.filter(r=>r.kitKick).length/L.length, kitLvl:sum(L.map(r=>r.kitLvl)),
    within:(()=>{ const A=L.map(r=>r.sound); const P2=pairs(A,null,600); return {spec:q(P2.map(p=>p.spec),.5), env:q(P2.map(p=>p.env),.5)}; })()}]));
  const out={version:(fs.readFileSync(O.html,'utf8').match(/>v(\d+\.\d+)<\/span>/)||[])[1]||null, records:R.length, errors:res.rows.filter(r=>r.err).length, styles:res.styles, plan:res.plan,
    params:{f0:sum(R.map(r=>r.f0)),f1:sum(R.map(r=>r.f1)),dec:sum(R.map(r=>r.dec)),click:sum(R.map(r=>r.click)),glide:sum(R.map(r=>r.glide)),depth:sum(R.map(r=>r.depth)),drive:sum(R.map(r=>r.drive)),
      drv:R.filter(r=>r.drv).length/R.length, families:cnt(R,'family'), tuned:cnt(R,'tuned'), tempo:sum(R.map(r=>r.tempo)), rum:sum(R.map(r=>r.rum)), lk:sum(R.map(r=>r.lkV07)),
      velMed:sum(R.map(r=>r.velMed)), velMin:sum(R.map(r=>r.velMin)), kickToneRecords:R.filter(r=>r.ktBars>0).length/R.length,
      kickToneBars:sum(R.filter(r=>r.ktBars>0).map(r=>r.ktBars/r.bars)), kickToneMin:sum(R.filter(r=>r.ktBars>0).map(r=>r.ktMin)), kickToneMax:sum(R.filter(r=>r.ktBars>0).map(r=>r.ktMax)),
      kitKick:R.filter(r=>r.kitKick).length/R.length, kitDb:sum(R.map(r=>r.kitDb)), kitLvl:sum(R.map(r=>r.kitLvl)), kits:cnt(R,'kit'), rel:cnt(R,'rel')},
    sound:{synth:featSum(S), withKit:featSum(SK), beforeMusicLayer:featSum(R.map(r=>r.soundPre)), library:featSum(lib), base:Object.fromEntries(FEAT.map(f=>[f,res.base&&res.base[f]]))},
    distance:{anyTwoRecords:dsum(anyPair), sameStyle:dsum(sameStyle), differentStyles:dsum(diffStyle), sameFamily:dsum(sameFam), sameProducer:dsum(sameProd), withKitLayer:dsum(withKit), beforeMusicLayer:dsum(preML), library:dsum(libP), libraryWithinOneKit:dsum(libIn),
      kickToneUp:dsum(kt.map(x=>x.up)), kickToneDown:dsum(kt.map(x=>x.dn)), kickToneUpVsDown:dsum(kt.map(x=>x.both)), halfVelocity:dsum(kt.filter(x=>x.half).map(x=>x.half))},
    sweeps:res.sweeps&&Object.fromEntries(Object.entries(res.sweeps).map(([p,L])=>[p,L.map(x=>Object.assign({v:x.v},Object.fromEntries(FEAT.map(f=>[f,x.feat&&x.feat[f]])),{dSpec:dist(res.base,x.feat).spec,dEnv:dist(res.base,x.feat).env}))])),
    rumble:res.rumble,
    byFamily:grp(by('family')), byProducer:grp(by('producer')), byStyle:grp(by('style')),
    library:lib.map(l=>({kit:l.kit,file:l.file,t12:l.t12,t40:l.t40,clickDb:+l.clickDb.toFixed(1),lowDb:+l.lowDb.toFixed(1),fA:l.fA&&+l.fA.toFixed(0),fB:l.fB&&+l.fB.toFixed(0),fC:l.fC&&+l.fC.toFixed(0)})),
    seconds:Math.round((Date.now()-t0)/1000)};
  if(O.out) fs.writeFileSync(O.out,JSON.stringify(out,(k,v)=>typeof v==='number'?+v.toFixed(4):v,1));
  const f=(x,d)=>x==null?'-':(+x).toFixed(d==null?2:d), line=(n,s,d)=>console.log(('  '+n).padEnd(16)+[s.min,s.p10,s.p50,s.p90,s.max].map(v=>f(v,d).padStart(9)).join(''));
  console.log('KICK LAB  v'+out.version+'  '+out.records+' records, '+out.styles+' styles, '+out.errors+' errors, '+out.seconds+' s');
  console.log('PATCHES'.padEnd(18)+['min','p10','p50','p90','max'].map(s=>s.padStart(9)).join(''));
  line('tail Hz (f1)',out.params.f1,1); line('start Hz (f0)',out.params.f0,0); line('glide ms',out.params.glide,0); line('decay ms',{min:out.params.dec.min*1000,p10:out.params.dec.p10*1000,p50:out.params.dec.p50*1000,p90:out.params.dec.p90*1000,max:out.params.dec.max*1000},0);
  line('click',out.params.click,2); line('drive %',out.params.drive,0); line('tempo x',out.params.tempo,2); line('rumble',out.params.rum,2); line('LK at v .7',out.params.lk,1); line('velocity med',out.params.velMed,2);
  console.log('  families '+JSON.stringify(out.params.families));
  console.log('  tuned '+JSON.stringify(out.params.tuned)+'  driven '+f(out.params.drv*100,1)+'%  kick-tone move on '+f(out.params.kickToneRecords*100,1)+'% of records  kit kick layer '+f(out.params.kitKick*100,1)+'% at '+JSON.stringify(Object.fromEntries(Object.entries(out.params.kitDb).map(([k,v])=>[k,+f(v,1)])))+' dB  low end '+JSON.stringify(out.params.rel));
  for(const [nm,FS] of [['SYNTH',out.sound.synth],['SYNTH+KIT',out.sound.withKit],['BEFORE MUSIC L.',out.sound.beforeMusicLayer],['LIBRARY',out.sound.library]]){
    console.log(nm.padEnd(18)+['min','p10','p50','p90','max'].map(s=>s.padStart(9)).join(''));
    line('punch ms (-12)',FS.t12,0); line('ring ms (-40)',FS.t40,0); line('click dB',FS.clickDb,1); line('sub <70 dB',FS.lowDb,1); line('centroid Hz',FS.centroid,0); line('pitch 0-25ms',FS.fA,0); line('pitch 60-160',FS.fB,0); line('pitch tail',FS.fC,0); }
  console.log('DISTANCES (median dB: spectrum / envelope)');
  for(const [k,v] of Object.entries(out.distance)) if(v&&v.spec&&v.spec.p50!=null) console.log(('  '+k).padEnd(22)+f(v.spec.p50,1).padStart(7)+f(v.env.p50,1).padStart(7)+('  (p90 '+f(v.spec.p90,1)+' / '+f(v.env.p90,1)+', n '+v.n+')'));
  console.log('FAMILIES'.padEnd(13)+'  n  punch  ring  click  sub  cent  tail   LK  within spec/env');
  for(const [k,v] of Object.entries(out.byFamily).sort((a,b)=>a[0].localeCompare(b[0]))) console.log(('  '+k).padEnd(13)+String(v.n).padStart(4)+f(v.t12.p50,0).padStart(6)+f(v.t40.p50,0).padStart(6)+f(v.clickDb.p50,1).padStart(7)+f(v.lowDb.p50,1).padStart(6)+f(v.centroid.p50,0).padStart(6)+f(v.fC.p50,0).padStart(6)+f(v.lk.p50,1).padStart(6)+'   '+f(v.within.spec,1)+' / '+f(v.within.env,1));
  console.log('ONE PARAMETER AT A TIME (from the default 909): punch ms, ring ms, click dB, sub dB, pitch 0-25 ms, tail Hz, distance spec/env');
  if(out.sweeps) for(const [p,L] of Object.entries(out.sweeps)) for(const x of L) console.log(('  '+p+' '+x.v).padEnd(22)+[f(x.t12,0),f(x.t40,0),f(x.clickDb,1),f(x.lowDb,1),f(x.fA,0),f(x.fC,0),f(x.dSpec,1),f(x.dEnv,1)].map(v=>v.padStart(8)).join(''));
  if(out.rumble) console.log('RUMBLE under the kick (2 bars, 130 BPM): '+out.rumble.map(r=>'rum '+r.rum+' cap '+r.cap+': '+f(r.dbUnderKick,1)+' dB').join(' | '));
})().catch(e=>{ console.error(e&&e.stack||e); process.exit(1); });
