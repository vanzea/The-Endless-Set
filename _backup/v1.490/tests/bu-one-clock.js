/* @serial: this suite runs a simulated night of 20 minutes, which takes a while; it runs alone so the clock suites are not timed against it. */
require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.459 -- ONE CLOCK FOR THE MUSIC (item 6 of the v1.454 review, "a mixed timing model").
   The scheduler plays a step ahead of the audio clock -- 0.14 s, 0.9 s while the composer runs, 2.4 s on a hidden
   tab -- and anything it writes for that step belongs at the step's time; a write timed NOW() lands up to the whole
   lookahead before the music it was for. Measured, not assumed (tools/timing-census.js, in a process of its own):
   1. Over a 20-minute night with the tab hidden, no write the scheduler makes to a deck that is sounding, or to the
      master, is timed NOW() while its step is still ahead. (A write timed a little before its step but after NOW()
      is micro-timing on the step's clock: the duck goes with a kick the groove pushes 20 ms early.) The writes timed
      NOW() all set up the deck being loaded, before its first step -- named, and counted apart.
   2. (control) A write planted once a bar on the sounding deck, timed NOW() from inside its step, is seen.
   3. An event that arrives on the network's clock enters on the music's: the speech section that catches up with a
      deck already inside its section starts on the deck's next downbeat (it started 150 ms after the file landed). */
const path=require('path'), {execFile}=require('child_process');
const TOOL=path.join(__dirname,'..','tools','timing-census.js');
const census=(args)=>new Promise((res,rej)=>execFile(process.execPath,[TOOL].concat(args,['--json','-']),{maxBuffer:64<<20},(e,so)=>{
  if(e) return rej(e); const l=String(so).split('\n').find(x=>x.startsWith('@@')); l?res(JSON.parse(l.slice(2))):rej(new Error('the census printed no result')); }));
const P=(l,v)=>console.log('  '+String(l).padEnd(60)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
(async()=>{
  const [night,plant]=await Promise.all([census(['20']),census(['4','--plant'])]);
  console.log('1  a night with the tab hidden (the 2.4 s window)');
  const sum=(R,k)=>R.reduce((a,r)=>a+r[k],0);
  const early=night.rows.filter(r=>r.early>0), setup=night.rows.filter(r=>r.silent>0);
  P('records played, minutes', night.played+', '+night.minutes);
  P('writes to long-lived parameters while a step was scheduled', sum(night.rows,'n'));
  must('none to a sounding deck or the master is timed NOW() ahead of its step', night.played>=3&&early.length===0,
    early.length?early.map(r=>r.site+' x'+r.early+' (up to '+r.maxEarly+' s)').join(', '):'0 of '+sum(night.rows,'n'));
  P('  timed NOW(), setting up the deck being loaded', sum(setup,'silent')+' writes from '+setup.length+' sites ('+setup.slice(0,4).map(r=>r.site.split(' ')[0]).join(', ')+', ...)');
  console.log('');
  console.log('2  (control) a planted early write');
  const pl=plant.rows.filter(r=>/plantedEarlyWrite/.test(r.site)&&r.early>0);
  must('  is seen', pl.length===1&&pl[0].early>=50, pl.length?pl[0].early+' writes, up to '+pl[0].maxEarly+' s early':'not seen');
  console.log('');
  console.log('3  the speech that catches up with its section');
  eval(js+`;(async function(){
    AC=new Ctx(); CT=()=>AC.currentTime; noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
    initAudio(); initMeters(); decks[0]=mkDeck(0);
    const tr=composeTrack({camelot:5,bpm:120,energy:5,style:'tech house'});
    let at=0, sec=null; for(const s of tr.sections){ if(s.b>=8&&/^(groove|peak)/.test(s.n)){ sec=s; break; } at+=s.b; }
    tr.speech={secs:[sec.n],rate:1,lp:2400,hp:300,wet:.4};
    const d=decks[0]; d.track=tr; d.playing=true; transport.bpm=120;
    d.step=(at+2)*16+5;                       // two bars and five sixteenths into the section
    AC.currentTime=100; transport.nextT=100.06;   // the deck's next step is due in 60 ms
    SPEECH.loaded=true; SPEECH.files=['x.ogg']; let when=null, bars=null;
    fetchSampleBuffer=()=>Promise.resolve({duration:300,length:300*44100,sampleRate:44100,numberOfChannels:1,getChannelData:()=>new Float32Array(8)});
    playSpeechSection=function(d9,w,b){ when=w; bars=b; };
    startSpeech(d,tr); await Promise.resolve(); await Promise.resolve(); await new Promise(r=>setImmediate(r));
    const sd=60/120/4, downbeat=transport.nextT+11*sd, left=sec.b-2-1;
    must('it enters on the next downbeat', when!=null&&Math.abs(when-downbeat)<1e-9, when==null?'it did not enter':'at '+when.toFixed(3)+' s; the downbeat is '+downbeat.toFixed(3)+' s (was NOW() + 150 ms: 100.150)');
    must('and speaks the whole bars that are left of its section', bars===left, bars+' bars of the '+left+' left');
  })()`).then(()=>{
    console.log('');
    console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
    process.exit(bad?1:0);
  }).catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
