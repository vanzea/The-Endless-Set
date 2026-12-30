/* v1.317 -- "it still happens that both the chord and pad track play the
   same notes and sounds". The timbre half was already solved (0% share an
   engine or an engine family). The REGISTER half was not: the v1.302 guard
   only fired when the two note arrays were equal element for element, and
   what is actually heard is a SUBSET -- a close triad at oct 0 whose three
   notes are three of the stabs' four, in the same octave, held under them.
   Measured on the real playback path, through PLAN, rather than on the
   composer's approximation of it. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(52)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  /* read the engine's OWN table instead of keeping a second copy:
     pluckstr became its own family in v1.321 and a duplicate here would
     still be calling it a key (v1.368) */
  const FAM=CHD_FAM;
  const styles=Object.keys(STYLES);
  let seam=0; const seamEx=[];
  let both=0, sameFam=0, sameEng=0, exact=0, one=0, two=0, oct0=0, sustained=0;
  const sep=[], low=[], worst=[];
  for(let i=0;i<6000;i++){
    const st=styles[i%styles.length], S=STYLES[st];
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:5,
      bpm:Math.round(S.tempo[0]+((i%5)/5)*(S.tempo[1]-S.tempo[0])),
      energy:Math.min(S.eCap||9,6),style:st,personaIdx:0});
    if(!t.pad||!t.chords.length) continue;
    // judged at a SHIFTED bar as well as the home chord, since the plan moves both
    [0,4].forEach(barN=>{
      const H=harmAt(t,barN);
      const stab=PLAN.chord(t,t.chords[0],H,{rootless:!!t.rootless});
      const pad=PLAN.pad(t,t.chords[0],H,{bassPlaying:true});
      if(!pad) return;
      if(barN===0){ both++;
        const pe=t.pad.engine, ce=t.voice.chd.engine;
        if((FAM[pe]||pe)===(FAM[ce]||ce)) sameFam++;
        if(pe===ce) sameEng++;
        if(t.voice.chd.mode==='pad') sustained++;
        if(t.pad.oct===0) oct0++;
        sep.push((stab.reduce((a,b)=>a+b,0)/stab.length)-(pad.reduce((a,b)=>a+b,0)/pad.length));
        low.push(Math.min.apply(null,stab)-Math.min.apply(null,pad));
      }
      const sset=new Set(stab), inter=pad.filter(n=>sset.has(n));
      if(inter.length===pad.length&&pad.length===stab.length&&barN===0) exact++;
      if(barN===0&&inter.length>=1) one++;
      if(barN===0){ const top=Math.max.apply(null,pad), low=Math.min.apply(null,stab);
        if(top>low-2){ seam++; if(seamEx.length<3) seamEx.push(t.genre+'  padTop '+top+'  stabLow '+low); } }
      if(inter.length>=2){ two++;
        if(worst.length<5) worst.push(st+' bar '+barN+'  pad['+pad.join(',')+']  stab['+stab.join(',')+']'); }
    });
  }
  P('tracks with BOTH a pad and a chord voice', both);
  P('of those, stabs themselves sustained', sustained+'  ('+(sustained/both*100).toFixed(1)+'%)');

  console.log('');
  console.log('the sound');
  must('never the same engine', sameEng===0, sameEng);
  must('never the same engine FAMILY', sameFam===0,
       sameFam+'   (a saw ensemble and a saw string section are one sound)');

  console.log('');
  console.log('and no AUDIO path may put the chords on the pad bus');
  /* THE GUARDS ABOVE READ THE PLAN (v1.390). All three of them -- the engine
     test, the family test and the note seam -- are symbolic, and for a long
     time a record could pass every one of them and still play its chords
     through its pad: playDerivedWash sent the chord lane's own rendered
     performance to padIn at rate .5, one octave down, tapped as 'pad'. An
     audio layer is invisible to a symbolic check, so this one watches the
     graph instead: it plays a bar in which the pad and the stabs both sound
     and fails if anything carrying chord-derived audio is connected into the
     pad bus. The reverse riser is allowed: it goes to the dry bus before a
     peak, in place of a reversed cymbal, and is not a pad layer. */
  {
    let tr9=null;
    for(let i=0;i<300&&!tr9;i++){
      const t=composeTrack({seed:(i*2654435761)>>>0,style:styles[i%styles.length],camelot:9,bpm:100,energy:3,producerIdx:0,personaIdx:0});
      if(t.pad&&t.chords&&t.chords.length&&t.music&&t.music.derived&&t.music.derived.active) tr9=t;
    }
    must('found a record whose sound is derived from its keys', !!tr9, tr9?tr9.genre:'none in 300');
    if(tr9){
      global.setTimeout=()=>0;
      if(!decks[0]){ initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1); }
      P('its derived plan', JSON.stringify(tr9.music.derived));
      must('the forward wash is off', !(tr9.music.derived.wash>.001), 'wash '+tr9.music.derived.wash);
      const d=decks[0]; loadDeck(0,tr9); transport.running=true; transport.bpm=tr9.bpm;
      const padId=d.audio.padIn.__id;
      /* struck DIRECTLY, not by waiting for the arrangement to strike it: the
         first version of this check ran 64 steps and the pad never came in,
         so it reported a clean graph against a deliberately reinstated wash.
         playPadChord is the site the wash lived in; call it. */
      /* The performance is a real offline render in a browser and cannot be
         produced in this harness, so the precondition is supplied by hand:
         without it musicSourceBuffer returns null, the wash bails at its
         first line, and a detector watching the graph sees a clean pad bus
         however broken the code is. That is exactly what the first draft of
         this check did -- it passed against a deliberately reinstated wash. */
      tr9._rs={'0':{buf:mkBuf(2,44100,44100),hits:[{s:0,t:0,v:1}]}};
      const chordBuf=musicSourceBuffer(tr9), revBuf=musicReverseBuffer(tr9);
      must('the chord performance is available to be misused', !!chordBuf);
      /* REACHABILITY, not a direct edge (v1.390). The first attempt watched
         for the buffer source connecting straight to padIn and reported a
         clean bus against a reinstated wash, because the wash routes
         src -> highpass -> lowpass -> gain -> padIn. What matters is whether
         chord-derived audio can GET to the pad bus, so walk the graph. */
      const derivedSrc=[];
      const rbs=AC.createBufferSource.bind(AC);
      AC.createBufferSource=function(){ const n=rbs();
        Promise.resolve().then(()=>{}); derivedSrc.push(n); return n; };
      const H=harmAt(tr9,0), ns=PLAN.pad(tr9,tr9.chords[0],H,{bassPlaying:true});
      for(let b=0;b<4;b++) playPadChord(d,AC.currentTime+b*2,ns,2,tr9,H);
      AC.createBufferSource=rbs;
      const adj={}; edges.forEach(e=>{ (adj[e[0]]=adj[e[0]]||[]).push(e[1]); });
      const reaches=id=>{ const seen=new Set([id]), q=[id];
        while(q.length){ const n=q.shift(); if(n===padId) return true;
          for(const m of (adj[n]||[])) if(!seen.has(m)){ seen.add(m); q.push(m); } }
        return false; };
      const intoPad=derivedSrc.filter(n=>(n.buffer===chordBuf||n.buffer===revBuf)&&reaches(n.__id)).length;
      P('pad strikes played', 4);
      P('chord-derived sources reaching padIn', intoPad);
      must('nothing chord-derived is connected to the pad bus', intoPad===0,
           intoPad+' source(s) -- the wash used to be one of them');
      must('and the removed wash is not called from anywhere', typeof playDerivedWash==='undefined',
           'it no longer exists, so no path can reach it; only the historical note may mention it');
    }
  }

  console.log('');
  console.log('the notes');
  /* THE INVARIANT, not a count (v1.387). The pad's top voice steps down by
     octaves in PLAN.pad until it clears the stabs' lowest note by a whole
     tone. Asserting that directly is worth more than a shared-note
     percentage: it is the rule, and a voicing change cannot quietly
     erode it the way the 70% erosion happened under a >=2 threshold. */
  P('pad top note above the stabs floor', seam);
  must('the pad always stops a whole tone below the stabs', seam===0, seamEx.join('  |  '));
  P('sharing ANY exact note', one+'  ('+(one/both*100).toFixed(1)+'%)   was 8.8% at v1.317 and 69.6% at v1.386');
  P('sharing TWO or more', two);
  must('no track has the pad doubling two of the stabs notes', two===0,
       'was the shape of every example: pad [48,51,55] under stabs [48,51,55,58]');
  must('and never the whole voicing', exact===0);
  if(worst.length){ console.log(''); worst.forEach(w=>console.log('    '+w)); }

  console.log('');
  console.log('the register');
  sep.sort((a,b)=>a-b);
  P('pads left in the stabs own octave', oct0+'  ('+(oct0/both*100).toFixed(1)+'%)   was ~16%');
  P('stab centre minus pad centre, median', sep[sep.length>>1].toFixed(1)+' semitones');
  P('  ...10th percentile', sep[Math.floor(sep.length*.1)].toFixed(1)+' semitones');
  /* v1.368: this asserted that the pad's CENTRE sits an octave below the
     stabs', which was a proxy -- and stopped being a fair one when v1.367
     gave the pad an open bed spanning root/fifth/upper-third. A wide
     voicing has a higher centre without the two lanes being any closer.
     What has to be true is that the pad STARTS below the chord and never
     doubles it, and the doubling check above is the sharp end of that. */
  low.sort((a,b)=>a-b);
  const lowMed=low[low.length>>1], lowPct=low[Math.floor(low.length*.1)];
  P('lowest pad note below the lowest stab, median', lowMed+' semitones');
  P('  ...10th percentile', lowPct+' semitones');
  must('the pad starts below the chord', lowMed>=7&&lowPct>=1,
       'the low bed, which is what the pad lane is for');

  console.log('');
  console.log('  (the two lanes still share pitch CLASSES on nearly every track, and');
  console.log('   should: they take their notes from the same harmony plan, so they');
  console.log('   can never disagree. Sharing a pitch class an octave apart is two');
  console.log('   instruments playing one chord. Sharing the same MIDI note is one');
  console.log('   instrument played twice.)');

  console.log('');
  console.log('the guard asks the planner instead of guessing');
  /* asked of composeTrack as it runs (v1.455; these three read the source): the planner's own calls are watched
     while records with a pad and a moving harmony are composed */
  { const pp=PLAN.pad, pc=PLAN.chord; let padAsk=0, chordAsk=0, worst=0, recs=0, judged=0, reach=0;
    let Hseen=null;
    PLAN.pad=function(sh,c,H,o){ if(o&&o.bassPlaying===true){ padAsk++; if(Hseen) Hseen.add(JSON.stringify([H&&H.o,H&&H.mj,H&&H.sh])); } return pp.apply(this,arguments); };
    PLAN.chord=function(sh,c,H,o){ if(o&&('rootless' in o)) chordAsk++; return pc.apply(this,arguments); };
    const sty=Object.keys(STYLES);
    for(let i=0;i<400&&recs<40;i++){ Hseen=new Set(); const t=composeTrack({seed:(i*2654435761+71)>>>0,style:sty[i%sty.length],camelot:1+(i%12),bpm:122,energy:5});
      if(!t.pad||!t.chords.length||!t.harm) continue; recs++;
      const degs=[].concat(t.harm.degs||[],t.harm.alt?[t.harm.alt]:[]).filter(d=>d&&isFin(d.o));
      const want=new Set([JSON.stringify([0,!!t.isMaj,0])].concat(degs.map(d=>JSON.stringify([d.o,!!d.mj,0])))).size;
      if(degs.length){ judged++; if(Hseen.size>=want) reach++; } }
    PLAN.pad=pp; PLAN.chord=pc;
    must('it asks PLAN.pad rather than re-deriving the voicing', padAsk>0, padAsk+' asks of PLAN.pad for the bass-safe pad voicing while composing '+recs+' padded records');
    must('and both sides come from the planner', chordAsk>0, chordAsk+' asks of PLAN.chord for the stab voicing beside them');
    must('and it is judged on every chord the plan can reach', judged>0&&reach===judged, reach+' of '+judged+' records with a moving harmony were judged on every chord in it'); }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
