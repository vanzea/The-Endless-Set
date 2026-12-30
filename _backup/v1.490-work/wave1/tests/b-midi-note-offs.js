require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* THE MIDI WRITERS CLOSE EVERY NOTE ONCE, AND NEVER WITH ANOTHER NOTE'S OFF (v1.283, v1.306, v1.368; v1.490).
   MIDI has no note identity: a pitch struck again while it still sounds writes on, on, off, off, and the first off --
   the earlier note's -- releases the later one early. The symbolic writer (exportMidi) has kept one pending off per
   channel and pitch, and moved it, since v1.306. The performed writer (musicMidi), which every record with a music
   recipe exports through, did not (review-v1.488.md, N5): through the scheduler, 20.6% of pitched notes over 106
   records were released early, 29,165 by a stale off. And this suite printed its counts without asserting them
   (N8): it said "a note-on arriving while the same pitch is already sounding : 12" and exited 0.
     B1-B5  the symbolic writer: nothing left open, no retrigger while sounding, no stale off, no on before its own off
            on a shared tick, no note under the 3-tick floor;
     B6     the performed writer's chunks are MThd and MTrk, and a plain four-event file closes every note once;
     B7     the performed writer, a pitch struck again while it sounds: on, off, on, off -- the first released one tick
            before the second onset, the second held to its own end -- and a pitch struck twice on one tick is one note,
            held to the later end (fails on v1.489);
     B8     the performed writer on real records, through the scheduler (planOnly): the same pitch IS struck again
            while it sounds (the control), and no note-on is followed by another on, or released by a stale off
            (fails on v1.489). */
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  /* capture the bytes exportMidi writes: at createObjectURL rather than by replacing Blob -- node has a real Blob and
     reassigning the global does not always win (v1.368) */
  let blobBytes=null;
  global.URL={createObjectURL:(b0)=>{ try{ blobBytes=(b0&&b0.__parts)?b0.__parts[0]:blobBytes; }catch(e){} return "blob:x"; },
              revokeObjectURL:()=>{}};
  const RealBlob=global.Blob;
  global.Blob=function(parts,opts){ const o=new RealBlob(parts||[],opts||{}); o.__parts=parts; blobBytes=parts&&parts[0]; return o; };
  const tr=composeTrack({seed:12345,camelot:5,bpm:120,energy:6,style:'trance'});
  /* TWO MIDI WRITERS (v1.368): a record with a music recipe -- every record -- is routed to musicExportPerformance and
     musicMidi; the symbolic one is reached by taking the recipe off the track */
  try{ exportMidi(Object.assign({},tr,{music:null})); }catch(e){ console.log('exportMidi threw: '+e.message); }
  /* a file's note events, walked (a delta of 384 ticks is 0x83 0x00, and 0x83 reads like a status byte to a scan) */
  const walk=b=>{ let p=-1; for(let k=0;k<b.length-3;k++) if(b[k]===0x4D&&b[k+1]===0x54&&b[k+2]===0x72&&b[k+3]===0x6B){ p=k; break; }
    const len=(b[p+4]<<24)|(b[p+5]<<16)|(b[p+6]<<8)|b[p+7]; let i=p+8, t=0, run=0; const end=i+len, evs=[];
    const vlq=()=>{ let v=0,c; do{ c=b[i++]; v=(v<<7)|(c&127); }while(c&128); return v; };
    while(i<end){ t+=vlq(); let st=b[i]; if(st&0x80){ run=st; i++; } else st=run;
      if(st===0xFF){ const ty=b[i++]; const l=vlq(); i+=l; if(ty===0x2F) break; continue; }
      const d1=b[i++], d2=(st&0xF0)===0xC0||(st&0xF0)===0xD0?0:b[i++];
      evs.push({t,ch:st&0x0F,p:d1,v:d2,on:(st&0xF0)===0x90&&d2>0}); }
    return evs; };
  /* what a synth hears: open notes, a retrigger while sounding, an off with nothing open, and each note's length */
  const audit=evs=>{ const open={}; let retrig=0, orphan=0, sameTick=0, short=0, shortest=1e9; const lens=[];
    evs.forEach((e,k)=>{ const key=e.ch+':'+e.p;
      if(e.on){ if(open[key]!=null) retrig++; open[key]=e.t; }
      else { if(open[key]==null) orphan++; else { const d=e.t-open[key]; lens.push(d); if(d<3) short++; shortest=Math.min(shortest,d); delete open[key]; } }
      if(k&&e.t===evs[k-1].t&&evs[k-1].on&&!e.on&&evs[k-1].p===e.p&&evs[k-1].ch===e.ch) sameTick++; });
    return {left:Object.keys(open).length,retrig,orphan,sameTick,short,shortest,lens}; };

  console.log('the symbolic writer (exportMidi without a recipe)');
  { const evs=walk(blobBytes), A=audit(evs);
    P('note events', evs.length);
    must('B1  no note-on is still open at the end of the file', evs.length>1000&&A.left===0, A.left);
    must('B2  no note-on arrives while the same pitch is already sounding', A.retrig===0, A.retrig);
    must('B3  no note-off without a matching note-on (the stale-off signature)', A.orphan===0, A.orphan);
    must('B4  no note-on ordered before its own off on a shared tick', A.sameTick===0, A.sameTick);
    must('B5  no note under the 3-tick floor', A.short===0, A.short+'   (shortest note '+A.shortest+' ticks)'); }

  console.log('');
  console.log('the performed writer (musicMidi), which exportMidi routes every recipe to');
  const ppq=480, tps=120/60*ppq;
  { const mm=musicMidi([{lane:'bass',time:.2,duration:.4,velocity:.8,notes:[40]},{lane:'chd',time:.2,duration:.8,velocity:.7,notes:[60,63,67]},
                        {lane:'kick',time:.2,duration:.1,velocity:1,notes:[36]},{lane:'bass',time:.6,duration:.4,velocity:.8,notes:[40]}],120);
    const asc=a=>Array.from(a).map(c=>String.fromCharCode(c)).join('');
    const hdr=asc(mm.slice(0,4)), trk=asc(mm.slice(14,18));
    must('B6  the header chunk is MThd and the track chunk MTrk', hdr==='MThd'&&trk==='MTrk', hdr+' / '+trk+' (v1.367: MTrr -- no DAW opened it)');
    const evs=walk(mm), A=audit(evs), ons=evs.filter(e=>e.on).length;
    must('B6  every note of a plain file closed once', ons===6&&evs.length===12&&A.left===0&&A.retrig===0&&A.orphan===0, ons+' on, '+(evs.length-ons)+' off'); }
  { /* a chord note held 2 s, struck again 0.8 s in and held 2 s more; and one pitch struck twice on one tick */
    const mm=musicMidi([{lane:'chd',time:.2,duration:2,velocity:.7,notes:[60]},{lane:'chd',time:1,duration:2,velocity:.7,notes:[60]},
                        {lane:'pad',time:.5,duration:1,velocity:.6,notes:[48]},{lane:'pad',time:.5,duration:1.5,velocity:.6,notes:[48]}],120);
    const evs=walk(mm), A=audit(evs), c60=evs.filter(e=>e.p===60).map(e=>(e.on?'on@':'off@')+e.t), c48=evs.filter(e=>e.p===48).map(e=>(e.on?'on@':'off@')+e.t);
    const on2=Math.round(.9*tps), end2=Math.round(2.9*tps), end48=Math.round(1.9*tps);
    must('B7  a pitch struck again while it sounds: on, off, on, off', c60.join(' ')===['on@'+Math.round(.1*tps),'off@'+(on2-1),'on@'+on2,'off@'+end2].join(' '), c60.join(' ')+' (v1.489: on, on, off, off -- the second note released at the first note\\u2019s end)');
    must('B7  ... the second held to its own end', A.lens.indexOf(end2-on2)>=0, (end2-on2)+' ticks wanted; lengths '+A.lens.join(', '));
    must('B7  one pitch struck twice on one tick is one note, to the later end', c48.join(' ')===['on@'+Math.round(.4*tps),'off@'+end48].join(' '), c48.join(' '));
    must('B7  and nothing is retriggered or released by another note\\u2019s off', A.retrig===0&&A.orphan===0&&A.left===0, A.retrig+' retrigger(s), '+A.orphan+' stale off(s)'); }

  console.log('');
  console.log('B8  the performed writer on real records, through the scheduler');
  { let overl=0, notes=0, retrig=0, orphan=0, left=0, recs=0, files=0;
    for(const [st,seed] of [['night bus',91],['hypnotic techno',92],['ambient techno',93],['amapiano',94],['progressive rave',95]]){
      const S=STYLES[st], t=composeTrack({seed,style:st,camelot:5,bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:6});
      const R=await musicRenderJob({track:musicClone(t),startBar:0,bars:Math.min(1024,t.totalBars),planOnly:true,mix:musicClone(MIX)}); recs++;
      /* the control: the same pitch on one lane struck while it still sounds, in the events themselves */
      const by={}; for(const e of R.events){ if(!e.notes||!e.notes.length||/^(kick|hat|oh|clap|snr|hcl|perc|prc2|prc3|tom|ride)$/.test(e.lane)) continue;
        for(const n of e.notes){ const k=e.lane+':'+Math.round(n); (by[k]||(by[k]=[])).push([e.time,e.time+e.duration]); notes++; } }
      for(const k in by){ const L=by[k].sort((a,b)=>a[0]-b[0]); for(let i=1;i<L.length;i++) if(L[i][0]>L[i-1][0]&&L[i][0]<L[i-1][1]-1e-6) overl++; }
      const A=audit(walk(musicMidi(R.events,t.bpm))); files++; retrig+=A.retrig; orphan+=A.orphan; left+=A.left; }
    must('B8  (control) the records strike a sounding pitch again', overl>100, overl+' times in '+notes+' pitched notes of '+recs+' records');
    must('B8  every note-on owns one off: none retriggered, none released by a stale off', files===recs&&retrig===0&&orphan===0&&left===0, retrig+' retrigger(s), '+orphan+' stale off(s), '+left+' left open (v1.489: thousands -- 20.6% of pitched notes released early over 106 records)'); }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
