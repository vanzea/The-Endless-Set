/* THE BENCHMARK (v1.312, application review 48).
   Twenty fixed commissions, chosen to span the graph -- four-floor and
   broken, 90 BPM to 174, every harmony wing, the styles that carry a
   signature mechanism and the ones whose identity is that they carry
   none. Each is composed from a FIXED seed and summarised the same way
   every time, so two builds of the engine can be compared line by line
   instead of argued about.
     node tests/benchmark.js            print the current numbers
     node tests/benchmark.js --save     write tests/benchmark.json
     node tests/benchmark.js --diff     compare against the saved file
   The point is not that the numbers should stay the same -- most changes
   here are meant to move them. The point is that when they move, you can
   see WHICH of the twenty moved and by how much, and go and listen to
   that one. `--diff` is the whole tool: it prints only what changed.
   It is not part of run-all.js: a benchmark that fails a build is a
   regression test wearing the wrong hat, and these numbers are supposed
   to change. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js; v1.455:
                                    // this file carried its own copy, wrote es-app.js to the temp folder, and had stopped parsing -- OUT was declared twice)
const BENCH_FILE=require('path').join(__dirname,'benchmark.json');
const ARG=process.argv.slice(2);
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};

  /* THE TWENTY. seed, style, camelot, bpm, energy -- and a note on why
     this one is in the set, so a future edit knows what it would lose. */
  const SET=[
    [0x1A2B01,'tech house',      5,126,6,'the centre of the graph'],
    [0x1A2B02,'deep minimal',    8,124,4,'sparse, four-floor, the low end of the arc'],
    [0x1A2B03,'dub techno',     11,120,3,'atmos wing, pad-led, heavy sends'],
    [0x1A2B04,'raster',          1,130,5,'the style whose identity is having no signature'],
    [0x1A2B05,'minimal 909',     4,128,5,'a voice budget: judged on what is missing'],
    [0x1A2B06,'acid',            9,130,7,'a hard bass rule (303) and a licensed one-hit bass'],
    [0x1A2B07,'hard techno',     2,146,9,'the top of the energy range'],
    [0x1A2B08,'drum & bass',     7,174,8,'halftime, breaks, the fastest thing here'],
    [0x1A2B09,'drill n bass',   12,168,7,'odd cycles: the 14- and 10-step bar'],
    [0x1A2B0A,'footwork',        3,160,6,'triplet feel against a broken grid'],
    [0x1A2B0B,'uk garage',       6,134,6,'swing at its widest'],
    [0x1A2B0C,'trance',         10,138,8,'epic wing, the anthem, the gear change'],
    [0x1A2B0D,'wizard techno',   5,132,7,'THE RIFF -- an identity the couplings must not touch'],
    [0x1A2B0E,'ambient techno',  8,120,2,'beatless-adjacent, the quiet end'],
    [0x1A2B0F,'downtempo',      11, 92,3,'the slowest, and the widest pad'],
    [0x1A2B10,'IDM',             2,132,6,'the modular lane and the densest percussion'],
    [0x1A2B11,'robot pop',       4,124,5,'the vocoder'],
    [0x1A2B12,'night bus',       9,130,4,'free timing and ghost vox'],
    [0x1A2B13,'amapiano',        7,112,5,'hand percussion, the log drum, a broken four-floor'],
    [0x1A2B14,'braindance',      1,128,6,'licensed wrong notes: the validator must let them through']
  ];

  const rowOf=(seed,style,cam,bpm,energy)=>{
    const spec={seed,camelot:cam,bpm,energy,style,personaIdx:0};
    const t=composeTrack(spec);
    const j=judgeTrack(t,{spec:{camelot:cam,bpm,energy},prev:null,phase:'peak'});
    const on=l=>l.filter(x=>x).length;
    const notes=t.bass.length+t.chords.length+(t.anthem?t.anthem.length:0)+(t.lead?t.lead.steps.length:0);
    const lanes=['snare','hclap','arp','lead','pad','tom','drone','modular','anthem','ghost','voxHook','vocode','boxMel','dropRiff','cloud','riff','speech','percX']
                 .filter(k=>t[k]).length;
    return {
      code:trackCode(t), bars:t.totalBars, sections:t.sections.length,
      key:t.camelot, bpm:t.bpm, kick:t.kick.length,
      onsets:on(t.chPat)+on(t.percPat)+on(t.prc2Pat)+on(t.prc3Pat),
      notes, lanes, field:t.field.len,
      swing:+t.groove.swingMs.toFixed(1), trim:+t.gainTrim.toFixed(3),
      valid:+j.valid.score.toFixed(3), intent:+j.intent.score.toFixed(3),
      arrange:+j.arrange.score.toFixed(3), form:j.arrange.form,
      wv:(t.wvGot||[]).join('/')||'-'
    };
  };

  const now={version:(HTML.match(/prototype">v([0-9.]+)</)||[])[1]||'?',
             corpus:wvStamp(), rows:{}};
  SET.forEach(([seed,style,cam,bpm,e])=>{ now.rows[style]=rowOf(seed,style,cam,bpm,e); });

  const COLS=['bpm','key','bars','sections','kick','onsets','notes','lanes','field','swing','trim','valid','intent','arrange'];
  const show=()=>{
    console.log('THE ENDLESS SET — fixed-seed benchmark — v'+now.version+'  corpus '+now.corpus);
    console.log('');
    console.log('  '+'style'.padEnd(17)+COLS.map(c=>c.padStart(8)).join(''));
    SET.forEach(([,style])=>{ const r=now.rows[style];
      console.log('  '+style.padEnd(17)+COLS.map(c=>String(r[c]).padStart(8)).join('')); });
    console.log('');
    console.log('  track codes (a code that changed means the composition did):');
    SET.forEach(([,style])=>console.log('    '+style.padEnd(17)+now.rows[style].code));
  };

  if(ARG.includes('--save')){
    fs.writeFileSync(BENCH_FILE,JSON.stringify(now,null,1));
    show(); console.log('\\n  saved to tests/benchmark.json');
    process.exit(0);
  }
  if(ARG.includes('--diff')){
    if(!fs.existsSync(BENCH_FILE)){ console.log('no benchmark.json yet — run with --save first'); process.exit(1); }
    const was=JSON.parse(fs.readFileSync(BENCH_FILE,'utf8'));
    console.log('benchmark diff: v'+was.version+' → v'+now.version+
                (was.corpus!==now.corpus?'   CORPUS CHANGED '+was.corpus+' → '+now.corpus:'   corpus '+now.corpus));
    console.log('');
    let moved=0, recoded=0;
    SET.forEach(([,style])=>{
      const a=was.rows[style]||{}, b=now.rows[style];
      const d=COLS.filter(c=>a[c]!==b[c]).map(c=>c+' '+a[c]+'→'+b[c]);
      if(a.code!==b.code) recoded++;
      if(d.length||a.code!==b.code){ moved++;
        console.log('  '+style.padEnd(17)+(a.code!==b.code?'[code] ':'')+(d.join('  ')||'(same numbers, different code)')); }
    });
    console.log('');
    console.log('  '+moved+' of '+SET.length+' commissions moved, '+recoded+' re-rolled their track code');
    if(!moved) console.log('  — nothing changed. If you expected a change, it did not land.');
    process.exit(0);
  }
  show();
  console.log('');
  console.log('  --save to record these, --diff to compare a later build against them');
  process.exit(0);
})();`);
