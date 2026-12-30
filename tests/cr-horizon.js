require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.477 -- HORIZON, THE CHORDS' FAR FIELD; v1.478 -- REBUILT WITHOUT FEEDBACK. By request: "propose an audio effect
   for the chords track that makes it sound more immersive, spacey, wide, landscapey, eternal" -- "yes, with shimmer" --
   and then "in practice it immediately becomes a feedback mess": in Chrome, v1.477's drifting feedback network with the
   shimmer in its loop ran away within two seconds (+40-50 dB a second), where the emulator had it decaying. This suite
   reads the graph and the plan; tests/sound/sk-horizon.js listens to it.
     1  the registry: the styles that have a far field carry it in their profile (the horizon facet), every record of
        them carries it as voice.chd.hz, and a style without one has none;
     2  the deck: a send of its own, highpassed twice at 180 Hz, a sixteenth of the record's tempo before the tail, the
        tail a convolution with the length the style's decay picks (the three tails made with the decks, none at a
        load: the long one took 53 ms of Chrome's main thread), the return into the pump (it ducks under the kick)
        and past the chord lane's guard -- and NO LOOP: nothing in it can reach its own input again;
     3  the voices: every chord of such a record sends into it at the style's amount (a held chord a little less), the
        pad lane not, a record without it not; the space move rides it;
     4  what runs: a record without it unplugs the send, the shimmer and the bloom; ECO keeps the record's tail (every
        tail is 3.5 s since v1.482, so a swap only emptied the convolver: v1.490) and unplugs the shimmer and the bloom
        once they have faded; ECO off brings them back;
     5  the swell: planned on the record's own stream, in breakdowns, never the first section; the return rises toward
        the drop and settles when the next section starts; a load settles it.
   Every section fails on v1.476 (no far field); the loop check fails on v1.477. */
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
  const reach=(from,to,stop)=>{ const seen=new Set([from]), q=[from]; while(q.length){ const n=q.shift(); if(n===to) return true; if(stop&&stop.has(n)&&n!==from) continue; const o=OUT.get(n); if(o) for(const e of o) if(!seen.has(e[1])){ seen.add(e[1]); q.push(e[1]); } } return false; };
  const edge=(a,b)=>{ const o=OUT.get(a&&a.__id); return !!o&&[...o].some(e=>e[1]===(b&&b.__id)); };

  console.log('1  the registry');
  { const withHz=STYLE_NAMES.filter(n=>STYLES[n].horizon), without=STYLE_NAMES.filter(n=>!STYLES[n].horizon);
    must('1  the styles that are their space have one, the hard wing none', HAS&&withHz.length>=20&&withHz.includes('ambient techno')&&withHz.includes('deep minimal')&&!withHz.includes('hard techno')&&!withHz.includes('EBM'), withHz.length+' with, '+without.length+' without (hard techno, EBM, gqom ...)');
    const okFields=withHz.every(n=>{ const h=STYLES[n].horizon; return h.send>0&&h.send<=1&&h.rt>=3&&h.rt<=20&&h.shim>=0&&h.shim<=1&&h.bloom>=0&&h.bloom<=1&&h.swell>=0&&h.swell<1&&h.lp>=1500&&h.lp<=9000; });
    must('1  every facet in its bounds', HAS&&okFields, 'send, decay, shimmer, bloom and swell 0-1, the tail 1.5-9 kHz');
    must('1  dub techno keeps its dub echo for its identity: no shimmer', HAS&&STYLES['dub techno'].horizon.shim===0, 'shim '+(HAS?STYLES['dub techno'].horizon.shim:'-'));
    const tA=rec('ambient techno'), tH=rec('hard techno');
    must('1  a record carries its style\\u2019s far field', HAS&&!!tA.voice.chd.hz&&tA.voice.chd.hz.rt===STYLES['ambient techno'].horizon.rt&&!tH.voice.chd.hz, 'ambient techno '+JSON.stringify(tA.voice.chd.hz||null)+', hard techno '+JSON.stringify(tH.voice.chd.hz||null)); }

  console.log('');
  console.log('2  the deck');
  { const made=()=>HAS?Object.keys(HZ_IRS).filter(k=>k.indexOf(AC.sampleRate+':')===0).length:0, made0=made();
    must('2  a send of its own, and its return', HAS&&!!(A.hzIn&&A.hzRet&&A.hzConv), HAS?'send, tail, return':'no HORIZON on the deck');
    const two=HAS&&[A.hzHp,A.hzHp2].every(h=>h&&h.type==='highpass'&&h.frequency.value===180)&&edge(A.hzHp,A.hzHp2)&&edge(A.hzHp2,A.hzPre);
    must('2  the send is highpassed: nothing under the chords\\u2019 register', two, HAS?('two highpasses at '+A.hzHp.frequency.value+' Hz, 24 dB an octave, before the tail'):'-');
    const tr=rec('ambient techno'); if(HAS){ d.track=tr; applyMfx(d,tr); }
    const want=60/tr.bpm/4;
    must('2  a sixteenth of the record before the tail begins', HAS&&Math.abs(A.hzPre.delayTime.value-want)<1e-6, HAS?(A.hzPre.delayTime.value.toFixed(4)+' s at '+tr.bpm+' BPM'):'-');
    const kinds=HAS?['ambient techno','micro house','tech house'].map(st=>{ const t=rec(st); d.track=t; applyMfx(d,t); return st+' '+t.voice.chd.hz.rt+' s -> '+(A.hzConv.buffer===horizonIR(horizonKind(t.voice.chd.hz.rt))?horizonKind(t.voice.chd.hz.rt):'?'); }):[];
    must('2  the tail a convolution, its length the style\\u2019s decay picks', HAS&&kinds.length===3&&kinds.every(k=>!/\\?/.test(k)), kinds.join(', '));
    /* the three tails are made with the decks: making the long one at a load took 53 ms of Chrome's main thread */
    must('2  ...the three made with the decks, none at a load', HAS&&made0===3&&made()===3, made0+' made with the decks, '+(made()-made0)+' at the loads');
    /* no loop: from every node reachable from the send, the send is never reached again (v1.477's network looped, and
       in Chrome it ran away) */
    let loop=null; if(HAS){ const seen=new Set([A.hzIn.__id]), q=[A.hzIn.__id], stop=new Set([A.hzRet.__id]);
      while(q.length){ const n=q.shift(); if(n===A.hzRet.__id) continue; const o=OUT.get(n); if(o) for(const e of o){ if(e[1]===A.hzIn.__id||e[1]===A.hzConv.__id&&reach(A.hzConv.__id,n,stop)) loop=loop||n; if(!seen.has(e[1])){ seen.add(e[1]); q.push(e[1]); } } }
      if(!loop) for(const n of seen) if(n!==A.hzRet.__id&&reach(n,n===A.hzIn.__id?A.hzHp.__id:A.hzIn.__id,stop)&&n!==A.hzIn.__id) loop=n; }
    must('2  no loop anywhere in it: nothing reaches its own input again', HAS&&!loop, loop?('a loop through node '+loop):'a send, a tail, a return; the shimmer only feeds forward');
    must('2  the return ducks under the kick: into the pump', HAS&&reach(A.hzRet.__id,A.pump.__id), HAS?'hzRet -> fastIn -> pump':'-');
    must('2  ...and past the chord lane\\u2019s guard, never through it', HAS&&!reach(A.hzRet.__id,A.cGuard.in.__id)&&!reach(A.hzIn.__id,A.cGuard.in.__id), 'the space cannot push the chords into their limiter'); }

  console.log('');
  console.log('3  the voices');
  { const hzIn9=A.hzLvl||A.hzIn;   /* v1.490: the chords' sends go in through the chord level (hzLvl -> hzIn; review-v1.488.md H3) */
    const sends=()=>HAS?[...(OUT.entries())].filter(([a,s])=>[...s].some(e=>e[1]===hzIn9.__id)).length:0;
    const tr=rec('ambient techno'); d.track=tr; if(HAS) applyMfx(d,tr);
    const s0=sends(); const vc=Object.assign({},tr.voice.chd,{mode:'stab'});
    playChord(A.cBus,AC.currentTime+.1,[57,60,64],.5,.7,2000,vc,A.cdIn,A.cRvIn);
    const s1=sends();
    must('3  a chord of such a record sends into it', HAS&&s1>s0, (s1-s0)+' new send(s)');
    playChord(A.cBus,AC.currentTime+.1,[57,60,64],.5,.7,2000,Object.assign({},tr.voice.chd,{mode:'pad'}),A.cdIn,A.cRvIn,'pad');
    const s2=sends();
    must('3  the pad lane keeps its own space', s2===s1, (s2-s1)+' send(s) from the pad');
    const tH=rec('hard techno'); playChord(A.cBus,AC.currentTime+.1,[57,60,64],.5,.7,2000,Object.assign({},tH.voice.chd),A.cdIn,A.cRvIn);
    must('3  a record without a far field sends nothing', sends()===s2, (sends()-s2)+' send(s)');
    const before=new Set(HAS?[...OUT.keys()]:[]);
    playChord(A.cBus,AC.currentTime+.1,[57,60,64],.5,.7,2000,Object.assign({},tr.voice.chd,{mode:'stab',hzMul:1.4}),A.cdIn,A.cRvIn);
    const lv=[]; if(HAS) for(const [a,s] of OUT.entries()) if(!before.has(a)&&[...s].some(e=>e[1]===hzIn9.__id)) lv.push(a);
    const hz0=tr.voice.chd.hz||{send:NaN}, want=hz0.send*1.4, got=lv.length?(GAINS.get(lv[0])||NaN):NaN;
    must('3  at the style\\u2019s amount, the space move riding it', HAS&&Math.abs(got-want)<1e-9, 'a stab under the space move at x1.4: send '+(isFinite(got)?got.toFixed(2):'-')+' (the style\\u2019s '+hz0.send+' x1.4)'); }

  console.log('');
  console.log('4  what runs');
  { const tH=rec('hard techno'); d.track=tH; if(HAS) applyMfx(d,tH);
    must('4  a record without it unplugs it all', HAS&&!A.hzGate.on&&!A.hzShGate.on&&!A.hzBloomGate.on, HAS?('send '+A.hzGate.on+', shimmer '+A.hzShGate.on+', bloom '+A.hzBloomGate.on):'-');
    const tA=rec('ambient techno'); d.track=tA; if(HAS) applyMfx(d,tA);
    must('4  a record with it plugs in what it asks for', HAS&&A.hzGate.on&&A.hzShGate.on&&A.hzBloomGate.on, HAS?('send '+A.hzGate.on+', shimmer '+A.hzShGate.on+', bloom '+A.hzBloomGate.on):'-');
    /* v1.490 (review-v1.488.md, H7): since v1.482 every tail is 3.5 s, so ECO keeps the record's own -- a new buffer
       emptied the convolver for nothing -- and the shimmer and the bloom are unplugged once their 0.1 s fade has run */
    if(HAS) setEco(true);
    const kept=HAS&&A.hzConv.buffer===horizonIR(horizonKind(tA.voice.chd.hz.rt)), fading=HAS&&A.hzShGate.on&&A.hzBloomGate.on;
    if(HAS){ AC.currentTime+=1; fireEnded(); }
    const eco=HAS&&A.hzGate.on&&!A.hzShGate.on&&!A.hzBloomGate.on&&kept&&fading;
    const ecoSaid=HAS?('a tail of '+(A.hzConv.buffer?A.hzConv.buffer.duration.toFixed(1):'-')+' s, '+(kept?'its own':'swapped')+', send '+A.hzGate.on+', shimmer '+A.hzShGate.on+', bloom '+A.hzBloomGate.on+(fading?' (after their fade)':' (cut before their fade)')):'-';
    if(HAS) setEco(false);
    must('4  ECO keeps the tail, unplugs shimmer and bloom after their fade', eco, ecoSaid);
    must('4  ...and ECO off brings them back', HAS&&A.hzShGate.on&&A.hzBloomGate.on&&A.hzConv.buffer===horizonIR(horizonKind(tA.voice.chd.hz.rt)), HAS?('shimmer '+A.hzShGate.on+', bloom '+A.hzBloomGate.on):'-');
    const tD=rec('dub techno'); d.track=tD; if(HAS) applyMfx(d,tD);
    must('4  dub techno: the tail and the bloom, no shimmer', HAS&&A.hzGate.on&&!A.hzShGate.on&&A.hzBloomGate.on, HAS?('shimmer '+A.hzShGate.on):'-'); }

  console.log('');
  console.log('5  the swell');
  { let planned=0, recs=0, wrong=0, first=0; const ex=[];
    for(let i=0;i<40;i++){ const tr=rec(i%2?'ambient techno':'deep minimal',1000+i); recs++;
      const P=HAS?horizonSwellPlan(tr):[]; if(P.length) planned++;
      let acc=0; const starts=tr.sections.map(sc=>{ const a=acc; acc+=sc.b; return a; });
      for(const z of P){ const k=starts.indexOf(z.from), sc=tr.sections[k];
        if(k<=0) first++; if(!(sc&&isBreakdown(sc,tr))||z.to!==starts[k]+sc.b||!(z.rise>z.from&&z.rise<z.to)) wrong++;
        if(ex.length<2) ex.push(sc.n+' '+z.from+'-'+z.to+' rising from '+z.rise); } }
    must('5  planned in breakdowns, never the first section', HAS&&planned>5&&wrong===0&&first===0, planned+' of '+recs+' records ('+ex.join('; ')+')');
    const SP=HAS?[...Array(40)].map((_,i)=>1000+i).find(sd=>horizonSwellPlan(rec('ambient techno',sd)).length):1001;   // an ambient techno record with a swell
    const p1=HAS?JSON.stringify(horizonSwellPlan(rec('ambient techno',SP))):'', p2=HAS?JSON.stringify(horizonSwellPlan(rec('ambient techno',SP))):'x';
    must('5  the same record swells where it did', HAS&&p1===p2&&p1!=='[]', 'seed '+SP+': '+p1);
    const t2=rec('ambient techno',SP); d.track=t2; if(HAS) applyMfx(d,t2);
    const Z=(t2._hzSwell||[])[0]; let up=null, after=null, said=false;
    if(Z){ const L0=LOG.length; state.primary=0;
      horizonBar(d,t2,Z.from,AC.currentTime+.1); const atFrom=A.hzRet.gain.value/A.hzRet.base;
      horizonBar(d,t2,Z.rise,AC.currentTime+.2); up=A.hzRet.gain.value/A.hzRet.base;
      horizonBar(d,t2,Z.to,AC.currentTime+.3); after=A.hzRet.gain.value/A.hzRet.base;
      said=LOG.slice(L0).some(m=>/far field rises/.test(m));
      must('5  the breakdown\\u2019s first bars as they are', Math.abs(atFrom-1)<1e-9, 'return x'+atFrom.toFixed(2)+' at bar '+Z.from); }
    else must('5  the breakdown\\u2019s first bars as they are', false, 'no swell planned');
    must('5  then the return rises toward the drop', up!=null&&up>1.4, up!=null?('return x'+up.toFixed(2)):'-');
    must('5  and settles when the next section starts', after!=null&&Math.abs(after-1)<1e-9, after!=null?('return x'+after.toFixed(2)):'-');
    must('5  ...and says so', said, said?'the far field rises':'nothing in the log');
    if(Z) horizonBar(d,t2,Z.rise,AC.currentTime+.4);
    const t3=rec('deep minimal',7); d.track=t3; if(HAS) applyMfx(d,t3);
    must('5  a load settles it', HAS&&A._hzSwell==null&&Math.abs(A.hzRet.gain.value/A.hzRet.base-1)<1e-9, HAS?('swelling '+A._hzSwell+', return x'+(A.hzRet.gain.value/A.hzRet.base).toFixed(2)):'-'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
