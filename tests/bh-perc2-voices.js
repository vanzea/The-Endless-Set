require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

/* v1.443 -- "suggestions to improve the sound of perc 2 ... a very specific sound, but not in a good way".
   The three played voices (shaker, rim, metal: 92% of records) were one identical hit, the rim a sonar ping
   whose click bypassed the pan, the metal a buzz at an arbitrary pitch. This plays each voice into a probe
   graph and checks the rebuild: per-hit variation that is still reproducible, every node reaching the output
   through the panner, the rim's two resonances, the metal on the record's root or fifth, the shaker's band. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  let fails=0; const must=(l,ok,d)=>{ console.log((ok?"  ok   ":"  FAIL ")+l+(d!=null?"   ("+d+")":"")); if(!ok) fails++; };
  initAudio();
  const osc=[]; const mk=AC.createOscillator.bind(AC); AC.createOscillator=function(){ const o=mk(); osc.push(o); return o; };
  const flt=[]; const mf=AC.createBiquadFilter.bind(AC); AC.createBiquadFilter=function(){ const f=mf(); flt.push(f); return f; };
  function hit(mode,t,extra){ osc.length=0; flt.length=0; const out=AC.createGain(); const id0=id;
    playPerc2(out,t,.8,Object.assign({mode,f:1,dec:1,tone:1,q:1.8,ratio:1.48,pan:.3},extra||{}),null);
    const direct=edges.filter(e=>e[1]===out.__id&&names[e[0]]!=="pan").length;
    return {oscF:osc.map(o=>o.frequency.value), fltF:flt.map(f=>f.frequency.value), direct, made:id-id0}; }
  for(const m of ["shaker","rim","metal"]){
    const a=hit(m,10), b=hit(m,10.12), a2=hit(m,10);
    must(m+": two hits differ", JSON.stringify(a.oscF.concat(a.fltF))!==JSON.stringify(b.oscF.concat(b.fltF)));
    must(m+": the same hit replays identically", JSON.stringify(a.oscF.concat(a.fltF))===JSON.stringify(a2.oscF.concat(a2.fltF)));
    must(m+": everything reaches the output through the panner", a.direct===0, a.direct+" direct edge(s)");
  }
  const r=hit("rim",5);
  must("rim: a body and a crack", r.oscF.length===2&&r.oscF[0]>420&&r.oscF[0]<520&&r.oscF[1]>1550&&r.oscF[1]<1800, r.oscF.map(x=>x.toFixed(0)).join(", ")+" Hz");
  let sh=[]; for(let i=0;i<40;i++) sh.push(hit("shaker",i*.11,{f:.85+(i%5)*.12,tone:.78+(i%4)*.18}).fltF[0]);
  must("shaker: its band lives in 5-8 kHz (+/-10%)", Math.min(...sh)>=4500&&Math.max(...sh)<=8800, Math.min(...sh).toFixed(0)+"-"+Math.max(...sh).toFixed(0)+" Hz");
  let off=0; for(let i=0;i<40;i++){ const root=24+(i%12); const f0=hit("metal",i*.13,{root,f:.85+(i%6)*.1}).oscF[0];
    const m9=12*Math.log2(f0/440)+69, pc=((Math.round(m9)-root)%12+12)%12, cents=Math.abs(m9-Math.round(m9))*100;
    if(!(pc===0||pc===7)||cents>12) off++; }
  must("metal: tuned to the record's root or fifth", off===0, off+" of 40 off-key");
  const t=composeTrack({seed:4242,style:"tech house",bpm:124,camelot:3,energy:5});
  must("the record's perc 2 voice knows its key", Number.isFinite(t.voice.prc2.root)&&((t.voice.prc2.root-t.rootMidi)%12===0), t.voice.prc2.root+" vs root "+t.rootMidi);
  /* asked of the scheduler (v1.455): perc 2 on the beats where a clap or snare lands, against perc 2 on the beats
     where none does */
  { /* the manners, isolated (v1.455): the same records played twice, the second time with the clap and snare lanes
       taken out of the plan, and perc 2 compared hit for hit. Compared across bars instead, the louder sections that
       carry the clap stood in for the manners -- and once the suites composed the styles they name, that read x0.85. */
    if(!decks[0]){ initAudio(); initMeters(); decks[0]=mkDeck(0); }
    const pd0=PLAN.drums, p2=playPerc2; let strip=false, cur=null, pend=[];
    PLAN.drums=function(){ const D=pd0.apply(this,arguments); cur=D; if(strip&&D){ const D2=Object.assign({},D); D2.clap=false; D2.snare=false; return D2; } return D; };
    playPerc2=function(o,tt,v){ pend.push(v); return p2.apply(this,arguments); };
    const run=(t9,strip9)=>{ strip=strip9; const out=[]; const d9=decks[0]; loadDeck(0,t9); transport.running=true; const sd=60/124/4;
      for(let k=0;k<48*16;k++){ pend=[]; cur=null; try{ scheduleDeckStep(d9,AC.currentTime+k*sd,sd); }catch(e){ d9.step++; }
        out.push({v:pend.length===1?pend[0]:null, busy:!!(cur&&(cur.clap||cur.snare)), hat:!!(cur&&cur.hat)}); }
      edges.length=0; OUT.clear(); for(const k9 in names) delete names[k9]; if(d9._resources) d9._resources.sources.clear();   // the mock never ends a source, so nothing would let go of eighty plays of 48 bars
      return out; };
    const rs=[];
    for(let r9=0;r9<40;r9++){ const spec={seed:(r9*2654435761+3)>>>0,style:['tech house','soul house','deep minimal','filter house'][r9%4],camelot:1+(r9%12),bpm:124,energy:5};
      const A9=run(composeTrack(spec),false), B9=run(composeTrack(spec),true);
      A9.forEach((h,k)=>{ if(h.busy&&h.v!=null&&B9[k].v!=null) rs.push(h.v/B9[k].v*(B9[k].hat?.9:1)); }); }   // with the clap gone a hat step still steps back a little (x0.9): that part is not the clap's
    PLAN.drums=pd0; playPerc2=p2; strip=false;
    rs.sort((x,y)=>x-y); const r=rs.length?rs[rs.length>>1]:0;
    must("the main lane steps back under the clap and snare", rs.length>30&&Math.abs(r-.72)<.06, 'x'+r.toFixed(2)+' of what the same hit plays with the clap and snare taken out, beside the hats (median of '+rs.length+' hits; the voice asks for x0.72)'); }
  if(fails){ console.log(fails+" failed"); process.exit(1); }
  console.log("  every check passed"); process.exit(0);
})();`);
