require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.477 -- HORIZON, THE CHORDS' FAR FIELD. By request: "propose an audio effect for the chords track that makes it
   sound more immersive, spacey, wide, landscapey, eternal" -- and, the proposal made, "yes, with shimmer". The chords
   had a room close by (the 4.5 s hall they share with the pad, the arp and the vocal) and the dub echo; HORIZON is a
   space of their own, far away. This suite reads the graph and the plan; tests/sound/sk-horizon.js listens to it.
     1  the registry: the styles that have a far field carry it in their profile (the horizon facet), every record of
        them carries it as voice.chd.hz, and a style without one has none;
     2  the deck: a send of its own, highpassed twice at 180 Hz, a sixteenth of the record's tempo before the tail, eight
        lines mixed by a Householder matrix, the record's own decay in their feedback, the return into the pump (it
        ducks under the kick) and past the chord lane's guard;
     3  the voices: every chord of such a record sends into it at the style's amount (a held chord half as hard), the
        resampled chords too, the pad lane not, a record without it not; the space move rides it;
     4  what runs: a record without it unplugs the send, the shimmer and the bloom; ECO unplugs the shimmer and the
        bloom and keeps the tail; ECO off brings them back;
     5  the freeze: planned on the record's own stream, in breakdowns that keep one chord, never the first section; the
        tail fills for the breakdown's first bars, is held (nothing new in, the decay four minutes), swells toward the
        drop and lets go when the next section starts; a load drops whatever was held.
   Every section fails on v1.476 (no far field). */
eval(js+`;(function(){
  AC=new Ctx(); CT=()=>AC.currentTime; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){ LOG.push(String(m).replace(/<[^>]*>/g,'')); }; clog=function(){};
  global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const HAS=typeof deckHorizon==='function';
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const d=decks[0], A=d.audio;
  const GAINS=new Map(); { const cg=AC.createGain; AC.createGain=function(){ const n=cg.apply(this,arguments); const g=n.gain; GAINS.set(n.__id,0); const id=n.__id;
      Object.defineProperty(g,'value',{get(){ return GAINS.get(id); },set(v){ GAINS.set(id,v); },configurable:true}); return n; }; }
  const rec=(style,seed)=>{ const S=STYLES[style]; return composeTrack({seed:seed||11,style,camelot:5,bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:5}); };
  const reach=(from,to)=>{ const seen=new Set([from]), q=[from]; while(q.length){ const n=q.shift(); if(n===to) return true; const o=OUT.get(n); if(o) for(const e of o) if(!seen.has(e[1])){ seen.add(e[1]); q.push(e[1]); } } return false; };
  const edge=(a,b)=>{ const o=OUT.get(a&&a.__id); return !!o&&[...o].some(e=>e[1]===(b&&b.__id)); };

  console.log('1  the registry');
  { const withHz=STYLE_NAMES.filter(n=>STYLES[n].horizon), without=STYLE_NAMES.filter(n=>!STYLES[n].horizon);
    must('1  the styles that are their space have one, the hard wing none', HAS&&withHz.length>=20&&withHz.includes('ambient techno')&&withHz.includes('deep minimal')&&!withHz.includes('hard techno')&&!withHz.includes('EBM'), withHz.length+' with, '+without.length+' without (hard techno, EBM, gqom ...)');
    const okFields=withHz.every(n=>{ const h=STYLES[n].horizon; return h.send>0&&h.send<=1&&h.rt>=5&&h.rt<=20&&h.shim>=0&&h.shim<=1&&h.bloom>=0&&h.bloom<=1&&h.freeze>=0&&h.freeze<1&&h.lp>=1500&&h.lp<=9000; });
    must('1  every facet in its bounds', HAS&&okFields, 'send, decay 5-20 s, shimmer, bloom and freeze 0-1, the tail 1.5-9 kHz');
    must('1  dub techno keeps its dub echo for its identity: no shimmer', HAS&&STYLES['dub techno'].horizon.shim===0, 'shim '+(HAS?STYLES['dub techno'].horizon.shim:'-'));
    const tA=rec('ambient techno'), tH=rec('hard techno');
    must('1  a record carries its style\\u2019s far field', HAS&&!!tA.voice.chd.hz&&tA.voice.chd.hz.rt===STYLES['ambient techno'].horizon.rt&&!tH.voice.chd.hz, 'ambient techno '+JSON.stringify(tA.voice.chd.hz||null)+', hard techno '+JSON.stringify(tH.voice.chd.hz||null)); }

  console.log('');
  console.log('2  the deck');
  { must('2  a send of its own, and its return', HAS&&!!(A.hzIn&&A.hzRet&&A.hzLines&&A.hzLines.length===8), HAS?(A.hzLines.length+' lines'):'no HORIZON on the deck');
    const two=HAS&&[A.hzHp,A.hzHp2].every(h=>h&&h.type==='highpass'&&h.frequency.value===180)&&edge(A.hzHp,A.hzHp2)&&edge(A.hzHp2,A.hzPre);
    must('2  the send is highpassed: nothing under the chords\\u2019 register', two, HAS?('two highpasses at '+A.hzHp.frequency.value+' Hz, 24 dB an octave, before the tail'):'-');
    const tr=rec('ambient techno'); if(HAS){ d.track=tr; applyMfx(d,tr); }
    const want=60/tr.bpm/4;
    must('2  a sixteenth of the record before the tail begins', HAS&&Math.abs(A.hzPre.delayTime.value-want)<1e-6, HAS?(A.hzPre.delayTime.value.toFixed(4)+' s at '+tr.bpm+' BPM'):'-');
    const lens=HAS?A.hzLines.map(x=>x.delayTime.value):[], fbs=HAS?A.hzFb.map(x=>x.gain.value):[];
    const rt=tr.voice.chd.hz?tr.voice.chd.hz.rt:0, fbOk=HAS&&fbs.every((g,i)=>Math.abs(g-Math.pow(10,-3*lens[i]/rt))<1e-9);
    must('2  eight lines, each fed back at the record\\u2019s decay', fbOk, HAS?('lines '+lens.map(x=>Math.round(x*1000)).join('/')+' ms, decay '+rt+' s'):'-');
    const sum=HAS?[...new Set([].concat(...A.hzFb.map(f=>[...(OUT.get(f.__id)||[])].map(e=>e[1]))))].map(i=>i):[];
    const sumNode=HAS?A.hzFb.map(f=>[...(OUT.get(f.__id)||[])].map(e=>e[1])).reduce((a,b)=>a.filter(x=>b.includes(x))):[];
    must('2  every line feeds every other (a Householder reflection, nothing lost)', HAS&&sumNode.length===1, sumNode.length+' node(s) every line feeds');
    must('2  the return ducks under the kick: into the pump', HAS&&reach(A.hzRet.__id,A.pump.__id), HAS?'hzRet -> fastIn -> pump':'-');
    must('2  ...and past the chord lane\\u2019s guard, never through it', HAS&&!reach(A.hzRet.__id,A.cGuard.in.__id)&&!reach(A.hzIn.__id,A.cGuard.in.__id), 'the space cannot push the chords into their limiter'); }

  console.log('');
  console.log('3  the voices');
  { const sends=()=>HAS?[...(OUT.entries())].filter(([a,s])=>[...s].some(e=>e[1]===A.hzIn.__id)).length:0;
    const tr=rec('ambient techno'); d.track=tr; if(HAS) applyMfx(d,tr);
    const s0=sends(); const vc=Object.assign({},tr.voice.chd,{mode:'stab'});
    playChord(A.cBus,AC.currentTime+.1,[57,60,64],.5,.7,2000,vc,A.cdIn,A.cRvIn);
    const s1=sends();
    must('3  a chord of such a record sends into it', HAS&&s1>s0, (s1-s0)+' new send(s)');
    let gain=null; if(HAS){ for(const [a,s] of OUT.entries()) if([...s].some(e=>e[1]===A.hzIn.__id)) gain=a; }
    playChord(A.cBus,AC.currentTime+.1,[57,60,64],.5,.7,2000,Object.assign({},tr.voice.chd,{mode:'pad'}),A.cdIn,A.cRvIn,'pad');
    const s2=sends();
    must('3  the pad lane keeps its own space', s2===s1, (s2-s1)+' send(s) from the pad');
    const tH=rec('hard techno'); playChord(A.cBus,AC.currentTime+.1,[57,60,64],.5,.7,2000,Object.assign({},tH.voice.chd),A.cdIn,A.cRvIn);
    must('3  a record without a far field sends nothing', sends()===s2, (sends()-s2)+' send(s)');
    /* the send's level: the style's amount, a held chord half of it, the space move riding it */
    const before=new Set(HAS?[...OUT.keys()]:[]);
    playChord(A.cBus,AC.currentTime+.1,[57,60,64],.5,.7,2000,Object.assign({},tr.voice.chd,{mode:'stab',hzMul:2}),A.cdIn,A.cRvIn);
    const lv=[]; if(HAS) for(const [a,s] of OUT.entries()) if(!before.has(a)&&[...s].some(e=>e[1]===A.hzIn.__id)) lv.push(a);
    const hz0=tr.voice.chd.hz||{send:NaN}, want=hz0.send*2, got=lv.length?(GAINS.get(lv[0])||NaN):NaN;
    must('3  at the style\\u2019s amount, the space move riding it', HAS&&Math.abs(got-want)<1e-9, 'a stab under a x2 space move: send '+(isFinite(got)?got.toFixed(2):'-')+' (the style\\u2019s '+hz0.send+' x2)'); }

  console.log('');
  console.log('4  what runs');
  { const tH=rec('hard techno'); d.track=tH; if(HAS) applyMfx(d,tH);
    must('4  a record without it unplugs it all', HAS&&!A.hzGate.on&&!A.hzShGate.on&&!A.hzBloomGate.on, HAS?('send '+A.hzGate.on+', shimmer '+A.hzShGate.on+', bloom '+A.hzBloomGate.on):'-');
    const tA=rec('ambient techno'); d.track=tA; if(HAS) applyMfx(d,tA);
    must('4  a record with it plugs in what it asks for', HAS&&A.hzGate.on&&A.hzShGate.on&&A.hzBloomGate.on, HAS?('send '+A.hzGate.on+', shimmer '+A.hzShGate.on+', bloom '+A.hzBloomGate.on):'-');
    if(HAS) setEco(true);
    const eco=HAS&&A.hzGate.on&&!A.hzShGate.on&&!A.hzBloomGate.on;
    if(HAS) setEco(false);
    must('4  ECO keeps the tail and unplugs the shimmer and the bloom', eco, HAS?'':'-');
    must('4  ...and ECO off brings them back', HAS&&A.hzShGate.on&&A.hzBloomGate.on, HAS?('shimmer '+A.hzShGate.on+', bloom '+A.hzBloomGate.on):'-');
    const tD=rec('dub techno'); d.track=tD; if(HAS) applyMfx(d,tD);
    must('4  dub techno: the tail and the bloom, no shimmer', HAS&&A.hzGate.on&&!A.hzShGate.on&&A.hzBloomGate.on, HAS?('shimmer '+A.hzShGate.on):'-'); }

  console.log('');
  console.log('5  the freeze');
  { let planned=0, recs=0, wrong=0, first=0; const ex=[];
    for(let i=0;i<40;i++){ const tr=rec(i%2?'ambient techno':'deep minimal',1000+i); recs++;
      const P=HAS?horizonFreezePlan(tr):[]; if(P.length) planned++;
      let acc=0; const starts=tr.sections.map(sc=>{ const a=acc; acc+=sc.b; return a; });
      for(const z of P){ const k=starts.indexOf(z.from), sc=tr.sections[k];
        if(k<=0) first++; if(!(sc&&isBreakdown(sc,tr))||z.to!==starts[k]+sc.b||!(z.hold>z.from&&z.hold<z.to)) wrong++;
        if(ex.length<2) ex.push(sc.n+' '+z.from+'-'+z.to+' held from '+z.hold); } }
    must('5  planned in breakdowns, never the first section', HAS&&planned>5&&wrong===0&&first===0, planned+' of '+recs+' records ('+ex.join('; ')+')');
    const tr=rec('ambient techno',1001), p1=HAS?JSON.stringify(horizonFreezePlan(tr)):'', p2=HAS?JSON.stringify(horizonFreezePlan(rec('ambient techno',1001))):'x';
    must('5  the same record freezes where it did', HAS&&p1===p2&&p1!=='[]', p1);
    /* playing it: the bars of the plan, as horizonBar meets them */
    const t2=rec('ambient techno',1001); d.track=t2; if(HAS) applyMfx(d,t2);
    const Z=(t2._hzFreeze||[])[0];
    let held=null, open=null, swell=null, after=null, said=false;
    if(Z){ const L0=LOG.length; state.primary=0;
      horizonBar(d,t2,Z.from,AC.currentTime+.1); const fill=A.hzFeed.gain.value;
      horizonBar(d,t2,Z.hold,AC.currentTime+.2); held={feed:A.hzFeed.gain.value,fb:A.hzFb[7].gain.value}; swell=A.hzRet.gain.value/A.hzRet.base;
      horizonBar(d,t2,Z.to,AC.currentTime+.3); after={feed:A.hzFeed.gain.value,fb:A.hzFb[7].gain.value,ret:A.hzRet.gain.value/A.hzRet.base};
      said=LOG.slice(L0).some(m=>/hang in the air/.test(m)); open=fill; }
    const gF=HAS?Math.pow(10,-3*HZ_LINES[7]/HZ_FREEZE_RT):1, gN=HAS?Math.pow(10,-3*HZ_LINES[7]/t2.voice.chd.hz.rt):1;   // (v1.476 has neither)
    must('5  the breakdown fills the tail first', !!Z&&open===1, Z?('feed '+open+' at bar '+Z.from):'no freeze planned');
    must('5  then it is held: nothing new in, the decay four minutes', !!held&&held.feed===0&&Math.abs(held.fb-gF)<1e-9, held?('feed '+held.feed+', the longest line fed back at '+held.fb.toFixed(4)+' (four minutes: '+gF.toFixed(4)+')'):'-');
    must('5  swelling toward the drop', swell!=null&&swell>1.3, swell!=null?('return x'+swell.toFixed(2)):'-');
    must('5  and lets go when the next section starts', !!after&&after.feed===1&&Math.abs(after.fb-gN)<1e-9&&Math.abs(after.ret-1)<1e-9, after?('feed '+after.feed+', fed back at '+after.fb.toFixed(4)+', return x'+after.ret.toFixed(2)):'-');
    must('5  ...and says so', said, said?'the chords hang in the air':'nothing in the log');
    if(Z){ horizonBar(d,t2,Z.hold,AC.currentTime+.4); }
    const t3=rec('deep minimal',7); d.track=t3; if(HAS) applyMfx(d,t3);
    must('5  a load drops whatever was held', HAS&&A._hzFrozen==null&&A.hzFeed.gain.value===1, HAS?('frozen '+A._hzFrozen+', feed '+A.hzFeed.gain.value):'-'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
