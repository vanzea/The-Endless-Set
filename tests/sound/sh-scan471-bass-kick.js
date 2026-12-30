const {render,db}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.471 -- THE BASS AND THE KICK, HEARD (tests/ck-scan471-bass-kick.js asks the engine; this listens to it).
     1  the 303 passes the bass highpass its low end sets: on acid seed 1462 (highpassed at 88 Hz) the deck's bass
        highpass carries the 303 -- at v1.470 it received nothing, and the lane went to the bus with 17% of its energy
        under 88 Hz (a fourth-order split) -- and what comes out of it has little left there (7%);
     2  the moog's drive saturates: on deep minimal seed 11 its input stays on its curve -- at v1.470, +3.7 dBFS after
        the trim, 83,385 samples past the curve's end in these 8 bars -- and it is a drive, not a square wave: its
        products come down from -2.0 dB under the signal (a square wave's) to -4.3.
   Both fail on v1.470. */
const P=(l,v)=>console.log('  '+String(l).padEnd(60)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const SR=44100;
/* the share of a signal's energy under fc: a fourth-order lowpass (two RBJ sections) against the whole */
function under(x,fc){ const w=2*Math.PI*fc/SR, c=Math.cos(w), al=Math.sin(w)/(2*Math.SQRT1_2), a0=1+al;
  const b0=(1-c)/2/a0, b1=(1-c)/a0, b2=b0, a1=-2*c/a0, a2=(1-al)/a0;
  const lp=v=>{ let x1=0,x2=0,y1=0,y2=0; const y=new Float64Array(v.length); for(let i=0;i<v.length;i++){ const o=b0*v[i]+b1*x1+b2*x2-a1*y1-a2*y2; x2=x1; x1=v[i]; y2=y1; y1=o; y[i]=o; } return y; };
  const y=lp(lp(x)); let e=0, el=0; for(let i=0;i<x.length;i++){ e+=x[i]*x[i]; el+=y[i]*y[i]; } return e>0?el/e:0; }
const mono=f=>{ if(!f) return null; const n=f.length>>1, m=new Float64Array(n); for(let i=0;i<n;i++) m[i]=(f[2*i]+f[2*i+1])/2; return m; };
const rms=x=>{ if(!x||!x.length) return 0; let s=0; for(const v of x) s+=v*v; return Math.sqrt(s/x.length); };
(async()=>{
  const [a,m]=await Promise.all([
    render({spec:{seed:1462,style:'acid',camelot:8,bpm:130,energy:5},start:28,bars:8,rawnode:['bassHP','lane:bass']}),
    render({spec:{seed:11,style:'deep minimal',camelot:8,bpm:124,energy:5},start:52,bars:8})]);
  console.log('1  acid seed 1462, its peak (bars '+a.track.start+'-'+(a.track.start+a.track.stretch-1)+')');
  const hp=mono(a.raw.bassHP), ln=mono(a.raw['lane:bass']), rHP=rms(hp), rL=rms(ln);
  must('1  the bass highpass carries the 303', rL>0&&rHP>rL*Math.pow(10,-6/20), 'out of the highpass '+db(rHP).toFixed(1)+' dBFS, the lane '+db(rL).toFixed(1));
  const uHP=hp?under(hp,88):1, uL=ln?under(ln,88):1;
  must('1  ... with little of it left under 88 Hz', rHP>0&&uHP<.2, (100*uHP).toFixed(0)+'% of what leaves it under 88 Hz ('+(100*uL).toFixed(0)+'% of the lane before it)');
  console.log('');
  console.log('2  deep minimal seed 11, its peak (bars '+m.track.start+'-'+(m.track.start+m.track.stretch-1)+')');
  let over=0, pk=0, res=0, lin=0, seen=0;
  for(const [k,L] of Object.entries(m.stats)){ if(k.indexOf('shaper:')!==0||!(k.indexOf('voiceDrive')>=0||k.indexOf('bassModels')>=0)) continue; seen++;
    for(const s of Object.values(L)){ over+=s.over; pk=Math.max(pk,s.pk); res+=s.res||0; lin+=s.lin||0; } }
  must('2  the moog\'s drive stays on its curve', seen>0&&over===0, seen?'its input peaks at '+db(pk).toFixed(1)+' dBFS, '+over+' samples past the end':'no bass drive found');
  const nl=lin>0?10*Math.log10(res/lin):0;
  must('2  ... and saturates rather than squares the wave', seen>0&&nl<-3.5, 'its products '+nl.toFixed(1)+' dB under the signal');
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
