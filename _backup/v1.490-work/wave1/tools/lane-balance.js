/* WHERE EACH LANE SITS IN THE MIX (v1.457): a command line over tools/lib/balance.js. A stretch of the first peak of
   n records, each lane's meter input against the whole output, as gated integrated loudness (LU against the mix),
   with the percussion voices against each other.
     node tools/lane-balance.js [n=12] [--lanes perc,prc2,prc3,hat] [--bars 16] [--json out.json]
   ENDLESS_HTML=<file> measures another build. */
const path=require('path'), fs=require('fs');
const ARGV=process.argv.slice(2), opt=(k,d)=>ARGV.includes(k)?ARGV[ARGV.indexOf(k)+1]:d;
const N=+(ARGV.find((a,i)=>/^[0-9]+$/.test(a)&&!/^--/.test(ARGV[i-1]||''))||12);
const LANES=String(opt('--lanes','perc,prc2,prc3,hat')).split(','), BARS=+opt('--bars',16), JSONOUT=opt('--json',null);
const {laneBalance}=require(path.join(__dirname,'lib','balance.js'));
(async()=>{
  const {rows,median}=await laneBalance({n:N,bars:BARS,lanes:LANES});
  const f=x=>Number.isFinite(x)?(x>=0?'+':'')+x.toFixed(1):'  --';
  const pp=LANES.includes('perc')&&LANES.includes('prc2')&&LANES.includes('prc3');
  console.log('each lane while it plays, in LU against the whole mix (first peak, '+BARS+' bars)');
  console.log('  '+'record / perc 2 / perc 3'.padEnd(40)+'mix LK '+LANES.map(l=>l.padStart(7)).join('')+(pp?'   prc2-perc prc3-perc':''));
  const tail=L=>pp?'   '+f(L.prc2-L.perc).padStart(8)+' '+f(L.prc3-L.perc).padStart(9):'';
  for(const r of rows) console.log('  '+(r.style+' / '+r.prc2+' / '+r.prc3).padEnd(40)+r.mix.toFixed(1).padStart(6)+' '+LANES.map(l=>f(r.lanes[l]).padStart(7)).join('')+tail(r.lanes));
  const md=a=>{ const s=a.filter(Number.isFinite).sort((x,y)=>x-y); return s.length?s[Math.floor(s.length/2)]:NaN; };
  console.log('  '+'median'.padEnd(40)+''.padStart(6)+' '+LANES.map(l=>f(median[l]).padStart(7)).join('')+(pp?'   '+f(md(rows.map(r=>r.lanes.prc2-r.lanes.perc))).padStart(8)+' '+f(md(rows.map(r=>r.lanes.prc3-r.lanes.perc))).padStart(9):''));
  if(JSONOUT) fs.writeFileSync(JSONOUT,JSON.stringify(rows,null,1));
  process.exit(0);
})().catch(e=>{ console.log('lane-balance failed: '+(e&&e.stack||e)); process.exit(1); });
