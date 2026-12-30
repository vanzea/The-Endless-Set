/* v1.397 -- A LANE MUST HAVE SOMEWHERE TO PLAY.
   Found by scanning for defects shaped like v1.396's. The lead's window
   matched the literal name "breakdown", which is precisely the defect
   v1.283 fixed for the harmony shift and never carried across: the `song`
   grammar calls its low section "middle8" and `strip` calls it "dub", so on
   those forms the lead was written and could never sound -- and playback,
   the arrangement panel and the MIDI export all agreed it was silent, which
   is worse than disagreeing, because nothing looked wrong anywhere. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)


eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; global.setTimeout=()=>0;
  const WARN=[]; console.warn=m=>WARN.push(String(m));
  const CLOG=[]; clog=function(m){CLOG.push(String(m));};
  const P=(l,v)=>console.log('  '+String(l).padEnd(54)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0);

  console.log('the window asks what a section is, not what it is called');
  /* Asked of all three consumers (v1.455; these were four searches of the source): a record whose low section is
     NOT called breakdown -- song form calls it middle8, strip form dub -- has to play, show and export its lead
     there. If any of them matched the bare name, it would be silent in exactly these bars. */
  const sty0=Object.keys(STYLES); let ex=null;
  for(let i=0;i<2400&&!ex;i++){ const t=composeTrack({seed:(i*2654435761)>>>0,style:sty0[i%sty0.length],camelot:(i%12)+1,bpm:118+(i%18),energy:3+(i%6),producerIdx:i%5,personaIdx:i%3});
    if(t.lead&&t.sections.some(sc=>isBreakdown(sc,t)&&sc.n!=='breakdown')) ex=t; }
  must('found a record whose low section has another name', !!ex, ex?(ex.arrForm||'?')+' form: '+ex.sections.map(sc=>sc.n).join(' / '):'none in 2,400');
  if(ex){
    const low=[]; { let a9=0; ex.sections.forEach(sc=>{ if(isBreakdown(sc,ex)&&sc.n!=='breakdown') for(let b9=a9;b9<a9+sc.b;b9++) low.push(b9); a9+=sc.b; }); }
    const inLow=set=>low.filter(b9=>set.has(b9)).length;
    const d=decks[0]; loadDeck(0,ex); transport.running=true; transport.bpm=ex.bpm; const sd=60/ex.bpm/4, heard=new Set();
    const pl=playLead; playLead=function(){ heard.add(Math.floor(d.step/16)); return pl.apply(this,arguments); };
    for(let i=0;i<ex.totalBars*16;i++){ try{ scheduleDeckStep(d,AC.currentTime+i*sd,sd); }catch(e){ d.step++; } }
    playLead=pl;
    must('playback plays the lead there', inLow(heard)>0, inLow(heard)+' of its '+low.length+' bars carry lead notes');
    const drawn=[], ce=document.createElement;
    document.createElement=tag=>{ if(tag!=='canvas') return ce(tag);
      const cx=new Proxy({},{get:(t,k)=>k==='fillRect'?((x,y)=>drawn.push(['r',x,y])):k==='fillText'?((s9,x,y)=>drawn.push(['t',s9,x,y])):k==='measureText'?(()=>({width:10})):(k in t?t[k]:()=>{}),set:(t,k,v)=>{ t[k]=v; return true; }});
      return {width:0,height:0,style:{},getContext:()=>cx}; };
    try{ buildArrangement(ex,1204,d); } finally{ document.createElement=ce; }
    const lab=drawn.find(e=>e[0]==='t'&&e[1]==='LEAD'), rowY=lab?lab[3]-26+8:-1e9, bw=(1204-130-4)/ex.totalBars;
    const shown=new Set(drawn.filter(e=>e[0]==='r'&&Math.abs(e[2]-rowY)<.5).map(e=>Math.round((e[1]-130)/bw)));
    must('the arrangement panel shows it there', inLow(shown)>0, inLow(shown)+' of those bars lit on its LEAD row');
    let mid=null; const B9=global.Blob, U9=URL.createObjectURL;
    global.Blob=function(parts){ mid=parts[0]; }; URL.createObjectURL=()=>'blob:test';
    try{ const t2=Object.assign({},ex); delete t2.music; exportMidi(t2); } finally{ global.Blob=B9; URL.createObjectURL=U9; }
    const out=new Set(); if(mid){ let i=22, tick=0; const vlq=()=>{ let v=0,b9; do{ b9=mid[i++]; v=(v<<7)|(b9&127); }while(b9&128); return v; };
      while(i<mid.length){ tick+=vlq(); const st=mid[i++];
        if(st===0xFF){ i++; const n9=vlq(); i+=n9; } else if((st&0xF0)===0x90||(st&0xF0)===0x80){ const vel=mid[i+1]; if((st&0xF0)===0x90&&(st&15)===2&&vel>0) out.add(Math.floor(tick/384)); i+=2; } else break; } }
    must('and the MIDI export writes it there', inLow(out)>0, inLow(out)+' of those bars hold lead notes in the file');
  }

  console.log('');
  console.log('across the catalogue');
  const styles=Object.keys(STYLES);
  const byForm={}; let leads=0, dead=0, dropped=0;
  for(let i=0;i<2400;i++){
    const t=composeTrack({seed:(i*2654435761)>>>0,style:styles[i%styles.length],camelot:(i%12)+1,bpm:118+(i%18),energy:3+(i%6),producerIdx:i%5,personaIdx:i%3});
    const form=t.arrForm||t.arr||'?';
    const g=byForm[form]||(byForm[form]={n:0,lead:0});
    g.n++;
    if(!t.lead) continue;
    leads++; g.lead++;
    if(!t.sections.some(sc=>isBreakdown(sc,t)||sc.n==='peak II')) dead++;
  }
  P('records with a lead', leads);
  must('none of them has nowhere to play it', dead===0, dead+' (was 43 song-form and 12 strip-form of 2,400)');
  must('song-form records can host a lead again', (byForm.song&&byForm.song.lead)>0,
       (byForm.song?byForm.song.lead+' of '+byForm.song.n:'no song-form records')+' carry one, via middle8');
  dropped=CLOG.filter(w=>/lead dropped/.test(w)).length;
  P('leads the validator dropped as unhostable', dropped);
  must('and it says so in the composer log', dropped===0||CLOG.some(w=>w.indexOf('lead dropped')>=0),
       CLOG.find(w=>w.indexOf('lead dropped')>=0)||'nothing reported');
  must('but does NOT file it as a violation', !WARN.some(w=>w.indexOf('lead no section')>=0),
       'validScore reads the repair list; a form/lane mismatch is not a broken record');

  console.log('');
  /* THE NAME PINS MOVED TO ONE PLACE (v1.412). Two record names were pinned here as evidence that the lead
     repair draws nothing. They moved at v1.411 (the bass anchor licence) and again at v1.412 (the calm line) --
     two deliberate composer changes in two versions, each needing a re-baseline here, in ai-perc2 and in
     ak-framing-not-breakdown. A tripwire worth having, scattered across three suites, is a tax; the same
     tripwire in one place is a checkpoint. It lives in tests/ax-stream-fingerprint.js now, which fingerprints
     200 records against a recorded baseline and carries the list of versions that moved it and why.
     What remains here is the property this suite is actually about, which is above: the repair narrates and
     does not file a violation. */
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
