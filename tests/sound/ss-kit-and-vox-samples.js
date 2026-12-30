const {render}=require('./lib/render');   // the sound tier's shared setup (tests/sound/lib/render.js)
/* v1.490 -- THE SAMPLES THE PLAN HAD NOT MET (review-v1.488.md, H12 and H13). Rendered with the sample library
   (samples/kits and samples/vox; with neither, the checks are named, not measured):
   THE KIT (H12). Its kick layer (on 81% of records) was its file's peak normalisation, whatever the 110 Hz highpass
   left of it: from -56.5 to -22.0 LK at the reference hit over the library's 51 kicks; the 808 drop played its file as
   it came (-15.9 to -6.0 LK); the crash was a peak normalisation again (-32.5 to -19.9 LK) and was stopped dead 5 s in
   -- 17 of 33 files ring longer, one still at -8 dB of its peak; and files began up to 12 ms (a kick), 6 ms (a crash)
   and 32 ms (an 808) after the moment they were played. Each is now measured once as it plays and brought to its lane
   of LEVEL_PLAN, starts at its onset, and the crash fades at its cap:
     1  every kick layer the engine plays within 1.5 dB of its lane (a file at the kick's own peak cap named); the one
        with nothing above the highpass left out;
     2  every crash and every 808 drop within 1.5 dB of its lane;
     3  every one of them heard within 2 ms of the moment it is played;
     4  a crash that rings past the cap has faded by then: its last 20 ms 45 dB or more under its loudest.
   THE HELD SUNG NOTE (H13). A note longer than its slice looped the slice plainly: the waveform and the level jumped at
   every seam -- over 20 held notes, 18 of 62 seams stepped 1.5 dB or more past the most the voice steps by itself
   elsewhere in its note (its 95th percentile), up to 7.8 dB:
     5  no seam steps more than 1 dB past what the voice does by itself, and none bursts in the 1.5-6 kHz band more than
        3 dB past it. */
const P=(l,v)=>console.log('  '+String(l).padEnd(60)+v);
let bad=0; const must=(l,ok,v)=>{ if(!ok) bad++; P(l,(ok?'ok  ':'FAIL  ')+(v==null?'':v)); };
const f=x=>x==null||!Number.isFinite(x)?String(x):x.toFixed(1);
(async()=>{
  const [kit,crash,vox]=await Promise.all([
    render({kind:'levels',records:0,lanes:['kitKick','kitCrash','kit808'],kit:true}),
    render({kind:'instruments',only:['crash'],samples:true}),
    render({kind:'instruments',only:['voxLoop'],samples:true})]);
  const rows=kit.rows.filter(r=>!r.error), plan=kit.plan, L=plan.lanes;
  console.log('THE KIT');
  if(!rows.length){ P('no kit library here (samples/kits)','named, not measured'); }
  else{
    const lane=(k,ex)=>rows.filter(r=>r.lane===k&&ex.indexOf(r.variant)<0);
    const off=(R,lk)=>R.filter(r=>Math.abs(r.lk-lk)>plan.tol);
    const ref=k=>L[k]?L[k].lk:(k==='kitKick'?-25.3:k==='kitCrash'?-23.6:-12.8);   /* the lanes' levels; wave 1 states none */
    const K=lane('kitKick',['rejected','capped']), cap=rows.filter(r=>r.lane==='kitKick'&&r.variant==='capped'), rej=rows.filter(r=>r.lane==='kitKick'&&r.variant==='rejected');
    must('1  every kick layer within '+plan.tol+' dB of '+f(ref('kitKick'))+' LK', K.length>=30&&off(K,ref('kitKick')).length===0,
      off(K,ref('kitKick')).length?off(K,ref('kitKick')).length+' of '+K.length+' outside, '+f(Math.min(...K.map(r=>r.lk)))+' to '+f(Math.max(...K.map(r=>r.lk)))+' (wave 1: -56.5 to -22.0)':K.length+' files'+(cap.length?'; at the peak cap: '+cap.map(r=>r.voice.split('/').pop()+' '+f(r.lk)).join(', '):''));
    must('1  and the one with nothing above the highpass is left out', rej.length>=1&&rej.every(r=>!Number.isFinite(r.lk)), rej.length?rej.map(r=>r.voice.split('/').pop()).join(', '):'none left out');
    for(const [k,name] of [['kitCrash','crash'],['kit808','808 drop']]){ const R=lane(k,[]), o=off(R,ref(k));
      must('2  every '+name+' within '+plan.tol+' dB of '+f(ref(k))+' LK', R.length>=10&&o.length===0, (o.length?o.length+' of '+R.length+' outside, ':R.length+' files, ')+f(Math.min(...R.map(r=>r.lk)))+' to '+f(Math.max(...R.map(r=>r.lk)))+' LK'); }
    const late=rows.filter(r=>r.variant!=='rejected'&&r.onsetMs!=null&&r.onsetMs>2);
    must('3  every one heard within 2 ms of the moment it is played', late.length===0, late.length?late.length+' later, the latest '+late.sort((a,b)=>b.onsetMs-a.onsetMs).slice(0,3).map(r=>r.voice.split('/').pop()+' '+f(r.onsetMs)+' ms').join(', '):'the latest at '+f(Math.max(...rows.filter(r=>r.onsetMs!=null).map(r=>r.onsetMs)))+' ms');
    const long=(crash.crash||[]).filter(c=>c.seconds>5.05), loud=long.filter(c=>c.endDb>-45);
    must('4  a crash ringing past its 5 s cap has faded by then', long.length>=5&&loud.length===0, long.length+' files ring longer; their last 20 ms at most '+f(Math.max(...long.map(c=>c.endDb)))+' dB under their loudest'+(loud.length?' -- '+loud.length+' within 45 dB':''));
  }
  console.log('');
  console.log('THE HELD SUNG NOTE');
  const V=vox.voxLoop||{seams:[]};
  if(!V.seams.length){ P('no vocal library here (samples/vox)','named, not measured'); }
  else{ const st=V.seams.filter(s=>s.stepX>1), bu=V.seams.filter(s=>s.burstX>3);
    must('5  no seam steps more than 1 dB past what the voice does', V.notes>=10&&st.length===0, st.length?st.length+' of '+V.seams.length+' seams, up to '+f(Math.max(...st.map(s=>s.stepX)))+' dB (wave 1: 18 of 62 by 1.5 or more)':V.seams.length+' seams of '+V.notes+' held notes, at most '+f(Math.max(...V.seams.map(s=>s.stepX)))+' dB past it');
    must('5  and none bursts at 1.5-6 kHz more than 3 dB past it', bu.length===0, bu.length?bu.length+' seams, up to '+f(Math.max(...bu.map(s=>s.burstX)))+' dB':'at most '+f(Math.max(...V.seams.map(s=>s.burstX)))+' dB past it');
  }
  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  FAIL  '+(e&&e.message||e)); process.exit(1); });
