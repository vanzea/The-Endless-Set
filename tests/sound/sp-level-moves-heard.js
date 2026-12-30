const {render,laneDb}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.490 -- A LEVEL MOVE IS HEARD IN THE ROOM TOO, AND THE FAR FIELD SWELLS WHOLE (review-v1.488.md, H3 and H4).
   H3: the chord and pad level moves moved only the dry sound. Rendered on the Web Audio emulator, the lane alone (the
   mixer's solo), each level held for the whole stretch:
     1  the chords at x0.25 (a deep minimal groove): the chord lane, its hall and its far field come down together
        (v1.489: the lane -12.0 dB, the hall and HORIZON 0.0);
     2  the pad at x0.2, -14 dB (a progressive house groove): the pad's whole output comes down by the move (v1.489:
        the dry pad -14 dB, its echo and its hall 0, the deck -0.9).
   H4: a chord-space homecoming over a swelling breakdown's last 8 bars lowered the far field's send while the swell
   raised its return:
     3  through a deep minimal breakdown whose far field swells, the return rises by the swell's 4 dB, as with the space
        held (v1.489: +1.9 dB with the move, +4.6 held).
   v1.495, the arp (review-v1.488.md, found while doing H3): the arp level move rode aBus, in front of its echo, and the
   arp's hall send left from each note's own gain, in front of aBus:
     4  the arp at x0.25 (a progressive house groove): the arp lane, dry and echo, and its hall come down together
        (v1.494: the lane -12.0 dB, the hall 0.0).
   Sections 1-3 fail on v1.489 (ENDLESS_HTML=<v1.489>/index.html node tests/sound/sp-level-moves-heard.js), 4 on v1.494. */
const P=(l,v)=>console.log('  '+String(l).padEnd(56)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const force=(kind,v)=>"{ const mmv9=musicMotionValue; musicMotionValue=function(t,b,k){ return k==='"+kind+"'?"+v+":mmv9.apply(this,arguments); }; }";
const rms=(x,from)=>{ let s=0,n=0; for(let i=from*2;i<x.length;i++){ s+=x[i]*x[i]; n++; } return 10*Math.log10(s/Math.max(1,n)+1e-30); };
(async()=>{
  const bars=[2,3,4,5,6,7];   /* past the first two bars: the glides have settled */
  console.log('the chords alone, their level held at x1 and at x0.25 (deep minimal, bars 40-47)');
  { const base={spec:{seed:387277894,style:'deep minimal',camelot:5,bpm:123,energy:5},start:40,bars:8,solo:'chd',probe:['cMk','cRvOut','hzRet']};
    const a=await render(Object.assign({},base,{prelude:force('chordGain',1)})), b=await render(Object.assign({},base,{prelude:force('chordGain',.25)}));
    const dl=k=>laneDb(b,k,bars)-laneDb(a,k,bars), lane=dl('node:cMk'), hall=dl('node:cRvOut'), far=dl('node:hzRet');
    must('1  the chord lane comes down by the move', Math.abs(lane+12.04)<=.5, lane.toFixed(1)+' dB');
    must('1  ...its hall with it', Math.abs(hall-lane)<=1, hall.toFixed(1)+' dB (v1.489: 0.0)');
    must('1  ...and its far field', Math.abs(far-lane)<=1, far.toFixed(1)+' dB (v1.489: 0.0)'); }
  console.log('');
  console.log('the pad alone, its level held at x1 and at x0.2 (progressive house, a groove, bars 36-43)');
  { const base={spec:{seed:2654436738,style:'progressive house',camelot:5,bpm:125,energy:5},start:36,bars:8,solo:'pad',rawnode:['fx.in']};
    const a=await render(Object.assign({},base,{prelude:force('padGain',1)})), b=await render(Object.assign({},base,{prelude:force('padGain',.2)}));
    const from=Math.floor(2*16*15/125*44100), dd=rms(b.raw['fx.in'],from)-rms(a.raw['fx.in'],from);
    must('2  the whole pad comes down by the move', Math.abs(dd+13.98)<=1.5, dd.toFixed(1)+' dB where the deck arrives (the move: -14.0; v1.489: -0.9)'); }
  console.log('');
  console.log('a swelling breakdown (deep minimal seed 1605610326, bars 104-111, the swell from bar 106)');
  { const r=await render({spec:{seed:1605610326,style:'deep minimal',camelot:7,bpm:114,energy:1,personaIdx:0,producerIdx:4},start:100,bars:14,probe:['hzRet']});
    const at=b=>laneDb(r,'node:hzRet',[b-100]), rise=at(111)-at(105);
    must('3  the far field rises by its swell', rise>=4, (rise>=0?'+':'')+rise.toFixed(1)+' dB from bar 105 to bar 111 (v1.489: +1.9 with the homecoming, +4.6 with the space held)'); }
  console.log('');
  console.log('the arp alone, its level held at x1 and at x0.25 (progressive house, a groove, bars 18-25)');
  { const base={spec:{seed:31,style:'progressive house',camelot:5,bpm:125,energy:5},start:18,bars:8,solo:'arp',probe:['aLp','cRvOut']};
    const a=await render(Object.assign({},base,{prelude:force('arpGain',1)})), b=await render(Object.assign({},base,{prelude:force('arpGain',.25)}));
    const dl=k=>laneDb(b,k,bars)-laneDb(a,k,bars), lane=dl('node:aLp'), hall=dl('node:cRvOut');
    must('4  the arp lane comes down by the move', Math.abs(lane+12.04)<=.5, lane.toFixed(1)+' dB (its dry line and its echo)');
    must('4  ...its hall with it', Math.abs(hall-lane)<=1, hall.toFixed(1)+' dB (v1.494: 0.0)'); }
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
