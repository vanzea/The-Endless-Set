/* v1.391 -- THE SHARED ROOM HAS ITS OWN RETURN.
   Found by an audit, not by a listener: `cRvIn` is named the chord hall and
   fourteen voices send to it, and its return came back into `cBus` --
   upstream of the chord filter (which sweeps), the chord compressor, the
   chord trance gate and the chord clean guard. Every one of those fourteen
   tails was therefore swept, compressed, gated and guarded by one lane.
   The room is still shared; the return is not. This suite holds the
   routing, the two things the return now carries for itself, and the count
   of senders -- because the next voice to send into the hall must not
   quietly re-establish the coupling. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)


eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(54)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const A=decks[0].audio;
  const adj={}; edges.forEach(e=>{ (adj[e[0]]=adj[e[0]]||[]).push(e[1]); });
  const path=(from,to)=>{ const seen=new Set([from]),q=[[from,[from]]];
    while(q.length){ const [n,p]=q.shift(); if(n===to) return p;
      for(const m of (adj[n]||[])) if(!seen.has(m)){ seen.add(m); q.push([m,p.concat([m])]); } } return null; };
  const label={}; for(const k in A){ const v=A[k]; if(v&&v.__id) label[v.__id]=k; }
  const nm=id=>label[id]||names[id]||('#'+id);

  console.log('the room reaches the deck bus without entering the chord channel');
  const p1=path(A.cRvIn.__id,A.pump.__id);
  must('the hall has a path to the bus', !!p1);
  P('   it is', p1?p1.map(nm).join(' -> '):'-');
  [['cLp','the chord filter, which sweeps'],['cCmp','the chord compressor'],
   ['cTrue','the compressor make-up'],['cMk','the lane make-up'],['tGate','the trance gate']].forEach(([k,what])=>{
    must('the tail no longer passes through '+k, !(p1&&A[k]&&p1.includes(A[k].__id)), what); });
  must('nor through the chord lane clean guard', !(A.cGuard&&A.cGuard.in&&path(A.cRvIn.__id,A.cGuard.in.__id)),
       'a guard failure used to take fourteen voices of reverb with it');
  must('and the chord lane still reaches the bus itself', !!path(A.cBus.__id,A.pump.__id));

  console.log('');
  console.log('what the return now carries for itself');
  must('a make-up equal to the chord channel static gain',
       Math.abs(A.cRvOut.gain.value-A.cTrue.gain.value*A.cMk.gain.value)<1e-9,
       A.cRvOut.gain.value.toFixed(4)+' = cTrue '+A.cTrue.gain.value.toFixed(3)+' x cMk '+A.cMk.gain.value.toFixed(3));
  must('and it cannot drift from the make-up it copies', [decks[0],decks[1]].every(d9=>Math.abs(d9.audio.cRvOut.gain.value-d9.audio.cTrue.gain.value*d9.audio.cMk.base)<1e-9),
       'on both decks, against the static make-up rather than the level move riding it');
  must('a lowpass of its own', A.cRvLp&&A.cRvLp.type==='lowpass');
  const tr=composeTrack({seed:12345,style:'dub techno',bpm:124,camelot:8,energy:4,producerIdx:0,personaIdx:0});
  loadDeck(0,tr);
  must('set from the record at load', Math.abs(A.cRvLp.frequency.value-(tr.voice.chd.lp||3100))<1,
       A.cRvLp.frequency.value.toFixed(0)+' Hz for a record whose chord lp is '+(tr.voice.chd.lp||0).toFixed(0));
  { let writes=0; const F=A.cRvLp.frequency, v0=F.value;
    ['setValueAtTime','setTargetAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','cancelScheduledValues'].forEach(k=>{ const f=F[k]; F[k]=function(){ writes++; return f.apply(this,arguments); }; });
    let vv=v0; Object.defineProperty(F,'value',{get:()=>vv,set:x=>{ writes++; vv=x; },configurable:true});
    const d=decks[0]; transport.running=true; transport.bpm=tr.bpm; const sd=60/tr.bpm/4;
    for(let i=0;i<tr.totalBars*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*sd,sd); }catch(e){ d.step++; } }
    must('and never automated after that', writes===0&&Math.abs(F.value-v0)<1e-9, writes+' writes over the whole record, after the one at load'); }

  console.log('');
  console.log('the senders');
  /* who sends, asked of the running engine: every gain made while records play has its connect watched, and a
     connection into the hall is put down to the function that made it */
  const callers=new Set(); const cg=AC.createGain.bind(AC);
  AC.createGain=function(){ const n=cg(), c=n.connect;
    n.connect=function(t){ if(t&&(t===A.cRvIn||t===decks[1].audio.cRvIn)){ const L=(new Error().stack||'').split(String.fromCharCode(10)); const m=(L[2]||'').match(/at ([A-Za-z_$][A-Za-z0-9_$.]*) /); callers.add(m?m[1]:'?'); } return c.apply(this,arguments); };
    return n; };
  edges.forEach(e=>{ if(e[1]===A.cRvIn.__id&&label[e[0]]) callers.add('the deck '+label[e[0]]); });   // the lanes wired to it when the deck was built
  const st9=Object.keys(STYLES).filter((x,i)=>i%3===0);
  for(const [k,sty] of st9.entries()){ const t9=composeTrack({seed:(k*7919+11)>>>0,style:sty,camelot:1+(k%12),bpm:124,energy:5+(k%3)}); const d=decks[0]; loadDeck(0,t9); transport.running=true; const sd=60/124/4;
    for(let i=0;i<Math.min(t9.totalBars,64)*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*sd,sd); }catch(e){ d.step++; } } }
  AC.createGain=cg;
  P('voices heard sending into the hall', [...callers].sort().join(', '));
  must('the hall is still shared, not privatised', callers.size>=5, callers.size+' different senders over '+st9.length+' records (the vocal ones need samples the harness does not have)');
  must('and nothing returns it to the chord bus any more', !path(A.cRvWet.__id,A.cBus.__id)&&!path(A.cRvOut.__id,A.cBus.__id), 'no path from the hall back into the chord channel');
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
