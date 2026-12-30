require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.490 -- PSYTRANCE'S ROLL WALKS A DEGREE CELL (review-v1.488.md, Y8).
   The psylock rule wrote the root on every pluck, so every psytrance record played one bass note from its first bar
   to its last: 20 records, one line, one pitch class. The rhythm stays the contract's law -- three short plucks after
   each kick, never on the beat -- and each record now draws one of the style's degree cells (psyCell) from a stream
   of its own: a first bar, and a bar that answers it every other bar, to the phrygian b2 or down to the b7, whose
   last pluck goes up an octave. Each check asks:
     1  the records differ: several lines over 20 records (v1.489: one), none of them on one pitch class;
     2  the cell's degrees, in the mode: every note the root, the b2 or the b7, or one of their octaves;
     3  the answering bar plays every other bar, and its last pluck is an octave over the bar's own degree;
     4  the law stands: twelve plucks a bar, none on the beat, each a sixteenth, no slide;
     5  the switch and the stream: STYLE_IDIOM.psyWalk off is the root on every pluck again, and on or off the rest
        of the record is the same. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100); djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(62)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const sect=(f)=>{ try{ f(); }catch(e){ must('the section ran', false, String(e&&e.message||e).slice(0,100)); } };
  const has=typeof STYLE_IDIOM!=='undefined';
  const spec=j=>({seed:((j+17)*2654435761+5)>>>0,style:'psytrance',camelot:1+(j%12),bpm:145,energy:2+(j%7),producerIdx:j%5,personaIdx:j%3});
  const T=[]; for(let j=0;j<20;j++) T.push(composeTrack(spec(j)));
  const pc=x=>((x%12)+12)%12;

  console.log('1  the records differ');
  sect(()=>{ const lines=new Set(T.map(t=>t.bass.map(n=>n.p-t.rootMidi).join(',')+'|'+(t.bassB?t.bassB.map(n=>n.p-t.rootMidi).join(','):'-')));
    const one=T.filter(t=>new Set(t.bass.concat(t.bassB||[]).map(n=>pc(n.p-t.rootMidi))).size===1).length;
    must('1  several lines over 20 records', lines.size>=3, lines.size+' (v1.489: 1)');
    must('1  ... none of them one note', one===0, one+' of 20 on one pitch class (v1.489: 20)'); });

  console.log('');
  console.log('2  the cell\\u2019s degrees');
  sect(()=>{ let out=0, n=0; T.forEach(t=>{ const S=t.scale, ok=new Set([0,S[1],S[S.length-1]].map(pc));
      t.bass.concat(t.bassB||[]).forEach(x=>{ n++; if(!ok.has(pc(x.p-t.rootMidi))) out++; }); });
    must('2  the root, the b2 or the b7, in the mode (phrygian dominant)', out===0&&T[0].scale.join()==='0,1,4,5,7,8,10', out+' of '+n+' notes elsewhere; the scale '+T[0].scale.join(' ')); });

  console.log('');
  console.log('3  the answering bar');
  sect(()=>{ const two=T.filter(t=>t.bassB&&t.bassAlt==='2bar').length;
    let up=0; T.forEach(t=>{ if(!t.bassB) return; const B=t.bassB, last=B[B.length-1], prev=B[B.length-2]; if(last.s===15&&pc(last.p-prev.p)===0&&last.p-prev.p===12) up++; });
    must('3  every record answers every other bar', two===20, two+' of 20');
    must('3  ... and its last pluck goes up an octave', up===20, up+' of 20'); });

  console.log('');
  console.log('4  the law stands');
  sect(()=>{ const ok=T.filter(t=>[t.bass].concat(t.bassB?[t.bassB]:[]).every(L=>L.length===12&&L.every(n=>n.s%4!==0&&n.l===1&&n.g==null))).length;
    must('4  three plucks after each kick, a sixteenth each, no slide', ok===20&&T.every(t=>t.bassRule==='psylock'&&t.voice.bass.model==='psy'), ok+' of 20'); });

  console.log('');
  console.log('5  the switch and the stream');
  sect(()=>{ if(!has){ must('5  the switch exists', false, 'no STYLE_IDIOM'); return; }
    const strip=t=>{ const o=Object.assign({},t); ['id','bass','bassB','bassAlt','theme','field','lowEnd','music','gainTrim'].forEach(k=>delete o[k]); return JSON.stringify(o); };
    let root=0, same=0;
    for(let j=0;j<12;j++){ STYLE_IDIOM.psyWalk=false; const a=composeTrack(spec(j)); STYLE_IDIOM.psyWalk=true; const b=composeTrack(spec(j));
      if(!a.bassB&&a.bass.every(n=>n.p===a.rootMidi)) root++; if(strip(a)===strip(b)) same++; }
    STYLE_IDIOM.psyWalk=true;
    must('5  off: the root on every pluck, as v1.489', root===12, root+' of 12');
    must('5  on or off, the rest of the record is the same', same===12, same+' of 12 (outside the bass and what reads it: its theme, its low end)'); });

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})();`);
