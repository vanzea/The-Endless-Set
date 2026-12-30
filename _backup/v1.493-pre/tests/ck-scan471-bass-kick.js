require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.471 -- THE v1.470 SCAN, PACKAGE C: THE BASS AND THE KICK. What was heard, and what is meant:
     1  the bass swooped into notes from pitches nobody played (the slide source written with the note and never
        updated by the passes after it, the sub's layers starting from the target's octave, octave-lifted windows
        lifting the note but not its source, and four models listed as gliding with fixed oscillators) -- meant: a
        slide starts where the bass was. Checked on the written line, on records played through the scheduler with
        every bass note intercepted (the lifted window included), on the sub's two layers, and on every model the
        writers may slide;
     2  the 303 bypassed the bass highpass its low end sets ("highpassed at 70-95 Hz" on the panel, its lowest notes
        on the kick's fundamental) -- meant: the kick owns the sub. The acid voice's output, followed through the graph;
     3  the moog and reese drives were a clipper: three saws met a curve normalised for one -- meant: saturation. The
        drives' static transfer, read off the nodes they build: the domain covers the oscillators' sum, the level is
        held below the knee, and the 303's curve is the one it had, on twice the domain;
     4  the log drum's knock stood 3.8 dB forward of where v1.465 put it -- meant: the log drum owns the low end. The
        knock's level, from the kick bank's own measurement, at -18.0 LK a hit (v1.465's), once however often asked;
     5  the gear change left the kick, the low tom and the modular in the old key -- meant: it lifts everything. A
        record played across its change: the kick a semitone up (rendered at load, none rendered in the scheduler, and
        pinned), the tom a semitone up, the modular in the new key;
     6  modular register B played a natural 2nd in phrygian (a fixed +7) -- meant: a fifth through the scale;
     7  the kick's edge cases: at 24 and 16 kHz the tight and blip clicks spiked and the kick came out light, a typed
        code, a favourite, a history replay and the closer reached the scheduler unrendered, and the long booms were
        cut at 1.4 s -- meant: the same kick at any rate, rendered before the scheduler needs it, and a tail that ends.
   Every section fails on v1.470. */
/* this suite's own param mock: every automation call is kept, in order, on the param (ev) */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<4000) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const warn0=console.warn; console.warn=function(){};   // validateTrack's notes are not this suite's subject
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const sect=(f)=>{ try{ f(); }catch(e){ must('the section ran', false, String(e&&e.message||e).slice(0,90)); } };
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const rec=(i,style,salt,o)=>composeTrack(Object.assign({seed:S9(i,salt||471),style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:3+(i%6),personaIdx:i%PERSONAS.length,producerIdx:i%PRODUCERS.length},o||{}));
  const reset=()=>{ state.queued=null; state.slamPending=null; state.inTransition=false; state.commissioning=false; state.closing=false; state.afterBridge=null; state.jamOn=false; state.primary=0; transport.running=true; };
  function play(tr,bars,from,keep){ const d=decks[0]; reset(); loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; d.xGain=1; d.step=(from||0)*16; d.barCache={bar:-1};
    const sd=60/tr.bpm/4, n=Math.min(tr.totalBars-(from||0),bars||tr.totalBars)*16;
    for(let k=0;k<n;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); }
    AC.currentTime+=4; fireEnded(); if(!keep) prune(); return d; }   // keep: the graph as built, for a check that follows it
  /* the oscillators and gains a call builds */
  function built(f){ const mkO=AC.createOscillator.bind(AC), mkG=AC.createGain.bind(AC), mkW=AC.createWaveShaper.bind(AC), O=[], G=[], W=[];
    AC.createOscillator=function(){ const o=mkO(); O.push(o); return o; }; AC.createGain=function(){ const g=mkG(); G.push(g); return g; }; AC.createWaveShaper=function(){ const w=mkW(); W.push(w); return w; };
    try{ f(); } finally{ AC.createOscillator=mkO; AC.createGain=mkG; AC.createWaveShaper=mkW; } return {O,G,W}; }
  const startHz=p=>{ const e=p.ev.find(x=>x[0]==='setValueAtTime'); return e?e[1]:p.value; };
  const rampTo=p=>{ const e=p.ev.filter(x=>x[0]==='exponentialRampToValueAtTime'||x[0]==='setTargetAtTime').pop(); return e?e[1]:null; };
  const near=(a,b,e)=>Math.abs(a-b)<=(e||1e-6);
  const pcOf=hz=>((Math.round(69+12*Math.log2(hz/440))%12)+12)%12;
  const dB=x=>x>0?20*Math.log10(x):-Infinity;
  const GROOVE=['micro house','chillwave','downtempo','jazz electronic','soul house','organic beats','rominimal','hyperpop','bassline'];

  console.log('1  a slide starts at the pitch that was sounding');
  sect(()=>{ const R=[]; let wN=0, wS=0;
    for(let i=0;i<GROOVE.length*6;i++){ const tr=rec(i,GROOVE[i%GROOVE.length]); R.push(tr);   /* six a style (v1.490): their cells (BASS_CELL) slide less than the Euclid did, so the sample is doubled to keep the count */
      for(const line of [tr.bass,tr.bassB].filter(Boolean)){ const o=line.slice().sort((a,b)=>a.s-b.s), L=tr.oddL||16;
        o.forEach((n,j)=>{ for(const k of ['g','g2']){ if(n[k]==null) continue; wN++; const pv=o[(j-1+o.length)%o.length], gap=(((n.s-pv.s)%L)+L)%L;
          if(o.length<2||pv.p!==n[k]||gap<1||gap>4) wS++; } }); } }
    must('1  written: every slide from the note before it, as it stands', wN>40&&wS===0, wS+' of '+wN+' slides from another pitch (v1.470: 26-83% on these styles)');
    let C=null; const k0=bassModels; bassModels=function(out,t,midi,dur,v,cutoff,vc,send,gf){ if(C) C.push({midi,gf,step:decks[0].step}); return k0.apply(this,arguments); };
    let sl=0, off=0, none=0, slL=0, offL=0;
    try{ for(let i=0;i<GROOVE.length;i++){ C=[]; play(R[i],40); const c9=C; C=null;
        for(let j=0;j<c9.length;j++){ const c=c9[j]; if(c.gf==null||c.gf===c.midi) continue; sl++; const pv=j>0?c9[j-1]:null;
          if(!pv||c.step-pv.step<1||c.step-pv.step>4) none++; else if(pv.midi!==c.gf) off++; } }
      /* a window the theme develops by octave: every note lifted, so is what it slides from */
      const tr=R.find(t=>t.bass.some(n=>n.g!=null)&&t.voice.bass.model!=='303');
      if(tr){ tr.theme=Object.assign({},tr.theme||{},{motif:'bass',role:'bass',dev:'octave',win:8,plan:Array(64).fill('develop')}); C=[]; play(tr,32,16); const c9=C; C=null;
        for(let j=1;j<c9.length;j++){ const c=c9[j]; if(c.gf==null||c.gf===c.midi) continue; slL++; if(c9[j-1].midi!==c.gf||c.step-c9[j-1].step>4) offL++; } } }
    finally{ bassModels=k0; C=null; }
    must('1  played: every slide from the last note, within four steps', sl>50&&off===0&&none===0,   /* v1.490: >200 until the cells, whose walks and long notes glide less (68 over these nine) */ sl+' slides over '+GROOVE.length+' records: '+off+' from another pitch, '+none+' from no note at all');
    must('1  ... and in a window lifted an octave, from the lifted note', slL>10&&offL===0, slL+' slides, '+offL+' from the unlifted pitch');
    /* the sub: G2 into G1 and back -- both notes' sines sit at 49 Hz (the 40 Hz floor), only the harmonic layer moves */
    const sub=(midi,gf)=>{ const b=built(()=>playBass(AC.createGain(),1,midi,.4,.8,900,{model:'sub',subChar:'deep'},null,gf)); return b.O.map(o=>startHz(o.frequency)); };
    const a=sub(31,43), b=sub(43,31);
    must('1  the sub: each layer starts at the source note\\'s own octave', near(a[0],m2f(31),1e-3)&&near(a[1],m2f(43),1e-3)&&near(b[0],m2f(31),1e-3)&&near(b[1],m2f(31),1e-3),
      'G2 into G1: the sine from '+a[0].toFixed(1)+' Hz, the harmonic from '+a[1].toFixed(1)+'; G1 into G2: from '+b[0].toFixed(1)+' and '+b[1].toFixed(1)+' (v1.470: 98 and 24.5)');
    /* every model a writer may slide moves its pitch, and none it may not is written a slide */
    const moves=m=>{ const b=built(()=>playBass(AC.createGain(),1,45,.4,.8,900,{model:m,q:7,cut:1,det:7,dec:1,subChar:'deep',slide:true},null,40));
      return b.O.some(o=>{ const s=startHz(o.frequency), e=rampTo(o.frequency); return e!=null&&Math.abs(s-e)>1; }); };
    const stuck=[...BASS_GLIDE].filter(m=>!moves(m));
    let wrote=0, nG=0; for(let i=0;i<12;i++){ const t=rec(i,['bassline','uk garage','filter house','psytrance'][i%4],473); const m=t.voice.bass.model; if(BASS_GLIDE.has(m)) continue; nG++;
      for(const line of [t.bass,t.bassB].filter(Boolean)) for(const n of line) if(n.g!=null||n.g2!=null) wrote++; }
    must('1  every model listed as gliding glides; no other is written one', stuck.length===0&&wrote===0&&!BASS_GLIDE.has('psy')&&nG>=4, (stuck.length?stuck.join(', ')+' do not move':BASS_GLIDE.size+' models move')+'; '+wrote+' slides written for '+nG+' records whose model cannot glide');
    prune(); });

  console.log('');
  console.log('2  the 303 passes the bass highpass its low end sets');
  sect(()=>{ let tr=null; for(let i=0;i<60&&!tr;i++){ const t=rec(i,['acid','braindance'][i%2],475); if(t.voice.bass.model==='303'&&t.lowEnd&&t.lowEnd.hp>0) tr=t; }
    let ok=false, why='no acid record with a highpass';
    if(tr){ const d=play(tr,8,24,true), A=d.audio, V=A.acid;
      const from=new Set(V?[V.vca.__id]:[]); for(const e of edges) if(from.has(e[0])&&names[e[1]]==='gain') from.add(e[1]);
      const into=new Set(edges.filter(e=>from.has(e[0])).map(e=>e[1]));
      ok=!!V&&into.has(A.bassHP.__id)&&!into.has((A.fastIn||A.pump).__id); why='an acid record highpassed at '+Math.round(tr.lowEnd.hp)+' Hz: the 303 '+(into.has(A.bassHP.__id)?'reaches the bass highpass':'goes straight to the bus'); }
    prune(); must('2  on a record whose low end sets a highpass, the 303 takes it', ok, why); });

  console.log('');
  console.log('3  a drive inside a voice saturates; it does not clip');
  sect(()=>{ const xfer=(w,gi,go)=>{ const c=w.curve, n=c.length; return x=>{ const u=Math.max(-1,Math.min(1,x*gi)), v=(u+1)/2*(n-1), k=Math.min(n-2,Math.floor(v)); return go*(c[k]+(c[k+1]-c[k])*(v-k)); }; };
    const stage=b=>{ const w=b.W[0]; if(!w) return null; const gi=b.G.find(g=>edges.some(e=>e[0]===g.__id&&e[1]===w.__id)), go=b.G.find(g=>edges.some(e=>e[0]===w.__id&&e[1]===g.__id)&&!g.gain.ev.length);   // a make-up gain, not the voice's envelope
      return {w,gi:gi?gi.gain.value:1,go:go?go.gain.value:1}; };
    const vm={model:'moog',q:7,cut:1,det:7,dec:1,drive:1.2,subMix:.2}, q=2.2;
    const m=stage(built(()=>playBass(AC.createGain(),1,40,.4,.8,900,vm,null,null)));
    const fm=m&&xfer(m.w,m.gi,m.go), domM=m?1/m.gi:0, slope=m?(fm(1e-3)-fm(-1e-3))/2e-3:0;
    /* the eased drive (v1.490, VOICE_UPGRADES.drive): half the note into the curve and the level made up to where the
       plan measured it (LEVEL_CAL.bassEase), so the small-signal gain is the make-up over 1/ease, not 1 */
    const ez9=(typeof VOICE_UPGRADES!=='undefined'&&VOICE_UPGRADES.drive&&typeof BASS_DRIVE_EASE!=='undefined'&&BASS_DRIVE_EASE.moog)?BASS_DRIVE_EASE.moog*LEVEL_CAL.bassEase.moog:1;
    must('3  the moog: the curve covers its saws\\' peaks, the level is held', !!m&&domM>=5.99&&near(slope,ez9,.01), m?'the curve spans +-'+domM.toFixed(1)+' (three saws and their resonance peak near 4.5), small-signal gain '+slope.toFixed(3)+' (v1.470: +-3, '+(q/Math.tanh(q)).toFixed(2)+')':'no drive');
    const dk={i:0,audio:{pump:AC.createGain()},track:{voice:{bass:{}}}};
    const a=stage(built(()=>acidVoice(dk,{model:'303',q:7,cut:1,drive:1.2,wave:'sawtooth'},null)));
    let err=0; const fa=a&&xfer(a.w,a.gi,a.go); if(fa) for(let x=-3;x<=3;x+=.01) err=Math.max(err,Math.abs(fa(x)-Math.tanh(q*x)/Math.tanh(q)));
    must('3  the 303: the curve it had, on twice the domain', !!a&&1/a.gi>=5.99&&err<2e-3, a?'the curve spans +-'+(1/a.gi).toFixed(1)+', within '+err.toExponential(1)+' of tanh(qx)/tanh(q) inside +-3 (v1.470: +-3)':'no drive');
    prune(); });

  console.log('');
  console.log('4  the log drum\\'s knock sits where v1.465 put it');
  sect(()=>{ const sr=AC.sampleRate, lv=K=>{ const E=kickEntry(K,sr); return E.lk+20*Math.log10(E.norm); };
    const am=[], ah=[]; for(let i=0;i<12;i++){ const t=rec(i,'amapiano',477); if(t.lowEnd&&t.lowEnd.relationship==='logdrum') am.push(t); const u=rec(i,'afro house',477); if(!(u.lowEnd&&u.lowEnd.relationship==='logdrum')) ah.push(u); }
    const L=am.map(t=>lv(t.voice.kick)), H=ah.map(t=>lv(t.voice.kick)), lo=Math.min(...L), hi=Math.max(...L);
    must('4  a knock at -18.0 LK a hit at velocity 1, as at v1.465', am.length>=8&&lo>-18.3&&hi<-17.7, am.length+' log-drum records: '+lo.toFixed(2)+' to '+hi.toFixed(2)+' LK (v1.470: -14.2, the plan\\'s full kick)');
    const K=am[0]&&am[0].voice.kick, l0=K&&K.lvl; if(K) kickLogDrum(K);
    must('4  ... once, however often the low end is read', !!K&&K.lvl===l0&&ah.length>=4&&H.every(x=>near(x,LEVEL_PLAN.lanes.kick.lk-20*Math.log10(LEVEL_PLAN.vRef),.1)), (K?'lvl '+l0+' then '+K.lvl:'?')+'; afro house without a log drum at '+H.map(x=>x.toFixed(1)).join('/')+' LK'); });

  console.log('');
  console.log('5  the gear change lifts the kick, the low tom and the modular');
  sect(()=>{ const sr=AC.sampleRate, ST0=global.setTimeout; global.setTimeout=(f)=>{ try{ f(); }catch(e){} return 0; };   // the main thread's small tasks run at once here
    KICK_WORK.ok=false; KICK_WORK.w=null;
    /* a filter house record with the gear change, whose two bars before it have the kick and the low tom (v1.489: a
       breakdown before the last peak lets the kick go on most of the house wing's records now, and seed 27's does) */
    let fh=null; for(let i9=27;i9<400&&!fh;i9++){ const t9=rec(i9,'filter house'), sb9=t9.harm&&t9.harm.shiftBar; if(sb9>=0&&t9.tom&&[sb9-2,sb9-1].every(b9=>{ const sc9=sectionAt(t9,b9); return sc9&&sc9.m&&sc9.m.k; })) fh=t9; }
    const ht=rec(30,'hard techno');
    const go=(tr,hooks)=>{ const sb=tr.harm.shiftBar, keep={}; for(const k of Object.keys(hooks)){ keep[k]=eval(k); const h=hooks[k], f=keep[k]; eval(k+'=function(){ try{ h.apply(this,arguments); }catch(e){} return f.apply(this,arguments); }'); }
      let rn=0; const R0=OpenKick.render; try{ const d=decks[0]; reset(); loadDeck(0,tr); OpenKick.render=function(){ rn++; return R0.apply(this,arguments); }; playOn(d,tr,sb-2,4); } finally{ OpenKick.render=R0; for(const k of Object.keys(hooks)) eval(k+'=keep[k]'); } return rn; };
    function playOn(d,tr,from,bars){ transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; d.xGain=1; d.step=from*16; d.barCache={bar:-1};
      const sd=60/tr.bpm/4; for(let k=0;k<bars*16;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); } AC.currentTime+=4; fireEnded(); prune(); }
    const kick=[], tom=[]; let pinned=false;
    const rn=go(fh,{playKick:(out,t,v,vc)=>{ if(vc&&vc.patch) kick.push({bar:Math.floor(decks[0].step/16),hz:vc.patch.osc1_pitch,f1:vc.f1}); },
                    playLowTom:(out,t,v,vc)=>{ tom.push({bar:Math.floor(decks[0].step/16),f:vc&&vc.f}); },
                    playModularBlip:()=>{}});
    try{ pinned=kickPinned().has(kickKey(kickShifted(kickVoiceOf(fh.voice.kick),1),sr)); }catch(e){}
    const sb=fh.harm.shiftBar, kb=kick.filter(x=>x.bar<sb), ka=kick.filter(x=>x.bar>=sb), tb=tom.filter(x=>x.bar<sb), ta=tom.filter(x=>x.bar>=sb), up=Math.pow(2,1/12);
    const kOk=kb.length>4&&ka.length>4&&kb.every(x=>near(x.hz,kb[0].hz,1e-9))&&ka.every(x=>near(x.hz/kb[0].hz,up,1e-9));
    must('5  the kick: from the change on, its own patch a semitone up', kOk, kb.length+' kicks before bar '+sb+', '+ka.length+' after, tail '+(kb[0]?kb[0].f1.toFixed(1):'?')+' -> '+(ka[0]?ka[0].f1.toFixed(1):'?')+' Hz');
    must('5  ... rendered at load, never in the scheduler, and pinned', rn===0&&pinned, rn+' render(s) across the change; '+(pinned?'pinned with the record':'not pinned'));
    must('5  the low tom: a semitone up from the change on', tb.length>0&&ta.length>0&&ta.every(x=>near(x.f/tb[0].f,up,1e-9)), tb.length+' toms before, '+ta.length+' after, '+(tb[0]?tb[0].f.toFixed(1):'?')+' -> '+(ta[0]?ta[0].f.toFixed(1):'?')+' Hz');
    /* the modular, struck as the scheduler strikes it, before and after the change: its notes in the key that sounds */
    const blip=(tr,pos,useB,sh)=>{ const d={audio:decks[0].audio,modReg:{pit:tr.modular.reg.pit.slice(),bits:tr.modular.reg.bits.slice()},barCache:{h:{sh,f:0,mj:false,o:0}}}; const b=built(()=>playModularBlip(d,1,tr,pos,.1,useB)); return b.O.length?b.O[0].frequency.value:null; };
    const inKey=(hz,tr,sh)=>{ const pc=(((Math.round(69+12*Math.log2(hz/440))-tr.rootMidi-sh)%12)+12)%12; return tr.scale.indexOf(pc)>=0; };
    let n1=0, k1=0; for(let p=0;p<ht.modular.reg.len;p++){ const pool=ht.modular.pool[ht.modular.reg.pit[p]], pc0=((pool%12)+12)%12; if(ht.scale.indexOf(pc0)<0) continue; const f=blip(ht,p,false,1); n1++; if(f&&inKey(f,ht,1)) k1++; }
    must('5  the modular: in the new key from the change on', n1>0&&k1===n1, k1+' of '+n1+' register-A notes in the lifted key ('+ht.genre+', '+scaleName(ht.scale)+')');
    global.setTimeout=ST0; });

  console.log('');
  console.log('6  modular register B, a fifth through the scale');
  sect(()=>{ const P9=[20,30,71,112,173,190].map(i=>rec(i,['psytrance','hard techno','IDM','dubstep 140','hard techno','dubstep 140'][[20,30,71,112,173,190].indexOf(i)])).filter(t=>t.modular&&t.modular.regB);
    /* v1.492: a record's register B is its family's and style's draw now, so the six above may carry fewer of them --
       more phrygian records are searched until there are six */
    for(let i9=200;P9.length<6&&i9<1400;i9++){ const t9=rec(i9,['psytrance','hard techno','IDM','dubstep 140'][i9%4]); if(t9.modular&&t9.modular.regB&&/phrygian/.test(scaleName(t9.scale))) P9.push(t9); }
    let n=0, out=0, ex=[], blipOff=0;
    for(const tr of P9){ const R=tr.modular.regB;
      for(let p=0;p<R.len;p++){ const pool=tr.modular.pool[R.pit[p]], pc0=((pool%12)+12)%12; if(tr.scale.indexOf(pc0)<0) continue;
        const d={audio:decks[0].audio,modReg:{pit:tr.modular.reg.pit.slice(),bits:tr.modular.reg.bits.slice()},barCache:{h:{sh:0,f:0,mj:false,o:0}}};
        /* the note every family strikes (modularVoice and the blip both play modularMidi); the blip's own oscillator too */
        const m9=modularMidi(tr,d,p,true), f=m2f(m9); n++;
        if(!tr.modular.fam||tr.modular.fam==='blip'){ const b=built(()=>playModularBlip(d,1,tr,p,.1,true)); const fo=b.O.length?b.O[0].frequency.value:null; if(fo&&Math.abs(1200*Math.log2(fo/f))>1) blipOff++; }
        const pc=(((Math.round(69+12*Math.log2(f/440))-tr.rootMidi)%12)+12)%12; if(tr.scale.indexOf(pc)<0){ out++; if(ex.length<3) ex.push(tr.genre+' '+scaleName(tr.scale)+': pool '+pool+' -> pc '+pc); } } }
    if(blipOff){ out+=blipOff; ex.push(blipOff+' blip(s) struck off their note'); }
    must('6  every register-B note of a phrygian record is in its scale', P9.length>=4&&n>20&&out===0, out+' of '+n+' notes outside it over '+P9.length+' records'+(ex.length?' ('+ex.join('; ')+')':'')); prune(); });

  console.log('');
  console.log('7  the kick at any rate, ready before the scheduler, and its tail');
  sect(()=>{ const lvAt=(K,sr)=>{ const d=kickRenderData(K,1,1,sr); let pk=0; for(const x of d) pk=Math.max(pk,Math.abs(x)); const lk=kickLoudness(d,sr), nm=Math.min(Math.pow(10,(kickTarget(K)-lk)/20),KICK_RENDER.peakCap/Math.max(1e-6,pk)); return {lv:lk+20*Math.log10(nm),pk}; };
    const T=[]; for(let i=0;i<4;i++) for(const st of ['micro house','rominimal','raster']) T.push(rec(i,st,479).voice.kick);
    let worst=0, spike=0; const fam=new Set();
    for(const K of T){ fam.add(K.family); const ref=lvAt(K,48000); for(const sr of [24000,16000]){ const x=lvAt(K,sr); worst=Math.max(worst,Math.abs(x.lv-ref.lv)); spike=Math.max(spike,x.pk); } }
    must('7  at 24 and 16 kHz the tight and blip kicks keep their level', worst<2&&spike<3, [...fam].join(' and ')+', '+T.length+' kicks: within '+worst.toFixed(1)+' dB of 48 kHz, peaks to '+spike.toFixed(2)+' (v1.470: 9-11 dB light at 16 kHz, a full-scale tick)');
    const same=T.every(K=>JSON.stringify(kickVariantPatch(K,1,1,44100))===JSON.stringify(kickVariantPatch(K,1,1))&&JSON.stringify(kickVariantPatch(K,1,1,48000))===JSON.stringify(kickVariantPatch(K,1,1)));
    must('7  ... and at 44.1 and 48 kHz nothing moves', same, same?'the patches as v1.470 renders them':'a patch changed');
    /* the queue sites without the commission: their records' base hits are in the bank when they are queued */
    KICK_WORK.ok=false; KICK_WORK.w=null; const sr=AC.sampleRate, has=tr=>!!(tr&&KICK_BANK.patches.has(kickKey(kickVoiceOf(tr.voice.kick),sr)));
    const ST0=global.setTimeout; global.setTimeout=(f)=>{ try{ f(); }catch(e){} return 0; };
    const ready={}; let rn=-1;
    try{ reset(); const cur=rec(1,'tech house',481); loadDeck(0,cur); decks[0].playing=true; state.nightOver=false;
      const spec=parseTrackCode(trackCode(rec(2,'uk garage',481))); KICK_BANK.patches.clear();
      cueCodeTrack(spec,true); ready.code=has(state.queued); const q=state.queued;
      KICK_BANK.patches.delete(kickKey(kickVoiceOf(q.voice.kick),sr)); state.queued=null; commissionCloser(cur); ready.closer=has(state.queued);
      state.queued=null; state.closing=false; try{ EL('#closeBtn').onclick({}); }catch(e){} ready.close=has(state.queued);
      const R0=OpenKick.render; let n9=0; OpenKick.render=function(){ n9++; return R0.apply(this,arguments); }; try{ loadDeck(1,state.queued); } finally{ OpenKick.render=R0; } rn=n9; }
    finally{ global.setTimeout=ST0; reset(); state.closing=false; state.nightOver=false; }
    must('7  a code, the closer and CLOSE: the kick rendered as they queue', ready.code&&ready.closer&&ready.close&&rn===0, 'typed code '+(ready.code?'ready':'NOT ready')+', closer '+(ready.closer?'ready':'NOT ready')+', CLOSE '+(ready.close?'ready':'NOT ready')+'; '+rn+' render(s) when its deck loads');
    /* the long booms: rendered until they have died away, not cut at 1.4 s */
    const B=[]; for(let i=0;i<24&&B.length<6;i++){ const t=rec(i,['hyperpop','footwork','bass pop','deep reggaeton'][i%4],483), K=t.voice.kick, p=kickVariantPatch(K,1,1); if(.03+7*Math.max(p.osc1_decay/1000,(p.osc2_level||0)>.05?p.osc2_decay/1000:0)>1.45) B.push(K); }
    let endW=-Infinity, durMax=0; for(const K of B){ const d=kickRenderData(K,1,1,44100); let pk=0; for(const x of d) pk=Math.max(pk,Math.abs(x)); let e=0; const n0=d.length-Math.round(.034*44100); for(let j=n0;j<n0+Math.round(.02*44100);j++) e=Math.max(e,Math.abs(d[j])); endW=Math.max(endW,dB(e/pk)); durMax=Math.max(durMax,d.length/44100); }
    must('7  a long boom rings out before its render ends', B.length>=3&&endW<-45&&durMax<=2.5+1e-9, B.length+' booms past 1.4 s: rendered to '+durMax.toFixed(2)+' s, the last 20 ms at '+endW.toFixed(1)+' dB at most (v1.470: cut at 1.4 s)'); });

  console.warn=warn0;
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
