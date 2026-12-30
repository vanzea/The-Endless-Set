/* THE TAPE'S WOW, MEASURED (v1.470). A steady 440 Hz tone through the tape stage of a real deck -- built by mkDeck, set
   up for a record by tapeWowSet, on the Web Audio emulator -- and its pitch tracked from zero crossings: how far the
   record's wow bends the pitch, in cents. The lab the v1.470 change was measured in ("the wobbling of the pitch in the
   chords track is a bit too much").
     const {wowLab}=require('./tools/lib/wow.js');
     const rows=await wowLab({code, decks:2, vinylNight:false, legacyRates:[.9,2.3], seconds:8});
   code (or spec, a commission) is the record. Each row: {deck, buildRate (the deck's LFO before the record),
   rate (the LFO the record set), swing (s), p2, p98 (cents), predicted (tapeWowCents)}. legacyRates adds rows that
   put the pre-v1.470 mapping back (the record's flutter as the swing, the LFO at that rate) for a before/after.
   One lab per process (tools/lib/page.js). */
const {setupPage,recipeOf}=require('./page.js');
function wowLab(O){
  O=Object.assign({decks:1,seconds:8,legacyRates:[],vinylNight:false},O||{});
  const PG=setupPage({html:O.html,root:O.root,samples:false});
  const {js,EMU}=PG; EMU.verbose=false;
  return new Promise((RESOLVE,REJECT)=>{
    try{ eval(js+`;(async function(){
      EMU.clock=()=>0; djLog=function(){}; clog=function(){};
      const tr=composeTrack(O.spec?O.spec:{musicRecipe:recipeOf(O.code)}), SR=44100, T=O.seconds;
      state.vinylNight=!!O.vinylNight;
      function pitch(x){ const zc=[]; for(let i=1;i<x.length;i++) if(x[i-1]<=0&&x[i]>0) zc.push(i-1-x[i-1]/(x[i]-x[i-1]));
        const c=[]; for(let k=8;k+8<zc.length;k+=8) c.push(1200*Math.log2((SR/((zc[k+8]-zc[k-8])/16))/440));
        const s=c.slice(c.length>>3).sort((a,b)=>a-b); return {p2:s[Math.floor(.02*s.length)],p98:s[Math.floor(.98*s.length)]}; }
      async function take(deckI,legacy){
        RENDER.on=true; RENDER.len=T; initAudio(); const oc=AC;
        for(let i=0;i<deckI;i++) mkDeck(i);   // the decks built before this one: each draws its own build-time rate
        const d=mkDeck(deckI), A=d.audio, buildRate=A.fltLfo.frequency.value;
        if(legacy!=null){ A.fltLfo.frequency.value=legacy; A.fltAmt.gain.value=state.vinylNight?Math.max(tr.mfx.flutter,.0011):tr.mfx.flutter; }
        else tapeWowSet(A,tr);
        const rate=A.fltLfo.frequency.value, swing=A.fltAmt.gain.value;
        const o=oc.createOscillator(); o.frequency.value=440; o.connect(A.mxFlt); A.mxFlt.connect(oc.destination); o.start(0);
        const b=await oc.startRendering(); RENDER.on=false;
        return Object.assign({deck:deckI,buildRate,rate,swing,legacy:legacy!=null,predicted:tapeWowCents(tr),flutter:tr.mfx.flutter,style:tr.genre},pitch(b.getChannelData(0))); }
      const rows=[];
      for(let i=0;i<O.decks;i++) rows.push(await take(i,null));
      for(const r of O.legacyRates) rows.push(await take(0,r));
      RESOLVE(rows);
    })().catch(REJECT);`); }catch(e){ REJECT(e); }
  });
}
module.exports={wowLab};
