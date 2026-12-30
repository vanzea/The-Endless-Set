/* @serial: this suite runs four simulated nights of 20 minutes, which takes a while; it runs alone so the clock suites are not timed against it. */
require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.459 -- ERRORS ARE SEEN, AND EVERY MODE IS PLAYED (item 8 of the v1.454 review, "errors and modes").
   1. A night in each mode a listener can be in -- live, ECO, LITE (an iPhone, or a device with 4 GB or less) -- each in
      a process of its own: no unexpected failure is caught anywhere (swallowed() stays empty), and the expected ones
      are counted under their reasons. The register says which modes are in force, and it says the right ones.
   2. (control) A failure planted where a record loads -- its low-end routing throws -- is reported, by place.
   3. ECO does what the register says: the same bars of the same record, played with ECO off and on, play the same
      notes through fewer nodes.
   (RENDER, the fourth, is the sound tier's: tests/sound/sa-renders-clean.js holds a render to no unexpected failure.)
   The lint -- no catch is empty -- is tests/ah-guards-report.js's.
   v1.490 (review-v1.488.md, N6): and nothing the music survived is left out. errorReport never read the scheduler's
   own count of skipped steps, so a fault planted in barMotion failed 305 bars while this said "no unexpected failure".
   Each night now also has no failure in that register (stepFault: a skipped step, a part of a bar, a render chunk), at
   least one BLEND (a fault only a blend reaches had passed every night suite), and nothing refused by the strict mock but
   the one refusal the app expects; and the planted night's barMotion fails every seventh bar, which the report names. */
const NIGHT=process.argv[2]==='--night'?process.argv[3]:null;
if(NIGHT){
  if(NIGHT==='lite'){ try{ Object.defineProperty(globalThis.navigator,'deviceMemory',{value:2,configurable:true}); }catch(e){ globalThis.navigator={deviceMemory:2,userAgent:'node',platform:'x',maxTouchPoints:0}; } }
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{}; global.__Q=Q;
  console.warn=()=>{};   // swallowed() reports once to the console; the register is what this reads
  eval(js+`;(function(){
    noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
    initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
    if(${JSON.stringify(NIGHT)}==='ecocount'){
      /* four bars of a record's first peak, played twice from the same place -- ECO off, then on -- counting the voices
         called and the nodes made */
      const tr=composeTrack({seed:12345,camelot:5,bpm:124,energy:7,style:'tech house'});
      let pk9=0; for(const s9 of tr.sections){ if(/^peak/.test(s9.n)) break; pk9+=s9.b; }
      const VOICES=['playKick','playHat','playClap','playPerc','playPerc2','playPerc3','playBass','play303','playChord','playLead','playArp','playSnare909','playHClap909'];
      function bars(eco){ setEco(eco); const calls={}; const keep={};
        for(const v of VOICES){ let f; try{ f=eval(v); }catch(e){ hush('no such voice'); continue; } if(typeof f!=='function') continue;
          keep[v]=f; eval(v+'=function(){ calls["'+v+'"]=(calls["'+v+'"]||0)+1; return keep["'+v+'"].apply(this,arguments); }'); }
        const k0=Object.values(KINDS).reduce((a,b)=>a+b,0);
        loadDeck(0,tr); const d=decks[0]; d.step=pk9*16; const sd=60/124/4;
        RND=mulberry32(5); for(let s=0;s<64;s++){ try{ scheduleDeckStep(d,AC.currentTime+s*sd,sd); }catch(e){ d.step++; } }
        AC.currentTime+=64*sd+1;
        for(const v of Object.keys(keep)) eval(v+'=keep["'+v+'"]');
        return {calls,nodes:Object.values(KINDS).reduce((a,b)=>a+b,0)-k0}; }
      const full=bars(false), lean=bars(true);
      process.stdout.write('@@'+JSON.stringify({full,lean})+String.fromCharCode(10)); process.exit(0);
    }
    if(${JSON.stringify(NIGHT)}==='eco') setEco(true);
    if(${JSON.stringify(NIGHT)}==='plant'){ const sle=setLowEnd; let n9=0; setLowEnd=function(){ if(++n9===2) throw new Error('a planted failure'); return sle.apply(this,arguments); };
      const bm9=barMotion; let m9=0; barMotion=function(){ if(++m9%7===0) throw new Error('a planted bar failure'); return bm9.apply(this,arguments); }; }
    let blends=0; { const ax9=applyXfade; applyXfade=function(p){ const was=state.inTransition; const r=ax9.apply(this,arguments); if(was&&!state.inTransition&&p>=1) blends++; return r; }; }
    state.personaIdx=1; state.curStyle='deep minimal'; state.catalog=[]; state.history=[]; state.reqQueue=[]; state.jamAmt=2;
    transport.running=true; transport.bpm=124; transport.targetBpm=124;
    loadDeck(0,composeTrack({camelot:8,bpm:124,energy:6,style:'deep minimal'})); state.primary=0; decks[0].xGain=1;
    const N=Math.round(${NIGHT==='plant'?8:20}*60/.025), Q=__Q;
    for(let i=0;i<N;i++){ AC.currentTime+=.025;
      try{ tick(); for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{f();}catch(e){ hush('a test timer'); } } } }catch(e){ hush('a test tick'); }
      if(i%40===0) fireEnded(); }
    const SF=globalThis.__STEPFAULTS, faults={}; if(SF) for(const k in SF.by) faults[SF.by[k].where]=(faults[SF.by[k].where]||0)+SF.by[k].n;
    const out={played:state.played,modes:modeReport(),lite:LITE,eco:ECO,swallowed:globalThis.__SWALLOWED||{},hush:globalThis.__HUSH||{},
      register:!!(typeof stepFaultCount==='function'),faults,report:errorReport(),blends,refused:MOCK_REFUSED.unexpected(/stop without calling start first[.] @ deckSleep:/)};
    process.stdout.write('@@'+JSON.stringify(out)+String.fromCharCode(10)); process.exit(0);
  })();`);
} else {
  const {execFile}=require('child_process');
  const run=n=>new Promise((res,rej)=>execFile(process.execPath,[__filename,'--night',n],{maxBuffer:16<<20},(e,so)=>{ if(e) return rej(e); const l=String(so).split('\n').find(x=>x.startsWith('@@')); l?res(JSON.parse(l.slice(2))):rej(new Error('no result from the '+n+' night')); }));
  const P=(l,v)=>console.log('  '+String(l).padEnd(60)+v);
  let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
  const unexpected=S=>Object.entries(S).map(([k,v])=>k+' x'+v.n+' ('+v.msg+')');
  const expected=H=>Object.entries(H).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' x'+n).join(', ')||'none';
  Promise.all(['live','eco','lite','plant','ecocount'].map(run)).then(([live,eco,lite,plant,cnt])=>{
    console.log('1  a night in each mode');
    for(const [name,R,want] of [['live',live,'none (live, full synthesis)'],['ECO',eco,'ECO'],['LITE',lite,'ECO, LITE']]){
      P(name+': records played', R.played);
      must('  the register names the modes in force', R.modes===want, R.modes);
      const u=unexpected(R.swallowed);
      /* at least one handover (v1.489): the night is unseeded, and a rominimal epic (10-15 minutes) can leave room
         for only two records in twenty minutes */
      must('  no unexpected failure is caught', R.played>=2&&u.length===0, u.length?u.join('; '):(R.played<2?'only '+R.played+' record(s): no handover to watch':''));
      const f=Object.entries(R.faults||{}).map(([k,n])=>k+' x'+n);
      must('  and nothing failed that the music survived (v1.490)', R.register&&f.length===0, !R.register?'no register of those failures (v1.489: none)':(f.length?f.join('; '):'no step skipped, no part of a bar'));
      must('  in a night that blends', R.blends>=1, R.blends+' blend(s)');
      must('  and the strict mock refused nothing the app does not expect', R.refused.length===0, R.refused.slice(0,2).join(' | '));
      P('  expected, by reason', expected(R.hush));
    }
    console.log('');
    console.log('2  (control) a failure planted where a record loads');
    const pl=plant.swallowed['loadDeck: routing the low end'];
    must('  is reported, by place', !!pl&&pl.n>=1, pl?'"loadDeck: routing the low end" x'+pl.n+': '+pl.msg:'not reported');
    const pb=(plant.faults||{})['onBar: barMotion'];
    must('  and one in a part of the bar is reported, by the name of the part (v1.490)', pb>0&&/^FAILED.*onBar: barMotion x/.test(plant.report||''), pb?'onBar: barMotion x'+pb:String(plant.report||'').slice(0,80));
    console.log('');
    console.log('3  ECO plays the same notes through fewer nodes');
    const say9=c=>Object.entries(c).map(([k,n])=>k.replace('play','')+' '+n).join(', ');
    const sameNotes=JSON.stringify(cnt.full.calls)===JSON.stringify(cnt.lean.calls);
    must('  the same voices are played as often', sameNotes&&Object.keys(cnt.full.calls).length>=4, sameNotes?say9(cnt.full.calls):'full: '+say9(cnt.full.calls)+' / ECO: '+say9(cnt.lean.calls));
    must('  through fewer nodes', cnt.lean.nodes<cnt.full.nodes, cnt.full.nodes+' nodes in full, '+cnt.lean.nodes+' in ECO ('+Math.round(100*cnt.lean.nodes/cnt.full.nodes)+'%)');
    console.log('');
    console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
    process.exit(bad?1:0);
  }).catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
}
