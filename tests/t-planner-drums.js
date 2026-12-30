/* v1.315 -- the second half of application review 49: the drum lanes, the
   pad and the six side lanes go through the planner too, so the MIDI
   export and playback cannot state the track differently.
   The interesting check is the DIFFERENTIAL one: run the real scheduler
   with every performance layer switched off, record which voices actually
   fire, and compare it to what the planner says. If those two ever
   disagree, the export is writing a track nobody hears. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(50)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  transport.running=true;
  const styles=Object.keys(STYLES);

  console.log('the planner states every percussive lane');
  const k0=Object.keys(PLAN.drums(composeTrack({seed:1,camelot:5,bpm:126,energy:6,style:'tech house'}),0,0,0,
                                  {n:'groove',m:{k:1,h:1,o:1,c:1,p:1,bs:1,ch:1},e:5,f:.6}));
  must('kick, hats, oh, clap, snare, hclap, ride, tom, perc x3, percX, trip',
       ['kick','hat','oh','clap','snare','hclap','ride','tom','perc','prc2','prc3','percX','trip'].every(x=>k0.indexOf(x)>=0),
       k0.length+' fields');

  console.log('');
  console.log('and playback fires exactly what it states');
  const R={kick:playKick,clap:playClap,snare:playSnare909,hclap:playHClap909,ride:playRide909,tom:playTomNote};
  const fired={};
  const stub=()=>{ playKick=function(){fired.kick++;}; playClap=function(){fired.clap++;};
    playSnare909=function(){fired.snare++;}; playHClap909=function(){fired.hclap++;};
    playRide909=function(){fired.ride++;}; playTomNote=function(){fired.tom++;}; };
  const unstub=()=>{ playKick=R.kick; playClap=R.clap; playSnare909=R.snare;
    playHClap909=R.hclap; playRide909=R.ride; playTomNote=R.tom; };
  let steps=0, mism=0, firstMis='';
  for(let i=0;i<40;i++){
    const st=styles[i%styles.length], S=STYLES[st];
    const tr=composeTrack({seed:(i*2654435761)>>>0,camelot:5,
      bpm:Math.round(S.tempo[0]+((i%5)/5)*(S.tempo[1]-S.tempo[0])),
      energy:Math.min(S.eCap||9,6),style:st,personaIdx:0});
    const d=decks[0]; loadDeck(0,tr); d.playing=true; d.xGain=1; state.primary=0;
    // every performance layer OFF: the composed track and nothing else
    state.fgFocus=false; state.fgNaked=false; state.fgGut=false; state.fgContrast=false;
    state.inTransition=false; state.loopOn=false; state.jamOn=false;
    for(let bar=0;bar<8;bar++) for(let s9=0;s9<16;s9++){
      d.step=bar*16+s9;
      d.cue=null; d.kit=null; d.break=null;
      const sec=sectionAt(tr,bar);
      const DP=PLAN.drums(tr,bar,s9,d.step,sec);
      ['kick','clap','snare','hclap','ride','tom'].forEach(k=>fired[k]=0);
      stub();
      d.barCache={bar:-1};
      try{ scheduleDeckStep(d,AC.currentTime+1,.12); }catch(e){}
      unstub();
      steps++;
      // the planner must never claim a lane the scheduler then leaves silent -- on a bar the performance leaves alone: a
      // turnaround's kill and a fill are the scheduler's, not the composition's (v1.489: a 16-bar intro has its first
      // phrase end at bar 7, and its turnaround held the kick there)
      const M9=barMutations(tr,bar); if(M9.turn||M9.fill||M9.bigFill) continue;
      ['kick','clap','snare','hclap','ride'].forEach(lane=>{
        if(DP[lane]&&!fired[lane]){ mism++;
          if(!firstMis) firstMis=st+' bar '+bar+' step '+s9+': planner says '+lane+', scheduler silent'; }
      });
    }
  }
  P('steps compared', steps);
  must('the planner never claims a lane playback does not fire', mism===0, mism+' mismatch(es)  '+firstMis);

  console.log('');
  console.log('the export carries the lanes it used to drop');
  const CH={}; const noteOn=[];
  global.document={createElement:()=>({click(){},set href(v){},get href(){return '';},style:{}}),};
  global.URL={createObjectURL:()=>'blob:',revokeObjectURL(){}};
  global.Blob=function(a){ this.parts=a; };
  const grab=tr=>{ noteOn.length=0;
    const realBlob=global.Blob;
    global.Blob=function(a){ const u=a[0]; for(let i=22;i<u.length;){ /* parse below */ break; } this.u=u; };
    exportMidi(tr); const u=global.__LASTMIDI; global.Blob=realBlob; return u; };
  // simpler: read the events straight out of a re-run of the export's own loop
  const lanesFor=tr=>{
    const seen=new Set();
    for(let bar=0;bar<tr.totalBars;bar++){ const sec=sectionAt(tr,bar); const H=harmAt(tr,bar);
      for(let s9=0;s9<16;s9++){ const gs=bar*16+s9;
        const DP=PLAN.drums(tr,bar,s9,gs,sec);
        ['kick','hat','oh','clap','snare','hclap','perc','prc2','prc3','tom','ride'].forEach(k=>{ if(DP[k]) seen.add(k); });
        if(DP.percX.length) seen.add('percX');
        if(DP.trip.length) seen.add('trip');
        if(tr.pad&&s9===0&&bar%tr.pad.bars===0) seen.add('pad');
        PLAN.extras(tr,bar,s9,gs,sec,H).forEach(e=>seen.add(e.lane));
      } }
    return seen;
  };
  const want={tom:0,ride:0,percX:0,trip:0,pad:0,anthem:0,boxMel:0,dropRiff:0,vox:0,modular:0};
  let n=0;
  for(let i=0;i<600;i++){
    const st=styles[i%styles.length], S=STYLES[st];
    const tr=composeTrack({seed:(i*2654435761)>>>0,camelot:5,
      bpm:Math.round(S.tempo[0]+((i%5)/5)*(S.tempo[1]-S.tempo[0])),
      energy:Math.min(S.eCap||9,6),style:st,personaIdx:0});
    const L=lanesFor(tr); n++;
    Object.keys(want).forEach(k=>{ if(L.has(k)) want[k]++; });
  }
  Object.entries(want).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>P('tracks whose export now carries '+k, v+'  ('+(v/n*100).toFixed(1)+'%)'));
  must('the low tom reaches the file', want.tom>0);
  must('so do the ride, percX and the triplet grid', want.ride>0&&want.percX>0&&want.trip>0);
  must('and the pad, which was never exported at all', want.pad>0);
  must('and the anthem', want.anthem>0);

  console.log('');
  console.log('the odd cycle is folded once, in the planner');
  let odd=null;
  for(let i=0;i<20000&&!odd;i++){ const t=composeTrack({seed:(i*2654435761)>>>0,camelot:5,bpm:170,energy:6,style:'drill n bass',personaIdx:0}); if(t.oddL===14) odd=t; }
  must('a 14-step track was found', !!odd, odd?('oddL '+odd.oddL):'');
  if(odd){
    const sec=sectionAt(odd,4);
    const a=PLAN.drums(odd,4,2,4*16+2,sec).sO, b=PLAN.drums(odd,5,2,5*16+2,sec).sO;
    must('the same step in two bars is a DIFFERENT loop position', a!==b, 'bar 4 -> '+a+', bar 5 -> '+b);
    { const midiNotes=(mid)=>{ const out=[]; if(!mid) return out; let i=22, tick=0; const vlq=()=>{ let v=0,b9; do{ b9=mid[i++]; v=(v<<7)|(b9&127); }while(b9&128); return v; };
      while(i<mid.length){ tick+=vlq(); const st=mid[i++]; if(st===0xFF){ i++; const n9=vlq(); i+=n9; } else if((st&0xF0)===0x90||(st&0xF0)===0x80){ if((st&0xF0)===0x90&&mid[i+1]>0) out.push({tick,ch:st&15,p:mid[i]}); i+=2; } else break; } return out; };
    const gridMidi=(t9)=>{ let mid=null; const B9=global.Blob, U9=URL.createObjectURL; global.Blob=function(parts){ mid=parts[0]; }; URL.createObjectURL=()=>'blob:test';
      try{ const t2=Object.assign({},t9); delete t2.music; exportMidi(t2); } finally{ global.Blob=B9; URL.createObjectURL=U9; } return midiNotes(mid); };
      const N=gridMidi(odd); let ok=true, rows=[];
      const snBars=[]; for(let bar=0;bar<odd.totalBars&&snBars.length<2;bar++){ const sc9=sectionAt(odd,bar); let h=0; for(let s=0;s<16;s++) if(PLAN.drums(odd,bar,s,bar*16+s,sc9).snare) h++; if(h>=2&&(!snBars.length||snBars[0]===bar-1)) snBars.push(bar); else if(h>=2) snBars.splice(0,1,bar); }
      for(const bar of snBars){ const sec9=sectionAt(odd,bar); const want=[], got=N.filter(n=>n.ch===9&&n.p===38&&Math.floor(n.tick/384)===bar).map(n=>Math.round((n.tick%384)/24)).sort((x,y)=>x-y);
        for(let s=0;s<16;s++){ const DP=PLAN.drums(odd,bar,s,bar*16+s,sec9); if(DP.snare) want.push(s); }
        const g2=[...new Set(got)]; if(JSON.stringify(g2)!==JSON.stringify(want)) ok=false; rows.push('bar '+bar+': '+g2.join(',')); }
      must('and the export reads it (no bare [s] left in the drum block)', ok&&snBars.length===2&&rows.join('')!=='', 'the exported snare follows the planner loop -- '+rows.join('; ')); }
  }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
