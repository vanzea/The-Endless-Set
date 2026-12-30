/* v1.313 -- G49 the shared performance planner, item 51 corpus
   independence (and with it the TC4 re-roll), and code review 401, the
   voice budget that can finally count every lane. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  global.LOG=[];
  const P=(l,v)=>console.log('  '+String(l).padEnd(50)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const styles=Object.keys(STYLES);
  const mk=i=>{ const st=styles[i%styles.length], S=STYLES[st];
    return composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),
      bpm:Math.round(S.tempo[0]+((i%7)/7)*(S.tempo[1]-S.tempo[0])),
      energy:Math.min(S.eCap||9,1+(i%9)),style:st,personaIdx:i%PERSONAS.length}); };

  console.log('G49  one planner, read by playback and by the export');
  must('the planner exists as one object', PLAN&&typeof PLAN.chord==='function'&&typeof PLAN.bass==='function');
  { if(!AC||!AC.createGain) AC=new Ctx(); const midiNotes=(mid)=>{ const out=[]; if(!mid) return out; let i=22, tick=0; const vlq=()=>{ let v=0,b9; do{ b9=mid[i++]; v=(v<<7)|(b9&127); }while(b9&128); return v; };
      while(i<mid.length){ tick+=vlq(); const st=mid[i++]; if(st===0xFF){ i++; const n9=vlq(); i+=n9; } else if((st&0xF0)===0x90||(st&0xF0)===0x80){ if((st&0xF0)===0x90&&mid[i+1]>0) out.push({tick,ch:st&15,p:mid[i]}); i+=2; } else break; } return out; };
    const gridMidi=(t9)=>{ let mid=null; const B9=global.Blob, U9=URL.createObjectURL; global.Blob=function(parts){ mid=parts[0]; }; URL.createObjectURL=()=>'blob:test';
      try{ const t2=Object.assign({},t9); delete t2.music; exportMidi(t2); } finally{ global.Blob=B9; URL.createObjectURL=U9; } return midiNotes(mid); };
    let cmp=0, same=0;
    for(let i=0;i<12;i++){ const t9=mk(i); if(!t9.chords.length) continue; const N=gridMidi(t9);
      for(let bar=0;bar<t9.totalBars&&cmp<200;bar++){ const sec=sectionAt(t9,bar); if(!sec.m.ch||!stabBarOn(t9,bar)) continue;   // a stab cycle exports its chord on its own bar (v1.465)
        for(const c of t9.chords){ const H=harmFor(t9,bar,c.s,'chords'); const want=PLAN.chord(t9,c,H,{rootless:t9.rootless}).map(p=>Math.max(0,Math.min(127,Math.round(p)))).sort((x,y)=>x-y);
          const got=N.filter(n=>n.ch===1&&n.tick===(bar*16+c.s)*24).map(n=>n.p).sort((x,y)=>x-y); cmp++; if(JSON.stringify(got)===JSON.stringify(want)) same++; } } }
    must('the export no longer re-derives the voicing', cmp>50&&same===cmp, same+' of '+cmp+' exported chords are exactly the voicing the planner gives playback'); }
  let rl=0, pedal=0, prog=0, arpX=0, leadX=0, rlNoop=0, rlAlready=0;
  const why={};const note=k=>{why[k]=(why[k]||0)+1;};
  for(let i=0;i<1200;i++){
    const t=mk(i);
    const H=harmAt(t,8);
    if(t.chords.length){
      const c=t.chords[0];
      if(t.rootless){ rl++;
        const withR=PLAN.chord(t,c,H,{rootless:true}), noR=PLAN.chord(t,c,H,{rootless:false});
        const hadRoot=noR.indexOf(noR.root)>=0;
        /* since v1.316 a plain minor triad is already voiced 9-b3-5, so
           there is no root to remove and the rootless option is a
           deliberate no-op. It must only act when the root IS there. */
        /* a resampled chord keeps its root even when the track is rootless
           (v1.335): the sample has the root in it, so removing it from the
           note list changes nothing about what is heard */
        const resample=!!(t.voice&&t.voice.chd&&t.voice.chd.resample);
        if(hadRoot&&!resample){ if(JSON.stringify(withR)===JSON.stringify(noR)&&noR.length>2){ bad++; rlNoop++; note('rootless no-op'); } }
        /* on a prog plan the rootless flag is an INPUT to the voice-led
           chain (PLAN.progVoicing takes it), so it legitimately changes the
           voicing even when the root is not in the chord to remove. The
           no-op guarantee is about rootlessVoice, and applies where that is
           what does the work. (v1.368) */
        else if(!hadRoot&&!(t.harm&&t.harm.plan==='prog')){
          if(JSON.stringify(withR)!==JSON.stringify(noR)){ bad++; note('acted on a rootless chord'); }
          rlAlready++; }
        else if(!hadRoot) rlAlready++;
      }
      if(t.harm&&t.harm.plan==='prog'){
        for(let bar=0;bar<64;bar++){ const Hb=harmAt(t,bar);
          if(Hb.f===0&&Hb.mj===!!t.isMaj) continue;
          prog++;
          const ns=PLAN.chord(t,c,Hb,{});
          /* v1.321 replaced the fold with real voice leading (PLAN.progVoicing):
             each chord takes the octave placement that moves least from the
             one before it, which legitimately leaves the old fixed window.
             What still has to hold is that the progression stays in a sane
             register rather than wandering octaves away. (v1.368) */
          if(ns.some(n=>n>t.crBase+24+Hb.sh||n<t.crBase-15+Hb.sh)){ bad++; note('prog register'); }   // the fold must hold
          break; }
      }
    }
    if(t.harm&&t.harm.pedal&&t.bass.length){ pedal++;
      const b=t.bass.find(x=>x.s%4===0);
      if(b){ const got=PLAN.bass(t,b,H).p;
             if(got!==harmNote(t,b.p,null,true)+H.sh){ bad++; note('pedal'); } }   // the pedal exempts it from fitting
    }
    if(t.arp){ arpX++; }
    if(t.lead){ leadX++;
      const ln=PLAN.lead(t,0,{sh:3,f:0,mj:!!t.isMaj});
      if(ln&&ln.p!==t.rootMidi+t.lead.steps.find(x=>x.s===0).p+t.lead.oct+3&&t.lead.steps.some(x=>x.s===0)){ bad++; note('lead'); } }
  }
  P('tracks with a rootless voicing', rl+'   ('+rlAlready+' already voiced without their root)');
  P('tracks on a prog plan with a shifted bar', prog);
  P('tracks holding a tonic pedal', pedal);
  P('tracks with an arp / a lead', arpX+' / '+leadX);
  must('every one of those agrees with the planner', bad===0,
       bad+' disagreement(s)   '+JSON.stringify(why));
  const t9=mk(3);
  if(t9.arp){
    const a0=PLAN.arp(t9,0,null);
    must('the arp mask and accents reach the planner',
         a0===null||('v' in a0 && 'steps' in a0), a0?('v '+a0.v.toFixed(2)+' steps '+a0.steps):'a rest');
  }else P('the arp check','(this seed has no arp)');

  console.log('');
  console.log('item 51  composition no longer depends on the corpus');
  /* the streams, watched as composeTrack draws them (v1.455; these four read the source): every generator it makes is
     counted by the seed it was made from */
  { const G9={}; const m32=mulberry32; mulberry32=function(sd){ const g=m32(sd), key=(sd>>>0); G9[key]=G9[key]||{n:0}; const rec=G9[key]; return function(){ rec.n++; return g(); }; };
    const W0=window.WAIVOPS; window.WAIVOPS=undefined; global.WAIVOPS=undefined;   // no velocity column: the stabs fall back to their drawn velocity
    let t9=null, sd9=0; for(let i=0;i<60&&!t9;i++){ const c=mk(i); if(c.chords.length>=2&&c.bass.length&&!c.skank&&!c.dropRiff){ sd9=c.seed>>>0; for(const k in G9) delete G9[k]; t9=composeTrack(Object.assign({},{seed:c.seed,camelot:c.camelot||1,bpm:c.bpm,energy:c.energy,style:c.genre||c.style,personaIdx:0})); } }
    window.WAIVOPS=W0; global.WAIVOPS=W0; mulberry32=m32;
    const coup=G9[(sd9^0x434F5550)>>>0], bassG=G9[(sd9^0x42415353)>>>0];
    must('the couplings draw from their own stream', !!coup&&coup.n>0, coup?coup.n+' draws from the coupling stream':'no coupling stream was made');
    must('so does the bass writer', !!bassG, bassG?'a stream of its own, seeded from the record':'no bass stream was made');
    must('the bass writer really uses it', !!bassG&&bassG.n>20, (bassG?bassG.n:0)+' draws');
    const fallV=t9?t9.chords.map(c=>c.v):[];
    must('the stab velocities left the main stream', !!coup&&!!t9&&coup.n>=t9.chords.length, 'with no corpus velocity, '+(t9?t9.chords.length:0)+' stabs and '+(coup?coup.n:0)+' coupling draws: each stab takes its length and level from there'); }
  console.log('');
  console.log('  (the two-run measurement lives in tests/_corpus_probe.js: with');
  console.log('   the tables and without, over 1,200 seeds, the voice patch used');
  console.log('   to differ on 424 tracks, the groove on 410, the harmony plan on');
  console.log('   346 and the title and artist on ~390. All four are now 0; what');
  console.log('   still differs is the drum patterns and the four things computed');
  console.log('   FROM them -- the auto-gain, the stab steps, the chord send and');
  console.log('   the couplings -- which is the corpus doing its job.)');

  console.log('');
  console.log('TC4  the codes moved, once, and say so');
  /* the format has moved twice since: TC5 in v1.323 (the archetype is drawn
     first, so every seed re-rolled once more, and the code gained a producer
     index) and TC7 now; a track carrying a music recipe is written as a TC8
     recipe instead. What has to stay true is not the number -- it is that a
     code from before a re-roll is RECOGNISED as one rather than replayed
     into a different record under the same name. (v1.368) */
  const trNow=mk(11);
  const code=trackCode(Object.assign({},trNow,{music:null}));
  must('a new short code names its own format', /^TC[0-9]:/.test(code), code.slice(0,40));
  if(trNow.music) must('and a track carrying a music recipe writes TC8',
       /^TC8:/.test(trackCode(trNow)), trackCode(trNow).slice(0,24)+'...');
  else P('a plain composed track carries no music recipe', 'so it writes the short code');
  must('a current code round-trips',
       JSON.stringify(trNow.kick)===JSON.stringify(composeTrack(parseTrackCode(code)).kick));
  /* built field by field: swapping the prefix on a modern code leaves a
     string with the wrong number of fields, which does not parse as
     anything and quietly turns this into a test of nothing */
  const old='TC4:'+[(trNow.seed>>>0).toString(36),STYLE_NAMES.indexOf(trNow.genre),trNow.camelot,
    trNow.bpm,Math.round(trNow.energy),0,'','',0,wvStamp(),''].join('.');
  const sp=parseTrackCode(old);
  must('an older code still parses', !!sp&&sp.style);
  must('and is flagged as coming from before a re-roll',
       !!(sp.preTC4||sp.preTC5||sp.legacy), JSON.stringify({preTC4:sp.preTC4,preTC5:sp.preTC5}));
  LOG.length=0; warnCorpus(sp,'track code');
  must('and the app says so out loud', LOG.some(l=>/written before/.test(l)),
       LOG.length?LOG[0].slice(0,90):'SILENT');
  LOG.length=0; warnCorpus(parseTrackCode(code),'track code');
  must('a current code stays quiet', LOG.length===0, LOG.length?LOG[0].slice(0,70):'');
  console.log('');
  console.log('code review 401  the voice budget can count every lane');
  /* no style that draws a percussion orchestra declares a budget, so one is lent to rominimal for the question */
  { const P9=musicKnowledgeStyle('rominimal').profile, was=P9.budget;
    const count=()=>{ let n=0, over9=0; for(let i=0;i<120;i++){ const t9=composeTrack({seed:(i*2654435761+61)>>>0,style:'rominimal',camelot:1+(i%12),bpm:125,energy:7}); if(t9.percX) n++;
      const lanes=[t9.snare,t9.hclap,t9.arp,t9.lead,t9.voxChop,t9.modular,t9.pad,t9.tom,t9.ride,t9.percX].filter(Boolean).length+(t9.prc3Pat.some(x=>x)?1:0)+(t9.prc2Pat.some(x=>x)?1:0);
      if(P9.budget&&lanes>P9.budget+1) over9++; } return [n,over9]; };
    P9.budget=undefined; const [free]=count(); P9.budget=2; const [held,over9]=count(); P9.budget=was;
    must('percX is on the strip list', held<free&&over9===0, 'rominimal keeps a percussion orchestra on '+free+' of 120 records; lent a budget of 2, on '+held+', and none is over it'); }
  let bud=0, over=0;
  for(let i=0;i<4000;i++){
    const t=mk(i), S=STYLES[t.tGenre||t.genre];
    if(!S.budget) continue;
    bud++;
    const lanes=[t.snare,t.hclap,t.arp,t.lead,t.voxChop,t.modular,t.pad,t.tom,t.ride,t.percX]
                .filter(Boolean).length
              + (t.prc3Pat.some(x=>x)?1:0) + (t.prc2Pat.some(x=>x)?1:0);
    if(lanes>S.budget+1) over++;
  }
  P('tracks composed under a declared budget', bud);
  must('none carries more than its budget (+1 for the contract)', over===0, over+' over');

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
