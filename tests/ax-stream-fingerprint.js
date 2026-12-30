require('./lib/harness').setup();   // the shared mock page and audio graph, the app's script in js, the corpus loaded (tests/lib/harness.js)
/* v1.412 -- THE ONE CHECKPOINT FOR "THE COMPOSER'S OUTPUT MOVED".

   Three suites used to pin individual record names as evidence that some fix
   had not disturbed the seeded stream. They were right to want that tripwire
   and wrong about where to put it: two deliberate composer changes in two
   versions (v1.411's anchor licence, v1.412's calm line) each required a
   re-baseline in al-lead-has-a-home, in ai-perc2 and in
   ak-framing-not-breakdown, and one of them flipped back to a value it had
   been changed away from one version earlier. A tripwire in three places is a
   tax. Here it is once.

   THIS TEST IS EXPECTED TO GO RED when the composer is deliberately changed.
   That is its job. When it does, listen to the change, satisfy yourself the
   move was intended, then update BASELINE below and add a line to the log --
   the log is the point, because it turns "the output moved" into a history of
   WHY it moved.

   It is NOT a determinism test. Determinism -- the same spec composing twice
   to the same record -- is asserted in the determinism suites and holds
   regardless of what this fingerprint says. */
eval(js+`;(function(){
  AC=new Ctx(); noiseBuf=mkBuf(1,8,44100); crackleBuf=mkBuf(2,8,44100);
  djLog=function(){}; clog=function(){};
  const P=(l,v)=>console.log("  "+String(l).padEnd(42)+v);
  let bad=0; const must=(l,c,v)=>{ if(!c) bad++; P(l,(c?"ok  ":"FAIL  ")+(v===undefined?"":v)); };

  /* ---------------- the baseline, and its history ---------------- */
  const BASELINE="249a8c00-a39d3462";
  const LOG=[
    ["v1.505","deep minimal and ambient techno each play their own two-bar hat performance, by request (the first experiment of Endless_Set_Musical_Review.md: on matched seeds the two wrote the same closed-hat pattern 20 times in 20; HAT_FEEL, on): the offbeat eighths with a soft pickup in bar two, and two soft ticks with the second half of bar two empty, carried as hatFeel, with chPat its first bar. No draw is added or skipped (HAT_FEEL.on=false is v1.504's stream). Compared field by field over these 200 records: 8 differ -- the 4 deep minimal and the 4 ambient techno records -- in chPat, hatFeel (new), ohSteps (the performance owns the open hat too, empty here: an open hat on an offbeat would mask the closed one) and wvGot (the hat is authored, not the corpus), and what reads the hats: percPat 3, clap 3, snare 1, prc2Pat 1, field 1. Every other record and field is v1.504's"],
    ["v1.502","a speech record carries no vocal lane that cannot sound (review-v1.499.md, 1.5; SPEECH_VOCAL_FREE, on): its chops, vocoder, mantra, hook and ghost wisps are dropped after every draw has been made, and a style whose contract names such a lane (progressive rave, hyperpop, jersey club, EBM, uk garage, footwork, robot pop, night bus, emotive breaks, uplifting trance) does not speak. Compared field by field over these 200 records (v1.501's stream is SPEECH_VOCAL_FREE.on=false): 8 differ -- voxChop on 6 and mantra on 1 (dropped), speech on 2 (yielded), and what reads them: prc2Pat 2, theme 4, music 6, chords 1, bassB 1, phrase 1, harmSecs 1, kitMode 1; one afro house record also draws another name, because an archetype that read its dropped chops moves the draws after it. Every other record and field is v1.501's"],
    ["v1.498","the grit lane, by request (use Smelterij's sounds and their events for a new track that adds some potential grunge to selected music; of the proposal, yes do that: GRIT on the core styles and the interlude): about half the records of eight styles (hard techno, rubber techno, EBM, dark electro, raster, IDM, braindance, drill n bass) and most beatless interludes draw a grit plan -- one or two of Smelterij's sources a section (the walk, noise, GENDYN, dust, feedback FM, a Noise Plethora program) by the style's weights and the section's rules, the walk's band and delay, an interlude's noisescaper scene -- on a stream of its own ('GRIT'), drawn on the record as it ships (composeTrack, and each candidate of a sketch), after everything else. Compared field by field over these 200 records, 16 move -- the 16 with a grit lane -- and only in the new field grit; with GRIT off the fingerprint is v1.497's (5e0d6e44-d9250d42)"],
    ["v1.493","segment motion as long as its section, by request (large sections without segment motion, the build static most of the time; make the segment motion longer when the section is longer): motionSpan -- a build's first move rises over the whole build, the second over its last half, the third its last quarter; elsewhere the first two moves split the section and the third spans it; still whole phrases against an edge -- and a move of 24 bars or more runs straight in the log (motionCurve: eased, the reported build's 64-bar move had gone a sixth of its way at bar 16). Compared field by field over 424 records, 379 move, only in music.motion (where the moves sit, and the curve of the long ones; every kind, size and rank the same; 81f7e8ce-809a872d before the long moves ran straight, 265 of them moved by that alone); with MOTION_SPANS.long off the fingerprint is v1.492's (145c4070-dac56094)"],
    ["v1.492","the modular lane, many patches and many ways of playing, by request (the sounds the modular tracks use are much too similar; asked, the sound and how it plays, clearly different and still in style): a modular record draws a family from its style's palette (MODULAR_STYLE_DATA: the blip of before and nine others) and a way of playing (register length and clock, rhythm, pool, octave, accents, mutation, ratchets, pan, echo) on a stream of its own, after every draw v1.491 made. Compared field by field over 424 records, 19 move -- the 19 with a modular lane -- and only in the field modular (v1.492's own fingerprint, 145c4070-dac56094: v1.493 with MOTION_SPANS.long off); with MODULAR_VARIETY off as well the fingerprint is v1.491's (21e95e6e-aec32495)"],
    ["v1.491","every style's intro reveals the record, by request (why are there no segment motions in track intros? -- yes, for every style): STYLE_INTRO_DATA gives the 53 styles that had none an intro reveal (deep minimal keeps its own), so the opening frame of 8 bars or more carries one move, the first of its style's kinds that plays. Compared field by field over 424 records, 416 move, and only in rules and music.rules (the recipe carries the intro: all but the 8 deep minimal records) and music.motion (400: the reveal in the opening frame, on the records whose intro has 8 bars or more); no note, voice, section or level moves, and the plan after the intro is the same to the bit (tests/em-intro-reveals.js)"],
    ["v1.490","the rest of review-v1.488.md, by request (can you do the rest in one iteration; the sound changes on, each behind a switch, and deep house as a 54th style). A 54th style moves every record of this fingerprint, which deals record i to style i % the style count; as the packages measured it, style by style against their own baselines: the harmony plan per style (STYLE_HARM_DATA: the plan, and what reads it, on the 9 styles that declare one), bass rhythm cells (BASS_CELL: the bass and what reads it -- the groove contract, the low end, the trim -- on the groove rule styles), psytrance's degree cell, and those 17 styles' rules (136 records); deep house added, and listed as a neighbour by deep minimal, afro house and lo-fi house (rules); FILL_W, stabCorpus, swingLanes and big room's own form, sound and table entries (rules on the 32 styles that carry one, chords on 20 records of the minimal, ambient and dub styles whose stabs no longer take the EDM corpus rhythm, every field of big room techno); the chord-space homecoming of a swelling breakdown moved to the next section (music.motion on 48 of 424); the bass under the kick on seven deep and tech styles (rules); the auto-gain re-fitted with punch and glue terms, the moog re-centred on the level plan (+0.8 dB, its auto-gain offset with it) -- gainTrim on nearly every record. The night, the code, the instruments, the voices and the 303's ladder move no composed field."],
    ["v1.489","the first ten of review-v1.488.md, by request (fix the first 10). Compared field by field over 424 records, every record moves, and for these reasons: the producer leans instead of pulling (voice.hat, voice.pfx, voice.chd, mfx on all 424; the keys' lowpass and detune, the pad and the bass patch still pulled), the trim is the target less a re-fitted estimate (gainTrim 415), each record draws its section lengths in whole phrases (sections, bounds, totalBars, manifest, theme and the motion plan on 332-390; the outro's homecoming in music.motion on all), the house wing's breakdowns let the kick go (rules), the open hat moved off the backbeat (ohSteps 99, ens), broken kicks off their own snare (arche on every dubstep and DnB record, which carry their rhythm now; kick, bass, clap, snare, chords on 25-31 broken records), dub techno's own voicing pool (chords and harm on its 8). The names moved on 17: the consequential edit's coin is drawn only where a develop or return section falls 32 bars after the last, and the new lengths move where that is; the dub techno and dubstep records whose stream the arp's steps or a new phrase moved carry more changed fields."],
    ["v1.487","deeper segment motion, by request (the effect segment motions can be increased; asked, every kind, deeper moves and a higher MOTION default, clearly more): the MOTION knob runs to 300% and sits at 200%, playing the moves 150% played, each 2.25 times its planned distance from home (was 1.5) inside wider bounds it plays to (MOTION_KINDS play) -- all of that is playback, and the plan keeps its own bounds (lim). The one planned change is the kick's tone, which the knob does not scale: drawn to x0.45-1.9 with a larger minimum and draw. Compared field by field over 424 records: music.motion on 410 (the kick-tone moves on all 410; on 24 the kick lane's new values also change which lane a later rank of a section goes to). Nothing else moves"],
    ["v1.486","more variety in the kick, by request (increase the variance of the kick sound, but it must keep making sense within the style; asked, clearly more, from flavours per family and neighbouring families): KICK_FLAVOUR_DATA gives each family a few coherent variants and a style's kick.near the families it sometimes plays, both drawn where nothing else draws (the flavour from a stream of its own, the neighbour from the top of the family draw). Compared field by field over 424 records: voice.kick on all 424 (the flavour, its label and the neighbour flag are new on every voice; the patch differs on the 331 that drew a flavour or a neighbour, and on the 93 classic records on their own family it is the v1.485 patch to the bit), and the rules, music.rules and palette fingerprint on all 424 (the recipe carries the flavour table and the profiles their neighbours); on records that play a neighbour, the auto-gain trim (14: a family with another level offset) and the low-end highpass (9: its tail pitch). Nothing else moves"],
    ["v1.485","more speech in the intro, by request (increase the chance on spoken word in intros, but not to 100%; the spoken word meant the long speeches): a speech record's second speech section is the intro 60% of the time, where it was one of four, from the same single draw. Compared field by field over 424 records: speech differs on 25 of the 50 speech records (their second section: 16 spoke in the intro, now 32) and nothing else on any record. The intro shots' higher odds are playback (voxShotAt) and move no record"],
    ["v1.480","deep minimal's pad, by request (the string pad of a deep minimal intro: darker, more minimal; let the intro evolve; a filter movement in the segment motion on the pad): the profile gains a pad facet (STYLE_PAD_DATA -- deep minimal the warm voice alone, its filter x0.8 after the producer and the sound family; the lo-fi and organic wings' pools moved out of two regular expressions, unchanged), the sound family takes a sibling only from the style's pool, deep minimal's motion declares an intro and the pad's filter among its moves, and the planner draws the pad's moves only where the pad plays (never in a peak). Compared field by field over 424 records: 163 motion plans in 35 styles (pad moves out of the peaks, deep minimal's intro and its pad filter); the 72 records of the nine styles with a pad facet in their rules and music.rules (the recipe carries the profile); the 5 deep minimal pads (warm, darker) with 3 padChordSeparation labels and 5 palette fingerprints; and _eAvg, isBreakdown's cached energy average, now on 134 records because the planner asks where the pad plays. Nothing else moves"],
    ["v1.478","HORIZON rebuilt without feedback (in practice it immediately became a feedback mess: in Chrome the drifting network with the shimmer in its loop ran away); the facet renames freeze to swell, the same odds. Compared field by field over these 200 records: voice.chd.hz differs on the 116 that carry it (the field renamed), and their resolved rules and the hashes that label them with it. Nothing else differs: the far field is playback"],
    ["v1.477","HORIZON, the chords far field, by request (an effect for the chords that is more immersive, spacey, wide, landscapey, eternal; with shimmer): the profile gains a horizon facet (STYLE_HORIZON_DATA), carried on the record as voice.chd.hz. Compared field by field over these 200 records: voice.chd.hz is new on the 116 whose style has one, and the same 116 carry the facet in their resolved rules, so the hashes that label those rules (the rules fingerprint, music.rules, the palette fingerprint) move with it. Nothing else differs: the music is unchanged, the far field is playback"],
    ["v1.472","segment motion: several tracks at once, and a MOTION knob, by request (the segment motion could in general be more, the effects work on more tracks). Compared field by field over 424 records: every record's music.motion and nothing else -- the plan holds every move the knob can reach, ranked as drawn (rank), with group moves written one move a member (grp), the arp's own filter as a kind, and a section's 100% count in budget (version 5). The knob itself is playback: it does not reach the plan"],
    ["v1.471","the second scan's findings, fixed (tests/ci- to co-scan471). Compared field by field over 424 records: every gainTrim (the auto-gain reads the record as it ships, autoGainTrim); 302 theme plans and their audibility (the music layer's windows are its sections' phrases), 180 theme.estBar, and the 49 interruption records' window and consequential bar; 210 music.performance (the slice family on a stream of its own, 199; the archetype's chord articulation as the touch); 72 bass and 68 bassB (a slide written only where the model glides, its source read again after the last pitch pass, the amapiano contour between two pitches); 55 voxChop.offs (the slice family); the 16 hypnotic techno and rominimal records in their rules (acapella:false in the contract); 10 amapiano and afro house records in voice.kick and the palette fingerprint (the knock's own level); one amapiano record's theme events. Nothing else moves"],
    ["v1.468","deep minimal's chords carry more effect, by request: its profile's chdFx (the echo send x1.8, the hall x1.35 -- after the producer's pull -- and the echo ring x1.4), carried on the record as voice.chd.fx. Compared field by field over 424 records: the 8 deep minimal records differ in voice.chd, the rules and music.rules (the recipe carries the profile) and the palette fingerprint; no other record and no other field. (The ensemble's struck voice, the poly stab, is a sound and moves no record.)"],
    ["v1.466","the kick is an OpenKick patch, drawn from its style's family (KICK_FAMILY_DATA), tuned to the tonic or the fifth (a drifting boom by the middle of its tail), its decays following the tempo, the producer leaning instead of pulling; KICK TONE moved up every producer's list and into the kick-led styles' own; hard techno's and big room techno's rumble is their low end. Compared field by field over 424 records: every record's voice.kick (a patch now), its rules and their copy in the music layer, and the palette fingerprint (the recipe carries the kick families), and the new rumBody label; 171 differ in their motion plan (the kick's tone move), 102 in lowEnd (the bass and pad highpass follow the tuned kick), 16 in voice.rum (the two rumble styles' sustained records keep theirs), 3 in voice.bass (a split bass's crossover follows the kick too). The kick draws from its own stream and the producer DNA spends its two kick draws as before, so nothing else moved: no hat, perc, chord, pad, bass line, arrangement or harmony"],
    ["v1.465","dub techno less full, by request: one chord all record (chordChanges:false), one dub stab every two bars (stabEvery 2, a one-hit template, no skank, no corpus rhythm, no chord cloud), the sub alone. Compared field by field over 424 records: the 8 dub techno records differ and nothing else -- their harmony (static, one voicing, harm.still), chords (one stab), the new stabEvery/stabPhase, the bass pool, the dub plan's gaps, and with the skank's draw gone the stream after the stab rhythm (voices, patterns, names); the other 416 are identical. The open hat taking its step is playback"],
    ["v1.464","the scan's findings, fixed (tests/ca-, cb-, cc-scan-fixes). Compared field by field over 424 records: every record's harm (one voicing, moved through the scale, the ninth and the lift where the chord stands, the swing and the four-chord loop cycles that fit the phrase); 246 gainTrim (the auto-gain reads the record that ships), 240 the theme (develop moves a lane plays; an interruption with a return after it), 226 the bass (the walk's fifth, the odd cycle's loop, no archetype move onto a kick, the mode's own cells) and with it the field (197), the groove contract (189: the accents are the loud third), bar B (105), the tom (60) and the low end (50); 205 prc2Pat (a polymetric loop is not grown, and the stream after a line that drew differently), 141 chords, 109 the music sections (persistent no longer protects every section), 41 the motion plan (homecomings land on 1 and are marked; no hat or perc moves on a replacing kit), 29 the interruption window and its drums-out bar, 24 the arp (the folk run walks the key). On 8 dark electro records the contract's bass law moved the stream, and with it the arrangement, the drums and the voices"],
    ["v1.463","the gaps the document check found, closed. Compared field by field over 424 records: every record has the new music.dealt label (null unless the night dealt its samples); 31 differ in their bass, all calm-character styles (pop ambient, wizard, festival, gqom, ambient techno, big room and the rest) whose skeleton ADDS now take the calm shape -- with it the field, gainTrim, hatLean, the low-end class, the theme, bar B and the couplings that read the bass, and on 3 a draw that depended on the line moved the stream (rootless voicing, the voice draws); filter house draws its gear change from a side stream (25 of 300, was 0); the deep minimal x soul house hybrid can match. The motif quote, which had not fired since v1.428, was removed with its draw kept"],
    ["v1.462","deep minimal (chordQuality minor) takes no phrase-end lift, the lone dorian IV-major stab v1.438 left in place. Compared field by field over 424 records: one differs, a deep minimal record, in harm (lift true -> false). The lift is tested after its draw, so no other field of any record moved"],
    ["v1.460","harmony in every section and much more pronounced segment motion. Compared field by field over 424 records: every record has the new harmSecs label and a new motion plan (bigger moves, a larger minimum, wider bounds; a move from its ceiling goes down, a level leans down, the chord lane's level, dub return and echo share one headroom); 153 had chords unmasked in a body section (sections, bounds); 43 were given a chord lane by the floor (chords, field, harmFloor), and with it 37 a derived sound family, 24 a pad re-voiced against the new stabs (pad, the palette fingerprint), 17 a separation record, 19 a theme plan and 10 a phrase that read the new lane. No note, drum, bass, harmony plan, voice draw or credit moved"],
    ["v1.457","psytrance, jersey club and hyperpop asked perc 3 for perc 2's modes (click, metal) and played its wood: their prc3Modes name perc 3's burst and zap now. Compared field by field over 424 records: 24 differ, all of those three styles, in the profile snapshot and its fingerprints, and 10 in voice.prc3.mode (with the palette fingerprint) -- nothing else moved"],
    ["v1.451","homecomings are 8-bar ramps (at the end of the section before a return, or the return's first 8 bars) instead of a reset at the return's first bar: new moves with home:true. Motion plans only"],
    ["v1.450","segment-motion ramps are phrases: 8 or 16 bars against a section edge (start and end fractions of every move). Motion plans only"],
    ["v1.447","the groove filter closes deeper (lim .1, dn .25-.40): motion plans only; the kit routing and the resonance are playback"],
    ["v1.446","the whole-groove filter ride: a new motion kind (grooveFilter, lane grv), reopened across rising sections and closed first in the grooves of styles that lead with it; new STYLE_MOTION_DATA entries and producer preferences. Motion plans only"],
    ["v1.445","segment motion: a new kind (chordSpace), the sub bass eligible for bassFilter, a section's first move musical where possible, builds rise like peaks, kinds at their ceiling leave a rising section's draw. Motion plans only; the chords default (.375) and the theme order are playback/UI"],
    ["v1.444","the chord and pad voices: pad pools, separation and sibling map move to sustaining engines (felt/rhodes -> warm/air); the rhodes tremolo and the organ registration/percussion/Leslie are drawn per record from a side stream (new voice.chd fields). The note, rhythm and harmony draws are unchanged"],
    ["v1.443","perc 2's voice carries the record's root (root field on voice.prc2) so the metal can tune to it; the rest of v1.443 is playback (humanised hits, a rimshot, a cowbell, a shaker onset)"],
    ["v1.442","the atmospheric styles also declare bassWave sawtooth (no square/pwm) and bassRide .4 (the synth bass's filter ride at 40% depth, with a ride field on the voice). Draws unchanged"],
    ["v1.441","dub techno, ambient techno and pop ambient declare bassColor ladder: a bass that drew the bandpass colour there gets the ladder (the draw itself is unchanged). The 40 Hz sine floor is playback, not composition"],
    ["v1.440","a peak builds: 16+ bar peaks get at least two moves even on an expose purpose, the second may develop the idea's own lane, moves in a peak go up (no drum lowpass), and a peak takes a kind's ceiling rather than flipping down when the minimum step does not fit. Motion plan only"],
    ["v1.439","segment motion goes to the musical lanes first: a move picks chords/pad/arp/bass/vocal four times in five when one is available (drum share 69% -> 33%). Only the motion plan moves; it has its own stream"],
    ["v1.438","deep minimal declares chordQuality minor (its plan no longer borrows the major IV/bIII: 0 of 26,112 chord bars, was 1,952), and the harmonic floor: a record with no melodic or harmonic lane gets its style's chord lane from a side stream (16.8% of records; others unchanged apart from the new harmFloor label)"],
    ["v1.433","the MUSIC_KNOWLEDGE refactor. RESOLVED later the same day from a v1.430 copy: composer output is UNCHANGED -- the move is two new label fields (rules on the record, music.rules inside it) plus v1.432's own third-on-the-downbeat fix, which a whole-record digest counts. No note, sound or arrangement differs"],
    ["v1.432","no third on the downbeat: a step-0 note whose interval is 3 or 4 above the root is moved to the root (24 records of 2,339 had one)"],
    ["v1.430","slides on the default and derived lines (about 1% of onsets -> 7.0%), preferring the octave and the accented note; the sub model taught portamento, having ignored gf while being 41% of the catalogue"],
    ["v1.429","bass articulation: the writer marks accents (1.6% of onsets -> 22.3%), the scheduler passes acc/slide to every model and not only the 303, and playBass turns an accent and the note velocity into filter movement on eight of the twelve models"],
    ["v1.428","a DERIVED skeleton for every style that has not authored one, seeded from the style name and constrained by its own declared density and character; BASS_CHAR lifted to module scope. T12 15.5% -> 3.8%"],
    ["v1.427","per-style rhythm skeletons for the five minimal/techno styles, and a declared skeleton now outranks the persona motif quote and the note-count floor. T12 16.8% -> 15.5%; the cluster's ten internal pairs went 10-of-10 indistinguishable to 0-of-10"],
    ["v1.423","the digest now covers the WHOLE record -- every field except 'id', which is excluded by a control re-run on each invocation. It read twelve of 129 varying fields before this, and one of sixteen voice lanes"],
    ["v1.422","SUB_POOL realigned so no character with a hold fraction >= .65 draws a plucked sub; AND the digest widened to cover subChar/bassChar/bassRule, which it had never watched -- the baseline jump is mostly that widening, not the pool"],
    ["v1.420","note length taken from the gap to the next note, per BASS_CHAR (the default rule could never write longer than two sixteenths); plus tr.bassRule published as provenance"],
    ["v1.417","the bassline floor plus calm-as-a-compressor: no record can ship 0 or 1 bass notes, and the calm weighting redistributes rather than attenuates (from a listener report of a one-note bassline)"],
    ["v1.413","the sub gains a character: one subChar draw per record, and the sub model is no longer one fixed sound"],
    ["v1.412","the calm line: root/rootPedal/monotone characters get fewer, longer, less jittery notes"],
    ["v1.411","the anchor licence: a root on the downbeat for the root-centred characters, plus the voice-budget fix"],
    ["(before)","pins lived in three separate suites; no single baseline was kept"]
  ];

  const styles=Object.keys(STYLES);

  /* ------------------------------------------------------------------------------------------------
     WHAT THIS DIGESTS, AND WHY IT IS NOW EVERYTHING (v1.423)

     Until v1.422 this hashed twelve hand-picked fields. That was not a boundary anyone chose; it was
     whatever seemed relevant the day it was written, and it meant most of the composer was unwatched. The
     proof arrived the hard way: v1.422 realigned SUB_POOL, which changes which sub character real records
     get, and this suite stayed GREEN. SUB_POOL is indexed by a single draw, so changing what a pool yields
     alters the record without altering the draw COUNT -- nothing downstream shifts, and a digest that does
     not read the field sees nothing. v1.413 had turned this suite red, but only because ADDING that draw
     moved the stream. A tripwire that notices a change only when it happens to disturb the RNG is not
     watching what it claims to.

     Measured at v1.422: of 129 track fields that vary between records, twelve were read. Of sixteen voice
     lanes, one -- bass. Every drum patch, every lane pattern, the harmony and the arrangement plans were
     invisible.

     So the rule is inverted. Digest EVERY field, and justify each exclusion by measurement instead of by
     judgement. The exclusion test is: recompose the SAME spec three times and see what moves. Anything that
     differs cannot be a function of the spec, so it is session state, not composed output.

       measured over 140 fields: exactly ONE differs -- 'id', a monotonic counter (1623 | 1624 | 1625)

     That is the whole exclusion list, and the control below re-runs that measurement on every invocation, so
     if a second non-deterministic field ever appears the suite says so rather than quietly hashing it and
     going red at random. This matters because the last time a field like 'id' was left in a comparison, the
     dead-knob census reported 14 of 14 fields "differing" and its no-op control passed for the wrong reason.

     Twelve further fields never varied across the sample (broken, interlude, mixSpec, status, violations,
     wvStamp and friends). They are digested anyway: a constant that starts moving is exactly the kind of
     news this file exists to deliver, and hashing a constant costs nothing.
     ------------------------------------------------------------------------------------------------ */
  const EXCLUDE=new Set(["id"]);

  /* Key order must not matter, or the fingerprint moves when someone reorders an object literal. So the
     serialiser sorts keys at every level. Cycles and un-serialisable values are named rather than thrown on:
     a record that cannot be serialised is itself a finding, not a crash. */
  function stable(v,depth){
    if(depth>12) return '"[deep]"';
    if(v===null||v===undefined) return String(v);
    const t=typeof v;
    if(t==="number") return Number.isFinite(v)?String(v):'"[nonfinite]"';
    if(t==="boolean"||t==="string") return JSON.stringify(v);
    if(t==="function") return '"[fn]"';
    if(Array.isArray(v)) return "["+v.map(x=>stable(x,depth+1)).join(",")+"]";
    if(t==="object"){
      if(v instanceof Float32Array||v instanceof Float64Array||v instanceof Int8Array) return "["+Array.from(v).join(",")+"]";
      const ks=Object.keys(v).sort();
      return "{"+ks.map(k=>JSON.stringify(k)+":"+stable(v[k],depth+1)).join(",")+"}";
    }
    return '"[?]"';
  }
  function recordString(tr){
    return Object.keys(tr).sort().filter(k=>!EXCLUDE.has(k))
      .map(k=>k+"="+stable(tr[k],0)).join("|");
  }

  function digest(){
    let h1=0x811c9dc5, h2=0x01000193, n=0, chars=0, fields=0;
    for(let i=0;i<200;i++){
      const tr=composeTrack({seed:(i*2654435761)>>>0,camelot:1+(i%12),bpm:110+(i%50),
                             energy:1+(i%9),style:styles[i%styles.length],personaIdx:i%3,producerIdx:i%5});
      const s=recordString(tr);
      n++; chars+=s.length; fields=Math.max(fields,Object.keys(tr).filter(k=>!EXCLUDE.has(k)).length);
      for(let k=0;k<s.length;k++){
        h1=((h1^s.charCodeAt(k))*0x01000193)>>>0;
        h2=((h2+s.charCodeAt(k)*(k+1))^(h2>>>7))>>>0;
      }
    }
    return {fp:("00000000"+h1.toString(16)).slice(-8)+"-"+("00000000"+h2.toString(16)).slice(-8), n, chars, fields};
  }

  /* ---------------- THE EXCLUSION CONTROL, run every time ----------------
     The one thing this file must not do is hash a field that is not a function of the spec: it would go red
     at random and everyone would learn to ignore it. So the exclusion list is re-derived here on every
     invocation rather than trusted from the comment above. */
  console.log("the exclusion list, re-measured rather than trusted");
  const probe={seed:2079713932,style:"deep minimal",bpm:124,camelot:8,energy:4,producerIdx:0,personaIdx:0,speechBoost:true};
  const P1=composeTrack({...probe}), P2=composeTrack({...probe}), P3=composeTrack({...probe});
  const pk=[...new Set([...Object.keys(P1),...Object.keys(P2),...Object.keys(P3)])].sort();
  const drift=pk.filter(k=>{ const x=stable(P1[k],0), y=stable(P2[k],0), z=stable(P3[k],0); return !(x===y&&y===z); });
  P("fields on a composed record", pk.length);
  P("differ across three identical composes", drift.length+(drift.length?"  "+JSON.stringify(drift):""));
  P("excluded from the digest", JSON.stringify([...EXCLUDE]));
  must("every drifting field is excluded", drift.every(k=>EXCLUDE.has(k)),
       drift.filter(k=>!EXCLUDE.has(k)).join(",")||"nothing non-deterministic is being hashed");
  must("and every exclusion earns it by drifting", [...EXCLUDE].every(k=>drift.includes(k)),
       "an exclusion that does NOT drift is signal being hidden, not noise being removed");
  /* the negative control: with nothing excluded, the drifting field must actually break reproducibility --
     otherwise the check above is passing on a distinction that does not matter. */
  const noExcl=tr=>Object.keys(tr).sort().map(k=>k+"="+stable(tr[k],0)).join("|");
  must("  (control) and it would matter: unexcluded, the record is not reproducible",
       noExcl(P1)!==noExcl(P2), "proves the exclusion is load-bearing, not decoration");

  console.log("");
  const a=digest(), b=digest();
  console.log("the composer's output, fingerprinted over "+a.n+" records");
  console.log("");
  P("fields digested per record", a.fields+" of "+pk.length+"   (12 until v1.422)");
  P("bytes hashed", a.chars.toLocaleString());
  P("fingerprint", a.fp);
  P("baseline", BASELINE);
  must("the fingerprint is itself reproducible", a.fp===b.fp, "two runs in one process agree");
  if(BASELINE==="see below"){
    console.log("");
    console.log("  NO BASELINE RECORDED YET. Set BASELINE to the fingerprint above once you have");
    console.log("  listened to the current output and are content with it.");
  }else{
    must("the output has not moved", a.fp===BASELINE, a.fp===BASELINE?"":("was "+BASELINE+", now "+a.fp+" -- if this was deliberate, update BASELINE and add a line to LOG"));
  }
  console.log("");
  console.log("  versions that moved it:");
  LOG.forEach(([v,why])=>console.log("    "+v.padEnd(10)+why));
  console.log("");
  console.log(bad?"  "+bad+" CHECK(S) FAILED":"  every check passed");
  process.exit(bad?1:0);
})();`);
