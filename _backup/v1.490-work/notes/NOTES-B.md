# v1.490 wave 2 -- package B: instruments (H9, H12, H13, H14, H16, H17, H18, H19)

Baseline: /tmp/v490/base2 ("wave 1"). Patches: `out/index.patch` (index.html), `out/tests-tools.patch`
(tests/ and tools/). Listening pairs: `out/ab/`.

Checks: `grep -cP '[^\x00-\x7F]' index.html` = 0; `grep -o '</script' index.html | wc -l` = 3.
Fingerprint: 424 records against /tmp/fpd/c490w1.json -- **no field moved** (nothing here composes; every change is
in the renderer). No draw on any stream, main or forked.

## The switch

`INSTRUMENT_FIXES={kitLevels, voxLoop, noteSteps, arpLevel, droneFloor, rotor, kickOs}` (registry style, all ON),
defined just after `SWING_GRID`. Each key is one item; `false` restores wave 1 for that voice. With all seven false
the page renders **bit-identical** to wave 1 (checked: 0 differing samples on rhodes1876 bars 104-111 and on hard
techno 543445232 bars 64-71, both full mixes). H9 has no switch (scheduling only, nothing heard changes).

Which are also taste: **rotor** (the organ and rhodes now actually swirl -- the largest audible change), **arpLevel**
(bandpass arps come up ~10 dB and get a band that follows the note), **droneFloor** (the drone moves up one or two
octaves at the same loudness), **kitLevels** (each kick layer / crash / 808 file moves toward the median, up to
+/-20 dB for the outliers), **kickOs** (a slightly cleaner, very slightly darker top on driven kicks), **voxLoop**
(held sung notes hold instead of re-attacking every loop). **noteSteps** is a pure click fix (levels move < 0.1 dB).

---

## H9 -- the gear change's kick rendered inside the scheduler

**Cause (confirmed, refined).** `kickPrepare` built the shifted kick's variants with `kickVariantsFor(tr,KS,shiftBar)`,
i.e. from the KICK TONE moves of the sections reaching past the change. But a section with no tone move plays the
tone the last move left (`motionRaw`: `sec.stateIn`), and that move can end before the change. Hard techno
543445232 asks for x0.9 at its change (bar 72) on 1,728 of its 3,456 gear-change specs (12 keys x 9 energies x 8
tempi x 5 producers; the misses are every spec of producers 2 and 4) at MOTION 300%; `playKick` then renders the
step itself (`kickVariant`) inside the scheduler. In a broad census (12,000 records, every style) 79 records had a
gear change and none missed -- the bug needs a tone move that ends before the change, so it is rarer than the
review's 1 in 168 outside this seed.

**Change.** `kickPrepare`: the shifted kick takes `kickVariantsFor(tr,KS)` -- the whole record's steps, as the
unshifted kick does. `kickVariantsFor` keeps its `from` parameter (nothing in the engine passes it now; comment says
so). `tools/kick-range.js` updated to match.

**Measured.** Through the scheduler (the test's record, bars 70-96 at 300%): wave 1 renders 1 kick (x0.9, v .75) in
the scheduler, now 0. All 864 test specs: wave 1 432 miss a step, now 0.

**Tests.** New `tests/ea-gear-change-kick.js` (fails 2 checks on wave 1, passes here). `ce-openkick-kick`,
`cx-kick-flavours`, `ck-scan471-bass-kick`, `cp-motion-groups`, `a-start-button` pass.

**How it works (proposed, Kick paragraph, after "...from a hit rendered ahead"):** "...every tone its bars can ask
for rendered ahead with it, so no kick is ever rendered while the record plays."

---

## H12 -- the kit's kick layer, crash and 808 drop on the level plan

**Cause (confirmed).** Measured over the library (samples/kits, each file as its own path plays it, the plan's
meter): the **kick layer** (`playKitKick`) was its file's peak normalisation before a 110 Hz highpass: -56.5 to -22.0
LK at the reference hit (51 files); eight Kick_Sub_RW files at -32.6 or under, Kick_Sub_RW_11 at -56.5. Five files
start 1.7-10.8 ms into the file (FLF_kick03 10.8 ms, Kick_Sub_RW_4 3.2, Kick_Sub_RW_10 2.8, Thump 2.2, Love 1.7). The
**808 drop** (`play808Drop`) played the raw file x .55: -15.9 to -6.0 LK, peaks up to +2.8 dBFS; 19 of 50 files heard
more than 2 ms late (DJScrew 32 ms). The **crash** (`playCrash`) was `.16 x kitNorm`: -32.5 to -19.9 LK; stopped dead
at 5 s -- 17 of 33 files ring longer, one still at -7.7 dB of its peak at the cut; 7 of 33 heard more than 2 ms late
(up to 5.6 ms).

**Change.**
- `kitLayerLoud(buf)`: the layer as it plays, measured once (from its onset, the browser's 110 Hz highpass with Q .7
  in dB, the gate), on `kickLoudness`; `kitKickGain` brings it to `LEVEL_PLAN.lanes.kitKick` (-25.3 LK, the median of
  wave 1's usable files, at vRef x the default kit level .5), capped at the synth kick's own peak cap
  (`KICK_RENDER.peakCap`, 1.35 at a hit of 1; `kitKickCapped`). `kitKickUsable`: a file whose layer reads under
  `KIT_KICK_FLOOR` (-40 LK at unity) is left out -- one file here (Kick_Sub_RW_11).
- The layer's gate now falls to -60 dB of the hit (`kn*.001`), not to a fixed .001 (a fixed floor fell faster from a
  louder hit, so a level could not be set once).
- `kitPlanGain(buf,lane,pan,vel,peak)` (kitGain's body, unchanged for the roles) brings the crash to
  `kitCrash` (-23.6 LK) and the 808 drop to `kit808` (-12.8), the 808 capped at `KIT_808_PEAK` .97 (its 2.4 kHz
  lowpass overshoots the file's own peak; se-level-plan's headroom check found it at +0.0x dBFS with the plain cap).
- `kitOnset(buf)`: 1 ms before the first sample at -30 dB of the peak; the three paths start there.
- The crash fades linearly over its last 1.5 s before the 5 s cap (`KIT_CRASH_FADE`); a shorter file plays out.
- `fetchKitFile` computes the onset and the layer loudness at decode (not in the scheduler).

**Measured (now).** Kick layer: 47 of 50 at -25.3 exactly, three short peaky files at the peak cap (TC_11 -29.5,
Sub_RW_12 -27.1, Turban -25.9); crash -24.8 to -23.4; 808 -14.0 to -12.8, peak max -0.23 dBFS; every one heard within
1.5 ms; the long crashes' last 20 ms at most -49.8 dB under their loudest (wave 1: -7.7).

**Tests.** New `tests/sound/ss-kit-and-vox-samples.js` (checks 1-4; needs the sample library, named-not-measured
without it; fails 7 checks on wave 1). `LEVEL_PLAN` gains lanes `kitKick` (exempt: "rejected", "capped"), `kitCrash`,
`kit808`; `tests/sound/se-level-plan.js` now renders them (its kit render's lane list) and holds them -- it passes
(and its headroom check is what found the 808's +0.0x dBFS overshoot). `tools/lib/levels.js`: kit lanes for the
three paths (rows carry `onsetMs`, variant 'rejected'/'capped'). `aj-kit-choke` passes.

**Not done.** The per-hit roles (hat, clap, snare, perc) were not onset-trimmed (not in the item; not measured).

**How it works (proposed, the samples paragraph):** "The kit's kick layer, its crash and its 808 drop are measured
as they play and set to one level each, like every other kit sound; a kick sample with nothing above the layer's
highpass is left out, each sample starts where its sound does, and a long crash fades out instead of stopping."

---

## H13 -- held sung notes loop with no crossfade

**Cause (confirmed, refined).** `playVoxMelNote`'s loop branch looped a whole number of the slice's pitch periods,
from 20 ms into the slice to its end, plainly. Rendered from samples/vox (20 held notes, 62 seams; new lab
`tools/lib/instruments.js` voxLoop), the dominant fault on the emulator was the **level step** at each seam (the
loop's end against its start: 20 seams stepped 1.5 dB or more, up to 14.8; 18 stepped 1.5 dB or more past the voice's
own 95th percentile of the same reading elsewhere in the note, up to 7.8). The 1.5-6 kHz burst reached 10 dB over the
note's median on one seam, but no more than 1.3 dB past the voice's own 95th percentile -- I could not reproduce the
review's "8 of 24 seams, 6-9 dB" bursts as seam artefacts on wa2 (Chrome's resampler may differ).

**Change.** `voxLoopBuffer(buf,at,A,B0,B,period)` renders each held slice once (cached per buffer, 24 entries) into
a loop buffer: the loop starts where the voice is steadiest after the attack (lowest first-difference energy, 30 ms
past the crossfade into the slice up to 30% of it, a period at a time -- it was 20 ms in, often on a consonant), the
end is the period-shifted point that best correlates with the start (within one period of the planned end), the
loop's level is ramped in dB so its end meets its start (clamped +/-12 dB), and its last 25 ms (a quarter of the loop
at most) are crossfaded into the sound just before the start at constant power for their measured correlation
(equal-gain when in phase, equal-power when unrelated -- an equal-power fade of in-phase waves swells 3 dB). A
note's first pass plays the slice from its start, unchanged. Falls back to the plain loop if the slice is too short.

**Measured (now).** 67 seams over the same 20 notes: none steps or bursts past the voice's own 95th percentile (max
-0.2 and -0.3 dB past it). Loops 140-942 ms (median 184; wave 1 218).

**Tests.** `tests/sound/ss-kit-and-vox-samples.js` check 5 (fails on wave 1: 18 of 62).

**How it works (proposed, the vocal lanes):** "A sung note held longer than its slice loops the slice's steady part,
its seam crossfaded and its level held, so it sustains instead of ticking and re-attacking."

---

## H14 -- mid-note gain steps click

**Cause (confirmed).** latex (`bassLatex`), bass guitar (`bassGuitar`), m1 (`bassM1`), the stab lead
(`playStabLead`), the sub dive (`playSubDive`): attack ramp to X, then `setValueAtTime(lower)` partway through. Above
4 kHz in the 3 ms around the step, against the note's own top (lab `steps`): bass guitar +39 dB, latex +24, m1 +13,
sub dive +86 (its sine has no top: -59 dBFS absolute), the stab lead +0.9 (masked by its saws).

**Change.** Each holds what its attack ramped to (`INSTRUMENT_FIXES.noteSteps`): .48/.55/.55/.2/.5 instead of
.44/.5/.5/.18/.45.

**Measured (now).** -5, -17, -0.1 dB; the sub dive +33 dB over a top at -145 dBFS (-112 dBFS absolute); the stab lead
+1.2 (unchanged: it never clicked audibly). On the plan's meter bass guitar, latex and m1 moved +0.05, +0.04, +0.07
dB (6,000 records, 80 a variant): **LEVEL_CAL unchanged**.

**Tests.** `tests/sound/sr-voices-heard.js` check 1 (fails on wave 1 for 4 of 5 voices).

**How it works:** nothing to add (a click removed).

---

## H16 -- the arp's level depends on its filter type

**Cause (confirmed).** `playArpNote` swept fixed bands: bandpass from 2x the record's cutoff down to .6x, highpass
from .35x up to .9x, whatever note the run played. As the lane plays it (a bar of the record's own run at its rate and
gate, at its ordinary note vel 1; 60 records a type): bandpass -34.8 LK on average (-53.2 to -23.8), highpass -26.2
(-37.8 to -19.7), lowpass -25.2 (-29.3 to -20.2). The worst were triangle arps (a triangle has nothing above its
fundamental but a 19 dB weaker third) under a high band.

**Change.** The bandpass sweeps relative to the note: the same 3.3:1 sweep, ending on the note's 1st-3rd harmonic by
the record's brightness (`h = clamp(base/ARP_KEY_REF.bp, 1, 3)`, a triangle at 1); the highpass from 0.5-2.5 to 1-4 x
the note (a triangle's to 1.5). `ARP_KEY_REF={bp:980,hp:587}` keeps the typical record's band (cutoff 2.2 kHz, D5)
where it was. `LEVEL_CAL.arp={lowpass:1,bandpass:3.117,highpass:1.026}`; the envelope's floor scales with the
calibration (an exponential ramp to a fixed floor falls faster from a higher peak, which made the first calibration
come out 0.45 dB short). **I keyed the highpass as well** (the review names the bandpass): its worst patch was -38 LK.
`LEVEL_PLAN.lanes.arp={ref:"lowpass",lk:-25.2}`.

**Measured (now).** lowpass -25.2, bandpass -25.2 (-33.7 to -16.1), highpass -25.2 (-30.6 to -20.4); peak max -7.4
dBFS. In a real record (progressive house 2993451740, bars 16-23) the arp lane meter reads -28.2 dB against -34.5;
every other lane identical.

**Tests.** `tests/sound/sr-voices-heard.js` check 2 (fails on wave 1); `tests/sound/se-level-plan.js` holds the arp
lane (a render of 3,000 records, 60 a variant -- se-level-plan now takes ~105 s alone); `tools/lib/levels.js` has an
'arp' lane (variant = filter type).

**How it works (proposed, The other lanes):** "...an arp with a rest mask, an accent contour and an octave lift,
whose filter -- lowpass, bandpass or highpass -- sits relative to the note it plays and is set to one level whatever
its type..."

---

## H17 -- the drone sits below hearing

**Cause (confirmed).** `startDrone`: saws at rootMidi-12 (16-31 Hz) and a sine at half that (8-15 Hz) on 24 drone
records; 88% of the energy under 40 Hz (median; 94% at worst).

**Change.** `droneMidi(tr,sh)`: the saws at the lowest octave of that note at 40 Hz or more (the bass's rule,
`subUnder`); the sine at the same pitch (mul 1). The gear change uses the same floor. `droneLevel(tr,dn)` (the
section law, unchanged, out of `barTextures`) times `DRONE_CAL` .462 (-6.7 dB), so it reads on the plan's meter where
it did (-31.5 LK at its breakdown level, median). The deck-details row says where it plays.

**Measured (now).** Lowest oscillator 41-78 Hz; under 40 Hz at most 0.9%; -31.4 LK median.

**Taste note.** I kept its loudness on the meter (it was meant to be "barely audible"); now its root is actually
there. If it should be louder, DRONE_CAL is the one number.

**Tests.** `tests/sound/sr-voices-heard.js` check 3 (fails on wave 1).

**How it works (proposed, The other lanes):** "...a drone bed, its root at the lowest octave a speaker plays..."

---

## H18 -- the organ's Leslie never starts, and the oscillators leak

**Cause (confirmed).** `chordOrgan` / `chordRhodes`: a per-chord LFO started at `freeRunStart` (the next rising zero
of a global phase) only if that fell inside the chord; never-started LFOs stayed wired (a source that never ends is
never swept). New census (`tests/eb-one-rotor.js`, the chord lanes of 8 organ and 6 rhodes records through the
scheduler, mock graph): the rotor was running from the chord's start on 60 of 1,902 organ chords and 200 of 1,164
rhodes chords; 1,398 never-started oscillators; 2,764 depth gains still feeding a chord's delay line or panner after
every chord had ended.

**Change.** `chordRotor(out,kind,rate,depths,t,dur)`: one rotor per destination bus (the deck's chord bus) per kind
and rate, an oscillator and its depth gains, started when its first chord asks (at `min(now,t)`). A chord connects the
depth gains to its own delay time / pan params (`rotorJoin`) and disconnects them when its first note ends
(`rotorLeave`, on that oscillator's `ended`). The rotor is made inside the deck's step, so it is one of the record's
sources: `deckSleep` stops it with the rest; the next chord after the sleep (or any chord that would outlive a rotor
whose stop is set) builds a fresh one (`_stopAt`, set by trackAudioContext). Nothing per deck is added to the
permanent graph (persist untouched); `deckWake` needs nothing. Offline renders (a resampled performance, the labs)
get a rotor per context/bus. `ROTOR_CAL={organ:.894, rhodes:.946}`, one gain after the Leslie / tremolo stage (after
the drive and the bark, which hear the chord as before): a panner moving a stereo chord raised the plan's reading
+0.97 / +0.48 dB (the rhodes past the tolerance); now organ -20.55 (wave 1 -20.61), rhodes -18.64 (-18.66).

**Measured (now).** Every organ and rhodes chord of the census has a running rotor (1,902/1,902, 1,164/1,164); 0
never-started; 0 attachments left; after a sleep nothing runs on and the next record's chords turn again. Heard (lab
`rotor`, ten 0.25 s stabs on one bus): the stabs' left/right balance spreads 8.7 dB (organ; wave 1 1.9) and 4.2 dB
(rhodes; wave 1 2.4). Node census (ar-node-census, tech house) 2,306 -> 2,291.

**Tests.** New `tests/eb-one-rotor.js` (fails 5 checks on wave 1); `tests/sound/sr-voices-heard.js` check 4.
**Updated** `tests/bi-chord-pad-voices.js` check "and free-running": with the rotor it asks that two stabs on one bus
join one tremolo running from the first (the old zero-crossing assertion is kept under `INSTRUMENT_FIXES.rotor`
false). `ab-sweeper`, `cu-cpu`, `ar-node-census`, `bn-rhodes-bark`, `bp-organ-tone-move`, `sb-rhodes-no-fuzz`,
`sd-organ-tone-move` pass.

**How it works (proposed, Chords):** the organ's "a Leslie that turns whether or not a chord is playing" becomes true:
"...a Leslie -- one rotor per deck that every chord turns with, as a cabinet's does...", and for the rhodes "a
stereo tremolo drawn per record that all its chords share".

---

## H19 -- driven kicks alias

**Cause (confirmed, quantified).** OpenKick runs its shapers at the output rate. Measured on 32x renders of the
records' own patches (noise layers off), the energy that folds back at 44.1 kHz: into 10-15 kHz 16 dB under the
kick's own content there, into 15-20 kHz 7 dB under (driven, hardcore, big room alike); over 3-15 kHz as a whole 31-34
dB under (the review's "2-17 dB" is the top bands).

**Change (around the engine; the engine is untouched -- ce-openkick-kick passes).** `kickOsFactor(p)`: 2 for a patch
whose shapers work (sat_drive >= 25, fold >= 8, square >= 8, saw >= 20, sync >= 10) and that has none of the parts
the engine runs per sample (shell, bit reducer, self-FM, toned noise, residual); else 1. `kickOsPatch(p,k,sr)`: the
noise layers x sqrt(k) (white noise has the same power per sample at any rate), the low-passed layer less the
engine's own sqrt(1/f) lift; defaults read from `OpenKick.params`. `kickDecimate(x,k)`: Kaiser-windowed sinc, 64k+1
taps, beta 8, cutoff .442 of the output rate (flat to ~18 kHz, 80 dB down past ~21 kHz), centred (no delay), DC gain
1. `kickRenderData` and the worker (`kickWorker` now carries `kickDecimate`'s source; `kickPost` sends `os`) render at
k x sr and decimate. The base hit's level is set on what comes out, as before.

**Why 2x and not 4x.** The noise layers' state-variable filters are brighter at the output rate than at a higher one;
at 4x the click's top octave came out up to 5 dB darker and one big room click 3 dB quieter in 3-8 kHz. At 2x:
30-300 Hz and 300 Hz-3 kHz identical (<= 0.01 dB), 3-8 kHz within 1.0 dB, 8-16 kHz -2.7 to +2.6 (the aliasing gone
and a new noise realisation). Cost: 22-53 ms per variant at 2x (in the worker).

**Measured (now).** Folded into 10-15 / 15-20 kHz: -30 / -23 dB (driven, hardcore, big room, industrial alike).
Kick levels on the plan unchanged (normalised; peaks move by up to 1.4 dB).

**Tests.** New `tests/ec-kick-oversampled.js` (fails 3 checks on wave 1; ~55 s): the fold, the band levels, the
unshaped patches sample-for-sample unchanged, and the worker's source run in a vm sandbox gives the page's own hit.

**How it works (proposed, Kick paragraph):** "...rendered ahead of time... -- a driven kick at twice the rate and
brought back down, so its saturation does not fold harshness back into the top of the band --..."

---

## For the integrator

- **Shared tables touched (my entries only):** `LEVEL_PLAN.lanes` + `arp`, `kitKick`, `kitCrash`, `kit808`;
  `LEVEL_CAL` + `arp`. New constants: `INSTRUMENT_FIXES`, `KICK_OS`, `ARP_KEY_REF`, `ROTOR_CAL`, `DRONE_CAL`,
  `KIT_KICK_REF`, `KIT_KICK_FLOOR`, `KIT_KICK_PEAK`, `KIT_CRASH_CAP`, `KIT_CRASH_FADE`, `KIT_808_PEAK`, `VOX_LOOPS`,
  `VOX_LOOP_XF`, `CHORD_ROTORS`. No per-style tables.
- **tests/sound/lib/child.js** gains a job kind `instruments` (tools/lib/instruments.js: labs steps, drone, rotor,
  voxLoop, crash). Another package adding a kind edits the same chain of `else if`s.
- **tests/sound/se-level-plan.js**: one more render (the arp, 3,000 records, ~20 s, in parallel) and three more kit
  lanes; ~100-110 s alone under the lock (was ~90).
- **F1 (voices)**: if it changes the organ/rhodes engines, re-measure `ROTOR_CAL`; the bass guitar/latex/m1/stab
  lead/sub dive hold values are mine (noteSteps). **E (mix)**: nothing shared, but the kit 808 now peaks at -0.23
  dBFS before the bus (it reached +2.8). **F2 (303)**: no overlap.
- `kickVariantsFor(tr,K,from)`: `from` now unused by the engine.
- Main-stream draws: none. Fingerprint: unchanged.
- The deck-details "drone" row text changed ("root bed at N Hz").

## Suites run (all pass here)

Fast: ea-gear-change-kick, eb-one-rotor, ec-kick-oversampled (new); ce-openkick-kick, cx-kick-flavours, aj-kit-choke,
cu-cpu, ar-node-census, ab-sweeper, at-tap-loss, bi-chord-pad-voices (updated), bn-rhodes-bark, bp-organ-tone-move,
co-scan471-instruments, cb-scan-fixes-voices-mix, ca-scan-fixes, m-render-and-libraries, bq-only-heard-is-processed,
br-one-owner-per-setting, ck-scan471-bass-kick, cp-motion-groups, cl-scan471-mix, ad-no-thrown-steps, aq-v1405-fixes,
bt-muted-is-silent, bw-harmony-every-section, cc-scan-fixes-scheduler-dj, ci-scan471-phrase, cn-scan471-transitions,
dl-style-fills, dn-one-swing-grid, a-start-button. HARNESS_STRICT=report: no refusals in eb-, bi-, co-.
Sound (under the lock): sr-voices-heard, ss-kit-and-vox-samples (new); se-level-plan, sa-renders-clean,
sb-rhodes-no-fuzz, sd-organ-tone-move, sj-scan471-instruments, sm-bass-low-end-holds, sh-scan471-bass-kick.
Each new suite was run in /tmp/v490/B-old (wave 1) and fails there: ea 2, eb 5, ec 3, sr 10, ss 7 checks.

## Listening pairs (out/ab/, rendered with the sample library, tools/render-song.js)

1. **deephouse-2162395248-wave1.wav / -B.wav** -- deep house, seed 2162395248, 121 BPM, camelot 6, energy 6,
   producer 1; bars 8-23 (the intro's end into the groove). Code:
   `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoyMTYyMzk1MjQ4LCJzdHlsZSI6ImRlZXAgaG91c2UiLCJicG0iOjEyMSwiY2FtZWxvdCI6NiwiZW5lcmd5Ijo2LCJwcm9kdWNlcklkeCI6MSwicGVyc29uYUlkeCI6MH0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fX0`
   **Listen to the organ stabs**: slow Leslie. In wave 1 the stabs sit still (the rotor almost never starts on a
   stab); here each one swirls -- the image drifts left and right from stab to stab and the pitch has the Leslie's
   slight Doppler waver, all stabs on the same turning rotor. The kit's kick layer and crash (with the library) are
   at their new levels too. Same loudness (-12.5 dBFS RMS both).
2. **proghouse-2993451740-wave1.wav / -B.wav** -- progressive house, seed 2993451740, 125 BPM, camelot 2, energy 6,
   producer 0; bars 16-23. Code:
   `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoyOTkzNDUxNzQwLCJzdHlsZSI6InByb2dyZXNzaXZlIGhvdXNlIiwiYnBtIjoxMjUsImNhbWVsb3QiOjIsImVuZXJneSI6NiwicHJvZHVjZXJJZHgiOjAsInBlcnNvbmFJZHgiOjB9LCJvcHRpb25zIjp7fSwicm9vbSI6eyJicmVhayI6InBlbmRpbmciLCJzcGVlY2giOiJwZW5kaW5nIiwidm94IjoicGVuZGluZyIsInNwb2tlbiI6InBlbmRpbmcifX19`
   **Listen to the arp** (a bandpassed square+saw run): in wave 1 it is a faint, thin tick over the groove; here it is
   heard at the lowpass arps' level (+6.3 dB on its lane meter) with a band that follows the notes. Every other lane
   measures the same.
(The codes carry no `sources`: cued in the page the DJ deals its own samples, so pair 1's kit may differ.)
