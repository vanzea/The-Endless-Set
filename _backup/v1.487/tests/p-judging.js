/* v1.312 -- G46 and G47: selection split into three questions that are
   asked style-relative, and the performed arrangement judged at section
   level rather than only through its patterns. */
require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)

eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log('  '+String(l).padEnd(50)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const styles=Object.keys(STYLES);
  const mk=(st,i,e)=>{ const S=STYLES[st];
    const bpm=Math.round(S.tempo[0]+((i%7)/7)*(S.tempo[1]-S.tempo[0]));
    const energy=Math.min(S.eCap||9,e==null?1+(i%9):e);
    const spec={camelot:1+(i%12),bpm,energy,style:st};
    return {spec,t:composeTrack({seed:(i*2654435761)>>>0,camelot:spec.camelot,bpm,energy,style:st,personaIdx:0})}; };

  console.log('G46  three questions, each answerable on its own');
  const one=mk('tech house',7);
  const j=judgeTrack(one.t,{spec:one.spec,prev:null,phase:'peak'});
  must('the judgement has all four parts',
       j.valid&&j.intent&&j.fit&&j.arrange&&typeof j.total==='number');
  must('each part carries its reasons', Array.isArray(j.valid.why)&&Array.isArray(j.arrange.why));
  must('scoreTrack still returns one number', typeof scoreTrack(one.t)==='number', scoreTrack(one.t).toFixed(3));

  console.log('');
  console.log('G46  and the exam is the style\\'s own');
  const N=2000; let vsum=0, isum=0, fsum=0, asum=0, vfail=0;
  const worst=[];
  for(let i=0;i<N;i++){
    const st=styles[i%styles.length], m=mk(st,i);
    const nb=(STYLES[st].adj||[])[i%Math.max(1,(STYLES[st].adj||[]).length)];
    const prev=nb?mk(nb,i+1,m.spec.energy).t:null;
    const jj=judgeTrack(m.t,{spec:m.spec,prev,phase:'peak'});
    vsum+=jj.valid.score; isum+=jj.intent.score; fsum+=jj.fit.score; asum+=jj.arrange.score;
    if(jj.valid.score<1){ vfail++; if(worst.length<6) worst.push(st+': '+jj.valid.why.join(' | ')); }
  }
  P('mean valid  over '+N+' tracks', (vsum/N).toFixed(3));
  P('mean intent over '+N+' tracks', (isum/N).toFixed(3));
  P('mean fit    over '+N+' tracks', (fsum/N).toFixed(3));
  P('mean arrangement', (asum/N).toFixed(3));
  must('a correctly commissioned track is always VALID', vfail===0, vfail+' / '+N+(worst.length?'   '+worst[0]:''));
  must('but the other three are not free marks', isum/N<.95&&fsum/N<.95,
       'intent '+(isum/N).toFixed(2)+', fit '+(fsum/N).toFixed(2));

  console.log('');
  console.log('G46  a wrong answer to the commission is seen as one');
  const good=mk('trance',3,8);
  const off=Object.assign({},good.spec,{camelot:(good.spec.camelot%12)+5,bpm:good.spec.bpm+18,energy:2});
  const jg=intentScore(good.t,good.spec), jo=intentScore(good.t,off);
  must('the same track scores worse against the wrong spec', jo.score<jg.score,
       jg.score.toFixed(2)+' -> '+jo.score.toFixed(2)+'   ('+jo.why[0]+')');

  console.log('');
  console.log('G46  fit is about the join, not the track');
  const a1=mk('tech house',11,6).t, a2=mk('tech house',12,6).t;
  const far=mk('drum & bass',13,6).t;
  const fNear=fitScore(a1,a2,'peak').score, fFar=fitScore(far,a2,'peak').score;
  must('a neighbouring record fits better than a distant one', fNear>fFar,
       fNear.toFixed(2)+' vs '+fFar.toFixed(2));
  must('the SAME track scores differently after different records',
       fitScore(a1,a2,'peak').score!==fitScore(a1,far,'peak').score);

  console.log('');
  console.log('G47  the arrangement is judged at section level');
  const flat=mk('tech house',21,7).t;
  const before=arrangeScore(flat).score;
  const one9=flat.sections[0];
  const looped=Object.assign({},flat,{sections:flat.sections.map(()=>({n:'groove',b:16,m:one9.m,e:5,f:.6}))});
  const after=arrangeScore(looped).score;
  must('a loop with section names on it scores worse', after<before,
       before.toFixed(2)+' -> '+after.toFixed(2));
  P('  it has', looped.sections.length+' sections, '+arrangeScore(looped).masks+' distinct mask, span '+arrangeScore(looped).span);
  must('and the patterns are identical in both', flat.chPat===looped.chPat&&flat.bass===looped.bass,
       'so nothing but the arrangement moved');
  const forms={};
  for(let i=0;i<600;i++){ const st=styles[i%styles.length]; const a=arrangeScore(mk(st,i).t);
    forms[a.form]=forms[a.form]||{n:0,s:0}; forms[a.form].n++; forms[a.form].s+=a.score; }
  console.log('');
  Object.entries(forms).sort((x,y)=>y[1].n-x[1].n).forEach(([f,o])=>
    console.log('    '+f.padEnd(10)+String(o.n).padStart(5)+' tracks   mean '+(o.s/o.n).toFixed(3)));
  must('the flat grammars are not marked down for being flat',
       ['strip','tool','rolling'].every(f=>!forms[f]||forms[f].s/forms[f].n>.85),
       'they scored 0.60 before the exception');

  console.log('');
  console.log(bad?('  '+bad+' CHECK(S) FAILED'):'  every check passed');
  process.exit(bad?1:0);
})();`);
