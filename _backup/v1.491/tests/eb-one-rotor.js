require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- ONE ROTOR PER DECK (review-v1.488.md, H18). The organ's Leslie and the rhodes tremolo were an LFO built per
   chord and started at the next rising zero of one global phase -- only if that came before the chord ended. The slow
   Leslie turns once in 1.2 s, so a stab usually ended first: the rotor started on 294 of 1,559 organ chords in the
   review's census, and the LFOs that never started stayed wired to their chord (a source that never ends is never
   swept): 270 of them still held after 67 minutes. Now a deck has one rotor per rate, which every chord joins while
   it sounds. Organ and rhodes records played through the scheduler, their chord lane only, in the mock graph:
     1  every organ chord's Leslie moves: an oscillator at the record's rotor rate is running through the whole chord,
        and wired;
     2  every rhodes chord's tremolo the same;
     3  no rotor oscillator is built that never starts;
     4  nothing stays attached: once the chords have ended, no rotor depth feeds a chord's delay line or panner;
     5  the deck's sleep stops its rotors, and the next record's chords have a running one again. */
global.PID=new WeakMap(); global.PNEXT=0; global.PCONN=new Map();   // live param connections: from a gain to a param, by id
const pidOf=p=>{ let k=PID.get(p); if(!k){ k=++PNEXT; PID.set(p,k); } return k; };
const cg0=Ctx.prototype.createGain;
Ctx.prototype.createGain=function(){ const n=cg0.apply(this,arguments), c=n.connect, d=n.disconnect;
  n.connect=function(t){ if(t&&typeof t==='object'&&!t.__id){ const k=n.__id+'>'+pidOf(t); PCONN.set(k,(PCONN.get(k)||0)+1); } return c.apply(this,arguments); };
  n.disconnect=function(t){ if(t&&typeof t==='object'&&!t.__id) PCONN.delete(n.__id+'>'+pidOf(t)); else if(!t) for(const k of [...PCONN.keys()]) if(k.startsWith(n.__id+'>')) PCONN.delete(k); return d.apply(this,arguments); };
  return n; };
global.pidOf=pidOf;
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  CT=()=>AC.currentTime;
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push(f); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  /* the rotor oscillators: every oscillator made while an organ or rhodes chord is built, kept with what it was for */
  const OSC=[], CHORDS=[], PARAMS=new Set(); let IN=null;
  const co=AC.createOscillator.bind(AC); AC.createOscillator=function(){ const o=co(); if(IN) OSC.push({o,kind:IN.kind,deck:IN.deck}); return o; };
  const cd=AC.createDelay.bind(AC), cp=AC.createStereoPanner.bind(AC);
  AC.createDelay=function(){ const n=cd.apply(null,arguments); if(IN&&IN.kind==='organ') PARAMS.add(pidOf(n.delayTime)); return n; };
  AC.createStereoPanner=function(){ const n=cp.apply(null,arguments); if(IN) PARAMS.add(pidOf(n.pan)); return n; };
  /* a chord built on the deck's own context: a record that resamples its chords also renders them offline, on a context
     of its own, which has rotors of its own */
  const MAIN=AC, wrap=(name,kind)=>{ const f=eval(name); eval(name+'=function(C){ if(AC!==MAIN) return f.apply(this,arguments); IN={kind:"'+kind+'",deck:CURDECK}; try{ return f.apply(this,arguments); }finally{ const r=('+JSON.stringify(kind)+'==="organ")?(C.vc.leslie==="fast"?6.3:.83):((C.vc.trem||{rate:4.2}).rate); CHORDS.push({kind:"'+kind+'",t:C.t,dur:C.dur,rate:r,deck:CURDECK}); IN=null; } }'); };
  global.CURDECK=0; wrap('chordOrgan','organ'); wrap('chordRhodes','rhodes');
  const M=o=>META.get(o);
  const running=(ch)=>OSC.some(x=>x.kind===ch.kind&&x.deck===ch.deck&&Math.abs(x.o.frequency.value-ch.rate)<1e-9&&M(x.o)&&M(x.o).started!=null&&M(x.o).started<=ch.t+1e-9&&(M(x.o).stop==null||M(x.o).stop>=ch.t+ch.dur-1e-9)&&(OUT.get(x.o.__id)||new Set()).size>0);
  const ST=Object.keys(STYLES), find=(eng,n)=>{ const out=[]; for(let i=0;i<4000&&out.length<n;i++){ let t; try{ t=composeTrack({seed:(i*2654435761+31)>>>0,style:ST[i%ST.length],camelot:1+(i%12),bpm:122,energy:3+(i%6)}); }catch(e){ continue; }
      if(t.voice&&t.voice.chd&&t.voice.chd.engine===eng&&t.chords&&t.chords.length&&t.sections.some(sc=>sc.m&&sc.m.ch)) out.push(t); } return out; };
  /* a record's chord lane through the scheduler: the bars of its first two chord sections (at most 48) */
  const play=(D,tr)=>{ loadDeck(D.i,tr); while(Q.length) try{ Q.shift()(); }catch(e){}
    let acc=0, b0=-1, b1=-1; for(const sc of tr.sections){ if(sc.m&&sc.m.ch){ if(b0<0) b0=acc; b1=acc+sc.b; if(b1-b0>=48) break; } else if(b0>=0) break; acc+=sc.b; }
    const stepDur=60/tr.bpm/4; D.step=b0*16; let when=AC.currentTime+.2;
    while(D.step<Math.min(b1,b0+48)*16){ const s0=D.step; try{ scheduleDeckStep(D,when,stepDur); }catch(e){} if(D.step===s0) D.step++; when+=stepDur; AC.currentTime=when-.15; if(D.step%16===0) fireEnded(); }
    return when; };

  console.log('the chord lanes of organ and rhodes records, through the scheduler');
  const ORG=find('organ',8), RHO=find('rhodes',6);
  for(const tr of ORG.concat(RHO)){ CURDECK=0; const D=decks[0], end=play(D,tr); AC.currentTime=end+4; fireEnded(); deckSleep(D,AC.currentTime); AC.currentTime+=2; fireEnded(); }
  const org=CHORDS.filter(c=>c.kind==='organ'), rho=CHORDS.filter(c=>c.kind==='rhodes');
  must('organ records and chords', ORG.length>=6&&org.length>=150, ORG.length+' records, '+org.length+' chords');
  must('rhodes records and chords', RHO.length>=4&&rho.length>=80, RHO.length+' records, '+rho.length+' chords');
  console.log('');
  const oMov=org.filter(running).length, rMov=rho.filter(running).length;
  must('1  every organ chord turns with a running rotor', oMov===org.length, oMov+' of '+org.length+' (wave 1: 60 of 1,902)');
  must('2  every rhodes chord with a running tremolo', rMov===rho.length, rMov+' of '+rho.length+' (wave 1: 200 of 1,164)');
  const never=OSC.filter(x=>M(x.o)&&M(x.o).started==null);
  must('3  no rotor oscillator is built that never starts', never.length===0, never.length+' never started, of '+OSC.length+' oscillators the chords built (wave 1: 1,398)');
  let left=0; for(const k of PCONN.keys()){ const p=+k.split('>')[1]; if(PARAMS.has(p)) left++; }
  must('4  nothing stays attached once the chords have ended', left===0, left+' rotor depth(s) still feeding a chord\\u2019s delay line or panner (wave 1: 2,764)');
  console.log('');
  console.log('5  the deck sleeps, and wakes');
  { const T=AC.currentTime, live=OSC.filter(x=>M(x.o)&&M(x.o).started!=null&&(M(x.o).stop==null||M(x.o).stop>T));
    must('5  after its sleep, no rotor of the deck runs on', live.length===0, live.length+' still running');
    const n0=CHORDS.length, tr=ORG[0], D=decks[0]; play(D,tr); const after=CHORDS.slice(n0), ok=after.filter(running).length;
    must('5  and the next record\\u2019s chords turn again', after.length>0&&ok===after.length, ok+' of '+after.length); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
