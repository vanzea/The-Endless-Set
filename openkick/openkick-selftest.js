// OpenKick engine self-test. Run: node openkick-selftest.js
// Or in a browser console after loading openkick-engine.js: paste this file.
(function(){
  var OK = (typeof module === "object" && module.exports !== undefined && typeof require === "function")
    ? require("./openkick-engine.js") : self.OpenKick;
  // Reference values from the groove page renderer, velocity 1, 48 kHz.
  var REF = {
    "Default":              {samples:134400, peak:0.995685, rms:0.123961, ws:12045.0371},
    "Deep 909-ish":         {samples:184320, peak:1.042901, rms:0.157821, ws:43971.5125},
    "Tech house thump":     {samples:107520, peak:0.797833, rms:0.201185, ws:-39140.8719},
    "Distorted hardgroove": {samples:192000, peak:0.55,     rms:0.240333, ws:-10423.8691},
    "Knock and shell":      {samples:134400, peak:0.919052, rms:0.092607, ws:15867.2389},
    "Long sub drop":        {samples:192000, peak:0.832664, rms:0.227652, ws:-5320.7495},
    "Minimal click":        {samples:69120,  peak:1.530113, rms:0.062587, ws:19447.0885}
  };
  var fails = 0;
  Object.keys(REF).forEach(function(name){
    var t0 = Date.now(), d = OK.render(OK.patch(name), {velocity:1, sampleRate:48000}).data, ms = Date.now()-t0;
    var pk = 0, ss = 0, ws = 0, i;
    for (i=0;i<d.length;i++){ var a = Math.abs(d[i]); if (a > pk) pk = a; ss += d[i]*d[i]; }
    for (i=0;i<1024;i++) ws += d[i]*(i+1);
    var r = REF[name], rms = Math.sqrt(ss/d.length);
    var ok = d.length === r.samples && Math.abs(pk-r.peak) < 1e-5 && Math.abs(rms-r.rms) < 1e-5 && Math.abs(ws-r.ws) < 1e-2;
    if (!ok) fails++;
    console.log((ok ? "PASS " : "FAIL ") + name + "  (" + ms + " ms)" + (ok ? "" : "  got " + JSON.stringify({samples:d.length, peak:pk, rms:rms, ws:ws})));
  });
  console.log(fails ? fails + " preset(s) differ" : "All presets match the reference renderer.");
  if (fails && typeof process !== "undefined") process.exitCode = 1;
})();
