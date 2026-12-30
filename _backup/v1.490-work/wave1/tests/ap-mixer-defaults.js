require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.404 -- THE MARKUP IS THE SINGLE SOURCE OF TRUTH, CHECKED.

   The comment above the MIX literal has said since v1.283 that the markup is
   the single source of truth and that the literal exists only so the object has
   its keys. Nothing checked it, and the two had drifted: the literal said the
   bass channel was .55, the markup shipped 60%. Live, that was invisible --
   syncMixFromFaders() overwrites the literal at boot, so .60 is what everyone
   has been hearing. It stopped being invisible at v1.401, when MIX0 was added
   as "the levels the engine was voiced at" and taken as a copy of the LITERAL:
   the offline chord resample then baked a level the engine is not voiced at,
   on every channel where the two disagreed.

   ASKED OF THE RUNNING MIXER SINCE v1.455. This was a text-level check (the mock page built no faders, so a DOM
   version would have passed on an empty query). The faders are now built from the page's own <input> tags -- the
   markup is the page, and reading it is what a browser does -- handed to the engine through the query it uses, and
   the engine is asked: what MIX holds before the faders are read, what syncMixFromFaders makes of a dragged fader,
   and what level the resampler bakes. */
const FADERS=[...HTML.matchAll(/<input[^>]*type="range"[^>]*>/g)].map(m=>{ const ch=m[0].match(/data-ch="(\w+)"/), val=m[0].match(/value="([\d.]+)"/);
  return ch&&val?{dataset:{ch:ch[1]},value:val[1],defaultValue:val[1]}:null; }).filter(Boolean);
global.FADERS=FADERS;
eval(js+`;(function(){
  AC=new Ctx(); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log("  "+String(l).padEnd(52)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?"ok  ":"FAIL  ")+(v===undefined?"":v)); };
  const lit=Object.assign({},MIX), mk={}; FADERS.forEach(f=>{ mk[f.dataset.ch]=parseFloat(f.defaultValue)/100; });
  const qsa=document.querySelectorAll; document.querySelectorAll=q=>(q==='input[type="range"][data-ch]'?FADERS:qsa(q));

  console.log("the literal and the markup name the same channels");
  P("channels in MIX as the script defines it", Object.keys(lit).length);
  P("data-ch faders in the markup", Object.keys(mk).length);
  const noFader=Object.keys(lit).filter(k=>!(k in mk)), noKey=Object.keys(mk).filter(k=>!(k in lit));
  must("every channel has a fader", noFader.length===0, noFader.join(" "));
  must("every fader has a channel", noKey.length===0, noKey.join(" ")+"   (a fader with no key is silently ignored by syncMixFromFaders)");

  console.log("");
  console.log("and they agree on every default");
  const diff=Object.keys(lit).filter(k=>k in mk&&Math.abs(lit[k]-mk[k])>1e-9);
  diff.forEach(k=>P("  "+k, "literal "+lit[k].toFixed(3)+"   markup "+mk[k].toFixed(3)));
  must("no channel disagrees", diff.length===0,
       diff.length?diff.length+" channel(s) -- the markup wins at boot, so the literal is the wrong one":
       Object.keys(lit).length+" channel(s) identical");

  console.log("");
  console.log("MIX0 means what it says");
  /* drag one fader away from its default, then read the faders as the engine does at boot */
  const f9=FADERS.find(f=>f.dataset.ch==='chd')||FADERS[0], ch9=f9.dataset.ch, def9=parseFloat(f9.defaultValue)/100;
  f9.value=String(Math.round(def9*100*2)); MIX0[ch9]=-1;
  syncMixFromFaders();
  must("the live level follows the dragged fader", Math.abs(MIX[ch9]-def9*2)<1e-9, ch9+': '+MIX[ch9].toFixed(3));
  must("MIX0 is filled from the markup default", Math.abs(MIX0[ch9]-def9)<1e-9, ch9+': '+MIX0[ch9].toFixed(3)+' -- defaultValue, not where the fader IS, so a dragged fader cannot poison it');
  const all0=Object.keys(mk).filter(k=>k in MIX0&&Math.abs(MIX0[k]-mk[k])>1e-9);
  must("on every channel", all0.length===0, all0.length?all0.join(' '):Object.keys(mk).length+' channels');
  /* the resampler bakes the default level: muted and dragged, the build still reads MIX0 */
  MUTES[ch9]=true; globalThis.__rsBuild=true; const baked=lvl(ch9); globalThis.__rsBuild=false; const live=lvl(ch9); delete MUTES[ch9];
  must("the resampler reads MIX0, past the fader and the mute", Math.abs(baked-def9)<1e-9&&live===0, 'baked at '+baked.toFixed(3)+', live (muted) '+live);
  f9.value=f9.defaultValue; syncMixFromFaders(); document.querySelectorAll=qsa;

  console.log("");
  console.log(bad?"  "+bad+" CHECK(S) FAILED":"  every check passed");
  process.exit(bad?1:0);
})();`);
