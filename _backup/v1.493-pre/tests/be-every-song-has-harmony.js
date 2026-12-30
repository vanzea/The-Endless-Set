/* v1.438 -- three reports in one message.
   1. "Songs with no melodic/harmonic tracks besides bass shouldn't exist": 16.8% of records had none.
      The harmonic floor gives such a record its chord lane, in its own style's stab language.
   2. "Deep minimal should only use minor chords": its Dorian plan borrowed the major IV and bIII on
      7.5% of chord bars. The style now declares chordQuality minor in its profile (the registry's seed
      data) and the planner drops every major-quality chord for a style that declares it.
   3. "When a Mac switches from headphones to speakers, playing stops, but the pause button doesn't
      match": the label was written only by its own click. It is now derived from the engine's state,
      and the AudioContext's statechange event and the media-key handlers re-derive it. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* the three ways in that the page hands to the browser, caught so they can be pressed: the media keys, and the
   document's visibility event (registered while the script loads, so the catch has to be in place first) */
global.MS={}; navigator.mediaSession={setActionHandler:(k,f)=>{ MS[k]=f; },metadata:null,playbackState:'none'}; global.MediaMetadata=class{ constructor(o){ Object.assign(this,o); } };
global.DOC_EV={}; document.addEventListener=(t,f)=>{ DOC_EV[t]=f; };
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  let fails=0; const must=(l,ok,d)=>{ console.log((ok?"  ok   ":"  FAIL ")+l+(d!=null?"   ("+d+")":"")); if(!ok) fails++; };
  const on=x=>!!x&&(!Array.isArray(x)||x.length>0);
  const HARM=["pad","arp","lead","riff","voxHook","anthem","mantra","boxMel","modular","dropRiff"];
  const ST=Object.keys(STYLES);
  console.log("1  every song has a melodic or harmonic part besides the bass");
  let N=0, none=0, floored=0, silentFloor=0, firstBad=null;
  for(let i=0;i<330;i++){ const st=ST[i%ST.length];
    const t=composeTrack({seed:(i*2654435761+7)>>>0,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:2+(i%7),style:st,personaIdx:i%3,producerIdx:i%5});
    if(t.interlude) continue; N++;
    if(t.harmFloor){ floored++; if(!t.chords.length||!t.voice||!t.voice.chd) silentFloor++; }
    if(!(t.chords.length||HARM.some(k=>on(t[k])))){ none++; if(!firstBad) firstBad=st+" seed "+t.seed; } }
  must("no record without one", none===0, none+" of "+N+(firstBad?", e.g. "+firstBad:""));
  must("the floor fires where it is needed", floored>0, floored+" records given chords");
  must("and what it writes can be played", silentFloor===0, silentFloor+" with no stabs or no chord voice");
  const t1=composeTrack({seed:424242,camelot:4,bpm:124,energy:5,style:"deep minimal",personaIdx:0});
  const t2=composeTrack({seed:424242,camelot:4,bpm:124,energy:5,style:"deep minimal",personaIdx:0});
  must("a code still replays the same record", JSON.stringify(t1.chords)===JSON.stringify(t2.chords));

  console.log("2  deep minimal plays minor chords only");
  must("declared in the registry's profile", MUSIC_KNOWLEDGE.styles["deep minimal"].profile.chordQuality==="minor");
  let bars=0, maj=0, moves=0, lifts=0;
  for(let i=0;i<150;i++){ const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:123,energy:2+(i%7),style:"deep minimal",personaIdx:i%3,producerIdx:i%5});
    if(t.harm&&t.harm.lift) lifts++;
    if(!t.chords.length) continue; let mv=false;
    for(let b=0;b<t.totalBars;b++){ const h=harmFor(t,b,0,"chords"); bars++; if(h.mj) maj++; if(h.o) mv=true; } if(mv) moves++; }
  must("no major chord on any bar", maj===0, maj+" of "+bars+" bars");
  must("and the harmony still moves on some records", moves>0, moves+" records");
  /* v1.462: the phrase-end lift is a lone IV-MAJOR stab, played beside the plan (stepHarmony reads tr.harm.lift),
     so the plan's filter never saw it: it sounded on about one deep minimal record in eight. */
  must("no phrase-end lift (the lone major IV) either", lifts===0, lifts+" of 150 records");
  let other=0, otherLift=0; for(let i=0;i<80;i++){ const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:124,energy:5,style:"tech house",personaIdx:i%3});
    if(t.harm&&t.harm.lift) otherLift++;
    for(let b=0;b<t.totalBars;b++) if(harmFor(t,b,0,"chords").mj){ other++; break; } }
  must("a style that does not declare it keeps its major chords", other>0, other+" tech house records");
  must("(control) and its phrase-end lift", otherLift>0, otherLift+" of 80 tech house records");

  console.log("3  the pause button follows the engine");
  must("the label is derived in one place", typeof syncPauseUI==="function"&&typeof audibleNow==="function");
  const lbl={textContent:""}; const gid=document.getElementById; document.getElementById=id=>id==="pauseBtn"?lbl:gid.call(document,id);
  transport.running=true; AC.state="running"; syncPauseUI(); const a=lbl.textContent;
  AC.state="suspended"; syncPauseUI(); const b=lbl.textContent;
  AC.state="interrupted"; syncPauseUI(); const c=lbl.textContent;
  AC.state="running"; transport.running=false; syncPauseUI(); const d=lbl.textContent;
  document.getElementById=gid;
  must("running: PAUSE", a.indexOf("PAUSE")===0, a);
  must("suspended by the system (a Mac output switch): RESUME", b.indexOf("RESUME")===0, b);
  must("interrupted (Safari's name for it): RESUME", c.indexOf("RESUME")===0, c);
  must("transport stopped over a live context: RESUME", d.indexOf("RESUME")===0, d);
  /* every path that can change what is audible re-derives the button (v1.455: asked of the paths themselves; this
     used to count the call sites in the source) */
  initAudio();   // builds the context and hands the browser its handlers
  { const via={}; let cur=''; const s0=syncPauseUI; syncPauseUI=function(){ via[cur]=(via[cur]||0)+1; return s0.apply(this,arguments); };
    cur='statechange'; if(AC.onstatechange) AC.onstatechange();
    cur='play key'; if(MS.play) MS.play(); cur='pause key'; if(MS.pause) MS.pause();
    cur='visibility'; if(DOC_EV.visibilitychange) DOC_EV.visibilitychange();
    cur='click'; const pb=byId('pauseBtn'); if(pb&&pb.onclick) pb.onclick({});
    syncPauseUI=s0;
    must("the context's statechange event re-derives it", typeof AC.onstatechange==='function'&&via.statechange===1);
    const paths=['play key','pause key','visibility','click'], missing=paths.filter(k=>!via[k]);
    must("the media-key pause handler re-derives it", missing.length===0, missing.length?'not from: '+missing.join(', '):'so do the play key, the visibility change and the click'); }
  { const lb2={textContent:''}; const gid2=document.getElementById; document.getElementById=id=>id==="pauseBtn"?lb2:gid2.call(document,id);
    const au=audibleNow; audibleNow=()=>true; AC.state='suspended'; transport.running=false; syncPauseUI(); const yes=lb2.textContent;
    audibleNow=()=>false; AC.state='running'; transport.running=true; syncPauseUI(); const no=lb2.textContent;
    audibleNow=au; document.getElementById=gid2;
    must("the button decides from what is audible", yes.indexOf("PAUSE")===0&&no.indexOf("RESUME")===0, 'audible over a suspended context: '+yes+'; silent over a running one: '+no); }
  if(fails){ console.log(fails+" failed"); process.exit(1); }
  console.log("  every check passed"); process.exit(0);   // the harness leaves a timer alive
})();`);
