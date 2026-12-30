/* =====================================================================================================================
   HORIZON -- the chords' far field, as a module of its own.
   From The Endless Set (conceived by Jeroen van Zutphen), taken out of the engine at v1.499: every number, every
   node and every rule of the engine's HORIZON, with the full tails it was designed with (3.5, 5.5 and 8 s, by tier)
   rather than the 3.5 s cap the engine has played since v1.482. One option puts the cap back.

   WHAT IT IS
   A far field for chords, on a send of its own: "an audio effect for the chords track that makes it sound more
   immersive, spacey, wide, landscapey, eternal" -- "yes, with shimmer" (the request, v1.477). The chord sounds, and
   the landscape answers it from far away: wide, dark, long, a halo an octave and two octaves above it, the low end
   and the centre left alone. NOTHING IN IT LOOPS. v1.477 built the tail as an eight-line feedback delay network with
   the shimmer's pitch shifter in its loop; on the Web Audio emulator it decayed as designed, in Chrome it ran away
   within two seconds (+40 to +50 dB a second, at 44.1 and 48 kHz): "in practice it immediately becomes a feedback
   mess". A loop whose stability depends on how a browser schedules a delay it is modulating is not one to keep, so
   since v1.478 the tail is a convolution with a long impulse response made here, the shimmer sits in front of it,
   and every path only feeds forward. It cannot run away: there is nothing for it to run around.

   THE SIGNAL FLOW
     send --> input (the chord level) --> [gate] --> highpass 180 Hz --> highpass 180 Hz --> pre-delay (a sixteenth)
                                                                                                  |
                     +----------------------------------------------------------------------------+
                     |                                                                            |
                     |   [gate] --> octave up --> lowpass 7 kHz --> x shim*0.60 --+               |
                     |                 |                                          |               |
                     |                 +--> octave up --> lowpass 9 kHz --> x shim*0.32 --+       |
                     |                                                            |       |       |
                     +------------------------------------------------------------v-------v-------v
                                                                         convolver (the tail)
                                                                                   |
                                                    lowpass at the style's darkness (1.5-9 kHz)
                                                                                   |
                                         output (the return: 1.5 x the chord lane's return level; the swell x1.58)

     the bloom, on the DRY chords (no send, no tail):
       bloomInput --> [gate] --+--> delay 12.5 ms (+-1.7 ms, 14 s sine) --> hp 300 --> lp 5.6k --> x bloom*0.17 --> pan -0.88 --+
                               +--> delay 20.5 ms (+-2.2 ms, 11 s sine) --> hp 300 --> lp 5.1k --> x bloom*0.17 --> pan +0.88 --+--> bloomOutput

     distance   the send is highpassed twice at 180 Hz (24 dB an octave: the kick and the bass stay dry and centred)
                and waits a sixteenth of the record's tempo before the tail begins.
     the tail   a convolution with an impulse response made here (impulseResponse): noise, independent in each channel,
                swelling in over its first 120 ms, dying away to -60 dB at its end, and darkening as it goes -- a
                two-pole lowpass closing from 9 kHz to 1.45 kHz across it. A convolution has no modes to ring and no
                loop to run away, and the two channels hardly agree: wide, and the centre untouched. After it, a flat
                lowpass at the style's darkness.
     shimmer    the send an octave up, and two, into the same tail: pitch shifters in front of the convolver, never
                after it, so a held chord's tail carries a halo above itself and a fainter one above that. Each
                shifter is two delay taps whose times fall at one second per second -- so each reads its input twice
                as fast as it is written, an octave up -- each swept down a 60 ms window and jumped back, half a
                window apart, and faded out (sin^2) where it jumps, so the two together never click. The sweeps and
                the fades are looped buffers, sample-exact (an oscillator's sawtooth is band-limited, and its ripple
                would wobble the pitch); the second shifter takes the first's output: two octaves up.
     bloom      the pad's ensemble bloom on the dry chords: two short taps on slow sines of their own, above the low
                end, panned wide, so a stab that points at one spot in the room is answered from both sides of it.
                The centre is the chord itself. Before the chord lane's compressor in the engine, like the chord.
     the swell  in a breakdown -- never the first section, an intro, an outro, a prelude or a re-entry -- the
                breakdown's chords fill the far field for its first bars (a quarter of it, one to four), then the
                return rises 4 dB toward the drop, and settles over a bar when the next section starts. Drawn per
                breakdown at the style's odds from the record's own stream ('horizon-swell'), so a record swells
                where it always swells.
     gates      a stage nobody hears is not processed: a style without a far field unplugs the send, the shimmer and
                the bloom; ECO unplugs the shimmer and the bloom once they have faded (and, with the full tails, takes
                the short tail). A browser processes every node that is fed, whatever the gain after it says.

   THE AMOUNTS, PER STYLE (STYLES; the engine's STYLE_HORIZON_DATA, carried by every record as voice.chd.hz)
     send   how hard a chord feeds it                     shim   the octave and the two octaves, 0-1
     rt     how long it takes to die away (s): picks the  bloom  the dry chords widened, 0-1
            tail -- 11.5 s and longer the 8 s one, 8 s    swell  the odds that a breakdown's far field rises
            and longer the 5.5 s, the rest the 3.5 s      lp     how dark the tail is (Hz)
     Three tiers: vast for the styles that are their space (the ambient wing, the progressive and trance pads, deep
     minimal and hypnagogic techno; dub techno without the shimmer, since its dub echo is what it is), wide for the
     house wing and the home-listening styles, light for the tools. A style that is not in the table has no far field
     (the hard wing, the breaks and the electros, the precise styles and the fast broken grids keep their chords where
     they are). A hybrid takes the dominant side's amounts (amountsFor(style, {b, w}): w <= 0.5 keeps the first).

   USE
     const hz = Horizon.create(ctx);                      // the full tails; {tailMax: Horizon.ENGINE_TAIL_MAX} = v1.499
     hz.output.connect(where);                            // the engine returns it into the deck's sidechain pump, with
                                                          // the hall: it ducks under every kick and swells between them,
                                                          // and it comes back past the chord lane's limiter
     chordBus.connect(hz.bloomInput);                     // the dry chords, for the bloom (optional)
     hz.bloomOutput.connect(chordBusOut);                 //   ...back into the dry chord path
     hz.load('deep minimal', {bpm: 122, record});         // a record arrives: its amounts, its distance, its swells
     hz.send(voiceGain, {k: Horizon.SEND_K.chord});       // every chord voice: the style's send, x k (a held pad-mode
                                                          // chord 0.8, a resampled chord 0.6)
     hz.bar(barIndex, barTime);                           // once a bar, on its first step: the planned swells
     hz.setLevel(x, t); hz.setSpace(x, t);                // the chord level move; the space move (the send x its root)
     hz.setEco(true);                                     // the shimmer and the bloom fade and unplug; the short tail
     Without a record: hz.rise(t, seconds) and hz.settle(t, seconds) are the swell by hand.
     A record, for the swell plan, is the engine's shape: {seed, bpm, sections: [{n: name, b: bars, e: energy 1-10,
     m: {ch, k, p}: chords, kick, percussion playing, graft: true for a prelude set in front of it}]}.

   THE LEVELS
     The return is RET (1.5) x the chord lane's return level. In the engine that is cTrue x cMk = 0.686 x 2.500 =
     x1.716 (+4.7 dB; 3.3 dB under the chord lane's own gain at rest, which is cMk alone), so the return sits at
     1.5 x 0.686 = x1.029 of the dry chords. create(ctx, {laneGain}) is the gain your dry chord path applies after the
     point the voices send from (the engine's is cMk, ENGINE_LANE_GAIN): the default 1 keeps the engine's balance for
     a dry path at unity. The convolver normalises its impulse response (the Web Audio default, kept as the engine
     has it), which is what HORIZON was set by ear against (v1.478).

   WHAT IS NOT THE ENGINE'S
     - the tails: full by default (3.5, 5.5, 8 s, the impulse responses of v1.478-v1.481, to the sample); the engine
       has capped every tail at 3.5 s since v1.482 ("cap all at 3.5 s": the 8 s convolution was about a third of a
       playing deck's render, and ECO's short tail saved nothing once all three were 3.5 s);
     - the plumbing: the engine finds a deck's HORIZON through the chord hall send a voice already holds, ECO is the
       page's, and the swell logs to the DJ log; here they are this object's methods and return values;
     - the composer's side: where a breakdown's far field swells, the engine's segment-motion planner brings the
       chords' space home over the next section's first 8 bars rather than the breakdown's last 8 (v1.490, H4), so
       the space move does not lower the send under the rising return. If you drive setSpace, do the same.

   CHECKED (October 2026, against the engine at v1.499 and at v1.481, the last version with the full tails)
     - the tails: every impulse response, sample for sample, at 44.1 and 48 kHz -- capped, v1.499's horizonIR; full,
       v1.481's;
     - the swell plans and the amounts of 420 records the engine composed (84 of them hybrids; 164 swells on 159
       records): the engine's own;
     - the sound, on the engine's Web Audio emulator (tools/wa2.js): a chord, a sine through the shimmer, the swell,
       ECO, the bloom, dub techno, a wide and a light style, 12 s each, the same to the sample as a real deck's far
       field built and loaded by the engine -- capped against v1.499, full against v1.481; the sends, the space and
       level moves, a style without a far field, ECO on and off, the swell driven bar by bar, by the same means;
     - in Chrome 152 (an OfflineAudioContext at 44.1 and 48 kHz): every sample finite; the full tail falling all the
       way (every quarter second quieter than the one before, from the chord's peak on), -62 dB at 8.5 s and silent
       at 9; its two sides apart (L/R correlation -0.07) and its low end 33 dB under the rest; the octave and the two
       octaves 62 and 48 dB over the same sound without the shimmer; the swell +3.9 dB and back; ECO switched on
       mid-render: the short tail, and the shimmer and the bloom unplugged after their fade. Its level follows the
       emulator's within 1.2 dB on average per 0.1 s window, once the emulator's convolver is allowed its lag (it
       delays its output by 4096 samples; Chrome's by none). The three full tails, made with the graph: 51 ms at
       44.1 kHz, 75 ms at 48 kHz.
   ===================================================================================================================== */
(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory();   // Node, bundlers
  else root.Horizon=factory();                                             // a page: window.Horizon
})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';

/* ---- the numbers (the engine's names in brackets) ---- */
const VERSION='v1.499';
const BUTTERWORTH_DB=-3.0103;                 // [BUTTERWORTH_DB] a biquad's Q, in dB, for a flat highpass or lowpass
const PRE_BEATS=.25;                          // [HZ_PRE_BEATS] the pre-delay, a sixteenth
const IR_SEC={short:3.5,mid:5.5,long:8};      // [HZ_IR_SEC] the three tails (s); a style's rt picks one
const ENGINE_TAIL_MAX=3.5;                    // [HZ_TAIL_MAX] the engine's cap since v1.482
const IR_SEED=0x4859524E;                     // the tails' own seed (+1 short, +2 mid, +3 long): the same buffer everywhere
const RET=1.5;                                // [HZ_RET] the return, on top of the chord lane's return level
const CHORD_TRIM=0.6861105195176121;          // [cTrue] the chord lane's compressor made honest (1 / its hidden make-up)
const ENGINE_LANE_GAIN=2.5003316858025175;    // [cMk] the chord lane's make-up: its gain at rest after the voices
const SHIM=[.6,.32];                          // [HZ_SHIM] the shimmer at the style's 1: the octave, and the one above it
const SWELL_RISE=1.58;                        // the swell's return, x1.58 (+4.0 dB)
const BLOOM_K=.17;                            // the bloom at the style's 1: each tap's gain
const BLOOM_TAPS=[                            // delay (s), its sine (Hz), its depth (s), pan, the tap's lowpass (Hz)
  {delay:.0125,rate:.071,depth:.0017,pan:-.88,lp:5600},
  {delay:.0205,rate:.093,depth:.0022,pan:.88,lp:5100}];
const SHIFT_WINDOW=.06, SHIFT_FLOOR=.005;     // the shifters' 60 ms sweep, above a 5 ms floor
const LP_DEFAULT=5200, LP_RANGE=[1500,9000];  // the tail's darkness when a style names none; where it may go
const SEND_K={chord:1,pad:.8,resampled:.6};   // [horizonSend's k] a stab 1, a held pad-mode chord .8, a resampled one .6
const SPACE_RANGE=[.7,1.4];                   // the space move rides the send by its square root, within these
const ECO_FADE=.1;                            // the shimmer and the bloom fade over this time constant before ECO unplugs them
const GLIDE=.6;                               // the chord level move's glide (s, a time constant)

/* ---- the amounts, per style (the engine's HZ_TIER and STYLE_HORIZON_DATA, v1.499) ---- */
const TIERS={
  vast:  {send:.5,  rt:14, shim:.55, bloom:1,   swell:.6,  lp:5400},
  wide:  {send:.36, rt:11, shim:.4,  bloom:.75, swell:.35, lp:5000},
  light: {send:.1,  rt:7,  shim:.25, bloom:.45, swell:0,   lp:4800}
};
const STYLES={
  "ambient techno":   {...TIERS.vast, rt:15, shim:.6, swell:.65, lp:5600},
  "pop ambient":      {...TIERS.vast, rt:15, shim:.65, swell:.65, lp:6000},
  "hypnagogic techno":{...TIERS.vast, lp:4800},
  "deep minimal":     {...TIERS.vast, rt:13, shim:.45, bloom:.9, swell:.55, lp:4600},
  "chillwave":        {...TIERS.vast},
  "downtempo":        {...TIERS.vast, rt:13},
  "night bus":        {...TIERS.vast, rt:13, lp:4600},
  "progressive house":{...TIERS.vast, rt:12, shim:.6, swell:.5, lp:6200},
  "progressive rave": {...TIERS.vast, rt:12, shim:.6, swell:.5, lp:6200},
  "trance":           {...TIERS.vast, send:.42, rt:12, shim:.65, swell:.45, lp:7000},
  "uplifting trance": {...TIERS.vast, send:.42, rt:12, shim:.7, swell:.45, lp:7200},
  "emotive breaks":   {...TIERS.vast, send:.42, rt:12, swell:.45, lp:6000},
  "dub techno":       {...TIERS.vast, send:.42, rt:12, shim:0, bloom:.8, swell:.5, lp:3600},
  "hypnotic techno":  {...TIERS.wide, shim:.3, lp:4400},
  "rominimal":        {...TIERS.wide, shim:.3},
  "micro house":      {...TIERS.wide, shim:.35},
  "lo-fi house":      {...TIERS.wide, shim:.3, lp:4200},
  "soul house":       {...TIERS.wide},
  "afro house":       {...TIERS.wide},
  "festival EDM":     {...TIERS.wide, shim:.5, lp:7000},
  "organic beats":    {...TIERS.wide},
  "deep reggaeton":   {...TIERS.wide},
  "electronica":      {...TIERS.wide},
  "jazz electronic":  {...TIERS.wide, shim:.3},
  "amapiano":         {...TIERS.wide, shim:.3},
  "tech house":       {...TIERS.light},
  "acid":             {...TIERS.light, send:.09, shim:.2, bloom:.4},
  "minimal 909":      {...TIERS.light, send:.09, shim:.2, bloom:.4, lp:4600},
  "filter house":     {...TIERS.light},
  "robot pop":        {...TIERS.light},
  "bass pop":         {...TIERS.light},
  "deep house":       {...TIERS.wide, shim:.35, lp:4600}   // the house wing's far field, a little darker (v1.490)
};

/* ---- helpers, as the engine has them ---- */
/* the engine's PRNG (mulberry32): the tails and the swell plan are drawn from it */
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
/* [musicHash] FNV-1a over the name's characters: a record's named stream is mulberry32(seed ^ hash(name)) [musicRng] */
function hash32(s){ let h=2166136261; for(const c of String(s)){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; }
function streamOf(record,name){ return mulberry32(((record&&record.seed)^hash32(name))>>>0); }
const isFin=Number.isFinite;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,isFin(x)?x:a));   // [musicClamp]: a value that is not a number is the floor
/* [hzMono] a node of the shimmer works in one channel: the halo is mono, the tail makes it wide */
function mono(n){ n.channelCount=1; n.channelCountMode="explicit"; n.channelInterpretation="speakers"; return n; }
/* [atTime] a callback on the audio clock -- a one-sample buffer's end -- so it keeps time in an offline render too */
function atTime(ctx,t,fn){
  try{ const s=ctx.createBufferSource(); s.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
    s.onended=()=>{ try{ fn(); }catch(e){} };
    const st=Math.max(ctx.currentTime,t-1/ctx.sampleRate); s.start(st); s.stop(Math.max(st+1/ctx.sampleRate,t)); }
  catch(e){ try{ fn(); }catch(e2){} }
}
/* [stageGate] a connection that can be unplugged: what is not connected is not processed */
function stageGate(ctx,from,to){
  const g={from,to,on:false,epoch:0};
  g.open=()=>{ g.epoch++; if(!g.on){ try{ from.connect(to); g.on=true; }catch(e){} } return g; };
  g.closeNow=()=>{ g.epoch++; if(g.on){ try{ from.disconnect(to); }catch(e){} g.on=false; } return g; };
  g.closeAfter=t=>{ const ep=++g.epoch; if(!g.on) return g; atTime(ctx,t,()=>{ if(g.epoch===ep) g.closeNow(); }); return g; };
  return g;
}

/* ---- the amounts ---- */
/* a style's name, a tier's name, or the amounts themselves ({send, rt, shim, bloom, swell, lp}; {tier} or {style}
   inside an object is its base); a hybrid ({b, w}: the partner and its weight) takes the dominant side's, as the
   engine's blend does (blendStyles: w <= 0.5 keeps the style commissioned). null: no far field. */
function amountsFor(style,mix){
  if(mix&&mix.b&&isFin(mix.w)&&typeof style==='string') style=mix.w<=.5?style:mix.b;
  if(!style) return null;
  if(typeof style==='string'){ const s=STYLES[style]||TIERS[style]; return s?Object.assign({},s):null; }
  if(typeof style==='object'){
    const base=(style.tier&&TIERS[style.tier])||(style.style&&STYLES[style.style])||{};
    const o=Object.assign({},base,style); delete o.tier; delete o.style; return o;
  }
  return null;
}
/* [horizonKind] which tail a decay picks */
function tailKind(rt){ return !(rt>0)?"mid":rt>=11.5?"long":rt>=8?"mid":"short"; }
function tailSeconds(kind,tailMax){ return Math.min(isFin(tailMax)?tailMax:Infinity,IR_SEC[kind]||IR_SEC.mid); }

/* ---- the tail's impulse response [horizonIR] ----
   Made from its own seed, so it is the same buffer every time and on every machine. The lowpass's coefficient is
   worked out every 32 samples and the decay is a running product (sample by sample, the long tail alone took 53 ms
   of Chrome's main thread, over a third of the engine's 140 ms scheduling window); even so the three full tails take
   50-75 ms, so they are made when the graph is built (create does it), never in the middle of a set. Made once per
   sample rate and length, and shared by every far field at that rate. */
const IR_CACHE=new Map();
function impulseResponse(ctx,kind,tailMax){
  const sr=ctx.sampleRate, sec=tailSeconds(kind,tailMax), K=sr+":"+kind+":"+sec;
  if(IR_CACHE.has(K)) return IR_CACHE.get(K);
  const len=Math.floor(sr*sec), buf=ctx.createBuffer(2,len,sr), rr=mulberry32(IR_SEED+(kind==="short"?1:kind==="mid"?2:3));
  const att=Math.floor(sr*.12), fall=Math.pow(10,-3/len), W=2*Math.PI/sr, R=Math.log(1450/9000)/len;
  for(let ch=0;ch<2;ch++){ const d=buf.getChannelData(ch); let lp=0, lp2=0, a=0, env=1;
    for(let i=0;i<len;i++){
      if(!(i&31)) a=1-Math.exp(-W*9000*Math.exp(R*i));        // a lowpass closing from 9 kHz to 1.45 kHz over the tail
      lp+=a*((rr()*2-1)-lp); lp2+=a*(lp-lp2);                  // two poles: dark, not dull
      d[i]=lp2*env*(i<att?Math.sin(.5*Math.PI*i/att):1);       // -60 dB at the end, swelling in over 120 ms
      env*=fall; } }
  IR_CACHE.set(K,buf); return buf;
}

/* ---- the swell plan [horizonSwellPlan; isBreakdown] ---- */
/* a breakdown by name, or by what it does: a section quieter than the record's average (its own sections: a prelude
   set in front of it is not part of its energy) whose drums step back. A record's framing -- intro, prelude, outro,
   re-entry -- is never one: a breakdown is a departure from something already stated. */
function energyAvg(record){ let a=0, n=0; (record.sections||[]).forEach(x=>{ if(!x.graft){ a+=(x.e||5); n++; } }); return a/Math.max(1,n); }
function isBreakdown(sec,record,eAvg){
  if(!sec) return false;
  if(sec.n==="breakdown"||sec.n==="middle8"||sec.n==="dub"||sec.n==="interlude") return true;
  if(sec.n==="intro"||sec.n==="prelude"||sec.n==="outro"||sec.n==="re-entry") return false;
  if(!record||!record.sections||!record.sections.length) return false;
  const avg=isFin(eAvg)?eAvg:energyAvg(record);
  return (sec.e||5)<avg-.5 && !!sec.m && (!sec.m.k||!sec.m.p);
}
/* where a record's far field swells: [{from, rise, to, name}] in bars. One draw for every breakdown that qualifies by
   place, whether it then swells or not, from the record's own 'horizon-swell' stream; a breakdown after a section
   without chords, or shorter than 8 bars, does not swell. */
function swellPlan(record,amounts){
  const hz=amounts||(record&&record.voice&&record.voice.chd&&record.voice.chd.hz);
  if(!hz||!(hz.swell>0)||!record||!record.sections) return [];
  const r=streamOf(record,'horizon-swell'), out=[], eAvg=energyAvg(record);
  let acc=0;
  record.sections.forEach((sc,i)=>{ const from=acc; acc+=sc.b;
    if(!(i>0&&isBreakdown(sc,record,eAvg)&&sc.n!=="outro"&&sc.n!=="intro"&&sc.n!=="prelude"&&sc.n!=="re-entry")) return;
    const roll=r();
    const prev=record.sections[i-1]; if(!(prev&&prev.m&&prev.m.ch)||sc.b<8) return;
    if(roll<hz.swell) out.push({from,rise:from+Math.max(1,Math.min(4,Math.round(sc.b/4))),to:acc,name:sc.n});
  });
  return out;
}

/* ---- the far field ----
   create(ctx, opts)
     ctx        any BaseAudioContext (an AudioContext or an OfflineAudioContext)
     tailMax    the longest tail (s): Infinity (the default) plays the full 3.5/5.5/8 s; ENGINE_TAIL_MAX (3.5) is the
                engine since v1.482
     laneGain   the gain your dry chord path applies after the point the voices send from (1; the engine's is
                ENGINE_LANE_GAIN): the return is RET x CHORD_TRIM x laneGain
     eco        start with ECO on
     style, bpm, record   load these at once (load())
     destination          connect the return here
     prebuild   make all three tails now (true): never at a load in the middle of a set */
function create(ctx,opts){
  opts=opts||{};
  if(!ctx||typeof ctx.createConvolver!=='function') throw new Error('Horizon.create: a Web Audio context is needed');
  const tailMax=isFin(opts.tailMax)?opts.tailMax:Infinity;
  const laneGain=isFin(opts.laneGain)?opts.laneGain:1;
  const now=()=>ctx.currentTime;

  /* [deckHorizon] the send, the distance, the tail, the return */
  const hzIn=ctx.createGain(), hzHp=ctx.createBiquadFilter(), hzHp2=ctx.createBiquadFilter(), hzPre=ctx.createDelay(1);
  for(const h of [hzHp,hzHp2]){ h.type="highpass"; h.frequency.value=180; h.Q.value=BUTTERWORTH_DB; }   // 24 dB an octave: nothing under the chords' own register reaches the tail
  hzPre.delayTime.value=60/124*PRE_BEATS;
  hzHp.connect(hzHp2); hzHp2.connect(hzPre);
  const hzGate=stageGate(ctx,hzIn,hzHp);
  if(opts.prebuild!==false) for(const k in IR_SEC) impulseResponse(ctx,k,tailMax);   // the three tails now, while the graph is built
  const hzConv=ctx.createConvolver(); hzConv.buffer=impulseResponse(ctx,"mid",tailMax);
  const hzLp=ctx.createBiquadFilter(), hzRet=ctx.createGain();
  hzLp.type="lowpass"; hzLp.frequency.value=LP_DEFAULT; hzLp.Q.value=BUTTERWORTH_DB;   // the style's darkness, after the tail: flat, never resonant
  hzPre.connect(hzConv); hzConv.connect(hzLp); hzLp.connect(hzRet);
  const retBase=RET*CHORD_TRIM*laneGain;
  hzRet.gain.value=retBase;   // the swell multiplies it
  const hzLvl=ctx.createGain(); hzLvl.connect(hzIn);   // the chord level move on the way in: the far field comes down with the chords (v1.490, H3)

  /* [deckHorizonShimmer] the send an octave up, and an octave above that, into the convolver beside it */
  const n=Math.max(16,Math.round(SHIFT_WINDOW*ctx.sampleRate));
  const ramp=ctx.createBuffer(2,n,ctx.sampleRate), win=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let c=0;c<2;c++){ const r=ramp.getChannelData(c), w=win.getChannelData(c);
    for(let i=0;i<n;i++){ const ph=((i/n)+(c?.5:0))%1; r[i]=SHIFT_FLOOR+SHIFT_WINDOW*(1-ph); w[i]=Math.pow(Math.sin(Math.PI*ph),2); } }
  const rs=ctx.createBufferSource(), ws=ctx.createBufferSource(), rsp=ctx.createChannelSplitter(2), wsp=ctx.createChannelSplitter(2);
  rs.buffer=ramp; ws.buffer=win; rs.loop=true; ws.loop=true; rs.connect(rsp); ws.connect(wsp);
  const shifter=inp=>{ const tA=mono(ctx.createDelay(.1)), tB=mono(ctx.createDelay(.1)), wA=mono(ctx.createGain()), wB=mono(ctx.createGain()), o=mono(ctx.createGain());
    tA.delayTime.value=0; tB.delayTime.value=0; wA.gain.value=0; wB.gain.value=0;   // the buffers carry the whole value
    rsp.connect(tA.delayTime,0); rsp.connect(tB.delayTime,1); wsp.connect(wA.gain,0); wsp.connect(wB.gain,1);
    inp.connect(tA); inp.connect(tB); tA.connect(wA); tB.connect(wB); wA.connect(o); wB.connect(o); return o; };
  const hzShIn=mono(ctx.createGain()), hzShGate=stageGate(ctx,hzPre,hzShIn);
  const up1=shifter(hzShIn), up2=shifter(up1);
  const lp1=mono(ctx.createBiquadFilter()), lp2=mono(ctx.createBiquadFilter()), hzSh1=mono(ctx.createGain()), hzSh2=mono(ctx.createGain());
  for(const [f,hz] of [[lp1,7000],[lp2,9000]]){ f.type="lowpass"; f.frequency.value=hz; f.Q.value=BUTTERWORTH_DB; }
  hzSh1.gain.value=0; hzSh2.gain.value=0;
  up1.connect(lp1); lp1.connect(hzSh1); hzSh1.connect(hzConv);
  up2.connect(lp2); lp2.connect(hzSh2); hzSh2.connect(hzConv);
  const t0=now()+.01; rs.start(t0); ws.start(t0);

  /* [deckHorizonBloom] two short taps on the dry chords, each on a slow sine of its own, above the low end, panned
     wide. No loop: the taps only feed forward. */
  const bloomInput=ctx.createGain(), bloomOutput=ctx.createGain();   // the engine's from is the chord bus's lowpass, its to the chord compressor
  const hzBloomIn=ctx.createGain(), hzBloomGate=stageGate(ctx,bloomInput,hzBloomIn), LFO=[];
  const taps=BLOOM_TAPS.map(({delay,rate,depth,pan,lp})=>{
    const dl=ctx.createDelay(.05), hp=ctx.createBiquadFilter(), flt=ctx.createBiquadFilter(), g=ctx.createGain(), pn=ctx.createStereoPanner(), o=ctx.createOscillator(), og=ctx.createGain();
    dl.delayTime.value=delay; hp.type="highpass"; hp.frequency.value=300; hp.Q.value=BUTTERWORTH_DB;   // the width is above the low end: the sub-octave stays centred
    flt.type="lowpass"; flt.frequency.value=lp; flt.Q.value=.35; g.gain.value=0; pn.pan.value=pan;
    o.type="sine"; o.frequency.value=rate; og.gain.value=depth; o.connect(og); og.connect(dl.delayTime); o.start(); LFO.push(o);
    hzBloomIn.connect(dl); dl.connect(hp); hp.connect(flt); flt.connect(g); g.connect(pn); pn.connect(bloomOutput);
    return g; });
  const hzBloomL=taps[0], hzBloomR=taps[1];

  const S={amounts:null,eco:!!opts.eco,bpm:124,record:null,plan:[],swell:null,space:1,sends:new Set(),disposed:false};

  /* [hzSet] THE ONE OWNER OF ITS SETTINGS: st = {lp, shim, bloom, ret}; tau > 0 glides (a time constant), else it is
     set at `when`. (The tail's buffer is not a setting: load and ECO set it.) */
  function set(st,when,tau){
    const t=Math.max(now(),when||0), put=(p,v)=>{ if(!p||!isFin(v)) return; if(tau>0) p.setTargetAtTime(v,t,tau); else { p.cancelScheduledValues(t); p.setValueAtTime(v,t); } };
    if(st.lp!=null) put(hzLp.frequency,clamp(st.lp,LP_RANGE[0],LP_RANGE[1]));
    if(st.shim!=null){ const s=clamp(st.shim,0,1); put(hzSh1.gain,s*SHIM[0]); put(hzSh2.gain,s*SHIM[1]); }
    if(st.bloom!=null){ const b=clamp(st.bloom,0,1)*BLOOM_K; put(hzBloomL.gain,b); put(hzBloomR.gain,b); }
    if(st.ret!=null) put(hzRet.gain,retBase*clamp(st.ret,0,2));
    return api;
  }
  /* [horizonTail] a new buffer empties the convolver (the tail stops where it is): at a load, when it is silent, and
     at ECO, where shedding the work matters more than the tail */
  function setTail(kind){ const b=impulseResponse(ctx,kind,tailMax); if(hzConv.buffer!==b) try{ hzConv.buffer=b; }catch(e){} }
  /* [horizonTailKind] the record's own tail -- unless ECO's is shorter (at the engine's cap it never is: v1.490, H7) */
  function tailKindFor(hz){ const own=tailKind(hz&&hz.rt), sec=k=>tailSeconds(k,tailMax); return (S.eco&&sec("short")<sec(own))?"short":own; }
  /* [horizonSend] the gain of a voice's send: the style's amount, the space move by its square root, the voice's k */
  function sendValue(h){ const hz=S.amounts; if(!hz||!(hz.send>0)) return 0;
    const sp=isFin(h.space)?h.space:S.space, mul=sp===1?1:clamp(Math.sqrt(sp),SPACE_RANGE[0],SPACE_RANGE[1]);
    return hz.send*mul*(isFin(h.k)?h.k:1); }
  function updateSends(when,tau){ const t=Math.max(now(),when||0);
    for(const h of S.sends){ const v=sendValue(h), p=h.gain.gain; if(tau>0) p.setTargetAtTime(v,t,tau); else { p.cancelScheduledValues(t); p.setValueAtTime(v,t); } } }

  /* [horizonLoad] A RECORD ARRIVES: its settings are set, not glided (in the engine the deck is silent at a load); a
     record without the far field unplugs it, and nothing behind it runs.
       style  a style's name, a tier's name, the amounts, or null (none)
       o      {bpm, record (for the swell plan), mix ({b, w}: a hybrid), when} */
  function load(style,o){
    o=o||{};
    const hz=amountsFor(style,o.mix), on=!!(hz&&hz.send>0), t=Math.max(now(),o.when||0);
    S.amounts=hz; S.record=o.record||null; S.swell=null;
    if(isFin(o.bpm)) S.bpm=o.bpm; else if(o.record&&isFin(o.record.bpm)) S.bpm=o.record.bpm;
    set({ret:1},t,0);
    hzPre.delayTime.cancelScheduledValues(t); hzPre.delayTime.setValueAtTime(60/Math.max(60,Math.min(200,S.bpm||124))*PRE_BEATS,t);   // a sixteenth of this record
    updateSends(t,0);
    if(!on){ hzGate.closeNow(); hzShGate.closeNow(); hzBloomGate.closeNow(); set({shim:0,bloom:0},t,0); S.plan=[]; return api; }
    setTail(tailKindFor(hz));
    const sh=!S.eco&&hz.shim>0, bl=!S.eco&&hz.bloom>0;
    set({lp:hz.lp||LP_DEFAULT,shim:sh?hz.shim:0,bloom:bl?hz.bloom:0},t,0);
    hzGate.open(); if(sh) hzShGate.open(); else hzShGate.closeNow(); if(bl) hzBloomGate.open(); else hzBloomGate.closeNow();
    S.plan=S.record?swellPlan(S.record,hz):[];
    return api;
  }
  /* [horizonEco] ECO: the short tail where it is shorter than the record's own, and the shimmer and the bloom faded,
     then unplugged, until ECO is off again (v1.490, H7: they were unplugged before their fade had begun) */
  function setEco(on){
    S.eco=!!on;
    const hz=S.amounts, has=!!hz&&hz.send>0, sh=!S.eco&&has&&hz.shim>0, bl=!S.eco&&has&&hz.bloom>0;
    if(has) setTail(tailKindFor(hz));
    const off=now()+8*ECO_FADE+.05;
    if(sh) hzShGate.open(); else hzShGate.closeAfter(off);
    if(bl) hzBloomGate.open(); else hzBloomGate.closeAfter(off);
    set({shim:sh?hz.shim:0,bloom:bl?hz.bloom:0},now(),ECO_FADE);
    return api;
  }
  /* the chord level move on the sends (hzLvl: the engine's chordGain motion value, glided as the chord lane's) */
  function setLevel(x,when,tau){ const t=Math.max(now(),when||0), p=hzLvl.gain, v=isFin(x)?x:1;
    if(tau===0){ p.cancelScheduledValues(t); p.setValueAtTime(v,t); } else p.setTargetAtTime(v,t,isFin(tau)?tau:GLIDE); return api; }
  /* the space move (the engine's chordSpace motion value, 1 = home): the send rides it by its square root, x0.7-1.4.
     In the engine each chord takes it at its note; a send held open glides to it here. */
  function setSpace(x,when,tau){ S.space=isFin(x)?x:1; updateSends(when,isFin(tau)?tau:GLIDE); return api; }
  /* the distance follows a tempo (the engine sets it at a load only) */
  function setBpm(bpm,when){ if(!isFin(bpm)) return api; S.bpm=bpm; const t=Math.max(now(),when||0);
    hzPre.delayTime.cancelScheduledValues(t); hzPre.delayTime.setValueAtTime(60/Math.max(60,Math.min(200,bpm))*PRE_BEATS,t); return api; }
  /* [horizonSend] a voice into the far field: node -> its send gain -> the input. o = {k (SEND_K), space (a fixed
     space value for this send; else the far field's own, setSpace)}. Returns {gain, disconnect()}; a load re-sets
     every send open to the new record's amount. */
  function send(node,o){
    o=o||{};
    const g=ctx.createGain(), h={gain:g,k:isFin(o.k)?o.k:1,space:isFin(o.space)?o.space:null};
    g.gain.value=sendValue(h); node.connect(g); g.connect(hzLvl); S.sends.add(h);
    h.disconnect=()=>{ try{ node.disconnect(g); }catch(e){} try{ g.disconnect(); }catch(e){} S.sends.delete(h); };
    return h;
  }
  /* [horizonSwellPlan] a record's swells, for bar() (a load with a record plans them) */
  function plan(record){ S.record=record||null; if(record&&isFin(record.bpm)) S.bpm=record.bpm; S.plan=record?swellPlan(record,S.amounts):[]; return S.plan.slice(); }
  /* [horizonBar] once a bar, on its first step: at a swell's rise the return goes to x1.58 over a third of what is
     left of the breakdown (a second at least); when the next section starts it settles over a bar. Returns
     {type:'rise', bars, name} or {type:'settle', name} on a bar where it moves (the engine logs the rise), else null. */
  function bar(b,when){
    const P=S.plan, hz=S.amounts; if(!P||!P.length||!hz) return null;
    const barS=60/Math.max(60,S.bpm||124)*4; let ev=null;
    for(const z of P){
      if(b===z.rise&&S.swell!==z){ S.swell=z; set({ret:SWELL_RISE},when,Math.max(1,(z.to-z.rise)*barS/3)); ev={type:'rise',bars:z.to-z.rise,name:z.name}; }
      else if(b===z.to&&S.swell===z){ S.swell=null; set({ret:1},when,barS/3); ev={type:'settle',name:z.name}; }
    }
    return ev;
  }
  /* the swell by hand: rise toward x1.58 over `seconds` (a third of it as the time constant, a second at least), and
     settle (over a bar of the far field's tempo unless told) */
  function rise(when,seconds){ return set({ret:SWELL_RISE},when,Math.max(1,(isFin(seconds)?seconds:0)/3)); }
  function settle(when,seconds){ return set({ret:1},when,(isFin(seconds)?seconds:60/Math.max(60,S.bpm||124)*4)/3); }
  function dispose(){
    if(S.disposed) return; S.disposed=true;
    for(const s of [rs,ws,...LFO]) try{ s.stop(); }catch(e){}
    for(const h of [...S.sends]) h.disconnect();
    for(const x of [hzLvl,hzIn,hzHp,hzHp2,hzPre,hzConv,hzLp,hzRet,hzShIn,up1,up2,lp1,lp2,hzSh1,hzSh2,rs,ws,rsp,wsp,bloomInput,hzBloomIn,bloomOutput,...taps,...LFO]) try{ x.disconnect(); }catch(e){}
  }

  const api={
    context:ctx, input:hzLvl, output:hzRet, bloomInput, bloomOutput,
    nodes:{hzLvl,hzIn,hzHp,hzHp2,hzPre,hzConv,hzLp,hzRet,hzShIn,hzSh1,hzSh2,hzShift:{rs,ws},hzBloomIn,hzBloomL,hzBloomR,
           gates:{horizon:hzGate,shimmer:hzShGate,bloom:hzBloomGate}},
    load,set,setEco,setLevel,setSpace,setBpm,send,plan,bar,rise,settle,dispose,
    get amounts(){ return S.amounts?Object.assign({},S.amounts):null; },
    get eco(){ return S.eco; },
    get swells(){ return S.plan.slice(); },
    get tail(){ return hzConv.buffer?hzConv.buffer.duration:0; },
    get returnBase(){ return retBase; }
  };
  if(opts.destination) hzRet.connect(opts.destination);
  if(opts.style!==undefined) load(opts.style,{bpm:opts.bpm,record:opts.record,mix:opts.mix});
  else if(isFin(opts.bpm)) setBpm(opts.bpm);
  return api;
}

return {
  version:VERSION, create, impulseResponse, tailKind, tailSeconds, swellPlan, isBreakdown, amountsFor,
  STYLES, TIERS, SEND_K, ENGINE_TAIL_MAX, ENGINE_LANE_GAIN, mulberry32, hash32,
  CONSTANTS:{BUTTERWORTH_DB,PRE_BEATS,IR_SEC,IR_SEED,RET,CHORD_TRIM,SHIM,SWELL_RISE,BLOOM_K,BLOOM_TAPS,SHIFT_WINDOW,SHIFT_FLOOR,LP_DEFAULT,LP_RANGE,SPACE_RANGE,ECO_FADE,GLIDE}
};
});
