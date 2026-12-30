require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.465 -- DUB TECHNO LESS FULL, AND THE OPEN HAT WINS. By request: "open hihat that wins is good" (the question
   v1.464 left open: a closed and an open hat on one step both sounded) and "the dub techno style should be less full.
   It should not have chord changes. The dub stab chord should be like once every 2 measures. A 303 bass sound should
   never happen with this style. It now is too much reggae in the chords on the afterbeat." The pad stays where it is
   (low, by request) and the resonances stay as they are.
     1  one hi-hat, one state a step: where the open hat strikes, the closed hat does not;
     2  dub techno holds one chord: the plan never moves, no phrase-end lift, one voicing all record;
     3  one dub stab every two bars, on the second, through the scheduler, its resampled performance and the export;
        no skank, no corpus rhythm, no chord cloud;
     4  the sub alone under it, on every dub-techno-led record, blends included;
     5  the dub plan's gaps and throws land on stab bars, and an exposure thins by cycles, not by bars.
   Every section fails on v1.464. */
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const NEAR=['deep minimal','ambient techno','minimal 909','hypnagogic techno'];
  /* a dub techno commission as the DJ writes one: pure, or led by dub techno with a neighbour under it (w .2-.5) */
  const dub=(i,salt,w)=>composeTrack(Object.assign({seed:S9(i,salt),style:'dub techno',camelot:1+(i%12),bpm:118+(i%7),energy:3+(i%6),personaIdx:i%PERSONAS.length,producerIdx:i%PRODUCERS.length},
    w?{mix:{b:NEAR[i%NEAR.length],w}}:{}));
  const pcSet=ns=>[...new Set(ns.map(n=>((n%12)+12)%12))].sort((a,b)=>a-b).join('.');
  /* play a record through the real scheduler, step by step, with hooks on the voices */
  function play(tr,bars,from,hooks){ const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; d.xGain=1; d.step=(from||0)*16;
    const keep={}; for(const k of Object.keys(hooks||{})){ keep[k]=eval(k); const h=hooks[k], f=keep[k]; eval(k+'=function(){ try{ h.apply(this,[d].concat([].slice.call(arguments))); }catch(e){} return f.apply(this,arguments); }'); }
    const sd=60/tr.bpm/4, n=Math.min(tr.totalBars-(from||0),bars||tr.totalBars)*16;
    try{ for(let k=0;k<n;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); } }
    finally{ for(const k of Object.keys(hooks||{})) eval(k+'=keep[k]'); }
    AC.currentTime+=4; fireEnded(); prune(); return d; }

  console.log('1  the open hat has its step');
  { let both=0, ohs=0, recs=0;
    for(let i=0;i<24&&recs<6;i++){ const tr=composeTrack({seed:S9(i,401),style:['EBM','robot pop','electro breaks','psytrance','detroit electro','tech house'][i%6],camelot:1+(i%12),bpm:128,energy:5});
      if(!tr.ohSteps||!tr.ohSteps.some(s9=>tr.chPat[s9])) continue; recs++;
      let st=-1, closed=false, open=false;
      play(tr,48,0,{playHat:(d,out,t,v,o)=>{ if(d.step!==st){ if(closed&&open) both++; st=d.step; closed=false; open=false; } if(o){ open=true; ohs++; } else closed=true; }}); if(closed&&open) both++; }
    must('1  a closed and an open hat never strike the same step', recs>=4&&ohs>100&&both===0, both+' steps with both, over '+recs+' records whose patterns share steps ('+ohs+' open hats; v1.464: both sounded, one hi-hat in two states)'); }

  console.log('');
  console.log('2  one chord');
  { let n=0, moving=0, lift=0, rl=0;
    for(let i=0;i<400;i++){ const tr=dub(i,403,i%2?[.2,.3,.4,.5][i%4]:0); n++; if(tr.harm.plan!=='static') moving++; if(tr.harm.lift) lift++; if(tr.rootless) rl++; }
    must('2  no dub techno record plans a chord change', moving===0&&lift===0, moving+' of '+n+' with a moving plan, '+lift+' with a phrase-end lift (v1.464: 45 of 400 swung)');
    must('   and none voices its chord two ways', rl===0, rl+' rootless under the bass and rooted where it rests');
    let recs=0, changed=0;
    for(let i=0;i<40&&recs<6;i++){ const tr=dub(i,405,0); if(tr.voice.chd.resample||!tr.chords.length) continue; recs++; const sets=new Set();
      play(tr,64,0,{playChord:(d,out,t,ns)=>{ if(out===d.audio.cBus&&Array.isArray(ns)&&ns.length>1) sets.add(pcSet(ns)); }}); if(sets.size>1) changed++; }
    must('   through the scheduler the stab is the same chord all record', recs>=4&&changed===0, changed+' of '+recs+' records played more than one chord'); }

  console.log('');
  console.log('3  one dub stab every two bars');
  { let n=0, oneHit=0, cyc=0, skank=0, cloud=0;
    for(let i=0;i<300;i++){ const tr=dub(i,407,0); n++; if(tr.chords.length<=1) oneHit++; if(tr.stabEvery===2&&tr.stabPhase===1) cyc++; if(tr.voice.chd.skank) skank++; if(tr.cloud) cloud++; }
    must('3  a dub techno record writes one stab and plays it every second bar', oneHit===n&&cyc===n, oneHit+' of '+n+' with one stab at most (a record may leave the chord lane to its pad), '+cyc+' on the two-bar cycle (v1.464: four hits a bar the commonest)');
    must('   no skank and no chord cloud', skank===0&&cloud===0, skank+' skanking, '+cloud+' with a cloud (v1.464: 56% skanked, 28% carried the cloud)');
    /* a pair is counted per pass: a rewind (bar 18 of a fresh record, now and then) plays bars 16 and 17 again */
    let recs=0, pairs=0, over=0, offBar=0;
    for(let i=0;i<40&&recs<8;i++){ const tr=dub(i,409,0); if(tr.voice.chd.resample||!tr.chords.length) continue; recs++; const per={}; let pass=0, last=-1;
      play(tr,64,0,{playChord:(d,out,t,ns)=>{ if(out!==d.audio.cBus||!Array.isArray(ns)||ns.length<2) return; if(d.step<=last) pass++; last=d.step; const b=Math.floor(d.step/16), k=pass+':'+(b>>1); per[k]=(per[k]||0)+1; if(b%2!==1) offBar++; }});
      for(const k in per){ pairs++; if(per[k]>1) over++; } }
    must('   through the scheduler: one stab in a two-bar pair, on its second bar', recs>=5&&pairs>100&&over===0&&offBar===0, over+' of '+pairs+' pairs with more than one stab, '+offBar+' stabs on a first bar, '+recs+' records');
    /* the resampled performance: rendered once, offline, as the record's chord part over two bars */
    let rs=null; for(let i=0;i<200&&!rs;i++){ const t9=dub(i,411,0); if(t9.voice.chd.resample&&t9.chords.length) rs=t9; }
    let hits=null;
    if(rs){ const was=RENDER.on; RENDER.on=true; try{ resamplePerformance(rs,0); } finally{ RENDER.on=was; } for(let k=0;k<6&&!(rs._rs&&rs._rs['0']);k++) await new Promise(res=>setImmediate(res)); hits=rs._rs&&rs._rs['0']&&rs._rs['0'].hits; }
    must('   its resampled performance holds the one stab, on bar two', !!hits&&hits.length===1&&hits[0].s>=16, hits?hits.length+' hit(s): '+hits.map(h=>'step '+h.s+(h.pickup?' (pickup)':'')).join(', ')+' (v1.464: the pattern in both bars and a pickup)':'no resampled record rendered');
    /* the MIDI export */
    let tr=null; for(let i=0;i<60&&!tr;i++){ const t9=dub(i,413,0); if(t9.chords.length&&!t9.voice.chd.resample) tr=t9; }
    let exp=[]; if(tr){ let mid=null; const B9=global.Blob, U9=URL.createObjectURL; global.Blob=function(parts){ mid=parts[0]; }; URL.createObjectURL=()=>'blob:test';
      try{ const t2=Object.assign({},tr); delete t2.music; exportMidi(t2); } finally{ global.Blob=B9; URL.createObjectURL=U9; }
      if(mid){ let i=22, tick=0; const vlq=()=>{ let v=0,b9; do{ b9=mid[i++]; v=(v<<7)|(b9&127); }while(b9&128); return v; };
        while(i<mid.length){ tick+=vlq(); const st=mid[i++]; if(st===0xFF){ i++; const n9=vlq(); i+=n9; } else if((st&0xF0)===0x90||(st&0xF0)===0x80){ if((st&0xF0)===0x90&&mid[i+1]>0&&(st&15)===1) exp.push(tick); i+=2; } else break; } } }
    const exBars=new Set(exp.map(t9=>Math.floor(t9/(24*16))));
    must('   the MIDI export writes it on the stab bars only', exBars.size>8&&[...exBars].every(b=>b%2===1), exBars.size+' bars with a chord, '+[...exBars].filter(b=>b%2===0).length+' of them first bars of a pair'); }

  console.log('');
  console.log('4  the sub alone');
  { const models={}; let n=0;
    for(let i=0;i<600;i++){ const tr=dub(i,415,i%3?[.2,.3,.4,.5][i%4]:0); n++; models[tr.voice.bass.model]=(models[tr.voice.bass.model]||0)+1; }
    must('4  every dub techno record, blends it leads included, has the sub', models.sub===n, Object.entries(models).map(([k,v])=>k+' '+v).join(', ')+' (v1.464: the moog, a resonant saw ladder, on a quarter)'); }

  console.log('');
  console.log('5  the dub plan and the exposure on the cycle');
  { let plans=0, gapOK=0, throwOK=0;
    for(let i=0;i<200;i++){ const tr=dub(i,417,0); if(!tr.dubPlan||!(tr.stabEvery>1)) continue; plans++;
      if(tr.dubPlan.gaps.some(b=>b%tr.stabEvery===tr.stabPhase)) gapOK++;
      if(tr.dubPlan.throws.every(b=>b%tr.stabEvery===tr.stabPhase)) throwOK++; }
    must('5  every dub gap rests a stab, every throw throws one', plans>100&&gapOK===plans&&throwOK===plans, gapOK+' and '+throwOK+' of '+plans+' plans (v1.464: no cycle)');
    /* the exposure, A against B: the same section played with the bass exposed and without, on a record whose motif is
       not the chords (an exposure never thins the idea itself) */
    let tr=null, sec0=null, a0=0;
    for(let i=0;i<120&&!tr;i++){ const t9=dub(i,419,0); const mo=t9.theme&&t9.theme.motif; if(t9.voice.chd.resample||!t9.chords.length||!t9.producerEditPreferences||mo==='stabs'||mo==='pad') continue;
      let a=0; for(const sc of t9.sections){ if(/groove|peak/.test(sc.n)&&sc.b>=12&&sc.m.ch){ tr=t9; sec0=sc; a0=a; break; } a+=sc.b; } }
    let restOK=0, keepOK=0, restN=0, keepN=0;
    if(tr){ const run=ex=>{ sec0.purpose='expose'; tr.producerEditPreferences=Object.assign({},tr.producerEditPreferences,{expose:ex}); const per={};
        play(tr,sec0.b,a0,{playChord:(d,out,t,ns)=>{ if(out===d.audio.cBus&&Array.isArray(ns)&&ns.length>1) per[Math.floor(d.step/16)>>1]=1; }}); return per; };
      const B=run(null), A=run('bass');
      for(const k of Object.keys(B)){ const odd=(+k)&1; if(odd){ restN++; if(!A[k]) restOK++; } else { keepN++; if(A[k]) keepOK++; } } }
    must('   an exposure rests every other cycle, not every stab', !!tr&&restN>=2&&keepN>=2&&restOK===restN&&keepOK===keepN, tr?('of the pairs that sound unexposed: '+restOK+' of '+restN+' odd cycles rest, '+keepOK+' of '+keepN+' even cycles still sound'):'no record'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });`);
