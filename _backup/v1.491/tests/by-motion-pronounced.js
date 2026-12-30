require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.460 -- SEGMENT MOTION, MUCH MORE PRONOUNCED (by request: "the segment motion could be much more pronounced").
   Measured over the same 300 records before the change (v1.459), the median move was 1.3 octaves on the chord, pad
   and bass filters, 0.9-1.3 octaves on a space, 0.4-0.6 octave on the drums -- and the groove filter, the most-drawn
   kind on the minimal and house records, moved by its minimum, x0.63, in 53% of its moves: a kind whose home is its
   ceiling drew "up" more than half the time, was clamped to no move, and the minimum-size rule turned it round to the
   smallest move down.
   1. The planner: the groove filter almost never at its minimum, and its median move several octaves; the filters,
      the spaces and the drums all further than before; no move leaves its kind's bounds (tests/af-segment-motion.js
      holds those).
   2. The direction: a move that starts at its kind's ceiling goes down, outside the rising sections.
   3. At playback, the reported record's first groove close takes the hats and percussion down to about 1 kHz, singing
      (v1.459: x0.63, the percussion lowpass near 10 kHz).
   4. Past x2.6 a space move grows the room, not the echo: the echo returns into the chord lane in front of its guard,
      the hall past it -- so the echo stops there, and the stab steps further back against the hall. */
const CODE='TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxMjgzOTA3NzcsInN0eWxlIjoibWluaW1hbCA5MDkiLCJicG0iOjEyNywiY2FtZWxvdCI6OSwiZW5lcmd5Ijo1LCJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwibWl4Ijp7ImIiOiJoeXBub3RpYyB0ZWNobm8iLCJ3IjowLjQ1fX0sInJvb20iOnsiYnJlYWsiOiJlbXB0eSIsInNwZWVjaCI6ImZ1bGwiLCJ2b3giOiJmdWxsIiwic3Bva2VuIjoiZnVsbCJ9LCJjb21wYXJpc29uIjp7ImtpbmQiOiJwaHJhc2UiLCJpbmRleCI6MiwiY291bnQiOjR9LCJiYXNlT3B0aW9ucyI6eyJzdHJhdGVneSI6InBlcnNpc3RlbnQiLCJlbmRpbmciOiJsb29wIn0sIm9wdGlvbnMiOnsic3RyYXRlZ3kiOiJwZXJzaXN0ZW50IiwiZW5kaW5nIjoibG9vcCJ9fSwic291cmNlcyI6eyJ2b3giOm51bGwsImJyZWFrIjpudWxsLCJhbWJpZW5jZSI6IjAyLURhcmstQW1iaWVudC1Tb3VuZC1FZmZlY3Qud2F2Iiwia2l0Ijp7Im5hbWUiOiJGTEYiLCJwaWNrcyI6eyJraWNrIjoiS2lja3MvRkxGX2tpY2swMS53YXYiLCJoYXQiOiJIYXRzL0ZMRl9oYXRzMDcud2F2IiwiY2xhcCI6IlNuYXJlcy9GTEZfY2xhcDAxLndhdiIsInNuYXJlIjoiU25hcmVzL0ZMRl9zbmFyZTAzLndhdiIsInBlcmMiOiJQZXJjcy9GTEZfcGVyYzAzLndhdiJ9fSwic3BlZWNoIjoiRHdpZ2h0IEVpc2VuaG93ZXIgLSBBdG9taWMud2F2In0sImNvcnB1cyI6Ijc4anMifQ';
global.__CODE=CODE;
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(58)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const med=a=>{ const s=a.slice().sort((x,y)=>x-y); return s.length?s[s.length>>1]:NaN; };

  console.log('1  the planner, over 300 records');
  const S={}; let atTopUp=0, atTopN=0;
  for(let i=0;i<300;i++){ const style=STYLE_NAMES[i%STYLE_NAMES.length], Pf=MUSIC_KNOWLEDGE.styles[style].profile;
    const tr=composeTrack({seed:(i*2654435761+999)>>>0,style,camelot:1+(i%12),bpm:Math.round((Pf.tempo[0]+Pf.tempo[1])/2),energy:4+(i%5)});
    for(const ms of tr.music.motion.sections){ const sec=tr.sections[ms.index], rises=/^peak/.test(sec.n||'')||ms.purpose==='build'||/^build/.test(sec.n||'');
      for(const m of ms.motions){ if(m.home||m.reveal) continue; /* v1.491: the intro's reveal is a gesture of its own, from its style's start to home over the intro's last phrase (tests/em-intro-reveals.js) */ const K=MOTION_KINDS[m.kind], o=Math.abs(Math.log2(m.to/m.from));
        const s=S[m.kind]||(S[m.kind]={o:[],min:0}); s.o.push(o); if(Math.abs(o-Math.log2(K.min))<1e-6) s.min++;
        if(!rises&&m.from>=K.lim[1]*.92&&Math.abs(Math.log2(m.to))>.05){ atTopN++; if(m.to>=m.from) atTopUp++; } } } }
  const grp=ks=>ks.reduce((a,k)=>a.concat(S[k]?S[k].o:[]),[]);
  const g=S.grooveFilter;
  must('the groove filter is almost never at its minimum', g&&g.min/g.o.length<.1, g?(100*g.min/g.o.length).toFixed(0)+'% of '+g.o.length+' moves (v1.459: 53%)':'');
  must('and its median move is a deep one', g&&med(g.o)>=2.5, g?med(g.o).toFixed(2)+' octaves (v1.459: 0.68)':'');
  must('the chord, pad and bass filters move further', med(grp(['chordFilter','padFilter','bassFilter']))>=1.5, med(grp(['chordFilter','padFilter','bassFilter'])).toFixed(2)+' octaves (v1.459: 1.30-1.34)');
  must('so do the spaces', med(grp(['chordSpace','padSpace']))>=1.25&&med(grp(['voxSpace']))>=1.0, 'chords and pad '+med(grp(['chordSpace','padSpace'])).toFixed(2)+', vocal '+med(grp(['voxSpace'])).toFixed(2)+' octaves (v1.459: 0.89-1.26, 0.85)');
  must('and the drums, inside the bounds that keep a hat a hat', med(grp(['hatFilter','hatDecay','percGain','percTone','percSpace','kickTone']))>=.7,
       med(grp(['hatFilter','hatDecay','percGain','percTone','percSpace','kickTone'])).toFixed(2)+' octaves (v1.459: 0.4-0.6)');

  console.log('');
  console.log('2  the direction');
  must('a move that starts at its ceiling goes down', atTopN>20&&atTopUp===0, atTopUp+' of '+atTopN+' went up or stayed');

  console.log('');
  console.log('3  at playback: the reported record');
  { const tr=composeTrack(parseTrackCode(globalThis.__CODE)), M=tr.music.motion.sections;
    const ms=M.find(x=>x.motions.some(m=>m.kind==='grooveFilter'&&m.to<m.from&&!m.home)), m=ms&&ms.motions.find(x=>x.kind==='grooveFilter');
    must('its first groove move closes the groove deep', !!m&&m.to<=.15, m?'x'+m.from.toFixed(2)+' -> x'+m.to.toFixed(2)+' (v1.459: x0.63)':'none');
    if(m){ const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; const sd=60/tr.bpm/4;
      const endBar=Math.round(ms.start+m.end*ms.bars); let f=null, q=null;   // the first bar after the move: where it arrived
      for(let k=0;k<=endBar*16;k++){ try{ scheduleDeckStep(d,AC.currentTime+k*sd,sd); }catch(e){ d.step++; } if(k===endBar*16){ f=d.audio.percLp.frequency.value; q=d.audio.percLp.Q.value; } }
      must('the hats and percussion close to about 1 kHz', f!=null&&f<=1300, Math.round(f)+' Hz at bar '+endBar+' (v1.459: about 10 kHz)');
      must('and sing as they close', q!=null&&q>=6, q.toFixed(1)+' dB of resonance'); } }

  console.log('');
  console.log('4  past x2.6, the room grows and the echo does not');
  { const tr=composeTrack({seed:1876013465,style:'deep minimal',camelot:8,bpm:124,energy:4}), d=decks[0];
    loadDeck(0,tr); transport.running=true; transport.bpm=124; const sd=60/124/4;
    const mmv=musicMotionValue, pc=playChord; let EX=1, last=null;
    musicMotionValue=function(t,b,k){ return k==='chordSpace'?EX:mmv.apply(this,arguments); };
    playChord=function(o,t,n,du,v,c,vc){ if(vc) last={dly:vc.dly,rev:vc.rev,dry:vc.dry}; return pc.apply(this,arguments); };
    const take=x=>{ EX=x; last=null; for(let k=0;k<32;k++){ try{ scheduleDeckStep(d,AC.currentTime+k*sd,sd); }catch(e){ d.step++; } }
      return {stab:last, ret:d.audio.cwet.gain.value, fb:d.audio.cpp.fb.gain.value}; };
    const a=take(2.6), b=take(3.2);
    musicMotionValue=mmv; playChord=pc;
    must('the stabs played', !!(a.stab&&b.stab));
    if(a.stab&&b.stab){
      must('the echo send, its ring and its return are those of x2.6', Math.abs(a.stab.dly-b.stab.dly)<1e-9&&Math.abs(a.ret-b.ret)<1e-9&&Math.abs(a.fb-b.fb)<1e-9,
           'send '+b.stab.dly.toFixed(3)+', return '+b.ret.toFixed(3)+', feedback '+b.fb.toFixed(3));
      must('the stab steps further back', b.stab.dry<a.stab.dry, (20*Math.log10(a.stab.dry)).toFixed(1)+' -> '+(20*Math.log10(b.stab.dry)).toFixed(1)+' dB');
      must('so the room grows against the direct sound', b.stab.rev/b.stab.dry>a.stab.rev/a.stab.dry*1.1,
           'hall send over the stab x'+(a.stab.rev/a.stab.dry).toFixed(1)+' -> x'+(b.stab.rev/b.stab.dry).toFixed(1)+' (the send at its cap, x10 since v1.460)'); } }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
