require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- A FAILURE THE MUSIC SURVIVES IS STILL SEEN, AND ONE PART OF A BAR CANNOT TAKE THE REST (review-v1.488.md,
   N6 and N7).
   N6: errorReport never read the scheduler's own count of the steps it had to skip (state._schedErrs): a fault planted
   in barMotion failed every bar and the report said "no unexpected failure", and a batch render whose chunk threw was
   saved as a finished WAV with ten seconds missing -- the error reached only the console. N7: onBar ran its parts bare,
   inside the step that plays beat one, so one part's throw took that step's notes and every part after it: the bar's
   blend, its commission. A seeded night of tech house, in three stretches:
     1  (control) fourteen minutes clean: beat-one kicks, a blend, nothing in the register, no badge;
     2  fourteen minutes with barMotion throwing on every bar: the report names it, with its count, and the page's FAULTS
        badge shows that count; beat one keeps its kick (as often as in the clean stretch) and the night still blends;
     3  twelve minutes with applyXfade throwing (blends only): counted and named too;
     4  an offline render whose third chunk throws: as a batch child it is not delivered as a finished WAV -- it fails,
        saying what was lost -- and as a single render it is downloaded under a name that says INCOMPLETE.
   Sections 2-4 fail on v1.489. */
eval(js+`;(async function(){
  AC=new Ctx(); CT=()=>AC.currentTime; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){ LOG.push(String(m).replace(/<[^>]*>/g,'')); }; clog=function(){};
  console.warn=function(){}; console.error=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  const faults=()=>typeof stepFaultCount==='function'?stepFaultCount():0;
  const badge=()=>{ const b=document.getElementById('faultStat'), v=document.getElementById('faultView'); return {shown:!!b&&b.style.display==='inline-flex', n:v?String(v.textContent):''}; };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  transport.running=true; transport.bpm=transport.targetBpm=124; transport.startedAt=0; transport.nextT=0;
  seedRender(20261025); state.curStyle='tech house'; state.primary=0; state.personaIdx=0; state.catalog=[]; state.history=[]; state.reqQueue=[];
  AC.currentTime=1;   /* a context that has been running a moment, as a night's first step is (0.1 s in) */
  loadDeck(0,composeTrack({seed:2024,camelot:5,bpm:124,energy:5,style:'tech house'})); decks[0].xGain=1;
  /* what the night does, by stretch: bars on the live deck, beat ones with a kick that reached the drums, blends done */
  let ph=0; const bars=[0,0,0], beat1=[0,0,0], blends=[0,0,0];
  const ob0=onBar; onBar=function(d){ if(d&&d.i===state.primary) bars[ph]++; return ob0.apply(this,arguments); };
  const sd0=stepDrums; stepDrums=function(X){ if(X&&X.s===0&&X.d&&X.d.i===state.primary&&X.DP&&X.DP.kick) beat1[ph]++; return sd0.apply(this,arguments); };
  let failX=false; const ax0=applyXfade; applyXfade=function(p){ if(failX) throw new Error('a planted fault in applyXfade'); const was=state.inTransition; const r=ax0.apply(this,arguments); if(was&&!state.inTransition&&p>=1) blends[ph]++; return r; };
  let failM=false; const bm0=barMotion; barMotion=function(){ if(failM) throw new Error('a planted fault in barMotion'); return bm0.apply(this,arguments); };
  const run=mins=>{ const N=Math.round(mins*60/.025);
    for(let i=0;i<N;i++){ AC.currentTime+=.025;
      try{ tick(); for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } } }catch(e){}
      if(i%40===0) fireEnded(); } };

  console.log('1  (control) fourteen minutes clean');
  run(14);
  const r1=errorReport(), b1=badge();
  P('bars on the live deck / beat ones with a kick / blends', bars[0]+' / '+beat1[0]+' / '+blends[0]);
  must('1  the night plays and blends', beat1[0]>100&&blends[0]>=1, beat1[0]+' beat-one kicks, '+blends[0]+' blend(s)');
  must('1  nothing failed, and the report says so', faults()===0&&/^no unexpected failure/.test(r1), r1.slice(0,90));
  must('1  no badge', !b1.shown);

  console.log('');
  console.log('2  fourteen minutes with barMotion throwing on every bar');
  ph=1; failM=true; run(14); failM=false;
  const r2=errorReport(), b2=badge(), n2=faults();
  P('bars on the live deck / beat ones with a kick / blends', bars[1]+' / '+beat1[1]+' / '+blends[1]);
  const named=(r2.match(/onBar: barMotion x(\\d+)/)||[])[1];
  must('2  the report names the failure, with its count', !!named&&+named>=bars[1]&&/^FAILED/.test(r2), r2.slice(0,110)+' (v1.489: "no unexpected failure")');
  must('2  the page keeps a FAULTS badge with that count', b2.shown&&b2.n===String(n2)&&n2>=bars[1], b2.shown?'FAULTS '+b2.n:'no badge (v1.489: there was none)');
  const k1=beat1[0]/Math.max(1,bars[0]), k2=beat1[1]/Math.max(1,bars[1]);
  must('2  beat one keeps its kick', beat1[1]>100&&k2>=.6*k1, beat1[1]+' beat-one kicks, '+(100*k2).toFixed(0)+'% of bars against '+(100*k1).toFixed(0)+'% clean (v1.489: 0)');
  must('2  and the bar\\u2019s other parts still run: the night blends', blends[1]>=1, blends[1]+' blend(s) (v1.489: 0, the commission was the part after the throw)');

  console.log('');
  console.log('3  twelve minutes with applyXfade throwing (blends only)');
  ph=2; failX=true; run(12); failX=false;
  const r3=errorReport(), nx=(r3.match(/onBar: applyXfade x(\\d+)/)||[])[1];
  must('3  a failure that only a blend reaches is counted and named', !!nx&&+nx>0, nx?'onBar: applyXfade x'+nx:r3.slice(0,90));

  console.log('');
  console.log('4  an offline render whose third chunk throws');
  { const POSTED=[]; global.parent={postMessage:m=>POSTED.push(m)};
    const tk0=tick; let calls=0; tick=function(){ if(++calls===3) throw new Error('a planted chunk failure'); return tk0.apply(this,arguments); };
    const render=async(post)=>{ calls=0; POSTED.length=0; LOG.length=0; Q.length=0;
      RENDER.on=true; RENDER.post=post; RENDER.len=60; RENDER.clock=0; RENDER.edit=post?{seed:77,style:'tech house',camelot:5,bpm:124,energy:5}:null;
      const a=document.createElement('a'); a.download='';
      try{ await renderSet(); }catch(e){ LOG.push('renderSet threw: '+(e&&e.message||e)); }
      for(let k=0;k<20;k++) await null;
      return {posted:POSTED.slice(), name:String(a.download||''), log:LOG.slice()}; };
    const B=await render(true);
    const err=B.posted.find(m=>m&&m.t==='esBatchErr'), wav=B.posted.find(m=>m&&m.t==='esBatchWav');
    must('4  a batch child does not deliver it as a finished track', !wav&&!!err&&/incomplete/.test(err.err)&&/chunk/.test(err.err), err?err.err:(wav?'delivered as a WAV (v1.489)':'nothing posted: '+B.log.slice(-2).join(' | ')));
    const S=await render(false);
    must('4  a single render is downloaded, under a name that says INCOMPLETE', /-INCOMPLETE[.]wav$/.test(S.name)&&S.log.some(l=>/INCOMPLETE/.test(l)), S.name||'no download: '+S.log.slice(-2).join(' | '));
    tick=tk0; RENDER.on=false; RENDER.post=false; }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
