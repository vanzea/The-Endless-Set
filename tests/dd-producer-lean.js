require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.489 -- THE PRODUCER LEANS WHERE THE STYLE HAS ITS SAY (review-v1.488.md, Y3; the tenth of its ten).
   musicApplyProducerDNA pulled every value 78-86% of the way to the producer's own, on top of the lean the producer
   had already given the tilt at composition: lo-fi house's tilt went from -3.1 dB to -0.6, against its contract's
   "dark tilt"; hyperpop's from +2.8 to +0.4; the spread of tilt between styles fell from 5.9 dB to 1.1; raster took
   drum space its fx appetite of nothing declares. The tilt, the saturation, the sends and the hat decays now LEAN (the
   square root of the producer's ratio to the producers' mean; the tilt half its difference, inside the contract's
   window), as the kick has since v1.466; the keys', pad's and bass's tone is still the producer's:
     1  the styles keep their tilt: a spread of several dB, lo-fi house inside its contract's window, hyperpop bright;
     2  a style that wants no drum space keeps none;
     3  the producer still leans: a VELDT record of a style is darker and wetter than a KASKO one;
     4  and the chords' tone is still the producer's (the lowpass KASKO opens and VELDT closes). */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const ST=Object.keys(STYLES), mean=a=>a.reduce((p,q)=>p+q,0)/Math.max(1,a.length);
  const spec=(j,st,pi)=>({seed:((j+3)*2654435761+77)>>>0,style:st,camelot:1+(j%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(j%6),producerIdx:pi==null?j%5:pi,personaIdx:j%3});

  console.log('1  the styles keep their tilt');
  { const T={}; for(const st of ST){ const a=[]; for(let j=0;j<8;j++) a.push(composeTrack(spec(j,st)).mfx.tilt); T[st]=mean(a); }
    const v=Object.values(T), spread=Math.max(...v)-Math.min(...v);
    must('1  the tilt still differs from style to style', spread>=4, 'a spread of '+spread.toFixed(1)+' dB over '+ST.length+' styles (v1.488: 1.1)');
    const lo=[]; for(let j=0;j<20;j++) lo.push(composeTrack(spec(j,'lo-fi house')).mfx.tilt);
    must('1  lo-fi house is dark, inside its contract\\u2019s window', lo.every(x=>x>=-3.5-1e-9&&x<=-1.5+1e-9), 'from '+Math.min(...lo).toFixed(2)+' to '+Math.max(...lo).toFixed(2)+' dB (the contract: -3.5 to -1.5; v1.488: -0.6 on average)');
    must('1  and hyperpop bright', T.hyperpop>1.5, (T.hyperpop>0?'+':'')+T.hyperpop.toFixed(2)+' dB on average (v1.488: +0.4)'); }

  console.log('');
  console.log('2  no drum space where the style wants none');
  { const R=[]; for(let j=0;j<12;j++){ const t=composeTrack(spec(j,'raster')); R.push(t.voice.pfx.rev+t.voice.pfx.dly); }
    must('2  raster plays its drums dry', R.every(x=>x===0), 'its percussion sends: '+R.map(x=>x.toFixed(2)).slice(0,6).join(', ')+' (v1.488: about 0.12)'); }

  console.log('');
  console.log('3  the producer still leans');
  { const by=pi=>{ const tl=[], rv=[]; for(let j=0;j<16;j++){ const t=composeTrack(spec(j,'tech house',pi)); tl.push(t.mfx.tilt); rv.push(t.voice.chd.rev); } return {tilt:mean(tl),rev:mean(rv)}; };
    const K=by(1), Vd=by(2);
    must('3  VELDT darker than KASKO', K.tilt-Vd.tilt>=1.5, 'tilt '+Vd.tilt.toFixed(2)+' against '+K.tilt.toFixed(2)+' dB');
    must('3  ... and wetter', Vd.rev/K.rev>=1.3, 'chord hall send '+Vd.rev.toFixed(2)+' against '+K.rev.toFixed(2)); }

  console.log('');
  console.log('4  the chords\\u2019 tone is the producer\\u2019s');
  { const lp=pi=>{ const a=[]; for(let j=0;j<16;j++) a.push(composeTrack(spec(j,'deep minimal',pi)).voice.chd.lp); return mean(a); };
    const K=lp(1), Vd=lp(2);
    must('4  KASKO opens the chords\\u2019 lowpass, VELDT closes it', K>Vd*1.4, Math.round(K)+' against '+Math.round(Vd)+' Hz (their own: 4300 and 2300)'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
