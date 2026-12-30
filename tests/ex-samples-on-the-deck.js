require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.500 -- THE STEPS A SAMPLE UNLOCKS ARE PLAYED, NOT ONLY THE ONES WITHOUT.
   Every suite before this one scheduled records on a deck with nothing on it: no vocal, no speech, no break, no sample
   kit -- the state of a machine without ./samples/. Each branch that needs one of them (the sung anthem, the vocal
   chops, the vocoder, the break lane, the speech sections, the kit's one-shots) was therefore never entered by any
   test, and a name missing from one of them was a ReferenceError nobody could see: v1.464 added a call to thDev inside
   the anthem's note, the list of names that function takes from the scheduler's bag lacked it, and for 36 versions
   every sung note of every uplifting trance record threw -- 19-22% of its breakdown and peak steps lost their bass,
   chords and percussion to the scheduler's catch, on the author's machine, with the samples folder present.
   Here the deck is dressed as the loaders dress it (d.vox, d.speech, d.break, d.kit, shaped as startVox, startSpeech,
   startBreak and startKit leave them) and every style is stepped through its sections, the sung ones in full.
     1  nothing throws, and the scheduler's register of failures (steps and parts of a bar) stays empty
     2  the branches under test actually ran: the anthem was sung, the chops, the vocoder, the break slices, the speech,
        the kit's hits -- a suite that passes because it never got there is the thing this one replaces
     3  uplifting trance (the only style with an anthem): every record sings, and loses no step
   Fails on v1.499: 'thDev is not defined' on every anthem note. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  global.LOG=[]; djLog=function(m){LOG.push(String(m).replace(/<[^>]*>/g,''));}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  global.setTimeout=()=>0;
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const hits={}; const hook=name=>{ const f=eval(name); hits[name]=0; eval(name+'=function(){ hits.'+name+'++; return f.apply(this,arguments); }'); };
  ['playVoxMelNote','playVoxChop','playVocodeNote','playVoxMicro','playVoxShot','playBreakSlice','playSpeechSection','playKitHit','playKitKick'].forEach(hook);
  /* what the loaders leave on a deck, shaped as they leave it */
  const meta={onsets:[0,.3,.6,.9,1.2,1.5],slices:[{t0:.1,len:.4,midi:60},{t0:.6,len:.4,midi:62},{t0:1.1,len:.4,midi:64},{t0:1.6,len:.4,midi:67}]};
  const dress=(d,tr)=>{
    d.vox=tr.speech?null:{buf:mkBuf(1,441000,44100),name:'x.wav',rate:1,kind:'vox',meta:meta,trim:0};
    d.speech=tr.speech?{buf:mkBuf(2,441000*9,44100),name:'s.wav',pos:0}:null;
    d.break=tr.useBreaks?{buf:mkBuf(2,88200,44100),name:'b.wav',lb:130,bars:2,meta:{onsets:[0,.46,.92,1.38,1.85],slices:[]}}:null;
    const one=n=>mkBuf(1,n,44100);
    d.kit={kick:one(22050),snare:one(22050),hat:one(11025),oh:one(22050),clap:one(22050),perc:one(11025),crash:one(44100),sub808:one(44100),sub808Midi:36};
  };
  const styles=Object.keys(STYLES);
  const msgs={}; let steps=0, thrown=0, recs=0, anthemRecs=0, anthemThrown=0, anthemSteps=0;
  const faults0=stepFaultCount();
  for(let i=0;i<styles.length;i++){
    for(let k=0;k<(STYLES[styles[i]].anthem?3:1);k++){   // one record a style; three of the style with the anthem, which are stepped whole
      let tr; try{ tr=composeTrack({seed:7000+k*131+i,style:styles[i],camelot:1+((i+k*4)%12),bpm:Math.round((STYLES[styles[i]].tempo[0]+STYLES[styles[i]].tempo[1])/2),energy:4+((i+k*2)%5)}); }catch(e){ continue; }
      recs++;
      const d=decks[k%2]; loadDeck(k%2,tr); dress(d,tr); d.playing=true; d.xGain=1; transport.running=true; transport.bpm=tr.bpm;
      const anth=!!tr.anthem; if(anth) anthemRecs++;
      let acc=0;
      for(const sc of tr.sections){
        const full=anth&&(sc.n==='breakdown'||sc.n.indexOf('peak')===0);   // the sung sections, whole
        const nb=full?sc.b:Math.min(sc.b,2);   // the mock graph keeps every node it is given: a bounded run, the sung sections whole
        d.barCache={bar:-1};
        for(let b=0;b<nb;b++){ for(let s=0;s<16;s++){
          d.step=(acc+b)*16+s; steps++; if(full) anthemSteps++;
          try{ scheduleDeckStep(d,AC.currentTime+.05,15/tr.bpm); }
          catch(e){ thrown++; if(full) anthemThrown++; const m=(e&&e.message?String(e.message):String(e)).slice(0,72); msgs[m]=msgs[m]||{n:0,where:styles[i]}; msgs[m].n++; }
          AC.currentTime+=15/tr.bpm; } }
        acc+=sc.b;
      }
    }
  }
  P('records stepped, every style, a dressed deck',recs+' ('+steps+' steps)');
  must('no step threw',thrown===0,thrown+' of '+steps);
  if(thrown) Object.keys(msgs).sort((a,b)=>msgs[b].n-msgs[a].n).forEach(m=>P('   '+msgs[m].n+'x  (first in '+msgs[m].where+')',m));
  const reg=stepFaultCount()-faults0;
  const caught=LOG.filter(l=>/caught a bad step|the bar.s .* failed/.test(l))[0];
  must('nothing caught by the scheduler (a step, a bar part)',reg===0&&!caught,reg+' in the register'+(caught?'; '+caught:''));
  console.log('');
  console.log('the branches ran');
  for(const n of Object.keys(hits)) must(n+' was called',hits[n]>0,hits[n]+' times');
  console.log('');
  P('memory at the end',Math.round(process.memoryUsage().heapUsed/1048576)+' MB');
  console.log('uplifting trance: the anthem');
  must('records with an anthem',anthemRecs>=3,anthemRecs);
  must('every sung step ran',anthemThrown===0&&anthemSteps>500,anthemThrown+' threw of '+anthemSteps);
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
