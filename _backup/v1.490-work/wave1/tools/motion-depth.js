/* HOW FAR THE SEGMENT MOTION GOES (v1.487). Every move a record plays at a MOTION setting, measured as it plays:
   the value musicMotionValue gives at the move's first and last bar (so the knob's depth, the bounds each kind plays to and the
   chord lane's shared headroom are all in it), as octaves (filters, spaces, decay, tone) or decibels (levels).
     node tools/motion-depth.js [--per 6] [--amt 1.5] [--out /tmp/motion.json] [--html index.html]
   --amt: the MOTION knob as a factor (1.5 = 150%); without it, the engine's own default. Records: --per a style, all 53
   styles, composed exactly as the set composes them, at tempos across the style's range, every producer and resident.
   Per kind: how many moves play, their median and 90th-percentile size, the share that ends on the kind's bound (lim)
   and the share the chord lane's headroom held under what the knob asked, and the share that plays as nothing (under
   0.08 octave or 0.5 dB: both its ends past the bound, say). Per record: the moves it plays and how many
   tracks move in an average bar. */
const fs=require('fs'), path=require('path');
const {setupPage}=require('./lib/page.js');
const ARGS=process.argv.slice(2), arg=(k,d)=>{ const i=ARGS.indexOf('--'+k); return (i>=0&&ARGS[i+1]!=null)?ARGS[i+1]:d; };
const ROOT=path.join(__dirname,'..');
const O={per:+arg('per',6), amt:arg('amt',null), out:arg('out',null), html:arg('html',path.join(ROOT,'index.html'))};
const PG=setupPage({html:O.html,root:ROOT,samples:false}); PG.EMU.verbose=false;
global.__MD={O};
function MOTION_DEPTH_PAGE(){
  djLog=function(){}; clog=function(){};
  if(__MD.O.amt!=null) state.motionAmt=+__MD.O.amt;
  const A=motionAmt(), STY=Object.keys(STYLES), moves=[], recs=[];
  const dbKind=k=>/Gain$/.test(k)||k==='dubReturn';
  for(let si=0;si<STY.length;si++){ const style=STY[si], S=STYLES[style], tw=(S&&S.tempo)||[120,130];
    for(let j=0;j<__MD.O.per;j++){
      const u=mulberry32((si*7919+j*104729+11)>>>0)();
      const spec={seed:((si*1000+j)*2654435761+101)>>>0, style, camelot:1+((j*5+si)%12), bpm:Math.round(tw[0]+u*(tw[1]-tw[0])),
        energy:1+((j+si)%9), producerIdx:j%PRODUCERS.length, personaIdx:(j>>1)%PERSONAS.length};
      let tr; try{ tr=composeTrack(spec); }catch(e){ continue; }
      const M=musicMotionPlan(tr); if(!M) continue; let n=0;
      for(const sc of M) for(const m of sc.motions||[]){
        const b0=sc.start+m.start*sc.bars, b1=sc.start+Math.max(m.start,m.end)*sc.bars-1e-3;
        const v0=musicMotionValue(tr,b0,m.kind), v1=musicMotionValue(tr,Math.min(tr.totalBars-.001,b1),m.kind);
        const asked=motionDepth(m.kind,m.to), K=MOTION_KINDS[m.kind];
        const size=dbKind(m.kind)?Math.abs(20*Math.log10(v1/v0)):Math.abs(Math.log2(v1/v0));
        moves.push({kind:m.kind,grp:m.grp||null,style,size,
          atLim:!!K&&(Math.abs(v1-(K.play||K.lim)[0])<1e-6||Math.abs(v1-(K.play||K.lim)[1])<1e-6), held:MOTION_LANE_LEVEL[m.kind]&&v1<asked-1e-6, up:v1>v0});
        n++; }
      let moving=0; for(let b=0;b<tr.totalBars;b++){ const sc=M.find(x=>b>=x.start&&b<x.start+x.bars); if(!sc) continue; const rel=(b+.5-sc.start)/sc.bars;
        moving+=new Set((sc.motions||[]).filter(m=>rel>=m.start&&rel<=m.end).map(m=>MOTION_KINDS[m.kind]?MOTION_KINDS[m.kind].lane:m.kind)).size; }
      recs.push({style,moves:n,moving:moving/tr.totalBars,bars:tr.totalBars}); } }
  return {A,moves,recs,kinds:Object.keys(MOTION_KINDS)};
}
const res=eval(PG.js+';('+MOTION_DEPTH_PAGE.toString()+')()');
const q=(a,p)=>{ const b=a.filter(Number.isFinite).sort((x,y)=>x-y); if(!b.length) return null; const i=(b.length-1)*p, lo=Math.floor(i), hi=Math.ceil(i); return b[lo]+(b[hi]-b[lo])*(i-lo); };
const per={};
for(const k of res.kinds){ const L=res.moves.filter(m=>m.kind===k); if(!L.length) continue;
  per[k]={n:L.length,p50:q(L.map(m=>m.size),.5),p90:q(L.map(m=>m.size),.9),none:L.filter(m=>m.size<((/Gain$/.test(k)||k==='dubReturn')?.5:.08)).length/L.length,atLim:L.filter(m=>m.atLim).length/L.length,held:L.filter(m=>m.held).length/L.length,up:L.filter(m=>m.up).length/L.length,
    unit:(/Gain$/.test(k)||k==='dubReturn')?'dB':'oct'}; }
const out={version:'v'+((fs.readFileSync(O.html,'utf8').match(/>v(\d+\.\d+)<\/span>/)||[])[1]||'?'),A:res.A,records:res.recs.length,
  movesPerRecord:q(res.recs.map(r=>r.moves),.5), tracksMovingPerBar:res.recs.reduce((a,r)=>a+r.moving,0)/res.recs.length, kinds:per};
if(O.out) fs.writeFileSync(O.out,JSON.stringify(out,null,1));
const f=(x,d)=>x==null?'-':(+x).toFixed(d==null?2:d);
console.log('MOTION DEPTH  '+out.version+'  at '+Math.round(res.A*100)+'%  '+out.records+' records: '+f(out.movesPerRecord,0)+' moves a record (median), '+f(out.tracksMovingPerBar,2)+' tracks moving in an average bar');
console.log('  kind'.padEnd(16)+'moves'.padStart(7)+'median'.padStart(9)+'p90'.padStart(8)+'  unit  at bound  held by headroom  rising  plays as nothing');
for(const [k,v] of Object.entries(per)) console.log('  '+k.padEnd(14)+String(v.n).padStart(7)+f(v.p50).padStart(9)+f(v.p90).padStart(8)+'  '+v.unit.padEnd(4)+(f(100*v.atLim,0)+'%').padStart(9)+(f(100*v.held,0)+'%').padStart(18)+(f(100*v.up,0)+'%').padStart(8)+(f(100*v.none,0)+'%').padStart(18));
