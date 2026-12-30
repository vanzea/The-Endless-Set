require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  // capture the bytes exportMidi writes
  let blobBytes=null;
  /* capture at createObjectURL rather than by replacing Blob: node has a
     real Blob and reassigning the global does not always win, so the
     bytes were arriving in a Blob nobody was watching (v1.368) */
  global.URL={createObjectURL:(b0)=>{ try{ blobBytes=(b0&&b0.__parts)?b0.__parts[0]:blobBytes; }catch(e){} return "blob:x"; },
              revokeObjectURL:()=>{}};
  const RealBlob=global.Blob;
  global.Blob=function(parts,opts){ const o=new RealBlob(parts||[],opts||{}); o.__parts=parts; blobBytes=parts&&parts[0]; return o; };
  const tr=composeTrack({seed:12345,camelot:5,bpm:120,energy:6,style:'trance'});
  /* THERE ARE TWO MIDI WRITERS NOW (v1.368). exportMidi is wrapped: a track
     carrying a music recipe -- which is every track -- is routed to
     musicExportPerformance, which writes the PERFORMED event list through
     musicMidi instead of the planner's symbolic lanes. So this suite was
     guarding a writer that no longer runs on the normal path. It checks
     both: the symbolic one by taking the recipe off the track, and the
     performed one directly, since that is the file people actually get. */
  try{ exportMidi(Object.assign({},tr,{music:null})); }catch(e){ console.log('exportMidi threw: '+e.message); }
  // parse the MTrk and pull note events per (channel,pitch)
  const b=blobBytes; let i=0;
  const find=(sig)=>{ for(let k=0;k<b.length-3;k++) if(b[k]===sig[0]&&b[k+1]===sig[1]&&b[k+2]===sig[2]&&b[k+3]===sig[3]) return k; return -1; };
  let p=find([0x4D,0x54,0x72,0x6B]);
  const len=(b[p+4]<<24)|(b[p+5]<<16)|(b[p+6]<<8)|b[p+7];
  i=p+8; const end=i+len;
  let t=0, run=0; const evs=[];
  const vlq=()=>{ let v=0,c; do{ c=b[i++]; v=(v<<7)|(c&127); }while(c&128); return v; };
  while(i<end){
    t+=vlq();
    let st=b[i];
    if(st&0x80){ run=st; i++; } else st=run;
    if(st===0xFF){ const ty=b[i++]; const l=vlq(); i+=l; if(ty===0x2F) break; continue; }
    const d1=b[i++], d2=(st&0xF0)===0xC0||(st&0xF0)===0xD0?0:b[i++];
    evs.push({t,st,ch:st&0x0F,p:d1,v:d2,on:(st&0xF0)===0x90&&d2>0});
  }
  console.log('exported '+evs.length+' note events');
  // 1. every note-on is closed exactly once, and never by an event before it
  const openAt={}; let dangling=0, doubleOff=0, orphanOff=0;
  evs.forEach(e=>{ const k=e.ch+':'+e.p;
    if(e.on){ if(openAt[k]!=null) dangling++; openAt[k]=e.t; }
    else { if(openAt[k]==null) orphanOff++; else delete openAt[k]; } });
  dangling+=Object.keys(openAt).length;
  console.log('B1  note-ons still open at the end of the file : '+Object.keys(openAt).length);
  console.log('B2  a note-on arriving while the same pitch is already sounding : '+(dangling-Object.keys(openAt).length));
  console.log('B3  note-offs with no matching note-on (the stale-off signature) : '+orphanOff);
  // 4. ordering at a shared tick
  let bad=0;
  for(let k=1;k<evs.length;k++) if(evs[k].t===evs[k-1].t&&evs[k-1].on&&!evs[k].on&&evs[k-1].p===evs[k].p&&evs[k-1].ch===evs[k].ch) bad++;
  console.log('B4  a note-on ordered before its own off at the same tick : '+bad);
  // 5. every note keeps its intended length: no note shorter than 3 ticks
  const st2={}; let short=0, shortest=1e9;
  evs.forEach(e=>{ const k=e.ch+':'+e.p; if(e.on) st2[k]=e.t; else if(st2[k]!=null){ const d=e.t-st2[k]; if(d<3) short++; shortest=Math.min(shortest,d); delete st2[k]; } });
  console.log('B5  notes shorter than the 3-tick floor : '+short+'   (shortest note '+shortest+' ticks)');
  /* ---------- the writer people actually get ---------- */
  console.log('');
  console.log('B6  the performed writer (musicMidi), which exportMidi now routes to');
  const evsPerf=[{lane:'bass',time:.2,duration:.4,velocity:.8,notes:[40]},
             {lane:'chd', time:.2,duration:.8,velocity:.7,notes:[60,63,67]},
             {lane:'kick',time:.2,duration:.1,velocity:1,  notes:[36]},
             {lane:'bass',time:.6,duration:.4,velocity:.8,notes:[40]}];
  const mm=musicMidi(evsPerf,120);
  const asc=a=>Array.from(a).map(c=>String.fromCharCode(c)).join('');
  const hdr=asc(mm.slice(0,4)), trk=asc(mm.slice(14,18));
  console.log('      header chunk : '+hdr+(hdr==='MThd'?'   ok':'   WRONG'));
  console.log('      track chunk  : '+trk+(trk==='MTrk'?'   ok':'   WRONG  -- no DAW will open this file'));
  if(hdr!=='MThd'||trk!=='MTrk') process.exitCode=1;
  /* Walked properly rather than scanned: a delta time of 384 ticks encodes
     as 0x83 0x00, and 0x83 reads exactly like a note-off status byte if you
     go looking for status bytes without tracking where you are. */
  let j2=22, tt=0, ons=0, offs=0, open2={}, retrig=0, orphan=0;
  const vlq2=()=>{ let v=0,c; do{ c=mm[j2++]; v=(v<<7)|(c&127); }while(c&128); return v; };
  while(j2<mm.length){
    tt+=vlq2(); const st=mm[j2];
    if(st===255){ j2++; const ty=mm[j2++], ln=vlq2(); j2+=ln; if(ty===47) break; continue; }
    const cmd=st&0xF0, ch=st&0x0F; j2++;
    const p1=mm[j2++], p2=mm[j2++], key=ch+':'+p1;
    if(cmd===0x90&&p2>0){ ons++; if(open2[key]) retrig++; open2[key]=tt; }
    else if(cmd===0x80||(cmd===0x90&&p2===0)){ offs++; if(!open2[key]) orphan++; delete open2[key]; }
  }
  const left=Object.keys(open2).length;
  console.log('      note-ons / note-offs                      : '+ons+' / '+offs);
  console.log('      still open at the end of the file         : '+left);
  console.log('      retriggered while sounding / stale offs   : '+retrig+' / '+orphan);
  if(!ons||ons!==offs||left||retrig||orphan) process.exitCode=1;
  process.exit(process.exitCode||0);
})();`);
