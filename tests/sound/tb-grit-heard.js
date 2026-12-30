const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
const {kWeight}=require('../../tools/lib/loudness.js');
/* v1.498 -- THE GRIT LANE, HEARD. Smelterij's voices run in the emulator from the page's own worklet (GRIT_PROCESSOR;
   tools/wa2.js runs a worklet with no input as a source since v1.498), on two records:
     1  A HARD TECHNO RECORD (seed 2655670328, bars 0-31: an intro with no grit, then a groove with a Plethora program
        and the walk): every voice its plan plays is built and runs, the render is clean (no error, nothing swallowed,
        nothing refused, every sample finite); with the GRIT fader down the record is the record without a grit lane,
        to the sample; and what the lane adds (the render less the one with it down) is silent in the intro and sits
        under the groove, 8-24 dB under the music.
     2  AN INTERLUDE (dub techno, seed 907, bars 0-43): the noisescaper scene sounds in both beatless sections, and is
        faded over the two bars before the re-entry (the bar before it at least 12 dB under the eight before the fade).
   tests/ev-grit-lane.js checks the plan and its playing without a browser. Fails on v1.497, which has no grit lane. */
const P=(l,v)=>console.log('  '+String(l).padEnd(72)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const f1=x=>(x>=0?'+':'')+x.toFixed(1);
const PLAN="globalThis.__DIAG={plan:JSON.parse(JSON.stringify(tr.grit||null)),built:[],n:0}; EMU.onWorklet=(w,n)=>{ if(/^endless-grit-/.test(n)){ globalThis.__DIAG.built.push(n.replace(/^endless-grit-|-1498$/g,'')); (globalThis.__G9=globalThis.__G9||[]).push(w); } }; Object.defineProperty(globalThis.__DIAG,'processed',{enumerable:true,get(){ return (globalThis.__G9||[]).reduce((a,w)=>a+w.nproc,0); }});";
/* the K-weighted loudness of a stretch of a render (bars counted from its start), and of the difference of two */
function lk(r,o,b0,b1,bpm){ const SR=44100, bar=240/bpm, s=Math.floor((.1+b0*bar)*SR), e=Math.min(r.left.length,Math.floor((.1+b1*bar)*SR));
  const L=new Float32Array(e-s), R=new Float32Array(e-s); for(let i=s;i<e;i++){ L[i-s]=r.left[i]-(o?o.left[i]:0); R[i-s]=r.right[i]-(o?o.right[i]:0); }
  const kL=kWeight(L,SR), kR=kWeight(R,SR); let ss=0; for(let i=0;i<kL.length;i++) ss+=kL[i]*kL[i]+kR[i]*kR[i]; return -0.691+10*Math.log10(ss/Math.max(1,kL.length)+1e-30); }
(async()=>{
  const HT={seed:2655670328,style:'hard techno',camelot:1,bpm:147,energy:4}, IL={seed:907,style:'dub techno',camelot:1,bpm:120,energy:3,interlude:true};
  /* one render at a time: the machine is shared */
  const on=await render({spec:HT,start:0,bars:32,prelude:PLAN}), down=await render({spec:HT,start:0,bars:32,muteLanes:['grit']}), off=await render({spec:HT,start:0,bars:32,setup:'GRIT.on=false'});
  console.log('1  hard techno 2655670328, bars 0-31');
  const G=on.diag&&on.diag.plan, want=G?G.src.filter(k=>k!=='walk').sort():[];
  must('1  every voice the plan plays is built and runs', !!G&&on.diag.built.slice().sort().join()===want.join()&&on.diag.processed>=1000*want.length, G?'plays '+G.src.join('+')+'; built '+on.diag.built.join(', ')+', '+on.diag.processed+' blocks run':'no plan');
  const sw=Object.keys((on.caught&&on.caught.swallowed)||{});
  must('1  clean: no error, nothing swallowed, nothing refused, every sample finite', on.errors.length===0&&sw.length===0&&!(on.refused&&on.refused.n)&&on.metrics.nonfinite===0, on.errors.length+' error(s), '+(sw.join('; ')||'nothing swallowed')+', '+((on.refused&&on.refused.n)||0)+' refused, '+on.metrics.nonfinite+' non-finite; peak '+on.metrics.peak.toFixed(3));
  let same=down.left.length===off.left.length; for(let i=0;same&&i<down.left.length;i++) if(down.left[i]!==off.left[i]||down.right[i]!==off.right[i]) same=false;
  must('1  the GRIT fader down: the record without a grit lane, to the sample', same, down.left.length+' samples');
  const intro=lk(on,down,0,8,147), mixI=lk(down,null,0,8,147), grv=lk(on,down,12,24,147), mixG=lk(down,null,12,24,147);
  must('1  what it adds: silent in the intro, which has none', intro-mixI<-60, f1(intro-mixI)+' dB against the intro');
  must('1  ...and under the groove, 8-24 dB under the music', grv-mixG<=-8&&grv-mixG>=-24, f1(grv-mixG)+' dB (the groove '+mixG.toFixed(1)+' LK, the lane '+grv.toFixed(1)+')');

  console.log('');
  console.log('2  the interlude: dub techno 907, bars 0-43');
  const ion=await render({spec:IL,start:0,bars:44,prelude:PLAN}), idown=await render({spec:IL,start:0,bars:44,muteLanes:['grit']});
  const SC=ion.diag&&ion.diag.plan&&ion.diag.plan.scene;
  must('2  the plan is a scene over the two beatless sections', !!SC&&SC.b0===0&&SC.b1===40, SC?SC.a+' into '+SC.b+', bars '+SC.b0+'-'+SC.b1:'none');
  const s1=lk(ion,idown,2,16,120), s2=lk(ion,idown,18,36,120), m2=lk(idown,null,18,36,120), late=lk(ion,idown,39,40,120), before=lk(ion,idown,30,38,120);
  must('2  the scene sounds in both sections', s1>-45&&s2>-45&&s2-m2<-4, 'the first '+s1.toFixed(1)+' LK, the second '+s2.toFixed(1)+' LK ('+f1(s2-m2)+' dB against its music)');
  must('2  ...and is gone by the re-entry', late-before<=-12, 'the bar before it '+f1(late-before)+' dB against the eight before the fade');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
