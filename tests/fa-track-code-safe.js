require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the page in HTML (tests/lib/harness.js)
/* v1.500 -- A TRACK CODE CANNOT RUN SCRIPT ON THE PAGE (review-v1.499.md, 3.1).
   A TC8 code carries a recipe, and the recipe carried a pin: a palette that applySketchPalette copied over the finished
   record with Object.assign. {pin:{palette:{name:"<img onerror=...>"}}} made that markup the record's name, artist, title
   and key, and the DJ log, the crate and the deck write those with innerHTML -- so a code pasted into the box, a link
   opened with ?edit= (which starts on load), a favourite or a history entry ran script on the page. Nothing in the
   code needs a pin: a sketch is replayed from its base seed and its comparison. v1.500 closes it in four places, and
   this checks each:
     1  the door: parseTrackCode rebuilds a code from the fields a build writes (musicCleanRecipe) -- a pin, a palette,
        a name, markup in the options, the corpus stamp or the room never reaches the composer; the record a hostile
        code names is the record its clean twin names; a code that is not hostile comes back byte for byte, and a
        round trip (parse, compose, write the code again) gives the same code
     2  the palette: applySketchPalette copies the fourteen fields sketchPalette writes, and no other
     3  the sinks: a night with a record's name, artist, title and key and the vocal's file name all made markup writes
        none of it raw to the log or to the crate and the deck (the strings built into HTML are escH()ed; the static
        half of this is tests/fb-names-are-escaped.js)
     4  the policy: the page forbids inline event handlers (script-src-attr 'none'), so an unescaped string that is
        ever missed still cannot run one
   Fails on v1.499: the pin renames the record (1, 2), and a tainted name is written raw (3, 4). */
const SINKS=[]; { const el0=global.el, cache=new Map();   // every innerHTML / outerHTML write the page makes on the mock DOM
  global.el=function(i){ const base=el0(i); if(cache.has(base)) return cache.get(base);
    const px=new Proxy(base,{ set(t,k,v){ if(k==='innerHTML'||k==='outerHTML') SINKS.push({sel:String(i),k,v:String(v)}); t[k]=v; return true; },
      get(t,k){ if(k==='insertAdjacentHTML') return (pos,html)=>{ SINKS.push({sel:String(i),k:'insertAdjacentHTML',v:String(html)}); }; return t[k]; } });
    cache.set(base,px); return px; }; }
global.SINKS=SINKS;
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  const LOGS=[]; djLog=function(m){ LOGS.push(String(m)); }; clog=function(m){ LOGS.push(String(m)); };
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const Q=[]; global.setTimeout=(f,ms)=>{ Q.push([ms||0,f]); return Q.length; }; global.clearTimeout=()=>{};
  global.__IV=[]; global.setInterval=(f,ms)=>{ __IV.push({f,ms:ms||0,acc:0}); return __IV.length; }; global.clearInterval=()=>{};
  initAudio(); CT=()=>AC.currentTime; initMeters();
  const clone=o=>JSON.parse(JSON.stringify(o)), enc=p=>'TC8:'+musicEncode(p);
  const PAY='<img src=x onerror="document.title=1">';
  const mk=(seed,style,extra)=>composeTrack(Object.assign({seed,style,camelot:5,bpm:124,energy:6},extra||{}));
  const baseTr=mk(777,'tech house'), baseCode=trackCode(baseTr), p0=musicDecode(baseCode.slice(4));
  const named=t=>[t.name,t.artist,t.title,t.key,t.genre].join(' | ');
  const CLEAN=typeof musicCleanRecipe==='function'?musicCleanRecipe:()=>null;   // (v1.499 has none: the checks that need it fail rather than stop the suite)

  console.log('1  a code is rebuilt at the door');
  const HOSTILE=[
    ['a pin in the spec',p=>{ p.recipe.spec.pin={palette:{name:PAY,artist:PAY,title:PAY,key:PAY,genre:PAY}}; }],
    ['a pin beside the spec',p=>{ p.recipe.pin={palette:{name:PAY,artist:PAY}}; }],
    ['a pin at the top',p=>{ p.pin={palette:{name:PAY,artist:PAY}}; }],
    ['a palette in the spec',p=>{ p.recipe.spec.palette={name:PAY}; }],
    ['a sketch in the spec',p=>{ p.recipe.spec.sketchBase=5; p.recipe.spec.sketchIdx=2; }],
    ['a name, artist, title and key in the spec',p=>{ Object.assign(p.recipe.spec,{name:PAY,artist:PAY,title:PAY,key:PAY}); }],
    ['markup in the options',p=>{ p.recipe.options={strategy:PAY,ending:PAY,breakMode:PAY,dynamics:PAY,sourceTreatment:PAY,deep:{a:{b:{c:{d:1}}}}}; }],
    ['markup in the corpus stamp',p=>{ p.corpus=PAY; }],
    ['markup in the room',p=>{ p.recipe.room={break:PAY,vox:PAY,speech:'full'}; }],
    ['markup in a guest DJ',p=>{ p.recipe.spec.guestDJ={name:PAY,behaviour:{blend:1,gest:1,jam:1,rewind:1}}; }],
    ['markup in the night motif',p=>{ p.recipe.spec.nightQuote=true; p.recipe.spec.nightMotif=[PAY,0,0,0]; }]];
  for(const [label,fn] of HOSTILE){
    const p=clone(p0); fn(p); const code=enc(p); let spec=null, tr=null, err=null;
    try{ spec=parseTrackCode(code); }catch(e){ err=e.message; }
    if(spec){ try{ tr=composeTrack(Object.assign({},spec)); }catch(e){ err='compose: '+e.message; } }
    const clean=!err&&(!spec||(!!tr&&!/[<>"]/.test(named(tr))&&!/pin|palette|sketch|artist|PAY|img/.test(Object.keys(spec).join(' '))));
    const same=!spec||(tr&&named(tr)===named(baseTr)||label==='markup in a guest DJ'||label==='markup in the night motif');
    must(label,clean&&same,err?err:!spec?'refused':'plays as the record it names: '+(tr.name));
  }
  { const p=clone(p0), Z='zzunknown';
    p[Z]=1; p.recipe[Z]=1; p.recipe.spec[Z]=1; p.recipe.options={strategy:'persistent'}; p.recipe.room={break:'full',[Z]:'full'}; p.sources={vox:{name:'a.wav',kind:'vox',[Z]:1},break:'b.wav',kit:{name:'k',picks:{kick:'k.wav',[Z+'!']:'x.wav'},[Z]:1},[Z]:1};   // (options keep any plain-worded key: they are free-form numbers and words, and markup in one is dropped -- tested above)
    const c=CLEAN(p);
    must('an unknown key is dropped at every level, the known ones kept',!!c&&JSON.stringify(c).indexOf(Z)<0&&c.sources.vox.name==='a.wav'&&c.sources.break==='b.wav'&&c.sources.kit.picks.kick==='k.wav'&&c.recipe.options.strategy==='persistent',c?JSON.stringify(c.sources).slice(0,90):'refused'); }
  { const p=clone(p0); p.recipe.spec.style='constructor'; must('a style that is not an own key is refused ("constructor")',parseTrackCode(enc(p))===null,'refused'); }
  { const codes=[]; const sty=['tech house','deep minimal','uplifting trance','dub techno','acid','amapiano','drill n bass','garage'].filter(s=>STYLES[s]);
    sty.forEach((s,i)=>codes.push(trackCode(mk(5000+i*17,s,{camelot:1+i,energy:3+i%6}))));
    codes.push(trackCode(mk(6001,'tech house',{mix:{b:sty[1],w:.35}}))); codes.push(trackCode(mk(6002,'deep minimal',{interlude:true,nightQuote:true,nightMotif:[0,3,7,10],speechBoost:true,guestDJ:{name:'Zed',behaviour:{blend:1,gest:1,jam:1,rewind:1}}})));
    { const g=musicCandidateGroup(baseTr,'ending',4); g.candidates.forEach(c=>codes.push(trackCode(c.track))); }
    let same=0, rt=0, first=''; for(const code of codes){ const p=musicDecode(code.slice(4)); const c=CLEAN(p); if(c&&JSON.stringify(c)===JSON.stringify(p)) same++; else if(!first) first=code.slice(0,40);
      const sp=parseTrackCode(code); let t2=null; try{ t2=sp&&composeTrack(sp); }catch(e){} if(t2&&trackCode(t2)===code) rt++; }
    must('codes a build wrote come back byte for byte ('+codes.length+')',same===codes.length,same+' of '+codes.length+(first?' | first different: '+first:''));
    must('and play back to the same code (parse, compose, write)',rt===codes.length,rt+' of '+codes.length); }

  console.log('');
  console.log('2  the palette is the fourteen fields');
  { const t=mk(8100,'tech house'); const before=named(t);
    const pin={arche:null,bass:t.voice.bass.model,chd:t.voice.chd.engine,major:false,seed:1,developed:false,palette:{name:PAY,artist:PAY,title:PAY,key:'Dm',id:'x',status:'x',sections:[],bpm:999,totalBars:1,chordNotes:null,pad:t.pad}};
    const out=applySketchPalette(mk(8101,'tech house'),pin);
    must('name, artist, title, id, status, sections, bpm and totalBars stay the record\\'s own',out.name!==PAY&&out.artist!==PAY&&out.title!==PAY&&out.id!=='x'&&out.status!=='x'&&out.sections.length>0&&out.bpm!==999&&out.totalBars!==1,named(out));
    must('the palette\\'s own fields are applied (key)',out.key==='Dm',out.key); }

  console.log('');
  console.log('3  a night with markup for names writes none of it raw');
  { SINKS.length=0; LOGS.length=0;
    const T='<T-';   // every string below begins with it; an escaped one begins with &lt; instead
    const wrap=tr=>{ if(tr&&!tr._tainted){ tr._tainted=1; tr.name='<T-name>'; tr.artist='<T-artist>'; tr.title='<T-title>'; tr.key='<T-key>'; tr.voxPick={name:'<T-vox>.wav',kind:'vox',matched:true}; } return tr; };
    const cT0=composeTrack; composeTrack=function(){ return wrap(cT0.apply(this,arguments)); };
    const drain=()=>{ for(let k=0;k<Q.length;k++){ Q[k][0]-=25; if(Q[k][0]<=0){ const f=Q[k][1]; Q.splice(k,1); k--; try{ f(); }catch(e){} } }
      for(const I of __IV){ I.acc+=25; if(I.acc>=I.ms){ I.acc=0; try{ I.f(); }catch(e){} } } };
    const run=secs=>{ const n=Math.round(secs/.025); for(let k=0;k<n;k++){ AC.currentTime+=.025; try{ tick(); }catch(e){} drain(); if(k%40===39) fireEnded(); if(k%8===0){ try{ nextSync(); }catch(e){} } } };
    decks[0]=mkDeck(0); decks[1]=mkDeck(1); for(const d of decks) deckSleep(d,NOW());
    Object.assign(state,{inTransition:false,queued:null,slamPending:null,afterBridge:null,commissioning:false,preMatch:false,closing:false,closerDue:false,nightOver:false,jamOn:false,loopOn:false,jamState:null,primary:0});
    seedRender(4); state.personaIdx=0; state.personaRun=0; state.personaLen=4; AC.currentTime+=1;
    transport.startedAt=NOW(); transport.running=true; state.curStyle='deep minimal'; state.lastJump=NOW(); state.nightMotif=[0,3,7,10]; state.lastNightQuote=NOW();
    const tr=composeTrack({camelot:8,bpm:124,energy:4,style:state.curStyle}); tr.status='queued'; state.catalog.push(tr);
    transport.bpm=transport.targetBpm=tr.bpm; loadDeck(0,tr); decks[0].audio.g.gain.setTargetAtTime(.9,NOW(),.3); decks[0].xGain=1; transport.nextT=NOW()+.1;
    for(let m=0;m<14;m++) run(60);
    try{ renderCrate(); renderDeckUI(0); renderDeckUI(1); }catch(e){ P('the renderers threw',e.message); }
    // what the page wrote: djLog/clog messages are HTML by contract; the crate and the decks are innerHTML on the mock DOM
    const rawLog=LOGS.filter(l=>l.indexOf(T)>=0), rawSink=SINKS.filter(s=>s.v.indexOf(T)>=0);
    const seen=LOGS.filter(l=>/&lt;T-/.test(l)).length+SINKS.filter(s=>/&lt;T-/.test(s.v)).length;
    P('what ran',state.played+' records played, '+LOGS.length+' log lines, '+SINKS.length+' HTML writes, '+state.catalog.length+' in the crate');
    must('the markup names reached the page (so this checked something)',seen>0,seen+' writes carry an escaped name');
    must('no log line carries one raw',rawLog.length===0,rawLog.length?rawLog.slice(0,2).map(l=>l.slice(0,120)).join(' || '):'0 of '+LOGS.length);
    must('no crate, deck or panel write carries one raw',rawSink.length===0,rawSink.length?rawSink.slice(0,2).map(s=>s.sel+': '+s.v.replace(/\\s+/g,' ').slice(0,120)).join(' || '):'0 of '+SINKS.length);
    composeTrack=cT0; }

  console.log('');
  console.log('4  the policy');
  { const head=HTML.slice(0,HTML.indexOf('<script'));
    must('the page forbids inline event handlers (script-src-attr)',/<meta http-equiv="Content-Security-Policy" content="[^"]*script-src-attr 'none'[^"]*">/.test(head),'a <meta> before the first script'); }
  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
