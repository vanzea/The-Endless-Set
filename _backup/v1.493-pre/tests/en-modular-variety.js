require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.492 -- THE MODULAR LANE, MANY PATCHES AND MANY WAYS OF PLAYING (by request: "The sounds that the modular tracks
   uses, are much too similar for each track. Could you add more variation in the sounds used?"; asked, the sound and
   how it plays, clearly different and still in style). Until v1.492 every modular record drew the same patch shape
   from the same table in all fifteen styles: a short sine blip through one low-pass gate, at sixteenths, from one
   pitch pool, into one echo. Over the records of those styles:
     1  every style that grows a modular lane has a palette, and every family, pool, voice and calibration it names
        exists (modularCoverage);
     2  a record draws a family from its style's palette, and two records of a style share one far less often than the
        v1.491 records did (always: the blip);
     3  and it plays its own way: register lengths, clocks, rhythms, pools, octaves, pans and echoes vary, and no
        register plays fewer than two strikes a bar on average (a drone one);
     4  its notes stay where they belong: in the range its family sounds in, and in the record's scale when the pool
        is drawn from the scale;
     5  nothing else in the record moves: with MODULAR_VARIETY.on off every field is the same, the modular lane the
        v1.491 patch to the bit, and with it on only the modular changes;
     6  at playback the bar's stream moves exactly as v1.491's mutation moved it, so the lanes after it draw what they drew;
     7  every family strikes through the strict mock -- every node it makes started and stopped, nothing refused --
        and ECO strikes the heavier ones with fewer nodes;
     8  the music layer's events and the MIDI notes follow the record's clock, octave, accents and family. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P9=(l,v)=>console.log('  '+String(l).padEnd(76)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P9(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const MW=STYLE_APPETITE_DATA.MOD_W, ST=Object.keys(MW).filter(s=>STYLES[s]);
  const spec=(i,st)=>({seed:(i*2654435761+7)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(i%6)});
  const recs=[]; for(let i=0;i<2400&&recs.length<300;i++){ const st=ST[i%ST.length], t=composeTrack(spec(i,st)); if(t.modular) recs.push({i,st,t}); }

  console.log('1  every style has a palette');
  { const cov=modularCoverage(), fams=Object.keys(MODULAR_PATCH_DATA);
    const noVoice=fams.filter(f=>f!=='blip'&&typeof MODULAR_VOICE[f]!=='function'), noCal=fams.filter(f=>!(LEVEL_CAL.mod[f]>0));
    must('1  the '+ST.length+' modular styles name families and pools that exist', cov.length===0, cov.join('; ')||fams.length+' families, '+Object.keys(MODULAR_POOLS).length+' pools');
    must('1  ... every family has a voice and a calibration', noVoice.length===0&&noCal.length===0, (noVoice.concat(noCal).join(', '))||'the blip and '+(fams.length-1)+' voices, '+fams.length+' calibrations'); }

  console.log('');
  console.log('2  a family from the style\\u2019s palette');
  { let outside=0; const by={}; for(const r of recs){ const P=r.t.modular; if(!(P.fam in (MODULAR_STYLE_DATA[r.st]||{fam:{}}).fam)) outside++; (by[r.st]=by[r.st]||[]).push(P.fam); }
    must('2  every record\\u2019s family is in its style\\u2019s palette', recs.length>=250&&outside===0, outside+' of '+recs.length+' outside');
    let same=0, pairs=0, styles3=0; for(const F of Object.values(by)){ if(new Set(F).size>=3) styles3++; for(let i=0;i<F.length;i++) for(let j=i+1;j<F.length;j++){ pairs++; if(F[i]===F[j]) same++; } }
    const fam={}; for(const r of recs) fam[r.t.modular.fam]=(fam[r.t.modular.fam]||0)+1;
    must('2  two records of a style share a family '+Math.round(100*same/pairs)+'% of the time', same/pairs<.4, '(v1.491: 100%, the blip); all ten families drawn: '+Object.entries(fam).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+n).join(', '));
    must('2  ... and each style draws three families or more', styles3===Object.keys(by).length, styles3+' of '+Object.keys(by).length+' styles'); }

  console.log('');
  console.log('3  its own way of playing');
  { const kinds=k=>new Set(recs.map(r=>String(k(r.t.modular)))).size;
    const lens=kinds(P=>P.reg.len), clocks=kinds(P=>P.clock), pools=kinds(P=>P.poolName), rh=kinds(P=>P.rhythm), oct=kinds(P=>P.oct), pans=kinds(P=>P.panMode), dl=kinds(P=>P.dlBeats);
    must('3  register lengths, clocks, rhythms, pools, octaves, pans and echoes vary', lens>=8&&clocks===4&&rh===2&&pools===7&&oct>=3&&pans===3&&dl>=5,
      lens+' lengths, '+clocks+' clocks, '+rh+' rhythms, '+pools+' pools, '+oct+' octaves, '+pans+' pans, '+dl+' echo divisions (v1.491: 3 lengths, 1 clock, 1 rhythm, 1 pool, 1 octave, 1 pan, 2 divisions)');
    let thin=0; for(const r of recs){ const P=r.t.modular, k=P.reg.bits.filter(Boolean).length, perBar=k/P.reg.len*16/(P.clock||1); if(perBar<(P.fam==='drone'?1:2)-1e-9) thin++; }
    must('3  every register plays two strikes a bar or more (a drone one)', thin===0, thin+' of '+recs.length+' under');
    const fb=recs.map(r=>r.t.modular.fb), send=recs.map(r=>r.t.modular.send);
    must('3  ... and its echo is its own', Math.max(...fb)-Math.min(...fb)>.35&&Math.max(...send)-Math.min(...send)>.35, 'feedback '+Math.min(...fb).toFixed(2)+'-'+Math.max(...fb).toFixed(2)+', send '+Math.min(...send).toFixed(2)+'-'+Math.max(...send).toFixed(2)+' (v1.491: .50 and .50)'); }

  console.log('');
  console.log('4  its notes stay where they belong');
  { let off=0, n=0, outScale=0, nS=0;
    for(const r of recs){ const t=r.t, P=t.modular, d={modReg:{pit:P.reg.pit.slice(),bits:P.reg.bits.slice()},barCache:{h:{sh:0}}};
      for(let p=0;p<P.reg.len;p++){ const m=modularMidi(t,d,p,false); n++; if(m<P.range[0]||m>P.range[1]) off++;
        if(P.poolName==='scale'||P.poolName==='pent'){ nS++; const pc=((m-t.rootMidi)%12+12)%12; if(t.scale.indexOf(pc)<0) outScale++; } } }
    must('4  every note in the range its family sounds in', off===0, off+' of '+n+' outside');
    must('4  a pool drawn from the scale plays the scale', nS>100&&outScale===0, outScale+' of '+nS+' notes outside the record\\u2019s scale'); }

  console.log('');
  console.log('5  nothing else moves');
  { const was=MODULAR_VARIETY.on; let other=0, same491=0, n=0; const sub=recs.slice(0,60);
    MODULAR_VARIETY.on=false; const off=sub.map(r=>composeTrack(spec(r.i,r.st))); MODULAR_VARIETY.on=was;
    for(let k=0;k<sub.length;k++){ const a=sub[k].t, b=off[k]; n++;
      for(const key of Object.keys(a)){ if(key==='modular'||key==='id') continue; if(JSON.stringify(a[key])!==JSON.stringify(b[key])){ other++; break; } }
      /* v1.491's patch: its keys, and nothing of v1.492's (the fingerprint with the switch off is v1.491's, 21e95e6e-aec32495) */
      const K491='core,dlBeats,fmIdx,fold,lpgCut,lpgDec,lvl,pan,pool,ratchet,ratio,reg,regB';
      if(Object.keys(b.modular).sort().join(',')===K491&&b.modular.reg.mut===a.modular.mut0) same491++; }
    must('5  switch on or off, every other field of the record is the same', other===0, other+' of '+n+' records with another field changed');
    must('5  ... and off, the modular is v1.491\\u2019s patch', same491===n, same491+' of '+n+' (on, it keeps v1.491\\u2019s mutation odds as mut0)'); }

  console.log('');
  console.log('6  the bar\\u2019s stream moves as v1.491\\u2019s mutation moved it');
  { let diff=0, n=0;
    for(const r of recs.slice(0,40)){ const t=r.t, P=t.modular;
      for(let bar=0;bar<32;bar++){ const seedB=(t.seed^Math.imul(bar+1,0x9E3779B1))>>>0;
        let c1=0; const M1={r:(()=>{ const f=mulberry32(seedB); return ()=>{ c1++; return f(); }; })()};
        let c0=0; const f0=mulberry32(seedB), M0={r:()=>{ c0++; return f0(); }};
        const d={step:bar*16,modReg:{pit:P.reg.pit.slice(),bits:P.reg.bits.slice()},barCache:{h:{sh:0}},audio:null};
        const PB=playModularBlip; playModularBlip=function(){}; try{ modularStep(d,t,0,0,.12,0,M1,bar); }finally{ playModularBlip=PB; }
        if(M0.r()<P.mut0){ M0.r(); if(M0.r()>=.7) M0.r(); }   /* v1.491's draws, by its odds */
        n++; if(c0!==c1) diff++; } }
    must('6  over 32 bars of 40 records, the same draws a bar', diff===0, diff+' of '+n+' bars differ'); }

  console.log('');
  console.log('7  every family strikes through the strict mock');
  { initAudio(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); const d=decks[0];
    const byFam={}; for(const r of recs) if(!byFam[r.t.modular.fam]) byFam[r.t.modular.fam]=r.t;
    const refused0=MOCK_REFUSED.n, nodes=()=>Object.values(KINDS).reduce((a,b)=>a+b,0); let silent=[], ecoMore=[]; const counts={};
    for(const [f,t] of Object.entries(byFam)){
      const strike=(eco)=>{ setEco(eco); loadDeck(0,t); d.step=(t.modular.reg.bits.indexOf(1))*(t.modular.clock||1); const n0=nodes(); playModularBlip(d,AC.currentTime+.1,t,t.modular.reg.bits.indexOf(1),.12); return nodes()-n0; };
      const full=strike(false), lean=strike(true); setEco(false); counts[f]=full+'/'+lean; if(full<=0) silent.push(f); if(lean>full) ecoMore.push(f); }
    must('7  every family makes its sound', Object.keys(byFam).length===10&&silent.length===0, silent.join(', ')||'nodes a strike, full/ECO: '+Object.entries(counts).map(([k,v])=>k+' '+v).join(', '));
    must('7  ... nothing refused that Chrome would refuse', MOCK_REFUSED.n===refused0, (MOCK_REFUSED.n-refused0)+' refusal(s)');
    must('7  ... and ECO strikes none of them with more', ecoMore.length===0&&Object.entries(counts).some(([k,v])=>{ const [a,b]=v.split('/').map(Number); return b<a; }), ecoMore.join(', ')||'the resonator, the drone, the pluck and the bongo leaner'); }

  console.log('');
  console.log('8  its events and its MIDI');
  { let offClock=0, n=0, durBad=0; const r=recs.find(x=>x.t.modular.clock>1&&x.t.modular.fam!=='blip'), t=r.t, P=t.modular;
    let s0=0; for(const sc of t.sections){ if(sc.m&&sc.m.p) break; s0+=sc.b; }
    const sec=sectionAt(t,s0), H=harmFor(t,s0,0,'chords');
    for(let gs=s0*16;gs<s0*16+64;gs++){ const ev=PLAN.extras(t,Math.floor(gs/16),gs%16,gs,sec,H).filter(e=>e.lane==='modular'); n+=ev.length; if(ev.length&&gs%P.clock) offClock++; }
    const dur=modularEventDur(P,.12);
    if(!(dur>0)||!isFinite(dur)) durBad++;
    must('8  the written notes fall on the record\\u2019s clock', n>0&&offClock===0, n+' notes over 4 bars at a clock of '+P.clock+' ('+P.fam+'), '+offClock+' off it');
    must('8  ... and an event lasts as its family sounds', durBad===0, P.fam+': '+dur.toFixed(3)+' s');
    must('8  the log says what the patch is', /modular patch: /.test(modularDescribe(P))&&modularDescribe(P).indexOf(P.poolName)>=0, modularDescribe(P)); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
