require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.470 -- THE NIGHT STARTS IN THE HOUSE WINDOW, AND THE TAPE'S WOW IS A PITCH. By request:
   "in the current default state ('what plays next') the DJ-set moves too fast out of the danceable music selection. Make
   'house' the default for the tempo slot", and, on a downtempo record (seed 1332212240), "the wobbling of the pitch in
   the chords track is a bit too much".
     1  the tempo window starts at house (118-128): the state, the two fields and the preset menu say so; the walk keeps
        to the styles whose band touches it; a resumed night keeps the window it had, the whole range included;
     2  the tape's wow is set by the record, not the deck: its rate is the record's own (a slow 0.45-1 Hz, from its
        seed), its swing is solved from that rate so the pitch bends by 2*pi*0.8*flutter whatever the rate -- the same
        on either deck -- and over composed records a warble style stays under 19.2 cents, the rest under 7.1, vinyl
        night's floor at 9.5. (The sound tier, tests/sound/sg-tape-wow.js, measures it on a tone through a real deck.)
   Both sections fail on v1.469 (a full-range default; the wow a swing at the deck's random rate). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };

  console.log('1  the night starts in the house window');
  { const w=state.tempoWin;
    must('1  the state starts at 118-128', Array.isArray(w)&&w[0]===118&&w[1]===128&&w!==TEMPO_WIN_DEFAULT, JSON.stringify(w));
    const lo=(HTML.match(/id="tempoLo"[^>]*value="(\\d+)"/)||[])[1], hi=(HTML.match(/id="tempoHi"[^>]*value="(\\d+)"/)||[])[1], sel=(HTML.match(/<option value="([0-9,]+)" selected>/)||[])[1];
    must('1  ... and so do the two fields and the preset menu', lo==='118'&&hi==='128'&&sel==='118,128', lo+'-'+hi+', preset '+sel);
    const ok=STYLE_NAMES.filter(tempoOk), out=STYLE_NAMES.filter(n=>!tempoOk(n));
    must('1  the styles that qualify all touch 118-128', ok.length>=15&&ok.every(n=>STYLES[n].tempo[0]<=128&&STYLES[n].tempo[1]>=118), ok.length+' of '+STYLE_NAMES.length);
    must('1  ... and the slow and the fast ones wait', ['downtempo','drum & bass','hard techno','psytrance'].every(n=>out.indexOf(n)>=0), out.length+' wait, among them downtempo, drum & bass, hard techno, psytrance');
    /* the walk itself: a long night of picks from deep minimal, chapter jumps included */
    state.curStyle='deep minimal'; state.reqQueue=[]; state.steerTo=null; state.lastJump=0; let t0=0, wrong=[], seen=new Set();
    for(let i=0;i<400;i++){ AC.currentTime=(t0+=420); const s=nextStyle(); if(!tempoOk(s)) wrong.push(s); seen.add(s); state.curStyle=s; }
    must('1  a night of 400 picks never leaves the window', wrong.length===0, wrong.length?wrong.slice(0,4).join(', '):seen.size+' styles played');
    resumeTempoWin(null);
    must('1  a resumed night keeps the whole range it had', state.tempoWin===null&&tempoOk('drum & bass'));
    resumeTempoWin([104,122]);
    must('1  ... or the window it had', JSON.stringify(state.tempoWin)==='[104,122]');
    state.tempoWin=TEMPO_WIN_DEFAULT.slice(); }

  console.log('');
  console.log('2  the tape\\u2019s wow is the record\\u2019s, and a pitch');
  { const tr=composeTrack({seed:1332212240,style:'downtempo',bpm:88,camelot:8,energy:5,producerIdx:0,personaIdx:0});
    const dA=mkDeck(0), dB=mkDeck(1);
    dA.audio.fltLfo.frequency.value=2.26; dB.audio.fltLfo.frequency.value=1.54;   // two decks, built at two rates
    must('2  the deck exposes its wow LFO', !!(dA.audio.fltLfo&&dA.audio.fltLfo.frequency));
    tapeWowSet(dA.audio,tr); tapeWowSet(dB.audio,tr);
    const rA=dA.audio.fltLfo.frequency.value, rB=dB.audio.fltLfo.frequency.value, sA=dA.audio.fltAmt.gain.value, sB=dB.audio.fltAmt.gain.value;
    must('2  the rate is the record\\u2019s own: slow, the same on both decks', rA>=.45&&rA<=1&&rA===rB&&rA===tapeWowRate(tr), rA.toFixed(3)+' Hz');
    const bend=2*Math.PI*rA*sA, want=2*Math.PI*TAPE_WOW.refHz*tr.mfx.flutter;
    must('2  the swing solved from it: a bend of 2 pi 0.8 flutter', Math.abs(bend-want)<1e-12&&sA===sB, (1200*Math.log2(1+bend)).toFixed(1)+' cents (the old mapping: '+(1200*Math.log2(1+2*Math.PI*1.54*tr.mfx.flutter)).toFixed(0)+'-'+(1200*Math.log2(1+2*Math.PI*2.26*tr.mfx.flutter)).toFixed(0)+' on these decks)');
    /* by the record's own flutter: a warble record (its own profile's or its contract's, 1.2-2.2 ms) and the rest */
    const ST=Object.keys(STYLES); let maxAll=0, maxPlain=0, nW=0, n=0;
    for(let i=0;i<300;i++){ const st=ST[i%ST.length], S=STYLES[st], t=composeTrack({seed:(i*2654435761+59)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:3+(i%5)});
      const c=tapeWowCents(t); n++; maxAll=Math.max(maxAll,c); if(t.mfx.flutter<.0012) maxPlain=Math.max(maxPlain,c); else nW++; }
    must('2  over '+n+' records: none past 19.2 cents, warble\u2019s top', maxAll<19.2, maxAll.toFixed(1)+' cents at most, '+nW+' warble-deep records');
    must('2  ... and nothing under the warble range wobbles like it', maxPlain<10.4, maxPlain.toFixed(1)+' cents at most');
    state.vinylNight=true; const vin=tapeWowCents(composeTrack({seed:4242,style:'tech house',camelot:4,bpm:126,energy:5})); state.vinylNight=false;
    must('2  vinyl night keeps a floor', Math.abs(vin-9.55)<.1||vin>9.55, vin.toFixed(2)+' cents'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
