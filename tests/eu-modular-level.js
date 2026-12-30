require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.497 -- THE MODULAR AT ONE LEVEL FROM RECORD TO RECORD (MODULAR_LEVEL; asked: "Since v1.492 the modular part's
   volume varies more from record to record. A short, dark pluck an octave down can sit about 8 dB below the old
   blip."). Each record's strike is brought to the blip's energy, from the record's own patch:
     1  each record's gain is its own: finite, inside its limits, the same each time it is asked, and from the patch
        alone -- the record replayed from its track code has the same gain;
     2  the short dark pluck an octave down is lifted against the long bright one, by about the energy it lacks;
     3  off (MODULAR_LEVEL.on false): v1.496's, the family's one number (LEVEL_CAL.mod), the blip's too;
     4  the composition is untouched: every record composes the same with it on and off (the gain is at playback);
     5  the voice plays at it: a blip's strike and another family's at the record's gain, against v1.496's by exactly
        the ratio of the two.
   tests/sound/sz-modular-heard.js hears the lane: its spread from record to record 1.9 dB where v1.496's was 3.9.
   Every section fails on v1.496, which has no MODULAR_LEVEL. */
global.mkParam=function mkParam(k){ const o={name:k,v0:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ o.ev.push([m].concat([].slice.call(arguments))); return o; };
  Object.defineProperty(o,'value',{get(){ return o.v0; },set(x){ o.v0=+x; o.ev.push(['value',+x]); },enumerable:true});
  return o; };
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  initAudio(); initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(74)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const dB=x=>20*Math.log10(x), S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const STY=Object.keys(STYLES).filter(st=>MODULAR_STYLE_DATA[st]);
  const recs=[]; for(let i=0;i<400&&recs.length<60;i++){ const st=STY[i%STY.length], S=STYLES[st];
    const tr=composeTrack({seed:S9(i,31),style:st,camelot:1+(i%12),bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:3+(i%6)}); if(tr.modular&&tr.modular.v2) recs.push(tr); }
  const fams=[...new Set(recs.map(t=>t.modular.fam))];

  console.log('1  each record\\u2019s gain is its own');
  { const g=recs.map(t=>modularGain(t)), again=recs.map(t=>modularGain(t)), L=MODULAR_LEVEL.lim;
    must('1  finite and inside its limits', g.every(x=>Number.isFinite(x)&&x>=L[0]&&x<=L[1]), recs.length+' records of '+fams.length+' families: '+dB(Math.min(...g)).toFixed(1)+' to +'+dB(Math.max(...g)).toFixed(1)+' dB');
    must('1  ...the same each time it is asked', g.every((x,i)=>x===again[i]), 'twice over');
    const codes=recs.slice(0,12).map(t=>{ const r=composeTrack(parseTrackCode(trackCode(t))); return [modularGain(t),modularGain(r),t.modular.fam]; });
    must('1  ...and from the patch alone: replayed from its code, the same', codes.every(([a,b])=>Math.abs(a-b)<1e-12), codes.map(([a,b,f])=>f+' '+dB(a).toFixed(2)+(a===b?'':' vs '+dB(b).toFixed(2))).slice(0,6).join(', ')+', ...'); }

  console.log('');
  console.log('2  the short dark pluck an octave down');
  { const base=recs.find(t=>t.modular.fam==='pluck')||(()=>{ for(let i=0;i<600;i++){ const t=composeTrack({seed:S9(i,77),style:'tech house',camelot:5,bpm:125,energy:5}); if(t.modular&&t.modular.v2&&t.modular.fam==='pluck') return t; } return null; })();
    if(!base) must('2  a pluck record', false, 'none composed');
    else { const mk=o=>{ const t=Object.assign({},base,{modular:Object.assign({},base.modular,o)}); return t; }, B=base.modular;
      const bright=mk({dec:Math.max(.25,B.dec||.25),cut:Math.max(2200,B.cut||2200),env:Math.max(2.5,B.env||2.5),fdec:Math.max(.25,B.fdec||.25)});
      const dark=mk({dec:.06,cut:350,env:.8,fdec:.04,oct:(B.oct||0)-12,range:B.range?[B.range[0]-12,B.range[1]-12]:B.range});
      const off=()=>{ MODULAR_LEVEL.on=false; const a=[modularGain(bright),modularGain(dark)]; MODULAR_LEVEL.on=true; return a; };
      const [gb,gd]=[modularGain(bright),modularGain(dark)], [ob,od]=off();
      const sd=60/bright.bpm/4, eOf=t=>{ const d9={modReg:{pit:t.modular.reg.pit},barCache:{h:{sh:0}}}; return modularStrikeDb(t.modular,modularMidi(t,d9,0,false),sd); };
      const lack=eOf(bright)-eOf(dark), lift=dB(gd/gb);
      must('2  v1.496 played them at one level, the dark one that much under', ob===od&&lack>4, 'one gain for both; the dark strike carries '+lack.toFixed(1)+' dB less');
      must('2  ...now it is lifted by about what it lacks', Math.abs(lift-lack)<1.5||gd>=MODULAR_LEVEL.lim[1]-1e-9, '+'+lift.toFixed(1)+' dB against the bright one\\u2019s gain (the energy it lacks: '+lack.toFixed(1)+' dB)'); } }

  console.log('');
  console.log('3  off');
  { MODULAR_LEVEL.on=false; const rows=recs.map(t=>[modularGain(t),(LEVEL_CAL.mod&&LEVEL_CAL.mod[t.modular.fam])||1,t.modular.fam]); MODULAR_LEVEL.on=true;
    must('3  MODULAR_LEVEL.on false: the family\\u2019s one number, as v1.496', rows.every(([a,b])=>a===b), fams.length+' families, the blip\\u2019s included: '+[...new Set(rows.map(r=>r[2]+' '+r[1].toFixed(2)))].slice(0,5).join(', ')+', ...'); }

  console.log('');
  console.log('4  the composition is untouched');
  { const strip=t=>JSON.stringify(t,(k,v)=>(k.startsWith('_')||k==='id')?undefined:v);   /* id: the catalog's counter */
    const specs=recs.slice(0,20).map(t=>({seed:t.seed,style:t.genre,camelot:t.camelot,bpm:t.bpm,energy:t.energy}));
    const a=specs.map(s=>strip(composeTrack(Object.assign({},s)))); MODULAR_LEVEL.on=false; const b=specs.map(s=>strip(composeTrack(Object.assign({},s)))); MODULAR_LEVEL.on=true;
    must('4  every record composes the same with it on and off', a.every((x,i)=>x===b[i]), specs.length+' records, field for field (but the catalog\u2019s counter)'); }

  console.log('');
  console.log('5  the voice plays at it');
  { /* every gain a strike sets, in the order it sets them: on and off, the strike's own differ by the ratio and the rest not at all */
    const strike=(t)=>{ const d=mkDeck(0); d.track=t; startModular(d,t); const G=[]; const cg=AC.createGain.bind(AC);
      AC.createGain=function(){ const g=cg(); G.push(g); return g; };
      try{ playModularBlip(d,AC.currentTime+.1,t,0,60/t.bpm/4,false,1); } finally{ AC.createGain=cg; }
      const v=[]; for(const g of G) for(const e of g.gain.ev) if(e[0]==='setValueAtTime'||e[0]==='value'||e[0]==='linearRampToValueAtTime') v.push(e[1]); return v; };
    const ratio=(a,b)=>{ if(a.length!==b.length) return NaN; let r=1; for(let i=0;i<a.length;i++) if(a[i]!==b[i]){ r=b[i]?a[i]/b[i]:NaN; break; } return r; };
    const rows=[]; for(const f of ['blip','pluck','bongo','modal','zap']){ const t=recs.find(x=>x.modular.fam===f); if(!t) continue;
      const on=strike(t); MODULAR_LEVEL.on=false; const off=strike(t); MODULAR_LEVEL.on=true;
      const want=modularGain(t)/((LEVEL_CAL.mod&&LEVEL_CAL.mod[f])||1); rows.push([f,ratio(on,off),want]); }
    must('5  each family\\u2019s strike at the record\\u2019s gain, against v1.496\\u2019s by the ratio', rows.length>=4&&rows.every(([f,r,w])=>Number.isFinite(r)&&Math.abs(r/w-1)<1e-6),
      rows.map(([f,r,w])=>f+' x'+r.toFixed(3)+(Math.abs(r/w-1)<1e-6?'':' (wants x'+w.toFixed(3)+')')).join(', ')); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
