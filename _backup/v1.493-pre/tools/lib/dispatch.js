/* THE BROWSER'S GLOBAL FUNCTIONS, IN NODE (v1.464).
   In the page the app's script is a classic script, so its top-level function declarations are properties of
   `window`, and musicInstallDispatch() wraps every voice in MUSIC_VOICES by replacing window[name]: from then on every
   call the scheduler makes -- playChord(...), playBass(...) -- goes through the music layer's final dispatch
   (musicalAllow: the motif's withholds, the incomplete statements, the expose; musicTouch: the keyboard and string
   touch that voices a chord note by note, the producer's percussion timing).
   The harness and the render tools evaluate the script inside a function instead, where those declarations are local:
   window.playChord is undefined, the install loop found nothing to wrap, and every suite and every sound-tier render
   measured a performance the browser never plays (found by the v1.463 scan: event counts differed on 45 of 104
   records).
   withBrowserDispatch(js) gives the evaluated script the page's semantics at the one place they matter: just before
   the script installs the dispatch it publishes each voice on globalThis (as the page's global object has it), and
   just after, it rebinds the local names to whatever the install put there -- so a bare call reaches the wrapper,
   exactly as in the browser. The install call is matched exactly; if it is not found once, this throws rather than
   quietly testing the undispatched engine again. */
const CALL='musicInstallAudio();musicInstall();';
const PRE='for(const __n of Object.keys(MUSIC_VOICES)){ try{ const __f=eval(__n); if(typeof __f==="function") globalThis[__n]=__f; }catch(__e){ hush("dispatch: a voice the page publishes"); } }\n';
const POST='\nfor(const __n of Object.keys(MUSIC_VOICES)){ try{ if(typeof globalThis[__n]==="function"&&globalThis[__n]!==eval(__n)) eval(__n+"=globalThis[__n]"); }catch(__e){ hush("dispatch: rebinding a voice"); } }\n';
function withBrowserDispatch(js){
  const i=js.indexOf(CALL);
  if(i<0||js.indexOf(CALL,i+1)>=0) throw new Error('tools/lib/dispatch.js: the dispatch install ('+CALL+') was not found exactly once in the script');
  return js.slice(0,i)+PRE+CALL+POST+js.slice(i+CALL.length);
}
module.exports={withBrowserDispatch};
