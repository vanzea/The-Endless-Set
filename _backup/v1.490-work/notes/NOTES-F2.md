# F2 -- S6: a real 303 filter (v1.490, wave 2)

Done: the 303 voice (acidVoice / play303) runs through a zero-delay-feedback diode ladder in an AudioWorklet, tanh in
its feedback, for both colours, behind `ACID_FILTER={ladder:true, hollow:true}`. Fallback to wave 1's biquads wherever
the worklet cannot run. Calibrated to where wave 1 sat on the level plan. No composition change.

## The cause, as found in wave 1 (confirms the review)

`acidVoice` ran `o303 -> og303 (x2) -> f -> f2 -> (drive) -> VCA`: f a biquad lowpass at the cutoff c with the record's
Q (dB), or a bandpass for the hollow colour; f2 a lowpass at 1.4c, Q 1.2 dB. Measured on the pair at c = 500 Hz
(Web Audio's own formulas) and through the engine's voice (C2, cutoff held at 600 Hz, tools/lib/voices.js acidLadder):

- the passband sits at 0 dB at every Q: the body under the cutoff never thins (engine voice: body 0.0 dB at Q 6, 12,
  18, 24, 30);
- the peak stands Q + 2.1 dB over that passband at any Q (a whistle on a full bass); above it the pair falls 27 dB/oct;
- it never self-oscillates: at Q 30 the energy between the note's harmonics is -12.2 dB against on them (the window's
  own leakage floor is -16.8);
- the hollow colour is a bandpass that narrows as Q rises at a constant peak, so over a ride a bp record grows
  3-7 dB quieter toward the boundary the ride climbs into (16 dB at the top of the slow sweep) -- against the ride.

Also seen, not changed: the per-note 303 branch of `bassModels` (for "callers without a deck") still has the two saws
7 cents apart that H11 removed from acidVoice. No engine caller reaches it (every 303 note goes through play303).

## What changed

index.html (all tagged `(v1.490; review-v1.488.md, S6)` or v1.490):

- `ACID_FILTER={ladder:true, hollow:true}` -- the switch (registry style, next to acidVoice).
- `ACID_LADDER={comp:.5, vt:1.5, res:[[Q dB, resonance],...]}` and `acidRes(q)`: the old Q (dB) mapped onto the
  ladder's resonance (1 = the edge of self-oscillation). Matched on the peak's height over the passband (the pair's
  Q + 2 dB) up to Q 17 dB (the 90th percentile of the notes played), then climbing to the edge at Q 22.
- `ACID_LADDER_PROCESSOR` ('endless-acid-ladder-1490'): the processor source. Four equal-cap diode-ladder stages
  (ds1 = wc(u - 2y1 + y2), ds2 = wc(y1 - 2y2 + y3), ds3 = wc(y2 - 2y3 + y4), ds4 = wc(y3 - y4)), trapezoidal (TPT),
  eliminated per sample to y4 = A + B u; the loop u = M x - k vt tanh(y4/vt) is solved by one Newton step from the last
  sample's slope (8 steps agree to -100 dB below 2 kHz); [7/6] Pade tanh. k = 18.39 r (the equal-cap ladder closes at
  k 18.39; the trapezoidal rule keeps that edge at every cutoff and rate). M = (1+k)^comp makes up half the passband's
  loss at the input; the output is centred so the passband is unity at r .6 (the median note). Two a-rate AudioParams,
  `cutoff` (Hz) and `res`. tap 1 = the hollow colour (below). Guards: non-finite input = silence; params clamped
  (10 Hz to .45 fs; res 0..1.3); non-finite state resets the block; states under 1e-20 flushed (no denormal carried);
  it ends itself (process() returns false) 0.25 s after its input goes quiet once it has heard one; 'dispose' stops it.
- `acidLadderContext(ctx)`: the module once per context (as cleanGuardContext); an offline context's startRendering
  waits for the module and for every voice that was built before it to have moved onto it.
- `acidLadderFor(vc)`, `acidLadderNode(ctx,cut0,res0,hollow)` (null, and the context marked failed, where the node
  cannot be built or has no params), `paramLog(v)`, `acidVoiceToLadder(V,LI)` (a voice built while the module loads
  plays the biquads and keeps the ladder's automation; it moves onto the ladder -- automation replayed, oscillator
  rewired past the biquads -- always in an offline render, live only before its first note sounds),
  `acidLadderFault(V,e)` (a processor that throws: reported through swallowed(), the context stops building ladders,
  the voice lets go so its next note is on the biquads).
- `trackMadeNode(ctx,node)`: a node made by its constructor (the AudioWorkletNode) is registered with the sweeper as the
  factories' nodes are. Untracked, it pinned the VCA it feeds, so every acid record would have left its VCA/drive/send
  wired under the deck's bass bus all night. Now the chain is swept when the oscillator ends (tested).
- `acidVoice`: the ladder when the module is in (no biquads made), else wave 1's biquad code path unchanged (plus the
  waiting log when the module is still loading). `head` = where the filter feeds (the drive or the VCA).
- `play303`: on a ladder voice, `cut.setTargetAtTime(c,t,.0015); cut.setTargetAtTime(flo,t+.006,dTau)` (the same squelch,
  on the one cutoff) and `res.setTargetAtTime(acidRes(<the same Q expression>),t,.004)`. The biquad writes are wave 1's,
  only on a voice that has biquads. Accents (+1.6 Q, the cutoff boost and charge), slides (no filter retrigger), the
  ACID RIDE (q x .8..2.4, cut x .7..1.6) and bassMove all reach the ladder through the same c and Q.
- `stopAcid`: marks the voice dead (a live waiting voice then stays on the biquads).
- `initAudio`: loads the ladder module with the guards' (only when ACID_FILTER.ladder).
- `LEVEL_CAL.bassLadder={"303":.994,"303 bp":.42}` (new key; applied inside the processor, before the drive).
  `LEVEL_CAL.bassBp["303"]` (1.437) is unchanged and still applied after the VCA on both paths.

The hollow colour (bp): mapped to a ladder variant rather than kept on the bandpass -- the review's listening record
(acid 31337001) is a bp record, and one acid record in four is. It is the same ladder tapped across its last stage,
y3 - y4 (the derivative of the lowpass: +6 dB/oct under the peak, -18 over it, the shape the bandpass into the lowpass
had); at the median note its peak stands 24.2 dB over its skirt at 100 Hz (the bandpass: 24.1); it is normalised by
0.6 of its peak's growth (table HT in the processor), so up to the scream it thins as the bandpass did (3.4 dB from the
median to the 95th percentile, static saw at 700 Hz) and then sings with the rest. `ACID_FILTER.hollow=false` gives
the bp colour back its bandpass (wave 1, to the sample) and keeps the ladder for the lowpass colour.

What turning it off restores: `ACID_FILTER.ladder=false` is wave 1's 303 to the sample -- checked on the voice and on
the acid record's whole first peak with the sample library (0 of 2,050,990 frames differ against base2); the module is
not even loaded. `ACID_FILTER.hollow=false`: wave 1's bp colour to the sample (bars 40-48 of the same bp record: 0 of
748,344 frames differ).

tools/ (tests-tools.patch):

- `tools/wa2.js`: the emulator runs the page's own worklet processors. `EMU.modules` (url -> source),
  `OfflineCtx._addModule` (evaluates the module at the context's rate with registerProcessor/AudioWorkletProcessor in
  scope, at once), `WorkletNode` (inputs per channel count, a-rate params as 1 or 128 values, port messages, dormancy
  like any node, false/throw = silent for good with onprocessorerror), `EMU.onWorklet` hook. The lane guards keep their
  PeakGuard model: wave 1's page renders identically through the old and the new emulator (a rhodes record, 8 bars,
  three guards running: 0 of 1,559,718 samples differ).
- `tools/lib/page.js`: a Blob built from strings keeps its text and `URL.createObjectURL` files it in `EMU.modules`.
- `tools/lib/levels.js`: `voices:[...]` (measure only the named variants) and `prelude` (code in the app's scope first).
- `tools/lib/voices.js`: the `acidLadder` lab (the 303 at Q 6..30 through the engine's voice, both colours, with the
  switch on and off, and whether the switch off equals a context with no AudioWorklet) and `take(..., noWorklet)`.

## Measurements, wave 1 -> this build

Frequency response (the processor at 500 Hz, 44.1 kHz; tests/ek):

| resonance | .3 | .5 | .6 | .7 | .8 | .9 | .95 |
|---|---|---|---|---|---|---|---|
| passband (dB) | +2.7 | +0.7 | 0.0 | -0.6 | -1.2 | -1.6 | -1.9 |
| peak over it (dB) | 3.0 | 7.9 | 10.7 | 13.9 | 18.1 | 24.8 | 31.1 |
| peak at (x cutoff) | .66 | .89 | .97 | 1.04 | 1.10 | 1.15 | 1.17 |

(the pair: passband 0 dB at every Q, peak Q + 2.1). Above the peak 20.7 dB/oct (1.6-3.2 kHz; 24.7 at 3.2-6.4), the
pair 27. Self-oscillation: at .98 it rings out at every cutoff (100 Hz-8 kHz) and rate; past 1 it sings at 1.183-1.200x
the cutoff, at a level set by the resonance alone (spread across cutoffs 100 Hz-8 kHz and 44.1/48/96 kHz: 0.01 dB at
1.05, 0.05 at 1.2). With a note under it, the scream at resonance 1.02 is about the median note's level and 6 dB over
it at 1.15 (the pair at the same Q: 5 over).

Through the engine's voice (C2, cutoff 600 Hz, no LFO; tests/sound/sx):

| Q (dB) | 6 | 12 | 18 | 24 | 30 |
|---|---|---|---|---|---|
| body, ladder (dB re Q 6) | 0.0 | -1.3 | -2.1 | -3.0 | -2.4 |
| body, wave 1 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| between harmonics, ladder (dB re on them) | -16.8 | -16.8 | -16.8 | -14.0 | 0.0 |
| between harmonics, wave 1 | -16.8 | -16.8 | -16.4 | -14.8 | -12.2 |
| hollow, between harmonics: ladder / wave 1 | -16.8/-16.8 | -16.8/-16.7 | -16.7/-16.1 | -12.9/-14.1 | +1.7/-11.4 |

The resonance the notes play (30 acid and braindance records through the scheduler, 18,364 retriggered notes, both
colours): median .60, 90th percentile .82, 95th .91; 5.5% of notes at .9 and over (screaming), 2.7% self-oscillating,
on 27 of 30 records (the ACID RIDE's last bars). The acid record 31337001's first peak: median .61, top 1.08.

Level plan (tools/lib/levels.js, 6000 records, 80 per variant): 303 -12.11 -> -12.07 LK, 303 bp -11.76 -> -11.85.
Record by record (the plan's 159 303 records, all of them driven): lowpass -12.18 -> -12.15 (-0.5..+0.4 dB), hollow
-11.76 -> -11.85 (-0.8..+0.5); before the drive (which sets its grit) +0.40 and +0.04 dB -- the drive sees what it
saw (the level lab's drive products: 303 -9.1 -> -9.0 dB). se-level-plan passes (bass: 20 variants within 1.5 dB).

A record (acid 31337001, bars 40-48, the ride's top, no samples): -13.30 -> -12.97 LUFS (+0.3: the top sings), peak
.765 -> .759; bars 32-48 with samples: -14.8 dBFS rms both, peak .765/.763. Per bar the 303's lane matches wave 1's
level within 0.2 dB until the ride's top (bar 45 +1.5, bar 46 +5.1 dB, its centroid 3.8 kHz against 2.7), and differs
from it by -4 to -11 dB per bar (level-matched; 0 dB at bars 45-46): an audibly different filter at the same level.

CPU (V8, 48 kHz, tests/ek): 7.2-7.5 microseconds a block with cutoff and resonance moving every sample (2.7-2.8 ms of
the audio thread a second -- one per deck while it plays a 303; the lane guard is 2.8-3.0 a block, four run all
night), 0.35 once its voice has gone (then it returns false and is gone 0.25 s later). One Newton step costs the same
as eight to -100 dB, the Pade tanh is 1e-8 of Math.tanh, two of three Math.tanh calls saved: 17.6 -> 7.2 us.

Auto-gain (tools/gain-fit.js's measurement, 12 303 records' first peaks at unity trim): +0.10 LU on average
(+0.03..+0.19). `AUTO_GAIN.bassModel["303"]` left at 1.95. For package E: the estimate is already 1.5 LU high on 303
records (measured - estimate: -1.59 wave 1, -1.48 this build); if E re-fits, fit on this build (0.1 LU apart).

Fingerprint: 0 fields moved on 424 records against /tmp/fpd/c490w1.json (no composition change; no stream draws).

## Tests

- `tests/ek-acid-ladder.js` (new, harness, ~10 s): 1 the processor -- frequency response at .3-.95 (passband falls,
  peak grows, near the cutoff), the slope, rings out below 1 and sings above it at the same level across cutoffs and
  44.1/48/96 kHz at 1.19x, the hollow tap's slopes and skirt, NaN/Infinity/garbage params/huge input finite, states
  flushed to zero on a long silence, ends itself 0.25 s after its input goes quiet (not before it has heard one),
  dispose; CPU per block. 2 the voice, with a mock worklet whose params are the strict mock's -- one ladder and no
  biquads, every call accepted (0 refused), the resonance through a ride (median .61, top 1.08), the hollow tap and
  hollow off, ladder off = wave 1's biquads writing exactly what a no-worklet context writes, the waiting voice moved
  onto the ladder before an offline render with a ready voice's automation, live after its first note it stays,
  module failure, a node without params, a processor error, and the sweep at the record's end. Fails on wave 1 (no
  ladder: "the engine has a 303 filter of its own" FAIL, exit 1).
- `tests/sound/sx-acid-ladder.js` (new, sound tier, ~90 s, under the lock; compares against ACID_FILTER.ladder off in
  the same build, so it holds whatever the rest of the mix does): the engine's voice (thinning, peak growth, singing at
  Q 30 and not at 12, the hollow colour too, switch off = no-worklet fallback to the sample), the 303 and 303 bp on the
  level plan within 0.3 dB of the switch off, and the acid record's ride top (the ladder built and run, clean, within
  1 LU). Fails on wave 1 (ENDLESS_HTML=base2: 5 checks).
- Run and passing on this build: ek, sx, ck-scan471-bass-kick, cu-cpu, ar-node-census, ab-sweeper,
  bq-only-heard-is-processed, br-one-owner-per-setting, av-bass-integration, co-scan471-instruments, ah-guards-report,
  bv-errors-are-seen, aa-suite-hygiene, cl-scan471-mix, bd-lifted-bass-keeps-its-sub, cc-scan-fixes-scheduler-dj;
  sound: sm-bass-low-end-holds (the 303's low end note to note 3.7 dB), sn-bass-move-heard (303 +11.1/-4.3 dB),
  se-level-plan, sa-renders-clean, sh-scan471-bass-kick, sj-scan471-instruments. No existing suite needed an update.
- ASCII 0, `</script` 3.

## The listening pair (out/ab/)

`acid-31337001-wave1.wav` and `acid-31337001-F2.wav`: acid 31337001 (130 bpm), bars 32-48 (29.5 s), the second half of
its first peak, with the sample library, as tools/render-song.js renders it (START=32 BARS=16). TC8:

`TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6MzEzMzcwMDEsInN0eWxlIjoiYWNpZCIsImNhbWVsb3QiOjUsImJwbSI6MTMwLCJlbmVyZ3kiOjd9LCJvcHRpb25zIjp7fSwicm9vbSI6eyJicmVhayI6InBlbmRpbmciLCJzcGVlY2giOiJwZW5kaW5nIiwidm94IjoicGVuZGluZyIsInNwb2tlbiI6InBlbmRpbmcifX0sInNvdXJjZXMiOnt9LCJjb3JwdXMiOiI3OGpzIn0=`

The record draws the hollow colour (bp), q 6.4, a drive of 1.0, the ACID RIDE. What to listen for: the same line at
the same loudness, but a different filter -- the squelch is rounder and the low notes of the line a little thinner as
the ride's resonance rises (wave 1's hollow line instead fades and whistles), the slope above the peak gentler (more
of the saw's edge), and in the last bars before the boundary at bar 48 (45-47) the filter starts to sing by itself: a
tone that sweeps down with each note's squelch, the scream. Wave 1 only whistles there.

## Proposed How-it-works paragraph (for the Bass section, after the 303 sentence)

"The 303's filter is a model of the real one: a diode ladder -- four filter stages coupled as the hardware's diodes and
capacitors are, its resonance fed back through a soft clip -- running in an audio worklet of its own. Turn the
resonance up and it behaves as the hardware does: the body of the note under the cutoff thins while the peak at the
cutoff grows, and past a point the filter starts to sing by itself, a tone that follows the squelch down each note.
A record's patch keeps its character -- its resonance is matched so the peak stands where it stood -- and only the
top of the ACID RIDE, the last bars before a boundary, takes it over the edge into the scream. The hollow colour is
the same ladder heard across its last stage. A browser that cannot run the worklet plays the 303 on the two filters
it had before."

## For the integrator

- Shared tables: only a new key, `LEVEL_CAL.bassLadder` (after bassBp). AUTO_GAIN untouched.
- If B or F1 touch `acidVoice`/`play303`/`stopAcid`: the biquad branches are wave 1's code verbatim; keep the
  `L`/`V.lad` lines. The per-note squelch is written in one place for both filters.
- tools/wa2.js now runs any processor the page registers from a string Blob (unless it is the guard, which keeps
  PeakGuard). A package that adds another worklet gets it run in the emulator as written.
- tests/cu-cpu.js installs a mock AudioWorkletNode without parameters: there the 303 falls back to the biquads (one
  hush, "a worklet node without its parameters"); no suite asserts the 303 there.
- Live, the module is loaded at initAudio; only a first record whose first 303 note is due before the module arrives
  (tens of ms at the start of a night) plays that record on the biquads. Offline renders (radio edit, Music Lab,
  tools) always wait for it.
- ECO keeps the ladder (one worklet per deck playing a 303, ~0.3% of a core at 48 kHz in V8).
- Not tested in a real browser here (no Chrome in this sandbox): the processor is plain AudioWorkletProcessor code
  with two a-rate params, run in the emulator from the page's own source. One listen in Chrome before release.
