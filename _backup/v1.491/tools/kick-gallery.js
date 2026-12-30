/* THE KICK GALLERY (v1.466): every style's kick, to listen to while tuning KICK_FAMILY_DATA and the styles' kick
   profiles. One WAV per style (16-bit, 44.1 kHz, mono) in kick-gallery/: the kicks of three of its records, each at
   velocity 1, then the first one as a ghost note (velocity .5) and under a KICK TONE move at its top (x1.65) -- all
   through playKick itself, at the level the set plays them (LEVEL_PLAN's kick level), on the Web Audio emulator, and
   written at the plan's reference velocity (x.7), so no hit clips the file.
     node tools/kick-gallery.js [--out kick-gallery] [--styles "tech house,dub techno"] [--gap 0.75] [--records 3] [--off]
   --records: how many of the style's records (v1.486: eight show its flavours and neighbouring families); --off: with
   KICK_VARIETY switched off -- the same records as the set composed them before v1.486, for an A/B of the same seeds
   One render job per process (tools/lib/page.js); the page loads no samples, so the kit layer is not in it. */
const fs=require('fs'), path=require('path');
const {setupPage}=require('./lib/page.js');
const ARGS=process.argv.slice(2), arg=(k,d)=>{ const i=ARGS.indexOf('--'+k); return (i>=0&&ARGS[i+1]!=null)?ARGS[i+1]:d; };
const ROOT=path.join(__dirname,'..'), OUT=path.resolve(ROOT,arg('out','kick-gallery')), GAP=+arg('gap',.75), ONLY=arg('styles',null), NREC=Math.max(1,+arg('records',3)), OFF=ARGS.includes('--off');
const SR=44100;
function wav16(x){ const n=x.length, b=Buffer.alloc(44+n*2); b.write('RIFF',0); b.writeUInt32LE(36+n*2,4); b.write('WAVE',8); b.write('fmt ',12);
  b.writeUInt32LE(16,16); b.writeUInt16LE(1,20); b.writeUInt16LE(1,22); b.writeUInt32LE(SR,24); b.writeUInt32LE(SR*2,28); b.writeUInt16LE(2,32); b.writeUInt16LE(16,34);
  b.write('data',36); b.writeUInt32LE(n*2,40); for(let i=0;i<n;i++){ const v=Math.max(-1,Math.min(1,x[i]*.7)); b.writeInt16LE(Math.round(v*32767),44+i*2); } return b; }   // x.7: the plan's reference velocity, so a hit's peak (at most 1.35 at velocity 1) does not clip the file
const PG=setupPage({root:ROOT,samples:false}); const {js,EMU}=PG; EMU.verbose=false;
const G={SR,GAP,ONLY:ONLY?ONLY.split(',').map(s=>s.trim()):null,NREC,OFF};
async function GALLERY_PAGE(){
  EMU.clock=()=>0; djLog=function(){}; clog=function(){};
  if(G.OFF){ KICK_VARIETY.flavours=false; KICK_VARIETY.near=false; }
  const STY=(G.ONLY||Object.keys(STYLES)).filter(s=>STYLES[s]), out=[];
  for(const style of STY){ const S=STYLES[style], bpm=Math.round((S.tempo[0]+S.tempo[1])/2), V=[];
    for(let i=0;i<G.NREC;i++) V.push(composeTrack({seed:(i*2654435761+97+style.length*7919)>>>0,style,camelot:1+((i*5+style.length)%12),bpm,energy:5,producerIdx:i%PRODUCERS.length}).voice.kick);
    const hits=V.map(K=>[K,1]).concat([[V[0],.5],[Object.assign({},V[0],{tone:1.65}),1]]);
    const len=Math.round(G.SR*(G.GAP*hits.length+1.2)), oc=new OfflineAudioContext(2,len,G.SR); AC=oc;
    const bus=AC.createGain(); bus.connect(AC.destination);
    hits.forEach(([K,v],k)=>playKick(bus,.05+k*G.GAP,v,K));
    const buf=await oc.startRendering();
    out.push({style,data:buf.getChannelData(0).slice(),kicks:V.map(K=>kickDescribe(K))}); }
  return out;
}
(async()=>{
  const res=await eval(js+';('+GALLERY_PAGE.toString()+')()');
  fs.mkdirSync(OUT,{recursive:true}); const index=[];
  for(const r of res){ const f=r.style.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()+'.wav'; fs.writeFileSync(path.join(OUT,f),wav16(r.data));
    index.push('## '+r.style+'  ('+f+')\n'+r.kicks.map((d,i)=>'- record '+(i+1)+': '+d).join('\n')+'\n- then record 1 as a ghost note (velocity .5), then under a KICK TONE move at its top (x1.65)\n'); }
  fs.writeFileSync(path.join(OUT,'README.md'),'# The kick gallery'+(OFF?' (KICK_VARIETY off: as before v1.486)':'')+'\n\nRendered by `node tools/kick-gallery.js` from index.html: per style, the kicks of '+NREC+' of its records at velocity 1, '+
    'then the first one as a ghost note and under a KICK TONE move at its top, '+GAP+' s apart, at the level the set plays them (scaled to the plan\'s reference velocity, .7, so nothing clips). The kit sample layer is not in it.\n\n'+index.join('\n'));
  console.log(res.length+' styles written to '+OUT);
})().catch(e=>{ console.error(e&&e.stack||e); process.exit(1); });
