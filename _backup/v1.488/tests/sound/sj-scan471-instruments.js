const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.471 -- THE SCAN'S INSTRUMENT FINDINGS, HEARD. tests/co-scan471-instruments.js asks the automation each fix writes;
   this suite renders the voices at the edges the scan named, on the Web Audio emulator (tools/lib/voices.js), and asks
   what comes out:
     1  the 909 choke where the browser has no cancelAndHoldAtTime (Firefox): the open hat it renders is the hat the
        hold renders, and it steps nowhere at the choke (v1.470: 11 dB up at the choke, the hat held flat to it);
     2  the strings play their release out past t+dur+.1, where they stopped, and end below 50 dB under their peak;
     3  the swelled pad's sub-octave swells with the pad's body (v1.470: 37 dB over it in the first 35 ms, falling
        while the body rose);
     4  a vox chop whose syllable ends before its gate ends without a step (v1.470: a step the size of the chop).
   The sampled kit's levels are se-level-plan's (every file of the library, against the plan). Every section fails on
   v1.470 (ENDLESS_HTML=<its index.html> node tests/sound/sj-scan471-instruments.js). */
const P=(l,v)=>console.log('  '+String(l).padEnd(60)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const f1=x=>Number.isFinite(x)?x.toFixed(1):String(x);
(async()=>{
  const r=await render({kind:'voices'});
  console.log('1  the choke without cancelAndHoldAtTime');
  must('1  the open hat is the hat the hold renders', r.choke.diffDb<-60, 'the difference between the two, '+f1(r.choke.diffDb)+' dB against the hat');
  must('1  ... and it does not step up at the choke', r.choke.stepNoHold<1&&Math.abs(r.choke.stepNoHold-r.choke.stepHold)<.5, f1(r.choke.stepNoHold)+' dB across the choke (with the hold '+f1(r.choke.stepHold)+')');
  console.log('');
  console.log('2  the strings’ release');
  must('2  it goes on past t+dur+.1', Math.abs(r.strings.contDb)<3, f1(r.strings.contDb)+' dB from before it to after it; the sound ends at '+r.strings.endsAt.toFixed(2)+' s (the envelope, at 2.45)');
  must('2  ... and closes far under its peak', r.strings.endDb<-50&&r.strings.endsAt>2.4, 'its last 10 ms '+f1(r.strings.endDb)+' dB under the peak');
  console.log('');
  console.log('3  the pad’s sub-octave');
  must('3  it swells with the pad’s body', Math.abs(r.padSub.thumpDb)<3, f1(r.padSub.thumpDb)+' dB against the body at 15-35 ms, relative to the hold (the sub-octave '+f1(r.padSub.subEarlyDb)+', the body '+f1(r.padSub.bodyEarlyDb)+' dB there)');
  console.log('');
  console.log('4  a chop that ends before its gate');
  must('4  it ends without a step', r.voxChop.jumpDb<-20, 'the largest step '+f1(r.voxChop.jumpDb)+' dB against the chop’s peak (a 440 Hz sine’s own: -24)');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
