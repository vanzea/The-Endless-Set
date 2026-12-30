require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.498 -- THE GRIT LANE (asked, of Smelterij: use its sounds and their events for a new track that adds some potential
   grunge to selected music; of the proposal, "yes do that": GRIT on the core styles and the interlude). A bed of
   Smelterij's sounds -- the walk, noise, GENDYN, dust, feedback FM, a Noise Plethora program -- under about half the
   records of eight styles, one or two a section by the style's weights and the section's rules, and a noisescaper scene
   in most beatless interludes. What is checked here, without a browser (tests/sound/tb-grit-heard.js hears it):
     1  THE REGISTRY: every style it names is a style, every source and Plethora program it names exists, every program
        has a calibration, every scene crosses into one that exists.
     2  THE DRAW: the core styles grow one about as often as their odds say, no other style does but in an interlude,
        and an interlude about as often as its; a plan has one entry a section, one source in an intro, a peak and a
        build, none of the fm, the Plethora or the dust in a build and no dust or Plethora in a breakdown, spans inside
        their sections, levels where the section puts them (two sources each a little under one), programs from the style's own set, the sources it lists the
        ones it plays; an interlude's scene spans its two beatless sections and ends before the re-entry.
     3  ITS OWN STREAM: the same commission draws the same plan, a record replayed from its track code too; with GRIT
        off a record carries none and is otherwise the same record, field for field; a bridge carries none; a prelude
        set in front of a record moves its plan with it.
     4  AT PLAYBACK, the voices stood in for (the mock has no AudioWorklet): a grit record gets one voice a source it
        plays but the walk, built where the module is; each bar sets each voice's level to its span's (Smelterij's
        level scaling and the Plethora's program calibration on it) inside its span and to 0 outside; the walk's
        input is plugged in, its level follows its spans, its feedback stays inside its bounds and surges in a build's
        last two bars; every kick ducks it; the record's end takes every level down and tells the voices to dispose;
        the GRIT fader and its mute reach the bed and the walk.
     5  WHERE AUDIOWORKLET CANNOT RUN (the mock as it is): no voice, and the walk still plays; GRIT off: no lane at all.
   Every section fails on v1.497, which has no grit lane. */
global.mkParam=function mkParam(k){ const o={name:k,v0:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ o.ev.push([m].concat([].slice.call(arguments))); return o; };
  Object.defineProperty(o,'value',{get(){ return o.v0; },set(x){ o.v0=+x; o.ev.push(['value',+x]); },enumerable:true});
  return o; };
eval(js+`;(function(){
  AC=new Ctx(); CT=()=>AC.currentTime; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  initAudio(); initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(76)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const spec=(st,i,salt,o)=>{ const S=STYLES[st]; return Object.assign({seed:S9(i,salt),style:st,camelot:1+(i%12),bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:3+(i%6)},o||{}); };

  console.log('1  the registry');
  { const core=Object.keys(GRIT_STYLE_DATA), bad1=[];
    for(const st of core){ const D=GRIT_STYLE_DATA[st]; if(!STYLES[st]) bad1.push(st+': no such style');
      for(const k of Object.keys(D.src)) if(GRIT_SRC.indexOf(k)<0) bad1.push(st+': no source '+k);
      for(const p of Object.keys(D.np)) if(!(+p>=0&&+p<=19)) bad1.push(st+': no program '+p); }
    for(const p of Object.keys(GRIT_INTERLUDE.np).concat(Object.keys(GRIT_INTERLUDE.style.np))) if(!(+p>=0&&+p<=19)) bad1.push('interlude: no program '+p);
    must('1  eight core styles, each a style, every source and program it names there', core.length===8&&!bad1.length, bad1.join('; ')||core.join(', '));
    must('1  every Plethora program has a name and a calibration', GRIT_NP_NAMES.length===20&&GRIT_NP_CAL.length===20&&GRIT_NP_CAL.every(v=>v>0&&isFinite(v)), GRIT_NP_CAL.map(v=>v.toFixed(2)).join(' '));
    must('1  every scene crosses into scenes that exist', Object.keys(GRIT_SCENES).every(k=>GRIT_SCENE_NEXT[k]&&GRIT_SCENE_NEXT[k].every(n=>GRIT_SCENES[n]&&n!==k)), Object.keys(GRIT_SCENES).join(', ')); }

  console.log('');
  console.log('2  the draw');
  const recs=[];
  { const core=Object.keys(GRIT_STYLE_DATA), share=[], off=[];
    for(const st of core){ let g=0; const N=16; for(let i=0;i<N;i++){ const t=composeTrack(spec(st,i,41)); if(t.grit){ g++; recs.push(t); } } share.push([st,g/N]); }
    must('2  the core styles grow one about as often as their odds say', share.every(([st,x])=>Math.abs(x-GRIT_STYLE_DATA[st].odds)<=.32), share.map(([st,x])=>st+' '+x.toFixed(2)+'/'+GRIT_STYLE_DATA[st].odds).join(', '));
    for(const st of ['tech house','deep minimal','acid','dub techno']) for(let i=0;i<4;i++){ const t=composeTrack(spec(st,i,43)); if(t.grit) off.push(st); }
    must('2  ...and no other style does', !off.length, off.length?off.join(', '):'16 records of four other styles, none');
    let il=0, ilg=0, ilc=0, ilcg=0; const scenes=[];
    for(let i=0;i<10;i++){ const t=composeTrack(spec('deep house',i,47,{interlude:true})); il++; if(t.grit){ ilg++; scenes.push(t); } }
    for(let i=0;i<6;i++){ const t=composeTrack(spec('IDM',i,53,{interlude:true})); ilc++; if(t.grit){ ilcg++; scenes.push(t); } }
    must('2  an interlude about as often as its odds (core styles more often)', Math.abs(ilg/il-GRIT_INTERLUDE.odds)<=.35&&ilcg/ilc>=.5, 'deep house '+ilg+'/'+il+' (odds '+GRIT_INTERLUDE.odds+'), IDM '+ilcg+'/'+ilc+' ('+GRIT_INTERLUDE.core+')');
    const probs=[];
    for(const t of recs){ const G=t.grit, used=new Set();
      if(G.secs.length!==t.sections.length) probs.push(t.seed+': '+G.secs.length+' entries for '+t.sections.length+' sections');
      G.secs.forEach((S,i)=>{ const sc=t.sections[i], k=gritKind(sc.n); if(!S||S.k!==k){ probs.push(t.seed+': section '+i+' kind'); return; }
        if(k==='ABSTRACT') probs.push(t.seed+': a scene on a record that is no interlude');
        const p=S.p||[]; if((k==='DROP'||k==='BUILD'||k==='INTRO')&&p.length>1) probs.push(t.seed+': '+p.length+' sources in a '+k);
        if(p.length>2) probs.push(t.seed+': three sources');
        for(const x of p){ used.add(x.s);
          if(k==='BUILD'&&['fm','np','dust'].indexOf(x.s)>=0) probs.push(t.seed+': '+x.s+' in a build');
          if(k==='BREAK'&&['np','dust'].indexOf(x.s)>=0) probs.push(t.seed+': '+x.s+' in a breakdown');
          if(!(x.a>=0&&x.b>x.a&&x.b<=sc.b)) probs.push(t.seed+': span '+x.a+'-'+x.b+' in '+sc.b+' bars');
          const pr=p.length>1?GRIT_PAIR:1; if(!(x.l>=S.lv*pr*.8-1e-9&&x.l<=S.lv*pr*1.2+1e-9)) probs.push(t.seed+': level '+x.l);
          if(x.s==='np'&&!(String(x.prog) in GRIT_STYLE_DATA[G.style].np)) probs.push(t.seed+': program '+x.prog+' not of '+G.style); } });
      if([...used].sort().join()!==G.src.slice().sort().join()) probs.push(t.seed+': src '+G.src.join('+')+' plays '+[...used].join('+')); }
    must('2  every plan keeps the section rules', !probs.length, probs.slice(0,6).join('; ')||recs.length+' grit records, '+recs.reduce((a,t)=>a+t.sections.length,0)+' sections');
    const sp=[]; for(const t of scenes){ const S=t.grit.scene; let acc=0, last=0; t.sections.forEach(sc=>{ if(sc.n==='interlude') last=acc+sc.b; acc+=sc.b; });
      if(!S||S.b0!==0||S.b1!==last||!(GRIT_SCENES[S.a]&&GRIT_SCENES[S.b])||t.grit.src.length!==6) sp.push(t.seed); }
    must('2  an interlude scene spans its two beatless sections, every source on', scenes.length>=5&&!sp.length, scenes.length+' scenes'+(sp.length?', wrong: '+sp.join(','):', '+scenes.map(t=>t.grit.scene.a+'>'+t.grit.scene.b).slice(0,5).join(' '))); }

  console.log('');
  console.log('3  its own stream');
  { const strip=t=>JSON.stringify(t,(k,v)=>(k.startsWith('_')||k==='id')?undefined:v);
    const sp9=recs.slice(0,8).map(t=>({seed:t.seed,style:t.genre,camelot:t.camelot,bpm:t.bpm,energy:t.energy}));
    const again=sp9.map(s=>composeTrack(Object.assign({},s)));
    must('3  the same commission draws the same plan', again.every((t,i)=>JSON.stringify(t.grit)===JSON.stringify(recs[i].grit)), sp9.length+' records');
    const codes=recs.slice(0,6).map(t=>composeTrack(parseTrackCode(trackCode(t))));
    must('3  ...and so does the record replayed from its code', codes.every((t,i)=>JSON.stringify(t.grit)===JSON.stringify(recs[i].grit)), codes.length+' codes');
    GRIT.on=false; const offs=sp9.map(s=>composeTrack(Object.assign({},s))); GRIT.on=true;
    const same=offs.every((t,i)=>{ const a=JSON.parse(strip(again[i])); delete a.grit; return !('grit' in t)&&JSON.stringify(a)===strip(t); });
    must('3  GRIT off: no plan, and otherwise the same record, field for field', same, offs.length+' records');
    const cur=recs[0], nx=recs[1]||recs[0], br=composeBridge(cur,nx);
    must('3  a bridge carries none', !br.grit, br.styleMix+' in '+(br.tGenre||br.genre));
    const t=composeTrack(Object.assign({},sp9[0])), g0=JSON.parse(JSON.stringify(t.grit)); graftPrelude(t,16);
    must('3  a prelude set in front moves the plan with the record', t.grit.secs[0]===null&&JSON.stringify(t.grit.secs.slice(1))===JSON.stringify(g0.secs)&&gritSecAt(t,16).i===1, 'the prelude carries none, the intro starts at bar 16'); }

  console.log('');
  console.log('4  at playback, the voices stood in for');
  const VOICES=[]; const gritNode0=gritNode;
  gritNode=function(ctx,kind,seed){ const names={np:['prog','x','y','cut','res','ftype','gate','gmode','gdec','drift','drate','level'],noise:['color','crush','level'],dust:['density','level'],gendy:['amp','dur','minf','maxf','level'],fm:['freq','beta','level']}[kind];
    const n={kind,seed,msgs:[],parameters:new Map(names.map(k=>[k,mkParam(kind+'.'+k)])),port:null,onprocessorerror:null,connect(){ return null; },disconnect(){}};
    n.port={postMessage(m){ n.msgs.push(m); }}; VOICES.push(n); return n; };
  GRIT_CONTEXTS.set(AC,{ready:true,failed:false,error:null,waiting:new Set(),built:0,promise:Promise.resolve(true)});
  decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const withWalk=recs.find(t=>t.grit.src.indexOf('walk')>=0&&t.grit.secs.some(S=>S.k==='BUILD'&&(S.p||[]).some(x=>x.s==='walk')))||recs.find(t=>t.grit.src.indexOf('walk')>=0);
  const tr=withWalk||recs[0], D=decks[0], A=D.audio, sd=15/tr.bpm;
  loadDeck(0,tr);
  const kinds=tr.grit.src.filter(k=>k!=='walk').sort();
  must('4  one voice a source it plays, the walk aside', D.grit&&Object.keys(D.grit.ch).sort().join()===kinds.join()&&VOICES.length===kinds.length, tr.genre+' '+tr.seed+': '+tr.grit.src.join('+'));
  const evAt=(p,t)=>p.ev.filter(e=>e[0]==='setTargetAtTime'&&Math.abs(e[2]-t)<1e-9);
  const expect=[]; for(let b=0;b<tr.totalBars;b++){ const Q=gritSecAt(tr,b); expect.push({bar:b,i:Q.i,rel:Q.rel,L:Q.L,S:tr.grit.secs[Q.i]}); }
  const G0=D.grit; let N=Math.min(tr.totalBars-2,96);   // short of the record's own end, which would end it here
  for(let s=0;s<16*N;s++){ const s0=D.step; try{ scheduleDeckStep(D,s*sd,sd); }catch(e){ D.step=s0+1; } if(D.grit!==G0){ N=Math.floor(s/16); break; } }   // the step moves the deck on; the night may mix the record out first: the bars before that
  const lvBad=[];
  for(const k of kinds){ const C=G0.ch[k];
    for(const x of expect.slice(0,N)){ const pk=x.S&&x.S.p?x.S.p.find(q=>q.s===k):null, on=!!pk&&x.rel>=pk.a&&x.rel<pk.b;
      const want=on?pk.l*GRIT_PRE[k]*(k==='np'?gritNpCal(pk.prog):1):0, ev=evAt(C.lv,x.bar*16*sd).filter(e=>Math.abs(e[1]-want)<1e-9);
      if(!ev.length){ lvBad.push(k+' bar '+x.bar+' wants '+want.toFixed(3)); } } }
  must('4  each bar sets each voice to its span level, 0 outside it', !lvBad.length, lvBad.slice(0,4).join('; ')||N+' bars x '+kinds.length+' voices');
  const W=tr.grit.walk, wb=[], fbs=[];
  for(const x of expect.slice(0,N)){ const pk=x.S&&x.S.p?x.S.p.find(q=>q.s==='walk'):null, on=!!pk&&x.rel>=pk.a&&x.rel<pk.b, t=x.bar*16*sd;
    const surge=on&&x.S.k==='BUILD'&&x.rel>=x.L-2, want=on?pk.l*(surge?1.6:1)*GRIT_CAL.walk*GRIT_LEVEL.walk:0;
    if(!evAt(A.wOut.gain,t).some(e=>Math.abs(e[1]-want)<1e-9)) wb.push('bar '+x.bar);
    const f=evAt(A.wFb.gain,t).map(e=>e[1]); if(f.length) fbs.push([f[f.length-1],on,surge]); }
  must('4  the walk: its level follows its spans', !wb.length&&A.wGate.on, wb.slice(0,4).join(', ')||'its input plugged in, '+fbs.filter(x=>x[1]).length+' bars on');
  const inB=fbs.filter(x=>x[1]&&!x[2]).every(x=>x[0]>=W.fb[0]-1e-9&&x[0]<=W.fb[1]+1e-9), off0=fbs.filter(x=>!x[1]).every(x=>x[0]===0), surged=fbs.filter(x=>x[2]);
  must('4  ...its feedback inside its bounds, 0 off, the surge in a build', inB&&off0&&(surged.length===0||surged.every(x=>x[0]===W.surge)), W.kind+' '+W.fb.join('-')+(surged.length?', '+surged.length+' surge bars at '+W.surge:' (no build walk on this record)'));
  const dk=A.wDk.gain.ev.filter(e=>e[0]==='linearRampToValueAtTime').length, pk9=A.pump.gain.ev?A.pump.gain.ev.filter(e=>e[0]==='linearRampToValueAtTime').length:null;
  must('4  every kick that ducks the pump ducks the walk', dk>0&&(pk9==null||dk<=pk9), dk+' ducks (the pump '+pk9+')');
  const T=N*16*sd+.5; if(D.grit===G0) endTrack(D,T); AC.currentTime=T+30; fireEnded();
  const downs=Object.values(VOICES).every(n=>{ const p=n.parameters.get('level'); return p.ev.some(e=>e[0]==='setTargetAtTime'&&e[1]===0&&e[3]===.035); });
  must('4  the record ends: every level down, every voice told to dispose', !D.grit&&downs&&VOICES.every(n=>n.msgs.indexOf('dispose')>=0)&&!A.wDk._gritOn, VOICES.length+' voices');
  const sv=e=>e[0]==='setValueAtTime', last=p=>{ const e=p.ev.filter(sv); return e.length?e[e.length-1][1]:null; }, A1=decks[1].audio;
  MUTES.grit=true; loadDeck(1,recs[1]||tr); const mu1=[last(A1.gtMu.gain),last(A1.wMu.gain)];
  delete MUTES.grit; MIX.grit=.5; loadDeck(1,recs[2]||tr); const mu2=[last(A1.gtMu.gain),last(A1.wMu.gain)]; MIX.grit=.8;
  must('4  the GRIT fader and its mute reach the bed and the walk', mu1[0]===0&&mu1[1]===0&&mu2[0]===.5&&mu2[1]===.5, 'muted: '+mu1.join(' / ')+'; at .5: '+mu2.join(' / '));

  console.log('');
  console.log('5  where AudioWorklet cannot run, and off');
  { gritNode=gritNode0; GRIT_CONTEXTS.delete(AC);   // the mock has no audioWorklet: the module fails
    const n1=VOICES.length; endTrack(decks[1],NOW()); loadDeck(1,tr); const d1=decks[1];
    must('5  no AudioWorklet: no voice, and the walk still plays', d1.grit&&!Object.keys(d1.grit.ch).length&&VOICES.length===n1&&(tr.grit.src.indexOf('walk')<0||d1.audio.wGate.on), 'module failed: '+String(gritContext(AC).failed));
    endTrack(decks[1],NOW()); GRIT.on=false; loadDeck(1,tr); const off=!decks[1].grit; GRIT.on=true;
    must('5  GRIT off: no lane at all', off, 'nothing built, nothing scheduled'); }
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
