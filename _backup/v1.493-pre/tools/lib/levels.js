/* THE LEVEL LAB (v1.456). Every voice, one reference event each, measured where it leaves the voice -- before its
   lane's bus, its compressor and its fader -- on the Web Audio emulator (tools/wa2.js):
     momentary loudness max (K-weighted, BS.1770, 400 ms window, LK) -- what a hit or a stab sounds like, level-wise;
     sample peak (dBFS);
     the distortion of the voice's own waveshapers (its products against the voice, after matching level, dB),
   The variants are the ones records actually draw: N records are composed and every distinct engine / model / mode
   is measured with the parameters of the first record that drew it.
     const {levelLab}=require('./tools/lib/levels.js');  const {rows,plan}=await levelLab({records:300, vRef:.7});
   rows: {lane, voice, variant, lk, peakDb, distortionDb (null: no waveshaper), shapers, n (records that drew it)};
   perVariant:k (v1.457) measures a variant with the parameters of up to k of the records that drew it and reports
   lk as their mean (lkMin, lkMax: the spread) -- a percussion mode moves with its record's pitch and tone;
   the distortion is measured on the first of them. The percussion orchestra's voices count as perc 2 and perc 3, and
   perc 1, which plays two pitches by step parity, is measured on both.
   plan: the engine's own LEVEL_PLAN, so a check reads the targets from the engine rather than restating them.
   The pad (v1.471) is measured as its lane plays it, the engine and the foundation under it (playPadChord);
   padEvent:'engine' or 'foundation' measures one of the two alone.
   kit:true (v1.471) measures the sampled kit too, which renders without the sample library never could: every
   one-shot of samples/kits (kit:{files:k}, the first k of each pool), read and decoded through the page's own
   fetchKitFile and played through playKitHit at the reference velocity, at the role's pan in the step (the closed hat
   .09, the open hat .15, the perc .2, the clap and the snare centred), as a row of the lane of the synth voice its role
   replaces: kitHat, kitOh, kitClap, kitSnare, kitPerc; voice 'kit: file', variant 'replace', and 'layer' (the same hit
   at the plan's layer offset, as kitDo plays it) where the plan states one. No library: no kit rows.
   voices:[...] (v1.490) measures only the variants named (their voice: '303', '303 bp'), so a suite can hold one model to
   the plan without measuring them all; prelude, code evaluated in the app's scope first (a switch turned off, say).
   One lab per process (tools/lib/page.js). */
const {setupPage}=require('./page.js');
function levelLab(O){
  O=Object.assign({records:300,vRef:.7,seed:1876013465,lanes:null,perVariant:1,kit:false},O||{});
  const PG=setupPage({html:O.html,root:O.root,samples:!!O.kit});
  const {js,EMU,stackLabel}=PG; EMU.verbose=false;
  return new Promise((RESOLVE,REJECT)=>{
    try{ eval(js+`;(async function(){
      EMU.clock=()=>0; djLog=function(){}; clog=function(){};
      if(O.prelude) eval(O.prelude);
      /* every fader at unity and nothing muted: the plan is set before the fader */
      for(const k of Object.keys(MIX)) MIX[k]=1; for(const k of Object.keys(MUTES)) delete MUTES[k];
      const STY=Object.keys(STYLES), V={}, keyOf={
        kick:v=>'kick '+(v.family||'?')+(v.knock?' knock':''), hat:v=>'closed hat',   // the kick by family (v1.466: OpenKick patches, each normalised to the plan); a log drum's knock is a variant of its own (v1.471)
        oh:v=>'open hat', clap:v=>'clap', snr:v=>'snare '+(v.mode||'classic'), hcl:v=>'909 handclap',
        perc:v=>'perc', prc2:v=>'perc 2 '+(v.mode||'?'), prc3:v=>'perc 3 '+(v.mode||'?'),
        bass:v=>(v.model||'?')+(v.color==='bp'?' bp':''), chd:v=>(v.engine||'ensemble')+(((v.engine||'ensemble')==='ensemble')?' '+(v.type||'sawtooth'):''), pad:v=>(v.engine||'ensemble'),
        arp:v=>'arp '+(v.ftype||'lowpass')};   // the arp by its filter's type (v1.490, H16)
      const varOf={kick:v=>v.knock?'knock':(v.family||'?'), chd:v=>v.engine||'ensemble', pad:v=>v.engine||'ensemble', bass:v=>v.model||'?', snr:v=>v.mode||'classic', prc2:v=>v.mode||'?', prc3:v=>v.mode||'?', arp:v=>v.ftype||'lowpass'};
      const add=(lane,v,tr)=>{ if(!v) return; if(O.lanes&&O.lanes.indexOf(lane)<0) return; if(O.voices&&O.voices.indexOf(keyOf[lane](v))<0) return; const k=lane+'|'+keyOf[lane](v);
        if(!V[k]) V[k]={lane,voice:keyOf[lane](v),variant:varOf[lane]?varOf[lane](v):lane,vc:JSON.parse(JSON.stringify(v)),tr,n:0,more:[]};
        else if(V[k].more.length<O.perVariant-1) V[k].more.push({vc:JSON.parse(JSON.stringify(v)),tr});
        V[k].n++; };
      for(let i=0;i<O.records;i++){ let tr; try{ tr=composeTrack({seed:(i*2654435761+97)>>>0,style:STY[i%STY.length],camelot:1+(i%12),bpm:124,energy:1+(i%9)}); }catch(e){ continue; }
        const v=tr.voice||{}; add('kick',v.kick,tr); add('hat',v.hat,tr); add('oh',v.hat,tr); add('clap',v.clap,tr); add('snr',v.snr,tr); add('hcl',v.hcl,tr);
        add('perc',v.perc,tr); add('prc2',v.prc2,tr); add('prc3',v.prc3,tr); add('bass',v.bass,tr); add('chd',v.chd,tr); if(tr.pad) add('pad',tr.pad,tr);
        if(tr.arp&&!tr.steel) add('arp',tr.arp,tr);   // the steel pans play the arp's line where a record has them
        for(const x of (tr.percX||[])) add(x.v2?'prc2':'prc3',x.vc,tr); }   // the percussion orchestra plays through perc 2 and perc 3
      const vRef=O.vRef, SR=44100, LEN=SR*3;
      const MR=Math.random, RND0=RND;
      async function take(job,lin){
        Math.random=mulberry32(O.seed); RND=mulberry32(O.seed^0x5EED);
        const oc=new OfflineAudioContext(2,LEN,SR); AC=oc; NOISE_BANK.length=0;
        for(let k=0;k<4;k++){ const b9=AC.createBuffer(1,SR,SR), d9=b9.getChannelData(0); for(let i=0;i<d9.length;i++) d9[i]=Math.random()*2-1; NOISE_BANK.push(b9); } noiseBuf=NOISE_BANK[0];
        const SH=[]; EMU.onShaper=s=>{ if(lin) s._linear=true; SH.push(s); };
        const out=AC.createGain(); out.connect(AC.destination);
        const t=.05, vc=job.vc, tr=job.tr;
        switch(job.lane){
          case 'kick': playKick(out,t,vRef,vc); break;
          case 'hat': playHat(out,t,vRef,false,vc,0,null); break;
          case 'oh': playHat(out,t,vRef,true,vc,0,null); break;
          case 'clap': playClap(out,t,vRef,vc); break;
          case 'snr': playSnare909(out,t,vRef,vc); break;
          case 'hcl': playHClap909(out,t,vRef,vc); break;
          case 'perc': playPerc(out,t,vRef,!!job.hi,vc,null); break;   // perc 1 plays two pitches by step parity: both are measured
          case 'prc2': playPerc2(out,t,vRef,vc,null); break;
          case 'prc3': playPerc3(out,t,vRef,vc,null); break;
          /* the bass is measured as a line, not a note: four notes a bar on the off-beat eighths, each a step and a half
             long, at C2 -- so a model's own envelope counts the way it does in a groove */
          case 'bass': { const vb=Object.assign({},vc,{acc:false,slide:false,tieOut:false}), st=60/124/4;
            if(vb.model==='303'){ const dk={i:0,audio:{pump:out},track:tr}; for(const s of [2,6,10,14]) play303(dk,t+s*st,36,st*1.5,vRef,900,vb,null,null); }
            else for(const s of [2,6,10,14]) playBass(out,t+s*st,36,st*1.5,vRef,900,vb,null,null);
            break; }
          case 'chd': playChord(out,t,[57,60,64,67],.45,vRef,vc.lp||2400,Object.assign({},vc,{mode:'stab',dly:0,rev:0,toneMul:1}),null,null,'chd'); break;
          /* the pad as its lane plays it (v1.471): the engine and the foundation under it, through playPadChord -- the
             foundation was a second bed the plan never measured; padEvent:'engine' measures the engine alone, as before */
          case 'pad': if(O.padEvent==='engine') playChord(out,t,[48,55,60,63],2.2,.5,vc.lp||2600,{engine:vc.engine,type:vc.type,det:vc.det,cut:vc.cut,attack:vc.attack,mode:'pad',dly:0,rev:0},null,null,'pad');
            else if(O.padEvent==='foundation') playPadFoundation(out,t,[48,55,60,63],2.2,Object.assign({},vc,{lp:vc.lp||2600,lvl:.5}));
            else playPadChord({audio:{padIn:out}},t,[48,55,60,63],2.2,{pad:Object.assign({},vc,{lp:vc.lp||2600,lvl:.5})},null);
            break;
          case 'kit': { const dk={kit:{},kitVoice:null}; dk.kit[job.role]=job.buf; playKitHit(dk,job.role,out,t,vRef*job.gain,job.pan); break; }   // v1.471: one sampled hit
          /* (v1.490, H12) the kit's three other voices, each as its own path plays it: the kick layer over the synth kick
             (playKitKick, at the reference velocity and the default kit level, .5: kickKitLvl), the crash at a drop
             (playCrash) and the 808 drop (play808Drop, on its own detected pitch: no repitch) */
          case 'kitKick': { const dk={kit:{kick:job.buf}}; playKitKick(dk,out,t,vRef*.5); break; }
          case 'kitCrash': { const dk={kit:{crash:job.buf},track:{seed:1},audio:{dry:out}}; playCrash(dk,t); break; }
          case 'kit808': { const m=detectPitchMidi(job.buf), dk={kit:{sub808:job.buf,sub808Midi:m},barCache:{},audio:{dry:out}}; play808Drop(dk,t,{rootMidi:m||36,key:'C'}); break; }
          /* the arp (v1.490, H16) as its lane plays it: a bar of the record's own run, at its rate and gate, at its ordinary
             note (vel 1: the accents move about it) -- before the arp bus and its filter */
          case 'arp': { const A9=vc, st=60/124/4, n=Math.max(1,Math.floor(16/(A9.rate||1)));
            for(let k=0;k<n;k++) playArpNote(out,null,t+k*st*(A9.rate||1),A9.seq[k%A9.seq.length],st*(A9.rate||1)*(A9.gate||.6),A9,1);
            break; }
        }
        const buf=await oc.startRendering(); EMU.onShaper=null;
        return {L:buf.getChannelData(0).slice(),R:buf.getChannelData(1).slice(),SH};
      }
      /* K-weighting (BS.1770): a +4 dB high shelf near 1.68 kHz and a high-pass near 38 Hz, by the bilinear transform */
      function kFilter(x){ const bq=(b0,b1,b2,a1,a2)=>{ let x1=0,x2=0,y1=0,y2=0; return v=>{ const y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2; x2=x1; x1=v; y2=y1; y1=y; return y; }; };
        const shelf=(()=>{ const f0=1681.974450955533,G=3.999843853973347,Q=.7071752369554196,K=Math.tan(Math.PI*f0/SR),Vh=Math.pow(10,G/20),Vb=Math.pow(Vh,.4996667741545416),a0=1+K/Q+K*K;
          return bq((Vh+Vb*K/Q+K*K)/a0,2*(K*K-Vh)/a0,(Vh-Vb*K/Q+K*K)/a0,2*(K*K-1)/a0,(1-K/Q+K*K)/a0); })();
        const hp=(()=>{ const f0=38.13547087602444,Q=.5003270373238773,K=Math.tan(Math.PI*f0/SR),a0=1+K/Q+K*K; return bq(1/a0,-2/a0,1/a0,2*(K*K-1)/a0,(1-K/Q+K*K)/a0); })();
        const y=new Float64Array(x.length); for(let i=0;i<x.length;i++) y[i]=hp(shelf(x[i])); return y; }
      function measure(a){ const kL=kFilter(a.L), kR=kFilter(a.R), W=Math.round(.4*SR), H=Math.round(.01*SR); let best=0, pk=0;
        for(let i=0;i<a.L.length;i++) pk=Math.max(pk,Math.abs(a.L[i]),Math.abs(a.R[i]));
        const cs=new Float64Array(a.L.length+1); for(let i=0;i<a.L.length;i++) cs[i+1]=cs[i]+kL[i]*kL[i]+kR[i]*kR[i];
        for(let s=0;s+W<=a.L.length;s+=H){ const ms=(cs[s+W]-cs[s])/W; if(ms>best) best=ms; }
        return {lk:best>0?-0.691+10*Math.log10(best):-Infinity, peakDb:pk>0?20*Math.log10(pk):-Infinity}; }
      const rows=[];
      for(const k of Object.keys(V).sort()){ const job=V[k]; let a,b; const extra=[];
        try{ a=await take(job,false); b=await take(job,true); for(const x of job.more) extra.push(measure(await take(Object.assign({},job,x),false)));
          if(job.lane==='perc') for(const x of [job].concat(job.more)) extra.push(measure(await take(Object.assign({},job,x,{hi:true}),false))); }
        catch(e){ rows.push({lane:job.lane,voice:job.voice,variant:job.variant,error:String(e&&e.message||e),n:job.n}); continue; }
        const m=measure(a); let sa=0,sab=0,sbb=0; for(let i=0;i<a.L.length;i++){ sa+=a.L[i]*a.L[i]+a.R[i]*a.R[i]; sab+=a.L[i]*b.L[i]+a.R[i]*b.R[i]; sbb+=b.L[i]*b.L[i]+b.R[i]*b.R[i]; }
        const g=sbb>0?sab/sbb:1; let sd=0; for(let i=0;i<a.L.length;i++){ const dl=a.L[i]-g*b.L[i], dr=a.R[i]-g*b.R[i]; sd+=dl*dl+dr*dr; }
        const all=[m].concat(extra), lks=all.map(x=>x.lk).filter(Number.isFinite);
        rows.push({lane:job.lane,voice:job.voice,variant:job.variant,lk:lks.length?lks.reduce((p,q)=>p+q,0)/lks.length:m.lk,lkMin:Math.min(...lks),lkMax:Math.max(...lks),samples:all.length,
          peakDb:Math.max(...all.map(x=>x.peakDb)),distortionDb:a.SH.length&&sa>0?10*Math.log10(Math.max(1e-30,sd/sa)):null,shapers:a.SH.length,n:job.n}); }
      /* the sampled kit (v1.471): every file of every pool, on the lane of the voice its role replaces */
      if(O.kit){ const KO=O.kit===true?{}:O.kit, laneK={hat:'kitHat',oh:'kitOh',clap:'kitClap',snare:'kitSnare',perc:'kitPerc'}, panK={hat:[.09,.27],oh:[.15],clap:[0],snare:[0],perc:[.2]};
        const modes=[['replace',1]].concat(typeof KIT_LAYER==='number'?[['layer',KIT_LAYER]]:[]);
        AC=new OfflineAudioContext(2,SR,SR); await loadKitsLibrary();
        for(const kn of KITS.names) for(const role of Object.keys(laneK)){ const lane=laneK[role]; if(O.lanes&&O.lanes.indexOf(lane)<0) continue;
          const pool=(KITS.kits[kn]&&KITS.kits[kn][role])||[];
          for(const file of pool.slice(0,KO.files||pool.length)){ AC=new OfflineAudioContext(2,SR,SR); const buf=await fetchKitFile(file);
            if(!buf){ rows.push({lane,voice:kn+': '+file,variant:'replace',error:'not decoded',n:1}); continue; }
            for(const [mode,gain] of modes){ const all=[]; for(const pan of panK[role]) all.push(measure(await take({lane:'kit',role,buf,gain,pan},false)));   // the closed hat at its inner and outer places in the step
              const lks=all.map(x=>x.lk);
              rows.push({lane,voice:kn+': '+file,variant:mode,lk:lks.reduce((p,q)=>p+q,0)/lks.length,lkMin:Math.min(...lks),lkMax:Math.max(...lks),samples:all.length,peakDb:Math.max(...all.map(x=>x.peakDb)),distortionDb:null,shapers:0,n:1,kit:kn,role,channels:buf.numberOfChannels,seconds:buf.duration}); } } }
        /* the kick layer, the crash and the 808 drop (v1.490, H12): one row a file, its own path; a kick file the engine
           leaves out (kitKickUsable: nothing over the layer's highpass) is the variant 'rejected', and one held at its peak
           cap (kitKickCapped) 'capped': the plan exempts both, by name; onsetMs, where the hit is heard to begin after it was
           played (its first sample at -30 dB of its own peak) */
        const laneX={kick:'kitKick',crash:'kitCrash',sub808:'kit808'};
        for(const kn of KITS.names) for(const role of Object.keys(laneX)){ const lane=laneX[role]; if(O.lanes&&O.lanes.indexOf(lane)<0) continue;
          const pool=(KITS.kits[kn]&&KITS.kits[kn][role])||[];
          for(const file of pool.slice(0,KO.files||pool.length)){ AC=new OfflineAudioContext(2,SR,SR); const buf=await fetchKitFile(file);
            if(!buf){ rows.push({lane,voice:kn+': '+file,variant:'layer',error:'not decoded',n:1}); continue; }
            const a=await take({lane,buf},false), m=measure(a), rej=role==='kick'&&typeof kitKickUsable==='function'&&!kitKickUsable(buf), cap=role==='kick'&&!rej&&typeof kitKickCapped==='function'&&kitKickCapped(buf);
            /* where the hit is heard to begin: its first sample at -30 dB of its own peak, after the moment it was played */
            let pk=0; for(let i=0;i<a.L.length;i++) pk=Math.max(pk,Math.abs(a.L[i]),Math.abs(a.R[i])); let first=-1; if(pk>0) for(let i=0;i<a.L.length;i++) if(Math.max(Math.abs(a.L[i]),Math.abs(a.R[i]))>=pk*.0316){ first=i; break; }
            rows.push({lane,voice:kn+': '+file,variant:rej?'rejected':cap?'capped':(role==='kick'?'layer':role),lk:m.lk,lkMin:m.lk,lkMax:m.lk,samples:1,peakDb:m.peakDb,distortionDb:null,shapers:0,n:1,kit:kn,role,channels:buf.numberOfChannels,seconds:buf.duration,
              onsetMs:first>=0?(first/SR-.05)*1000:null}); } } }
      Math.random=MR; RND=RND0; RESOLVE({rows,plan:(typeof LEVEL_PLAN!=='undefined')?JSON.parse(JSON.stringify(LEVEL_PLAN)):null});
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
module.exports={levelLab};
