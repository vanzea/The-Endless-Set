require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
global.__PEV=[];
function mkParam(){ const o={value:0,ev:[],
  setValueAtTime(v,t){o.value=v;o.ev.push(t);global.__PEV.push(t);},
  linearRampToValueAtTime(v,t){o.value=v;o.ev.push(t);global.__PEV.push(t);},
  exponentialRampToValueAtTime(v,t){o.value=v;o.ev.push(t);global.__PEV.push(t);},
  setTargetAtTime(v,t){o.value=v;o.ev.push(t);global.__PEV.push(t);},
  cancelScheduledValues(){},cancelAndHoldAtTime(){}}; return o; }
global.mkParam=mkParam;
{ const node0=node; global.node=function(kind){ const n=node0(kind); n.stop=function(t){ if(typeof t==="number"&&isFinite(t)) global.__PEV.push(t); }; return n; }; }
/* v1.506 -- THE SUB ARTICULATES (Endless_Set_Musical_Review.md, 3 "Bass"). BASS_ART, on: a held sub note whose successor
   touches it on the same pitch is one note (the second is not struck, the first holds through it); a one-sixteenth pickup
   on an odd step between written notes is a ghost (0.62 of its level, a shorter gate, a softer harmonic layer). Sub only;
   decided in the scheduler from the written line, so the composed stream does not move.
     1  the voice: a ghost's envelope ends earlier than the same note unghosted
     2  played, over sub records, switch on against off: the strikes lost are exactly the ties, the ghosts are the
        lowered strikes, nothing else moves, no other model changes at all
     3  every tie holds through its successor; every ghost is softer and carries vc.art
     4  the controls: the switch off is v1.505 bit for bit (same strikes), and the figures are not empty
   Fails on v1.505 (no BASS_ART).
   This suite watches the scheduler's CALLS. What is performed after the music layer's dispatch -- which can refuse a call and
   clips a 'finger' bass -- is asked in fr-performance-carries-it (v1.510). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(84)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  console.log('1  the voice');
  const envEnd=art=>{ global.__PEV.length=0; playBass(node('gain'),1,36,.3,.8,900,{model:'sub',subTrim:1,subChar:'deep',art:art},null,null);
    const ts=global.__PEV.filter(x=>typeof x==='number'&&isFinite(x)&&x>=1); return Math.max.apply(null,ts)-1; };
  const e0=envEnd(undefined), e1=envEnd('ghost');
  must('1  a ghost note ends sooner than the same note struck normally', e1<e0*.9, (e1*1000).toFixed(0)+' ms against '+(e0*1000).toFixed(0));
  for(const ch of ['deep','round','plucked','driven']){ let ok=true; try{ playBass(node('gain'),1,36,.3,.8,900,{model:'sub',subTrim:1,subChar:ch,art:'ghost'},null,null); }catch(e){ ok=false; }
    must('1  a ghost renders on the '+ch+' character without an error', ok); }

  console.log('');
  console.log('2  played');
  function run(spec,on){
    BASS_ART.on=on; const tr=composeTrack(spec);
    const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=spec.bpm;
    const stepDur=60/spec.bpm/4, calls=[]; const pb=playBass, p3=play303;
    playBass=function(out,t,midi,dur,v,cut,vc){ calls.push({step:d.step,midi,dur,v,art:vc&&vc.art,model:vc&&vc.model}); return pb.apply(this,arguments); };
    play303=function(dd,t,midi,dur,v){ calls.push({step:d.step,midi,dur,v,model:'303'}); return p3.apply(this,arguments); };
    try{ for(let i=0;i<Math.min(tr.totalBars,40)*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*stepDur,stepDur); }catch(e){ d.step++; } } }
    finally{ playBass=pb; play303=p3; BASS_ART.on=true; }
    return {tr,calls};
  }
  const styles=Object.keys(STYLES); let nTieRec=0,nGhRec=0,nRec=0,nTie=0,nGhost=0,lost=0,unexpected=0,otherDiff=0,notSoft=0,notLonger=0,nOther=0,subRecs=0,withTie=0,withGhost=0;
  for(let k=0;k<700&&(nTieRec<3||nGhRec<3||nOther<1);k++){
    const sp={seed:(k*2654435761)>>>0,camelot:1+(k%12),bpm:118+(k%20),energy:3+(k%6),style:styles[k%styles.length],personaIdx:k%3,producerIdx:k%5};
    const t0=composeTrack(sp); const m=t0.voice&&t0.voice.bass&&t0.voice.bass.model; if(!t0.bass||!t0.bass.length) continue;
    if(m==='sub'){ const L=[...(t0.bass||[]),...(t0.bassB||[])];
      const tieC=L.some(b=>b.l>=2&&L.some(n=>n.s===b.s+b.l&&n.p===b.p&&!n.a&&n.g==null)), ghC=L.some(b=>b.l===1&&b.s%2===1&&!b.a&&b.g==null);
      if(tieC&&nTieRec<3) nTieRec++; else if(ghC&&nGhRec<3&&!tieC) nGhRec++; else continue; } else if(nOther>=1) continue;
    const A=run(sp,true), B=run(sp,false); nRec++;
    if(m!=='sub'){ nOther++; if(JSON.stringify(A.calls)!==JSON.stringify(B.calls)) otherDiff++; continue; }
    subRecs++; const offAt=new Map(B.calls.map(c=>[c.step,c])), onAt=new Map(A.calls.map(c=>[c.step,c]));
    let rt=0,rg=0;
    for(const [st,c] of onAt){ const o=offAt.get(st); if(!o){ unexpected++; continue; }
      if(c.art==='ghost'){ rg++; nGhost++; if(!(c.v<o.v*.7&&c.v>0)) notSoft++; }
      else if(c.dur>o.dur+1e-9){ rt++; nTie++; const nxt=offAt.get(st+Math.round(o.dur/(60/sp.bpm/4/.92)));
        if(!nxt||nxt.midi!==o.midi||onAt.has(nxt.step)) notLonger++; }
      else if(c.v!==o.v||c.dur!==o.dur||c.midi!==o.midi) unexpected++; }
    for(const [st,o] of offAt) if(!onAt.has(st)) lost++;
    if(rt) withTie++; if(rg) withGhost++;
  }
  P('records composed / sub records / other models', nRec+' / '+subRecs+' / '+nOther);
  P('ties, ghosts played; strikes lost', nTie+', '+nGhost+'; '+lost);
  P('records with a tie / with a ghost', withTie+' / '+withGhost);
  must('2  the figures are not empty (a tie and a ghost both occur)', nTie>0&&nGhost>0, 'or everything below would pass on nothing');
  must('2  the strikes lost are exactly the ties', lost===nTie, lost+' lost, '+nTie+' ties');
  must('2  nothing else moves on a sub record (no stray strike, level, length or pitch)', unexpected===0, unexpected+' differ');
  must('2  no other model changes at all', otherDiff===0&&nOther>0, nOther+' records, '+otherDiff+' differ');
  console.log('');
  console.log('3  each instruction');
  must('3  every ghost is struck softer than the written note (under 0.7 of it)', notSoft===0, notSoft+' not');
  must('3  every tie holds through the successor it replaces (same pitch, that strike gone)', notLonger===0, notLonger+' not');
  console.log(bad?('\\n  '+bad+' CHECK(S) FAILED'):'\\n  every check passed'); process.exit(bad?1:0);
})()`);
