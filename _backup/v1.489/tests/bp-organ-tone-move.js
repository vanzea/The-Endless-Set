require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

/* v1.454 -- A TONE MOVE PULLS THE ORGAN'S DRAWBARS. Measured while chasing the rhodes bark (v1.453): the organ's
   tube drive followed a tone move (its curve 1.3 -> 2.1 at x2), and on a chord that took the drive's products from
   20 dB under the organ to 14 -- grit, not brightness. The drive now stays where the organ sits, and the move pulls
   the upper drawbars out (the 4' and 2' first, then the 2 2/3', then the 1' and the mixtures), or pushes them in for
   a closing move. Measured with tools/chord-lab.js on a 888000000 organ with percussion: at x2 the drive's products
   18 dB under it (14 before), and the chord's centroid 855 Hz against 674 at rest (792 before). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  let fails=0; const must=(l,ok,d)=>{ console.log((ok?"  ok   ":"  FAIL ")+l+(d!=null?"   ("+d+")":"")); if(!ok) fails++; };
  initAudio();
  const SH=[], PW=[]; const cw=AC.createWaveShaper.bind(AC);
  AC.createWaveShaper=function(){ const n=cw(); SH.push(n); return n; };
  AC.createPeriodicWave=function(re,im){ PW.push(Array.from(im)); return {}; };
  function organ(tone,draw){ SH.length=0; PW.length=0; ORGAN_WAVES.delete(AC); const out=AC.createGain();
    playChord(out,10,[57,60,64,67],.45,.7,2400,{engine:"organ",mode:"stab",draw:draw||[8,8,8,0,0,0,0,0,0],perc:3,leslie:"slow",toneMul:tone},null,null,"chd");
    return {curve:SH.length?SH[0].curve:null, im:PW[0]||null}; }
  const UP=[4,6,8,10,12,16], up=r=>r?UP.reduce((a,h)=>a+r[h]*r[h],0):0, db=x=>(10*Math.log10(x)).toFixed(1);
  const rest=organ(1), bright=organ(2.03), dark=organ(.5,[8,8,8,8,8,8,0,0,0]), dark0=organ(1,[8,8,8,8,8,8,0,0,0]);
  must("the organ keeps one drive whatever the tone move", rest.curve&&rest.curve===bright.curve&&rest.curve===dark.curve&&rest.curve===makeSatCurveHR(1.3), "curve 1.3 at x0.5, x1 and x2.03 (v1.453: 1.3 -> 2.13)");
  must("a registration without upper drawbars has none at rest", rest.im&&up(rest.im)===0);
  must("a brightening move pulls them out", up(bright.im)>0&&bright.im[4]>bright.im[16]&&bright.im[8]>=bright.im[6], "4' "+bright.im[4].toFixed(3)+", 2' "+bright.im[8].toFixed(3)+", 2 2/3' "+bright.im[6].toFixed(3)+", 1' "+bright.im[16].toFixed(3));
  must("four steps on the first of them at x2", Math.abs(bright.im[4]-organAmp(4))<1e-6, "4' at drawbar 4, "+(20*Math.log10(bright.im[4])).toFixed(0)+" dB");
  must("the fundamental and the sub are left where the record set them", [1,2,3].every(h=>Math.abs(bright.im[h]-rest.im[h])<1e-9));
  must("a closing move pushes the upper drawbars in", up(dark.im)<up(dark0.im)*.1, "upper energy "+db(up(dark0.im))+" -> "+db(up(dark.im))+" dB at x0.5");
  if(fails){ console.log(fails+" failed"); process.exit(1); }
  console.log("  every check passed"); process.exit(0);
})();`);
