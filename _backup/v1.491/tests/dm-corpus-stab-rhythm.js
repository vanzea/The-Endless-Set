require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE STYLE'S OWN STAB RHYTHM (review-v1.488.md, H28). The NRG chord-progression set is EDM chord MIDI,
   and at odds of .6 it overrode every style's stab templates. At v1.489, over 24 records a style: ambient techno drew
   it on 16 records and played 4.2 stabs a bar on them (its own templates: 1-2 hits, 1.75 on average), 3.4 a bar over
   all its records; pop ambient re-struck its pad 4.5 times a bar on the 6 that drew it, where its template is one hit
   and its idea is "harmony as fog"; deep minimal, minimal 909 and hypnagogic techno went from 1.4-1.8 stabs a bar to
   3.8-4.5 on theirs. A style now says how often it takes the corpus's rhythm (stabCorpus; .6 where it says nothing):
   0 for the ambient, minimal and dub styles.
     1  the ambient, minimal and dub styles play their own templates: no record has more stabs a bar than the
        style's longest template;
     2  every other style still takes the corpus's rhythm about as often as it did;
     3  declining it moves nothing else: with the old odds put back, a record's drums, form, groove and kick are the
        same, and only the records that drew the corpus change their chords. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const ST=Object.keys(STYLES);
  const spec=(i,st)=>({seed:((i*2654435761)+11+7919*ST.indexOf(st))>>>0,style:st,camelot:1+(i%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:3+(i%6),producerIdx:i%5,personaIdx:i%3});
  let got=null; const keep=wvStabFor; wvStabFor=function(){ const m=keep.apply(this,arguments); got=m; return m; };
  const hits=t=>new Set((t.chords||[]).map(c=>c.s)).size;
  const DECL=['ambient techno','pop ambient','hypnagogic techno','deep minimal','minimal 909','rominimal','micro house','hypnotic techno','raster'];

  console.log('1  the ambient, minimal and dub styles play their own templates');
  { const over=[], rows=[]; let n=0;
    for(const st of DECL){ const most=Math.max(...STYLES[st].stabs.map(t=>t.length)); let sum=0, m=0;
      for(let i=0;i<24;i++){ const t=composeTrack(spec(i,st)), h=hits(t); if(!h) continue; n++; m++; sum+=h; if(h>most) over.push(st+' '+h); }
      rows.push(st+' '+(sum/Math.max(1,m)).toFixed(2)); }
    must('1  no record has more stabs a bar than its longest template', n>150&&over.length===0, over.length?over.length+' records: '+over.slice(0,5).join(', '):n+' records');
    P('   stabs a bar', rows.join(', ')+' (v1.489: ambient techno 3.38, pop ambient 1.88, hypnagogic techno 3.46, deep minimal 2.22)'); }

  console.log('');
  console.log('2  the others still take the corpus\\u2019s rhythm');
  { const rows=[]; let low=0;
    for(const st of ['tech house','trance','filter house','soul house','progressive house','electronica']){ let used=0, n=0;
      for(let i=0;i<24;i++){ got=null; const t=composeTrack(spec(i,st)); if(!hits(t)) continue; n++; const c=got?got.reduce((a,b)=>a+(b?1:0),0):0;
        if(got&&c>=1&&c<=6&&!t.riff) used++; }
      rows.push(st+' '+used+'/'+n); if(used<n*.2) low++; }
    must('2  on a fifth of their records or more', low===0, rows.join(', ')); }

  console.log('');
  console.log('3  declining it moves nothing else');
  { let n=0, other=0, chordsMoved=0, corpusRecs=0; const key=t=>JSON.stringify([t.kick,t.chPat,t.percPat,t.sections,t.groove,t.voice.kick,t.clap,t.ohSteps]);
    for(const st of DECL){ const keepW=STYLES[st].stabCorpus;
      for(let i=0;i<12;i++){ const sp=spec(100+i,st); got=null; const a=composeTrack(Object.assign({},sp)); const usedA=got;
        STYLES[st].stabCorpus=.6; let b; try{ got=null; b=composeTrack(Object.assign({},sp)); } finally{ STYLES[st].stabCorpus=keepW; }
        const c=usedA?usedA.reduce((x,y)=>x+(y?1:0),0):0, drew=!!(usedA&&c>=1&&c<=6&&!a.riff&&!(a.stabEvery>1));
        n++; if(key(a)!==key(b)) other++; if(JSON.stringify(a.chords)!==JSON.stringify(b.chords)){ chordsMoved++; if(drew) corpusRecs++; } } }
    must('3  the drums, the form, the groove and the kick are the same', n===108&&other===0, other+' of '+n+' records moved');
    must('3  ... and the chords move only where the corpus was drawn', chordsMoved>10&&corpusRecs===chordsMoved, chordsMoved+' records with other chords, '+corpusRecs+' of them corpus draws'); }

  wvStabFor=keep;
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
