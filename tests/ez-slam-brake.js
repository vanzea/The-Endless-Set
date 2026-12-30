require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.500 -- A SLAM'S BRAKE, AND THE THINGS PRESSED INSIDE IT (review-v1.499.md, 2.1 and 2.2); AND A BAD FAVOURITE.
   A slam spins the record down for its last two bars and drops the next one cold. Three things used to go wrong when a
   hand was on the buttons in those bars:
     - a record cued inside the brake (a code, a favourite, a history replay, CLOSE's closer) was MIXED IN under it: the
       blend branch of barCommission checked everything the slam and double-drop branches check except the pending
       slam. The handover flipped the primary deck, the braking deck's endTrack no longer saw itself as the primary and
       never dropped the slam, and it dropped a whole record later -- after the closer, as the night's last four seconds,
       with nothing able to be commissioned meanwhile (28 of 58 simulated nights with a hand on the buttons);
     - CLOSE in the brake cut the record that was braking (gone in two bars anyway), not the slam's, which then dropped
       uncut and played out whole, minutes, before the closer could come in;
     - JAM in the brake set the tempo target to the SLAM record's tempo at once, and the braking record sped up (+13 BPM
       in a bar, 26-46 BPM in 22 of 58 nights); endTrack sets the tempo when the slam drops.
   And a favourite stored as null (a hand-edited store, another build on the same site) stopped the page's script at
   load: renderFavs read f.code of every entry at the top level, and nothing after it -- LOOP, JAM, the code box,
   REQUEST, the view restore -- was ever bound.
     1  a record cued in the brake waits: no handover under it, the slam drops, and nothing is left pending
     2  CLOSE in the brake: the slam drops, and the slammed record is cut where the playing one would be (34 bars on, on
        a phrase), so the closer comes in within the minute and a half after it
     3  JAM in the brake leaves the tempo to the slam
     4  a store with a null and a number among the favourites: the page boots, the good entry is kept, the buttons bind
   Fails on v1.499 (1: a blend under the brake and the slam never drops; 2: no cut; 3: the target moves; 4: the script stops). */
LS.clear(); LS.set('endless-favs',JSON.stringify([null,{code:5},{code:'TC8:abc',title:'kept'}]));   // what a hand-edited store can hold
global.mkParam=function mkParam(k){ const o={name:k,value:0,ev:[]};   // every automation call is kept on the param (ev), so uiAt can read a fader
  for(const m of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime','cancelScheduledValues','cancelAndHoldAtTime','setValueCurveAtTime'])
    o[m]=function(){ const a=[].slice.call(arguments); o.ev.push([m].concat(a)); if(o.ev.length>80) o.ev.shift(); if(m!=='cancelScheduledValues'&&m!=='cancelAndHoldAtTime'&&m!=='setValueCurveAtTime') o.value=a[0]; return o; };
  return o; };
global.__IV=[]; global.setInterval=(f,ms)=>{ __IV.push({f,ms:ms||0,acc:0}); return __IV.length; }; global.clearInterval=()=>{};
try{ eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){ LOG.push([AC.currentTime,String(m).replace(/<[^>]*>/g,'')]); }; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); CT=()=>AC.currentTime; initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } }
    for(const I of __IV){ I.acc+=25; if(I.acc>=I.ms){ I.acc=0; try{ I.f(); }catch(e){} } } };
  const run=(secs,o)=>{ o=o||{}; const n=Math.round(secs/.025); for(let k=0;k<n;k++){ AC.currentTime+=.025; try{ tick(); }catch(e){} drain(); if(k%40===39) fireEnded(); if(o.each) o.each(k); if(o.stop&&o.stop()) return true; } return false; };
  const lv=()=>{ const now=AC.currentTime; return decks.map(d=>d.playing?uiAt(d.audio.g.gain,now)*uiAt(d.audio.gCut.gain,now):0); };
  /* the quiet stretches and the seconds a deck plays behind a shut fader, outside a handover */
  const watch=secs=>{ let q=0, longest=0, zombie=0; run(secs,{each:k=>{ if(k%4) return; const L=lv();
      if(Math.max(L[0],L[1])<.05){ q+=.1; longest=Math.max(longest,q); } else q=0;
      if(!state.inTransition&&decks[1-state.primary].playing&&L[1-state.primary]<.05) zombie+=.1; }}); return {longest,zombie}; };
  const open=()=>{ decks[0]=mkDeck(0); decks[1]=mkDeck(1); for(const d of decks) deckSleep(d,NOW());
    Object.assign(state,{inTransition:false,queued:null,slamPending:null,afterBridge:null,commissioning:false,preMatch:false,closing:false,nightOver:false,jamOn:false,loopOn:false,jamState:null,primary:0});
    seedRender(4); state.personaIdx=0; state.personaRun=0; state.personaLen=4; AC.currentTime+=1; LOG.length=0;
    transport.startedAt=NOW(); transport.running=true; state.curStyle='deep minimal'; state.lastJump=NOW(); state.nightMotif=[0,3,7,10]; state.lastNightQuote=NOW();
    const tr=composeTrack({camelot:8,bpm:124,energy:4,style:state.curStyle,speechBoost:true}); tr.status='queued'; state.catalog.push(tr);
    transport.bpm=transport.targetBpm=tr.bpm; loadDeck(0,tr); decks[0].audio.g.gain.setTargetAtTime(.9,NOW(),.3); decks[0].xGain=1; transport.nextT=NOW()+.1; };
  const toSlam=()=>{ run(900,{stop:()=>!!state.queued}); if(state.queued){ state.queued.slam=true; state.queued.ddrop=false; } return run(900,{stop:()=>!!state.slamPending}); };
  const dropped=()=>LOG.some(x=>/SLAM \\u2014/.test(x[1]));
  const cueOne=()=>{ const c=composeTrack({camelot:8,bpm:126,energy:5,style:'tech house'}); c.status='queued'; state.catalog.push(c); state.queued=c; return c; };

  console.log('1  a record cued inside the brake');
  { open(); const ok=toSlam(); const pend=state.slamPending; const cue=cueOne(); let under=false; const t0=AC.currentTime;
    run(14,{each:()=>{ if(state.inTransition&&state.slamPending) under=true; }});
    const dr=LOG.find(x=>/SLAM \\u2014/.test(x[1]));
    must('1  the brake was reached',ok&&!!pend,ok?(pend?'pending: '+pend.name:'no slam pending'):'no slam reached');
    must('1  nothing is mixed in under the brake',!under,under?'a blend started with the slam still pending (v1.499)':'no handover while it was pending');
    must('1  the slam drops',!!dr&&dr[0]-t0<14,dr?('after '+(dr[0]-t0).toFixed(1)+' s'):'it did not (v1.499: a record later)');
    must('1  and nothing is left pending',state.slamPending===null,state.slamPending?'still pending: '+state.slamPending.name:'');
    must('1  the cued record is still cued, to come in from the slam record',state.queued===cue&&!state.inTransition,state.queued?(state.queued===cue?'queued':'another record is queued'):'it was lost'); }

  console.log('');
  console.log('2  CLOSE inside the brake');
  { open(); const ok=toSlam(); run(1); EL('#closeBtn').onclick({}); const t0=AC.currentTime;
    run(20,{stop:()=>dropped()&&state.slamPending===null});
    const dr=LOG.find(x=>/SLAM \\u2014/.test(x[1])); const live=decks[state.primary], tr=live&&live.track;
    const cut=live&&live.cutBar, drop=tr?dropBarFor(tr):0;
    must('2  the slam drops',ok&&!!dr,dr?('after '+(dr[0]-t0).toFixed(1)+' s'):'it did not');
    must('2  the slammed record is cut, 34 bars on from where it drops (and up to 7 for the phrase)',cut!=null&&cut>=drop+34&&cut<=drop+41,cut==null?'not cut (v1.499: it plays out whole)':'cut at bar '+cut+', it drops at '+drop);
    run(160,{stop:()=>state.inTransition});
    const inx=LOG.find(x=>x[0]>(dr?dr[0]:t0)&&/mix-in|handover/.test(x[1]));
    must('2  and the closer blends in within a minute and a half of the slam',!!dr&&state.inTransition&&inx&&inx[0]-dr[0]<100,inx&&dr?((inx[0]-dr[0]).toFixed(0)+' s after the drop'):'it did not within 160 s'); }

  console.log('');
  console.log('3  JAM inside the brake');
  { open(); const ok=toSlam(); run(1); state.slamPending.bpm=transport.targetBpm+30; const before=transport.targetBpm; const slamBpm=state.slamPending.bpm;
    EL('#jamBtn').onclick({}); const after=transport.targetBpm;
    must('3  the tempo target stays where it was',ok&&after===before,'target '+before.toFixed(1)+' -> '+after.toFixed(1)+' (the slam record is at '+slamBpm.toFixed(0)+'; v1.499 moved it there)');
    run(20,{stop:()=>dropped()}); EL('#jamBtn').onclick({});
    must('3  the slam still drops, at its own tempo',dropped()&&Math.abs(transport.targetBpm-slamBpm)<.5,'target '+transport.targetBpm.toFixed(1)); }

  console.log('');
  console.log('4  a null among the stored favourites');
  { must('4  the page booted (its script did not stop at renderFavs)',typeof renderFavs==='function'&&Array.isArray(FAVS),'renderFavs is a function, FAVS an array');
    must('4  the entries that are not favourites are dropped, the good one kept',FAVS.length===1&&FAVS[0].code==='TC8:abc'&&FAVS[0].title==='kept',FAVS.length+' left: '+FAVS.map(f=>f.code).join(', '));
    must('4  the buttons after it are bound',typeof EL('#loopBtn').onclick==='function'&&typeof EL('#jamBtn').onclick==='function'&&typeof EL('#closeBtn').onclick==='function','LOOP, JAM and CLOSE answer a click');
    let thrown=null; try{ renderFavs(); }catch(e){ thrown=e; } must('4  and the list paints',thrown===null,thrown?String(thrown.message).slice(0,80):'renderFavs() ran'); }

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`); }catch(e){ console.log('  4  FAIL  the page\'s script stopped at load: '+String(e&&e.message).slice(0,100)); console.log('  1 CHECK(S) FAILED'); process.exit(1); }
