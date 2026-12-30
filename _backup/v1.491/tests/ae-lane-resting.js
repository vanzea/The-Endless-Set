/* v1.388 -- WHY A LANE IS SILENT, and the FOCUS default.
   The report this came from: "the chords track stays silent, although in
   the arrange grid it is present", then "other tracks are sometimes also
   silent". Both were true and neither was a bug in the chord lane: eight
   gates can rest the stabs, FOCUS (on by default since v1.213, widened at
   v1.206 to half of a record's body) was resting them on alternate
   four-bar blocks, and neither view drew any of it. This suite holds the
   default, and holds the readout to reporting a reason that came from the
   gate rather than from a second copy of the rules. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)


eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(52)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);

  console.log('the default');
  must('FOCUS starts off', state.fgFocus===false);
  must('RISK and CONTRAST are untouched', state.fgRisk===true&&state.fgContrast===true);
  must('and the markup agrees with the flags', HTML.indexOf('id="fgFocus" class="fxtog"')>=0&&HTML.indexOf('id="fgRisk" class="fxtog active"')>=0);
  must('the master switch is not lit either', HTML.indexOf('id="fgBtn" class="fxtog"')>=0);
  must('and the buttons are synced every frame, not just by markup', (()=>{ const was=[state.fgFocus,state.fgRisk,state.fgContrast];
       state.fgFocus=true; state.fgRisk=false; uiLoop(); const a=byId('fgFocus').classList.contains('active')&&!byId('fgRisk').classList.contains('active');
       state.fgFocus=false; state.fgRisk=true; uiLoop(); const b=!byId('fgFocus').classList.contains('active')&&byId('fgRisk').classList.contains('active');
       state.fgFocus=was[0]; state.fgRisk=was[1]; state.fgContrast=was[2]; uiLoop(); return a&&b; })(), 'one frame of the paint loop repaints them from the flags');
  /* THE OTHER HALF OF THE v1.213 DEFAULTS (v1.394). The same request that
     turned the three FOREGROUND switches on also opened VARIANCE to 200%.
     FOCUS came back off at v1.388; the dial came back to 100% here. It is
     checked in the same place because it is the same class of thing: a
     shipped default that has to agree with the markup painting it, since
     nothing reads the slider at boot the way syncMixFromFaders reads the
     mixer -- VAR_DEFAULT is the only answer until the user moves it. */
  must('VARIANCE ships at 100%', VAR_DEFAULT===1, 'VAR_DEFAULT is '+VAR_DEFAULT);
  must('and the slider markup agrees', HTML.indexOf('id="varSlider"')>=0&&/id="varSlider"[^>]*value="100"/.test(HTML)&&HTML.indexOf('<b id="varVal">100%</b>')>=0,
       'the dial, and the number printed beside it');
  must('the dial still reaches 200%', /id="varSlider"[^>]*max="200"/.test(HTML), 'a default, not a ceiling');
  must('and VARX reads the same default', (()=>{ const was=state.variance; state.variance=undefined;
       const v=VARX(); state.variance=was; return v===1; })(), 'one default, not two');
  must('the master switch still turns all three on', (()=>{ const was=[state.fgFocus,state.fgRisk,state.fgContrast];
       state.fgFocus=state.fgRisk=state.fgContrast=false; byId('fgBtn').onclick(); const on=state.fgFocus&&state.fgRisk&&state.fgContrast;
       byId('fgBtn').onclick(); const off=!state.fgFocus&&!state.fgRisk&&!state.fgContrast;
       state.fgFocus=was[0]; state.fgRisk=was[1]; state.fgContrast=was[2]; return on&&off; })(), 'pressed: and a second press turns all three off');

  console.log('');
  console.log('the reported record, with the new default');
  const spec={seed:725863759,style:"deep minimal",bpm:124,camelot:8,energy:4,producerIdx:0,personaIdx:0,speechBoost:true};
  const tr=composeTrack(spec);
  const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=124;
  const stepDur=60/124/4; let hits=0;
  const pc=playChord; playChord=function(){ hits++; return pc.apply(this,arguments); };
  const bars=new Set();
  for(let i=0;i<tr.totalBars*16;i++){ const b=Math.floor(d.step/16); const h0=hits;
    try{ scheduleDeckStep(d,AC.currentTime+i*stepDur,stepDur); }catch(e){ d.step++; }
    if(hits>h0) bars.add(b); }
  P('bars with a chord', bars.size+' of '+tr.totalBars);
  /* 116 since v1.471: the theme budget counts the record's phrases from each section, and this record's ninth phrase is
     its outro, a budgeted cycle whose skipped-stab bars take three chords (FOCUS on loses the same three: 107) */
  must('the chord lane now plays nearly the whole record', bars.size>=116,
       bars.size+' bars (it was 112 with FOCUS on, 125 with it off)');

  console.log('');
  console.log('the readout');
  must('laneResting and laneRestingNow exist', typeof laneResting==='function'&&typeof laneRestingNow==='function');
  must('and the grid reads them without deciding anything', typeof paintResting==='function'&&(()=>{
       const d0=decks[state.primary], pl=d0.playing, run=transport.running; d0.playing=true; transport.running=true; d0.resting={};
       laneResting(d0,'chd','a reason the grid did not invent'); paintResting._sig=null; paintResting();
       const shown=String(byId('restingWhy').innerHTML||'');
       d0.resting={}; paintResting._sig=null; paintResting(); const gone=String(byId('restingWhy').innerHTML||'')==='';
       d0.playing=pl; transport.running=run; return shown.indexOf('a reason the grid did not invent')>=0&&gone; })(), 'it prints the reason it is handed, and nothing once there is none');
  /* a reason is recorded only when the pattern wanted the step */
  const d2=decks[1]; d2.resting={};
  laneResting(d2,'chd','a test reason');
  must('a recorded reason is reported while it is fresh', laneRestingNow(d2).some(r=>r.lane==='chd'&&r.why==='a test reason'));
  AC.currentTime+=60;
  must('and is dropped once it is stale', laneRestingNow(d2).length===0, 'a reason older than eight beats is not "now"');

  console.log('');
  console.log('and FOCUS, when you do switch it on, reports itself');
  state.fgFocus=true;
  const d3=decks[0]; d3.resting={}; loadDeck(0,tr); transport.running=true;
  /* every reason the stabs give, not only the last one kept (v1.471: the outro's skipped stabs came after FOCUS's last rest) */
  const whys=new Set(), lr=laneResting; laneResting=function(d9,lane,why){ if(lane==='chd') whys.add(why); return lr.apply(this,arguments); };
  try{ for(let i=0;i<tr.totalBars*16;i++){ try{ scheduleDeckStep(d3,AC.currentTime+i*stepDur,stepDur); }catch(e){ d3.step++; } } } finally{ laneResting=lr; }
  const seen={}; Object.keys(d3.resting||{}).forEach(k=>seen[k]=d3.resting[k].why);
  P('lanes that reported a rest', Object.keys(seen).join(', ')||'none');
  const focusWhy=[...whys].find(w=>/FOCUS is exposing the groove/.test(w));
  must('the stabs name FOCUS as the gate that rested them',
       !!focusWhy, focusWhy||(seen.chd||'nothing recorded'));
  must('the reason is the gate\\'s own words, from the site', (()=>{ state.fgFocus=false; const d4=decks[0]; d4.resting={}; loadDeck(0,tr); transport.running=true;
       for(let i=0;i<tr.totalBars*16;i++){ try{ scheduleDeckStep(d4,AC.currentTime+i*stepDur,stepDur); }catch(e){ d4.step++; } }
       return !/FOCUS/.test((d4.resting.chd||{}).why||''); })(), 'with FOCUS off, no lane ever names it');
  state.fgFocus=false;
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
