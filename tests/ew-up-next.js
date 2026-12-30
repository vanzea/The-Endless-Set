require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.499 -- THE RECORD LINED UP SHOWS ON THE DECK IT WILL PLAY ON ("when a new track is line up I'd like to see it's
   style"). Until v1.498 the free deck said "DECK B . idle" until the record arrived on it. Now, from the moment it is
   queued, that deck shows NEXT, its name, its key, its style, its tempo, its arrangement and how it will come in.
   The deck cards are given real children here (the harness's mock hands every querySelector the same element).
     1  a night through the real scheduler (the opener of seed 4): idle until the next record is queued; from then
        the free deck shows it, on the frame after; the live deck is unchanged
     2  when the blend loads it, the deck shows the record itself, and no longer NEXT
     3  after the handover the deck it left is idle, then shows the next record when it is queued
     4  a slam: through the brake (the record moves to slamPending) it still shows, as SLAM
     5  a bridge: the bridge and what follows it; while it plays, the deck it left shows the record after it
     6  CLOSE: the queued record is shelved (idle), then the closer shows as the last record
     7  a hybrid: its style with its partner, its mix in the badge's title, on the live deck too
     8  the frame loop: a record queued while paused shows on the next frame; frames that change nothing write nothing
     9  the name is escaped
   Fails on v1.498, which has no deckNext. */
global.__IV=[]; global.setInterval=(f,ms)=>{ __IV.push({f,ms:ms||0,acc:0}); return __IV.length; }; global.clearInterval=()=>{};
/* a deck card with its own children: textContent and innerHTML write the same thing, as in a browser */
const unH=s=>String(s).replace(/<[^>]*>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');
const escT=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
global.__W=0;   // writes to the deck cards: their text, and the next class
global.mkCard=function(id){ const kids={}, cls=new Set();
  const child=k=>kids[k]||(kids[k]=(()=>{ const o={style:{},_h:''};
    Object.defineProperty(o,'textContent',{get(){ return unH(o._h); },set(v){ __W++; o._h=escT(v); }});
    Object.defineProperty(o,'innerHTML',{get(){ return o._h; },set(v){ __W++; o._h=String(v); }});
    return o; })());
  return {id,style:{},dataset:{},cls,kids,child,
    classList:{add(c){ if(c==='next') __W++; cls.add(c); },remove(c){ if(c==='next') __W++; cls.delete(c); },   // the platter's halt class is toggled every frame, as it always was: not this suite's
      toggle(c,f){ if(c==='next') __W++; if(f===undefined){ cls.has(c)?cls.delete(c):cls.add(c); } else if(f) cls.add(c); else cls.delete(c); },contains(c){ return cls.has(c); }},
    querySelector(s){ return child(s); },querySelectorAll(){ return []; }}; };
global.unH=unH;
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOG=[]; djLog=function(m){ LOG.push([AC.currentTime,String(m).replace(/<[^>]*>/g,'')]); }; clog=function(){};
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  initAudio(); CT=()=>AC.currentTime; initMeters();
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  if(typeof deckNext!=='function'||typeof nextSync!=='function'){ must('the free deck shows the record lined up for it', false, 'no deckNext (v1.498)'); process.exit(1); }
  const C=[mkCard('#deck0'),mkCard('#deck1')]; __EL['#deck0']=C[0]; __EL['#deck1']=C[1];
  const card=i=>({name:unH(C[i].child('.tname')._h), meta:unH(C[i].child('.tmeta')._h), metaH:C[i].child('.tmeta')._h, nameH:C[i].child('.tname')._h,
                  how:unH(C[i].child('.secname')._h), prog:(C[i].child('.prog')._h.match(/<i /g)||[]).length, next:C[i].cls.has('next')});
  const says=(i,tr)=>{ const c=card(i); return c.next&&c.name==='NEXT'+tr.name&&c.meta.indexOf(tr.camelot+'A \\u00b7 '+tr.key)>=0&&c.meta.indexOf(deckStyle(tr))>=0&&c.meta.indexOf(tr.bpm+' BPM')>=0&&c.prog===tr.sections.length; };
  const idle=i=>{ const c=card(i); return !c.next&&c.meta==='DECK '+(i?'B':'A')+' \\u00b7 idle'; };
  const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } }
    for(const I of __IV){ I.acc+=25; if(I.acc>=I.ms){ I.acc=0; try{ I.f(); }catch(e){} } } };
  /* a frame of the paint loop after every tick: nextSync, which uiLoop runs first thing (part 8 checks that it does) */
  const run=(secs,o)=>{ o=o||{}; const n=Math.round(secs/.025); for(let k=0;k<n;k++){ AC.currentTime+=.025; try{ tick(); }catch(e){} drain(); if(k%40===39) fireEnded(); nextSync(); if(o.each) o.each(k); if(o.stop&&o.stop()) return true; } return false; };
  const open=()=>{ decks[0]=mkDeck(0); decks[1]=mkDeck(1); for(const d of decks) deckSleep(d,NOW());
    Object.assign(state,{inTransition:false,queued:null,slamPending:null,afterBridge:null,commissioning:false,preMatch:false,closing:false,closerDue:false,nightOver:false,jamOn:false,loopOn:false,jamState:null,primary:0});
    seedRender(4); state.personaIdx=0; state.personaRun=0; state.personaLen=4; AC.currentTime+=1; LOG.length=0;
    transport.startedAt=NOW(); transport.running=true; state.curStyle='deep minimal'; state.lastJump=NOW(); state.nightMotif=[0,3,7,10]; state.lastNightQuote=NOW();
    const tr=composeTrack({camelot:8,bpm:124,energy:4,style:state.curStyle}); tr.status='queued'; state.catalog.push(tr);
    transport.bpm=transport.targetBpm=tr.bpm; loadDeck(0,tr); decks[0].audio.g.gain.setTargetAtTime(.9,NOW(),.3); decks[0].xGain=1; transport.nextT=NOW()+.1;
    renderDeckUI(1); nextSync(); return tr; };

  console.log('1  a night: the next record shows on the free deck from the moment it is queued');
  const t0=open();
  must('1  before anything is queued, deck B is idle', idle(1)&&!deckNext(1), JSON.stringify(card(1).meta));
  let lag=null, seenIdle=true;
  run(900,{each:()=>{ if(!state.queued&&!idle(1)) seenIdle=false; },stop:()=>!!state.queued});
  const q1=state.queued; lag=q1&&says(1,q1)?0:null;
  must('1  ...and stays idle until then', seenIdle, seenIdle?'idle every frame':'it changed early');
  must('1  queued: deck B shows NEXT, its name, key, style, tempo and arrangement', !!q1&&says(1,q1), q1?JSON.stringify(card(1).name+' | '+card(1).meta)+', '+card(1).prog+' sections':'nothing queued in 900 s');
  must('1  ...on the frame it was queued', lag===0);
  must('1  ...and how it will come in', !!q1&&/^lined up \\u00b7 /.test(card(1).how), JSON.stringify(card(1).how));
  must('1  deck A still shows its own record, not NEXT', !card(0).next&&deckNext(0)===null, JSON.stringify(card(0).name));

  console.log('');
  console.log('2  the blend loads it');
  run(900,{stop:()=>!!decks[1].track});
  must('2  deck B shows the record itself: no NEXT, not dashed', decks[1].track===q1&&!card(1).next&&card(1).name===q1.name&&card(1).meta.indexOf(deckStyle(q1))>=0, JSON.stringify(card(1).name+' | '+card(1).meta));

  console.log('');
  console.log('3  after the handover');
  run(900,{stop:()=>!state.inTransition&&!decks[0].track});
  const was=idle(0)||(state.queued&&says(0,state.queued));
  must('3  the deck it left is free: idle (or already showing what is next)', !!was&&state.primary===1, JSON.stringify(card(0).meta));
  run(900,{stop:()=>!!state.queued});
  must('3  the next record shows on deck A, the free one now', !!state.queued&&says(0,state.queued)&&!card(1).next, state.queued?JSON.stringify(card(0).name+' | '+card(0).meta):'nothing queued');

  console.log('');
  console.log('4  a slam');
  { open(); run(900,{stop:()=>!!state.queued}); const q=state.queued; if(q){ q.slam=true; q.ddrop=false; }
    nextSync(); const a=q&&says(1,q)&&/SLAM/.test(card(1).how);
    run(900,{stop:()=>!!state.slamPending}); const b=state.slamPending===q&&!state.queued&&says(1,q)&&/SLAM/.test(card(1).how);
    must('4  queued as a slam, it says SLAM', !!a, JSON.stringify(card(1).how));
    must('4  ...and still shows through the brake (it is in slamPending then)', !!b, state.slamPending?'shown':'no brake reached');
    run(60,{stop:()=>decks[1].track===q});
    must('4  ...until it drops on the deck', decks[1].track===q&&!card(1).next&&card(1).name===q.name, JSON.stringify(card(1).name)); }

  console.log('');
  console.log('5  a bridge');
  { const cur=open(); const nx=composeTrack({camelot:9,bpm:128,energy:5,style:'tech house'}), br=composeBridge(cur,nx);
    state.queued=br; state.afterBridge=nx; nextSync();
    must('5  the bridge, and what follows it', says(1,br)&&card(1).how==='lined up \\u00b7 a drums-only bridge into '+nx.name, JSON.stringify(card(1).how));
    { const hy=composeTrack({camelot:9,bpm:128,energy:5,style:'tech house',mix:{b:'deep house',w:.4}}), b2=composeBridge(cur,hy); state.queued=b2; state.afterBridge=hy; nextSync();
      must('5  ...and the style it leads to, where its badge cannot say it (a hybrid)', b2.genre==='tech house'&&card(1).how.indexOf(hy.name+' \\u00b7 '+deckStyle(hy))>=0, JSON.stringify(card(1).how)); }
    state.queued=br; state.afterBridge=nx; nextSync();
    loadDeck(1,br); state.queued=null; nextSync();
    must('5  the bridge on the deck: shown as itself', !card(1).next&&card(1).name===br.name);
    state.primary=1; endTrack(decks[0],NOW()); nextSync();
    must('5  while it plays, the deck it left shows the record after it', says(0,nx)&&card(0).how==='after the bridge', JSON.stringify(card(0).name+' | '+card(0).how)); }

  console.log('');
  console.log('6  CLOSE');
  { open(); run(900,{stop:()=>!!state.queued}); const q=state.queued;
    EL('#closeBtn').onclick({}); nextSync();
    must('6  the record that was queued is shelved: the deck is idle again', !!q&&q.status==='shelved'&&idle(1), q?q.status+', '+JSON.stringify(card(1).meta):'nothing queued');
    run(5,{stop:()=>!!(state.queued&&state.queued.closer)});
    must('6  ...then the closer shows, as the last record', !!(state.queued&&state.queued.closer)&&says(1,state.queued)&&/the last record/.test(card(1).how), JSON.stringify(card(1).how)); }

  console.log('');
  console.log('7  a hybrid');
  { open(); const hy=composeTrack({camelot:8,bpm:124,energy:4,style:'dub techno',mix:{b:'deep minimal',w:.3}});
    state.queued=hy; nextSync(); const lab='dub techno \\u00d7 deep minimal';
    must('7  its style with its partner', !!hy.styleMix&&deckStyle(hy)===lab&&card(1).meta.indexOf(lab)>=0, JSON.stringify(card(1).meta));
    must('7  ...its mix in the badge\\u2019s title', card(1).metaH.indexOf('title="'+hy.styleMix+'"')>=0, hy.styleMix);
    state.queued=null; loadDeck(1,hy);
    must('7  ...and on the live deck the same', card(1).meta.indexOf(lab)>=0&&!card(1).next, JSON.stringify(card(1).meta));
    const pure=composeTrack({camelot:8,bpm:124,energy:4,style:'deep minimal'});
    must('7  a pure record is its style alone', deckStyle(pure)==='deep minimal'); }

  console.log('');
  console.log('8  the frame loop');
  { open(); transport.running=false; const tr=composeTrack({camelot:8,bpm:124,energy:4,style:'minimal 909'}); state.queued=tr;
    let err=null; try{ uiLoop(); }catch(e){ err=String(e&&e.message||e); }
    must('8  paused: a record queued shows on the next frame', !err&&says(1,tr), err||JSON.stringify(card(1).name));
    const w0=__W; for(let f=0;f<30;f++){ try{ uiLoop(); }catch(e){} } const w=__W-w0;
    must('8  thirty frames that change nothing write nothing to the cards', w===0, w+' writes');
    state.queued=null; try{ uiLoop(); }catch(e){}
    must('8  unqueued: idle on the next frame', idle(1), JSON.stringify(card(1).meta)); transport.running=true; }

  console.log('');
  console.log('9  the name is escaped');
  { open(); const tr=composeTrack({camelot:8,bpm:124,energy:4,style:'deep minimal'}); tr.name='Night <b>& day'; state.queued=tr; nextSync();
    must('9  as text, not markup', card(1).nameH.indexOf('Night &lt;b&gt;&amp; day')>=0&&card(1).name==='NEXTNight <b>& day', JSON.stringify(card(1).nameH)); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
