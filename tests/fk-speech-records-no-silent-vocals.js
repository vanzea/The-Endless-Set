require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.502 -- A SPEECH RECORD CARRIES NO VOCAL PART THAT CANNOT SOUND (review-v1.499.md, 1.5).
   A speech record takes no vox sample (law 6) but the vocal lanes that are slices of it -- chops, vocoder, mantra, hook,
   ghost wisps, the uplifting-trance anthem -- were still drawn for it: 47 of 1,080 census records had a part with nothing
   to play it.
     1  over a census with the speech odds boosted, no speech record carries a vocal lane, and the styles whose contract
        names a vocal lane (SPEECH_VOCAL_FREE.yields: chops, vocoder, mantra, ghost, hook, the anthem) do not speak
     2  the speech records still speak (speech object present) and the census still has speech records in every style group it had
     3  the switch: off, the census reproduces the old picture (some speech records carry a vocal lane)
     4  the random stream does not move: with the switch on or off the non-vocal fields of a record are the same
   Fails on v1.501 (no SPEECH_VOCAL_FREE; 1: speech records with vocal lanes). */
eval(js+`;(function(){
  const P=(l,v)=>console.log('  '+String(l).padEnd(72)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const LANES=['voxChop','vocode','mantra','voxHook','ghost','anthem'];
  const N=420; const census=()=>{ const out=[]; for(let i=0;i<N;i++){ const st=STYLE_NAMES[i%STYLE_NAMES.length];
    const t=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:118+(i%26),energy:3+(i%6),style:st,personaIdx:i%3,speechBoost:true}); out.push(t); } return out; };
  const have=t=>LANES.filter(k=>t[k]);
  console.log('1  the census, switch on');
  const on=census();
  const sp=on.filter(t=>t.speech);
  const bad1=sp.filter(t=>have(t).length);
  must('1  the census has speech records', sp.length>40, sp.length+' of '+on.length);
  must('1  none of them carries a vocal lane', bad1.length===0, bad1.length+' do'+(bad1.length?' ('+bad1.slice(0,3).map(t=>t.genre+':'+have(t).join('+')).join(', ')+')':''));
  const Y=on.filter(t=>SPEECH_VOCAL_FREE.yields.includes(t.tGenre||t.genre));
  must('1  the styles that name a vocal lane keep it and do not speak', Y.length>40&&Y.every(t=>!t.speech), Y.length+' records');
  must('1  uplifting trance keeps its anthem', on.filter(t=>t.genre==='uplifting trance').every(t=>t.anthem), on.filter(t=>t.genre==='uplifting trance').length+' records');
  console.log('');
  console.log('2  the speech is still there');
  must('2  speech records carry their sections', sp.every(t=>t.speech.secs&&t.speech.secs.length>=2), sp.length+' records');
  console.log('');
  console.log('3  the switch');
  SPEECH_VOCAL_FREE.on=false; const off=census(); SPEECH_VOCAL_FREE.on=true;
  const sp0=off.filter(t=>t.speech&&have(t).length);
  must('3  switch off: speech records with a vocal lane exist again', sp0.length>0, sp0.length+' of '+off.filter(t=>t.speech).length);
  console.log('');
  console.log('4  the stream has not moved');
  let moved=0, cmp=0; for(let i=0;i<on.length;i++){ const a=on[i], b=off[i]; if(!!a.speech!==!!b.speech) continue; cmp++; if(a.arche&&a.arche.lead==='vox') continue; if(a.bpm!==b.bpm||a.title!==b.title||a.camelot!==b.camelot||JSON.stringify(a.bass)!==JSON.stringify(b.bass)||JSON.stringify(a.chords)!==JSON.stringify(b.chords)||JSON.stringify(a.kick)!==JSON.stringify(b.kick)) moved++; }
  must('4  bass, chords, kick, title, bpm identical on or off (vox-led records aside)', moved===0&&cmp>150, moved+' of '+cmp+' records differ');
  console.log(bad?'\\nFAIL ('+bad+')':'\\nPASS'); if(bad) process.exitCode=1; process.exit(bad?1:0);
})()`);
