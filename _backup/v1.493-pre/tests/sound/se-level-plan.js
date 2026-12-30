const {render,RECORDS}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
const {laneBalance}=require('../../tools/lib/balance.js');
/* @serial (v1.491): its levels job measures 6000 records (v1.490) and takes most of the machine's memory, so it runs alone --
   run beside two other suites, render children died without a message (most likely out of memory) and two suites failed. */
/* v1.456 -- THE LEVEL PLAN, HELD.
   The engine states what level each lane delivers (LEVEL_PLAN, index.html) and calibrates its instruments to it
   (LEVEL_CAL). This suite measures every voice the records draw with tools/lib/levels.js -- where the voice leaves
   its own chain, before its bus and its fader, at the plan's reference velocity -- and reads the targets from the
   engine itself, so the plan cannot drift from the instruments without a test saying so.
   1. Every variant of a planned lane (the chord engines, the pad engines, the bass models, and since v1.457 every
      mode of the three percussion voices) within the plan's tolerance of the lane's reference, with its documented
      offset; the exempt ones (the log drum, the psy blip) named, not measured against it. A lane planned at
      another voice's level (the percussion at the closed hat) is held to that voice as measured, and a percussion
      mode, which moves with its record's pitch and tone, as the mean over up to 24 records that draw it.
   2. No voice peaks over full scale at the reference velocity (it did, by 7 dB, in renders made before v1.456 --
      the renderer's own clicks, see tools/wa2.js).
   3. A voice's saturation follows how hard it is struck, never a tone move: every chord engine at x1 and x2.03.
   4. A lane guard is a backstop: rendered, the record of v1.452-v1.454 never sets its chord or pad guard to work
      (v1.453 counted 14 bars of 6-8 dB limiting -- the same clicks).
   5. (v1.457) And in the mix, at the scale of the claim: over the first peak of eight records, perc 2 sits under the
      voice it answers (v1.393), and the three percussion lanes under the hats -- what the faders as voiced say.
   (v1.471) The sampled kit is a planned lane too, one per role (kitHat, kitOh, kitClap, kitSnare, kitPerc): every
   one-shot of samples/kits, in "replace" mode at the synth voice it replaces and in "layer" mode at the plan's offset
   under it. The open hat, the clap and the snare they are held to are measured as means over 24 records, like the
   closed hat. Where there is no kit library the kit lanes are named, not measured.
   (v1.490) The arp is a planned lane (review-v1.488.md, H16): each filter type, as the mean over 60 records that draw
   it, within the tolerance of the lowpass arp's level -- the bandpass arps sat 9.6 dB under it, down to -53 LK. And the
   kit's kick layer, its crash and its 808 drop are planned lanes too (H12), every file of each held to its lane: a kick
   file the engine leaves out ("rejected") or holds at its peak cap ("capped") is named by the plan's exemption. */
const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const f=x=>x==null||!Number.isFinite(x)?String(x):x.toFixed(1);
(async()=>{
  const [lab,perc,bassM,padM,tone,s1,s2,bal,kit,arpM]=await Promise.all([
    render({kind:'levels',records:400}),
    render({kind:'levels',records:600,lanes:['hat','oh','clap','snr','perc','prc2','prc3'],perVariant:24}),   // the voices the kit roles are held to as well (v1.471)
    /* the bass models as means too (v1.464): a model moves with its record's patch, and the reese was calibrated at
       v1.456 on a first record that drew the bandpass colour -- the ladder reese ran 3.8 dB over the plan while this
       suite passed. The colour is a variant of its own ("reese bp"). */
    /* the bass over 6000 records, 80 a variant (v1.490): at 3000 and 40 the rarer colours (the motif's and the moog's
       bandpass, 16-25 records) read 0.5-1 dB apart from one draw of records to the next -- adding a 54th style moved
       them across the tolerance with no voice changed */
    render({kind:'levels',records:6000,lanes:['bass'],perVariant:80}),
    /* and the pad engines (v1.465): the ensemble pad spreads -20.1 to -18.2 LK over its records (its detune, type and
       cutoff are the record's), so a first record decides nothing -- when dub techno's records changed, the first
       ensemble pad in the lab went from -20.0 to -18.2 while the mean stayed at -19.1. Measured as means over 24. */
    render({kind:'levels',records:3000,lanes:['pad'],perVariant:24}),
    render({kind:'chord',spec:{seed:7,style:'deep minimal',camelot:8,bpm:124,energy:4},engines:['ensemble','rhodes','organ','piano','felt','strings','dusty','pluckstr','hoover','dubstab'],tones:[1,2.03],vels:[.7,1]}),
    render({code:RECORDS.rhodes1876,start:0,bars:16}), render({code:RECORDS.rhodes1876,start:104,bars:16}),
    laneBalance({n:8,bars:16,lanes:['perc','prc2','prc3','hat']}),
    render({kind:'levels',records:0,lanes:['kitHat','kitOh','kitClap','kitSnare','kitPerc','kitKick','kitCrash','kit808'],kit:true}),   // every one-shot of the kit library (v1.471), and its kick layer, crash and 808 drop (v1.490, H12)
    /* and the arp (v1.490, H16), by its filter's type, as means over 60 records: a type moves with its record's cutoff,
       sweep, wave and second oscillator -- the bandpass from -33.7 to -16.1 LK -- so a first record decides nothing */
    render({kind:'levels',records:3000,lanes:['arp'],perVariant:60})]);
  const plan=lab.plan, rows=lab.rows.filter(r=>!/^(perc|prc2|prc3|hat|oh|clap|snr|bass|pad|arp)$/.test(r.lane)).concat(perc.rows,bassM.rows,padM.rows,kit.rows,arpM.rows);   // the percussion, the hats, the clap and the snare as means over 24 records, the bass over 40, the pad over 24, the arp over 60
  must('the engine states its plan', !!(plan&&plan.lanes&&plan.tol), plan?Object.keys(plan.lanes).join(', ')+', tolerance '+plan.tol+' dB, at v '+plan.vRef:'no LEVEL_PLAN');
  must('and it covers the percussion (v1.457)', !!(plan&&['perc','prc2','prc3'].every(k=>plan.lanes[k])), plan?['perc','prc2','prc3'].filter(k=>!plan.lanes[k]).map(k=>k+' is not in it').join(', ')||'perc, prc2, prc3':'');
  console.log('');
  console.log('1  every variant of a planned lane, against its reference (momentary loudness, LK, before the fader)');
  for(const [lane,L] of Object.entries(plan.lanes)){
    const R=rows.filter(r=>r.lane===lane&&!r.error), ex=new Set(L.exempt||[]), off=L.offsets||{};
    let ref=L.lk, refNote='';
    if(L.sameAs){ const rr=rows.find(r=>r.lane===L.sameAs&&!r.error&&r.voice===L.ref); ref=rr?rr.lk:NaN; refNote=' (the '+L.ref+', measured)';
      must(lane+': its stated level is the '+L.ref+"'s", Number.isFinite(ref)&&Math.abs(ref-L.lk)<=plan.tol, 'states '+L.lk+', measures '+f(ref)); }
    if(/^kit/.test(lane)&&!R.length){ P(lane+': no kit library here (samples/kits)','named, not measured'); continue; }   // the library is the listener's own (v1.471)
    const out=R.filter(r=>!ex.has(r.variant)&&Math.abs(r.lk-(ref+(off[r.variant]||0)))>plan.tol), held=R.filter(r=>!ex.has(r.variant));
    const dev=Math.max(...held.map(r=>Math.abs(r.lk-(ref+(off[r.variant]||0)))));
    must(lane+': every variant within '+plan.tol+' dB of '+f(ref)+' LK'+refNote, held.length>=1&&out.length===0,
      out.length?out.map(r=>r.voice+(r.variant==='layer'?' (layer)':'')+' '+f(r.lk)).join(', '):held.length+' variant(s), '+f(Math.min(...held.map(r=>r.lk)))+' to '+f(Math.max(...held.map(r=>r.lk)))+(Object.keys(off).length?', each within '+f(dev)+' dB of its own':'')+(ex.size?'; exempt: '+[...ex].join(', '):''));
  }
  console.log('');
  console.log('2  headroom');
  const hot=rows.filter(r=>!r.error&&r.peakDb>0);
  must('no voice peaks over full scale at the reference velocity', hot.length===0, hot.length?hot.map(r=>r.lane+' '+r.voice+' '+f(r.peakDb)).join(', '):'the loudest: '+rows.filter(r=>!r.error&&Number.isFinite(r.peakDb)).sort((a,b)=>b.peakDb-a.peakDb).slice(0,2).map(r=>r.lane+' '+r.voice+' '+f(r.peakDb)+' dBFS').join(', '));
  console.log('');
  console.log('3  a tone move brightens; it does not drive');
  const T=tone.rows, moved=[];
  for(const e of new Set(T.map(r=>r.engine))) for(const v of [.7,1]){ const a=T.find(r=>r.engine===e&&r.tone===1&&r.v===v), b=T.find(r=>r.engine===e&&r.tone===2.03&&r.v===v);
    if(a&&b&&a.distortionDb!=null&&b.distortionDb!=null&&b.distortionDb-a.distortionDb>3) moved.push(e+' v'+v+' '+f(a.distortionDb)+' -> '+f(b.distortionDb)); }
  must('no chord engine distorts more under the x2.03 move', moved.length===0, moved.length?moved.join(', '):new Set(T.map(r=>r.engine)).size+' engines, at v .7 and 1');
  console.log('');
  console.log('4  the lane guards are backstops');
  /* the lane guards: the output's own limiter (v1.490, S1: a cleanBusGuard made in initAudio) is the master's, not a lane's backstop */
  const gr=r=>{ const out={}; for(const [k,bars] of Object.entries(r.stats)) if(/^guard:/.test(k)&&!/initAudio/.test(k)) out[k.replace(/.* ceil /,'ceil ')]=Object.values(bars).filter(s=>(s.gr||0)<-1).length; return out; };
  const g1=gr(s1), g2=gr(s2), acted=Object.keys(g1).reduce((a,k)=>a+(g1[k]||0)+(g2[k]||0),0);
  must('on the record of v1.452-v1.454, no guard takes a decibel in any bar', acted===0, acted+' bar(s), over bars 0-15 and 104-119');
  console.log('');
  console.log('5  the percussion in the mix (each lane while it plays, LU against the whole mix, first peak, 16 bars)');
  for(const r of bal.rows) P('   '+r.style+' / '+r.prc2+' / '+r.prc3, ['perc','prc2','prc3','hat'].map(k=>k+' '+f(r.lanes[k])).join('   '));
  const M=bal.median, gap=bal.rows.map(r=>r.lanes.prc2-r.lanes.perc).filter(Number.isFinite).sort((a,b)=>a-b), gapMed=gap[Math.floor(gap.length/2)];
  must('perc 2 sits under the voice it answers (median over the records)', gap.length>=4&&gapMed<0, 'perc 2 - perc 1: '+f(gapMed)+' LU (before v1.457: +8.8)');
  must('the three percussion lanes sit under the hats', ['perc','prc2','prc3'].every(k=>M[k]<M.hat), 'medians: perc '+f(M.perc)+', perc 2 '+f(M.prc2)+', perc 3 '+f(M.prc3)+', hats '+f(M.hat));
  const under=bal.rows.map(r=>r.lanes.hat-r.lanes.perc).filter(Number.isFinite).sort((a,b)=>a-b), underMed=under[Math.floor(under.length/2)];
  must('and perc 1 is heard: within 10 LU of the hats (median over the records)', under.length>=4&&underMed<=10, f(underMed)+' LU under them (before v1.457: 18.5)');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
