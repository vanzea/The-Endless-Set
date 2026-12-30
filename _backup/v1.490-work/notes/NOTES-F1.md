# F1 -- voices (v1.490 wave 2): H15, S5, S7

Baseline: /tmp/v490/base2 (wave 1). Work: /tmp/v490/F1. Patches: `out/index.patch`, `out/tests-tools.patch`
(both checked to apply to base2 and reproduce F1). Listening pair: `out/ab/`.

## The switch

`VOICE_UPGRADES={hitShape, metalHats, piano, clap, perc, ensemble, drive}`, all ON, declared just before `playHat`.
Every new voice is calibrated by an entry of its own in `LEVEL_CAL`, read only while its switch is on, so turning a
switch off gives wave 1's voice at wave 1's level. **All seven off is wave 1 bit for bit**: the listening record's
bars 32-35 rendered with every switch off against base2, max |difference| 0.0 (and its lane energies over 12 bars
identical to 0.01 dB).

| switch | off restores |
|---|---|
| `hitShape` (H15) | every drum envelope ramps to its fixed floor (.001 / .0005 / .0001) |
| `metalHats` (S5) | white noise through one highpass; no hat bank is built at start |
| `piano` (S7) | 16 partials, no soundboard, wave 1's piano level |
| `clap` (S7) | three bursts 11 ms apart and a mono tail |
| `perc` (S7) | perc 1 a square through a bandpass |
| `ensemble` (S7) | two LFOs per chord starting at 0, lines at 0/180/0 degrees |
| `drive` (S7) | wave 1's ladder drive on moog and psy |

---

## H15 -- quieter drum hits ring longer (bug fix, `hitShape`)

**Cause, confirmed.** Each drum envelope ramps exponentially from its level to a fixed floor with velocity x fader x
motion multiplied in first, so a quieter hit falls fewer dB in the same time. Measured on the emulator, time to -20 dB
(energy decay from the peak), faders at their defaults, v .25 / .7 / 1:

| voice | wave 1 | F1 |
|---|---|---|
| closed hat | 25.9 / 20.9 / 19.3 ms | 20.9 at every velocity with the noise hat (H15 alone); metal hat 15.3 / 21.2 / 22.5 (S5: harder is longer on purpose) |
| open hat | 175.9 / 141.2 / 132.5 | 141.2 (noise); metal 106 / 146 / 163 |
| perc 1 | 44.9 / 35.0 / 32.6 | the same at every velocity (31.3 with the modal perc) |
| snare classic | 74.7 / 58.2 / 54.4 | 58.2 at every velocity |
| clap | 104.9 / 85.6 / 79.7 | the same at every velocity (118.6 with the new clap: its room) |

(The review's 18 / 24 ms for the hat: same finding, my EDC method reads 19.3 / 25.9.) The same pattern was in perc 2,
perc 3, the 909 handclap, the ride and the low tom; all are fixed by the same helper.

**What changed.** `hitEnd(v, ch, floor)`: the floor scales with the hit's level, so every hit has the shape that hit
has *as it was voiced*: at the plan's reference velocity (.7) and the lane's default fader (`MIX0[ch]`). This is the
review's "envelope at a fixed level, velocity in a gain behind it", without the extra node. Used in playHat (noise
and metal), playClap and playClapHands, playPerc (body and stick), playSnare909, playHClap909, playPerc2 (all ramping
modes), playPerc3 (all ramping modes), playRide909, playLowTom.

**Why the default fader and not unity.** First built against the fader at unity (where the level plan measures): the
lanes' default faders are under 1 (perc 2 .47, perc .65), so every hit of the night got shorter than wave 1's --
-0.4 to -1.3 dB of percussion lane energy on a tech house peak. Against the voiced fader, the typical hit (v .7, default
fader) is wave 1's to the sample; only ghosts, accents, fader moves and level moves stop changing the length.

**In the mix** (the listening record, 12 bars of its peak, true lane energy, H15 alone): hats -0.50 dB, open hat -0.44,
clap -0.27, snare -0.24, perc -0.56, perc 2 -0.69, perc 3 -0.43. That is the fix itself: hits played softer than v .7
(offbeats, ghosts, rolls, a "hats step back" move) no longer ring long. Peaks are unchanged.

**Level plan.** The lab measures at unity fader, so it now hears the voiced-fader shape: closed hat -35.33 LK (wave 1
-35.42), open -25.92 (-26.01), clap -38.33 (-38.41), perc -35.42 (-35.79), perc 2 modes -35.8..-34.8, all within the
plan's 1.5 dB; `se-level-plan` passes. No recalibration (recalibrating would move the default mix again).

**Test.** `tests/eh-hit-shape.js` (fails on base2: 8 checks). Every exponential fall covers the same dB at v 1 and v .25
in 24 drum voices/modes; no quieter hit rings longer; a fader of .45 vs 1 falls as far; at v .7 and default faders every
floor is .001 / .0005 / .0001; off restores the fixed floor.

**How it works (proposed).** *Every drum hit has one shape, whatever its level: a soft ghost note decays as quickly as an
accent (it used to ring longer, the opposite of a drum), and the faders and the level moves only turn a hit up or down.*

---

## S5 -- hats from noise to metal (`metalHats`)

**Cause, confirmed.** playHat: white noise through one highpass. Centroid 13.6 kHz (hp 8.2k) / 13.8 kHz (mean over the
producers' 7, 8.5, 10.4 kHz), 40-42% of the energy above 15 kHz; the kit library's 117 hat one-shots: 7.3 kHz median
(mean 7.3), 0.4% median (mean 1.4%) above 15 kHz. (Review: 14.4 / 39% against 7.5 / 1%.)

**What changed.**
- `hatBank()` / `hatBankRender(sr)`: the TR-808's six squares (205.3, 304.4, 369.6, 522.7, 540, 800 Hz, polyBLEP
  band-limited), white noise at 20% of the source energy (22-37% of the band's, 29% at 8.5 kHz), highpassed at 3 kHz
  (x2) and lowpassed at 14 kHz; four round-robin takes of 1.15 s with their own phases and noise (own mulberry32 seeds;
  0.77 MB at 44.1 kHz, 0.84 at 48), 30-60 ms of arithmetic once. Built in `initAudio` for the live context; an offline
  context (renders, resampler, labs) builds it inline; a live hit that finds none (another rate after a device switch)
  plays the noise hat while the bank is built in the next task -- never on the scheduler tick.
- `playHatMetal`: one buffer source (the take drawn with the one RND draw `nb()` took) through a bandpass at the
  producer's hat frequency `vc.hp` (open hat `hp-1700`, as before), Q 1, and a highpass at 0.7 of it, then the envelope
  (H15 shape, `LEVEL_CAL.metalHat`). The touch: band x (v/.7)^0.2 (+7% at v 1, -19% at v .25), decay x (v/.7)^0.3
  (+11% / -27%). The hat level move stays a level: stepDrums hands `mvHG` in as `hatV.mvG` and the touch is read
  without it. Choke handle, `_env`, pan, sends and meter as the noise hat's. The hatFilter motion moves the band.
- ECO: the band alone (no highpass, no send): the noise hat's four nodes; its level matched (`eco:.824`).

**Before / after** (`tests/sound/sv-metal-hats.js`, v .7, means over 7 / 8.5 / 10.4 kHz):

| | wave 1 | F1 | kit hats |
|---|---|---|---|
| closed hat centroid / >15 kHz | 13.8 kHz / 42% | **8.7 kHz / 0.7%** | 7.3 / 0.4% |
| open hat | 13.1 kHz / 37% | **7.3 kHz / 0.3%** | |
| open hat 6-12 kHz flatness (noise ~.56) | .54 | .28 (lines, not air) | |
| velocity .25 / .7 / 1: centroid | 13.8 flat | 7.7 / 8.7 / 9.0 kHz | |
| velocity .25 / .7 / 1: to -20 dB | 25.1 / 20.5 / 18.9 ms | 15.3 / 20.8 / 22.6 ms | |

In the listening record's mix: energy above 15 kHz -28.5 -> -32.3 dB of the mix; 2.5-6 kHz +1.4 dB; level -0.1 dB.

**Level plan.** `LEVEL_CAL.metalHat {ch:3.68, oh:3.61, eco:.824}`: closed -35.35 vs the noise hat's -35.33, open -25.92
vs -25.92, ECO within 0.1 dB (24-record means). The perc lanes and the kit lanes are held to the measured closed/open
hat, which did not move; re-checked with `se-level-plan` (passes). Note for the ear: at equal LK (K-weighting is flat
above 2 kHz) the metal hat carries about 2.5 dB more A-weighted energy than the noise hat, because its energy sits
where hearing is most sensitive -- as the kit's hats (held to the same LK) always did.

**CPU.** Per hit: 5 nodes + send (noise hat 4 + send); ECO 4, no send. `ar-node-census` 182.3 nodes/s for the whole
package vs 153.7 on base2 (tripwire 260).

**Tests.** `tests/ei-metal-hats.js` (graph; fails on base2: 11 checks), `tests/sound/sv-metal-hats.js` (fails on base2: 6).

**How it works (proposed).** *The hats are built the way the TR-808 builds its: six square oscillators at fixed,
unrelated pitches, whose overtones crowd the top of the spectrum into a metallic cluster, with a little noise for air.
They are rendered once when the audio starts, in four takes that rotate, and every hit plays one through a band at the
producer's hat frequency: a harder hit is brighter and rings longer, a softer one darker and shorter.*

---

## S7 -- smaller voice upgrades

### Piano (`piano`)
**Cause.** `pianoRender` capped partials at min(16, 9500/f0): a C2's last partial at about 1 kHz; no body.
**Change.** min(60, .45 sr/f0); a soundboard (`PIANO_BODY`: 92, 138, 205, 297, 430, 610 Hz, 22-70 ms, struck with the
hammer, louder from the hard hammer and low notes, 0.8 ms onset): 15-22 dB under the note in its first 60 ms (C2
-16.9 / -15.8 soft/hard, C4 -20.5 / -19.7, C5 -22.4 / -21.6). Level: each note is peak-normalised and the new content
raises the peak, so `LEVEL_CAL.pianoBody [1.03, 1.022]` (soft, hard).
**Measured** (`sw-voice-upgrades`): a hard low chord (C2 G2 C3 E3, v 1) above 2 kHz -27.7 -> -22.0 dB of its energy;
the board's 205 Hz mode under a C6 -41.9 -> -30.3 dB against the note; the plan chord at v .7 and 1 within 0.05 dB.
**Lab caveat for the integrator:** the level lab and the chord lab play the piano's *live stab fallback* on their
first take (pianoBuffer returns null until the note is rendered off the tick; those labs do not set RENDER.on), so the
plan's piano row reads the fallback, before and after; my piano measurements set RENDER.on.
**How it works (proposed).** *The piano keeps up to sixty overtones, so a hard low chord gets its brightness, and its
soundboard answers every strike with a short low thump.*

### Clap (`clap`)
**Change.** `playClapHands`: four hands 8.5-13.5 ms apart (jitter per hit from its time), the earlier ones softer, each
12-16 ms; a room of 150-250 ms (longer the lower the record's `vc.f`), in two independent noises merged left and right
(the right is the next bank buffer, 0.3 s in -- two draws from the bank were the same buffer 1 time in 8, 1 in 4 on
LITE, which made the room mono; caught by the lab). ECO: three hands and a mono room. `LEVEL_CAL.clap {hands:.918,
eco:1.067}`: -38.37 LK vs the old clap's -38.33 (wave 1 -38.41).
**Measured:** 4 hands (wave 1 3); room to -30 dB 140 ms (99); left/right correlation .03 (1.00). In the record every
clap's energy is within 0.3 dB of wave 1's. **Caveat:** the song lab's `lane:` stats average over the samples where a
lane is *active*, so a longer room reads ~1.3 dB lower there with the same energy over time -- checked hit by hit.
**How it works (proposed).** *The clap is four hands not quite together -- a few milliseconds apart, never twice the
same -- and a short, wide room after them.*

### Perc 1 (`perc`)
**Change.** Three sines at 1 : 2.76 : 5.4 (a free bar's modes; two in ECO), decays x1 / x.45 / x.22 of the record's,
weighted .35-1 by where each falls in the record's old bandpass (same draws), the strongest at the hit's level (so
`ai-perc2`'s velocity design reads as before: -0.7 dB), the knock kept; the stick unchanged. `LEVEL_CAL.perc.modal .714`
for the body, the stick on the old 4.144: -35.43 vs -35.42 (ECO -35.93 vs -36.05).
**Measured:** the second mode against the square's third harmonic +21.3 dB (wave 1 -22.8).
**How it works (proposed).** *Percussion 1 rings like a struck piece of wood -- three modes at 1, 2.76 and 5.4 times its
note, the high ones dying first -- where it was a buzzing square through a filter.*

### Ensemble (`ensemble`)
**Change.** `freeLfo`: each of the three lines has its own slow (.62 Hz) and fast (5.8 Hz) LFO, a PeriodicWave whose
phase is where one LFO running since the context began would be at the chord's start (64 phases cached per context),
the lines 120 degrees apart; depths and delays as before. Six oscillators a chord instead of two; ECO unchanged (dry).
ensembleFx serves the strings, warm and air engines (the "ensemble" engine's own pad is its stack).
**Measured:** levels averaged over 6 start times x 8 records: held 0.6-2 s within 0.15 dB, momentary max within 0.33 dB
(strings -19.80 -> -19.74, warm -20.80 -> -20.95, air -20.50 -> -20.43) -- no recalibration. The lab's single start time
reads up to +/-0.6 dB (phase), inside the plan.
**How it works (proposed).** *The string machine's chorus runs all the time, its three lines a third of a cycle apart,
so every chord joins it where it is instead of starting it again.*

### Moog drive (`drive`)
**Cause, measured.** voiceDrive after the ladder. Worst / median products against the note over the first eight records
of a style that draw the model with a drive (the lab line, `sw-voice-upgrades`): moog tech house -7.6 / -10.7 dB,
uplifting trance -9.4 / -11.5, EBM -11.0 / -13.7; psy psytrance -8.5 / -12.8. (Acid's 303 -7.1 worst; reese on emotive
breaks -13.5; filter house's moog -12.4.)
**Change, conservative -- I could not listen.** `BASS_DRIVE_EASE {moog:.5, psy:.6}`: the note into the curve at x.5 / x.6,
the level made up after it by `LEVEL_CAL.bassEase {moog 1.364, moogBp 1.532, psy 1.145, psyBp 1.303}` (the eased curve
squashes less: +2.9 / +1.9 / +3.3 / +2.1 dB before the make-up). The sub under the moog is not driven and keeps its own.
**After:** moog -11.4 / -17.0 (tech house), -13.1 / -16.5 (uplifting trance), -17.9 / -21.4 (EBM); psy -10.3 / -15.5.
psy stops at x.6: at x.5 its hollow colour's resonant peaks pass full scale after the make-up (+0.5 dBFS). Plan: moog
-13.50 vs -13.59, moog bp -13.62 vs -13.74, psy -24.64 vs -24.63, psy bp -24.72 vs -24.73; loudest peaks at the
reference velocity psy bp -0.3, moog bp -0.5 dBFS. **Not eased:** the 303 (acidVoice -- F2's filter work), the reese,
the motif (its "products" are its wavefolder, i.e. its sound).
**How it works (proposed).** *The moog and psy basses drive their filters more gently: on the hardest records their
distortion now sits 10-13 dB under the note, where it was 8-9.*

---

## Tests

New (all fail on base2, pass here):
- `tests/eh-hit-shape.js` (H15) -- 8 checks fail on base2
- `tests/ei-metal-hats.js` (S5, graph) -- 11
- `tests/ej-voice-upgrades.js` (S7, graph: clap, perc 1, ensemble LFOs, the drive's trim/make-up) -- 18
- `tests/sound/sv-metal-hats.js` (S5, sound) -- 6 (`ENDLESS_HTML=<base2>/index.html`)
- `tests/sound/sw-voice-upgrades.js` (S7, sound: clap, perc 1, piano, drive) -- 9
- `tools/lib/voices.js`: new lab entries `hats`, `clap`, `perc1`, `piano`, `drive` (each rendered with its switch on
  and off; a build without the switch reads the same twice).

Updated: `tests/bi-chord-pad-voices.js` check 5 ("one vibrato for the section" counted the ensemble's single fast LFO;
it is one per line now: 1 + 3 when the switch is on, 1 + 1 off).

Run and passing: aj-kit-choke, ai-perc2, bh-perc2-voices, bi-chord-pad-voices, cf-poly-stab, co-scan471-instruments,
cb-scan-fixes-voices-mix, cu-cpu, ar-node-census, f-eco-pad-path, bq-only-heard-is-processed, dh-level-moves-reach,
cy-open-hat-off-beat, dl-style-fills, m-render-and-libraries, aa-suite-hygiene, af-segment-motion, bk-groove-filter-ride,
bs-every-asked-mode-exists, bv-errors-are-seen, cc-scan-fixes-scheduler-dj, cd-dub-techno-thinned, ci-scan471-phrase,
cn-scan471-transitions, cs-backspin, dn-one-swing-grid, t-planner-drums, ad-no-thrown-steps (HARNESS_STRICT=report: only
the known deckSleep refusals), a-start-button, s-opening-screen, bt-muted-is-silent, ab-sweeper, at-tap-loss,
h-lane-gating; sound: se-level-plan (alone), sa-renders-clean, sb-rhodes-no-fuzz, sj-scan471-instruments,
sp-level-moves-heard, sn-bass-move-heard, sm-bass-low-end-holds, sh-scan471-bass-kick, and the two new ones.
ASCII check 0; `</script` count 3.

**Fingerprint:** no field moved on 424 records against /tmp/fpd/c490w1.json -- nothing here composes.

## For the integrator

- New: `VOICE_UPGRADES`, `hitEnd`, `HAT_808`/`HAT_NOISE`/`HAT_BANK`/`hatBank`/`hatBankRender`/`playHatMetal`,
  `playClapHands`, `PERC_MODES`, `LFO_WAVES`/`freeLfo`, `PIANO_BODY`/`PIANO_BODY_LVL`, `BASS_DRIVE_EASE`;
  `LEVEL_CAL` keys `metalHat`, `clap`, `pianoBody`, `bassEase`, `perc.modal` (only mine touched).
- Scheduler: one line in stepDrums (`hatV0`/`hatV` with `mvG`); `initAudio` builds the hat bank.
- No composer change, no main-stream draw. Per-hit RND: the metal hat takes the one draw `nb()` took; the new clap draws
  `nb()` five times (wave 1 three), so a voice after it in the same step picks another noise buffer (sound-equivalent).
- F2 (303 filter): the 303's drive in acidVoice is not eased (worst -7.1 dB on acid). If F2 keeps voiceDrive there, the
  same two lines (trim by `BASS_DRIVE_EASE`, make-up from `LEVEL_CAL.bassEase`) would apply, measured again.
- E (mix and master, S1): bus saturation changes how the bass drive's products show in the mix; my numbers are at the
  voice. B (H18, a rotor per deck): independent of `freeLfo`, though the same idea could serve both later.
- Measurement caveats found on the way (pre-existing, not changed): the level/chord labs measure the piano's live stab on
  their first take; the song lab's `lane:` stats average over a lane's active samples, not over time.

## Listening pair

`out/ab/th1937619152-wave1.wav` and `out/ab/th1937619152-F1.wav` -- tech house, 125 BPM, seed 1937619152, the first peak
(bars 32-43, 12 bars, 25 s with the tail), rendered with `tools/render-song.js` (START=32 BARS=12, ROOT for samples; this record
draws no kit, so its hats are the synth hats). TC8:

`TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxOTM3NjE5MTUyLCJzdHlsZSI6InRlY2ggaG91c2UiLCJicG0iOjEyNSwiY2FtZWxvdCI6OCwiZW5lcmd5Ijo2LCJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MH0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fSwic291cmNlcyI6e30sImNvcnB1cyI6Ijc4anMifQ`

Listen for: the closed hats -- a tight metallic "tick" with a faint pitched shimmer where there was a hiss, the downbeat
accents a little brighter and longer, the off-beats softer and shorter; the open hats on the off-beat fuller and darker,
metal rather than air; the clap as several hands with a short wide room; perc 1 as a woody knock; the moog bass (drive
1.01 on this record) with less fizz on its top. Everything else is the same record, sample for sample.
