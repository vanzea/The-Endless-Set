require('./lib/harness').setup({ended:true});   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.486 -- MORE KICK, STILL THE STYLE'S. By request: "I'd like to increase the variance of the kicksound, but it must
   keep making sense within the style"; asked, clearly more (about half as much again within a style), from flavours
   per family and neighbouring families. Two records of one style differed by a median 4.8 dB in spectral shape and
   4.3 dB in envelope (tools/kick-variety.js), every record inside one family's ranges, each control drawn on its own.
     1  the registry: every family's flavours share out its records (classic among them), touch only engine controls,
        inside the engine's ranges, and never the pitch or the level; every neighbour a style names is a family, a
        minority of its records, and no contract that names its kick has one;
     2  classic is the kick it was: a classic record on its own family composes the patch it composes with the
        variety switched off -- the v1.485 kick, bit for bit -- and a flavoured one differs only where its flavour
        says (and in the tuning, where its flavour adds a droop the tuning takes out);
     3  the laws hold over the flavours and the neighbours: no drive where the contract forbids it (and no drive
        flavour drawn there), a driven style's neighbour driven from 30% up, the decays following the tempo, the
        producer leaning, the tail on the tonic or the fifth;
     4  each flavour stays its family's kick: rendered, its punch, ring, click and brightness move by at most a
        factor or a few dB from the family's classic (brightness, of the first 50 ms, by at most x2.5: a slow drop holds
        the sweep's top longer), and its level is the plan's, or the peak cap's at most 2 dB
        under it;
     5  the panel and the log name the flavour and the neighbour; the style rules show them. */
eval(js+`;(async function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){}; global.setTimeout=()=>0;
  const P=(l,v)=>console.log('  '+String(l).padEnd(66)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?'ok  ':'FAIL  ')+(v===undefined?'':v)); };
  const ST=Object.keys(STYLES), FAMS=Object.keys(KICK_FAMILY_DATA), D=OpenKick.params;
  const spec=(i,style,o)=>Object.assign({seed:((i*2654435761)+911)>>>0,style,camelot:1+(i%12),bpm:Math.round((STYLES[style].tempo[0]+STYLES[style].tempo[1])/2),energy:1+(i%9),personaIdx:i%3,producerIdx:i%5},o||{});
  const off=fn=>{ const a=KICK_VARIETY.flavours, b=KICK_VARIETY.near; KICK_VARIETY.flavours=false; KICK_VARIETY.near=false; try{ return fn(); } finally{ KICK_VARIETY.flavours=a; KICK_VARIETY.near=b; } };

  console.log('1  the registry');
  { const badF=[];
    for(const fm of FAMS){ const T=KICK_FLAVOUR_DATA[fm]; if(!T){ badF.push(fm+' has no flavours'); continue; }
      const sum=Object.values(T).reduce((a,f)=>a+(f.w||0),0); if(Math.abs(sum-1)>1e-9) badF.push(fm+' shares sum to '+sum);
      if(!T.classic) badF.push(fm+' has no classic');
      for(const [nm,f] of Object.entries(T)){
        for(const op of ['set','draw','mul','add']) for(const [k,v] of Object.entries(f[op]||{})){ const d=D[k];
          if(!d){ badF.push(fm+' '+nm+' '+k+': no such control'); continue; }
          if(/^(osc1_pitch|transpose|key_track|out_level|vel_level|osc2_fixed|osc2_hz)$/.test(k)) badF.push(fm+' '+nm+' moves '+k);
          if(op==='draw'&&d.type==='slider'&&!(v[0]>=d.min&&v[1]<=d.max&&v[0]<=v[1])) badF.push(fm+' '+nm+' '+k+' ['+v+'] outside '+d.min+'..'+d.max);
          if(op==='set'&&d.type==='slider'&&!(v>=d.min&&v<=d.max)) badF.push(fm+' '+nm+' '+k+'='+v+' outside the engine');
          if((op==='mul'||op==='add')&&!(Array.isArray(v)&&v[0]<=v[1])) badF.push(fm+' '+nm+' '+op+' '+k); } } }
    const nF=FAMS.reduce((a,fm)=>a+Object.keys(KICK_FLAVOUR_DATA[fm]||{}).length-1,0);
    must('1  every family shares its records among its flavours, classic one of them', badF.length===0, badF.slice(0,3).join('; ')||FAMS.length+' families, '+nF+' flavours beside their classic, each sharing to 1');
    const badN=[], withN=[]; let maxShare=0;
    for(const n of ST){ const K=STYLES[n].kick||{}, C=STYLE_CONTRACT_DATA[n], forced=C&&C.hard&&C.hard.kickFamily;
      if(K.near){ withN.push(n); const sh=K.near.reduce((a,x)=>a+x[1],0); maxShare=Math.max(maxShare,sh);
        for(const x of K.near){ if(!KICK_FAMILY_DATA[x[0]]) badN.push(n+': '+x[0]+' is no family'); if(x[0]===K.family) badN.push(n+' names its own family'); }
        if(!(sh<.5)) badN.push(n+' gives its neighbours '+sh); if(forced) badN.push(n+': its contract names its kick, and it has neighbours'); if(Array.isArray(K.family)) badN.push(n+': a mixed family and neighbours'); }
      for(const nm of Object.keys(K.flavours||{})){ const fams=[K.family].concat((K.near||[]).map(x=>x[0])); if(!fams.some(fm=>KICK_FLAVOUR_DATA[fm]&&KICK_FLAVOUR_DATA[fm][nm])) badN.push(n+' weighs a flavour none of its families has: '+nm); } }
    must('1  every neighbour is a family, a minority, and never under a contract', badN.length===0&&withN.length>=30, badN.slice(0,3).join('; ')||withN.length+' of '+ST.length+' styles have neighbours, the most at '+Math.round(maxShare*100)+'% of their records'); }

  console.log('');
  console.log('2  classic is the kick it was');
  { let cl=0, clSame=0, fl=0, flOk=0, nb=0; const stray=[];
    for(let i=0;i<ST.length*6;i++){ const st=ST[i%ST.length], sp=spec(i,st);
      const on=composeTrack(Object.assign({},sp)).voice.kick, was=off(()=>composeTrack(Object.assign({},sp)).voice.kick);
      if(on.near){ nb++; continue; }
      if(on.flavour==='classic'){ cl++; if(JSON.stringify(on.patch)===JSON.stringify(was.patch)&&on.f1===was.f1) clSame++; continue; }
      fl++; const f=KICK_FLAVOUR_DATA[on.family][on.flavour], touched=new Set(); for(const op of ['set','draw','mul','add']) for(const k of Object.keys(f[op]||{})) touched.add(k);
      if(touched.has('sw_drift')||touched.has('sw_drift_time')) touched.add('osc1_pitch');   // a droop the tuning takes out
      if(touched.has('sat_drive')||touched.has('tx_fold')||touched.has('tx_square')){ touched.add('sat_drive'); touched.add('tx_fold'); touched.add('tx_square'); }   // the drive law, after it
      const keys=new Set([...Object.keys(on.patch),...Object.keys(was.patch)]), moved=[...keys].filter(k=>on.patch[k]!==was.patch[k]&&!touched.has(k));
      if(moved.length) stray.push(st+' '+on.family+'/'+on.flavour+': '+moved.join(',')); else flOk++; }
    must('2  a classic record on its own family: the patch it had, bit for bit', cl>=40&&clSame===cl, clSame+' of '+cl+' classic records ('+fl+' flavoured, '+nb+' on a neighbour)');
    must('2  a flavour moves only what it says it moves', fl>=100&&flOk===fl, stray.slice(0,3).join('; ')||flOk+' of '+fl+' flavoured records'); }

  console.log('');
  console.log('3  the laws hold over flavours and neighbours');
  { const R=[]; for(let i=0;i<ST.length*8;i++){ const st=ST[i%ST.length]; R.push({st,t:composeTrack(spec(i+7,st))}); }
    const nod=R.filter(x=>['detroit electro','robot pop'].includes(x.st)), nodv=nod.map(x=>(x.t.voice.kick.patch.sat_drive||0)+(x.t.voice.kick.patch.tx_fold||0)+(x.t.voice.kick.patch.tx_square||0));
    const nodFl=nod.filter(x=>{ const K=x.t.voice.kick, f=KICK_FLAVOUR_DATA[K.family]&&KICK_FLAVOUR_DATA[K.family][K.flavour]; return f&&f.drive; });
    must('3  no drive where the contract forbids it, and no drive flavour drawn', nod.length>=12&&nodv.every(v=>v===0)&&nodFl.length===0, nod.length+' detroit electro and robot pop records, '+nod.filter(x=>x.t.voice.kick.near).length+' on a neighbour, '+nod.filter(x=>x.t.voice.kick.flavour!=='classic').length+' flavoured');
    const DRV=R.filter(x=>STYLES[x.st].kickDrive===true), dnb=DRV.filter(x=>x.t.voice.kick.near), dv=DRV.map(x=>x.t.voice.kick.patch.sat_drive);
    must('3  a driven style drives from 30% up, its neighbours too', DRV.length>=40&&dv.every(v=>v>=30), DRV.length+' records ('+dnb.length+' on a neighbour), saturation '+Math.round(Math.min(...dv))+'-'+Math.round(Math.max(...dv))+'%');
    const pc=hz=>((Math.round(69+12*Math.log2(hz/440))%12)+12)%12, tuned=R.filter(x=>x.t.voice.kick.deg!=='free'), off9=tuned.filter(x=>{ const r=((x.t.rootMidi%12)+12)%12, p=pc(x.t.voice.kick.f1); return p!==r&&p!==(r+7)%12; });
    must('3  the tail on the tonic or the fifth, whatever the flavour or the neighbour', tuned.length>300&&off9.length===0, (tuned.length-off9.length)+' of '+tuned.length+' tuned records');
    /* the tempo, on the same records at two tempos: the same flavour and family both times, the decay x the law's factor */
    const tl=[]; for(let i=0;i<40;i++){ const st=['tech house','deep minimal','dub techno','acid','trance'][i%5], a=composeTrack(spec(i+50,st,{bpm:120})).voice.kick, b=composeTrack(spec(i+50,st,{bpm:132})).voice.kick;
      if(a.family!==b.family||a.flavour!==b.flavour) continue; const F=KICK_FAMILY_DATA[a.family], ex=F.tempoExp!=null?F.tempoExp:.7, want=Math.pow(120/132,ex);
      tl.push(Math.abs(b.patch.osc1_decay/a.patch.osc1_decay-want)); }
    must('3  the decays follow the tempo on flavoured kicks too', tl.length>=35&&Math.max(...tl)<.005, tl.length+' records, the ratio within '+Math.max(...tl).toFixed(4)+' of the law');
    const pr=n=>{ const out=[]; for(let i=0;i<40;i++) out.push(composeTrack(spec(i+90,'tech house',{bpm:126,energy:5,producerIdx:n})).voice.kick); return out; };
    const KA=pr(1), VE=pr(2), same=KA.map((k,i)=>k.flavour===VE[i].flavour&&k.family===VE[i].family), dr=KA.map((k,i)=>VE[i].patch.osc1_decay/k.patch.osc1_decay).filter((x,i)=>same[i]).sort((a,b)=>a-b);
    must('3  the producer leans the flavoured kick as the classic', same.every(Boolean)&&Math.abs(dr[dr.length>>1]-Math.sqrt(.29/.215))<.06, 'VELDT against KASKO on 40 seeds: the same flavour each time, decay x'+dr[dr.length>>1].toFixed(2)+' (asked x'+Math.sqrt(.29/.215).toFixed(2)+')'); }

  console.log('');
  console.log('4  each flavour stays its family\\'s kick');
  { const SR=44100, feat=p=>{ const d=OpenKick.render(p,{velocity:1,sampleRate:SR,maxDur:kickMaxDur(p)}).data; const FR=Math.round(.005*SR), env=[];
      for(let f=0;f<180;f++){ let s=0; for(let i=0;i<FR;i++){ const v=d[f*FR+i]||0; s+=v*v; } env.push(10*Math.log10(s/FR+1e-20)); }
      const em=Math.max(...env), last=th=>{ let l=0; for(let f=0;f<180;f++) if(env[f]-em>=th) l=f; return (l+1)*5; };
      let e=0,ck=0,hp=0,lp=0; const a1=Math.exp(-2*Math.PI*2000/SR), a2=Math.exp(-2*Math.PI*10000/SR);   // click: 2-10 kHz in the first 15 ms, by two one-pole filters
      for(let i=0;i<d.length;i++){ e+=d[i]*d[i]; lp=(1-a2)*d[i]+a2*lp; hp=a1*hp+(1-a1)*lp; if(i<.015*SR){ const b=lp-hp; ck+=b*b; } }
      /* brightness: the spectral centroid of the first 50 ms (Hann, 8192 points), as tools/kick-variety.js reads it */
      const N=8192, L=Math.round(.05*SR), re=new Float64Array(N), im=new Float64Array(N);
      for(let i=0;i<L&&i<d.length;i++) re[i]=d[i]*(.5-.5*Math.cos(2*Math.PI*i/(L-1)));
      for(let i=1,j=0;i<N;i++){ let b=N>>1; for(;j&b;b>>=1) j^=b; j^=b; if(i<j){ let t=re[i]; re[i]=re[j]; re[j]=t; } }
      for(let len=2;len<=N;len<<=1){ const a=-2*Math.PI/len, wr=Math.cos(a), wi=Math.sin(a);
        for(let i=0;i<N;i+=len){ let cr=1,ci=0; for(let j=0;j<len/2;j++){ const ur=re[i+j],ui=im[i+j], k=i+j+len/2, vr=re[k]*cr-im[k]*ci, vi=re[k]*ci+im[k]*cr;
          re[i+j]=ur+vr; im[i+j]=ui+vi; re[k]=ur-vr; im[k]=ui-vi; const nr=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=nr; } } }
      let cw=0, cs=0; for(let i=1;i<N/2;i++){ const f=i*SR/N; if(f<20||f>16000) continue; const pw=re[i]*re[i]+im[i]*im[i]; cw+=pw*f; cs+=pw; }
      return {t12:last(-12),t40:last(-40),click:10*Math.log10(ck/e+1e-20),bright:cs>0?cw/cs:0}; };
    /* the flavour applied to a record's own classic patch, as the composer applies it, three draws each */
    const viol=[], lvl=[]; let n=0;
    const famsSeen=[];
    for(const fm of FAMS){ const cand=ST.filter(s=>{ const F=STYLES[s].kick&&STYLES[s].kick.family; return (F===fm||(Array.isArray(F)&&F.some(x=>x[0]===fm)))&&!(STYLE_CONTRACT_DATA[s]&&STYLE_CONTRACT_DATA[s].hard&&STYLE_CONTRACT_DATA[s].hard.kickDrive===false); });
      let base=null; for(const st of cand){ for(let i=0;i<30&&!base;i++){ const K=off(()=>composeTrack(spec(i+300,st)).voice.kick); if(K.family===fm&&!K.knock) base=K; } if(base) break; }
      if(!base) continue; famsSeen.push(fm); const c=feat(kickVariantPatch(base,1,1));
      for(const [nm,f] of Object.entries(KICK_FLAVOUR_DATA[fm])){ if(nm==='classic') continue;
        for(let k=0;k<3;k++){ n++; const K=kickSummary(Object.assign({},base,{patch:kickFlavourApply(Object.assign({},base.patch),f,mulberry32(77+k*7919))})), v=feat(kickVariantPatch(K,1,1));
          const pr=v.t12/c.t12, rr=v.t40/c.t40, cd=v.click-c.click, br=v.bright/c.bright;
          if(pr<.4||pr>2.2||rr<.4||rr>2.2||Math.abs(cd)>9||br<.45||br>2.5) viol.push(fm+' '+nm+' punch x'+pr.toFixed(2)+' ring x'+rr.toFixed(2)+' click '+cd.toFixed(1)+' dB bright x'+br.toFixed(2));
          const E=kickEntry(K,SR); lvl.push({k:fm+' '+nm,dl:E.lk+20*Math.log10(E.norm)-kickTarget(K),pk:E.peak*E.norm}); } } }
    must('4  every flavour stays near its family: punch, ring, click, brightness', n>=200&&famsSeen.length===FAMS.length&&viol.length===0, viol.slice(0,3).join('; ')||n+' flavoured kicks of '+FAMS.length+' families, each within x0.4-2.2 in punch and ring, 9 dB in click and x0.45-2.5 in brightness (the first 50 ms) of its classic');
    const under=lvl.filter(x=>x.dl<-.05), worst=lvl.reduce((a,x)=>x.dl<a.dl?x:a,lvl[0]);
    must('4  and at the plan\\'s level, or the peak cap at most 2 dB under it', lvl.every(x=>x.dl>-2&&x.dl<.05&&(x.dl>-.05||Math.abs(x.pk-KICK_RENDER.peakCap)<1e-6)), (lvl.length-under.length)+' of '+lvl.length+' at the plan, '+under.length+' held at the cap, the farthest '+worst.k+' '+worst.dl.toFixed(1)+' dB'); }

  console.log('');
  console.log('5  the panel, the log and the style rules say so');
  { let K=null, N=null; for(let i=0;i<200&&!(K&&N);i++){ const k=composeTrack(spec(i+500,'tech house')).voice.kick; if(!K&&!k.near&&k.flavour!=='classic') K=k; if(!N&&k.near) N=k; }
    const dK=kickDescribe(K), dN=kickDescribe(N);
    must('5  the deck panel names the flavour, and a neighbour as one', !!K&&!!N&&dK.indexOf(K.flavourLabel)>=0&&/neighbouring family/.test(dN), dK.slice(0,70)+' | '+dN.slice(0,60));
    const rf=ruleFmt(STYLES['deep minimal'].kick), r9=ruleFmt(STYLES['minimal 909'].kick);
    must('5  the style rules show the neighbours and the flavours a style weighs', /sometimes dub 12%, tight 6%/.test(rf)&&/never driven/.test(r9), rf+' | '+r9); }

  console.log('');
  console.log(bad?'  '+bad+' CHECK(S) FAILED':'  every check passed');
  process.exit(bad?1:0);
})().catch(e=>{ console.log('  THREW '+(e&&e.stack||e)); process.exit(1); });`);
