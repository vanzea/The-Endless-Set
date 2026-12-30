/* v1.484 -- THE SHOTS THE ARRANGEMENT SHOWS ARE THE SHOTS THAT PLAY.
   Reported, of a deep minimal record with a spoken vocal (TC8, seed 1892558520): "the following song has shots in the
   intro, but I don't hear them". The arrangement's SHOTS lane marked the CHANCES -- a section's first bar (69%) and the
   fourth bar of every eight (14%) -- and the intro's two, bars 4 and 12, had not come up. Nor could the lane have
   shown which would: the draw came from the bar's stream after the gestures and the effects had drawn from it, so the
   same record put its shots on bars 16, 28 and 36 played from its start, and on 28 and 36 coming in through a blend.
   The decision is the record's own now (voxShotAt, voxHypeAt: a stream per bar of its own), the bar's stream is still
   drawn as it was (nothing else in the bar moves), and the lane marks the bars voxShotBars says:
     1  the reported record: no shot in its intro, and the shots it plays are the ones the lane marks;
     2  the same record coming in through a blend plays the same shots (v1.483: a different set);
     3  over records of six styles with a vocal -- the hype on a drop among them, and an opener's quiet prelude with its
        two spoken shots -- every shot played is a marked one, and every marked one is played.
   (Only another voice speaking at the time -- a speech, an acapella throw, the station ID, the other deck's shot -- can
   still hold a marked shot off; none speaks here.)
   v1.485 -- AND AN INTRO GIVES THE VOICE ROOM (by request, of the same record: "for intros (especially this rather empty
   intro) a higher chance on shot would be better. And also maybe increase the chance on spoken word in intros. But not
   to 100%"; asked, the spoken word meant the long speeches):
     1  the reported record's sparse intro now speaks (bar 12), and the lane still marks what it plays;
     4  over 400 records, the fourth bar of eight in an intro fires about 40% of the time, about 60% in a sparse one, and
        14% in the body as before -- often, not always: not every sparse intro speaks;
     5  a speech record speaks in its intro about 60% of the time (it was 25%), never all of them; and an intro's speech
        starts on the record's first bar when the file is there, once. */
require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
const CODE='eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxODkyNTU4NTIwLCJzdHlsZSI6ImRlZXAgbWluaW1hbCIsImJwbSI6MTI0LCJjYW1lbG90Ijo4LCJlbmVyZ3kiOjQsInByb2R1Y2VySWR4IjowLCJwZXJzb25hSWR4IjowLCJzcGVlY2hCb29zdCI6dHJ1ZX0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fSwic291cmNlcyI6eyJ2b3giOnsibmFtZSI6IlZvY2FsIEkgQU0gMiBGZWVkIFlvdXIgU291bCBJbnNwaXJpbmcgV29yZHMud2F2Iiwia2luZCI6InNwb2tlbiIsInJhdGUiOjEsIm1hdGNoZWQiOnRydWV9LCJicmVhayI6bnVsbCwiYW1iaWVuY2UiOiIxMiBDbG9zZSB0byBOYXR1cmUgTXVzaWMgRW5zZW1ibGUsIFBybyBTb3VuZCBFZmZlY3RzIExpYnJhcnkgLSBCaXJkcywgTW9zcXVpdG9lcyBhbmQgQ2FtcGZpcmUud2F2Iiwia2l0Ijp7Im5hbWUiOiJGTEYiLCJwaWNrcyI6eyJraWNrIjoiS2lja3MvRkxGX2tpY2swMS53YXYiLCJoYXQiOiJIYXRzL0ZMRl9oYXRzMDcud2F2IiwiY2xhcCI6IlNuYXJlcy9GTEZfY2xhcDAzLndhdiIsInNuYXJlIjoiU25hcmVzL0ZMRl9zbmFyZTAyLndhdiIsInBlcmMiOiJQZXJjcy9GTEZfcGVyYzA0LndhdiJ9fSwic3BlZWNoIjpudWxsfSwiY29ycHVzIjoiNzhqcyJ9';
global.__REC=JSON.parse(Buffer.from(CODE,'base64').toString('utf8'));

eval(js+`;(async function(){
  AC=new Ctx(); CT=()=>AC.currentTime; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters();
  const voice=()=>({buf:mkBuf(2,44100*6,44100),name:'a spoken phrase.wav',rate:1,kind:'spoken',meta:null});
  const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } } };
  const fresh=()=>{ decks[0]=mkDeck(0); decks[1]=mkDeck(1); state.primary=0; state.inTransition=false; state.queued=null; state.commissioning=false; state.closing=false; state.shotBusyUntil=0; Q.length=0; transport.running=true; };
  /* a record played from its start, its vocal loaded, the bars its shots fall on */
  const playFromTop=(tr,bars)=>{
    fresh(); AC.currentTime+=10; loadDeck(0,tr); const d=decks[0]; d.xGain=1; d.vox=voice();
    d.amb={g:AC.createGain(),mu:AC.createGain(),src:AC.createBufferSource(),name:'a bed'};   // a bed, as the room has one: without it a quiet prelude is cut short at bar 10 (and its shots with it)
    transport.bpm=transport.targetBpm=tr.bpm; transport.nextT=AC.currentTime+.05;
    const at=[]; const PV=playVoxShot; playVoxShot=function(dd,when){ const r=PV.apply(this,arguments); if(state.shotBusyUntil>when+4) at.push(Math.floor(dd.step/16)); return r; };
    try{ for(let k=0;k<200000;k++){ AC.currentTime+=.025; try{ tick(); drain(); }catch(e){} if(k%40===39) fireEnded(); if(d.step>=bars*16) break; } }
    finally{ playVoxShot=PV; transport.running=false; }
    return [...new Set(at)].sort((a,b)=>a-b); };
  const marked=(tr,bars)=>[...voxShotBars(tr)].filter(b=>b<bars).sort((a,b)=>a-b);
  const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);

  console.log('1  the reported record (deep minimal, seed 1892558520)');
  const R=composeTrack({musicRecipe:__REC}), top=playFromTop(R,48), mk=marked(R,48);
  const intro=(()=>{ let acc=0; for(const s of R.sections){ if(s.n==='intro') return [acc,acc+s.b]; acc+=s.b; } return [0,0]; })();
  const inIntro=top.filter(b=>b>=intro[0]&&b<intro[1]);
  must('1  its rather empty intro speaks now, and the lane marks it', inIntro.length>0&&introSparse(R.sections[0],R)&&mk.filter(b=>b>=intro[0]&&b<intro[1]).join()===inIntro.join(), 'a shot on bar '+inIntro.join(' and ')+' of the intro (bars '+intro[0]+'-'+(intro[1]-1)+'; v1.484: none, and v1.483 marked 4 and 12, the chances)');
  must('1  the shots it plays are the ones the lane marks', same(top,mk), 'played '+JSON.stringify(top)+', marked '+JSON.stringify(mk));

  console.log('');
  console.log('2  the same record, coming in through a blend');
  { fresh(); const out=composeTrack({seed:4242,style:'deep minimal',camelot:8,bpm:R.bpm,energy:4});
    AC.currentTime+=10; loadDeck(0,out); const A=decks[0]; A.xGain=1; A.audio.g.gain.setValueAtTime(.9,AC.currentTime);
    transport.bpm=transport.targetBpm=out.bpm; transport.nextT=AC.currentTime+.05; A.step=(out.totalBars-40)*16; state.queued=R;
    const LD=loadDeckBody; loadDeckBody=function(i,t){ const r=LD.apply(this,arguments); if(t===R) decks[i].vox=voice(); return r; };
    const at=[]; const PV=playVoxShot; playVoxShot=function(dd,when){ const r=PV.apply(this,arguments); if(dd.track===R&&state.shotBusyUntil>when+4) at.push(Math.floor(dd.step/16)); return r; };
    try{ for(let k=0;k<200000;k++){ AC.currentTime+=.025; try{ tick(); drain(); }catch(e){} if(k%40===39) fireEnded(); const B=decks.find(x=>x&&x.track===R); if(B&&B.step>=48*16) break; } }
    finally{ loadDeckBody=LD; playVoxShot=PV; transport.running=false; }
    const got=[...new Set(at)].sort((a,b)=>a-b);
    must('2  it plays the same shots (v1.483: 28 and 36, where from its start 16, 28 and 36)', same(got,mk), 'through a blend '+JSON.stringify(got)+', from its start '+JSON.stringify(top)); }

  console.log('');
  console.log('3  records of six styles with a vocal');
  { const rows=[]; let all=0, allMk=0, missed=0, extra=0, hypes=0, prel=0;
    const specs=[['deep minimal',124],['tech house',125],['dub techno',122],['festival EDM',128],['hyperpop',140],['jersey club',140]];
    specs.forEach(([st,bpm],i)=>{ for(let j=0;j<2;j++){
      const t=composeTrack({seed:(i*7919+j*104729+31)>>>0,style:st,camelot:5,bpm,energy:6});
      if(i===0&&j===0){   /* the opener's quiet prelude, as start() adds it: its two spoken shots */
        t.sections.unshift({n:'prelude',b:16,m:{k:0,h:0,o:0,c:0,p:0,bs:0,ch:0},e:1,f:.4}); t.totalBars+=16;
        t.bounds=[]; let acc=0; t.sections.forEach((sc,k)=>{ if(k>0) t.bounds.push({bar:acc,from:t.sections[k-1],to:sc}); acc+=sc.b; }); }
      const B=Math.min(t.totalBars-1,72), got=playFromTop(t,B), m=marked(t,B);
      all+=got.length; allMk+=m.length; missed+=m.filter(b=>!got.includes(b)).length; extra+=got.filter(b=>!m.includes(b)).length;
      if(t.hype) hypes+=got.filter(b=>t.bounds&&t.bounds.some(x=>x.bar===b&&x.to.e>x.from.e&&(x.to.n.indexOf('peak')===0||x.to.n==='chorus'))&&voxHypeAt(t,b)).length;
      if(i===0&&j===0) prel=got.filter(b=>b===2||b===9).length;
      rows.push(st+' '+(same(got,m)?'ok':'played '+JSON.stringify(got)+' marked '+JSON.stringify(m))); } });
    must('3  every shot played is a marked one, every marked one is played', missed===0&&extra===0&&all>0, all+' shots over '+rows.length+' records, '+allMk+' marked'+(missed||extra?' -- '+rows.filter(r=>!/ ok$/.test(r)).join('; '):''));
    must('3  the hype on a drop among them', hypes>0, hypes+' on drops');
    must('3  and the quiet prelude speaks on its bars 2 and 9', prel===2, prel+' of 2'); }

  console.log('');
  console.log('4  the intro gives the voice room (v1.485)');
  { let iS=0,iSn=0,iN=0,iNn=0,bo=0,bon=0,sparseIntros=0,silentSparse=0;
    for(let i=0;i<400;i++){ const st=STYLE_NAMES[i%STYLE_NAMES.length]; let t=null; try{ t=composeTrack({seed:(i*2654435761+17)>>>0,style:st,camelot:5,bpm:124,energy:3+(i%5)}); }catch(e){ continue; } if(!t) continue;
      let acc=0, any=false, sparse=false;
      for(const sc of t.sections){ for(let b=acc;b<acc+sc.b;b++){ if(!(b>0)||b%8!==4) continue;
          const sec=sectionAt(t,b), prev=sectionAt(t,b-1); if(sec.n!==prev.n) continue;   // a section's first bar has its own chance
          const hit=voxShotAt(t,b);
          if(sec.n==='intro'){ if(introSparse(sec,t)){ iSn++; if(hit) iS++; sparse=true; } else { iNn++; if(hit) iN++; } if(hit) any=true; }
          else { bon++; if(hit) bo++; } }
        acc+=sc.b; }
      if(sparse){ sparseIntros++; if(!any) silentSparse++; } }
    const pc=(a,n)=>n?(100*a/n).toFixed(0)+'%':'-';
    must('4  in a sparse intro the fourth bar of eight fires about 60% of the time', iSn>100&&Math.abs(iS/iSn-.6)<.08, pc(iS,iSn)+' of '+iSn+' bars');
    must('4  in any other intro about 40%', iNn>40&&Math.abs(iN/iNn-.4)<.1, pc(iN,iNn)+' of '+iNn+' bars');
    must('4  and in the body 14%, as before', bon>500&&Math.abs(bo/bon-.14)<.03, pc(bo,bon)+' of '+bon+' bars');
    must('4  often, not always: some sparse intros stay silent', silentSparse>0&&silentSparse<sparseIntros, silentSparse+' of '+sparseIntros+' sparse intros have no shot of their own'); }

  console.log('');
  console.log('5  a speech record speaks in its intro more often (v1.485)');
  { let n=0, intro=0; const other={};
    for(let i=0;i<600&&n<150;i++){ let t=null; try{ t=composeTrack({seed:(i*2654435761+23)>>>0,style:STYLE_NAMES[i%STYLE_NAMES.length],camelot:8,bpm:124,energy:4,speechBoost:true}); }catch(e){ continue; }
      if(!t||!t.speech) continue; n++; const s2=t.speech.secs[1]; if(s2==='intro') intro++; else other[s2]=(other[s2]||0)+1; }
    must('5  about 60% of speech records speak in the intro, not all', n>=100&&Math.abs(intro/n-.6)<.1&&intro<n, intro+' of '+n+' (v1.484: one in four); the rest '+JSON.stringify(other));
    /* through the scheduler: an intro speech, the file there before the record begins */
    let t=null; for(let i=0;i<600&&!t;i++){ let c=null; try{ c=composeTrack({seed:(i*2654435761+29)>>>0,style:'deep minimal',camelot:8,bpm:124,energy:4,speechBoost:true}); }catch(e){ continue; } if(c&&c.speech&&c.speech.secs.includes('intro')&&c.sections[0].n==='intro') t=c; }
    fresh(); AC.currentTime+=10; const FS=fetchSampleBuffer; const PS=playSpeechSection; const got=[];
    SPEECH.loaded=true; SPEECH.files=['an address.wav']; fetchSampleBuffer=(lib,name)=>Promise.resolve(lib===SPEECH?mkBuf(2,44100*300,44100):null);
    playSpeechSection=function(dd,when,bars){ got.push({bar:Math.floor(dd.step/16),when,bars}); return PS.apply(this,arguments); };
    try{ loadDeck(0,t); await new Promise(r=>Promise.resolve().then(r)); await null; await null; const d=decks[0]; d.xGain=1; d.amb={g:AC.createGain(),mu:AC.createGain(),src:AC.createBufferSource(),name:'a bed'};
      transport.bpm=transport.targetBpm=t.bpm; transport.nextT=AC.currentTime+.05; const t0=transport.nextT;
      for(let k=0;k<4000;k++){ AC.currentTime+=.025; try{ tick(); drain(); }catch(e){} if(k%40===39) fireEnded(); if(d.step>=20*16) break; }
      const first=got[0];
      must('5  an intro speech starts on the record\u2019s first bar, once', !!d.speech&&got.length>=1&&first.bar===0&&Math.abs(first.when-t0)<.03&&first.bars===t.sections[0].b&&got.filter(x=>x.bar<t.sections[0].b).length===1,
           got.length?('at bar '+first.bar+', '+first.bars+' bars, '+got.filter(x=>x.bar<t.sections[0].b).length+' start in the intro'):'never (v1.484: only if the file arrived after the record had begun)'); }
    finally{ fetchSampleBuffer=FS; playSpeechSection=PS; SPEECH.loaded=false; SPEECH.files=[]; transport.running=false; } }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  THREW '+(e&&e.stack||e)); process.exit(1); });`);
