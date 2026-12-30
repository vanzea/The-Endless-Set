require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.466 -- THE KICK IS OPENKICK, AND THE KICK-DRUM-ENGINE.MD LEVERS ARE PULLED. By request: "Replace the current
   kickdrum engine with the one attached here, and afterwards implement the suggestions you made in the
   kick-drum-engine.md document".
     1  the engine: the page's copy is the delivered file (openkick/openkick-engine.js) below its wrapper, and it
        reproduces the delivered self-test's reference values on all seven presets; the delivered header's closing
        script tag is written so the browser does not end the page's script on it (v1.467: as delivered it did, and
        the page ran nothing -- the last check of section 1 fails on v1.466);
     2  the registry: every style names a kick family that exists, every family draws only OpenKick parameters inside
        the engine's ranges, a contract that names its kick forces that family, and the level plan's kick offsets
        are the families' own;
     3  the patch: the kick is tuned to the record's tonic or fifth, a driven style drives by an amount, a contract
        that forbids drive gets none, the decays follow the tempo, the producer leans rather than pulls, and the log
        drum's kick is a knock an octave up;
     4  the voice: a hit is rendered once and cached, brought to the plan's level (or held at the peak cap), coloured
        by velocity where its family says so, and a voicing written before v1.466 still plays;
     5  the choke: a new hit fades the one ringing on its bus, in time order whatever order they were scheduled in;
     6  the scheduler: KICK TONE reaches the triplet kicks, the kit kick plays at the record's own level, and the
        kick's tone move lands on the kick-led styles' records;
     7  the rumble: where a style's rumble is its low end (hard techno, big room techno), the sustained cap leaves it.
   Sections 2-7 fail on v1.465 (there is no OpenKick there). */
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  initAudio(); CT=()=>AC.currentTime; initMeters(); decks[0]=mkDeck(0); decks[1]=mkDeck(1);
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const MARK=globalThis.id;
  const prune=()=>{ for(const e of edges.slice()) if(e[0]>MARK||e[1]>MARK) _dropEdge(e); for(const k in names) if(+k>MARK) delete names[k]; };
  const S9=(i,salt)=>((i*2654435761+(salt||0))>>>0);
  const ST=Object.keys(STYLES), med=a=>{ const b=a.filter(Number.isFinite).sort((x,y)=>x-y); return b.length?b[b.length>>1]:NaN; };
  const rec=(i,style,o)=>composeTrack(Object.assign({seed:S9(i,7),style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:3+(i%6),personaIdx:i%PERSONAS.length,producerIdx:i%PRODUCERS.length},o||{}));
  function play(tr,bars,from,hooks){ const d=decks[0]; loadDeck(0,tr); transport.running=true; transport.bpm=tr.bpm; transport.targetBpm=tr.bpm; state.primary=0; d.xGain=1; d.step=(from||0)*16;
    const keep={}; for(const k of Object.keys(hooks||{})){ keep[k]=eval(k); const h=hooks[k], f=keep[k]; eval(k+'=function(){ try{ h.apply(this,[d].concat([].slice.call(arguments))); }catch(e){} return f.apply(this,arguments); }'); }
    const sd=60/tr.bpm/4, n=Math.min(tr.totalBars-(from||0),bars||tr.totalBars)*16;
    try{ for(let k=0;k<n;k++){ try{ scheduleDeckStep(d,AC.currentTime+.05,sd); }catch(e){ d.step++; } AC.currentTime+=sd; if(k%16===15) fireEnded(); } }
    finally{ for(const k of Object.keys(hooks||{})) eval(k+'=keep[k]'); }
    AC.currentTime+=4; fireEnded(); prune(); return d; }

  console.log('1  the engine is the delivered file');
  { const src=fs.readFileSync(require('path').join(__dirname,'..','openkick','openkick-engine.js'),'utf8');
    const bodyOf=x=>{ const a=x.indexOf('"use strict";'), b=x.lastIndexOf('return {'); return x.slice(a,b); };
    const page=js.slice(js.indexOf('function OPENKICK_FACTORY() {')), at=page.indexOf(bodyOf(src));
    must('1  inside its factory, the page carries the file byte for byte', bodyOf(src).length>20000&&at===('function OPENKICK_FACTORY() {'+String.fromCharCode(10)).length,
         bodyOf(src).length+' characters of engine, from its "use strict" to its API');
    const st=fs.readFileSync(require('path').join(__dirname,'..','openkick','openkick-selftest.js'),'utf8');
    const REF=eval('('+st.slice(st.indexOf('var REF = ')+10,st.indexOf('};',st.indexOf('var REF = '))+1)+')');
    const res=Object.keys(REF).map(name=>{ const d=OpenKick.render(OpenKick.patch(name),{velocity:1,sampleRate:48000}).data; let pk=0,ss=0,ws=0;
      for(let i=0;i<d.length;i++){ const a=Math.abs(d[i]); if(a>pk) pk=a; ss+=d[i]*d[i]; } for(let i=0;i<1024;i++) ws+=d[i]*(i+1);
      const r=REF[name], rms=Math.sqrt(ss/d.length); return {name,ok:d.length===r.samples&&Math.abs(pk-r.peak)<1e-5&&Math.abs(rms-r.rms)<1e-5&&Math.abs(ws-r.ws)<1e-2}; });
    must('1  and passes its own self-test on every preset', res.length===7&&res.every(x=>x.ok), res.map(x=>(x.ok?'PASS ':'FAIL ')+x.name).join(', '));
    const PS=require(require('path').join(__dirname,'..','tools','lib','page-script.js')), NL=String.fromCharCode(10);
    const head=src.slice(0,src.indexOf('*/')+2); let cut='';
    try{ PS.pageScript('<script>'+NL+head+NL+'</script>','ce'); }catch(e){ cut=e.message; }
    must('1  the delivered header, in a page script, would end it early', /closing script tag/.test(cut), cut?'the reader names it':'not caught');
    const PG=PS.pageScript(HTML,'ce'), endsAt=PG.a+1+PG.L.slice(PG.a+1).findIndex(l=>PS.CLOSE.test(l));
    must('1  ... and the page, read as a browser does, is one script', endsAt===PG.b&&HTML.indexOf(head)<0,
         'lines '+(PG.a+1)+' to '+(PG.b+1)+(HTML.indexOf(head)<0?', the header escaped':', the header AS DELIVERED')); }

  console.log('');
  console.log('2  the registry');
  { const fams=Object.keys(KICK_FAMILY_DATA), named=new Set();
    const noKick=ST.filter(n=>!STYLES[n].kick||!STYLES[n].kick.family);
    for(const n of ST){ const F=STYLES[n].kick&&STYLES[n].kick.family; (Array.isArray(F)?F.map(x=>x[0]):[F]).forEach(x=>named.add(x)); }
    must('2  every style names its kick', noKick.length===0, noKick.length?noKick.join(', '):ST.length+' styles');
    must('2  ... from families that exist', [...named].every(x=>KICK_FAMILY_DATA[x]), [...named].filter(x=>!KICK_FAMILY_DATA[x]).join(', ')||named.size+' of the '+fams.length+' families in use');
    const badP=[]; const chk=(where,o,ranges)=>{ for(const [k,v] of Object.entries(o||{})){ const D=OpenKick.params[k]; if(!D){ badP.push(where+' '+k+' (no such parameter)'); continue; }
        const vals=ranges?v:[v]; if(D.type==='slider') for(const x of vals) if(!(x>=D.min&&x<=D.max)) badP.push(where+' '+k+' '+x+' outside '+D.min+'..'+D.max); } };
    for(const [n,F] of Object.entries(KICK_FAMILY_DATA)){ chk(n+' set',F.set,false); chk(n+' draw',F.draw,true); }
    for(const n of ST){ const K=STYLES[n].kick||{}; chk(n+' set',K.set,false); chk(n+' draw',K.draw,true); }
    must('2  every family and style draws only OpenKick parameters, in range', badP.length===0, badP.slice(0,4).join('; ')||'checked against OpenKick.params');
    const CK=Object.entries(STYLE_CONTRACT_DATA).filter(([n,C])=>C.hard&&C.hard.kickFamily);
    const viol=[]; for(const [n,C] of CK) for(let i=0;i<6;i++){ const t=rec(i,n); if(t.voice.kick.family!==C.hard.kickFamily) viol.push(n+' '+t.voice.kick.family); }
    must('2  a contract that names its kick plays that family', CK.length>=6&&viol.length===0, viol.join(', ')||CK.map(([n,C])=>n+': '+C.hard.kickFamily).join(', '));
    /* ...and the log drum's knock, an offset of its own (v1.471: tests/ck-scan471-bass-kick.js) */
    const off=LEVEL_PLAN.lanes.kick&&LEVEL_PLAN.lanes.kick.offsets, want=Object.assign(Object.fromEntries(Object.entries(KICK_FAMILY_DATA).filter(([k,F])=>F.lvl).map(([k,F])=>[k,F.lvl])),{knock:KICK_KNOCK_LVL});
    must('2  the level plan holds the kick, the families\\' and the knock\\'s', !!off&&JSON.stringify(off)===JSON.stringify(want), JSON.stringify(off)); }

  console.log('');
  console.log('3  the patch');
  { const R=[]; for(let i=0;i<ST.length*4;i++) R.push(rec(i,ST[i%ST.length]));
    const pc=hz=>((Math.round(69+12*Math.log2(hz/440))%12)+12)%12;
    const tuned=R.filter(t=>KICK_FAMILY_DATA[t.voice.kick.family].tune!=='free'), off=tuned.filter(t=>{ const r=((t.rootMidi%12)+12)%12, p=pc(t.voice.kick.f1); return p!==r&&p!==(r+7)%12; });
    must('3  the kick is tuned to the tonic or the fifth', tuned.length>150&&off.length===0, (tuned.length-off.length)+' of '+tuned.length+' tuned records ('+tuned.filter(t=>t.voice.kick.deg==='fifth').length+' on the fifth; v1.465: a tail of 34-41 Hz whatever the key)');
    /* ...as it SOUNDS: the engine's own pitch track at the middle of the tail, where a drifting kick (the 808 boom's
       droop) has fallen -- read off the render, not the patch */
    const at=Math.floor(KICK_RENDER.tailAt*44100/32), sour=[];
    for(const t of tuned){ const K=t.voice.kick, pt=OpenKick.render(kickVariantPatch(K,1,1),{velocity:1,sampleRate:44100,maxDur:KICK_RENDER.tailAt+.05}).pitch, hz=pt[Math.min(at,pt.length-1)];
      const m=69+12*Math.log2(hz/440), r=((t.rootMidi%12)+12)%12, dev=q=>{ const d=((m-q)%12+12)%12; return Math.min(d,12-d); };
      if(Math.min(dev(r),dev((r+7)%12))>.5) sour.push(t.genre+' '+K.family+' '+(Math.min(dev(r),dev((r+7)%12))).toFixed(2)+' st'); }
    const booms=tuned.filter(t=>t.voice.kick.family==='boom').length;
    must('3  ... as it sounds, the drifting 808 booms included', sour.length===0&&booms>=12, sour.slice(0,4).join(', ')||'every tuned tail within a quarter-tone of the tonic or the fifth at '+Math.round(KICK_RENDER.tailAt*1000)+' ms ('+booms+' booms)');
    const keys=new Set(R.map(t=>Math.round(t.voice.kick.f1*10))); must('3  ... so the kick moves with the key', keys.size>=12, keys.size+' distinct tail pitches');
    const DRV=new Set(ST.filter(n=>STYLES[n].kickDrive)), drv=R.filter(t=>DRV.has(t.genre)), dv=drv.map(t=>t.voice.kick.patch.sat_drive);
    const lo=t=>Array.isArray(STYLES[t.genre].kickDrive)?STYLES[t.genre].kickDrive[0]:30;   /* v1.490: big room declares its own, cleaner amount, 20-40 */
    must('3  a driven style drives, by an amount', drv.length>=20&&drv.every(t=>t.voice.kick.patch.sat_drive>=lo(t)-1e-9)&&Math.max(...dv)-Math.min(...dv)>=20, drv.length+' records, saturation '+Math.round(Math.min(...dv))+'-'+Math.round(Math.max(...dv))+'% (v1.465: one curve, on or off)');
    const nod=R.filter(t=>['detroit electro','robot pop'].includes(t.genre)), nodv=nod.map(t=>(t.voice.kick.patch.sat_drive||0)+(t.voice.kick.patch.tx_fold||0)+(t.voice.kick.patch.tx_square||0));
    must('3  a contract that forbids the drive gets none', nod.length>=8&&nodv.every(x=>x===0), nod.length+' detroit electro and robot pop records');
    const slow=rec(3,'tech house',{bpm:120}), fast=rec(3,'tech house',{bpm:174}), ratio=fast.voice.kick.patch.osc1_decay/slow.voice.kick.patch.osc1_decay;
    must('3  the decay follows the tempo', Math.abs(ratio-Math.pow(120/174,.7))<.02, 'x'+ratio.toFixed(3)+' at 174 BPM against 120 (x'+Math.pow(120/174,.7).toFixed(3)+' asked)');
    const pr=(n)=>{ const out=[]; for(let i=0;i<40;i++) out.push(composeTrack({seed:S9(i,99),style:'tech house',camelot:1+(i%12),bpm:126,energy:5,producerIdx:n}).voice.kick.patch); return out; };
    const K=pr(1), V=pr(2), dr=med(V.map((p,i)=>p.osc1_decay/K[i].osc1_decay)), cr=med(V.map((p,i)=>p.n1_level/K[i].n1_level));
    must('3  the producer leans (VELDT against KASKO, the same 40 seeds)', dr>1.08&&dr<1.25&&cr<.8&&cr>.6, 'decay x'+dr.toFixed(2)+', click x'+cr.toFixed(2)+' (asked: x'+(Math.sqrt(.29/.215)).toFixed(2)+', x'+(Math.sqrt(.16/.31)).toFixed(2)+')');
    const spread=K.map(p=>p.osc1_decay); must('3  ... and the style keeps its spread inside one producer', Math.max(...spread)/Math.min(...spread)>1.35, 'KASKO tech house decays '+Math.round(Math.min(...spread))+'-'+Math.round(Math.max(...spread))+' ms (v1.465: +/-4%)');
    const am=[]; for(let i=0;i<10;i++) am.push(rec(i,'amapiano')); const ld=am.filter(t=>t.lowEnd&&t.lowEnd.relationship==='logdrum');
    must('3  the log drum owns the sub: the kick is a knock an octave up', ld.length>=8&&ld.every(t=>t.voice.kick.f1>=60&&t.voice.kick.patch.osc1_decay<=30&&t.voice.kick.patch.hpf_f>=45), ld.length+' log-drum records, tails '+ld.map(t=>Math.round(t.voice.kick.f1)).join('/')+' Hz'); }

  console.log('');
  console.log('4  the voice');
  { const t=rec(5,'deep minimal'), K=t.voice.kick, out=AC.createGain(), n0=KICK_BANK.patches.size;
    playKick(out,0,1,K); const n1=KICK_BANK.patches.size, e=[...KICK_BANK.patches.values()].pop(); playKick(out,.5,1,K); const n2=KICK_BANK.patches.size;
    must('4  a hit is rendered once and cached', n1===n0+1&&n2===n1&&e.v.size===1, 'patches '+n0+' -> '+n1+' -> '+n2);
    const lev=[]; for(let i=0;i<ST.length;i++){ const K9=rec(i,ST[i]).voice.kick, E=kickEntry(K9,AC.sampleRate); lev.push({st:ST[i],dl:E.lk+20*Math.log10(E.norm)-kickTarget(K9),pk:E.peak*E.norm}); }
    const capped=lev.filter(x=>Math.abs(x.dl)>.05), badL=capped.filter(x=>Math.abs(x.pk-KICK_RENDER.peakCap)>1e-6);
    must('4  every patch is brought to the plan, or held at the peak cap', badL.length===0&&lev.every(x=>x.pk<=KICK_RENDER.peakCap+1e-9), (lev.length-capped.length)+' of '+lev.length+' at the plan, '+capped.length+' at the cap; the loudest peak '+Math.max(...lev.map(x=>x.pk)).toFixed(2)+' at v 1');
    const vt=rec(2,'organic beats').voice.kick, Ev=kickEntry(vt,AC.sampleRate); kickVariant(vt,Ev,.5,1,AC.sampleRate);
    const a=OpenKick.render(kickVariantPatch(vt,1,1),{velocity:1,sampleRate:44100,maxDur:.3}).data, b=OpenKick.render(kickVariantPatch(vt,.5,1),{velocity:.5,sampleRate:44100,maxDur:.3}).data;
    let ea=0,eb=0,ed=0; for(let i=0;i<a.length;i++){ ea+=a[i]*a[i]; eb+=b[i]*b[i]; } const g=Math.sqrt(ea/eb); for(let i=0;i<a.length;i++){ const d=a[i]-g*b[i]; ed+=d*d; }
    must('4  velocity colours a played kick, not only its level', vt.velTone&&Ev.v.has('0.5|1')&&10*Math.log10(ed/ea)>-40, 'a ghost differs from an accent by '+(10*Math.log10(ed/ea)).toFixed(1)+' dB after matching level');
    const kits=[]; for(let i=0;i<ST.length;i++){ const t9=rec(i,ST[i]); kits.push(t9.voice.kick.kit); }
    must('4  the kit kick has a level of its own on each record', kits.every(x=>x>=.1&&x<=.75)&&new Set(kits.map(x=>x.toFixed(2))).size>20, Math.min(...kits).toFixed(2)+'-'+Math.max(...kits).toFixed(2)+' (v1.465: .5 everywhere)');
    const before=globalThis.id; playKick(out,1,1,{f0:150,f1:43,dec:.26,click:.25}); playKick(out,1.5,1,null);
    must('4  a voicing written before v1.466 still plays, and so does none', globalThis.id-before===4, (globalThis.id-before)+' nodes for the two hits'); }

  console.log('');
  console.log('4b the render worker, and the main thread without one');
  { /* a stand-in worker that renders with the page's own engine and delivers when told: the page's message path */
    const queue=[]; let made=0, renders=0;
    const sent=[]; global.Worker=class{ constructor(u){ made++; this.u=u; } postMessage(j){ const self=this; queue.push(()=>{ const r=OpenKick.render(j.patch,{velocity:j.vel,sampleRate:j.sr,maxDur:j.maxDur}); sent.push({vel:j.vel,data:r.data.slice()}); self.onmessage({data:{id:j.id,data:r.data}}); }); } terminate(){} };
    const flush=()=>{ while(queue.length) queue.shift()(); }, one=()=>{ const n=queue.length; for(let i=0;i<n;i++) queue.shift()(); };   // one: only what is queued now
    KICK_WORK.ok=null; KICK_WORK.w=null;
    const t=rec(9,'organic beats'), K=t.voice.kick, sr=AC.sampleRate, key=kickKey(K,sr), want=kickVariantsFor(t,K);
    KICK_BANK.patches.delete(key);
    kickPrepare(t);
    must('4b a commission posts the record\\'s base hit to the worker', made===1&&queue.length===1&&!KICK_BANK.patches.has(key), made+' worker, '+queue.length+' job queued, nothing rendered here');
    one();
    const E=KICK_BANK.patches.get(key);
    must('4b ... whose answer sets the level and asks for every variant', !!E&&Math.abs(E.lk+20*Math.log10(E.norm)-kickTarget(K))<.05&&queue.length===want.length-1, (E?'the base hit in the bank at the plan, ':'no entry, ')+queue.length+' variant job(s) of '+(want.length-1));
    const R0=OpenKick.render; OpenKick.render=function(){ renders++; return R0.apply(this,arguments); };
    const out=AC.createGain(); playKick(out,0,.5,K);
    must('4b a hit whose variant is still with the worker plays the nearest ready one', renders===0, renders+' render(s) in the scheduler');
    OpenKick.render=R0; flush();
    const vk=want.find(x=>x[0]!==1), same=(()=>{ const w=sent.find(x=>x.vel===vk[0]), b=kickRenderData(K,vk[0],vk[1],sr); return !!w&&w.data.length===b.length&&w.data.every((x,i)=>x===b[i]); })();   // what the worker sent back, against a render here
    must('4b and the worker\\'s hits are the page\\'s own', want.every(([vs,ts])=>E.v.has(vs+'|'+ts))&&same, want.length+' hits in the bank'+(same?', sample for sample as rendered here':''));
    global.Worker=undefined; KICK_WORK.ok=false; KICK_WORK.w=null; KICK_WORK.jobs.clear(); KICK_WORK.pending.clear();
    const t2=rec(10,'organic beats'), K2=t2.voice.kick, h0=state.heavyTask||0; KICK_BANK.patches.delete(kickKey(K2,sr)); kickPrepare(t2);
    must('4b without a worker, the variants wait in small tasks with the scheduler\\'s window widened', (state.heavyTask||0)===h0+1&&KICK_BANK.patches.has(kickKey(K2,sr)), 'state.heavyTask '+h0+' -> '+(state.heavyTask||0)+', the base hit rendered at once');
    state.heavyTask=h0; }

  console.log('');
  console.log('5  the choke, in time order');
  { const mkG=AC.createGain.bind(AC), mkS=AC.createBufferSource.bind(AC), G=[], S=[];
    AC.createGain=function(){ const g=mkG(), calls=[]; g.gain={value:1,calls,setValueAtTime(v,t){calls.push(['set',v,t]);},linearRampToValueAtTime(v,t){calls.push(['ramp',v,t]);},setTargetAtTime(){},cancelScheduledValues(){},exponentialRampToValueAtTime(){},cancelAndHoldAtTime(){}}; G.push(g); return g; };
    AC.createBufferSource=function(){ const s=mkS(), st=[]; const f=s.stop; s.stop=function(t){ st.push(t); }; s.stops=st; S.push(s); return s; };
    const bus=AC.createGain(), K=rec(1,'tech house').voice.kick, ch=K.patch.choke/1000, dur=kickVariant(K,kickEntry(K,AC.sampleRate),1,1,AC.sampleRate).dur, h=dur/2;
    playKick(bus,1.0,1,K); playKick(bus,1-h,1,K); playKick(bus,1+h,1,K);   // the second is scheduled after the first, half a hit EARLIER
    AC.createGain=mkG; AC.createBufferSource=mkS;
    const v=G.filter(g=>g!==bus), at=(g)=>g.gain.calls.filter(c=>c[0]==="ramp").map(c=>c[2]);
    const g10=v[0], g05=v[1], g15=v[2];
    must('5  a hit scheduled after a later one is cut where the later one starts', at(g05).length===1&&Math.abs(at(g05)[0]-1.0)<1e-9&&S[1].stops.some(t=>Math.abs(t-1.002)<1e-9), 'the hit at '+(1-h).toFixed(3)+' s fades over '+(ch*1000).toFixed(1)+' ms to 0 at '+at(g05).join(',')+' s ('+Math.round(dur*1000)+' ms hits)');
    must('5  and each hit cuts the one ringing when it lands', at(g10).length===1&&Math.abs(at(g10)[0]-(1+h))<1e-9&&at(g15).length===0, 'the 1.0 s hit at '+at(g10).map(x=>x.toFixed(3)).join(',')+' s, the last one free'); }

  console.log('');
  console.log('6  the scheduler');
  { let trip=null; for(let i=0;i<30&&!trip;i++){ const t=rec(i,'jersey club'); if(t.trip&&t.trip.kick.some(x=>x)) trip=t; }
    trip.music.motion={sections:[{index:0,start:0,bars:trip.totalBars,motions:[{kind:'kickTone',from:1.4,to:1.4,start:0,end:1,curve:'lin'}],stateIn:{},stateOut:{}}]};
    const sd=60/trip.bpm/4; let off=0, offTone=0, grid=0, gridTone=0;
    play(trip,48,0,{playKick:(d,out,t,v,vc)=>{ const fr=(t-(AC.currentTime+.05))/sd; if(Math.abs(fr-4/3)<.02||Math.abs(fr-8/3)<.02){ off++; if(vc&&vc.tone===1.4) offTone++; } else if(v>0){ grid++; if(vc&&vc.tone===1.4) gridTone++; } }});
    must('6  KICK TONE reaches the triplet kicks', off>10&&offTone===off&&gridTone===grid, offTone+' of '+off+' triplet kicks and '+gridTone+' of '+grid+' pattern kicks at the bar\\'s tone (v1.465: the triplets read the record\\'s base voice)');
    const t2=rec(4,'tech house'); let last=null; const ratios=[];
    const d0=decks[0]; const hooks={playKick:(d,out,t,v)=>{ last=v; },playKitKick:(d0,d,out,t,v)=>{ if(last!=null) ratios.push(v/last); last=null; }};   // playKitKick takes the deck first
    const lk0=loadDeck; loadDeck=function(i,tr){ const r9=lk0.apply(this,arguments); decks[i].kit={kick:mkBuf(1,8,44100)}; return r9; };
    play(t2,24,0,hooks); loadDeck=lk0;
    must('6  the kit kick plays at the record\\'s own level', ratios.length>20&&ratios.every(x=>Math.abs(x-t2.voice.kick.kit)<1e-9), ratios.length+' kit kicks at x'+t2.voice.kick.kit.toFixed(3)+' of the hit');
    const LED=['hard techno','big room techno','psytrance','minimal 909','tech house','rubber techno','gqom'];
    let ledN=0, ledK=0, allN=0, allK=0;
    for(let i=0;i<ST.length*3;i++){ const s0=ST[i%ST.length], t=rec(i,s0), mm=t.music&&t.music.motion, has=!!(mm&&mm.sections.some(x=>x.motions.some(m=>m.kind==='kickTone'&&!m.home)));
      allN++; if(has) allK++; if(LED.includes(s0)){ ledN++; if(has) ledK++; } }
    must('6  the kick\\'s tone moves on the kick-led styles\\' records', ledK/ledN>=.5&&allK/allN>=.12, Math.round(100*ledK/ledN)+'% of '+ledN+' kick-led records, '+Math.round(100*allK/allN)+'% of all '+allN+' (v1.465: 6%)'); }

  console.log('');
  console.log('7  the rumble that is the low end');
  { const ht=[], other=[]; for(let i=0;i<24;i++){ const a=rec(i,'hard techno'), b=rec(i,'big room techno'), c=rec(i,'dub techno'); [a,b].forEach(t=>{ if(t.lowEnd&&t.lowEnd.relationship==='sustained') ht.push(t); }); if(c.lowEnd&&c.lowEnd.relationship==='sustained') other.push(c); }
    must('7  hard techno and big room techno keep their rumble on a sustained bass', ht.length>=20&&ht.every(t=>t.voice.rum>=.8), ht.length+' records, rumble '+Math.min(...ht.map(t=>t.voice.rum)).toFixed(2)+'-'+Math.max(...ht.map(t=>t.voice.rum)).toFixed(2)+' (v1.465: .25)');
    must('7  a style whose rumble is not its body is still held at .25', other.length>=10&&other.every(t=>t.voice.rum<=.25+1e-9), other.length+' sustained dub techno records'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
