/* v1.393 -- PERC 2: quieter, and a different sound on every record.
   Reported by ear: "a bit too loud overall, and its sound is a bit the same
   over all tracks". Both were measurable. It was sitting 2.4 dB ABOVE the
   percussion voice it is supposed to answer, and its timbre was three
   constants: 37 of 53 styles declare no mode pool, so 94% of records drew
   shaker, rim or metal, and inside each of those every number that decides
   the SOUND was hard-coded -- the shaker's bandpass Q, the rim's highpass
   and its decay (which the rim ignored entirely), the metal's two squares
   at a fixed 1.51 ratio through a fixed 2200 Hz. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
let PEAK=null;
/* this suite's own param mock: it tracks the loudest gain a hit reaches */
function mkParam(name){ const o={value:0};
  const rec=v=>{ if(typeof v==='number'){ o.value=v; if(PEAK&&name==='gain') PEAK.v=Math.max(PEAK.v,v); } };
  o.setValueAtTime=v=>rec(v); o.linearRampToValueAtTime=v=>rec(v);
  o.exponentialRampToValueAtTime=v=>rec(v); o.setTargetAtTime=v=>rec(v);
  o.cancelScheduledValues=()=>{}; o.cancelAndHoldAtTime=()=>{}; o.setValueCurveAtTime=()=>{};
  return o; }
global.mkParam=mkParam;


eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(50)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0);
  const styles=Object.keys(STYLES);

  console.log('the level each hit asks for (the envelope peak, before the level plan)');
  /* SINCE v1.457 THIS IS THE VELOCITY DESIGN, NOT WHAT IS HEARD. The level plan calibrates every percussion mode
     behind its envelope (calNode, index.html), and the sound tier holds what that adds up to in the mix:
     tests/sound/se-level-plan.js, section 5 -- perc 2 3.8 LU under perc 1 over eight records' first peaks, where it
     sat 8.8 over before. What this suite still holds is the gain each hit asks for: perc 2's velocity design does
     not put it above the voice it answers. */
  const stats={};
  const wrap=(name,orig)=>function(){ const prev=PEAK; PEAK={v:0};
    const r=orig.apply(this,arguments); const pk=PEAK.v; PEAK=prev;
    if(pk>0)(stats[name]=stats[name]||[]).push(pk); return r; };
  playPerc2=wrap('prc2',playPerc2); playPerc=wrap('perc',playPerc);
  for(let i=0;i<160;i++){
    const tr=composeTrack({seed:(i*2654435761)>>>0,style:styles[i%styles.length],camelot:(i%12)+1,bpm:118+(i%18),energy:3+(i%6),producerIdx:i%5,personaIdx:i%3});
    const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm;
    /* from the first peak (v1.490): the first four bars are an intro on most records, and only 27 of 480 had both
       voices there, so the medians turned on which seeds met which styles -- adding a 54th style moved this from
       +0.1 to +1.2 dB with no voice changed. At the first peak both voices play: -0.7 dB, with 53 styles or 54. */
    const sd=60/tr.bpm/4, P9=autoGainSection(tr); d.step=P9?P9.at*16:0;
    for(let s=0;s<64;s++){ try{ scheduleDeckStep(d,AC.currentTime+s*sd,sd); }catch(e){ d.step++; } }
  }
  const med=k=>{ const a=(stats[k]||[]).sort((x,y)=>x-y); return a.length?a[Math.floor(a.length/2)]:0; };
  const dB=20*Math.log10(med('prc2')/Math.max(1e-9,med('perc')));
  P('median envelope peak per hit: perc 1 / perc 2', med('perc').toFixed(3)+'  /  '+med('prc2').toFixed(3));
  P('perc 2 against perc 1', (dB>=0?'+':'')+dB.toFixed(1)+' dB   (was +2.4 dB)');
  must('the responder does not ask for more than the voice it answers', dB<=0.5, dB.toFixed(1)+' dB');
  must('and it is still clearly present', dB>-6, 'a partner, not a whisper');
  must('the fader default matches the mixer literal', MIX.prc2===.47&&HTML.indexOf('data-ch="prc2" min="0" max="150" value="47"')>=0,
       'state and markup must agree from the first bar');

  console.log('');
  console.log('the sound');
  const vs={tone:[],q:[],ratio:[]}, md={};
  for(let i=0;i<400;i++){
    const tr=composeTrack({seed:(i*2654435761)>>>0,style:styles[i%styles.length],camelot:(i%12)+1,bpm:120+(i%16),energy:4+(i%5),producerIdx:i%5,personaIdx:i%3});
    const p=tr.voice&&tr.voice.prc2; if(!p) continue;
    md[p.mode]=(md[p.mode]||0)+1;
    Object.keys(vs).forEach(k=>{ if(p[k]!=null) vs[k].push(p[k]); });
  }
  Object.keys(vs).forEach(k=>{
    const a=vs[k].sort((x,y)=>x-y), n=new Set(a.map(x=>x.toFixed(3))).size;
    P('  '+k+' across 400 records', a.length?(a[0].toFixed(2)+' .. '+a[a.length-1].toFixed(2)+', '+n+' distinct'):'ABSENT');
    must('  '+k+' actually varies', n>150, n+' distinct values');
  });
  must('every voice carries all three', vs.tone.length===vs.q.length&&vs.q.length===vs.ratio.length&&vs.tone.length>350);
  console.log('   modes: '+Object.keys(md).sort((a,b)=>md[b]-md[a]).map(k=>k+' '+(100*md[k]/400).toFixed(0)+'%').join(', '));
  /* v1.443 rebuilt the three voices (a rimshot, a tuned cowbell, a shaker with an onset). The property is the
     record's tone, Q, ratio and decay reaching the sound, so each voice is played with two values of one
     parameter and the nodes it builds are read back (v1.455; this used to look for the lines in the source). */
  const built=(vc)=>{ const F=[],O=[]; const cf=AC.createBiquadFilter, co=AC.createOscillator;
    AC.createBiquadFilter=function(){ const n=cf.call(AC); F.push(n); return n; };
    AC.createOscillator=function(){ const n=co.call(AC); n.stops=[]; n.stop=function(x){ n.stops.push(x); }; O.push(n); return n; };
    try{ playPerc2(AC.createGain(),10,1,Object.assign({f:1,dec:1,pan:0},vc),null); } finally{ AC.createBiquadFilter=cf; AC.createOscillator=co; }
    return {F,O}; };
  const bpOf=r=>r.F.find(n=>n.type==='bandpass'), hpOf=r=>r.F.find(n=>n.type==='highpass');
  const sh1=built({mode:'shaker',q:1.1}), sh2=built({mode:'shaker',q:2.7});
  const me1=built({mode:'metal',ratio:1.3,tone:1}), me2=built({mode:'metal',ratio:1.6,tone:1.3});
  const ri1=built({mode:'rim',tone:1,dec:1}), ri2=built({mode:'rim',tone:1.25,dec:2});
  const rat=r=>{ const f=r.O.map(o=>o.frequency.value).filter(x=>x>0).sort((x,y)=>x-y); return f.length>=2?f[f.length-1]/f[0]:0; };
  const ring=r=>Math.max(...r.O.map(o=>Math.max(0,...o.stops)-10));
  const qOk=bpOf(sh1)&&bpOf(sh2)&&Math.abs(bpOf(sh1).Q.value-1.1)<1e-9&&Math.abs(bpOf(sh2).Q.value-2.7)<1e-9;
  const raOk=Math.abs(rat(me1)-1.3)<.01&&Math.abs(rat(me2)-1.6)<.01;
  const bandOk=bpOf(me1)&&bpOf(me2)&&Math.abs(bpOf(me2).frequency.value/bpOf(me1).frequency.value-1.3)<.01;
  const hpOk=hpOf(ri1)&&hpOf(ri2)&&Math.abs(hpOf(ri1).frequency.value-260)<1e-6&&Math.abs(hpOf(ri2).frequency.value-325)<1e-6;
  must('the voice consumes them, not just the record', qOk&&raOk&&bandOk&&hpOk,
       'shaker Q '+(qOk?'follows':'IGNORED')+', metal ratio '+rat(me1).toFixed(2)+'/'+rat(me2).toFixed(2)+', metal band x'+(bpOf(me2)&&bpOf(me1)?(bpOf(me2).frequency.value/bpOf(me1).frequency.value).toFixed(2):'-')+' for a tone of x1.3, rim highpass '+(hpOf(ri1)?Math.round(hpOf(ri1).frequency.value):'-')+'/'+(hpOf(ri2)?Math.round(hpOf(ri2).frequency.value):'-')+' Hz');
  must('and the rim honours its decay at last', Math.abs((ring(ri2)-.02)/(ring(ri1)-.02)-2)<.01,
       'its ring '+((ring(ri1)-.02)*1000).toFixed(0)+' ms at dec 1, '+((ring(ri2)-.02)*1000).toFixed(0)+' ms at dec 2; it used to ignore dec, so only pitch moved');

  console.log('');
  console.log('and no track code moved');
  /* the new parameters come from a forked stream, so the main sequence is
     untouched and every code written before today still names its record */
  { const base9={seed:185975892,style:"chillwave",bpm:100,camelot:9,energy:3,producerIdx:0,personaIdx:0}, c0=JSON.stringify(composeTrack(base9).voice.prc2);
    const same=[{energy:7},{bpm:112},{personaIdx:2}].every(ch=>JSON.stringify(composeTrack(Object.assign({},base9,ch)).voice.prc2)===c0);
    const other=JSON.stringify(composeTrack(Object.assign({},base9,{seed:185975893})).voice.prc2)!==c0;
    must('prc2 draws its colour from its own stream', same&&other, 'what moves the main sequence -- energy, tempo, persona -- leaves it exactly as it was; another seed gives another'); }
  /* THE TWO RECORD-NAME PINS THAT WERE HERE MOVED TO tests/ax-stream-fingerprint.js AT v1.412. They asserted
     that adding prc2's own stream had not disturbed the main sequence -- a tripwire worth having, but it also
     lived in al-lead-has-a-home and ak-framing-not-breakdown, so two deliberate composer changes in two
     versions meant three re-baselines each. One checkpoint now, with a log of what moved it and why.
     What stays here is the check that is NOT a pin: the same spec composed twice gives prc2 the same colour,
     which is the property the forked stream was added for. */
  const b=composeTrack({seed:185975892,style:"chillwave",bpm:100,camelot:9,energy:3,producerIdx:0,personaIdx:0,mix:{b:"lo-fi house",w:0.5}});
  const c=composeTrack({seed:185975892,style:"chillwave",bpm:100,camelot:9,energy:3,producerIdx:0,personaIdx:0,mix:{b:"lo-fi house",w:0.5}});
  must('the colour is deterministic', JSON.stringify(c.voice.prc2)===JSON.stringify(b.voice.prc2), JSON.stringify(b.voice.prc2).slice(0,70));
  must('and it is a real colour, not an empty object', b.voice.prc2&&Object.keys(b.voice.prc2).length>=3, Object.keys(b.voice.prc2||{}).join(','));
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
