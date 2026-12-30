require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- THE GROOVE RULE PLAYS THE STYLE'S OWN CELL (review-v1.488.md, Y4).
   One rule, groove, writes the bass of nine styles -- micro house, chillwave, downtempo, jazz electronic, soul house,
   rominimal, hyperpop, bassline, organic beats -- and its rhythm was one rotated Euclid of 8-10 evenly spaced onsets:
   measured over 24 records a style, their onset histograms sat 0.29 apart (the mean L1 of every pair) against 0.87
   across all the styles, and jazz electronic's "walking" bass had 20% of its onsets on the beat. Each style now
   declares a one-bar cell (BASS_CELL), mutated per record by one or two moves of a sixteenth on its own stream; the
   rule's pitches, glides and answering bar stay as they were. Each check asks:
     1  every style the groove rule writes declares a cell, one bar of onsets;
     2  a record plays its style's cell, one or two moves away, and most records move it;
     3  the nine sit apart: their onset histograms at least 0.7 apart on average (v1.489: 0.29);
     4  jazz electronic walks: most of its onsets on the beat (v1.489: 20%);
     5  the laws hold: slides only on models that glide, each from the note before it within four steps; no line
        under its floor; the bassline's octaves are octaves; hyperpop's notes are long;
     6  the switch: STYLE_IDIOM.bassCells off is the Euclid again, and on or off nothing outside the bass and what
        listens to it moves -- the record's title, kick, form, harmony and voices are the same. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const sect=(f)=>{ try{ f(); }catch(e){ must('the section ran', false, String(e&&e.message||e).slice(0,100)); } };
  const has=typeof BASS_CELL!=='undefined'&&typeof STYLE_IDIOM!=='undefined';
  const G=STYLE_NAMES.filter(st=>{ const C=MUSIC_KNOWLEDGE.styles[st].contract; return STYLES[st].bassRule==='groove'||(C&&C.hard&&C.hard.bassRule==='groove'); });
  const spec=(j,st)=>({seed:((j*53+STYLE_NAMES.indexOf(st))*2654435761+7)>>>0,style:st,camelot:1+(j%12),bpm:Math.round((STYLES[st].tempo[0]+STYLES[st].tempo[1])/2),energy:2+(j%7),producerIdx:j%5,personaIdx:j%3});
  const onsOf=t=>{ const o=new Array(16).fill(0); (t.bass||[]).forEach(n=>{ if(n.s<16) o[n.s]=1; }); return o; };
  const recs={}; for(const st of G){ recs[st]=[]; for(let j=0;j<24;j++) recs[st].push(composeTrack(spec(j,st))); }
  const hist=st=>{ const h=new Array(16).fill(0); recs[st].forEach(t=>(t.bass||[]).forEach(n=>{ if(n.s<16) h[n.s]++; })); const s=h.reduce((a,b)=>a+b,0)||1; return h.map(x=>x/s); };
  const pairL1=L=>{ const H=L.map(hist); let s=0,n=0; for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++){ s+=H[i].reduce((a,x,k)=>a+Math.abs(x-H[j][k]),0); n++; } return n?s/n:0; };

  console.log('1  the cells, in the registry');
  sect(()=>{ must('1  the groove rule writes nine styles or more', G.length>=9, G.length+': '+G.join(', '));
    const miss=has?G.filter(st=>!BASS_CELL[st]||!/^[xo.]{16}$/.test(BASS_CELL[st].cell)):G;
    must('1  each declares a one-bar cell', miss.length===0, miss.length?'without one: '+miss.join(', '):G.map(st=>st+' '+BASS_CELL[st].cell).slice(0,3).join('; ')+' ...'); });

  console.log('');
  console.log('2  a record plays its style\\u2019s cell, moved a little');
  sect(()=>{ if(!has) { must('2  the cells exist', false, 'no BASS_CELL'); return; }
    let near=0, moved=0, n=0;
    for(const st of G){ const c=[...BASS_CELL[st].cell].map(x=>x!=='.'?1:0);
      for(const t of recs[st]){ const o=onsOf(t); const d=o.reduce((a,x,k)=>a+(x!==c[k]?1:0),0); n++; if(d<=4) near++; if(d>0) moved++; } }
    must('2  within two moves of the cell', near>=n*.9, near+' of '+n+' records');
    must('2  ... and most of them moved', moved>=n*.5&&moved<n, moved+' of '+n+' differ from the cell as written'); });

  console.log('');
  console.log('3  the nine sit apart');
  sect(()=>{ const d=pairL1(G); must('3  their onset histograms, the mean L1 of every pair', d>=.7, d.toFixed(2)+' (v1.489: 0.29; all the styles: 0.87)'); });

  console.log('');
  console.log('4  the walk');
  sect(()=>{ let on=0, tot=0; recs['jazz electronic'].forEach(t=>t.bass.forEach(n=>{ tot++; if(n.s%4===0) on++; }));
    must('4  jazz electronic: its onsets on the beat', on/tot>=.6, Math.round(100*on/tot)+'% of '+tot+' (v1.489: 20%)'); });

  console.log('');
  console.log('5  the laws');
  sect(()=>{ let sl=0, bad9=0, wrong=0, floor=0;
    for(const st of G) for(const t of recs[st]){ const gl=BASS_GLIDE.has(t.voice.bass.model);
      for(const line of [t.bass,t.bassB].filter(Boolean)){ const o=line.slice().sort((a,b)=>a.s-b.s);
        o.forEach((x,i)=>{ if(x.g==null) return; sl++; if(!gl) wrong++; const pv=o[(i-1+o.length)%o.length], gap=((x.s-pv.s)%16+16)%16; if(o.length<2||pv.p!==x.g||gap<1||gap>4) bad9++; }); }
      if(t.bass.length<Math.min(3,(BASS_CELL[st]?[...BASS_CELL[st].cell].filter(c=>c!=='.').length:3))) floor++; }
    must('5  slides only where the model glides, from the note before it', sl>50&&wrong===0&&bad9===0, sl+' slides: '+wrong+' on a model that cannot, '+bad9+' from another note or too far');
    must('5  no line under its floor', floor===0, floor+' records');
    let oct=0, octN=0; recs['bassline'].forEach(t=>{ const o=t.bass.slice().sort((a,b)=>a.s-b.s); o.forEach((x,i)=>{ if(i===0||x.s%2===0) return; octN++; if(x.p-o[i-1].p===12) oct++; }); });
    must('5  the bassline\\u2019s off-beats: the octave of the note before', octN>20&&oct>=octN*.7, oct+' of '+octN+' off-beat notes');
    let L=0, N=0; recs['hyperpop'].forEach(t=>t.bass.forEach(x=>{ L+=x.l||1; N++; }));
    must('5  hyperpop holds its notes', L/N>=4, (L/N).toFixed(2)+' sixteenths a note (v1.489: 1.5)'); });

  console.log('');
  console.log('6  the switch, and the bass\\u2019s own stream');
  sect(()=>{ if(!has){ must('6  the switch exists', false, 'no STYLE_IDIOM'); return; }
    const keep=['title','artist','kick','sections','harm','scale','bpm','camelot','clap','snare'];
    let same=0, n=0, dense=0, m=0;
    for(const st of G) for(let j=0;j<8;j++){ STYLE_IDIOM.bassCells=false; const a=composeTrack(spec(j,st)); STYLE_IDIOM.bassCells=true; const b=composeTrack(spec(j,st));
      n++; if(keep.every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]))&&a.voice.kick.f1===b.voice.kick.f1&&a.voice.chd.engine===b.voice.chd.engine&&a.voice.bass.model===b.voice.bass.model) same++;
      m++; if(a.bass.length>=6) dense++; }
    STYLE_IDIOM.bassCells=true;
    must('6  off: the rotated Euclid again', dense>=m*.9, dense+' of '+m+' lines of six onsets or more');
    must('6  on or off, the rest of the record is the same', same===n, same+' of '+n+' records: '+keep.join(', ')+', the voices'); });

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
