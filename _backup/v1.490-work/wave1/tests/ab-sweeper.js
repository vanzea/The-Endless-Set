/* @serial: this suite measures wall-clock time, so the runner gives it the machine to itself. */
/* v1.370 -- THE SWEEPER. A note's chain must leave the graph when its last
   source ends, and nothing that is still sounding may ever be touched. The
   mock's edge list stands in for the browser's input lists: an edge that is
   still there is a node the audio thread is still pulling. */
const {performance}=require('perf_hooks');
require('./lib/harness').setup({registry:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

global.performance=performance;


eval(js+`;(function(){
  AC=new Ctx(); CT=()=>AC.currentTime; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  const fireEnded=()=>{ for(const m of LIVE){ if(m.stop!=null&&m.stop<=AC.currentTime){ LIVE.delete(m); const px=m.px; m.ls.forEach(f=>{try{f();}catch(e){}}); if(px.onended) try{px.onended();}catch(e){} m.ls.length=0; m.px=null; } } };
  const hasEdge=(a,b)=>edges.some(e=>e[0]===a.__id&&e[1]===b.__id);
  const fanIn=n=>edges.filter(e=>e[1]===n.__id).length;
  initAudio(); initMeters();
  decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  PERMANENT=false;
  const bus=decks[0].audio.pump, r0=decks[0]._resources;
  const inDeck=f=>withDeckAudio(r0,f);
  const advance=s=>{ AC.currentTime+=s; fireEnded(); };

  console.log('one note');
  let src,g,f;
  inDeck(()=>{ src=AC.createOscillator(); g=AC.createGain(); f=AC.createBiquadFilter(); src.connect(g); g.connect(f); f.connect(bus); src.start(); src.stop(AC.currentTime+1); });
  must('while it sounds, the chain is wired', hasEdge(g,f)&&hasEdge(f,bus));
  must('and none of it is swept', !SWEEP.get(g).swept&&!SWEEP.get(f).swept);
  advance(.5);
  must('half a second in, still wired', hasEdge(g,f)&&hasEdge(f,bus));
  advance(.6);
  must('when the source has ended, the chain leaves the bus', !hasEdge(f,bus)&&!hasEdge(g,f), edges.filter(e=>e[0]===g.__id||e[0]===f.__id).length+' edge(s) left');
  must('and is marked swept', SWEEP.get(g).swept&&SWEEP.get(f).swept);
  must('the source itself is never swept', !SWEEP.get(src).swept);

  console.log('');
  console.log('a shared gain the next hit will use');
  let s2;
  inDeck(()=>{ s2=AC.createOscillator(); s2.connect(g); s2.start(); s2.stop(AC.currentTime+.3); });
  must('connecting into a swept gain puts its outputs back', hasEdge(g,f)&&hasEdge(f,bus));
  must('and clears the mark', !SWEEP.get(g).swept&&!SWEEP.get(f).swept);
  must('the census counts the restore', AH.restored>=1, AH.restored);
  advance(.4);
  must('and when that hit ends it is swept again', !hasEdge(f,bus)&&SWEEP.get(g).swept);

  console.log('');
  console.log('two live sources on one gain');
  let a1,a2,g2;
  inDeck(()=>{ g2=AC.createGain(); g2.connect(bus); a1=AC.createOscillator(); a2=AC.createOscillator(); a1.connect(g2); a2.connect(g2); a1.start(); a1.stop(AC.currentTime+.2); a2.start(); a2.stop(AC.currentTime+.8); });
  advance(.3);
  must('the first ending leaves the gain wired for the second', hasEdge(g2,bus)&&!SWEEP.get(g2).swept);
  advance(.6);
  must('the second ending takes it out', !hasEdge(g2,bus)&&SWEEP.get(g2).swept);

  console.log('');
  console.log('what must never be swept');
  let pg,ps;
  inDeck(()=>{ pg=AC.createGain(); pg.connect(bus); bus.connect(pg); ps=AC.createOscillator(); ps.connect(pg); ps.start(); ps.stop(AC.currentTime+.1); });
  advance(.2);
  must('a node fed by the permanent graph is pinned', hasEdge(pg,bus)&&SWEEP.get(pg).pinned&&!SWEEP.get(pg).swept);
  let inp,L,fb,is;
  inDeck(()=>{ inp=AC.createGain(); L=AC.createDelay(3); fb=AC.createGain(); inp.connect(L); L.connect(fb); fb.connect(L); L.connect(bus); is=AC.createBufferSource(); is.connect(inp); is.start(); is.stop(AC.currentTime+.1); });
  advance(.2);
  must('a feedback loop keeps itself once its input is gone', SWEEP.get(inp).swept&&!SWEEP.get(L).swept&&hasEdge(L,fb)&&hasEdge(fb,L)&&hasEdge(L,bus));
  inp.disconnect(); L.disconnect(); fb.disconnect();
  must('until whatever built it takes it apart', !hasEdge(L,bus)&&!hasEdge(fb,L));
  let lfo,lg,ls;
  inDeck(()=>{ lg=AC.createGain(); lg.connect(bus); lfo=AC.createOscillator(); lfo.connect(lg.gain); lfo.start(); ls=AC.createOscillator(); ls.connect(lg); ls.start(); ls.stop(AC.currentTime+.1); });
  advance(.2);
  must('a modulator into a parameter does not hold a gain in the graph', SWEEP.get(lg).swept&&!hasEdge(lg,bus));
  const off=new Ctx(); off.startRendering=()=>Promise.resolve(); const made0=AH.made; trackAudioContext(off);
  const on=off.createGain(); must('an offline context is left alone', !RAW.has(on)&&AH.made===made0);

  console.log('');
  console.log('a whole set, measured');
  state.personaIdx=2; state.curStyle='tech house';
  state.catalog=[]; state.history=[]; state.reqQueue=[];
  transport.running=true; transport.bpm=124; transport.targetBpm=124; transport.nextT=NOW()+.1;
  loadDeck(0,composeTrack({camelot:5,bpm:124,energy:5,style:'tech house'}));
  state.primary=0; decks[0].xGain=1;
  const perm=new Set(); for(const d of decks) for(const n of d._resources.nodes) perm.add(n.__id);
  let worstFan=0, cut=0, checks=0;
  const MINUTES=3;
  for(let minute=1;minute<=MINUTES;minute++){
    for(let i=1;i<=60*40;i++){
      AC.currentTime+=.025;
      try{ tick(); for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f9=Q[k][1]; Q.splice(k,1); k--; try{f9();}catch(e){} } } }catch(e){}
      if(i%20===0) fireEnded();
      if(i%400===0){
        /* nothing downstream of a source that is still sounding may be swept */
        for(const m of LIVE){ if(!m.px) continue; const st=[m.px], seen=new Set();
          while(st.length){ const n=st.pop(); const mi=SWEEP.get(n); if(!mi) continue; if(mi.swept) cut++; checks++;
            for(const [t] of mi.outs){ if(t&&t.__id&&!seen.has(t.__id)){ seen.add(t.__id); st.push(t); } } } }
        /* and the fan-in of every permanent node stays small */
        let fan=0; for(const e of edges) if(perm.has(e[1])&&!perm.has(e[0])) fan++;
        worstFan=Math.max(worstFan,fan);
      }
    }
    P('minute '+minute+': transient nodes '+AH.transient+', swept '+AH.swept+', restored '+AH.restored, 'worst fan-in into the permanent graph '+worstFan);
  }
  must('no node under a sounding source was ever swept', cut===0, cut+' of '+checks+' checked');
  must('dead chains do not pile up under the buses', worstFan<600, 'worst '+worstFan+' transient edges into the permanent graph (tens of thousands without the sweeper)');
  must('the sweeper did real work', AH.swept>1000, AH.swept+' chains');
  must('nothing was logged as broken', !LOG.some(l=>/caught a bad step|stalled|burst/.test(l)), LOG.filter(l=>/caught|stalled|burst/.test(l)).slice(0,2).join(' | '));
  must('the census reads as a sentence', /nodes made \\d+, still held \\d+/.test(audioReport()), audioReport().slice(0,90));
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
