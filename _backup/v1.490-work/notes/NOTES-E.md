# Package E: mix and master (v1.490 wave 2)

Items: S1 (bus saturation), S2 (bass against the kick), S3 (the auto-gain), S4 (the stereo field), H22 (oversampling
latency). Baseline: /tmp/v490/base2 ("wave 1"). Every sound change is ON by default behind a named switch.

## Headline numbers

| What | Wave 1 | E |
|---|---|---|
| Distortion products at 500 Hz-2 kHz, under the music (8 review records, with the kit) | 7.5-15.2 dB | 12.4-24.7 dB (6-10 dB lower; hard techno's distortion arc left as it is) |
| True peak, 54-style survey (first peaks, with the kit) | worst -0.25 dBTP, 2 records over -1 | worst -1.61 dBTP, none over -1 |
| Latency of the five mastering chains | 0 / 128 / 192 / 128 / 0 frames | 192 on every chain; 448 on every deck path |
| ECO toggled while music plays | 11 shapers flip live, 768 frames (17 ms) jump | nothing flips; the change waits for a silence |
| Bass over kick, the seven deep and tech styles (one survey record each) | +2.7 to +8.6 dB (tech house -1.5) | 2-3 dB lower each (deep minimal +3.7 -> +0.7) |
| First-peak loudness spread over the survey | 6.7 LU (SD 1.27, IQR 1.89) | 5.9 LU (SD 1.20, IQR 1.33) |
| Auto-gain error, 108 records at their trims | 1.30 LU rms (wave 1's constants) | 1.10 LU; 1.20 with a style left out |
| Dry pad, left/right correlation and mono fold (5 records) | 0.11-0.37; -1.6 to -2.5 dB | 0.58-0.76; -0.6 to -1.0 dB |
| Side under 150 Hz in an echo throw (progressive rave peak) | 4-9 dB under the mid | 31-35 dB under |

Loudness over the survey moved a median +0.37 LU (mean +0.30). By chain: punch +0.89, dense +0.57, airy +0.40,
glue +0.21, clean -0.18. The median first peak is -11.35 LUFS, against wave 1's -11.78 and a target of -11.55.

## Files

- /tmp/v490/E/out/index.patch, /tmp/v490/E/out/tests-tools.patch
- /tmp/v490/E/out/ab/ : tech-house-506952891-wave1.wav, tech-house-506952891-E.wav,
  deep-minimal-1013905003-wave1.wav, deep-minimal-1013905003-E.wav (12 bars each, with the kit)
- New suites: tests/ee-oversample-latency.js, tests/ef-bass-under-kick.js, tests/eg-mix-and-field.js,
  tests/sound/st-bus-clean.js, tests/sound/su-stereo-and-bass.js
- Updated: tests/sound/se-level-plan.js (check 4), tools/gain-fit.js, tools/wa2.js

---

## S1. The bus saturation

**Cause, as found in wave 1.** Mostly confirms the review. I rendered the first peaks of the review's eight records
(with the kit) twice: as they play, and with the bus shapers replaced by their small-signal lines. Then I took the
level-matched difference.

- At 500 Hz-2 kHz the products sat this far under the music:
  - punch: 7.5 dB (tech house), 16.1 (amapiano);
  - dense: 10.5 (deep minimal), 12.4 (acid);
  - glue: 11.3 (progressive house; hard techno also 11.3, from its distortion arc);
  - clean: 13 (dub techno), 15.2 (afro house).
- By stage:
  - the producer's chain was the largest (punch clip 10.2 dB under on tech house, dense saturator 11.1 on deep
    minimal);
  - the transformer next, 15-20 on every record;
  - the deck saturator 22-27 (14.6 on hard techno, whose distortion arc is meant);
  - SATURATE 38-46;
  - the clip guard nothing.
- The transformer was the de-facto limiter behind the finisher's +10.5 dB of make-up: the peaks it flattened kept the
  output under -1.2 dBTP.
- Correction to the review's "no true-peak overs (worst -1.2 dBTP)": wave 1 has overs. The 54-style survey's worst was
  -0.25 dBTP (progressive house), and 2 records were over -1.

**What changed.** All of it is behind `BUS_CLEAN={decks:true, master:true}` and `BUS_CLEAN_SET={deckDb:-6, xfDrive:.5,
ceiling:.86}`.

- *Decks (BUS_CLEAN.decks).*
  - The deck saturator (mxSat) and the glue, punch and dense shapers are driven 6 dB less, through `busDrive()`.
  - Each keeps its small-signal level. The topologies already take their curve's own gain back (tanh(q)/q).
  - For mxSat, `busSatLevel(q)` gives back what the lower drive loses, on mxSatOut at the load (applyMfx).
  - Untouched, because they are effects: the distortion arc (mfxRide), the drive throws and the rumble.
- *Master (BUS_CLEAN.master).*
  - The transformer is driven half as hard: the curve reads x/D and its output is scaled by D, with D = 2. Its
    small-signal gain is the same, and full scale comes out at 0.997 instead of 0.770.
  - A true-peak lookahead limiter (`masterGuard`) sits between masterOut (the volume) and the clip guard, with its
    ceiling at .86 into the clip guard.
  - The limiter is `cleanBusGuard(ceiling,{truePeak:true})`, a new worklet processor `EndlessTruePeakGuard`
    ('endless-truepeak-guard-1490'). It is the lane guard's limiter (6 ms lookahead, 0.4 ms attack, 40 ms hold,
    350 ms release) with a 4x windowed-sinc interpolator, 24 taps a phase, so it also holds the peaks between samples.
  - I tried smaller interpolators first:
    - a sample-peak limiter in the same place let bright records ride 0.7-1.2 dB over;
    - an 8-tap interpolator missed a trance record's overshoot;
    - a 16-tap one caught three quarters of it.
- *What off restores.* Turning both off gives the v1.489 drives, transformer curve and wiring, to the bit.
  - With every E switch off (and the trim recomputed), a punch record renders bit-identical to wave 1.
  - A clean record differs by at most 6e-8 (-142 dB), from the H22 identity stage.
  - BUS_CLEAN.master is read when the graph is built (initAudio), so set it before START. BUS_CLEAN.decks is read at
    each load.

**Measurements (wave 1 -> E).**

*The eight review records, with the kit, at their first peaks:*

| Record | Chain | Products, 500 Hz-2 kHz | Loudness | True peak |
|---|---|---|---|---|
| tech house 506952891 | punch | -7.5 -> -15.6 dB | +1.10 LU | -2.59 -> -1.65 dBTP |
| amapiano | punch | -16.1 -> -22.1 | +0.28 | -> -1.61 |
| deep minimal 1013905003 | dense | -10.5 -> -20.4 | +0.87 | -> -1.67 |
| acid | dense | -12.4 -> -22.8 | +0.15 | -> -1.66 |
| hard techno (distortion arc) | glue | -11.3 -> -12.4 | +0.53 | -> -1.67 |
| progressive house | glue | -11.3 -> -20.8 | -0.46 | -> -1.61 |
| dub techno | clean | -13 -> -21.9 | -1.02 | -> -1.66 |
| afro house | clean | -15.2 -> -24.7 | -0.58 | -> -1.63 |

On wave 1 these eight peaked between -1.2 and -3.2 dBTP.

*The 54-style survey (sv/w1 -> sv/e3):*
- The true peak's worst moved from -0.25 to -1.61 dBTP.
- Loudness moved a median +0.37 LU, and the peak-to-loudness ratio rose a median 0.45 dB: fewer peaks are flattened.
- The output limiter's deepest gain reduction per record: median -1.0 dB. 26 records go beyond 1 dB, 7 beyond 2 dB,
  and the deepest is -3.5 dB (electronica, airy). The clip guard is idle.

**Not done.**
- The review's other deck option: shape only above ~120 Hz and add the sub back clean. Measured worse on the tech house
  record: products -5.3 dB under the music, against -7.9 for the drive cut at the same stage.
- SATURATE and the clip guard are left as they were: they added nothing measurable.

**Tests.**
- tests/sound/st-bus-clean.js: two records, as they play and linearised.
  - The products at 500 Hz-2 kHz must be at least 14 dB under the music. E: 20.2 and 19.4 dB under; wave 1: 10.4 and
    9.9.
  - The true peak must stay under -1 dBTP. E: -1.66 and -1.67.
  - The limiter may do at most 3 dB of work. E: 0.94 and 0.53.
  - On wave 1 the products check fails and there is no limiter.
- tests/eg-mix-and-field.js checks 1-3:
  - the transformer's small-signal gain is the same, and its full-scale output 0.997 against 0.770;
  - masterOut feeds the limiter and the limiter feeds the clip;
  - on a tone peaking between the samples, the limiter holds -1.44 dBTP at a -1.31 dB ceiling, while the lane guard
    reaches 0.00;
  - punch q 2.40 -> 1.2, with make-up tanh(q)/q;
  - mxSat q 1.07 -> 0.54, small-signal level 1.355 against 1.357.
- tests/sound/se-level-plan.js, check 4 (updated): it now skips the output limiter (a guard labelled initAudio). It
  holds the lane guards idle, and the output limiter is the master's, not a lane's.

**Proposed How-it-works text** (replaces the second sentence of "The mastering chain"):
> ...a slow 2:1 VCA glue compressor with a 30 ms attack, a DC-corrected asymmetric transformer stage for gentle even
> harmonics, driven gently enough that it colours the peaks rather than flattening them, then the MASTER volume, then
> a true-peak limiter that looks 6 ms ahead and turns the loudest moments down by a decibel or two -- including the
> peaks that fall between the samples, which a converter or an MP3 encoder would otherwise clip -- and last a
> 4x-oversampled soft-clip guard that now has nothing to do. Every shaper on a deck is driven 6 dB less than it was,
> its level kept: the producer's chain still decides how the peaks behave, but it no longer grinds the kick and the
> sub into the mids.

---

## H22. Oversampling latency

**Cause, as found in wave 1.** The topology part is confirmed; the ECO part is corrected.

- *Topologies.* Each chain plugged in alone delays clean 0, glue 128, punch 192, dense 128 and airy 0 frames (Chrome's
  measured latencies: 2x = 128, 4x = 192). From the lane buses to fx.in, a deck takes 256, 384 or 448 frames depending
  on the chain. A punch record blending with a clean one comes out 4.4 ms late.
- *ECO.*
  - setEco flipped 11 bus shapers live: SATURATE, the transformer and the clip guard on the master, and mxSat, the
    drive's two legs and the rumble's drive on each deck.
  - Five of them are in series on a lane's way out: 128+128+192+128+192 = 768 frames, a 17.4 ms jump. The review's
    "~11 ms" is the master's three alone (512 frames).
  - The mastering shapers were never re-set at all. They kept whatever OS() gave them when the deck was built, so a
    deck built in ECO kept "none" on its mastering chain for the night (and vice versa).

**What changed.** H22 is a bug fix, so it has no switch.

- *One table.* `BUS_OS` holds every bus shaper's factor: on the deck, mxSat, dws, dwsDryOs and rSat at 2x, and
  mdGlueSat, mdPunchClip, mdDenseSat, mdCleanOs and mdAirOs at 4x; on the master, sat at 4x, xf at 2x and clip at 4x.
  Every creation site reads it.
- *The five chains are equal* (`deckMastering`). Every chain passes exactly one 4x stage:
  - punch its clip;
  - glue and dense their shapers, now 4x instead of 2x (same curves, less aliasing);
  - clean and airy a new identity stage, `mdOsId()`: OS_IDENTITY behind a 1/4 trim, the trick the drive's dry leg
    already uses.
  - The identity stages are exported as mdCleanOs and mdAirOs.
- *Oversampling changes only where nothing sounds.*
  - `busOversample(eco)` sets all 21 bus shapers (3 on the master, 9 on each deck).
  - `busOversampleIfSilent()` applies it only when no deck is playing.
  - setEco calls it instead of flipping shapers live, and logs " (the bus oversampling follows at the next silence)"
    when it has to wait.
  - loadDeckBody calls it first.
  - ECO's other savings (every new note's OS, the halls, the widener, the visuals) still apply at once.

**Measurements.**
- Every chain is 192 frames, and every deck path from pump and dry to fx.in is 448 frames, whichever chain plays.
- setEco while a deck plays changes none of the 21 shapers. Wave 1 changes 11 at once.

**Tests.** tests/ee-oversample-latency.js walks the graph with Chrome's latencies. The emulator ignores oversampling.

1. Each chain plugged in alone has one latency on every path, and the five agree.
2. The whole deck has one latency at every chain.
3. setEco(true) while decks[0] plays changes none of the 21 bus shapers.
4. A loadDeckBody with nothing playing applies "none" to both decks and the master, and setEco(false) puts every
   factor back.
5. The identity stages are unity to +/-3.9.

On wave 1, 6 of these checks fail.

**To check in Chrome** (the emulator cannot):
- the real latencies of the five chains and of a whole deck (expect 192 and 448 frames);
- the CPU of glue and dense at 4x, and of the two identity stages;
- **auto-ECO mid-night.** In a continuous set a deck is always playing when the next one loads, so a mid-night
  auto-ECO no longer sheds the bus shapers' oversampling until the music stops. Everything else in ECO still applies
  at once. If that part of ECO matters for CPU, the alternative is to switch the loading (silent) deck at its load
  and the master at the next silence. That costs one blend where the decks differ by up to 448 frames (a flam), so I
  did not do it;
- the master limiter adds 6 ms of lookahead to the output. The app has no output-latency compensation, so check MIDI
  clock out against the audio.

**Proposed How-it-works text** (added to "Shapers colour, they do not lift"):
> An oversampled shaper delays what it shapes, so every mastering chain now passes exactly one stage at the same
> oversampling -- the chains without a shaper pass one that changes nothing -- and a punch record blending with a
> clean one no longer arrives 4 ms late. ECO changes the shapers' oversampling only while nothing plays, because
> changing it under the music shifts the whole mix by 17 ms.

---

## S2. The bass against the kick

**Cause, as found in wave 1.** Confirmed, with corrected counts.

- Over the survey (one record per style, the lanes' rms at the first peak), the bass lane plays louder than the kick
  in 47 of 53 styles, median +3.7 dB. The review had 43 of 52 and +3.3.
- Four records each:
  - deep and tech styles: micro house +7.7, minimal 909 +5.5, dub techno +4.8, deep minimal +4.5, tech house +3.8,
    deep house +3.1, hypnotic techno +2.6, progressive house -0.3;
  - for comparison, styles whose bass leads: acid's 303 +5.7, dubstep's wub +5.4.
- In deep minimal, dub techno and hypnotic techno, everything under 100 Hz stood 12.2-12.9 dB over everything above
  it.

**What changed.**

- *The amount is a registry field.* The profile's `bassUnderKick` (dB) is set for seven styles:
  - deep minimal, dub techno, minimal 909 and micro house: -3;
  - tech house: -2.5;
  - deep house and hypnotic techno: -2.
- It is merged in from `STYLE_BASS_UNDER_KICK_DATA`, the way the far-field and pad facets are, and read from the
  record's own profile snapshot (`t.rules.profile`, falling back to STYLES) by `styleBassMix(tr)`.
- No style whose bass is its lead takes it: the 303, the wub and reese, bassline, the breaks and drum & bass, the
  electro and EBM lines, UK garage, the log drum.
- I left out rominimal, hard techno, lo-fi house and afro house, because the review named the deep and tech styles.
  Their bass also plays over the kick (4.5-7.2 dB, four records each), so they are candidates for the same field if
  listening says so. Each would be one entry.
- *Where the lane's level is set.* deckDrumGroup builds two gains after the voice:
  - `bassLvl`, in front of bassHP (the split's way in);
  - `bassLvlF`, in front of fastIn (the plain way in).
- bassOutFor and both playSubLayer calls route through them. setLowEnd sets both to styleBassMix(tr) at the load.
- The voice itself is untouched, so the level plan and the voice's velocity-shaped tone are the same.
- The auto-gain's bass term adds 20 log10 of the same gain, so the trim knows the bass is quieter.
- *What off restores.* `BASS_UNDER_KICK.on=false` gives unity gains, the v1.489 bass. It is read at each load and at
  commission (the trim).

**Measurements (survey, one record each, wave 1 -> E).**

| Style | Bass over kick | Under 100 Hz over the rest |
|---|---|---|
| dub techno | +4.9 -> +1.9 dB | 8.8 -> 7.5 dB |
| deep minimal | +3.7 -> +0.7 | 13.6 -> 13.0 |
| minimal 909 | +5.5 -> +2.5 | 10.0 -> 8.4 |
| micro house | +8.6 -> +5.6 | 10.5 -> 9.1 |
| hypnotic techno | +2.7 -> +0.7 | 13.8 -> 14.0 |
| deep house | +4.0 -> +2.0 | 0.9 -> 1.1 |
| tech house | -1.5 -> -4.0 | 1.2 -> -0.2 |

- The survey's tech house record (a moog bass) was already under its kick. The four review tech house records
  averaged +3.8.
- Over all styles the median bass-over-kick moved from +3.7 to +3.0 dB.
- On a deep minimal peak, the lane gain measures exactly -3.00 dB against the voice.

**Tests.**
- tests/ef-bass-under-kick.js:
  - the registry gives the seven 2-3 dB, and none of the lead-bass styles any;
  - setLowEnd sets deep minimal to -3.00 dB on both gains and acid to unity;
  - bassOutFor goes bassLvlF -> fastIn and bassLvl -> bassHP;
  - the auto-gain's low term is 2.87 against 4.24 with the switch off, and off gives unity.
  - On wave 1, 7 checks fail.
- tests/sound/su-stereo-and-bass.js check 3: a deep minimal peak's bass after its lane gain sits 3 dB lower against
  its kick than the voice does (3.6 -> 0.6 dB over the kick, -3.00). It fails on wave 1.

**Proposed How-it-works text** (new paragraph after "Who owns the bottom"):
> **The kick leads where the style says so.** In the deep and tech styles -- deep minimal, dub techno, minimal 909,
> micro house, tech house, deep house, hypnotic techno -- the bass sits 2 to 3 dB under where its voice plays it, at
> the deck, so the kick is the record's pulse and the sub stops pushing the bus into distortion. The voice itself is
> unchanged; only its place in the mix moves. Styles whose bass is the lead -- the 303, the wub, the reese, the log
> drum, the breaks -- keep theirs.

---

## S3. The auto-gain

**Cause, as found in wave 1.** The review asked for an exact trim, by measuring at commission or by adding the missing
lanes to autoGainLoudness.

- On this engine the estimate's error has a floor. Even the lanes as MEASURED on 162 renders (the chords, the pad,
  the hats, the percussion, the arp) bring it only to 1.12-1.14 LU rms, against 1.15 without them.
- What is left is the record itself. On those renders, records of one style differ by 0.90 LU (SD) and the style
  means by 0.71.
- Two things in wave 1 made it worse than necessary:
  1. S1 changed what each chain's peaks are worth (a punch record keeps 0.9 LU more of them), and the estimate had no
     term for the punch and glue chains.
  2. tools/gain-fit.js measured records at unity trim. A loud record then went into the master's glue and limiter,
     where at its own trim it does not, so its estimate learned a squashed level and the loud styles kept too little
     trim.

**What changed.**
- `AUTO_GAIN.out490` holds the constants re-fitted on this engine:
  `{c:-15.367, low:.754, dense:-1.968, airy:-.211, sat:2.304, tilt:-.213, bassPad:1.192, punch:-.859, glue:-.486}`.
- The fit used 108 first peaks: 54 styles, two records each, 8 bars from the peak's start, measured at their own trims.
- autoGainFeatures returns `punch` and `glue` indicators, and autoGainLoudness reads them.
- `AUTO_GAIN_REFIT={on:true}`. Off gives wave 1's constants (AUTO_GAIN.out, kept). The trim is composed, so the
  switch affects records composed after it is set.
- tools/gain-fit.js:
  - measures each record at the trim it plays at and takes the trim's dB back off (UNITY=1 gives the old protocol);
  - adds the punch and glue terms;
  - adds `CACHE=<file>`, so a long fit runs in pieces under the time limit;
  - defaults to one render at a time;
  - prints `out490:{...}`.

**Measurements.**
- *On the 108 records at their trims:*
  - wave 1's constants miss by 1.30 LU rms (mean -0.14; 5-95% of records within -2.34..+2.59);
  - E's by 1.10 (mean 0.00; -2.21..+1.88), and by 1.20 with a style left out of the fit;
  - for reference, v1.489's own fit claimed 1.06, and 1.22 with a style left out, at unity on its chain.
- *First-peak spread over the 54-style survey (one record each, with the kit):*
  - wave 1: -14.60..-7.86 LUFS, a 6.7 LU range (SD 1.27, IQR 1.89, median -11.78);
  - E: -13.95..-8.03, a 5.9 LU range (SD 1.20, IQR 1.33, median -11.35).
  - The middle half of the styles is 30% tighter. The extremes remain: drum & bass at -8.0 (its breaks, which the
    estimate does not model and the ears correct live) and braindance at -14.0.
- *Mean offset from the target, by chain (survey):*
  - wave 1: clean +1.15, glue +0.37, punch -0.36, airy -0.44, dense -1.00;
  - E: clean +0.97, glue +0.59, punch +0.47, airy -0.27, dense -0.54.
  - The range across chains narrowed from 2.15 to 1.51 LU.
- *Tried and rejected:*
  - the measured lanes (above);
  - the K-weighting of a sub at the notes it plays (wrong sign on four records);
  - the bass model as offsets (1.21 with a style left out);
  - the groove and bass filter moves (they follow the MOTION knob, so no composed field may read them);
  - one offset per style (1.24-1.28 with a record left out: two or three records a style are mostly those records).

**Not done.**
- The exact trim. It needs the first peak measured at commission. The route I would take: render 4 bars of the first
  peak offline in the isolated page copy that musicWorkerRequest already keeps (it does not block the main thread),
  and use the measured trim when it arrives before the record plays, the estimate otherwise.
- It is not done here because it changes when a trim exists, needs Chrome timing and changes determinism (the trim
  would no longer be a pure function of the composed record unless the render is). It is a design decision, not a
  constant.

**Tests.** tests/eg-mix-and-field.js check 4: the same record through punch and through clean is estimated 0.86 LU
apart. Wave 1 has no such term. The re-fit itself is held by the fit tool, not a suite.

**Proposed How-it-works text** (replaces the last sentence of "The DJ's mixer comes after the record"):
> The trim is the record's loudness estimate set against the night's target, within -6 to +3 dB. The estimate reads
> the kick and the bass as they play, the record's chain -- its saturator, its tilt and which of the five producers'
> chains it uses -- and is fitted on renders of the engine as it is, each record measured at the trim it will play
> at. It lands within about a decibel; what it cannot know (a sampled break, a vocal) the ears correct while the
> record plays.

---

## S4. The stereo field

**Cause, as found in wave 1.**

- *Pad widener: confirmed.* The side above 220 Hz was multiplied by 1.55-2.23, plus an LFO of up to +/-0.43. A pad
  arriving moderately wide (side 5-8 dB under the mid) left mostly side. Measured on five records' breakdowns, the dry
  pad correlated 0.11-0.37 and folded to mono 1.6-2.5 dB down. The review had 0.08-0.32 and -2 to -2.8.
- *Hats: already spread* by step (+/-0.27), so left alone.
- *Percussion:* the lanes are spread, but of 200 records, 71 put perc 1, 59 perc 3 and 27 perc 2 within 0.1 of the
  centre, on the kick and the clap.
- *Low end: one case the review did not have.* The master echo (the ECHO slider, the hands' echo throw, the jam's echo
  ride) takes the whole mix into a ping-pong at +/-0.8. During a throw, the kick and the sub went side to side.
  - On a progressive rave peak, the side under 150 Hz rose from 43 dB under the mid to 4-9 dB under it for the
    throw's bars.
  - It was the only first peak of the survey with low side worse than 24 dB under. In the wave-1 survey (one record
    each), the review's four wide-bottomed styles (tech house, amapiano, chillwave, jazz electronic) measure 25 dB or
    more under.

**What changed.** The switch is `STEREO_FIELD={padWidth:true, chordEarly:true, percSpread:true, echoLowCut:true}`,
each part separate.

- **padWidth** (applyMfx).
  - The side gain and its LFO are scaled together so they never pass `PAD_SIDE.max` (1.4).
  - The widener's outputs (new nodes padOutL/padOutR, exported) are lifted by what the cap takes out of a typical pad
    (`PAD_SIDE.rho` .15, fitted on the five), so the pad keeps its stereo level within -0.2..+0.4 dB.
  - ECO's bypass (PAD_ECO_BYPASS) still matches.
- **chordEarly.** `chordEarly(tGate,pump)` from deckChordGuard sends the chord lane above 200 Hz (two Butterworth
  sections) to one tap a side, 7.3 ms left and 11.9 ms right, at 0.3 each, through a merger into the deck's pump.
  - It ducks with the chords.
  - In mono it is a +/-1.3 dB comb under the stab.
- **percSpread** (panDrift). A percussion voice keeps its side but is never nearer the centre than `PERC_SPREAD`
  (0.2). It acts per note.
- **echoLowCut** (initAudio). The master echo's send passes two Butterworth highpasses at `ECHO_LOW_HZ` (200 Hz)
  before the ping-pong.
  - The repeats keep the stabs, the hats and the kick's click.
  - The master REVERB, which only the listener's slider opens, is left full range.
- *What off restores.*
  - padWidth off: wave 1's widener (read at each load).
  - percSpread off: wave 1's pans (per note).
  - chordEarly and echoLowCut off: no reflection and an unfiltered echo. Both are read when the graph is built, so set
    them before START.

**Measurements.**
- *Dry pad (five breakdowns).* Correlation 0.11-0.37 -> 0.58-0.76; mono fold -1.6..-2.5 -> -0.6..-1.0 dB; stereo
  level -0.2..+0.4 dB.
- *Survey, whole mix, correlation above 150 Hz* (LR4 split, the same method before and after):
  - median 0.908 -> 0.892;
  - styles above 0.95: 17 -> 13; above 0.9: 28 -> 24;
  - largest drops: chillwave 0.820 -> 0.741, jazz electronic 0.479 -> 0.413, pop ambient 0.603 -> 0.549, deep
    minimal 0.906 -> 0.858.
- *With the review's one-pole split:* E has 31 of 54 above 0.95 and 44 above 0.9. The review had 34 of 53 and 46 on
  v1.488. I did not re-measure wave 1 this way.
- *Mono fold-down loss, whole mix:* median -0.02 -> -0.04 dB, worst -0.60 -> -0.66 (jazz electronic).
- *Side under 150 Hz:* the worst first peak is -9.7 dB (progressive rave, the echo throw) -> -24.2 (electronica,
  unchanged).
  - In the throw's bars: -3.7..-8.8 -> -30.6..-34.7 dB.
  - Over the 8 bars of that peak: -9.8 -> -35.9, with the mono loss -0.49 -> -0.25 dB and the loudness -0.08 LU.
- *percSpread barely moves the whole-mix figures:* electro breaks, all three voices within 0.08 of the centre,
  0.984 -> 0.983. The percussion lanes sit 20-28 dB under the kick. What changes is where the hits sit.

**Tests.**
- tests/sound/su-stereo-and-bass.js:
  1. A dub techno breakdown's dry pad correlates at least 0.5 (E 0.636, wave 1 0.168) and folds at most 1.2 dB down
     (E -0.88, wave 1 -2.34).
  2. On a deep minimal peak, the side under 150 Hz is at least 30 dB under the mid (-37.2).
  3. (S2, above.)
  4. In a progressive rave peak with an echo throw, the throw is checked to happen (-34.7 dB through the send), and
     every bar keeps the side under 150 Hz at least 25 dB under the mid (E -30.6, wave 1 -3.7).
  - On wave 1, checks 1, 3 and 4 fail.
- tests/eg-mix-and-field.js:
  - check 5: the side plus LFO is 1.400, with a lift of x1.186;
  - check 6: the reflection's wiring, 200 Hz x2, 7.3 / 11.9 ms at 0.3, into the pump;
  - check 7: panDrift's spread;
  - check 8: the echo send's two 200 Hz highpasses before the ping-pong.
  - On wave 1, 15 checks fail across the suite.

**Not done.** The hats, which were already spread.

**Proposed How-it-works text** (new paragraph after "The voices' echo is theirs"):
> **Width where it is free, the middle where it matters.** The pad's widener stops at a side gain of 1.4, so a pad
> folded to mono loses under a decibel instead of two and a half; the chords get a short early reflection, a few
> milliseconds later on each side, so the stabs stand in a room rather than dead centre; the percussion voices keep
> at least a fifth of the way off the centre, clear of the kick and the clap; and the master echo is fed from above
> 200 Hz, so a throw bounces the hats and the stabs from side to side but leaves the kick and the sub in the middle.
> Nothing under 150 Hz leaves the centre.

---

## What the integrator must know

- **Main-stream draws: none.** Nothing new is drawn. chordEarly, panDrift's spread, the limiter and the trims draw
  nothing.
- **Fingerprint, against /tmp/fpd/c490w1.json, 424 records:**
  - `gainTrim` and `__gt` move on 419 records (the re-fit; the trim moves a mean -0.13 dB, range -1.64..+1.61);
  - `rules` and `music.rules` move on 55 records: exactly the seven S2 styles' records, because the profile snapshot
    now carries `bassUnderKick`;
  - no other field moves.
- **New per-style data:** `STYLE_BASS_UNDER_KICK_DATA`, merged into `STYLE_PROFILE_DATA[style].bassUnderKick`.
  - The obvious name, `mix`, is already a profile facet (the archetypes' over.mix, read as S.mix at line ~6015). Using
    it moved `mix` and `rules` on 35 records, so do not rename it to that.
  - LEVEL_CAL is untouched.
- **Re-run the fit after merging.** Run tools/gain-fit.js after merging B, F1 and F2: any voice, level or bass change
  moves what the trim must correct. Then paste the new `out490`:
  `CACHE=/tmp/gf.jsonl DUMP=/tmp/gf-dump.json node tools/gain-fit.js 2 505`, in pieces under the lock; each record is
  about 10 s, 108 records in all.
- **New deck nodes:** bassLvl, bassLvlF, padOutL, padOutR, mdCleanOs, mdAirOs, all in mkDeckAudio's return. Also
  `fx.echoHp` on the master and the global `masterGuard`.
- **BUS_OS.** A new WaveShaper on a deck or master bus must get an entry in BUS_OS. It must be set at creation through
  OS(BUS_OS...), and busOversample must reach it. Otherwise ECO flips it at a different time from the rest.
- **The worklet module.** CLEAN_GUARD_PROCESSOR now registers two processors. EndlessPeakGuard must stay registered
  last, because tests/cu-cpu.js reads the last one as the lane guard. tools/wa2.js has a port of the new one
  (TruePeakGuard). Any change to the processor must be made in both.
- **guardReport and se-level-plan** now see the master limiter (a guard labelled initAudio). se-level-plan skips it.
  Anything else that counts guards as lane guards should do the same.
- **Possible conflicts with other wave-2 packages:**
  - bassOutFor, playSubLayer's output and setLowEnd: F2's 303 filter or B's instruments may touch the bass routing;
  - panDrift: the percussion voices;
  - applyMfx's pad block: the widener;
  - initAudio's echo wiring.
- **Graph-time switches:** BUS_CLEAN.master, STEREO_FIELD.chordEarly and STEREO_FIELD.echoLowCut are read when the
  graph is built. The others are read at each load, at each note, or at commission (the trim).

## The listening pair (out/ab/)

Both pairs are 12 bars of a real record with its kit, from its first peak. Wave 1 is base2; E is this copy.

**1. tech house, seed 506952891, punch chain, bars 32-43.** This is the most audible pair.
- Files: tech-house-506952891-wave1.wav and tech-house-506952891-E.wav.
- Listen for:
  - the kick and the bass no longer grinding in the mids on every hit: a rounder kick, a cleaner low end, the hats and
    the clap more open (products 7.5 -> 15.6 dB under the music);
  - the peaks held by the limiter instead of the transformer;
  - the bass 2.5 dB further under the kick (S2).
- E is 1.1 LU louder (-11.72 -> -10.61 LUFS; true peak -2.64 -> -1.63 dBTP). Turn it down about 1 dB to compare
  fairly.
- TC8 code:

```
TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjo1MDY5NTI4OTEsInN0eWxlIjoidGVjaCBob3VzZSIsImJwbSI6MTI3LCJjYW1lbG90Ijo2LCJlbmVyZ3kiOjYsInByb2R1Y2VySWR4IjoxLCJwZXJzb25hSWR4IjoxfSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJmdWxsIiwic3BlZWNoIjoiZnVsbCIsInZveCI6ImZ1bGwiLCJzcG9rZW4iOiJmdWxsIn19LCJzb3VyY2VzIjp7InZveCI6eyJuYW1lIjoiRkxfV0FHQV8xMjFfVm9jYWxfSG9va19OaXBlbGVfV2V0X0FtaW4ud2F2Iiwia2luZCI6InZveCIsInJhdGUiOjEsIm1hdGNoZWQiOnRydWV9LCJicmVhayI6IjgwOFMgQU5EIFdPT0QgQkxPQ0tTLndhdiIsImFtYmllbmNlIjoiUmVjIDAzLndhdiIsImtpdCI6eyJuYW1lIjoiQW5hbG9nIFBlcmN1c3Npb24iLCJwaWNrcyI6eyJjbGFwIjoiQW5hbG9nIFBlcmN1c3Npb24vQ2xhcF9BbmFsb2dfVENfOC53YXYiLCJoYXQiOiJBbmFsb2cgUGVyY3Vzc2lvbi9IaUhhdF9BbmFsb2dfUldfMTQud2F2Iiwia2ljayI6IkFuYWxvZyBQZXJjdXNzaW9uL0tpY2tfU3ViX1JXXzcud2F2IiwicGVyYyI6IkFuYWxvZyBQZXJjdXNzaW9uL1BlcmNfQW5hbG9nX1JXXzEwLndhdiIsInNuYXJlIjoiQW5hbG9nIFBlcmN1c3Npb24vU25hcmVfQW5hbG9nX1JXXzkud2F2In19LCJzcGVlY2giOm51bGx9LCJjb3JwdXMiOiI3OGpzIn0
```

**2. deep minimal, seed 1013905003, dense chain, bars 56-67.**
- Files: deep-minimal-1013905003-wave1.wav and deep-minimal-1013905003-E.wav.
- Listen for:
  - the dense chain's grit gone from the low mids (10.5 -> 20.4 dB under);
  - the bass 3 dB under the kick;
  - a slightly wider, still mono-safe top: correlation above 150 Hz 0.881 -> 0.856, from the pad and the chords'
    reflection.
- E is 0.9 LU louder (-12.68 -> -11.81 LUFS; -3.14 -> -1.67 dBTP).
- TC8 code:

```
TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxMDEzOTA1MDAzLCJzdHlsZSI6ImRlZXAgbWluaW1hbCIsImJwbSI6MTIzLCJjYW1lbG90IjoxMSwiZW5lcmd5Ijo2LCJwcm9kdWNlcklkeCI6MiwicGVyc29uYUlkeCI6Mn0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoiZnVsbCIsInNwZWVjaCI6ImZ1bGwiLCJ2b3giOiJmdWxsIiwic3Bva2VuIjoiZnVsbCJ9fSwic291cmNlcyI6eyJ2b3giOnsibmFtZSI6IlRfSFYxXzEyOF92b2NhbF9jaG9wX2xvb3BfdGFrZV9jYXJlX0FibS53YXYiLCJraW5kIjoidm94IiwicmF0ZSI6MSwibWF0Y2hlZCI6dHJ1ZX0sImJyZWFrIjoiOTUgYnBtIE5vdGhpbmcgRHJ5LndhdiIsImFtYmllbmNlIjoiMTUtRGFyay1BbWJpZW50LVNvdW5kLUVmZmVjdC53YXYiLCJraXQiOnsibmFtZSI6IkZMRiIsInBpY2tzIjp7ImtpY2siOiJLaWNrcy9GTEZfa2ljazA1LndhdiIsImhhdCI6IkhhdHMvRkxGX2hhdHMxMC53YXYiLCJjbGFwIjoiU25hcmVzL0ZMRl9jbGFwMDIud2F2Iiwic25hcmUiOiJTbmFyZXMvRkxGX3NuYXJlMDIud2F2IiwicGVyYyI6IlBlcmNzL0ZMRl9wZXJjMDIud2F2In19LCJzcGVlY2giOm51bGx9LCJjb3JwdXMiOiI3OGpzIn0
```

**Not rendered as a pair: the echo throw (S4).** It is easy to hear in the app. Play this progressive rave record to
its first peak; the DJ throws the master echo at bar 80. In wave 1 the kick bounces between the speakers; in E only
the top does.

```
TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoyODAxNDkzMDc1LCJzdHlsZSI6InByb2dyZXNzaXZlIHJhdmUiLCJicG0iOjEyOSwiY2FtZWxvdCI6MTAsImVuZXJneSI6NSwicHJvZHVjZXJJZHgiOjMsInBlcnNvbmFJZHgiOjB9LCJvcHRpb25zIjp7fSwicm9vbSI6eyJicmVhayI6InBlbmRpbmciLCJzcGVlY2giOiJwZW5kaW5nIiwidm94IjoicGVuZGluZyIsInNwb2tlbiI6InBlbmRpbmcifX0sInNvdXJjZXMiOnt9LCJjb3JwdXMiOiI3OGpzIn0
```

## Suites run on E

- **New, passing on E and failing on wave 1:**

  | Suite | Checks failing on wave 1 |
  |---|---|
  | ee-oversample-latency | 6 |
  | ef-bass-under-kick | 7 |
  | eg-mix-and-field | 15 |
  | st-bus-clean | products check fails, no limiter |
  | su-stereo-and-bass | 4 |

- **Updated:** se-level-plan (check 4, see S1).
- **Listed in the brief, passing:** so-mixer-after-chain, se-level-plan, sa-renders-clean, sc-chord-space-heard,
  sg-tape-wow, sk-horizon, sl-pad-reveal, sp-level-moves-heard, cj-scan471-composer, dg-ears, cl-scan471-mix,
  cb-scan-fixes-voices-mix, bq-only-heard-is-processed, br-one-owner-per-setting, cu-cpu, v-pad-headroom,
  ap-mixer-defaults, dh-level-moves-reach, f-eco-pad-path, bv-errors-are-seen.
- **Also run and passing:** sh-scan471-bass-kick, sq-deep-house-plays, u-deck-audio-exports, ay-sub-character,
  ca-scan-fixes, di-entry-state, ai-perc2, bh-perc2-voices, dr-psytrance-walk, co-scan471-instruments,
  bs-every-asked-mode-exists, a-start-button, s-opening-screen, m-render-and-libraries, ah-guards-report,
  ar-node-census.
- ax-stream-fingerprint fails, as expected (gainTrim and rules). It is not re-baselined.
