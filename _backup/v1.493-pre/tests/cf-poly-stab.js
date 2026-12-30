require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.468 -- THE ENSEMBLE'S STAB IS A POLY STAB, AND DEEP MINIMAL'S CHORDS CARRY MORE EFFECT. By request: "Can you
   improve the synth sound on the chords track in the following song, it sounds really corny" (a deep minimal record,
   seed 761754385, its stabs the saw ensemble), for "every saw-ensemble chord", as a "dark poly stab", and "increase the
   amount of effects (e.g. ping-pong delay) on the synth".
     1  struck, the ensemble is a poly stab: per note the record's waveform and one partner (a saw beside a square or
        a triangle) a couple of cents off, one slow drift for the chord, no pitch sag, no breath; a 24 dB lowpass with
        a little emphasis, its corner a third of the ensemble's; a narrow image. Held, it is still the ensemble;
     2  deep minimal declares its chord effects in its profile (chdFx), and its records carry them: the echo send and
        the hall send are the producer's times the style's factors, the echo rings longer, and no other style moves.
   Section 1 fails on v1.467 (five oscillators a note, a resonant snap, a fanned stack), section 2 too (no chdFx). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  /* every node a chord builds, with what was set on it */
  const REC=[]; const cg=AC.createGain.bind(AC), co=AC.createOscillator.bind(AC), cf=AC.createBiquadFilter.bind(AC), cp=AC.createStereoPanner.bind(AC), cb=AC.createBufferSource.bind(AC);
  const wrap=p=>{ p.ev=[]; ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime'].forEach(k=>{ const f=p[k]; p[k]=function(v,t,tc){ p.ev.push([k,v,t]); return f.call(p,v,t,tc); }; }); return p; };
  AC.createGain=function(){ const n=cg(); wrap(n.gain); REC.push({k:'gain',n}); return n; };
  AC.createOscillator=function(){ const n=co(); wrap(n.frequency); wrap(n.detune); REC.push({k:'osc',n}); return n; };
  AC.createBiquadFilter=function(){ const n=cf(); wrap(n.frequency); REC.push({k:'filter',n}); return n; };
  AC.createStereoPanner=function(){ const n=cp(); REC.push({k:'pan',n}); return n; };
  AC.createBufferSource=function(){ const n=cb(); REC.push({k:'buffer',n}); return n; };
  transport.bpm=124;
  const NOTES=[57,60,64,67];
  function play(vc,dur,v,cut){ REC.length=0; const out=cg();
    playChord(out,10,NOTES,dur||.3,v==null?.7:v,cut||2700,vc===null?null:Object.assign({engine:'ensemble',type:'sawtooth',det:6.5,cut:1,mode:'stab',noSub:true},vc),null,null,'chd');
    const oscs=REC.filter(r=>r.k==='osc').map(r=>r.n);
    return {rec:REC.slice(), oscs, tones:oscs.filter(o=>o.frequency.value>20), lfos:oscs.filter(o=>o.frequency.value<1),
      filters:REC.filter(r=>r.k==='filter'&&r.n.type==='lowpass').map(r=>r.n), pans:REC.filter(r=>r.k==='pan').map(r=>r.n.pan.value)}; }
  const cnt=(r,ty)=>r.tones.filter(o=>o.type===ty).length;

  console.log('1  struck, the ensemble is a poly stab');
  { const saw=play({}), sq=play({type:'square'}), tri=play({type:'triangle'}), pad=play({mode:'pad'},2.4);
    must('1  a saw: two oscillators a note (it was five), one drift', saw.tones.length===8&&cnt(saw,'sawtooth')===8&&saw.lfos.length===1, saw.tones.length+' tones, '+saw.lfos.length+' drift');
    must('1  a square or a triangle beside a saw partner', cnt(sq,'square')===4&&cnt(sq,'sawtooth')===4&&cnt(tri,'triangle')===4&&cnt(tri,'sawtooth')===4, cnt(sq,'square')+'+'+cnt(sq,'sawtooth')+', '+cnt(tri,'triangle')+'+'+cnt(tri,'sawtooth'));
    const ct=saw.tones.map(o=>Math.abs(o.detune.value)), near=ct.filter(c=>c<=.81).length, part=ct.filter(c=>c>.81);
    must('1  the note dead on, its partner a couple of cents off', near===4&&part.length===4&&part.every(c=>c>=1.1&&c<=4.9), 'partners at '+part.map(c=>c.toFixed(1)).join(', ')+' cents');
    must('1  no pitch sag', saw.tones.every(o=>!o.detune.ev.some(e=>e[0]!=='setValueAtTime')));
    const q=saw.filters.map(f=>f.Q.value), emph=q.filter(x=>x>-3), flat=q.filter(x=>Math.abs(x+3.0103)<1e-6);
    must('1  a lowpass with a little emphasis, then a flat stage', emph.length===4&&emph.every(x=>x>=.5&&x<=1.5)&&flat.length===4, 'Q '+emph.map(x=>x.toFixed(2)).join(' ')+' dB, four flat');
    const c0=300+2700*1*.36, tops=saw.filters.map(f=>Math.max(...f.frequency.ev.map(e=>e[1])));
    must('1  its envelope peaks under 2 x a third of the cutoff', tops.every(x=>x<=c0*1.8*1.1*1.16), 'peaks '+Math.round(Math.min(...tops))+'-'+Math.round(Math.max(...tops))+' Hz, the corner '+Math.round(c0));
    const hard=play({},.3,1), soft=play({},.3,.35), mx=r=>r.filters.reduce((a,f)=>a+Math.max(...f.frequency.ev.map(e=>e[1])),0)/r.filters.length;
    must('1  ... and opens further on a harder hit', mx(hard)>mx(soft)*1.15, Math.round(mx(soft))+' -> '+Math.round(mx(hard))+' Hz');
    must('1  narrow: every partner within +/-0.22 of its note', saw.pans.every(p=>Math.abs(p)<=.221), 'pans '+saw.pans.map(p=>p.toFixed(2)).join(' '));
    must('1  no breath of noise on it', !saw.rec.some(x=>x.k==='buffer'));
    const pl=play({mode:'pluck'}), close=r=>Math.max(...r.filters.map(f=>{ const e=f.frequency.ev.filter(x=>x[0]==='exponentialRampToValueAtTime'); return e.length?e[e.length-1][2]-10:0; }));
    must('1  a pluck closes faster than a stab', close(pl)<close(saw)&&close(pl)<=.091, 'by '+(close(pl)*1000).toFixed(0)+' ms against '+(close(saw)*1000).toFixed(0));
    const dflt=play(null);
    must('1  a call without a voice plays the poly stab too', cnt(dflt,'sawtooth')===8, cnt(dflt,'sawtooth')+' saws (and the sub-octave a call without a voice keeps)');
    must('1  held, it is still the ensemble: five a note, the breath', pad.tones.length===20&&pad.rec.some(x=>x.k==='buffer'), pad.tones.length+' tones');
    must('1  the level constants are set', POLY_STAB_LVL>0&&['sawtooth','square','triangle'].every(k=>POLY_STAB_TRIM[k]>0), 'x'+POLY_STAB_LVL+', trims '+JSON.stringify(POLY_STAB_TRIM));
  }

  console.log('');
  console.log('2  deep minimal carries more effect on its chords');
  { const DM=STYLES['deep minimal'], FX=DM.chdFx;
    must('2  its profile declares the chord effects', !!(FX&&FX.dly>1&&FX.rev>1&&FX.ring>1), FX?ruleFmt(FX):'none');
    must('2  ... and the rules panel shows them', RULE_GROUP.colour.indexOf('chdFx')>=0&&RULE_LABEL.chdFx==='chord effects');
    const other=Object.keys(STYLES).filter(n=>n!=='deep minimal'&&n!=='deep house'&&STYLES[n].chdFx);   /* deep house (v1.490) declares a little more room on its keys, as deep minimal does */
    must('2  no other style declares any', other.length===0, other.join(', ')||'deep minimal, and deep house (v1.490)');
    const spec=i=>({seed:(i*2654435761+71)>>>0,style:'deep minimal',camelot:1+(i%12),bpm:123,energy:3+(i%5),producerIdx:i%5,personaIdx:i%3});
    const W=[], WO=[];
    for(let i=0;i<40;i++) W.push(composeTrack(spec(i)));
    delete DM.chdFx; for(let i=0;i<40;i++) WO.push(composeTrack(spec(i))); DM.chdFx=FX;
    let okD=0, okR=0, n=0, lifted=[];
    for(let i=0;i<40;i++){ const a=W[i].voice.chd, b=WO[i].voice.chd; n++;
      if(Math.abs(a.dly-Math.min(.95,b.dly*FX.dly))<1e-9) okD++;
      if(Math.abs(a.rev-Math.min(1.2,b.rev*FX.rev))<1e-9) okR++;
      lifted.push(20*Math.log10(a.dly/b.dly)); }
    must('2  the echo send: the producer\\u2019s x1.8, at most .95', okD===n, okD+' of '+n+', a median +'+lifted.sort((x,y)=>x-y)[n>>1].toFixed(1)+' dB');
    must('2  ... the hall send x1.35 (at most 1.2)', okR===n, okR+' of '+n);
    const prodOrder=k=>{ const m={}; W.forEach((t,i)=>{ const p=i%5; (m[p]=m[p]||[]).push(t.voice.chd[k]); }); return Object.keys(m).map(p=>m[p].reduce((x,y)=>x+y,0)/m[p].length); };
    const pw=prodOrder('dly'); const WOm={}; WO.forEach((t,i)=>{ const p=i%5; (WOm[p]=WOm[p]||[]).push(t.voice.chd.dly); }); const pwo=Object.keys(WOm).map(p=>WOm[p].reduce((x,y)=>x+y,0)/WOm[p].length);
    const rank=a=>a.map((x,i)=>i).sort((i,j)=>a[i]-a[j]).join('');
    must('2  ... so the drier producer is still the drier one', rank(pw)===rank(pwo), 'producers by echo send: '+rank(pwo)+' before, '+rank(pw)+' after');
    must('2  every record carries the factors', W.every(t=>t.voice.chd.fx&&t.voice.chd.fx.ring===FX.ring)&&WO.every(t=>!t.voice.chd.fx));
    /* the ring: the same record's echo, solved with and without the style's factor, on a record whose pads shorten it */
    const sus=W.findIndex(t=>sustainTame(t)<.99), A0={};
    const ringT=fb=>-3*2*.7/Math.log10(fb);
    if(sus>=0){ const fA=chordEchoRing(A0,W[sus],.7,1), fB=chordEchoRing(A0,WO[sus],.7,1);
      must('2  the echo rings x1.4 longer where pads had shortened it', Math.abs(ringT(fA)/ringT(fB)-1.4)<.02||fA>=.55, ringT(fB).toFixed(1)+' s -> '+ringT(fA).toFixed(1)+' s'); }
    else must('2  a record with pads to shorten the ring was drawn', false);
    const th={seed:99,style:'tech house',camelot:4,bpm:126,energy:5,producerIdx:1,personaIdx:0};
    const t1=JSON.stringify(composeTrack(Object.assign({},th)).voice.chd); delete DM.chdFx; const t2=JSON.stringify(composeTrack(Object.assign({},th)).voice.chd); DM.chdFx=FX;
    must('2  another style\\u2019s chords do not move', t1===t2);
  }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
