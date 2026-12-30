require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.445 -- two requests and a fix found while making the first.
   "lower the default volume for chords by 25%": MIX.chd .5 -> .375, in the literal and the markup (the fader now
   steps by half a percent so 37.5 is a value it can hold). The resampled chord performance is baked at the default
   and was multiplied by the live fader again -- level squared -- so it now applies the fader relative to the bake.
   "sort the tonight combo-box contents alphabetically": the theme options are built sorted, "anything goes" first.
   ASKED OF THE RUNNING PAGE SINCE v1.455: the fader-once fix and the sort were checked by finding their lines in the
   source. A resampled stretch is now played at two fader positions and its level read back, and the theme menu is
   built into a select that keeps what it is given. The fader's own markup is still read from the page. */
const SEL={id:'themeSel',children:[],options:[],style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false;}},
  appendChild(o){ this.children.push(o); this.options.push(o); return o; },addEventListener(){},setAttribute(){},getAttribute(){return null;},value:''};
__EL['#themeSel']=SEL;
const ce0=document.createElement; document.createElement=t=>t==='option'?{tagName:'OPTION',value:'',textContent:''}:ce0(t);
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; console.log("  "+(c?"ok   ":"FAIL ")+l+(v!=null?"   ("+v+")":"")); };
  const mk=HTML.match(/data-ch="chd"[^>]*step="([\\d.]+)"[^>]*value="([\\d.]+)"/);
  must("the chords default is 25% under the old .5", Math.abs(MIX.chd-.375)<1e-9&&Math.abs(MIX0.chd-.375)<1e-9, 'MIX '+MIX.chd+', MIX0 '+MIX0.chd);
  must("the fader agrees, and can hold 37.5", mk&&parseFloat(mk[2])===37.5&&parseFloat(mk[1])<=.5, mk&&("step "+mk[1]+", value "+mk[2]));
  /* a resampled stretch, played at the default fader and at twice it: its peak level must double, not quadruple */
  const peakAt=fader=>{ const R=[]; const cg=AC.createGain; AC.createGain=function(){ const n=cg.call(AC); const g=n.gain, lr=g.linearRampToValueAtTime;
      g.linearRampToValueAtTime=function(v){ R.push(v); return lr.apply(this,arguments); }; return n; };
    const m0=MIX.chd; MIX.chd=fader; try{ playResampled(AC.createGain(),1,mkBuf(2,44100,44100),0,.5,1,2400,{},null,null); }finally{ MIX.chd=m0; AC.createGain=cg; }
    return Math.max(0,...R); };
  const p1=peakAt(MIX0.chd), p2=peakAt(MIX0.chd*2);
  must("a resampled performance takes the fader once", p1>0&&Math.abs(p2/p1-2)<1e-6&&Math.abs(p1-.9*RS_CAL)<1e-6, 'at the default it plays at '+p1.toFixed(3)+' of what was baked (.9 x the level plan RS_CAL '+RS_CAL+', v1.461); at twice the fader x'+(p1?(p2/p1).toFixed(2):'?'));
  const names=SEL.options.map(o=>o.value), sorted=names.slice().sort((a,b)=>a.localeCompare(b));
  must("the theme options are built in alphabetical order", names.length===Object.keys(THEMES).length&&JSON.stringify(names)===JSON.stringify(sorted), names.length+' options: '+names.slice(0,3).join(', ')+' ...');
  const opt=HTML.match(/<select id="themeSel"[^>]*>\\s*<option value="">([^<]*)<\\/option>/);
  must("and the off switch stays first", !!opt&&opt[1]==="anything goes", opt&&opt[1]);
  if(bad){ console.log(bad+" failed"); process.exit(1); }
  console.log("  every check passed"); process.exit(0);
})();`);
