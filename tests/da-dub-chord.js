require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.489 -- THE DUB CHORD WITHOUT THE TRITONE (review-v1.488.md, H26; the seventh of its ten). Dub techno's chord stands
   on the fifth (chReg -5) and drew the minor law's pool, whose plain triad takes its ninth from the mode: over E in A
   aeolian that is F, a b9. The stab carried the B-F tritone in 87 of 119 records and the tonic's minor third in none.
   The style has a pool of its own now (minor seventh, ninth and eleventh colours read from the fifth: Em7, Am7/E,
   Am11/E, A7sus4), and the ninth goes in only where it is a ninth. The home stab as played (PLAN.chord):
     1  no tritone and no b9 in any dub techno record, and the tonic's minor third in a good share of them;
     2  ambient techno, which stands on the fifth too but in dorian, keeps its ninth (F# over E: a ninth, not a b9);
     3  nothing else moves: with the pool taken out, the drums, the bass line, the form and the stab rhythm are the
        same, and a record with no arp is the same in every lane (an arp walks the chord's own tones, and a random arp
        draws one step per tone, so on the few records that have one what follows it is drawn afresh). */
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const spec=(j,style)=>({seed:((j+7)*2654435761+911)>>>0,style,camelot:1+(j%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:2+(j%8),producerIdx:j%5,personaIdx:(j>>1)%PERSONAS.length});
  const home=tr=>{ let bar=tr.sections.slice(0,3).reduce((a,s)=>a+s.b,0)+1; if(!stabBarOn(tr,bar)) bar++; const c=tr.chords[0]; return PLAN.chord(tr,c,harmFor(tr,bar,c.s,'chords'),{rootless:tr.rootless}); };
  const iv=ns=>{ const o={tri:false,b9:false}; const s=ns.slice().sort((a,b)=>a-b); for(let i=0;i<s.length;i++) for(let k=i+1;k<s.length;k++){ const d=s[k]-s[i]; if(d%12===6) o.tri=true; if(d===1||d===13) o.b9=true; } return o; };

  console.log('1  dub techno, the home stab as played');
  { let n=0, tri=0, b9=0, third=0;
    for(let j=0;j<100;j++){ const tr=composeTrack(spec(j,'dub techno')); if(!tr.chords.length) continue; n++;
      const ns=home(tr), x=iv(ns); if(x.tri) tri++; if(x.b9) b9++; if(ns.some(v=>((v-tr.rootMidi)%12+12)%12===3)) third++; }
    must('1  no tritone in the stab', tri===0&&n>80, tri+' of '+n+' records (v1.488: 87 of 119)');
    must('1  no b9 either', b9===0, b9+' of '+n);
    must('1  the tonic\\u2019s minor third in a good share of them', third/n>=.35, third+' of '+n+' (v1.488: none)'); }

  console.log('');
  console.log('2  ambient techno keeps its ninth');
  { let n=0, nine=0, b9=0;
    for(let j=0;j<60;j++){ const tr=composeTrack(spec(j,'ambient techno')); if(!tr.chords.length) continue; n++;
      const ns=home(tr), r0=tr.rootMidi-5; if(ns.some(v=>((v-r0)%12+12)%12===2)) nine++; if(ns.some(v=>((v-r0)%12+12)%12===1)) b9++; }
    must('2  the ninth over its fifth is F# in dorian, a ninth', nine>0&&b9===0, nine+' of '+n+' records carry it, '+b9+' a b9'); }

  console.log('');
  console.log('3  nothing else moves');
  { const keep=STYLES['dub techno'].voicings; let same=0, n=0, arpN=0, sameNoArp=0, noArp=0, diffCh=0; const diff=[];
    const key=tr=>JSON.stringify([tr.kick,tr.chPat,tr.ohSteps,tr.clap,tr.bass,tr.sections,tr.chords.map(c=>[c.s,c.l,c.v]),tr.pad&&tr.pad.engine,tr.voice.chd&&tr.voice.chd.engine]);
    const all=tr=>JSON.stringify([key(tr),tr.voice.bass,tr.voice.kick,tr.groove]);
    for(let j=0;j<30;j++){ const sp=spec(300+j,'dub techno'); const a=composeTrack(Object.assign({},sp)); delete STYLES['dub techno'].voicings;
      let b; try{ b=composeTrack(Object.assign({},sp)); } finally{ STYLES['dub techno'].voicings=keep; }
      n++; if(key(a)===key(b)) same++; else diff.push(j); if(a.arp) arpN++; else { noArp++; if(all(a)===all(b)) sameNoArp++; }
      if(JSON.stringify(a.chords.map(c=>c.n))!==JSON.stringify(b.chords.map(c=>c.n))) diffCh++; }
    must('3  without the pool: the drums, bass, form, stab rhythm the same', same===n, same+' of '+n+' records'+(diff.length?' (differ: '+diff.slice(0,4).join(', ')+')':'')+'; their chords differ on '+diffCh);
    must('3  ... and a record with no arp is the same in every lane', sameNoArp===noArp, sameNoArp+' of '+noArp+' (an arp walks the chord\u2019s tones, and a random one draws one step per tone: '+arpN+' records have one)'); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.stack||e)); process.exit(1); });`);
