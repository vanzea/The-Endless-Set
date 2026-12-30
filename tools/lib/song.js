/* WHOLE-SONG OFFLINE RENDER, AS A MODULE (v1.455; the engine of tools/render-song.js since v1.453).
   Plays a record through the REAL engine -- musicRenderJob, the app's own offline path, with its 32-bar cap lifted --
   on tools/wa2.js, with probes on every waveshaper, every compressor, the chord and pad guards, every lane meter and
   the output.
     const {renderSong}=require('./tools/lib/song.js');
     const r=await renderSong({code, bars, start, ...});
   options (all optional but code):
     html, root, samples   as tools/lib/page.js (samples:false renders the engine alone)
     code                  a TC8 track code or its base64 recipe
     spec                  or a commission to compose ({seed, style, camelot, bpm, energy}) instead of a code
     bars, start           a stretch of the record (default: all of it, from bar 0)
     linear:[label,...]    waveshapers whose label contains one of these are made linear (attribution)
     bypassGuard           the chord/pad guards pass everything
     nomotion:[kind,...]   hold these segment-motion kinds at 1 (an A/B of a move)
     probe:[path,...]      the output level of these deck-0 audio nodes (decks[0].audio.<path>), as 'node:<path>';
                           'fx.<path>' is the night's master FX instead (fx.in: where the deck arrives, v1.489)
     rawnode:[path,...]    also return those nodes' output, interleaved stereo, in r.raw[path]; 'lane:<ch>' is what that
                           lane's meter hears (the lane's voices after the fader, before the pan, the bus and the sends)
     mute:[path,...]       silence these deck-0 gains for the whole render
     solo, muteLanes:[ch]  the mixer's own solo and mutes (lane names as MIX has them: 'perc', 'prc2', 'chd', ...)
     inspect               print which mastering topology, drive stage and make-ups are open (stderr)
     verbose               the emulator's progress lines (stderr)
     prelude               JS evaluated inside the app's scope before the job (diagnostics; may fill globalThis.__DIAG)
     setup                 JS evaluated inside the app's scope before the record is composed: a switch that changes how
                           it is composed ('MOTION_SPANS.long=false', 'MODULAR_VARIETY.on=false'), where the prelude,
                           run after composeTrack, would come too late (v1.493)
     set:{path:value}      hold these deck-0 gains at a value for the whole render (v1.489: the fader, a band, the trim)
   resolves {track:{seed,style,bpm,bars,sections,start}, metrics, stats, left, right, raw, warnings, errors, seconds,
   caught:{swallowed, hush}, refused} -- caught: the engine's own registers of the failures it caught (v1.459); refused:
   the calls the emulator refused as Chrome refuses them, {n, seen: kind -> count, kinds: kind @ app frame -> count}
   (v1.496, tools/wa2.js).
   stats: label -> bar -> {pk, ss, n, over[, res, lin][, gr]}. Bars are numbered from the start of the stretch.
   One render per process (see tools/lib/page.js). */
const {setupPage,recipeOf}=require('./page.js');
/* the emulator's refusals, as a render reports them (v1.496): how many, each kind's count, and where the first of each came from */
function refusedOf(EMU){ const R=EMU&&EMU.refused; if(!R) return {n:0,seen:{},kinds:{}}; return {n:R.n,seen:Object.assign({},R.seen),kinds:Object.assign({},R.kinds)}; }
function renderSong(O){
  O=Object.assign({},O||{});
  const PG=setupPage({html:O.html,root:O.root,samples:O.samples});
  const {js,EMU,stackLabel}=PG;
  /* ---- probes ---- */
  const BARSTAT={}; // label -> bar -> {pk, ss, n, over}
  const stat=(label,bar)=>{ let L=BARSTAT[label]; if(!L) L=BARSTAT[label]={}; let s=L[bar]; if(!s) s=L[bar]={pk:0,ss:0,n:0,over:0}; return s; };
  const T={SR:44100, BARDUR:1, T0:.1};
  const barOf=b=>Math.floor((b*128/T.SR-T.T0)/T.BARDUR);
  const probe=label=>function(b,L,R,ch){ const s=stat(label,barOf(b)); for(let i=0;i<128;i++){ const l=L[i], r=R[i], a=Math.max(l<0?-l:l, r<0?-r:r); if(a>s.pk) s.pk=a; s.ss+=l*l+r*r; if(a>1) s.over++; } s.n+=256; };
  const shaperProbe=sh=>{ let cur=null,C0=0,s0=1,n=0,C=null;
    const cv=x=>{ const v=(x+1)*.5*(n-1); if(v<=0) return C[0]; if(v>=n-1) return C[n-1]; const k=Math.floor(v), f=v-k; return C[k]*(1-f)+C[k+1]*f; };
    return function(b,L,R,ch){ C=sh.curve; if(!C) return; if(C!==cur){ cur=C; n=C.length; C0=cv(0); const d=2/(n-1); s0=(cv(d)-cv(-d))/(2*d); }
      const s=stat(sh._label,barOf(b)); if(s.res==null){ s.res=0; s.lin=0; }
      for(let c=0;c<ch;c++){ const X=c?R:L; for(let i=0;i<128;i++){ const x=X[i], a=x<0?-x:x; if(a>s.pk) s.pk=a; if(a>1) s.over++; const y=cv(x), l=C0+s0*x, r=y-l; s.res+=r*r; s.lin+=l*l; s.ss+=x*x; } s.n+=128; } }; };
  const LIN=(O.linear||[]).filter(Boolean);
  EMU.onShaper=s=>{ s._label='shaper:'+stackLabel(); s._probe=shaperProbe(s); if(LIN.some(k=>s._label.indexOf(k)>=0)) s._linear=true; };
  const COMPS=[]; EMU.onComp=c=>{ c._label='comp:'+stackLabel(); COMPS.push(c); };
  /* a guard reports like a compressor: its deepest gain reduction per bar (and the loudest input it has seen) */
  EMU.onGuard=g=>{ g._label='guard:'+stackLabel(); g.everLive=true; const pr=g.process.bind(g); g.maxIn=0; g.nproc=0;
    g.process=function(b){ const a=this._acc[b&1]; if(a&&a.b===b){ for(let i=0;i<128;i++){ const v=Math.max(Math.abs(a.L[i]),Math.abs(a.R[i])); if(v>this.maxIn) this.maxIn=v; } } this.nproc++; return pr(b); };
    Object.defineProperty(g,'minMeter',{get(){ return 20*Math.log10(Math.max(1e-6,g.minGain)); },set(v){ g.minGain=1; }}); COMPS.push(g); };
  EMU.verbose=!!O.verbose; EMU.bypassGuard=!!O.bypassGuard;
  const err=m=>{ try{ process.stderr.write(m+'\n'); }catch(e){} };
  return new Promise((RESOLVE,REJECT)=>{
    try{ eval(js+`;(async function(){
      EMU.clock=()=>RENDER.clock;
      if(O.setup) eval(O.setup);   // a composing switch, before the record is composed (v1.493)
      const tr=composeTrack(O.spec?O.spec:{musicRecipe:recipeOf(O.code)});
      T.SR=44100; T.BARDUR=16*15/tr.bpm; T.T0=.1;
      /* no source patching (v1.459): musicRenderJob takes maxBars, meters and onAudio, and this asks for them */
      if(O.solo) MUTES._solo=O.solo; for(const ch of (O.muteLanes||[])) MUTES[ch]=true;   // the mixer's own solo and mutes
      if(O.prelude) eval(O.prelude);   // diagnostics: code run inside the app's scope before the job (it may fill globalThis.__DIAG)
      if(O.nomotion&&O.nomotion.length){ const NM=new Set(O.nomotion); const mmv=musicMotionValue; musicMotionValue=function(t,bar,kind){ return NM.has(kind)?1:mmv.apply(this,arguments); }; }
      const GUARDS=[]; { const cbg=cleanBusGuard; cleanBusGuard=function(c){ const g=cbg.apply(this,arguments); g._site=stackLabel(); GUARDS.push(g); return g; }; }
      const nodeAt=key=>{ const ks=String(key).split('.'); let n=ks[0]==='fx'?fx:decks[0].audio; for(const k of (ks[0]==='fx'?ks.slice(1):ks)) n=n&&n[k]; return n; };   // 'fx.in': the night's master FX input, where the deck arrives (v1.489)
      const RAWN={};
      EMU.onStart=()=>{
        for(const key of (O.probe||[])){ const n=nodeAt(key); if(n&&n.outs) n._oprobe=probe('node:'+key); else err('probe: no node '+key); }
        for(const key of (O.rawnode||[])){ if(/^lane:/.test(key)) continue;   // a lane meter's input: taken in onAudio below
          const n=nodeAt(key); if(!n||!n.outs){ err('rawnode: no node '+key); continue; }
          const len=AC.length, buf=new Float32Array(2*len); RAWN[key]=buf; const prev=n._oprobe;
          n._oprobe=function(b,L,R,ch){ if(prev) prev(b,L,R,ch); const o=b*128; for(let i=0;i<128&&o+i<len;i++){ buf[2*(o+i)]=L[i]; buf[2*(o+i)+1]=R[i]; } }; }
        for(const key of (O.mute||[])){ const n=nodeAt(key); if(n&&n.gain){ n.gain.ev=[]; n.gain.def=0; n.gain._reset(); } else err('mute: no gain '+key); }
        for(const [key,v] of Object.entries(O.set||{})){ const n=nodeAt(key); if(n&&n.gain){ n.gain.ev=[]; n.gain.def=+v; n.gain._reset(); } else err('set: no gain '+key); }   // a gain held at a value for the whole render (v1.489)
        if(O.inspect){ const A=decks[0].audio, ev=p=>p.ev.length?p.ev.slice(0,6).map(e=>e.k+(+e.v.toFixed(3))+'@'+e.t.toFixed(1)).join(' ')+(p.ev.length>6?' ...('+p.ev.length+')':''):('def '+p.def);
          err('mastering '+JSON.stringify(tr.music.mastering));
          for(const [k,g] of Object.entries(A.mdGains)) err('  md '+k+': '+ev(g.gain));
          err('dwsWet: '+ev(A.dwsWet.gain)); err('dwsDry: '+ev(A.dwsDry.gain)); err('drumParG: '+ev(A.drumParG.gain));
          const io=g=>g?(g.on?'in':'out'):'(none)';   // v1.456: which stages are plugged in at their input, at load
          err('plugged in: '+Object.entries(A.mdGate||{}).map(([k,g])=>'md '+k+' '+io(g)).join(', ')+'; drive '+io(A.dwsGate)+'; drum parallel '+io(A.drumParGate)+'; perc room '+io(A.pRvGate)+'; perc echo '+io(A.pDlGate));
          for(const k of Object.keys(A)){ const v=A[k]; if(v&&v.gain&&v.gain.ev&&/Mk|mk|Make|make|True/.test(k)) err('  '+k+': '+ev(v.gain)); }
          err('mfx '+JSON.stringify(tr.mfx)); }
        for(const g of GUARDS){ if(g.node&&g.node.isGuard) g.node._label='guard:'+g._site+' ceil '+g.ceiling+(g.name?' ('+g.name+')':''); } };   // a named guard says its name (v1.488: the chord echo's)
      EMU.onAudio=()=>{ for(const [ch,m] of Object.entries(METER)){ m.an._oprobe=null; const f=probe('lane:'+ch); const pr=m.an.process.bind(m.an);
          /* rawnode 'lane:<ch>' (v1.457): what the lane's meter hears -- every voice of the lane after its fader, before
             the pan, the bus and the sends -- so a lane is measured without the voices that ignore the mixer (the risers,
             impacts and sirens play through a solo) */
          let RB=null; if((O.rawnode||[]).indexOf('lane:'+ch)>=0){ RB=RAWN['lane:'+ch]=new Float32Array(2*AC.length); }
          m.an.process=function(b){ const k=(b&1), a=this._acc[k]; if(a&&a.b===b){ f(b,a.L,a.ch===2?a.R:a.L,a.ch);
              if(RB){ const R9=a.ch===2?a.R:a.L, o=b*128; for(let i=0;i<128&&2*(o+i)+1<RB.length;i++){ RB[2*(o+i)]=a.L[i]; RB[2*(o+i)+1]=R9[i]; } } } return pr(b); }; }
        AC.destination._probe=probe('OUT'); if(sat&&sat.ws) sat.ws._label+=' [master sat]'; };
      EMU.onBlock=(b)=>{ if(b%64) return; const bar=barOf(b); for(const c of COMPS){ if(!c.everLive) continue; const s=stat(c._label,bar); s.gr=Math.min(s.gr||0,c.minMeter); c.minMeter=0; } };
      const t0=Date.now();
      const stretchStart=+(O.start||0), stretchBars=+(O.bars||tr.totalBars);
      const res=await musicRenderJob({track:tr,bars:stretchBars,startBar:stretchStart,maxBars:4096,meters:true,onAudio:()=>{ if(EMU.onAudio) EMU.onAudio(); }});
      RESOLVE({track:{seed:tr.seed,style:tr.genre,bpm:tr.bpm,bars:tr.totalBars,sections:tr.sections.map(s=>[s.n,s.b]),start:stretchStart,stretch:stretchBars},
        metrics:res.metrics,stats:BARSTAT,left:res.left,right:res.right,raw:RAWN,warnings:res.warnings,errors:res.errors,seconds:(Date.now()-t0)/1000,diag:globalThis.__DIAG||null,
        caught:{swallowed:globalThis.__SWALLOWED||{},hush:globalThis.__HUSH||{}},   // what the engine caught while it rendered (v1.459)
        refused:refusedOf(EMU)});   // what the emulator refused as Chrome refuses it (v1.496, tools/wa2.js)
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
/* level-matched difference, bar by bar, of two renders of the same stretch: how much of A is not in B, in dB
   relative to A (v1.453's tools/diff.js, as a function). rawdiff:true skips the level match. */
function barDiff(a,b,bpm,opt){ opt=opt||{}; const sr=44100, bar=16*15/bpm, T0=.1;
  const n=Math.min(a.left.length,b.left.length), nb=Math.floor((n/sr-T0)/bar), rows=[];
  for(let k=0;k<nb;k++){ const s=Math.floor((T0+k*bar)*sr), e=Math.floor((T0+(k+1)*bar)*sr); let sa=0,sab=0,sbb=0;
    for(let i=s;i<e;i++){ const x1=a.left[i], y1=b.left[i], x2=a.right[i], y2=b.right[i]; sa+=x1*x1+x2*x2; sab+=x1*y1+x2*y2; sbb+=y1*y1+y2*y2; }
    const g=opt.rawdiff?1:sab/Math.max(1e-20,sbb); let sd=0;
    for(let i=s;i<e;i++){ const d1=a.left[i]-g*b.left[i], d2=a.right[i]-g*b.right[i]; sd+=d1*d1+d2*d2; }
    rows.push(sa>0?10*Math.log10(Math.max(1e-30,sd)/sa):-Infinity); }
  return rows; }
module.exports={renderSong,barDiff,refusedOf};
