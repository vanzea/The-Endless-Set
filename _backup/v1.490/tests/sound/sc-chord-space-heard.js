const {render,laneDb,RECORDS}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.454, LISTENED TO -- "the chord space still cannot be heard" (seed 1876013465).
   Distance is heard as the balance of the direct sound to the room. The peak's space move (x1.89, bars 52-67) is
   rendered at its height, bars 62-69, as planned and held at 1, and the balance is read off the deck: the stab alone
   (the chord bus with the echo return muted), the echo return and the hall return.
   - the stab steps back by the square root of the move (2.8 dB at x1.89; v1.452 did not move it at all);
   - against the stab, the echo comes up at least 6 dB and the hall at least 8 (v1.452: the hall stayed 22 dB under
     the stabs with the move and 24 without -- 2 dB, which is why nobody could hear it).
   v1.488, BY REPORT -- the first peak of a dub techno record (seed 147927302), its chord space carried at x3.2 from the
   build, put the chord guard 4-12 dB to work in every bar: the echo, grown 12 dB by the move, joined the stabs in front
   of the lane's guard and peaked the bus. The echo has a guard of its own now (deckChordGuard, chordEchoGuardSet):
   - over the peak's first 16 bars at the MOTION default the lane guard is a backstop again, and the echo's own guard
     does the work;
   - with the move held, the echo's guard takes what the lane guard took (a gap bar, the echo alone at the ceiling);
   - and the move is still heard: the chord bus well over the move held. */
const P=(l,v)=>console.log('  '+String(l).padEnd(54)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
(async()=>{
  /* v1.472: the move is placed as this record planned it until v1.471 -- x1.89 over the peak's first 16 bars, at the
     plan's own size (the MOTION knob at 100%) -- since the planner draws group moves now and what is listened to here is
     how a chord-space move is heard, not which moves a record draws */
  const PRE="state.motionAmt=1;{ const S9=tr.sections; let a9=0; const s9=S9.map(x=>{ const v=a9; a9+=x.b; return v; }), pk9=S9.findIndex(x=>x.n==='peak');"
    +"tr.music.motion={version:5,intensity:'forward',sections:S9.map((x,i)=>({index:i,start:s9[i],bars:x.b,purpose:x.purpose,budget:1,max:3,motions:[],stateIn:{},stateOut:{}}))};"
    +"tr.music.motion.sections[pk9].motions=[{kind:'chordSpace',from:1,to:1.89,start:0,end:Math.min(1,16/S9[pk9].b),curve:'ease',rank:0}]; }";
  /* v1.489: each record draws its own section lengths now, so the peak is found, not assumed at bar 52 (v1.488's plan) */
  const peakAt=async o=>{ const r0=await render(Object.assign({},o,{start:0,bars:1,probe:[],rawnode:[]})); let a9=0; for(const [n9,b9] of r0.track.sections){ if(n9==='peak') return a9; a9+=b9; } throw new Error('no peak'); };   // the render's track lists its sections as [name, bars]
  const pk1=await peakAt({code:RECORDS.rhodes1876});
  const base={code:RECORDS.rhodes1876,start:pk1+10,bars:8,prelude:PRE}, held={nomotion:['chordSpace']};
  const job=(...o)=>render(Object.assign({},base,...o));
  const [rooms,stab,rooms0,stab0]=await Promise.all([job({probe:['cwet','cRvOut']}),job({probe:['cBus'],mute:['cwet']}),
    job({probe:['cwet','cRvOut']},held),job({probe:['cBus'],mute:['cwet']},held)]);
  const top=[2,3,4,5];   // bars 64-67: the move at its height
  const s=laneDb(stab,'node:cBus',top), e=laneDb(rooms,'node:cwet',top), h=laneDb(rooms,'node:cRvOut',top);
  const s0=laneDb(stab0,'node:cBus',top), e0=laneDb(rooms0,'node:cwet',top), h0=laneDb(rooms0,'node:cRvOut',top);
  console.log('the peak of seed 1876013465, bars '+(pk1+12)+'-'+(pk1+15)+', the space move at x1.89 against the move held at 1');
  must('the stabs are playing', s0>-50, 'the stab alone at '+s0.toFixed(1)+' dBFS');
  must('the stab steps back', s-s0<-1.5&&s-s0>-4, (s-s0).toFixed(1)+' dB (the move asks for '+(-10*Math.log10(1.89)).toFixed(1)+')');
  must('the echo comes forward against it', (e-s)-(e0-s0)>=6, (e0-s0).toFixed(1)+' -> '+(e-s).toFixed(1)+' dB re the stab');
  must('and the hall, which is what says room', (h-s)-(h0-s0)>=8, (h0-s0).toFixed(1)+' -> '+(h-s).toFixed(1)+' dB re the stab');
  { const dspec={seed:147927302,style:'dub techno',camelot:2,bpm:123,energy:6}, pk2=await peakAt({spec:dspec});
    const dub={spec:dspec,start:pk2,bars:16,probe:['cBus']};
    const [dm,dh]=await Promise.all([render(dub),render(Object.assign({},dub,{nomotion:['chordSpace']}))]);
    const gr=(r,echo)=>{ const k=Object.keys(r.stats).find(x=>/^guard:/.test(x)&&/deckChordGuard/.test(x)&&(/\(chord echo\)/.test(x)===echo)); return k?Object.values(r.stats[k]).map(v=>v.gr||0):[]; };
    const worst=a=>a.length?Math.min(...a):NaN, all=[...Array(16).keys()];
    const lane=gr(dm,false), echo=gr(dm,true), laneH=gr(dh,false), echoH=gr(dh,true);
    console.log('');
    console.log('a dub techno peak under its chord space (seed 147927302, bars '+pk2+'-'+(pk2+15)+', at the MOTION default; v1.488)');
    must('the chord guard is a backstop again', lane.length>=16&&worst(lane)>-1, 'at most '+(-worst(lane)).toFixed(1)+' dB (v1.487: 4-12 dB in every bar)');
    must('the echo meets its own guard instead', echo.length>=16&&worst(echo)<-3, 'up to '+(-worst(echo)).toFixed(1)+' dB off the echo, the stabs untouched');
    must('with the move held, the echo guard takes what the lane guard took', worst(laneH)>-1&&worst(echoH)>-6,   /* v1.489: the record draws its own section lengths now, and in its gap bar the echo stands alone at its ceiling, 4.8 dB into its own guard -- the stabs and the lane guard untouched */ 'the lane '+(-worst(laneH)).toFixed(1)+', the echo '+(-worst(echoH)).toFixed(1)+' dB (v1.487: the lane 2.7, in the gap bar)');
    const up=laneDb(dm,'node:cBus',all)-laneDb(dh,'node:cBus',all);
    must('and the move is still heard', up>=6, 'the chord bus '+up.toFixed(1)+' dB over the move held (v1.487: 14.6, most of it into the guard)'); }
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
