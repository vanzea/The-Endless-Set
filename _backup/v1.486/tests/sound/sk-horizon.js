const {render,db}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.477 -- HORIZON, HEARD; v1.478 -- WITHOUT FEEDBACK (tests/cr-horizon.js reads the graph and the plan; this listens
   to it). A sound into a real deck's far field, set for a record of the style by the deck's own load, and its return
   alone (tools/lib/horizon.js); and a whole record with the far field and without it.
     1  the tail: an A minor chord into an ambient techno deck dies away over its tail -- 8 s until v1.482, 3.5 s since,
        the cap every tail has now (HZ_TAIL_MAX) -- its two sides apart (wide: the left and the right of it do not
        agree) and its low end empty (nothing under 120 Hz);
     2  the shimmer: a 330 Hz sine comes back an octave up, and two, and nothing up there without the shimmer; at the
        full amount the tail still falls -- nothing feeds back, so it cannot do anything else (v1.477's looped one ran
        away in Chrome);
     3  the swell: the return rises some 4 dB and settles again (inside the 3.5 s tail since v1.482: rising from 1.2 s,
        settling from 2.4);
     4  ECO: the shortest tail, and the shimmer unplugged: nothing comes back an octave up;
     5  a whole record (ambient techno seed 11, bars 64-95, its breakdown swelling): the far field widens what is heard
        above the low end, leaves the low end as it was, and changes neither the loudness nor the chord lane's guard.
   Every section fails on v1.476 (no far field to render). */
const P=(l,v)=>console.log('  '+String(l).padEnd(64)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const SR=44100;
const at=(r,t)=>{ const x=r.rows.find(w=>w.t>=t); return x?x.db:-200; };
/* a fourth-order lowpass (two RBJ sections), as the low end is judged on a club system's subs */
function lp4(x,fc){ const w=2*Math.PI*fc/SR, c=Math.cos(w), al=Math.sin(w)/(2*Math.SQRT1_2), a0=1+al;
  const b0=(1-c)/2/a0, b1=(1-c)/a0, b2=b0, a1=-2*c/a0, a2=(1-al)/a0;
  const one=v=>{ let x1=0,x2=0,y1=0,y2=0; const y=new Float64Array(v.length); for(let i=0;i<v.length;i++){ const o=b0*v[i]+b1*x1+b2*x2-a1*y1-a2*y2; x2=x1; x1=v[i]; y2=y1; y1=o; y[i]=o; } return y; };
  return one(one(x)); }
function width(L,R){   /* side over mid above the low end (300 Hz - 8 kHz: two one-pole highpasses, a one-pole lowpass), and under 120 Hz */
  const hp=Math.exp(-2*Math.PI*300/SR), lp=Math.exp(-2*Math.PI*8000/SR);
  let a=[0,0,0,0,0,0,0,0], bm=0,bs=0, bmE=0,bsE=0;
  const M=new Float64Array(L.length), S=new Float64Array(L.length);
  for(let i=0;i<L.length;i++){ const m=(L[i]+R[i])/2, s=(L[i]-R[i])/2; M[i]=m; S[i]=s;
    const y1m=hp*(a[0]+m-a[1]); a[1]=m; a[0]=y1m; const y1s=hp*(a[2]+s-a[3]); a[3]=s; a[2]=y1s;
    const y2m=hp*(a[4]+y1m-a[5]); a[5]=y1m; a[4]=y2m; const y2s=hp*(a[6]+y1s-a[7]); a[7]=y1s; a[6]=y2s;
    bm=y2m+(bm-y2m)*lp; bs=y2s+(bs-y2s)*lp; bmE+=bm*bm; bsE+=bs*bs; }
  const lm=lp4(M,120), ls=lp4(S,120); let slm=0,sls=0; for(let i=0;i<lm.length;i++){ slm+=lm[i]*lm[i]; sls+=ls[i]*ls[i]; }
  const d=x=>10*Math.log10(x+1e-30); return {band:d(bsE)-d(bmE), low:d(sls)-d(slm)}; }
function loud(L,R){ let e=0; for(let i=0;i<L.length;i++) e+=L[i]*L[i]+R[i]*R[i]; return 10*Math.log10(e/(2*L.length)+1e-30); }
function guardDeepest(r){ let w=0; for(const [k,S] of Object.entries(r.stats)) if(/^guard:/.test(k)&&/deckChordGuard/.test(k)) for(const s of Object.values(S)) if(s.gr!=null&&s.gr<w) w=s.gr; return w; }
(async()=>{
  const AT={style:'ambient techno',seed:11,bpm:120};
  const [tail,s0,s1,fz,eco]=await Promise.all([
    render(Object.assign({kind:'horizon',source:'chord',seconds:14},AT)),
    render(Object.assign({kind:'horizon',source:'sine',seconds:8,shim:0},AT)),
    render(Object.assign({kind:'horizon',source:'sine',seconds:9,shim:1},AT)),
    render(Object.assign({kind:'horizon',source:'chord',seconds:9,swell:{at:1.2,release:2.4}},AT)),
    render(Object.assign({kind:'horizon',source:'sine',seconds:8,eco:true},AT))]);
  const song={spec:{seed:11,style:'ambient techno',camelot:5,bpm:120,energy:5},start:64,bars:32};
  const [on,off]=await Promise.all([render(song),render(Object.assign({mute:['hzRet','hzBloomL','hzBloomR']},song))]);

  console.log('1  the tail (ambient techno: '+JSON.stringify(tail.hz)+')');
  const len=tail.tail||0;
  must('1  it dies away over its tail, no longer than 3.5 s', len>=3&&len<=3.5+1e-6&&tail.t60>.7*len&&tail.t60<1.25*len, 'T60 '+tail.t60+' s (a tail of '+len+' s for the style\u2019s '+(tail.hz&&tail.hz.rt)+'; v1.481: 8 s)');
  must('1  its two sides apart: wide', Math.abs(tail.corr)<.45, 'left against right '+tail.corr);
  must('1  and its low end empty', tail.bands.lo<-35, 'under 120 Hz '+tail.bands.lo+' dB re 200-500 Hz');
  console.log('');
  console.log('2  the shimmer (a 330 Hz sine)');
  const oct=r=>r.peaks[1], two=r=>r.peaks[2];
  must('2  at the style\u2019s full amount it comes back an octave up', Math.abs(oct(s1).f-660)<12&&oct(s1).db>-12, 'at '+oct(s1).f+' Hz, '+oct(s1).db+' dB re the strongest of the three (over 1.5-4.5 s, the end of a 3.5 s tail, where it wanders: -4.2 on the 8 s one; nearer its start, 0.7 and 1.2 s, -5.4 and -4.4 against -8.7 and -6.9)');
  must('2  ...and two', Math.abs(two(s1).f-1320)<20&&two(s1).db>-16, 'at '+two(s1).f+' Hz, '+two(s1).db+' dB');
  must('2  without the shimmer, nothing up there', oct(s0).db<-40, 'the octave '+oct(s0).db+' dB');
  must('2  at the full amount the tail still falls', at(s1,6)<at(s1,1.5)-20, at(s1,1.5)+' dB at 1.5 s, '+at(s1,6)+' at 6 s');
  console.log('');
  console.log('3  the swell (rising from 1.2 s, settling from 2.4 s)');
  /* against the same tail without the swell: the chord's tail falls about 17 dB a second (7.5 on the 8 s tail), so compare its slope */
  const fall=(r,a,b)=>at(r,b)-at(r,a);
  must('3  the return rises', fall(fz,1,2.25)>fall(tail,1,2.25)+2.5, 'from 1 to 2.25 s the tail falls '+(-fall(fz,1,2.25)).toFixed(1)+' dB, free '+(-fall(tail,1,2.25)).toFixed(1));
  must('3  and settles again', fall(fz,2.5,3.5)<fall(tail,2.5,3.5)-1, 'from 2.5 to 3.5 s it falls '+(-fall(fz,2.5,3.5)).toFixed(1)+' dB, free '+(-fall(tail,2.5,3.5)).toFixed(1));
  console.log('');
  console.log('4  ECO');
  must('4  the shortest tail, the shimmer unplugged', eco.gate&&!eco.shimGate&&eco.peaks[1].db<-40&&eco.tail<4, 'send '+eco.gate+', shimmer '+eco.shimGate+', the octave '+eco.peaks[1].db+' dB, a tail of '+eco.tail+' s');
  console.log('');
  console.log('5  a whole record: ambient techno seed 11, bars 64-95 (around its breakdown), with the far field and without');
  const wOn=width(on.left,on.right), wOff=width(off.left,off.right);
  must('5  wider above the low end', wOn.band-wOff.band>1, 'side re mid, 300 Hz - 8 kHz: '+wOff.band.toFixed(1)+' -> '+wOn.band.toFixed(1)+' dB');
  must('5  the low end as it was', Math.abs(wOn.low-wOff.low)<1, 'side re mid under 120 Hz: '+wOff.low.toFixed(1)+' -> '+wOn.low.toFixed(1)+' dB');
  const lOn=loud(on.left,on.right), lOff=loud(off.left,off.right);
  must('5  the loudness unchanged', Math.abs(lOn-lOff)<.6, lOff.toFixed(2)+' -> '+lOn.toFixed(2)+' dBFS');
  const gOn=guardDeepest(on), gOff=guardDeepest(off);
  must('5  and the chord lane\u2019s guard no busier', gOn>=gOff-.5, 'its deepest reduction '+gOff.toFixed(1)+' -> '+gOn.toFixed(1)+' dB');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
