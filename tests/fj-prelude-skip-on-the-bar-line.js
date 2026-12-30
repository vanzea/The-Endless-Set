require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.502 -- THE QUIET OPENING IS SKIPPED ON THE BAR LINE (review-v1.499.md, 2.3).
   The skip (no ambience, or one still decoding after ten bars) set the deck's step to the last before bar 16 from a bar's
   FIRST step, so bar 16's downbeat came one sixteenth after that step: off the bar line the other deck was counted from.
   A handover forced inside the prelude's first fifteen seconds then blended two kicks a sixteenth apart (8 of 58 nights).
     1  another deck playing: the step the skip leaves from is the last of a bar (15 of 16), and bar 16's first step is the
        very next one scheduled -- on the bar line; the control (v1.501's way: from a bar's first step) is the sixteenth late
     2  the deck alone: the skip is immediate as before (no extra bar of silence), bar 16 follows the step that asked
     3  both reasons skip alike (no ambience at all, and ambience still decoding at bar 10); a deck that is not in its
        prelude never skips
   Fails on v1.501. */
eval(js+`;(function(){
  AC=new Ctx(); djLog=function(){}; clog=function(){}; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const P=(l,v)=>console.log('  '+String(l).padEnd(76)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const base=composeTrack({seed:6101,style:'tech house',camelot:5,bpm:124,energy:5}), other=composeTrack({seed:6102,style:'tech house',camelot:5,bpm:124,energy:5});
  graftPrelude(base,16);
  const run=(withOther,reason,old)=>{
    const d=decks[0]; d.track=base; d.playing=true; d.xGain=1; d.step=0; d.barCache={bar:-1}; d.skipAtBarEnd=false; d.amb=null; transport.bpm=124; transport.running=true;
    const o=decks[1]; o.track=other; o.playing=withOther; o.step=64; o.xGain=withOther?.5:0; state.primary=0;
    AMBIENT.loaded=true; AMBIENT.names=reason==='empty'?[]:['x']; const seq=[];
    const w0=scheduleDeckStep; let t=100;
    for(let k=0;k<16*14&&d.step<16*17;k++){ const before=d.step; try{ scheduleDeckStep(d,t,15/124); }catch(e){} t+=15/124; seq.push([before,d.step]); }
    // the jump: the first pair whose second member is not the first plus one
    const j=seq.find(([a,b])=>b!==a+1);
    return {j,seq};
  };
  console.log('1  another deck playing');
  { const r=run(true,'empty');
    must('1  the skip leaves from the last step of a bar and lands on bar 16', !!r.j&&r.j[0]%16===15&&r.j[1]===256, r.j?('from step '+r.j[0]+' ('+(r.j[0]%16)+' of 16) to '+r.j[1]):'no jump'); 
    const nextAfter=r.seq.findIndex(([a])=>a===256); must('1  bar 16\\'s first step is the next one scheduled', nextAfter>=0&&r.seq[nextAfter-1][0]%16===15, nextAfter>=0?'preceded by step '+r.seq[nextAfter-1][0]:'never scheduled'); }
  console.log('');
  console.log('2  the deck alone');
  { const r=run(false,'empty');
    must('2  the skip is immediate, from the step that asked (a bar\\'s first), to bar 16', !!r.j&&r.j[1]===256&&r.j[0]%16===0&&r.j[0]<4*16, r.j?('from step '+r.j[0]+' to '+r.j[1]):'no jump'); }
  console.log('');
  console.log('3  the other reasons');
  { const r=run(true,'decoding');
    must('3  ambience still decoding at bar 10: on the bar line too', !!r.j&&r.j[0]%16===15&&r.j[0]>=10*16&&r.j[1]===256, r.j?('from step '+r.j[0]+' to '+r.j[1]):'no jump');
    const d=decks[0]; d.track=composeTrack({seed:6103,style:'tech house',camelot:5,bpm:124,energy:5}); d.step=0; d.barCache={bar:-1}; d.skipAtBarEnd=false; decks[1].playing=true; let n=0;
    for(let k=0;k<16*30;k++){ const b=d.step; try{ scheduleDeckStep(d,200+k*.1,15/124); }catch(e){} if(d.step!==b+1) n++; }
    must('3  a record with no prelude never skips', n===0, n+' jumps'); }
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
