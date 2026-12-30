/* Per-section summary of a render-song.js stats file (v1.453). usage: node tools/report.js stats.json [label filter] */
const fs=require('fs'); const R=JSON.parse(fs.readFileSync(process.argv[2],'utf8')); const S=R.stats, secs=R.track.sections;
const bounds=[]; let a=0; for(const [n,b] of secs){ bounds.push([n,a,a+b]); a+=b; }
const db=x=>x>0?(20*Math.log10(x)).toFixed(1):'-inf';
const filt=process.argv[3]||'';
const rows=[];
for(const [label,bars] of Object.entries(S)){ if(filt&&label.indexOf(filt)<0) continue;
  const per=bounds.map(([n,s,e])=>{ let pk=0,ss=0,nn=0,over=0,gr=0,res=0,lin=0,thd=0; for(let b=s;b<e;b++){ const x=bars[b]; if(!x) continue; pk=Math.max(pk,x.pk); ss+=x.ss; nn+=x.n; over+=x.over; if(x.gr!=null) gr=Math.min(gr,x.gr); if(x.res!=null){ res+=x.res; lin+=x.lin; thd=Math.max(thd,x.lin>0?Math.sqrt(x.res/x.lin):0); } } return {n,pk,rms:nn?Math.sqrt(ss/nn):0,over,gr,thd:lin>0?Math.sqrt(res/lin):null,thdMax:thd}; });
  const mx=Math.max(...per.map(p=>p.pk)), totOver=per.reduce((z,p)=>z+p.over,0), mgr=Math.min(...per.map(p=>p.gr));
  rows.push({label,per,mx,totOver,mgr}); }
rows.sort((x,y)=>x.label<y.label?-1:1);
const head='label'.padEnd(64)+bounds.map(([n])=>n.slice(0,9).padStart(10)).join('');
console.log(head);
for(const r of rows){ const isC=r.label.startsWith('comp:')||r.label.startsWith('guard:');
  const isS=r.label.startsWith('shaper:'); console.log(r.label.slice(0,63).padEnd(64)+r.per.map(p=>(isC?(p.gr<-0.05?p.gr.toFixed(1):'.'):(p.pk?db(p.pk)+(p.over?'*':'')+(isS&&p.thd!=null?'/'+(p.thdMax>0?db(p.thdMax):'-'):''):'.')).padStart(isS?13:10)).join('')+(r.totOver?'   over1: '+r.totOver:'')); }
