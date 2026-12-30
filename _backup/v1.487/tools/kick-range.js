/* THE KICK'S USED RANGE (v1.485). How much of the OpenKick engine the set's records actually play: for every engine
   parameter, its full range (OpenKick.params) against the values the records render -- each record's base hit and
   every variant it asks the engine for (velocity's tone steps, the KICK TONE steps its motion reaches, the gear
   change's semitone) -- as values and as knob travel (the engine's own skew law, OpenKick.toNorm).
     node tools/kick-range.js [--per 40] [--out /tmp/kick-range.json] [--html index.html]
   Records: --per a style, all 53 styles, each at a tempo drawn across its style's whole range (the decays follow the
   tempo), keys 1-12, energies 1-9, every producer (his lean) and resident. They are composed exactly as the set
   composes them (composeTrack: the composer, then the music layer with the producer's lean and the low-end
   relationship), and nothing is rendered: the patches are what the engine is asked to play. The residual and contour
   controls (res_*, meas_on) need a sample-matching run's data and are left out, as ENGINE.md says.
   What a velocity under 1 does inside the engine (vel_noise, vel_decay, vel_depth scale the click, the decays and the
   sweep depth of a ghost note) is reported as those amounts, not folded into the click, decay and depth columns. */
const fs=require('fs'), path=require('path');
const {setupPage}=require('./lib/page.js');
const ARGS=process.argv.slice(2), arg=(k,d)=>{ const i=ARGS.indexOf('--'+k); return (i>=0&&ARGS[i+1]!=null)?ARGS[i+1]:d; };
const ROOT=path.join(__dirname,'..');
const O={per:+arg('per',40), out:arg('out',null), html:arg('html',path.join(ROOT,'index.html'))};
const PG=setupPage({html:O.html,root:ROOT,samples:false});
const {js,EMU}=PG; EMU.verbose=false;
global.__KR=O;

/* ---------- the engine side: runs inside the page's script, so it sees the engine's own names ---------- */
function KICK_RANGE_PAGE(){
  djLog=function(){}; clog=function(){};
  const SR=48000, STY=Object.keys(STYLES), D=OpenKick.defaults(), PAR=OpenKick.params;
  const IDS=Object.keys(PAR).filter(id=>!/^res_/.test(id)&&id!=='meas_on');
  const full=p=>{ const o={}; for(const id of IDS) o[id]=(p[id]!=null?+p[id]:+D[id]); return o; };
  const recs=[];
  for(let si=0;si<STY.length;si++){ const style=STY[si], S=STYLES[style], tw=(S&&S.tempo)||[120,130];
    for(let j=0;j<__KR.per;j++){
      const u=mulberry32((si*7919+j*104729+11)>>>0)();
      const spec={seed:((si*1000+j)*2654435761+101)>>>0, style, camelot:1+((j*5+si)%12), bpm:Math.round(tw[0]+u*(tw[1]-tw[0])),
        energy:1+((j+si)%9), producerIdx:j%PRODUCERS.length, personaIdx:(j>>1)%PERSONAS.length};
      let tr; try{ tr=composeTrack(spec); }catch(e){ recs.push({style,err:String(e&&e.message||e)}); continue; }
      const K=kickVoiceOf(tr.voice.kick), vars=[];
      for(const [vs,ts] of kickVariantsFor(tr,K,0)) vars.push({vs,ts,shift:0,p:full(kickVariantPatch(K,vs,ts,SR))});
      const sh=kickShiftOf(tr);
      if(sh){ const Ks=kickShifted(K,sh); for(const [vs,ts] of kickVariantsFor(tr,Ks,tr.harm.shiftBar)) vars.push({vs,ts,shift:sh,p:full(kickVariantPatch(Ks,vs,ts,SR))}); }
      recs.push({style,family:K.family,bpm:spec.bpm,f1:K.f1,f0:K.f0,dec:K.dec,deg:K.deg,knock:!!K.knock,velTone:!!K.velTone,
        base:full(kickVariantPatch(K,1,1,SR)),vars});
    } }
  const sections=OpenKick.sections.map(s=>({id:s.id,name:s.name,ids:s.params.map(p=>p.id).filter(id=>IDS.includes(id))})).filter(s=>s.ids.length);
  return {recs,IDS,D,PAR:Object.fromEntries(IDS.map(id=>[id,PAR[id]])),sections,styles:STY.length,families:Object.keys(KICK_FAMILY_DATA).length};
}

/* WHERE A CONTROL ACTS. A control is counted where it shapes the sound, as the engine reads it (renderKick): a
   module's own settings only while the module is on (the shell's pitch while the shell sounds, the second
   oscillator's decay while it plays, the click filter's Q only in its BPF mode), a level or an amount where it is
   off its neutral value. Otherwise the default of a module nobody switched on would read as "used". */
const on2=p=>p.osc2_level>.05, dep=p=>Math.abs(p.sw_depth)>.01, n1=p=>p.n1_level>.05, n2=p=>p.n2_level>.05, sh=p=>p.sh_level>.1, kn=p=>p.kn_depth>.005;
const tex=p=>p.tx_saw>.1||p.tx_fold>.1||p.tx_square>.1||p.tx_triangle>.1||Math.abs(p.tx_selffm)>.1||p.tx_sync>.1||Math.round(p.tx_bits)<16;
const e1=p=>Math.abs(p.eq1_g)>.05, e2=p=>Math.abs(p.eq2_g)>.05, fe=p=>Math.abs(p.fe_depth)>.01, lp=p=>p.lpf_f<19500||fe(p), sat=p=>p.sat_drive>.1, dr=p=>Math.abs(p.sw_drift)>.01;
const ACT={osc1_level:()=>true, osc1_pitch:()=>true, osc1_phase:p=>p.osc1_phase>0, osc1_attack:p=>p.osc1_attack>.5, osc1_hold:p=>p.osc1_hold>0, osc1_delay:p=>p.osc1_delay>0,
  osc1_decay:()=>true, osc1_curve:p=>p.osc1_curve>.1, osc1_break_level:p=>p.osc1_break_level<99.9, osc1_break_time:p=>p.osc1_break_level<99.9,
  osc2_level:on2, osc2_ratio:p=>on2(p)&&!p.osc2_fixed, osc2_hz:p=>on2(p)&&!!p.osc2_fixed, osc2_decay:on2, osc2_curve:p=>on2(p)&&p.osc2_curve>.1, osc2_sweep:on2,
  sw_depth:dep, sw_time:dep, sw_shape:dep, sw_knee:p=>dep(p)&&p.sw_knee>0, sw_hold:p=>dep(p)&&p.sw_hold>0, sw_drift:dr, sw_drift_time:dr, sw_bounce:p=>p.sw_bounce>.1,
  tx_saw:p=>p.tx_saw>.1, tx_fold:p=>p.tx_fold>.1, tx_square:p=>p.tx_square>.1, tx_triangle:p=>p.tx_triangle>.1, tx_selffm:p=>Math.abs(p.tx_selffm)>.1, tx_sync:p=>p.tx_sync>.1,
  tx_bits:p=>Math.round(p.tx_bits)<16, tx_mix:tex,
  kn_depth:kn, kn_decay:kn, kn_ratio:kn, kn_sweep:kn,
  n1_level:n1, n1_tone:p=>n1(p)&&Math.abs(p.n1_tone)>.1, n1_decay:n1, n1_filter:n1, n1_freq:p=>n1(p)&&(p.n1_filter|0)>0, n1_slope:p=>n1(p)&&((p.n1_filter|0)===1||(p.n1_filter|0)===3), n1_q:p=>n1(p)&&(p.n1_filter|0)===2,
  n2_level:n2, n2_tone:p=>n2(p)&&Math.abs(p.n2_tone)>.1, n2_decay:n2, n2_filter:n2, n2_freq:p=>n2(p)&&(p.n2_filter|0)>0, n2_q:p=>n2(p)&&(p.n2_filter|0)===2,
  sh_level:sh, sh_pitch:sh, sh_damping:sh, sh_decay:sh, sh_tone:p=>sh(p)&&Math.abs(p.sh_tone)>.1, sh_predelay:p=>sh(p)&&p.sh_predelay>0, sh_pitchenv:p=>sh(p)&&p.sh_pitchenv>.1,
  hpf_f:p=>p.hpf_f>21, hpf_slope:p=>p.hpf_f>21, eq1_f:e1, eq1_g:e1, eq1_q:e1, eq2_f:e2, eq2_g:e2, eq2_q:e2, lpf_f:lp, lpf_slope:lp, fe_depth:fe, fe_decay:fe,
  sat_drive:sat, sat_shape:sat, sat_mix:sat, out_level:()=>true, transpose:p=>p.transpose!==0,
  vel_level:p=>p.vel_level>0, vel_noise:p=>p.vel_noise>0, vel_decay:p=>p.vel_decay>0, vel_depth:p=>p.vel_depth>0, choke:()=>true,
  chain:p=>sat(p)&&(p.hpf_f>21||e1(p)||e2(p)||lp(p)), key_track:p=>!!p.key_track, osc2_fixed:on2, knock2:p=>on2(p)&&kn(p), tex2:p=>on2(p)&&tex(p),
  sh_r1on:sh, sh_r2on:sh, sh_r3on:sh, shell_r2:sh, shell_r3:sh, shell_dir:sh};

const t0=Date.now();
const res=eval(js+';('+KICK_RANGE_PAGE.toString()+')()');
const R=res.recs.filter(r=>!r.err), ERR=res.recs.length-R.length;
const q=(a,p)=>{ const b=a.filter(Number.isFinite).sort((x,y)=>x-y); if(!b.length) return null; const i=(b.length-1)*p, lo=Math.floor(i), hi=Math.ceil(i); return b[lo]+(b[hi]-b[lo])*(i-lo); };
const norm=(P,v)=>{ if(!(P.max>P.min)) return 0; const x=Math.min(1,Math.max(0,(v-P.min)/(P.max-P.min))); return Math.pow(x,1/(P.skew||1)); };   // the engine's toNorm
const same=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
const params={};
for(const id of res.IDS){ const P=res.PAR[id], def=res.D[id], cat=P.type!=='slider', act=ACT[id]||(()=>true);
  const base=R.filter(r=>act(r.base)).map(r=>r.base[id]);
  const all=[], at={min:null,max:null};
  for(const r of R) for(const v of r.vars) if(act(v.p)){ const x=v.p[id]; all.push(x);
    if(at.min==null||x<at.min.v) at.min={v:x,family:r.family,style:r.style,tone:v.ts,vel:v.vs,shift:v.shift};
    if(at.max==null||x>at.max.v) at.max={v:x,family:r.family,style:r.style,tone:v.ts,vel:v.vs,shift:v.shift}; }
  const moved=R.filter(r=>r.vars.some(v=>!same(v.p[id],def))).length;           // off the engine's default in any render of the record
  const acting=R.filter(r=>r.vars.some(v=>act(v.p))).length;                     // shaping the sound in any render of the record
  const fam={}; for(const r of R) if(act(r.base)){ const v=r.base[id]; const f=fam[r.family]||(fam[r.family]={min:v,max:v,n:0}); f.min=Math.min(f.min,v); f.max=Math.max(f.max,v); f.n++; }
  const o={type:P.type,min:P.min,max:P.max,def,skew:P.skew||1,unit:P.unit||'',options:P.options||null, records:R.length, moved, acting,
    base:{n:base.length,min:q(base,0),p10:q(base,.1),p50:q(base,.5),p90:q(base,.9),max:q(base,1)}, all:{n:all.length,min:q(all,0),max:q(all,1)}, at, byFamily:fam};
  o.status=moved===0?'never moved':(all.length&&same(o.all.min,o.all.max))?'one value':'varies';
  if(cat){ const c={}; for(const v of base) c[v]=(c[v]||0)+1; o.counts=c; }
  else if(all.length){ o.knob={min:norm(P,o.all.min),p10:norm(P,o.base.p10),p50:norm(P,o.base.p50),p90:norm(P,o.base.p90),max:norm(P,o.all.max),def:norm(P,def)}; o.knob.span=o.knob.max-o.knob.min; o.knob.core=o.knob.p90-o.knob.p10; }
  params[id]=o; }
const famCount={}; for(const r of R) famCount[r.family]=(famCount[r.family]||0)+1;
const nVar=R.map(r=>r.vars.length);
const summary={version:'v'+((fs.readFileSync(O.html,'utf8').match(/>v(\d+\.\d+)<\/span>/)||[])[1]||'?'),records:R.length,errors:ERR,styles:res.styles,families:res.families,familiesPlayed:Object.keys(famCount).length,famCount,
  variants:{min:q(nVar,0),p50:q(nVar,.5),max:q(nVar,1)}, shifted:R.filter(r=>r.vars.some(v=>v.shift)).length, knock:R.filter(r=>r.knock).length,
  tail:{min:q(R.map(r=>r.f1),0),p10:q(R.map(r=>r.f1),.1),p50:q(R.map(r=>r.f1),.5),p90:q(R.map(r=>r.f1),.9),max:q(R.map(r=>r.f1),1)},
  start:{min:q(R.map(r=>r.f0),0),p50:q(R.map(r=>r.f0),.5),max:q(R.map(r=>r.f0),1)},
  bpm:{min:q(R.map(r=>r.bpm),0),max:q(R.map(r=>r.bpm),1)}, seconds:Math.round((Date.now()-t0)/1000)};
const out={summary,sections:res.sections,params};
if(O.out) fs.writeFileSync(O.out,JSON.stringify(out,(k,v)=>typeof v==='number'?+v.toFixed(4):v,1));

/* ---------- the report ---------- */
const f=(x,d)=>x==null?'-':(+x).toFixed(d==null?(Math.abs(x)>=100?0:Math.abs(x)>=10?1:2):d);
const pc=x=>x==null?'-':Math.round(100*x)+'%';
console.log('KICK RANGE  '+(summary.version||'')+'  '+R.length+' records ('+O.per+' a style, '+res.styles+' styles), '+ERR+' errors, '+summary.seconds+' s');
console.log('  families played '+summary.familiesPlayed+' of '+summary.families+': '+JSON.stringify(famCount));
console.log('  variants a record renders: '+summary.variants.min+'-'+summary.variants.max+' (median '+summary.variants.p50+'); gear-change kicks on '+summary.shifted+' records; log-drum knocks on '+summary.knock);
console.log('  tail '+f(summary.tail.min,1)+'-'+f(summary.tail.max,1)+' Hz (p10-p90 '+f(summary.tail.p10,1)+'-'+f(summary.tail.p90,1)+'), start '+f(summary.start.min,0)+'-'+f(summary.start.max,0)+' Hz, tempo '+summary.bpm.min+'-'+summary.bpm.max);
const N={varies:0,'one value':0,'never moved':0};
for(const s of res.sections){
  console.log('\n'+s.name.toUpperCase());
  console.log('  '+'control'.padEnd(17)+'engine range'.padEnd(21)+'default'.padStart(8)+'  '+'used, every render'.padEnd(20)+'p10-p90, base hits'.padEnd(20)+'knob'.padStart(6)+'  acts on   extremes (family)');
  for(const id of s.ids){ const o=params[id]; N[o.status]++;
    const share=pc(o.acting/o.records).padStart(5);
    if(o.type!=='slider'){ const opt=Object.entries(o.counts||{}).map(([v,n])=>(o.options?(o.options[+v]||v):v)+' '+pc(n/o.records)).join(', ');
      console.log('  '+id.padEnd(17)+(o.options?o.options.join('/'):'off/on').slice(0,20).padEnd(21)+String(o.options?o.options[o.def]:o.def).slice(0,8).padStart(8)+'  '+(o.status==='never moved'?'never moved':opt)); continue; }
    const used=o.status==='never moved'?'never moved':o.all.n?(f(o.all.min)+' .. '+f(o.all.max)):'-';
    const core=o.base.n&&o.status!=='never moved'?(f(o.base.p10)+' .. '+f(o.base.p90)):'';
    const ext=o.status==='varies'&&o.at.min&&o.at.max?(o.at.min.family+(o.at.min.tone!==1?' tone x'+o.at.min.tone:'')+' / '+o.at.max.family+(o.at.max.tone!==1?' tone x'+o.at.max.tone:'')+(o.at.max.shift?' +1 st':'')):'';
    console.log('  '+id.padEnd(17)+(f(o.min)+' .. '+f(o.max)+' '+o.unit).padEnd(21)+f(o.def).padStart(8)+'  '+used.padEnd(20)+core.padEnd(20)+(o.knob&&o.status!=='never moved'?pc(o.knob.span):'').padStart(6)+'  '+(o.status==='never moved'?'':share)+'    '+ext);
  } }
console.log('\n'+res.IDS.length+' controls: '+N.varies+' vary over the records, '+N['one value']+' are set to one value, '+N['never moved']+' are never moved from the engine default.');
