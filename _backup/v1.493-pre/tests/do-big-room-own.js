require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- BIG ROOM TECHNO, NOT HARD TECHNO BY ANOTHER NAME (review-v1.488.md, Y7). The review found it the most
   confused pair: 9 of 20 big room records nearest hard techno's centroid, the two sharing the tool form, the driven
   kick (45-80% drive), the scale and the pools. Measured at v1.489 with tools/style-confusion.js (the review's eight
   features, a record's own centroid taken without it, 20 records a style): big room's nearest centroid was hard
   techno's, 1.36 standard deviations away, its records 0.55 nearer their own (1.46 and 0.62 at 12 a style, as
   here); with the wide features 2 of 20 sat nearest hard techno and 3 hard techno records nearest big room. Big room now has its own form (a 16-bar breakdown without the kick, then a
   build that rolls into the drop), the riff on half its records -- a filtered lead stab on the saw ensemble -- a
   cleaner kick (drive 20-40%), a lighter rumble (.8-1.1), two more percussion hits and the low tom on half its
   records; STYLE_REVISIONS.bigRoom switches it all back:
     1  the form: a breakdown without the kick, then a build, then the second peak; and the build rolls;
     2  the sound: the riff on about half the records, on the ensemble; the kick's drive, the rumble, the percussion and
        the low tom where the review put them;
     3  the confusion measure: big room's centroid far from hard techno's, and every big room record nearer its own;
     4  off, big room is v1.489's again: the tool form, the driven kick at 45-80%, the rumble 1-1.35. */
const path=require('path'), cp=require('child_process');
/* the switch is read as the registry is built, so the record with it off is composed in a process of its own */
const OFF_SRC=[
  "require("+JSON.stringify(path.join(__dirname,'lib','harness.js'))+").setup();",
  "const src=js.replace('const STYLE_REVISIONS={bigRoom:true};','const STYLE_REVISIONS={bigRoom:false};');",
  "if(src===js){ console.log('@@'+JSON.stringify({missing:true})); process.exit(0); }",
  "eval(src+';(function(){ AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};'+",
  "  'const R=[]; for(let i=0;i<12;i++){ const t=composeTrack({seed:((i*2654435761)+5)>>>0,style:\"big room techno\",camelot:1+(i%12),bpm:133,energy:3+(i%6),producerIdx:i%5,personaIdx:i%3});'+",
  "  'R.push({arr:t.arrForm,drive:t.voice.kick.patch.sat_drive,rum:t.voice.rum,riff:!!t.riff}); } console.log(\"@@\"+JSON.stringify(R)); process.exit(0); })();');"].join('\n');
let OFF=null; try{ const o=cp.execFileSync(process.execPath,['-e',OFF_SRC],{maxBuffer:1<<24}).toString(); const l=o.split('\n').find(x=>x.startsWith('@@')); OFF=l?JSON.parse(l.slice(2)):null; }catch(e){ OFF={error:String(e&&e.message||e).slice(0,200)}; }
global.__OFF=OFF;
let CONF=null; try{ const o=cp.execFileSync(process.execPath,[path.join(__dirname,'..','tools','style-confusion.js'),'--per','12','--set','eight','--top','0'],{maxBuffer:1<<24}).toString();
  const m=o.match(/against hard techno: the centroids ([0-9.]+) apart; big room techno records (-?[0-9.]+) nearer/), s=o.match(/big room techno: nearest its own centroid ([0-9]+) of ([0-9]+)/);
  CONF=m&&s?{apart:+m[1],margin:+m[2],own:+s[1],of:+s[2]}:{raw:o.slice(0,300)}; }catch(e){ CONF={error:String(e&&e.message||e).slice(0,200)}; }
global.__CONF=CONF;
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const BR='big room techno', R=[];
  for(let i=0;i<40;i++) R.push(composeTrack({seed:((i*2654435761)+5)>>>0,style:BR,camelot:1+(i%12),bpm:130+(i%7),energy:3+(i%6),producerIdx:i%5,personaIdx:i%3}));

  console.log('1  its own form');
  { let formed=0, rolled=0; const lens={};
    for(const t of R){ const S=t.sections, k=S.findIndex(sc=>sc.n==='breakdown');
      if(k>0&&!S[k].m.k&&S[k+1]&&S[k+1].n==='build'&&S[k+2]&&S[k+2].n==='peak II'){ formed++; lens[S[k].b]=(lens[S[k].b]||0)+1;
        let a=0; for(let j=0;j<k+2;j++) a+=S[j].b; if(barMutations(t,a-1).roll===1) rolled++; } }
    must('1  a breakdown without the kick, a build, the second peak', formed===R.length, formed+' of '+R.length+' records; breakdowns of '+Object.keys(lens).map(b=>b+' bars x'+lens[b]).join(', ')+' (v1.489: the tool form, its breakdown with the kick)');
    must('1  ... and the build rolls into the drop', rolled>=R.length*.75, rolled+' of '+formed+' builds roll'); }

  console.log('');
  console.log('2  its own sound');
  { const share=f=>R.filter(f).length/R.length, rng=a=>Math.min(...a).toFixed(2)+'-'+Math.max(...a).toFixed(2);
    const riff=share(t=>t.riff), ens=R.filter(t=>t.riff).every(t=>t.voice.chd.engine==='ensemble');
    must('2  the riff on about half the records, on the saw ensemble', riff>=.35&&riff<=.65&&ens, Math.round(100*riff)+'% of '+R.length+(ens?', every one on the ensemble':', not all on the ensemble')+' (v1.489: odds .2)');
    const dv=R.map(t=>t.voice.kick.patch.sat_drive), rum=R.map(t=>t.voice.rum);
    must('2  a cleaner kick: its drive 20-40%', dv.every(x=>x>=20-1e-9&&x<=40+1e-9)&&R.every(t=>t.voice.kick.family==='driven'), rng(dv)+'% (v1.489: 45-80%)');
    must('2  a lighter rumble: .8-1.1', rum.every(x=>x>=.8-1e-9&&x<=1.1+1e-9), rng(rum)+' (v1.489: 1-1.35)');
    /* percDense adds hits to perc 1's own Euclidean pattern; a 16-step perc lane may take the corpus's instead, so
       the count is asked of the records whose perc loop is not 16 steps (always the Euclidean one) */
    const R2=R.slice(); for(let i=40;i<100;i++) R2.push(composeTrack({seed:((i*2654435761)+5)>>>0,style:BR,camelot:1+(i%12),bpm:133,energy:3+(i%6),producerIdx:i%5,personaIdx:i%3}));
    const eu=R2.filter(t=>t.percLen!==16), ph=eu.map(t=>t.percPat.reduce((a,b)=>a+(b?1:0),0));
    must('2  two more percussion hits, and the low tom on about half', eu.length>=8&&ph.every(x=>x>=4)&&share(t=>!!t.tom)>=.3&&share(t=>!!t.tom)<=.7, 'perc 1 '+Math.min(...ph)+'-'+Math.max(...ph)+' hits a loop on the '+eu.length+' records with its own loop (v1.489: 2-5), the tom on '+Math.round(100*share(t=>!!t.tom))+'% (odds .5; v1.489 .4)'); }

  console.log('');
  console.log('3  the confusion measure (tools/style-confusion.js, the eight features, 12 records a style)');
  { const C=globalThis.__CONF;
    if(!C||C.apart==null) must('3  the measure runs', false, JSON.stringify(C).slice(0,200));
    else { must('3  big room\\u2019s centroid far from hard techno\\u2019s', C.apart>=2, C.apart.toFixed(2)+' standard deviations apart (v1.489: 1.46)');
      must('3  ... and its records nearer their own', C.own===C.of&&C.margin>=1, C.own+' of '+C.of+' nearest their own centroid, '+C.margin.toFixed(2)+' nearer it than hard techno\\u2019s (v1.489: 0.62)'); } }

  console.log('');
  console.log('4  STYLE_REVISIONS.bigRoom off');
  { const O=globalThis.__OFF;
    if(!Array.isArray(O)) must('4  the switch exists', false, JSON.stringify(O).slice(0,160));
    else { const ok=O.every(x=>x.arr==='tool'&&x.drive>=45-1e-9&&x.drive<=80+1e-9&&x.rum>=1-1e-9&&x.rum<=1.35+1e-9);
      must('4  the tool form, the driven kick at 45-80%, the rumble 1-1.35', O.length===12&&ok, O.length+' records: drive '+Math.min(...O.map(x=>x.drive)).toFixed(0)+'-'+Math.max(...O.map(x=>x.drive)).toFixed(0)+'%, rumble '+Math.min(...O.map(x=>x.rum)).toFixed(2)+'-'+Math.max(...O.map(x=>x.rum)).toFixed(2)+', forms '+Array.from(new Set(O.map(x=>x.arr))).join('/')); } }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
