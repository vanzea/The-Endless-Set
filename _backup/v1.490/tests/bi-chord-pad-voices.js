require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

/* v1.444 -- "not all the sounds available for the Chords and Pad tracks are good". Eleven changes to the chord
   and pad voices, each checked here at the node level (the levels themselves were matched by rendering, see
   the note on the level constants in index.html):
   pads sustain; a struck instrument held is struck, not swelled, and re-struck on long holds; the rhodes's
   tremolo is free-running; a square or triangle ensemble is blended with saws; the strings have their ensemble,
   one vibrato and no octave-up; the sub-octave leaves the chords (and the organ's 16') where the bass plays;
   the piano is a rendered, stretched, double-decaying string; the organ has a registration; dusty has one wow;
   felt has overtones; the hit brightens the tone; the dub stab is counted once; the breath follows the note. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  let fails=0; const must=(l,ok,d)=>{ console.log((ok?"  ok   ":"  FAIL ")+l+(d!=null?"   ("+d+")":"")); if(!ok) fails++; };
  const REC=[]; const cg=AC.createGain.bind(AC), co=AC.createOscillator.bind(AC), cf=AC.createBiquadFilter.bind(AC), cd=AC.createDelay.bind(AC), cb=AC.createBufferSource.bind(AC);
  const wrap=p=>{ p.ev=[]; ["setValueAtTime","linearRampToValueAtTime","exponentialRampToValueAtTime","setTargetAtTime"].forEach(k=>{ const f=p[k]; p[k]=function(v,t,tc){ p.ev.push([k,v,t]); return f.call(p,v,t,tc); }; });
    const c=p.cancelScheduledValues; p.cancelScheduledValues=function(t){ p.ev=p.ev.filter(e=>e[2]<t); return c.call(p,t); }; return p; };
  AC.createGain=function(){ const n=cg(); wrap(n.gain); REC.push({k:"gain",n}); return n; };
  AC.createOscillator=function(){ const n=co(); wrap(n.frequency); n.start=function(t){ n._st=t; }; REC.push({k:"osc",n}); return n; };
  AC.createBiquadFilter=function(){ const n=cf(); wrap(n.frequency); REC.push({k:"filter",n}); return n; };
  AC.createDelay=function(){ const n=cd(); REC.push({k:"delay",n}); return n; };
  AC.createBufferSource=function(){ const n=cb(); REC.push({k:"buffer",n}); return n; };
  transport.bpm=124;
  function play(vc,dur,v,notes,chan){ const out=cg(); REC.length=0;
    playChord(out,10,notes||[57,60,64,67],dur||.45,v==null?.7:v,2400,Object.assign({det:6.5,cut:1.05,type:"sawtooth",mode:"stab"},vc),null,null,chan);
    const feeds=REC.filter(r=>r.k==="gain"&&edges.some(e=>e[0]===r.n.__id&&e[1]===out.__id));
    return {rec:REC.slice(), feeds, oscs:REC.filter(r=>r.k==="osc").map(r=>r.n)}; }
  const FAM=CHD_FAM;

  console.log("1  pads sustain");
  const ST=Object.keys(STYLES), pe={}; let sawCh=0, sawBad=0, n=0;
  for(let i=0;i<320;i++){ const st=ST[i%ST.length], bpm=Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2);
    const t=composeTrack({seed:(i*2654435761+41)>>>0,style:st,bpm,camelot:1+(i%12),energy:3+(i%5),producerIdx:i%5,personaIdx:i%3});
    if(!t.pad) continue; n++; pe[t.pad.engine]=(pe[t.pad.engine]||0)+1;
    if(t.chords.length&&FAM[t.voice.chd.engine]==="saw"){ sawCh++; if(FAM[t.pad.engine]==="saw"||CHD_STRUCK[t.pad.engine]) sawBad++; } }
  const struckPads=Object.keys(pe).filter(e=>CHD_STRUCK[e]||e==="organ").reduce((a,e)=>a+pe[e],0);
  must("no pad is a struck instrument (felt was a third of them)", struckPads===0, JSON.stringify(pe));
  must("the two new pad voices are drawn", (pe.warm||0)>0&&(pe.air||0)>0, "warm "+(pe.warm||0)+", air "+(pe.air||0)+" of "+n);
  must("saw chords get a pad of another family, never a struck one", sawBad===0, sawBad+" of "+sawCh);

  console.log("2  a struck instrument held is struck, and re-struck on a long hold");
  for(const e of ["rhodes","felt","piano"]){
    const r=play({engine:e,mode:"pad"},.9), g=r.feeds.find(x=>x.n.gain.ev.some(ev=>ev[0]==="linearRampToValueAtTime"&&ev[1]>0));
    const atk=g?g.n.gain.ev.find(ev=>ev[0]==="linearRampToValueAtTime"&&ev[1]>0)[2]-10:9;
    must(e+" held: struck in "+(atk*1000).toFixed(0)+" ms, not swelled", atk<=.015); }
  const sw=play({engine:"strings",mode:"pad",attack:.45},.9);
  must("a sustaining voice still swells", sw.feeds.some(x=>x.n.gain.ev.some(ev=>ev[0]==="linearRampToValueAtTime"&&ev[2]-10>=.2)));
  const long=play({engine:"rhodes",mode:"pad"},9);
  const strikes=long.feeds.filter(x=>x.n.gain.ev.some(ev=>ev[0]==="linearRampToValueAtTime"&&ev[1]>0)).length;
  must("a 9 s hold is re-struck every bar", strikes>=4, strikes+" strikes");

  console.log("3  the rhodes");
  const rh=play({engine:"rhodes",trem:{rate:4.4,depth:.3}},.45);
  const lfo=rh.oscs.find(o=>o.frequency.value===4.4);
  must("the tremolo is there", !!lfo);
  /* v1.490 (review-v1.488.md, H18): one tremolo per deck that every stab joins -- a per-stab LFO started at the next
     zero crossing of one global phase never started on a stab shorter than the gap to it */
  if(INSTRUMENT_FIXES.rotor){ const out9=cg(); REC.length=0; const vc9={det:6.5,cut:1.05,type:"sawtooth",mode:"stab",engine:"rhodes",trem:{rate:4.4,depth:.3}};
    playChord(out9,10,[57,60,64,67],.45,.7,2400,Object.assign({},vc9),null,null); const o1=REC.filter(r=>r.k==="osc"&&r.n.frequency.value===4.4).map(r=>r.n);
    playChord(out9,10.7,[57,60,64,67],.45,.7,2400,Object.assign({},vc9),null,null); const o2=REC.filter(r=>r.k==="osc"&&r.n.frequency.value===4.4).map(r=>r.n);
    must("and free-running: the stabs on a bus join one tremolo, running from the first", o1.length===1&&o2.length===1&&o1[0]._st<=10, o1.length+" tremolo(s) for two stabs, started at "+(o1[0]&&o1[0]._st)); }
  else must("and free-running: it joins at a zero crossing of one global phase", lfo&&lfo._st>=10&&Math.abs(lfo._st*4.4-Math.round(lfo._st*4.4))<1e-6, lfo&&lfo._st);
  const soft=play({engine:"rhodes"},.45,.35), hard=play({engine:"rhodes"},.45,1);
  const idx=r=>{ const gs=r.rec.filter(x=>x.k==="gain"&&x.n.gain.ev.length&&x.n.gain.ev[0][0]==="setValueAtTime"&&x.n.gain.ev[0][1]>20); return gs.length?gs[0].n.gain.ev[0][1]:0; };
  must("a harder hit drives the FM deeper (brighter)", idx(hard)>idx(soft)*1.5, idx(soft).toFixed(0)+" -> "+idx(hard).toFixed(0));

  console.log("4  the ensemble, held: square and triangle blended with saws (struck, it is the poly stab since v1.468)");
  const cnt=(r,ty)=>r.oscs.filter(o=>o.type===ty).length;
  const sq=play({engine:"ensemble",type:"square",noSub:true,mode:"pad"},2), tri=play({engine:"ensemble",type:"triangle",noSub:true,mode:"pad"},2), saw=play({engine:"ensemble",type:"sawtooth",noSub:true,mode:"pad"},2);
  must("square: the centre voice square, the four around it saws", cnt(sq,"square")===4&&cnt(sq,"sawtooth")===16, cnt(sq,"square")+" / "+cnt(sq,"sawtooth"));
  must("triangle: the centre and inner pair triangle, the outer pair saws", cnt(tri,"triangle")===12&&cnt(tri,"sawtooth")===8, cnt(tri,"triangle")+" / "+cnt(tri,"sawtooth"));
  must("a saw stack is unchanged", cnt(saw,"sawtooth")===20);
  /* struck (v1.468): per note the record's waveform and one saw partner, and one slow drift for the chord */
  const sqS=play({engine:"ensemble",type:"square",noSub:true}), triS=play({engine:"ensemble",type:"triangle",noSub:true}), sawS=play({engine:"ensemble",type:"sawtooth",noSub:true});
  const slow=r=>r.oscs.filter(o=>o.type==="sine"&&o.frequency.value<1).length;
  must("struck, a square is a square and a saw a note: the poly stab", cnt(sqS,"square")===4&&cnt(sqS,"sawtooth")===4&&slow(sqS)===1, cnt(sqS,"square")+" / "+cnt(sqS,"sawtooth")+", "+slow(sqS)+" drift");
  must("... a triangle a triangle and a saw", cnt(triS,"triangle")===4&&cnt(triS,"sawtooth")===4, cnt(triS,"triangle")+" / "+cnt(triS,"sawtooth"));
  must("... and a saw two saws (it was five)", cnt(sawS,"sawtooth")===8, cnt(sawS,"sawtooth"));

  console.log("5  the strings");
  const stg=play({engine:"strings",noSub:true},.45);
  const sawF=stg.oscs.filter(o=>o.type==="sawtooth").map(o=>o.frequency.value), want=[57,60,64,67].map(m2f);
  must("the stabs at their written pitch, not an octave up", sawF.length>0&&sawF.every(f=>want.some(w=>Math.abs(f-w)<.01)));
  /* the ensemble's fast sweep is one LFO per line since v1.490 (three phases, VOICE_UPGRADES.ensemble), one before */
  const ensF=VOICE_UPGRADES.ensemble?3:1;
  must("one vibrato for the section", stg.oscs.filter(o=>o.type==="sine"&&o.frequency.value>=4.9&&o.frequency.value<=6.1).length===1+ensF, "the vibrato and the ensemble's fast sweep ("+ensF+")");
  must("the ensemble: three swept delay lines", stg.rec.filter(r=>r.k==="delay").length===3);

  console.log("6  no sub-octave under a playing bass");
  const withSub=play({engine:"ensemble"}), noSub=play({engine:"ensemble",noSub:true});
  must("the triangle is there without a bass", cnt(withSub,"triangle")===1);
  must("and gone with one", cnt(noSub,"triangle")===0);
  /* the chord lane telling the stabs the bass is playing is asked of the scheduler at the end of this suite */
  const org=play({engine:"organ",draw:[8,8,8,0,0,0,0,0,0]}), orgB=play({engine:"organ",draw:[8,8,8,0,0,0,0,0,0],noSub:true});
  const f16=r=>r.oscs.filter(o=>want.some(w=>Math.abs(o.frequency.value-w*.5)<.01)).length;
  must("the organ's 16' goes with it", f16(org)>=4&&f16(orgB)===0, f16(org)+" (four 16' and the chord's own sub) -> "+f16(orgB));

  console.log("7  the piano, rendered");
  must("live: a note renders off the tick (null now, queued)", pianoBuffer(60,1)===null&&PIANO.busy[121]===true);
  const saveAC=AC; AC={sampleRate:44100,createBuffer:(c,l,sr)=>({length:l,sampleRate:sr,duration:l/sr,numberOfChannels:c,_d:new Float32Array(l),getChannelData(){ return this._d; }})};
  const b1=pianoRender(60*2+1), b2=pianoRender(60*2+1), y=b1.getChannelData(0);
  AC=saveAC;
  let pk=0; for(const q of y) pk=Math.max(pk,Math.abs(q));
  const seg=(a,b)=>{ let s=0,d=0; for(let i=Math.floor(a*44100);i<Math.floor(b*44100);i++){ s+=y[i]*y[i]; const df=y[i]-y[i-1]; d+=df*df; } return {e:s,hi:d/Math.max(1e-12,s)}; };
  const early=seg(.01,.25), late=seg(1.2,1.6);
  must("deterministic", b1.getChannelData(0).every((q,i)=>q===b2.getChannelData(0)[i]));
  must("normalised to .8 peak", Math.abs(pk-.8)<1e-3, pk.toFixed(3));
  must("it decays", 10*Math.log10(late.e/early.e)<-10, (10*Math.log10(late.e/early.e)).toFixed(1)+" dB");
  must("and the high overtones die first", late.hi<early.hi*.7, early.hi.toFixed(4)+" -> "+late.hi.toFixed(4));

  console.log("8  the organ");
  let orgRec=null; for(let i=0;i<400&&!orgRec;i++){ const t=composeTrack({seed:(i*2654435761+3)>>>0,style:"amapiano",bpm:113,camelot:3,energy:6}); if(t.voice.chd.engine==="organ") orgRec=t; }
  must("an organ record carries its registration, percussion and Leslie", !!orgRec&&Array.isArray(orgRec.voice.chd.draw)&&orgRec.voice.chd.draw.length===9&&[0,2,3].indexOf(orgRec.voice.chd.perc)>=0&&["slow","fast"].indexOf(orgRec.voice.chd.leslie)>=0,
       orgRec?orgRec.voice.chd.draw.join("")+" perc "+orgRec.voice.chd.perc+" "+orgRec.voice.chd.leslie:"none found");
  const og2=play({engine:"organ",perc:3,leslie:"slow"});
  must("percussion: the third harmonic struck and dying", og2.oscs.filter(o=>want.some(w=>Math.abs(o.frequency.value-w*3)<.01)).length>=4);
  must("the Leslie: a rotor LFO and a swept delay", og2.oscs.some(o=>o.frequency.value===.83)&&og2.rec.some(r=>r.k==="delay"));

  console.log("9  dusty, felt");
  const du=play({engine:"dusty"});
  must("dusty: one wow for the chord, not three per note", du.oscs.filter(o=>o.type==="sine"&&o.frequency.value>=.35&&o.frequency.value<=.75).length===1);
  const fe=play({engine:"felt",noSub:true});
  must("felt: six partials per note", fe.oscs.filter(o=>o.type==="sine"&&o.frequency.value>100).length===24);
  must("and one drift for the chord", fe.oscs.filter(o=>o.type==="sine"&&o.frequency.value<1).length===1);

  console.log("10 the hit brightens, the dub stab counts once, the breath follows the note");
  const tops=r=>{ const t=[]; r.rec.filter(x=>x.k==="filter").forEach(x=>x.n.frequency.ev.forEach(ev=>{ if(ev[0]==="linearRampToValueAtTime") t.push(ev[1]); })); return t.reduce((a,b)=>a+b,0)/Math.max(1,t.length); };
  const es=play({engine:"ensemble"},.45,.35), eh=play({engine:"ensemble"},.45,1);
  must("a harder hit opens the ensemble's filter further", tops(eh)>tops(es)*1.15, tops(es).toFixed(0)+" -> "+tops(eh).toFixed(0)+" Hz");
  const dsx=play({engine:"dubstab"});
  const grp=dsx.feeds.find(x=>x.n.gain.ev.length&&x.n.gain.ev[x.n.gain.ev.length-1][0]==="setValueAtTime"&&x.n.gain.ev[x.n.gain.ev.length-1][1]===1);
  must("the dub stab's group gain is unity (its voices carry the level)", !!grp);
  const br=r=>{ const g=r.rec.filter(x=>x.k==="gain").find(x=>x.n.gain.ev.length===3&&x.n.gain.ev[1][0]==="linearRampToValueAtTime"&&x.n.gain.ev[2][0]==="exponentialRampToValueAtTime"&&x.n.gain.ev[2][1]===.0005); return g?g.n.gain.ev[1][1]:null; };
  const b35=br(play({engine:"ensemble",mode:"pad"},2,.35)), b70=br(play({engine:"ensemble",mode:"pad"},2,.7));
  must("the held ensemble's breath is proportional to the note", b35!=null&&b70!=null&&Math.abs(b70/b35-2)<.05, b35&&(b35.toFixed(4)+" -> "+b70.toFixed(4)));
  must("and a struck one has none (v1.468)", !play({engine:"ensemble"},.45,.7).rec.some(x=>x.k==="buffer"));
  must("every engine has one level constant set in the browser", [WARM_LVL,AIR_LVL,ORGAN_LVL,PIANO_LVL,STRINGS_LVL,STRINGS_PAD,DUSTY_POST].every(x=>typeof x==='number'&&x>0));
  { initAudio(); initMeters(); decks[0]=mkDeck(0);   // last, because it rebuilds the context the checks above record on
    const bassBar={}, chd=[]; const d9=decks[0];
    const pb=playBass, ch0=chordHit; playBass=function(){ bassBar[Math.floor(d9.step/16)]=true; return pb.apply(this,arguments); };
    chordHit=function(o,t,n,du,v,c,vc){ chd.push({bar:Math.floor(d9.step/16),noSub:!!(vc&&vc.noSub)}); return ch0.apply(this,arguments); };
    for(let i=0;i<40;i++){ const t9=composeTrack({seed:(i*2654435761+5)>>>0,style:['soul house','tech house','filter house','dub techno'][i%4],camelot:1+(i%12),bpm:124,energy:4});
      if(!t9.chords.length||!t9.bass.length) continue;
      const n0=chd.length; for(const k in bassBar) delete bassBar[k]; loadDeck(0,t9); transport.running=true; const sd=60/124/4;
      for(let k=0;k<t9.totalBars*16;k++){ try{ scheduleDeckStep(d9,AC.currentTime+k*sd,sd); }catch(e){ d9.step++; } }
      chd.slice(n0).forEach(h=>{ h.bass=!!bassBar[h.bar]; });
      if(chd.some(h=>h.bass)&&chd.some(h=>h.bass===false)) break; }
    playBass=pb; chordHit=ch0;
    const withB=chd.filter(h=>h.bass), noB=chd.filter(h=>h.bass===false);
    must("the chord lane says when the bass is playing", withB.length>10&&noB.length>0&&withB.every(h=>h.noSub)&&noB.every(h=>!h.noSub), withB.length+' stabs over a bass, every one told; '+noB.length+' without one keep their weight'); }
  if(fails){ console.log(fails+" failed"); process.exit(1); }
  console.log("  every check passed"); process.exit(0);
})();`);
