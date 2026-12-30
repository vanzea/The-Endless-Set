/* THE ENDLESS SET -- browser check for v1.407
   =========================================================================
   Paste this whole file into the browser console on http://localhost:8765/index.html
   It defines four commands. Nothing runs on paste.

     esCheck()      - passive: build, engine, worklet support. Safe any time.
     esRun()        - after the set has played a few minutes: scheduler health,
                      the audio graph census, what the night actually did.
     esRecTest()    - the one that needs a browser: records ~8 seconds while
                      deliberately stalling the main thread, then reports
                      whether a single sample was lost.
     esRenderDiff() - prints the two URLs for the section-0 render experiment.

   Copy the output of each and paste it back.
   ========================================================================= */
(function(){
"use strict";
const B=[];
const say=(...a)=>{ const s=a.join(" "); B.push(s); console.log(s); };
const row=(k,v)=>say("  "+String(k).padEnd(38)+v);
const dump=()=>{ const t=B.join("\n"); B.length=0; try{ copy(t); say("(copied to clipboard)"); }catch(e){} return t; };

window.esCheck=function(){
  say("=== esCheck -- build and capabilities ===");
  row("build", (document.getElementById("buildNo")||{}).textContent||"?");
  row("user agent", navigator.userAgent.slice(0,90));
  row("deviceMemory", (navigator.deviceMemory!=null?navigator.deviceMemory+" GB":"not reported"));
  row("hardwareConcurrency", navigator.hardwareConcurrency||"?");
  row("LITE mode", (typeof LITE!=="undefined")?String(LITE):"?");
  row("ECO", (typeof ECO!=="undefined")?String(ECO):"?");
  row("AudioContext", (typeof AC!=="undefined"&&AC)?(AC.sampleRate+" Hz, "+AC.state):"not started yet");
  row("AudioWorklet supported", (typeof AudioWorkletNode!=="undefined")?"yes":"NO -- the recorder will use the fallback tap");
  row("corpus tables", (typeof WAIVOPS!=="undefined"&&WAIVOPS)?("loaded, fingerprint "+(typeof wvStamp==="function"?wvStamp():"?")):"NOT LOADED -- drums fall back to Euclid");
  row("showDirectoryPicker", window.showDirectoryPicker?"yes (segment recording available)":"no");
  // the v1.406/407 changes that are visible without playing
  row("ResizeObserver", (typeof ResizeObserver!=="undefined")?"yes":"NO -- canvas widths fall back to clientWidth");
  row("favicon", document.querySelector('link[rel="icon"]')?"present":"MISSING");
  row("theme-color", document.querySelector('meta[name="theme-color"]')?"present":"MISSING");
  say("");
  say("Now press START on the page, let it play 3-5 minutes, then run esRun().");
  return dump();
};

window.esRun=function(){
  say("=== esRun -- after the set has been playing ===");
  row("set time", (document.getElementById("setTime")||{}).textContent||"?");
  row("tracks played", (typeof state!=="undefined")?state.played:"?");
  row("ECO", (typeof ECO!=="undefined")?String(ECO):"?");
  row("transport", (typeof transport!=="undefined")?(transport.bpm.toFixed(1)+" BPM, running="+transport.running):"?");
  say("");
  say("  scheduler (this is the v1.404 auto-ECO threshold in the field):");
  try{ say("    "+perfReport()); }catch(e){ say("    perfReport failed: "+e.message); }
  say("");
  say("  audio graph:");
  try{ say("    "+audioReport()); }catch(e){ say("    audioReport failed: "+e.message); }
  say("");
  say("  guards:");
  try{ say("    "+guardReport()); }catch(e){ say("    guardReport failed: "+e.message); }
  say("");
  say("  v1.406/407 in the field:");
  try{
    const leased=(typeof BAND_LEASE!=="undefined")?BAND_LEASE.map((L,i)=>"deck "+i+": "+Object.keys(L||{}).join(",")||"-").join(" | "):"?";
    row("band leases ever taken", leased);
  }catch(e){ row("band leases", "read failed: "+e.message); }
  try{ row("decks carrying a cut", decks.map(d=>d&&d.cutBar!=null?("deck "+d.i+" at bar "+d.cutBar):null).filter(Boolean).join(", ")||"none"); }catch(e){}
  try{ row("interlude spent", String(state.interludeDone)); }catch(e){}
  try{ row("catalog / history", state.catalog.length+" / "+state.history.length); }catch(e){}
  say("");
  say("  any record whose composed length was rewritten (should be none but bridges):");
  try{
    const odd=state.catalog.filter(t=>t&&t._bars0&&t.totalBars!==t._bars0);
    row("rewritten", odd.length?odd.map(t=>t.genre+" "+t._bars0+"->"+t.totalBars).join(", "):"none tracked (only the harness stamps _bars0)");
  }catch(e){}
  return dump();
};

window.esRecTest=async function(seconds){
  seconds=seconds||8;
  say("=== esRecTest -- the recorder under a deliberately stalled main thread ===");
  if(typeof AC==="undefined"||!AC){ say("  start the set first"); return dump(); }
  if(typeof rec!=="undefined"&&rec){ say("  a recording is already running -- stop it first"); return dump(); }
  const btn={textContent:"",style:{}};
  const t0=AC.currentTime;
  await startQuick(btn);
  const tap=rec&&rec.tap;
  row("tap kind", tap?tap.kind:"?");
  if(tap&&tap.kind!=="worklet") say("  NOTE: the worklet did not load, so this is the v1.406 fallback path.");
  say("  stalling the main thread for 200 ms out of every 400, for "+seconds+" s ...");
  const stalls=[];
  const iv=setInterval(()=>{ const s=performance.now(); while(performance.now()-s<200){} stalls.push(200); },400);
  await new Promise(r=>setTimeout(r,seconds*1000));
  clearInterval(iv);
  const elapsed=AC.currentTime-t0;
  const frames=rec?rec.frames:0, blocks=tap?tap.blocks:0, lost=tap?tap.lostFrames:0;
  const expected=Math.round(elapsed*AC.sampleRate);
  row("main-thread stalls injected", stalls.length+" x 200 ms");
  row("audio elapsed", elapsed.toFixed(2)+" s");
  row("frames captured", frames+"   ("+(frames/AC.sampleRate).toFixed(2)+" s)");
  row("blocks delivered", blocks);
  row("frames the tap says it lost", lost);
  const shortfall=expected-frames;
  row("shortfall vs the audio clock", shortfall+" frame(s)   ("+(shortfall/AC.sampleRate*1000).toFixed(0)+" ms)");
  say("");
  say(Math.abs(shortfall)<=AC.sampleRate*0.05&&lost===0
    ? "  PASS: nothing was lost while the main thread was stalled for half the time."
    : "  LOOK AT THIS: the capture is short. On the worklet path it should not be.");
  say("");
  say("  stopping -- a WAV will download; check it plays and is about "+seconds+" s long.");
  try{ await toggleRec(document.getElementById("recBtn")||btn); }catch(e){ say("  stop failed: "+e.message); }
  return dump();
};

window.esRenderDiff=function(){
  say("=== esRenderDiff -- the section-0 experiment ===");
  const code=(typeof decks!=="undefined"&&decks[0]&&decks[0].track)?trackCode(decks[0].track):null;
  if(!code){ say("  no record on deck A to take a code from"); return dump(); }
  say("  Render the SAME record twice, in two fresh tabs, and keep both WAVs:");
  say("");
  say("    "+location.origin+location.pathname+"?edit="+encodeURIComponent(code));
  say("");
  say("  Then send me both files' names, or run this in a third tab to compare them");
  say("  after you have loaded them back in -- easier: just tell me the two file sizes");
  say("  and I will tell you what to do next.");
  say("");
  say("  (A seeded render that is not bit-identical twice is the blocker: until it is,");
  say("   no null test can validate anything in the mastering chain.)");
  return dump();
};

console.log("%cEndless Set browser check loaded.","font-weight:bold");
console.log("Commands: esCheck()  esRun()  esRecTest()  esRenderDiff()");
})();
