require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.473 -- KEEP IT DANCEABLE. By request: "Not all styles are danceable ... After 15 minutes it can be that the
   system has deviated to a song which has the correct tempo, but is not really danceable (the 4 on the floor). Could
   you suggest and add an option to keep the set danceable?" The house window admits 31 styles and 12 are not
   four-on-the-floor; over 40 simulated nights 37% of the walk's picks were one of them, the first at a median 33 min.
     1  the option: a "rhythm" select in What plays next, four on the floor by default; the styles it admits are the
        registry's four-on-the-floor ones, and every record of them carries its kick on the beat;
     2  the walk keeps to the floor, night after night -- and with the option off it is as it was;
     3  a commission's style and its blend partner are four-on-the-floor; the night's beatless interlude still comes
        (v1.474, by request: "Allow beatless interludes when 'four on the floor' is on"), in a four-on-the-floor style,
        its kick back at the re-entry;
     4  a request still plays whatever it asks for, and the walk comes back to the floor after it;
     5  a theme steers to its danceable members, the floor asks only for what the walk can give, and a house night
        still closes on a four-on-the-floor record (the closers that reach the window all are: no gate is needed);
     6  switching it on steers out of a style off the floor; the night keeps the setting, and a resumed night shows it;
     7  a dead end -- a style with no neighbour the walk admits, robot pop on a four-on-the-floor night -- holds for a
        record or two and the walk moves on, to the nearest styles on the graph it admits (v1.475, by request; it had
        held until the next chapter jump, six records running on a walk-only night); where the walk admits nothing
        else it stays, and with any rhythm robot pop drifts to its neighbours as before;
     8  where the window, the theme and the rhythm together leave one style, or none, the log says so, once (v1.476, by
        request), and it is true: the walk stays on that one style all night -- a chapter jump no longer steps outside
        the settings for a record -- and where the nearest band is the record's own there is no jump to itself.
   Every section fails on v1.472 (no such option); the interlude's check fails on v1.473, which held it back,
   section 7 on v1.474 and section 8 on v1.475. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const HAS=typeof danceOk==='function', FF=n=>!!(STYLES[n]&&STYLES[n].fourFloor);
  /* a night of the walk alone: a record every 5.5 minutes from doors, the hour's phase moving with the clock */
  const night=(seed,picks)=>{ RND=mulberry32(seed); state.curStyle='deep minimal'; state.reqQueue=[]; state.steerTo=null; state.lastJump=0; state.floorWant=null; state.themeSet=null;
    transport.startedAt=0; let t=0; const out=[]; for(let i=0;i<picks;i++){ AC.currentTime=(t+=330); const s=nextStyle(); state.curStyle=s; out.push([s,t]); } return out; };

  console.log('1  the option');
  { const sel=(HTML.match(/<select id="danceSel"[\\s\\S]*?<\\/select>/)||[''])[0];
    must('1  a rhythm select, four on the floor by default', /value="1" selected>four on the floor/.test(sel)&&/value="0">any rhythm/.test(sel)&&state.danceOnly===true, sel?'found':'none');
    const ok=STYLE_NAMES.filter(themeOk), off=STYLE_NAMES.filter(n=>tempoOk(n)&&!themeOk(n));
    must('1  what it admits is the registry\\u2019s four-on-the-floor', HAS&&ok.length>=15&&ok.every(FF)&&off.every(n=>!FF(n)), ok.length+' styles walk, '+off.length+' wait: '+off.slice(0,5).join(', ')+'...');
    /* the body's kick: 0/4/8/12, or the licensed broken exception (afro house's, on a pure commission), which nails
       beats one to three and moves the fourth */
    let recs=0, four=0, brk=0; for(const st of ok) for(let i=0;i<8;i++){ const S=STYLES[st]; const t=composeTrack({seed:(i*7919+101)>>>0,style:st,camelot:1+(i%12),bpm:Math.round((S.tempo[0]+S.tempo[1])/2),energy:3+(i%6)}); recs++;
      const k=t.kick||[]; if(k.join()==='0,4,8,12') four++; else if(k[0]===0&&k[1]===4&&k[2]===8) brk++; }
    must('1  ...and every record of them a kick on the beat', recs>0&&four+brk===recs, four+' of '+recs+' on all four, '+brk+' with a late fourth'); }

  console.log('');
  console.log('2  the walk keeps to the floor');
  { let n=0, offF=0; for(let k=0;k<40;k++) for(const [s] of night(1000+k,24)){ n++; if(!FF(s)) offF++; }
    must('2  40 nights of 24 records: every pick four-on-the-floor', HAS&&offF===0, offF+' of '+n+' off the floor');
    if(HAS) state.danceOnly=false; let n2=0, off2=0; const first=[];
    for(let k=0;k<40;k++){ let f=null; for(const [s,t] of night(1000+k,24)){ n2++; if(!FF(s)){ off2++; if(f==null) f=t/60; } } if(f!=null) first.push(f); }
    if(HAS) state.danceOnly=true; first.sort((a,b)=>a-b);
    must('2  with any rhythm, as before', HAS&&off2/n2>.2, (100*off2/n2).toFixed(0)+'% off the floor, the first at a median '+Math.round(first[first.length>>1]||0)+' min'); }

  console.log('');
  console.log('3  commissions');
  { RND=mulberry32(77); state.curStyle='tech house'; state.played=10; state.interludeDone=false; state.reqQueue=[]; state.steerTo=null; state.lastJump=0; state.themeSet=null;
    let cur=composeTrack({seed:7,style:'tech house',camelot:5,bpm:125,energy:5}), n=0, offS=0, offM=0, mixes=0, inter=0, ilOk=0, t=0, four=0, late=0;
    for(let i=0;i<160;i++){ AC.currentTime=(t+=330); state.arcManual=true; state.arcValue=3+(i%4);   // low arcs, where an interlude would come
      const sp=planCommission(cur); n++; if(!FF(sp.style)) offS++; if(sp.mix){ mixes++; if(!FF(sp.mix.b)) offM++; } if(sp.interlude) inter++;
      state.interludeDone=false; const tr=composeTrack(sp), k=tr.kick||[];
      /* the body's kick: 0/4/8/12, or the licensed broken exception, which nails beats one to three and moves the
         fourth -- afro house's, and a blend's whose contract does not hold it (about 2% of a danceable night) */
      if(k.join()==='0,4,8,12') four++; else if(k[0]===0&&k[1]===4&&k[2]===8) late++;
      /* an interlude: in the walk's style, beatless through its interlude sections, the kick back at the re-entry */
      if(sp.interlude){ const il=tr.sections.filter(x=>x.n==='interlude'), re=tr.sections.find(x=>x.n==='re-entry');
        if(FF(sp.style)&&il.length&&il.every(x=>!x.m.k)&&re&&re.m.k) ilOk++; }
      cur=tr; }
    state.arcManual=false;
    must('3  every commission\\u2019s style is four-on-the-floor', HAS&&offS===0, offS+' of '+n);
    must('3  and every blend partner', HAS&&mixes>20&&offM===0, offM+' of '+mixes+' blends');
    must('3  the beatless interlude still comes, in a floor style', HAS&&inter>0&&ilOk===inter, inter+' in '+n+' low-arc commissions, '+ilOk+' four-on-the-floor, kickless, kick back at the re-entry');
    must('3  and every record has its kick on the beat', HAS&&four+late===n, four+' on all four, '+late+' with the fourth moved, '+(n-four-late)+' off it'); }

  console.log('');
  console.log('4  a request still plays, and the walk comes back');
  { RND=mulberry32(9); state.curStyle='deep minimal'; state.reqQueue=['uk garage']; state.steerTo=null; state.floorWant=null; AC.currentTime+=400;
    const said=[]; const dl=djLog; djLog=m=>said.push(String(m)); const s1=nextStyle(); djLog=dl;
    state.reqQueue=[]; state.curStyle=s1; const after=[]; for(let i=0;i<4;i++){ AC.currentTime+=330; const s=nextStyle(); state.curStyle=s; after.push(s); }
    must('4  a request for UK garage plays UK garage', s1==='uk garage', s1);
    must('4  ...and says it is not four-on-the-floor', said.some(m=>/not four-on-the-floor/.test(m)), said.filter(m=>/floor/.test(m)).join(' | ').slice(0,90));
    must('4  the next records are back on the floor', HAS&&after.every(FF), after.join(', ')); }

  console.log('');
  console.log('5  the theme, the floor and the closer');
  { const sel=document.getElementById('themeSel'); let steers=0, offT=0;
    for(let k=0;k<40;k++){ state.curStyle='uk garage'; state.steerTo=null; state.reqQueue=[]; RND=mulberry32(300+k);
      if(sel&&sel.onchange){ sel.value='rave'; sel.onchange({target:{value:'rave'}}); } if(state.steerTo){ steers++; if(!FF(state.steerTo)) offT++; } }
    must('5  a theme steers only to its danceable members', HAS&&steers>10&&offT===0, offT+' of '+steers+' rave steers off the floor');
    state.themeSet=null; state.themeName=null;
    /* the floor's asks: a flat crowd on tech house, whose harder neighbours are electro breaks, UK garage and two
       four-on-the-floor styles -- v1.472 asked for the first two half the time, and the walk could give neither */
    initAudio(); initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
    const tr=composeTrack({seed:9,camelot:4,bpm:125,energy:5,style:'tech house'}); loadDeck(0,tr); state.primary=0;
    const d=decks[0], g=tr.sections.find(s=>/groove/.test(s.n))||tr.sections[1], bar=g.b+2; d.step=bar*16; d.barCache=barMutations(tr,bar); d.barCache.bar=bar;
    const hard=(STYLES['tech house'].adj||[]).filter(s=>(STYLE_E[s]||5)>=(STYLE_E['tech house']||5)&&tempoOk(s)), hardOff=hard.filter(s=>!FF(s));
    let asks=0, offA=0; const keep=state.crowd, R0=RND;
    for(let k=0;k<1500;k++){ state.crowd=20; state.crowdP=0; state.floorWant=null; state.lastFloorAsk=-1e9; RND=mulberry32(500+k);
      try{ barFilters(d,bar,AC.currentTime+.1,tr); }catch(e){}
      if(state.floorWant){ asks++; if(!FF(state.floorWant.style)) offA++; } }
    RND=R0; state.crowd=keep; state.floorWant=null;
    must('5  a flat floor asks only for what the walk can give', HAS&&hardOff.length>0&&asks>10&&offA===0, offA+' of '+asks+' asks off the floor ('+hardOff.join(', ')+' wait)');
    const cl=closingPlan({bpm:124,camelot:8,camelotOut:8,rootMidi:24,scale:[0,2,3,5,7,8,10]});
    must('5  a house night still closes four-on-the-floor', FF(cl.style), cl.style+' at '+cl.bpm+' BPM'); }

  console.log('');
  console.log('6  switching, and the night');
  { const el=document.getElementById('danceSel');
    if(el&&el.onchange){ el.value='0'; el.onchange({target:el}); }
    const offNow=state.danceOnly===false;
    state.curStyle='uk garage'; state.steerTo=null; state.reqQueue=[]; RND=mulberry32(3);
    if(el&&el.onchange){ el.value='1'; el.onchange({target:el}); }
    must('6  any rhythm, then four on the floor: it steers off UK garage', offNow&&state.danceOnly===true&&!!state.steerTo&&FF(state.steerTo), 'steering to '+state.steerTo);
    transport.running=true; transport.startedAt=0; state.nightOver=false; state.danceOnly=false; let kept=null;
    try{ saveNight(); kept=JSON.parse(localStorage.getItem('endless-night')||'{}').danceOnly; }catch(e){}
    state.danceOnly=true; transport.running=false;
    must('6  the night keeps the setting', kept===false, 'saved danceOnly '+kept);
    /* resumed, the setting is written back to the select and to the dropdown drawn over it (themeSelects) */
    let synced=0; if(el) el._dselSync=()=>{ synced++; };
    if(typeof setDanceOnly==='function') setDanceOnly(false,true);
    const shown=el&&el.value; if(typeof setDanceOnly==='function') setDanceOnly(true,true); if(el) el._dselSync=null;
    must('6  ...and a resumed night shows it on the dropdown', shown==='0'&&synced>0, 'select '+shown+', drawn dropdown synced '+synced+'x'); }

  console.log('');
  console.log('7  a dead end is left after a record or two');
  { state.danceOnly=true; state.themeSet=null; state.themeName=null; state.tempoWin=TEMPO_WIN_DEFAULT.slice(); state.reqQueue=[]; state.floorWant=null;
    const RP='robot pop', own=STYLES[RP].adj, dead=!own.some(walkOk);
    /* from robot pop, 35 minutes into the night (the doors, then building: robot pop is in both hours), no chapter jump
       ever due -- the jump is the old way out, and the one this section is not about */
    const stint=(seed,cap)=>{ RND=mulberry32(seed); state.curStyle=RP; state.styleRun=1; state.steerTo=null; state.lastJump=AC.currentTime; transport.startedAt=AC.currentTime-35*60;
      const L=[]; const dl=djLog; djLog=m=>L.push(String(m)); let n=1, out=null;
      try{ for(let i=0;i<cap;i++){ AC.currentTime+=330; state.lastJump=AC.currentTime; const s=nextStyle(); state.curStyle=s; if(s===RP) n++; else { out=s; break; } } } finally{ djLog=dl; }
      return {n,out,said:L.some(m=>/has no neighbour the walk admits/.test(m))}; };
    const R=[]; for(let k=0;k<200;k++) R.push(stint(7000+k,6));
    const one=R.filter(r=>r.n===1).length, two=R.filter(r=>r.n===2).length, more=R.filter(r=>r.n>2).length;
    const twoSteps=t=>!!t&&walkOk(t)&&!own.includes(t)&&own.some(nb=>(STYLES[nb].adj||[]).includes(t));
    must('7  robot pop has no neighbour on the floor', dead, own.join(', ')+': none four-on-the-floor in the window');
    must('7  ...so it plays a record or two, then the walk moves on', HAS&&more===0&&one>0&&two>0, one+' stints of one record, '+two+' of two, '+more+' longer (v1.474: until the chapter jump)');
    must('7  to the nearest styles the walk admits, and says so', HAS&&R.every(r=>twoSteps(r.out)&&r.said), R.filter(r=>twoSteps(r.out)).length+' of '+R.length+' two steps away on the graph: '+[...new Set(R.map(r=>r.out))].slice(0,6).join(', ')+'...');
    /* the walk alone, the same 40 nights as section 2: the longest stint on robot pop */
    let longest=0; for(let k=0;k<40;k++){ let run=0; for(const [s] of night(1000+k,24)){ run=(s===RP)?run+1:0; if(run>longest) longest=run; } }
    must('7  40 nights of the walk: robot pop at most two in a row', HAS&&longest<=2, 'longest '+longest+' (v1.474: 6, every time it came)');
    /* a theme of one: rave keeps only acid on a four-on-the-floor night in the house window -- nothing else to go to */
    state.themeSet=THEMES.rave; state.themeName='rave'; RND=mulberry32(11); state.curStyle='acid'; state.styleRun=3; state.lastJump=AC.currentTime; state.steerTo=null;
    const only=STYLE_NAMES.filter(walkOk); AC.currentTime+=330; const s9=nextStyle(); state.themeSet=null; state.themeName=null;
    must('7  where the walk admits nothing else, it stays', only.length===1&&s9==='acid', 'rave admits '+only.join(', ')+'; the walk gives '+s9);
    /* any rhythm: robot pop has neighbours again, and the walk drifts to them as it did */
    state.danceOnly=false; const R2=[]; for(let k=0;k<60;k++) R2.push(stint(9000+k,6)); state.danceOnly=true;
    must('7  with any rhythm robot pop drifts to its own neighbours', R2.every(r=>!r.said&&(!r.out||own.includes(r.out))), [...new Set(R2.map(r=>r.out||'(stays)'))].join(', ')); }

  console.log('');
  console.log('8  the settings say when they leave one style, or none');
  { const th=document.getElementById('themeSel'), pre=document.getElementById('tempoPre'), dn=document.getElementById('danceSel');
    const said=[]; const dl=djLog; djLog=m=>said.push(String(m).replace(/<[^>]*>/g,''));
    const fits=()=>said.filter(m=>/fits tonight/.test(m));
    state.danceOnly=true; state.themeSet=null; state.themeName=null; state.tempoWin=TEMPO_WIN_DEFAULT.slice(); state.walkRoomSaid=undefined; state.curStyle='deep minimal'; state.steerTo=null; state.reqQueue=[];
    if(th&&th.onchange){ th.value='rave'; th.onchange({target:{value:'rave'}}); }
    const one=fits()[0]||'';
    must('8  rave, four on the floor, the house window: only acid', /only acid fits tonight/.test(one)&&/118.128 BPM window/.test(one)&&/rave theme/.test(one)&&/four on the floor/.test(one), one.slice(0,100)||'(nothing said)');
    if(th&&th.onchange){ th.value='rave'; th.onchange({target:{value:'rave'}}); }
    must('8  ...said once: the same settings again add nothing', fits().length===1, fits().length+' line(s)');
    /* the walk under them, chapter jumps due all along */
    let jumps=0; const walk=(start,seed)=>{ RND=mulberry32(seed); state.curStyle=start; state.styleRun=1; state.lastJump=0; state.steerTo=null; state.floorWant=null; transport.startedAt=0;
      const out=[]; let t=0; for(let i=0;i<24;i++){ AC.currentTime=(t+=330); const n0=said.length; const s=nextStyle(); state.curStyle=s; out.push(s); if(said.slice(n0).some(m=>/CHAPTER JUMP/.test(m))) jumps++; } return out; };
    const W=walk('acid',21), outside=W.filter(x=>x!=='acid');
    must('8  ...and true: the walk stays on acid all night', outside.length===0, outside.length+' of 24 records outside the settings'+(outside.length?' ('+[...new Set(outside)].join(', ')+')':'')+', '+jumps+' chapter jumps');
    state.themeSet=null; state.themeName=null; if(th) th.value='';
    const before=fits().length;
    if(pre&&pre.onchange) pre.onchange({target:{value:'84,110'}});
    const none=fits().slice(before)[0]||'';
    must('8  four on the floor in the downtempo window: none fits', /no style fits tonight/.test(none)&&/robot pop/.test(none), none.slice(0,110)||'(nothing said)');
    jumps=0; const W2=walk('robot pop',22), self=said.filter(m=>/leaving robot pop for robot pop/.test(m)).length;
    must('8  ...robot pop, nearest, all night, with no jump to itself', W2.every(x=>x==='robot pop')&&self===0&&jumps===0, W2.filter(x=>x==='robot pop').length+' of 24 robot pop, '+self+' jumps from robot pop to robot pop');
    if(pre&&pre.onchange) pre.onchange({target:{value:'118,128'}});
    const quiet=fits().length;
    if(pre&&pre.onchange) pre.onchange({target:{value:'84,110'}});
    must('8  widened, nothing to say; narrowed again, said again', fits().length===quiet+1&&quiet===before+1, (quiet-before-1)+' line(s) for the house window, then '+(fits().length-quiet));
    djLog=dl; state.tempoWin=TEMPO_WIN_DEFAULT.slice(); state.walkRoomSaid=undefined; }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
