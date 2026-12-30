require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.408 -- the recorder tap, corrected against a real browser.

   v1.406 inferred lost audio from gaps between consecutive `playbackTime`
   values: a block the main thread is too busy to take is a block that never
   arrives. Measured in Chromium 141 that reasoning is simply wrong. With the
   main thread blocked solid for three seconds, the ScriptProcessor tap still
   delivered every block -- 442,368 frames against an audio clock expecting
   442,624 -- while the playbackTime detector announced 2.97 seconds dropped.
   It queues; it does not discard. A warning that cries wolf is worse than no
   warning at all, because the one time it is real nobody will believe it.

   So the measure is frames delivered against elapsed audio time, which is
   what was verified accurate in the browser, and it works the same for either
   tap. Same 250-ms-in-400 load, after the correction: both taps silent.

   It also means item 3.4's premise -- "a stall over 85 ms loses audio
   silently" -- did not reproduce. The worklet is still the right structure:
   it does not depend on the main thread at all, and ScriptProcessor is
   deprecated. But it is an improvement in robustness, not a rescue from
   ongoing data loss, and the changelog says so. */
eval(js+`;(function(){
  AC=new Ctx(); AC.sampleRate=44100;
  global.LOG=[]; djLog=function(m){LOG.push(String(m));}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(48)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const BLK=4096, RATE=44100;
  const mk=()=>({blocks:0,frames:0,t0:null,tEnd:null,kind:'script'});
  let clock=0; NOW=()=>clock;

  console.log('a tap that keeps up says nothing');
  const good=mk();
  for(let i=0;i<80;i++){ clock=i*BLK/RATE; tapNote(good,BLK); }
  P('blocks delivered',good.blocks); P('frames',good.frames);
  must('nothing is reported', tapReport(good)==='', JSON.stringify(tapReport(good)));

  console.log('');
  console.log('and neither does one that is merely BEHIND');
  /* The case that mattered: every block arrives, just late and bunched. The
     frames are all there, so there is nothing to report -- this is precisely
     what v1.406 got wrong. */
  const late=mk();
  for(let i=0;i<80;i++){ clock=(i<40?i*BLK/RATE:(40*BLK/RATE)+(i-40)*BLK/RATE*0.2); tapNote(late,BLK); }
  must('a bunched delivery is not a loss', tapReport(late)==='', JSON.stringify(tapReport(late)));

  console.log('');
  console.log('real loss, though, is real');
  const lost=mk();
  for(let i=0;i<80;i++){ clock=i*BLK/RATE; if(i>=30&&i<50) continue; tapNote(lost,BLK); }
  must('twenty missing blocks are reported', /dropped/.test(tapReport(lost)), tapReport(lost).replace(/<[^>]*>/g,'').trim().slice(0,70));
  /* Within one block of the truth, not exactly it: the first block's frames are counted at t0, before any time
     has elapsed to compare them against, so the measure runs one block light by construction. Twenty blocks
     missing reads as nineteen. That is a known, bounded offset, and the tolerance above is sized around it --
     asserting the exact figure would be asserting the offset does not exist. */
  const shown=parseFloat((tapReport(lost).match(/([0-9.]+) s of audio/)||[])[1]);
  const truth=20*BLK/RATE, slop=BLK/RATE;
  /* slop + 0.02 because the reported figure is read back off a two-decimal string: the underlying numbers
     differ by exactly 4096 frames -- one block -- and the rest is the rounding in the message. */
  must('and measured, to within one block', Math.abs(shown-truth)<=slop+0.02,
       shown.toFixed(2)+' s reported vs '+truth.toFixed(2)+' s missing (one block = '+slop.toFixed(3)+' s)');

  console.log('');
  console.log('a little slack, so the last partial block is not a fault');
  const edge=mk();
  for(let i=0;i<80;i++){ clock=i*BLK/RATE; if(i===40||i===41) continue; tapNote(edge,BLK); }
  must('two missing blocks stay under the tolerance', tapReport(edge)==='', 'three blocks of slack');

  console.log('');
  console.log('the shape of it, asked of the code that runs (v1.455; these were read out of the source)');
  (async()=>{
    initAudio();
    /* the fallback tap: hand it a block whose playbackTime counts its readers */
    const tapS=await mkTapBest(); let ptReads=0; const blk=new Float32Array(4096).fill(.25);
    tapS.node.onaudioprocess({inputBuffer:{length:4096,getChannelData:()=>blk},get playbackTime(){ ptReads++; return clock; }});
    must('the playbackTime detector is gone', ptReads===0&&typeof tapWatch==='undefined', ptReads+' reads of playbackTime per block; it reported 2.97 s of loss that never happened');
    must('the ScriptProcessor is still the fallback', tapS.kind==='script', 'with no AudioWorklet the tap is a '+tapS.kind);
    /* the worklet processor, run in a stand-in for its own global scope */
    const REG={}; class AWP{ constructor(){ this.port={posted:[],postMessage(m,tr){ this.posted.push({m,tr}); },onmessage:null}; } }
    (new Function('AudioWorkletProcessor','registerProcessor','sampleRate',RECORD_TAP_PROCESSOR))(AWP,(n,c)=>{ REG[n]=c; },44100);
    const C=REG['endless-record-tap-1407'];
    must('there is a recorder AudioWorkletProcessor', typeof C==='function'&&C.prototype instanceof AWP, Object.keys(REG).join(', ')||'nothing registered');
    if(C){ const pr=new C({processorOptions:{block:512}}), q=[[new Float32Array(128).fill(.5),new Float32Array(128).fill(-.5)]];
      for(let n=0;n<3;n++) pr.process(q); const early=pr.port.posted.length; pr.process(q); const one=pr.port.posted.length;
      must('it buffers before posting, not every quantum', early===0&&one===1&&pr.port.posted[0].m.l.length===512, early+' posts after three quanta, '+one+' when the 512-frame block fills');
      const m0=pr.port.posted[0];
      must('it transfers the buffers instead of copying', !!(m0&&m0.tr&&m0.tr.length===2&&m0.tr[0]===m0.m.l.buffer&&m0.tr[1]===m0.m.r.buffer), 'the two channel buffers ride the post as transferables');
      pr.process(q); pr.port.onmessage({data:'dispose'});
      const last=pr.port.posted[pr.port.posted.length-1], alive=pr.process(q);
      must('disposing flushes what is still buffered', pr.port.posted.length===2&&last.m.l.length===128&&alive===false, 'the 128 frames left go out, and then it stops'); }
    /* the two recorders */
    let asked=0; const mtb=mkTapBest; mkTapBest=async function(){ asked++; return mtb.apply(this,arguments); };
    const btn={style:{},textContent:''};
    await startQuick(btn); const Rq=rec;
    const L9=new Float32Array(4096).fill(.1), R9=new Float32Array(4096).fill(-.1);
    if(Rq&&Rq.tap&&Rq.tap.onblock){ Rq.tap.onblock(L9,R9); Rq.tap.onblock(L9,R9); }
    const conv=!!(Rq&&Rq.chunks.length===2&&Rq.chunks.every(c=>c&&c.length===4096*6)&&Rq.frames===8192);
    must('the quick recorder converts as it goes', conv, Rq?Rq.chunks.length+' chunks of '+((Rq.chunks[0]||[]).length)+' bytes (24-bit stereo), '+Rq.frames+' frames, held as it arrives':'it did not start');
    rec=null;
    const sdp=window.showDirectoryPicker; window.showDirectoryPicker=async()=>({getFileHandle:async()=>{ throw new Error('the disk is full'); }});
    try{ await startSeg(btn); }catch(e){}
    window.showDirectoryPicker=sdp; mkTapBest=mtb;
    must('both recorders take their tap from mkTapBest', asked===2, asked+' taps asked for by the quick and the segmented recorder');
    must('and the segmented one publishes nothing it could not start', rec===null, 'a first file that fails leaves no recorder behind');
    console.log('');
    console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
    process.exit(bad?1:0);
  })().catch(e=>{ console.log('  FAIL  the recorder checks threw: '+(e&&e.stack||e)); process.exit(1); });
})();`);
