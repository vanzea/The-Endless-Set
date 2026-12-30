require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.480 -- THE PAD THAT MOVES. From a listening report on seed 296443335 (deep minimal, 124 BPM): "what is the synth
   sound in the intro", then "darker, more minimal", "let the intro evolve", and "I'm missing a filter movement in the
   segment motion on the pad, that should make this song much more interesting". The intro's synth was the string
   machine on the pad lane -- three saws, a section vibrato, its ensemble, 3.4 kHz -- given to every rhodes record whose
   producer derives its sound family; it held still for the 16 bars of the intro (a frame moves nothing); and every
   filter move the planner drew for it opened the lane's lowpass above the voice's own, or landed in a peak, where the
   pad does not play. This suite checks:
     1  deep minimal's pad is the warm voice, darker -- the style's pad facet, in the registry;
     2  the pad's filter move reaches the voice, gliding across each chord;
     3  the reported record through the real scheduler: the voice follows the move, the pad plays where the planner
        thinks it does;
     4  the intro reveals the record (a style's declared intro move), and nothing else moves in a frame;
     5  the pad's moves are drawn only where the pad plays;
     6  the chords' meter no longer reads the pad. */
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};   // every automation call is kept, in order, on the param (ev)
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); if(o.ev.length<600) o.ev.push([m].concat(a)); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  let fails=0; const must=(l,ok,d)=>{ console.log((ok?"  ok   ":"  FAIL ")+l+(d!=null?"   ("+d+")":"")); if(!ok) fails++; };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const REC=JSON.parse(Buffer.from("eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoyOTY0NDMzMzUsInN0eWxlIjoiZGVlcCBtaW5pbWFsIiwiYnBtIjoxMjQsImNhbWVsb3QiOjgsImVuZXJneSI6NCwicHJvZHVjZXJJZHgiOjAsInBlcnNvbmFJZHgiOjAsInNwZWVjaEJvb3N0Ijp0cnVlfSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7ImJyZWFrIjpudWxsLCJraXQiOnsibmFtZSI6IkFuYWxvZyBQZXJjdXNzaW9uIiwicGlja3MiOnsiY2xhcCI6IkFuYWxvZyBQZXJjdXNzaW9uL0NsYXBfQW5hbG9nX1RDXzQud2F2IiwiaGF0IjoiQW5hbG9nIFBlcmN1c3Npb24vSGlIYXRfQW5hbG9nX1JXXzUud2F2Iiwia2ljayI6IkFuYWxvZyBQZXJjdXNzaW9uL0tpY2tfU3ViX1JXXzIud2F2IiwicGVyYyI6IkFuYWxvZyBQZXJjdXNzaW9uL05vaXNlX0FuYWxvZ19SV18zLndhdiIsInNuYXJlIjoiQW5hbG9nIFBlcmN1c3Npb24vU25hcmVfQW5hbG9nX1JXXzUud2F2In19LCJzcGVlY2giOm51bGwsInZveCI6eyJuYW1lIjoiQU5fMTI1YnBtX1Nwb2tlbiB3b3JkIDEwIC0gRW0ud2F2Iiwia2luZCI6InNwb2tlbiIsInJhdGUiOjEsIm1hdGNoZWQiOnRydWV9LCJhbWJpZW5jZSI6IjExIENsb3NlIHRvIE5hdHVyZSBNdXNpYyBFbnNlbWJsZSwgUHJvIFNvdW5kIEVmZmVjdHMgTGlicmFyeSAtIExpdHRsZSBJbmhhYml0YW50cyBvZiBGb3Jlc3QgV2V0bGFuZHMud2F2In0sImNvcnB1cyI6Ijc4anMifQ","base64").toString());
  const KN=()=>MUSIC_KNOWLEDGE.styles["deep minimal"].profile;
  /* the rule the scheduler played by until v1.480, for a build that does not have padPlaysAt (so this suite reports on one) */
  const plays=(typeof padPlaysAt==="function")?padPlaysAt:((n,s,t)=>/^(intro|breakdown|outro|prelude|interlude|re-entry|groove|verse|build|jam|chorus)$/.test(n)||(n!=="jam"&&isBreakdown(s,t)));
  const ST=Object.keys(STYLES);
  const spec=(i,st)=>({seed:(i*2654435761+4242)>>>0,style:st,bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),camelot:1+(i%12),energy:1+(i%9),producerIdx:i%5,personaIdx:i%3});

  console.log("1  deep minimal's pad: the warm voice, darker");
  const F=KN().pad||null;
  must("the style declares its pad", !!F&&Array.isArray(F.engine)&&F.engine.length===1&&F.engine[0]==="warm"&&F.lp===.8, F?JSON.stringify(F):"no pad facet");
  const LOFI=["ensemble","warm","strings","air","warm","dusty"], ORG=["ensemble","warm","strings","air","warm"];
  const wing=(names,pool)=>names.every(n=>{ const p=MUSIC_KNOWLEDGE.styles[n].profile.pad; return p&&JSON.stringify(p.engine)===JSON.stringify(pool); });
  must("the lo-fi and organic wings keep their pools, in the registry", wing(["lo-fi house","soul house","chillwave","hypnagogic techno"],LOFI)&&wing(["organic beats","jazz electronic","amapiano","afro house"],ORG),
    "two regular expressions on the style's name until v1.480");
  let pads=0, warm=0, fromRhodes=0, rhodesWarm=0; const eng={};
  for(let i=0;i<150;i++){ const t=composeTrack(spec(i,"deep minimal")); if(!t.pad) continue; pads++; eng[t.pad.engine]=(eng[t.pad.engine]||0)+1; if(t.pad.engine==="warm") warm++;
    if(t.music&&t.music.derived&&t.music.derived.active&&t.voice.chd.engine==="rhodes"){ fromRhodes++; if(t.pad.engine==="warm") rhodesWarm++; } }
  must("every deep minimal pad is the warm voice", pads>40&&warm===pads, warm+" of "+pads+" -- "+JSON.stringify(eng));
  must("the ones whose sound family comes from a rhodes too", fromRhodes>=10&&rhodesWarm===fromRhodes, rhodesWarm+" of "+fromRhodes+" (v1.479: the string machine, every one)");
  /* the style has the last word on the filter: the same commission with the facet at 1 */
  let ratio=NaN, base=null, alt=null;
  for(let i=0;i<40&&!base;i++){ const s=spec(i,"deep minimal"); const t=composeTrack(s); if(t.pad){ base=t; const keep=F&&F.lp; if(F) F.lp=1; const u=composeTrack(s); if(F) F.lp=keep; ratio=t.pad.lp/u.pad.lp; } }
  must("its filter is the style's, last: x0.8 on what the producer and the family left", Math.abs(ratio-.8)<1e-9, "x"+(+ratio).toFixed(4));
  if(base){ const pin=sketchPalette(base); alt=composeTrack(Object.assign({},spec(7,"deep minimal"),{seed:(base.seed^0x5A5A)>>>0,pin})); }
  must("a palette copied from a developed record keeps its pad's filter (the factor once)", !!alt&&!!alt.pad&&Math.abs(alt.pad.lp-base.pad.lp)<1e-9, alt&&alt.pad?Math.round(base.pad.lp)+" Hz -> "+Math.round(alt.pad.lp)+" Hz":"no pad");
  let otherDerived=0, sib=0;
  const SIB={dubstab:'ensemble',organ:'strings',piano:'ensemble',pluckstr:'ensemble',hoover:'air',ensemble:'warm',strings:'air',rhodes:'strings',felt:'ensemble',dusty:'strings'};
  for(let i=0;i<200;i++){ const st=ST[i%ST.length]; if(MUSIC_KNOWLEDGE.styles[st].profile.pad) continue; const t=composeTrack(spec(i,st));
    if(t.pad&&t.music&&t.music.derived&&t.music.derived.active){ otherDerived++; if(t.pad.engine===SIB[t.voice.chd.engine]||t.padChordSeparation&&t.padChordSeparation.padFamily!==t.padChordSeparation.chordFamily) sib++; } }
  must("a style with no pad facet still takes the sibling", otherDerived>10&&sib===otherDerived, sib+" of "+otherDerived);

  console.log("2  the pad's filter move reaches the voice");
  const d=decks[0], P0={engine:"warm",type:"sawtooth",det:12,cut:.9,bars:2,oct:-12,lvl:.3,width:.85,depth:.8,air:.2,attack:.4,triad:true,ninth:false,lp:1800,drift:.02};
  const trS={pad:P0,music:{motion:{sections:[]}},sections:[{n:"intro",b:16}],totalBars:16};
  const filters=fn=>{ const made=[]; const cb=AC.createBiquadFilter.bind(AC); AC.createBiquadFilter=function(){ const f=cb(); made.push(f); return f; }; try{ fn(); } finally{ AC.createBiquadFilter=cb; } return made; };
  const mmv=musicMotionValue; let MV=b=>1; musicMotionValue=function(t,b,k){ return (t===trS&&k==="padFilter")?MV(b):mmv.apply(this,arguments); };
  transport.bpm=124; const barS=240/124, dur=barS*2*1.15;
  const strike=(engine,mv)=>{ MV=mv; trS.pad=Object.assign({},P0,{engine}); return filters(()=>playPadChord(d,10,[45,48,52],dur,trS,null,false,8)); };
  const warmTop=fs9=>{ const f=fs9.find(f=>f.type==="lowpass"&&Math.abs(f.Q.value-.55)<1e-9); if(!f) return null; const e=f.frequency.ev; return {top:e[1][1],end:e[2][1]}; };
  const w1=warmTop(strike("warm",b=>1)), w2=warmTop(strike("warm",b=>2));
  must("the warm voice opens with the move", !!w1&&!!w2&&Math.abs(w2.top/w1.top-2)<1e-6, w1&&w2?Math.round(w1.top)+" -> "+Math.round(w2.top)+" Hz at x2 (v1.479: the lane's lowpass alone, above it)":"no warm filter");
  const wg=warmTop(strike("warm",b=>b<=8?1:Math.pow(1.5,(b-8)/2.3)));
  must("and glides across the chord to where the move will be", !!wg&&Math.abs(wg.end/(w1.end)-1.5)<.02, wg?"its settle "+Math.round(w1.end)+" -> "+Math.round(wg.end)+" Hz, the move x1.50 by the chord's end":"no warm filter");
  const sTop=fs9=>{ const f=fs9.find(f=>f.type==="lowpass"&&Math.abs(f.Q.value-.7)<1e-9); return f?f.frequency.ev[1][1]:null; };
  const s1=sTop(strike("strings",b=>1)), s2=sTop(strike("strings",b=>2));
  must("the string machine reads it as tone", s1&&s2&&Math.abs(s2/s1-2)<1e-6, s1&&s2?Math.round(s1)+" -> "+Math.round(s2)+" Hz at x2":"no bow filter");
  const eTop=fs9=>{ const f=fs9.find(f=>f.type==="lowpass"&&f.frequency.ev.length>=3&&f.frequency.ev[1][0]==="linearRampToValueAtTime"); return f?f.frequency.ev[1][1]:null; };
  const e1=eTop(strike("ensemble",b=>1)), e2=eTop(strike("ensemble",b=>2));
  must("the saw ensemble's own filters open with it", e1&&e2&&Math.abs(e2/e1-2)<1e-6, e1&&e2?Math.round(e1)+" -> "+Math.round(e2)+" Hz at x2":"no ensemble filter");
  musicMotionValue=mmv;

  console.log("3  the reported record, through the real scheduler");
  const tr=composeTrack({musicRecipe:REC});
  must("its pad is the warm voice, darker", tr.pad&&tr.pad.engine==="warm"&&tr.pad.lp<2700, tr.pad?tr.pad.engine+" at "+Math.round(tr.pad.lp)+" Hz (v1.479: the string machine at 3.4 kHz, its filter 3.2 kHz)":"no pad");
  loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; const stepDur=60/tr.bpm/4;
  const hits=[]; const ppc=playPadChord, pc=playChord; let curBar=null;
  playPadChord=function(d9,t,n,du,t9,h,ns,bar){ curBar=bar; return ppc.apply(this,arguments); };
  playChord=function(o,t,n,du,v,c,vc,ds,rs,ch){ if(ch==="pad"&&curBar!=null) hits.push({bar:curBar,cut:c,tone:vc.toneMul||1,to:vc.toneTo||1}); return pc.apply(this,arguments); };
  for(let i=0;i<tr.totalBars*16;i++){ try{ scheduleDeckStep(decks[0],AC.currentTime+i*stepDur,stepDur); }catch(e){ decks[0].step++; } }
  playPadChord=ppc; playChord=pc;
  const secAt=b=>{ let a=0; for(const s of tr.sections){ if(b<a+s.b) return s; a+=s.b; } return null; };
  const struck=new Set(hits.map(h=>secAt(h.bar))), planned=new Set(tr.sections.filter(s=>plays(s.n,s,tr)));
  must("the pad plays where the planner thinks it does", hits.length>20&&[...struck].every(s=>planned.has(s))&&[...planned].every(s=>struck.has(s)),
    "struck in "+[...struck].map(s=>s.n).join(", ")+"; not in "+tr.sections.filter(s=>!struck.has(s)).map(s=>s.n).join(", "));
  const off=hits.filter(h=>Math.abs(h.cut/(tr.pad.lp*musicMotionValue(tr,h.bar,"padFilter"))-1)>1e-9);
  must("at every chord the voice plays the move's value", hits.length>0&&off.length===0, off.length+" of "+hits.length+" off");
  const intro=hits.filter(h=>h.bar<16).map(h=>h.cut/tr.pad.lp);
  must("and in the intro it opens, chord by chord", intro.length>=7&&intro.every((v,i)=>i===0||v>=intro[i-1]-1e-9)&&intro[0]<.4&&intro[intro.length-1]>.9,
    intro.map(v=>"x"+v.toFixed(2)).join(" "));

  console.log("4  the intro reveals the record");
  const M=musicMotionPlan(tr), I=M&&M[0];
  const rv=I&&I.motions.length===1?I.motions[0]:null;
  must("the reported intro opens the pad's filter, over its 16 bars", !!rv&&rv.kind==="padFilter"&&rv.from===.45&&rv.to===1&&rv.start===0&&rv.end===1&&rv.rank===0&&I.budget===1,
    rv?rv.kind+" x"+rv.from+" -> x"+rv.to+", bars "+(I.start+rv.start*I.bars)+"-"+(I.start+rv.end*I.bars):"the intro moves "+(I?I.motions.length:0)+" things (v1.479: nothing)");
  const v0=musicMotionValue(tr,0,"padFilter"), v16=musicMotionValue(tr,16,"padFilter");
  /* v1.487: the knob's depth law (motionDepthExp) -- at its default 200% a move goes 2.25 times its planned distance, so
     the reveal starts at about a sixth of the record's filter (a third at v1.480-v1.486's 150%) */
  const ex=(typeof motionDepthExp==="function")?motionDepthExp(MOTION_AMT_DEFAULT):MOTION_AMT_DEFAULT;
  must("from about a sixth of the record's filter, home as the groove arrives", Math.abs(v0-Math.pow(.45,ex))<1e-9&&Math.abs(v16-1)<1e-9, "x"+v0.toFixed(2)+" at bar 0, x"+v16.toFixed(2)+" at bar 16, at the MOTION default");
  const amt=state.motionAmt; state.motionAmt=0; let still=true; for(let b=0;b<=16;b++) if(musicMotionValue(tr,b,"padFilter")!==1) still=false; state.motionAmt=amt;
  must("with MOTION at 0 it holds still", still);
  const say=I&&rv?motionMoveText(tr,0,rv):"";
  must("the view says what it does", /the pad opens/.test(say)&&/as the record arrives/.test(say)&&!/back to where/.test(say), say);
  let dm=0, onPad=0, onChd=0, none=0, wrong=0, other=0, otherMoves=0;
  for(let i=0;i<150;i++){ const st=i%3?"deep minimal":ST[i%ST.length]; const t=composeTrack(spec(i,st)); const P=musicMotionPlan(t); if(!P) continue;
    const s0=t.sections[0], m0=P[0].motions;
    if(st==="deep minimal"){ if(!(s0.purpose==="frame"&&s0.b>=8)) continue; dm++;
      const L9=s0.b>=16?16:8, ok=m0.length===1&&m0[0].reveal&&m0[0].end===1&&Math.abs((1-m0[0].start)*s0.b-L9)<1e-9;
      if(t.pad){ if(ok&&m0[0].kind==="padFilter") onPad++; else wrong++; }
      else if(t.chords.length&&s0.m.ch){ if(ok&&m0[0].kind==="chordFilter") onChd++; else wrong++; }
      else { if(m0.length===0) none++; else wrong++; } }
    else { P.forEach((sc,j)=>{ if(sc.purpose==="frame"){ other++; otherMoves+=sc.motions.filter(m=>!m.home&&!(j===0&&m.reveal)).length; } }); } }   /* since v1.491 every style's intro reveals (tests/em-intro-reveals.js): the reveal aside */
  must("every deep minimal intro does, on the pad or else the chords", dm>50&&wrong===0, onPad+" on the pad, "+onChd+" on the chords, "+none+" with neither, "+wrong+" otherwise, of "+dm);
  must("and in every other style\u2019s frames nothing moves but the intro\u2019s reveal", other>20&&otherMoves===0, otherMoves+" moves in "+other+" frames");

  console.log("5  the pad's moves where the pad plays");
  /* a homecoming is not a move drawn: it brings a parameter home over 8 bars against a return, and where the pad rests
     there it comes home unheard, so the pad re-enters at its own setting -- which is what a homecoming is for */
  let padMoves=0, silent=0, homes=0; const where={};
  for(let i=0;i<300;i++){ const st=ST[i%ST.length]; const t=composeTrack(spec(i,st)); const P=musicMotionPlan(t); if(!P||!t.pad) continue;
    P.forEach(sc=>{ const sec=t.sections[sc.index]; sc.motions.forEach(m=>{ if(!MOTION_KINDS[m.kind]||MOTION_KINDS[m.kind].lane!=="pad") return;
      if(m.home){ if(!plays(sec.n,sec,t)) homes++; return; } padMoves++; if(!plays(sec.n,sec,t)){ silent++; where[sec.n]=(where[sec.n]||0)+1; } }); }); }
  must("no pad move drawn in a section the pad does not play", padMoves>100&&silent===0, silent+" of "+padMoves+(silent?" -- "+JSON.stringify(where):"")+"; "+homes+" homecomings while it rests");

  console.log("6  the chords' meter is the chords'");
  const chdAn=METER.chd.an.__id;
  const into=fn=>{ const i0=id; fn(); return edges.filter(e=>e[0]>i0&&e[1]===chdAn).length; };
  trS.pad=Object.assign({},P0); MV=b=>1;
  const padTaps=into(()=>playPadChord(d,20,[45,48,52],dur,trS,null,false,8));
  const chdTaps=into(()=>playChord(d.audio.cBus,20,[57,60,64],.4,.7,2400,{engine:"rhodes",type:"sine",det:4,cut:1,mode:"stab"},null,null));
  must("a pad chord does not reach the chord lane's meter", padTaps===0, padTaps+" taps (v1.479: its voice and its sub-octave)");
  must("(control) a chord does", chdTaps>0, chdTaps+" taps");

  console.log(fails?fails+" failed":"every check passed");
  process.exit(fails?1:0);
})();`);
