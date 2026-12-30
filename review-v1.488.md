# Review v1.488: the sound, the styles, and the bugs

> Nothing in the project was changed for this review. Line numbers are those of `index.html` at v1.488.

## How this review was made

- **Six parallel reviews**, one per area, each backed by running the engine rather than by reading alone: instruments, mix and master, composer and styles, scheduler and DJ, the newest code (v1.472–v1.488), and code health. Between them:
  - about 1,700 composed records and 25 simulated hours of nights;
  - about 60 renders on the Web Audio emulator;
  - a strict audio mock, and test mutations made in memory only.
- **A render survey of all 53 styles**, one record each, the first peak, with the sample library (table in the appendix).
- **Spot checks of my own** on the findings ranked highest:
  - re-reading the code behind the bass models, the 303, the deck's signal order, the JAM extension, the MIDI writer, the error report and the outro planner;
  - re-running the open-hat and dub techno chord counts.

The last scan (`scan-v1.470.md`) was fixed in full in v1.471, and nothing below repeats it. Each finding says whether it was **measured** (a run, a render or a trace) or **read** (the code path only).

---

## The ten to do first

| # | What | You hear | Area | Effort | Status |
|---|---|---|---|---|---|
| 1 | The bass filter move is silent on most bass models | On 58% of records the most-drawn motion kind does nothing | motion / bass | medium | **Fixed in v1.489.** Every model brightens ≥ +5.3 dB and darkens ≤ −3.9 dB with the move |
| 2 | The DJ fader, isolators and loudness trim sit before each record's own compressors and clipper | Crossfades bend; the auto-gain trim delivers 18–52% of its dB; an isolator kill lifts the rest ~3 dB | mix | medium | **Fixed in v1.489.** Fader −6 dB → −6.02; low kill → −0.03 dB above 600 Hz; trim exact (and the ears' seed, H21) |
| 3 | House open hats sit on the clap, not the off-beat | Tech, filter, soul, lo-fi, afro and progressive house lose their "tss" | styles | small | **Fixed in v1.489.** 0% on 4/12; ≥ 72% on the off-beat eighths |
| 4 | Broken and halftime kicks land on their own snare | Dubstep: a kick under the snare in 58% of bars; DnB similar | styles | small | **Fixed in v1.489.** Dubstep, UKG, reggaeton, night bus, emotive breaks: 0 |
| 5 | JAM or LOOP pressed during a handover | The set can go silent for up to ~2.5 minutes | DJ | small | **Fixed in v1.489.** Both wait for the handover; silence and zombie decks 0 s |
| 6 | The 303 is two free-running detuned saws | Every acid record's low end swells and vanishes every 2–4.5 s | instruments | small | **Fixed in v1.489.** One oscillator; low band spread 18 → 3.6 dB (moog held note: 4.3 → 0.7 dB) |
| 7 | Dub techno's only chord is a v chord with a ♭9 | A tritone in 73% of dub techno records, no minor third over the tonic | styles | small | **Fixed in v1.489.** Tritone 87/119 → 0; tonic minor third in 64/119 |
| 8 | Each style has one fixed arrangement | 45 of 53 styles play the same section plan on every record; 19 never drop the kick | styles | medium | **Fixed in v1.489.** Off-grid 422/636 → 24 (jersey club, hyperpop); house wing breakdowns drop the kick on ~63% |
| 9 | Outros keep the last peak's raised state | Kick tone x1.9, percussion +4.6 dB, filters open, through the bars the DJ blends | motion | small | **Fixed in v1.489.** Kick tone off home at the outro's end 81% → 2% |
| 10 | The producer pulls the style's sound 80% of the way to its own | Lo-fi house loses its dark tilt; the tilt spread between styles shrinks from 5.8 to 1.1 dB | styles | small | **Fixed in v1.489.** Tilt spread 1.1 → 5.7 dB; lo-fi house −3.0, hyperpop +2.7 |

Status as of v1.490: the ten were done in v1.489 (`fixes-v1.489-ab/`), and everything else in v1.490 (CHANGELOG v1.490;
`fixes-v1.490-ab/`). The sound changes are on, each behind a switch that puts it back. What is partly done or left:

| Item | v1.490 |
|---|---|
| H1-H21, H23-H29 | done (H10 counts the bus lowpass's peak over its rest only: the full peak failed the chord-space suite) |
| H22 | done structurally (one oversampling stage on every chain, ECO only in silence); the real latencies want a check in Chrome |
| N1-N10 | done |
| N11 | done; Safari loads the guard worklet from its `blob:` URL (checked by Jeroen in Safari, v1.496) |
| S1, S2, S4-S8 | done, behind switches (S7's moog drive judged by measurement, not by ear) |
| S3 | the estimate re-fitted at the trim with punch and glue terms (1.30 -> 1.10 LU on its build, 1.38 on the merged one; the spread 6.7 -> 5.9 LU); **v1.497: the first peak measured** once a record is queued, in the isolated page copy, and the trim solved between two or three hearings, because the master gives back only 0.3-0.9 LU per dB of trim -- 1.16 LU rms -> 0.013 (at most 0.021) on the eight records the test renders, where the trim's range reaches (`AUTO_GAIN_MEASURE`, `tests/sound/ta-trim-measured.js`) |
| Y1-Y9 | done (Y9 as a 54th style, deep house) |

Found while doing it, and fixed in v1.495 (CHANGELOG v1.495; `tests/eq-the-five-left.js`): the arp's hall send is
reached by the arp level move now (as H3's are); the pad and percussion sends are set at a slam's drop, not glided in; the
interlude's own blend-out starts on its re-entry's phrase, not 4 bars into it; CLOSE pressed during JAM releases the jam;
a code cued while the close is armed plays before the closer, and a closer written for it follows. And in v1.496
(`tests/er-the-emulator-refuses.js`, `tests/sound/si-chrome-plays-it.js`): `tools/wa2.js` refuses what Chrome refuses, as
the harness's mock does, and counts it; no render asks for any of it. And in v1.497 (`tests/es-trim-measured.js`,
`et-groove-drums-reach.js`, `eu-modular-level.js`, `tests/sound/ta-trim-measured.js`): S3's exact trim (above); the
modular lane at one level from record to record (its spread 3.9 -> 1.8 dB); the drums moving through the whole of a
groove-filter reopening. Found in v1.497 and left: the ears' one correction of up to 3 dB comes out at about half its
size at the output, for the same reason as S3's slope. Still left: (found in v1.495) a code cued while
the closer itself plays is said to be next, blends in over the closer's last bars and is cut off by the night's fade.

One correction to my own v1.487 report. The bass filter depth I measured there (x1.29 as far) is what the plan plays. It is only heard on records whose bass model reads the move (finding 1).

---

## Part 1. Bugs you can hear

### Motion and the newest code

**H1. The bass filter move is silent on 58% of records.** *High, medium effort. Measured.*
- **How common:** bass filter moves are 13.1% of all moves at the default, on 414 of 424 records. 873 of the 1,474 fall on models that cannot play them.
- **Models that never read the cutoff.** `bassWub` 13781, `bassLatex` 13811, `bassGuitar` 13831, `bassGlide` 13856 and `bassM1` 13880 take `cutoff` as an argument and never use it; psy's filter is fixed (13591). I re-read all six.
- **Models with a ceiling.** moog, reese, motif and the 303 cap their filter centre at 700–900 Hz (13547, 13567, 13607, 13177). The resting cutoff already sits at that ceiling on 94–100% of their bass bars (65% for the 303), so a rise is not heard.
- **Not just motion.** The filter performance, the theme's filter develop and the consequential edit go down the same dead path.
- **The view still says** "the bass opens up x4.50".
- **Evidence:** renders of a moog record and an m1 record, with the move and with it held, are identical to the sample.
- **Fix:**
  - apply the move after each model's ceiling (`min(ceiling, rest) * mvF`, with a wider top);
  - pass `mvF` to every model, the 303 included;
  - add a render test per bass model, as `bm-chord-motion-heard` does for the chords;
  - until then, don't draw the kind on records whose bass cannot play it.

**H2. Outros keep the last peak's state, now at the deeper bounds.** *Medium-high, small effort. Measured.*
- **Cause:** a frame gets no moves and no homecoming (`musicBuildSectionMotion` 8122 and 8143; I re-read both), so the outro inherits the final peak.
- **At the 200% default, outros start:**
  - kick tone at x1.82 (median), 41% of them at x1.9; the kick is then +1.1 dB louder than the hit the level plan measured, over the peak cap on 7 of 106 records;
  - percussion +4.6 dB on 46%, hats +2.9 dB on 43%;
  - chord filter at x5 on 60%.
- **Deep minimal seed 39608:** the bass lane is +13–14 dB above 600 Hz through the outro.
- **Fix:** bring every kind home over the final peak's last 8 bars or the outro's first 8, as a return section does; at least the levels and the kick tone.

**H3. The chord and pad level moves only move the dry sound.** *Medium, small effort. Measured.*
- **Chords:**
  - the hall and HORIZON sends are taken before the chord level gain `cMk` (`playChord` 14569–14573);
  - with the chord level at x0.25, the dry chords fell 10.9 LU and the far field did not move, so it went from 10 LU under the chords to 1 LU over them.
- **Pad:**
  - the level move, the room and the exposure act only on `padDry` (18582, 18593);
  - the pad's echo and hall are fed from `padLp` (11369–11370) at full level, 10–20 dB above the dry pad;
  - an −8 to −18 dB "the pad gets quieter" move changed the pad's output by 0–0.5 dB.
- **How often:** 71 chord-level and 24 pad-level moves in 106 records.
- **Fix:**
  - scale the chords' per-note hall and HORIZON sends by the bar's chord level;
  - apply the pad level at the lane's head, after its guard, so dry, echo and hall follow it.

**H4. A chord-space homecoming halves the HORIZON swell in 36% of breakdowns.** *Medium, small effort. Measured.*
- **Cause:** the homecoming at the breakdown's end lowers the far field's send (`hzMul`, 18484) while the swell raises its return (`horizonBar` 11618–11642).
- **Effect:** with the move the far field rises +2.4 dB; with the space held it rises +5.1 dB.
- **Fix:** in a swelling breakdown, put the homecoming in the next section's first 8 bars.

**H5. The JAM wah dives into a closed chord bus.** *Medium-low, small effort. Measured from composed records.*
- **Effect:** the wah multiplies the bus cutoff, so over a closed groove (floor 260 Hz) it sweeps about 33–650 Hz and the chords vanish twice. This happens on 15% of eligible bars at the default (`playJamRide` 16864–16868).
- **Fix:** derive the wah's range from the bus's current cutoff.

**H6. Ghost hats and percussion fills ignore the level moves.** *Low-medium, small effort. Read.*
- **Effect:** with the hats at −8.4 dB, a ghost hat comes up from 10 dB under the downbeat hat to 2 dB under.
- **Where:** 17978, 17980, the JAM's open hat 17938; percussion fills and rolls 18156, 18179, 18205.
- **Fix:** multiply those hits by `mvHG` / `mvPG`.

**H7. ECO's HORIZON swap saves nothing since v1.482 and cuts the tail.** *Low-medium, small effort. Measured.*
- **Cause:** all three impulse responses are 3.5 s now, but ECO still swaps the buffer, which empties the convolver on every toggle, auto-ECO included (11488–11612). The bloom is also unplugged before its 0.1 s ramp ends.
- **Fix:** keep the buffer, and close the bloom after its ramp.

**H8. Slams and double drops start from the previous record's filters and levels.** *Low-medium, small effort. Measured.*
- **Cause:** these are written only per bar with 0.6–0.9 s glides and never reset at load (`parkDeck` 17288–17305): the chord bus, pad, drum, arp and modular lowpasses; the chord and arp levels; the echo guard's gains; and the loudness trim (`deckTrim`, a 0.3 s glide).
- **Effect:** at a slam's drop the chord lowpass sat at 6.9 kHz against a target of 2.1 kHz, still 3.4 kHz a second later. Blends hide this; slams and double drops enter at full level.
- **Also:** a legacy code with no motion plan keeps the last record's chord and arp levels for the whole record.
- **Fix:** write the entry bar's values with `setValueAtTime` in `loadDeckBody`, motion plan or not.

**H9. After a gear change a kick tone step can be rendered inside the scheduler.** *Low, small effort. Measured.*
- **Effect:** a 9–46 ms OpenKick render on the main thread at the drop. Hard techno seed 543445232 at 300%; 1 of 168 gear-change records.
- **Fix:** build the shifted kick's variant set from the whole record (12336–12345, 12407).

**H10. The chord echo's guard (v1.488) steps where the chord level glides.** *Low, small effort. Read.*
- **Cause:**
  - `chordEchoGuardSet` steps its gains at the bar, while `cMk` glides with a 0.6 s time constant, so for about a second after a level-move bar the echo's ceiling is off by that bar's step;
  - the chord bus lowpass's resonance (+2–4.6 dB at its corner) sits between the two guards and isn't counted.
- **Fix:** glide `cEchoPre`/`cEchoPost` with the same constant, and add the lowpass peak to the margin.

### Instruments

**H11. The 303's low end pulses.** *High for acid, small effort. Measured, and I re-read the code.*
- **Cause:** `acidVoice` 13139 runs two saws 7 cents apart for the whole record, and the beat between them cancels the fundamental every 2.7–4.5 s.
- **Effect:**
  - At A1 the 55 Hz component varies by 30 dB from note to note, against 4 dB with the pair made coherent.
  - On a real acid techno patch, the level below 120 Hz varies 18 dB per note.
- **Who:** every acid record, and 11 of 20 braindance records.
- **Fix:** one oscillator, as the TB-303 has. For the moog, a centre saw with a quieter detuned pair, as the ensemble does. Then re-measure both on the level plan.

**H12. The kit's kick layer, crash and 808 drop are off the level plan.** *Medium, small-medium effort. Measured with the sample library.*
- **Kick layer** (on 81% of records, `playKitKick` 15990):
  - peak-normalised, so after its 110 Hz highpass it spans −56 to −22 LK;
  - 8 "Kick_Sub_RW" files come out inaudible;
  - 3 files start 3–12 ms late, which flams the attack.
- **808 drop:** raw file level, spanning −16 to −6 LK.
- **Crash:** spans −33 to −21 LK, and is stopped dead at 5 s; 17 of 33 files are longer.
- **Fix:**
  - measure these files with `kitLoud`, as the other roles are;
  - reject files under about −40 LK;
  - trim each file to its onset;
  - fade the crash.

**H13. Held sung notes loop with no crossfade.** *Medium, medium effort. Measured.*
- **Effect:** a tick and a level step about every 0.4 s on long vocal notes. 8 of 24 rendered seams carry a 6–9 dB burst at 1.5–6 kHz.
- **Where:** the loop branch of `playVoxMelNote` 16792–16797.
- **Fix:** search the best-correlating loop point, or render each held slice once with a 20–30 ms equal-power crossfade.

**H14. Mid-note gain steps click.** *Low-medium, small effort. Measured.*
- **Where:** a ramp, then a `setValueAtTime` jump partway through the note, in five voices: bass guitar 13837, latex 13817, m1 13903, stab lead 16575, sub dive 12659.
- **Effect:** the burst above 4 kHz is 24 dB over the note's own high band on the bass guitar, 22 dB on latex. It happens on every note.
- **Fix:** end each ramp on the hold value.

**H15. Quieter drum hits ring longer.** *Low-medium, small effort. Measured.*
- **Cause:** each envelope ramps exponentially to a fixed 0.001, with velocity, fader and motion multiplied in first (`playHat` 12478, `playPerc` 12565, `playSnare909` 12856, `playClap`).
- **Effect:** ghost notes are longer than accents, the opposite of a real drum. A closed hat's fall to −20 dB takes 18 ms on a loud hit and 24 ms at velocity .25. "The hats step back" washes them out.
- **Fix:** envelope at a fixed level, with velocity in a gain behind it.

**H16. The arp's level depends on its filter type, by 14 dB.** *Low-medium, small effort. Measured.*
- **Effect:**
  - bandpass arps average −42 LK, lowpass −28, highpass −31;
  - the worst patch sits at −61 LK, which is silent.
- **Where:** `playArpNote` 15382; the arp lane is not on `LEVEL_PLAN`.
- **Fix:** put the bandpass centre relative to the note, add a per-type calibration, and put the lane on the plan.

**H17. The drone sits below hearing.** *Low-medium, small effort. Measured.*
- **Effect:** its saws sit at 16–37 Hz and its sine at half that; 88% of its energy lies below 40 Hz (`startDrone` 12739). It is on 7.5% of records.
- **Fix:** the bass's 40 Hz floor, and the sine at the root.

**H18. The organ's Leslie never starts on 81% of stabs, and the oscillators leak.** *Low-medium, small effort. Measured.*
- **Cause:** the rotor only starts if its next zero-phase point falls inside the chord (`chordOrgan` 14658; the rhodes tremolo at 14723 works the same way).
- **Effect:**
  - it started on 294 of 1,559 organ chords;
  - 270 never-started oscillators were still held after 67 minutes.
- **Fix:** one rotor per deck that each chord connects to.

**H19. Driven kicks alias.** *Low, small effort. Measured.*
- **Effect:** on the driven, hardcore and big room families, the aliasing is 2–17 dB under the kick's own 3–15 kHz content.
- **Cause:** OpenKick's shapers run at the output rate (12048).
- **Fix:** render the variants at 2–4x in the worker and decimate. It is a one-off cost per variant.

### Mix and master

**H20. The DJ's fader, isolators and the loudness trim feed each record's own compressors and clipper.** *High, medium effort. Measured; I re-read the wiring (11078–11089: `gCut` → isolator → `trim` → `mxComp` → saturator → topology).*
- **Faders:**
  - pulling a tech house record's fader −3 / −6 / −12 dB moves its output only −0.9 / −2.3 / −6.8 dB, because the record's own compression relaxes as it fades;
  - so the equal-power crossfade is bent, and the outgoing record "un-masters" as it leaves.
- **Isolators:** killing the low band makes everything above it 2.6–2.9 dB louder at the deck's output, in the opposite direction on each deck, at every bass swap and pre-drop cut.
- **Trim:** the auto-gain delivers only 18–52% of the dB it asks for. That is why `AUTO_GAIN` needs a slope model, and why it cannot reach its target on loud records.
- **Fix:** move `g`, `gCut`, the isolator and `trim` after the record's chain (after `mdSum`), as a pressed record feeds a DJ mixer. Then re-solve the auto-gain with a slope of 1.

**H21. The ears are seeded by the opener's quiet prelude.** *Medium, small effort. Measured by simulation. Fix together with H20.*
- **Cause:** about 70% of nights open with 16 bars of the ambient bed alone (−20 to −25 LUFS), and the loudness average starts there (`meterLUFS` 22963).
- **Effect:** records 2–9 each get the full −3 dB "too hot" correction. Today H20 hides this, because each correction lands as about 1 dB; fixing H20 alone would make it about 6 dB.
- **Fix:** seed the average with the target, measure only sections with kick and bass, and reset when a deck becomes alone.

**H22. ECO and the mastering topologies change the output's latency.** *Low-medium, suspected; needs Chrome.*
- **Topologies:** they differ in shaper oversampling (clean/airy 0, glue/dense 128 frames, punch 192 frames, from the v1.471 Chrome measurement). A punch record blending with a clean one should be about 4.4 ms late against it, so the kicks and hats flam.
- **ECO:** toggling it (auto-ECO too) flips oversampling on up to 7 shapers in series (`setEco` 3081–3093), which should jump the whole mix by up to ~11 ms, a click.
- **Fix:** run every topology through an identity shaper at the same oversampling, as the drive's dry leg already does. Change oversampling only at a load.

**H23. Small mix inconsistencies.** *Low.*
- **Returns:** the hall, voice-echo and HORIZON returns sit 3.3 dB under the static gain their comments promise (`cRvOut`, `vRet`, `hzRet` = `cTrue*cMk`; at rest the lane's gain is `cMk` alone). Decide by ear, then fix either the code or the comment.
- **Slam trim:** the trim's 0.3 s glide is still running at a slam's drop (folded into H8).
- **The night's last seconds:** the deck sleep cuts them (N9).

### Styles: bugs where a style contradicts itself

**H24. House open hats on the clap.** *High, small effort. Measured; I re-ran the count.*
- **Cause:** the open hat comes from the WaivOps corpus, whose house table is mostly clap tail (onset odds .76 on steps 4/12, against .23–.29 on the off-beats). The anchor guard covers clap, snare and perc, not the open hat (`wvPattern` 3290–3295).
- **Share of open-hat hits on 4/12:**

  | Style | On 4/12 |
  |---|---|
  | filter house | 88% |
  | micro house | 68% |
  | progressive house | 52% |
  | soul house | 50% |
  | afro house | 50% |
  | lo-fi house | 48% |
  | hard techno | 48% |
  | tech house | 43% |

  In those styles the open hat sits on the clap in 55–85% of the bars that have one.
- **Fix:** move open-hat onsets on the clap steps to the nearest off-beat eighth, with the clap lane's own repair. Or give the house wing open-hat templates (`[2,6,10,14]`, `[2,10]`, `[6,14]`) and use the corpus only for velocities.

**H25. Broken and halftime kicks land on their own snare.** *High for dubstep and DnB, small effort. Measured.*
- **Cause:** an ensemble phrase's kick passes if it overlaps any authored template by half; the snare is never checked (`ensOk` 3893–3920).
- **dubstep 140:** a kick on step 8, under the snare on 3, in 58% of bars.
- **drum & bass:** `[0,6,8]` in 55% of bars.
- **Profiles that collide by themselves:**
  - chillwave's kicks all hit step 8, its snare;
  - deep reggaeton's contract kick `[0,7,10]` hits its own dembow;
  - UK garage's snare `[4,10,12]` doubles its two-step kick.
- **Fix:**
  - dubstep: `rhythm:{noKick:[4,8,12]}`;
  - DnB: `rhythm:{noKick:[4,8,12], needKick:[10]}`;
  - `ensOk` refuses kicks on the record's snare and clap steps;
  - chillwave snare `[[4,12],[4,12,14]]`;
  - garage snare `[4,12,15]`.

**H26. Dub techno's chord is a v with a ♭9.** *High for this style, small effort. Measured; I re-ran it, 119 records.*
- **Cause:** `chReg -5` puts the chord's root on the fifth, and the minor-default "ninth at the bottom" (5000) becomes that fifth's ♭9.
- **Effect:** the stab carries the B–F tritone (in A minor) in 87 of 119 records, and the tonic's minor third in none. Only 32 records get the clean Em7 over the A pedal.
- **Fix:** give dub techno its own voicings, e.g. `[[0,3,7,10],[0,3,5,8],[0,5,8,10],[0,3,5,10]]` (minor 7, 9 and 11 colours, no tritone), and skip the ninth insertion when the chord is not on the root.

**H27. Fills and 909 rolls ignore the style.** *Medium, small effort. Measured.*
- **Fills:** every non-precise style plays the same phrase-end fill on the last bar of every 8. It plays in 45 styles, including dub techno, ambient techno and pop ambient, whose turnaround odds are 0.
- **909 rolls:** every rising boundary draws a 909 roll. Dub techno plays one into 18 of 32 (snare odds .02); ambient techno into 21 of 32 (snare odds 0).
- **Fix:** a `FILL_W` table per style; the 909 roll only where the style's snare odds are at least .1.

**H28. The EDM chord-rhythm corpus overrides minimal and ambient stab templates.** *Medium-low, small effort. Measured.*
- **Effect:** ambient techno plays 3.8 stabs a bar instead of its 1–2 (14 of 24 records). Pop ambient re-strikes its pad 4.2 times a bar, where its template is one hit and its idea is "harmony as fog".
- **Where:** 4856–4865.
- **Fix:** per-style odds for the corpus rhythm: 0 for the ambient, minimal and dub styles.

**H29. Other mismatches.**
- **Contract laws:** filter house and hypnotic techno change chord on 52–62% of records against their contracts' "avoid frequent chord changes" (detail in Y2).
- **Unread flags:** deep reggaeton's `dembow:true` is never read. `strictFourFloor:true` is set in 22 contracts, but its reader is never called (2381).

---

## Part 2. Bugs in playing a night, and in the code

**N1. JAM or LOOP pressed during a handover can leave the set silent.** *High, small effort. Measured; the JAM extension is as described (19565, no transition check).*
- **Cause:** both buttons act on `state.primary`, which during a blend or a slam's brake is the record that is leaving.
- **JAM:** extends that outgoing record by 64 bars. It plays on with its fader at zero, which blocks the next blend; the watchdog counts it as playing.
- **Measured silences:** 21 s after a JAM released 10 s after a blend; about 150 s after a JAM during a slam's brake.
- **LOOP:** held across a slam's last bars, it holds a deck whose sound is already cut, so the slam never drops.
- **Fix:**
  - defer JAM and LOOP while a transition or slam is under way;
  - cut any outgoing deck still playing when a handover completes;
  - let the watchdog count a silent non-primary deck as silent.

**N2. JAM runs a record past its written sections.** *Medium, small effort. Measured.*
- **Cause:** past the arrangement, `sectionAt` (9894) returns `sections[3]`.
- **Interlude:** it has 3 sections, so under JAM every step throws (610 in 38 bars) and the deck goes silent.
- **Other records:** they play their 4th section after a JAM release. That is a breakdown or middle 8 on 61 of 400 records, and kickless on 9%.
- **Hooks:** the section name becomes "jam", so the anthem, vocal hook, drop riff and lead stop.
- **Fix:** keep the section JAM started in, and never extend interludes or bridges.

**N3. Every user cut ends the record mid-phrase.** *Medium, small effort. Measured.*
- **Where:** each cut lands at an arbitrary bar:
  - a request: bar + 40;
  - FORCE: bar + 1 + the blend length, or bar + 24;
  - a pasted code or favourite: bar + 16 or + 40;
  - CLOSE: bar + 34 or + 44;
  - a JAM release.
- **Effect:** of 36 handovers after a user cut, only 6 started on the outgoing record's phrase; all 39 uncut ones did. The log still says "phrase-aligned".
- **Fix:** one helper that rounds a cut up to the next phrase start. It adds at most 7 bars.

**N4. Pasted codes and favourites ignore key distance.** *Medium, small-medium effort. Measured.*
- **Cause:** the blend length and the move have no key term (`blendLenFor` 20181).
- **Effect:** a code six steps round the wheel got a 32-bar blend.
- **Fix:** at a distance of 3 or more, use a short bass swap or high-pass-out, or take the outgoing record's harmony out at the trade.

**N5. The performed MIDI export releases notes early.** *Medium, small effort. Measured; I read the writer, which has no same-pitch handling.*
- **Effect:** a note that starts while the same pitch is held gives on, on, off, off. 15% of pitched notes sound short: 59% on progressive rave, and hypnotic techno chords cut by a median 9.5 s.
- **Where:** `musicMidi` 9077–9092. The old symbolic writer has had the fix since v1.306 (23547–23556).
- **Fix:** keep one pending note-off per channel and pitch, and move it before a new onset.
- **Test gap:** `b-midi-note-offs` prints this case but doesn't assert it (N8).

**N6. The error report can't see scheduler failures.** *Medium, small effort. Measured; I read it: `errorReport` 3174 never reads `state._schedErrs`.*
- **Effect:**
  - a fault planted in `barMotion` failed 305 bars and the report said "no unexpected failure";
  - one in `applyXfade` (blends only) failed 51 bars and `ad-no-thrown-steps` still passed, because it never blends.
- **Also hidden:** batch render chunk errors only reach the console, so a WAV with a 10 s gap is saved as a success.
- **Fix:** count step failures where the report reads them, show a lasting badge, and have the night test assert none.

**N7. One failure in the per-bar work drops beat one and the rest of that bar's DJ work.** *Medium as a hazard, small effort. Measured.*
- **Cause:** `onBar`'s seven parts run unprotected (19108–19128).
- **Effect:** a planted fault in one part took 338 beat-one kicks to 0 and 2 blends to 0; only the watchdog kept the night going.
- **Fix:** one try per part, reporting by name, and the step's notes played regardless.

**N8. Tests that can't fail.** *Medium, small effort. Measured by mutation.*
- **Always true:** `aw-bass-nervousness.js:70` passes a literal `true`; `bb-bass-envelope-follows-the-grid.js:161–164` ends in `||true`.
- **Print but never assert:**
  - `b-midi-note-offs.js` printed the overlap failure and exited 0;
  - `a-recorder-drain.js` printed "chunks written 0 / 4" and exited 0.
- **The hygiene suite** treats "can fail" as "contains a non-zero exit".
- **Fix:** make the printed counts assertions, and flag `must(..., true` and `||true` in `aa-suite-hygiene`.

**N9. The deck sleep cuts the night's last four seconds.** *Low, small effort. Measured.*
- **Cause:** the closer's end-of-night timers are created inside the closing deck's context, so `deckSleep` shortens them to 1.5 s (19006).
- **Effect:** with the master reverb or echo up, or on a recording, the tail is cut.
- **Fix:** create them with `withDeckAudio(null, ...)`, as the slam's cymbal is.

**N10. Resuming a saved night.** *Low-medium, small effort. Measured.*
- **Wrong replay:**
  - saved during a bridge, it resumes a full 76-bar record instead of the 56-bar drums-only bridge;
  - saved during the closer, the CLOSE is forgotten;
  - saved mid-blend, the outgoing record restarts;
  - the interrupted record enters the history twice.
- **Dead page:** a saved `personaIdx` out of range, or a `themeName` like "constructor", leaves the overlay gone and nothing playing.
- **Fix:**
  - save the incoming deck, the bridge's successor and the closer flag;
  - validate the snapshot as `cleanSpec` does;
  - wrap `start()` so a failure brings the overlay back;
  - add a version number to the snapshot.

**N11. Smaller ones.**
- **Clicks that compose (CLOSE, code cues)** do it on the main thread with only the 0.14 s lookahead (27–84 ms in node). Raise `heavyTask` and defer about 150 ms. *Suspected.*
- **At the shipped defaults the curation judge rarely decides.** The groove count decided 53 of 80 picks and novelty 16. Unsketched extra candidates shipped 36 times. Sketch the extras, and make novelty a scaled tie-breaker.
- **A seeded set render depends on localStorage.** The Music Lab's learned weights change 6 of 40 commissions. Ignore them during renders.
- **`options.strategy`** in a track code is looked up without an own-key check (8424). Harmless: the code box reports the failure.
- **The played motion plan keeps homecomings that do nothing.** These are 9.3% of moves at the default (28% at 100%, 43% at 50%), and their hover says "×1.00". Skip home moves that start at home.
- **Labels and hovers state the plan, not what plays.** The chord level is overstated by more than 1 dB on 39% of its moves. Label from the played values.
- **The test mocks accept calls that Chrome rejects:** non-finite values, a ramp to 0, a negative time, `start()` twice. v1.488 is clean under a strict mock, so adopt it now.
- **Unverified:** whether Safari loads the guard worklet from a `blob:` URL. If not, the v1.488 echo guard is a pass-through there. One look at `guardReport` in Safari settles it.
- **Dead code:** `MOTION_MATES`, the `PRODUCTION_DNA` proxy, `state._schedWarned` and `BENCH.sketches` are written but never read.

---

## Part 3. Sound improvements

### What the render survey shows (53 styles, first peaks, with the kit)

- **Loudness between styles: 6.1 LU apart.** From −14.1 LUFS (acid) to −8.0 (drum & bass), median −11.6, SD 1.2.
  - Quiet: acid, braindance, dark electro, hypnagogic techno, UK garage.
  - Loud: drum & bass, raster, rubber techno, night bus, minimal 909.

  Back to back in a set that is audible. H20 is why the trim cannot close the gap.
- **Very bass-heavy.**
  - Median 95% of the energy is below 250 Hz.
  - The 2.5–6 kHz presence band sits a median 31 dB under the total; deep minimal, micro house, rominimal and ambient techno 39–41, deep reggaeton and raster 43.
  - On the deep, dub and tech house styles, the energy under 100 Hz exceeds everything above it by 10–13 dB (mix review).
- **The bass sits above the kick.** The bass lane is louder than the kick lane in 43 of 52 styles, median +3.3 dB; downtempo +10, rubber techno, micro house, deep reggaeton and jazz electronic about +9. In loudness terms the mix review measured the bass 1.8–2.8 LU over the kick.
- **Nearly mono above 150 Hz.** 34 of 53 styles have a left/right correlation above 0.95, and 46 above 0.9. The low end is properly mono in all but four (tech house, amapiano, chillwave, jazz electronic: side −11 to −20 dB under 150 Hz).
- **Fine:**
  - no true-peak overs (worst −1.2 dBTP);
  - DC under 1e-4;
  - every lane guard idle on every first peak;
  - the returns don't wash the peaks (all of them muted moved the 0.5–2 kHz band 0.6 dB);
  - ECO keeps the loudness within 0.1 LU.

### Suggestions

**S1. Clean up the bus saturation.** *High impact, small effort on the master, medium on the decks. Measured.*
- **Cause:** the deck saturator, the punch/glue/dense topology, master SATURATE and the finisher's transformer are all driven by the sub. Together they leave distortion products 8–10 dB under the music at 500 Hz–2 kHz on punch, dense and glue records. The transformer works as the de-facto limiter, behind +10.5 dB of written make-up.
- **Experiment, in memory:** the transformer at half drive, with the worklet limiter at −1 dBFS in front of the clip. Tech house came out 0.5 LU louder with products 10 dB lower.
- **On the decks:** drive the shapers 4–6 dB less, or shape only above ~120 Hz and add the sub back clean.

**S2. Bring the bass down 2–3 dB against the kick on the deep and tech styles.** *Medium impact, small effort. Judgment; listen against reference tracks.*
- **Why:** that energy buys no loudness and is what drives the bus shapers (S1).

**S3. Make the auto-gain exact, then close the 6 LU gap.** *Medium impact, medium effort.*
- **How:** after H20, either measure 4 bars of the first peak offline at commission (in the isolated page copy), or add the missing lanes to `autoGainLoudness`. It currently misses by −1.6 to +1.2 LU.

**S4. Use the stereo field.** *Medium impact, small effort. Judgment from the survey.*
- **First fix the pad widener:** it nearly cancels in mono (dry pad correlation 0.08–0.32, −2 to −2.8 dB when folded). Cap its side gain near 1.4.
- **Then:**
  - spread hats and percussion with small fixed pans per voice;
  - add a short stereo early reflection to the chords;
  - keep everything under 150 Hz centred.

**S5. Hats from noise to metal.** *High impact, medium effort. Measured.*
- **Today:** `playHat` 12476 is white noise through one highpass, playing on 58% of records with the library and all without it. Its spectral centroid is 14.4 kHz with 39% of the energy above 15 kHz, against 7.5 kHz and 1% for the kit's hats. It is air, not metal, and loses a third of its energy on Bluetooth or MP3.
- **Suggested model:** six squares at the 808's ratios, through a bandpass at 7–10 kHz and a highpass at about 6 kHz, with 20–40% noise. Or render 3–4 round-robin hats per record, as the kick is. Velocity should brighten and lengthen the hit.

**S6. A real 303 filter.** *High impact for acid, large effort.*
- **How:** after H11, replace the two cascaded biquads, which cannot self-oscillate or thin the bass as resonance rises, with a zero-delay-feedback diode or ladder in a worklet (tanh in the feedback).

**S7. Smaller voice upgrades.** *Medium impact, small to medium effort.*
- **Piano:** allow up to 60 partials, `min(60, .45*sr/f0)`, against 16 today (14391), so hard low chords brighten; add a short body response.
- **Clap:** four jittered bursts and a decorrelated 150–250 ms tail.
- **Perc 1:** modal resonators (wood ≈ 1 : 2.76 : 5.4) instead of a square through a bandpass.
- **Ensemble:** free-running, three-phase LFOs instead of restarting at 0 with each chord.
- **Moog:** its drive (13127) leaves products within 4–9 dB of the signal on acid, psytrance, uplifting trance, EBM, filter house and emotive breaks. Check by ear whether that much grit is wanted.

**S8. The DJ's habits.**
- **Drums-only bridges** take 11–22% of a night's handovers. Raise the tempo-gap threshold or shorten them.
- **Echo throws:** two in three records with throws repeat one every 8 bars at 80% odds, each ringing about 10 s, so a throw is ringing most of the time. Space them out.

---

## Part 4. Improving the styles

Based on 1,060 composed records (20 per style), 636 blends, and targeted runs of 40–120 records.

**Y1. Give each style more than one arrangement.** *High impact, medium effort. Measured.*
- **Today:**
  - 45 of 53 styles play the same section plan on every record;
  - two plans cover 51% of all records (rolling 16-20-16-24-12-24-16, punchy 8-12-8-16-8-16-8);
  - 66% of records have a section starting off the 8-bar grid;
  - in 19 styles no body section ever drops the kick, including the whole house wing, dub techno, deep minimal and hypnotic techno.
- **Suggested:**
  - draw section lengths per record in multiples of 8 within a band (e.g. rolling: intro 16|32, groove 16|24|32, build 8|16, peak 16|24|32, breakdown 8|16|24, outro 16|32);
  - add a per-style breakdown field, e.g. kick out at .7 for the house wing and kept for dub, deep and hypnotic techno.

**Y2. Harmony per style, not one global distribution.** *Medium-high impact, small-medium effort. Measured.*
- **Today:** fixed thresholds give 25% two-chord swing, 12% shift and 8% four-chord loop; everything else holds one chord.
- **Effect:**
  - filter house changes chord on 62% of records (20 changes per 64 bars), against its contract;
  - uplifting trance, trance, festival EDM, soul house and progressive house hold one chord on 44–63% of records;
  - jazz electronic gets one chord per 4 bars, where its own comment says 3–4 chords per phrase.
- **Suggested:** a profile field `harm:{static, swing, shift, loop4, prog, per}`:

  | Style | static | swing | shift | loop4 | chord length |
  |---|---|---|---|---|---|
  | filter house | .7 | – | .2 | .1 | 2–4 bars |
  | hypnotic techno | .85 | – | .15 | – | – |
  | uplifting trance | .05 | .25 | .15 | .55 | 2 bars |
  | festival EDM | .2 | .2 | – | .6 | – |
  | trance, progressive house | .2 | .35 | .2 | .25 | – |
  | soul house | .35 | .45 (i7–iv7) | – | – | 2 bars |

  Jazz electronic gets a progression at 1–2 bars per chord.

**Y3. Let the producer lean, not pull.** *Medium-high impact, small effort. Measured.*
- **Today:** `musicApplyProducerDNA` (7348–7370) pulls tilt, saturation, hat decays, chord sends and drum space 78–86% of the way to the producer, on top of the producer's tilt bias added at compose time.
- **Effect:**
  - lo-fi house's tilt goes from −3.2 to −0.7 dB, against its contract's "dark tilt";
  - hyperpop from +2.6 to +0.4;
  - the tilt spread between styles shrinks from 5.8 to 1.1 dB;
  - raster gets drum space it declares as 0.
- **Suggested:** tilt = the style's + .5 × (the producer's − the producers' mean); sends and decays scaled by the square root of the producer's ratio to the mean; clamped to the contract's window. The kick already works this way (`kickLean`).

**Y4. Bass rhythm cells per style.** *Medium-high impact, medium effort. Measured.*
- **Today:** one "groove" rule (4348–4375) writes the basslines of nine styles: micro house, chillwave, downtempo, jazz electronic, soul house, rominimal, hyperpop, bassline and organic beats. Each is 8–10 evenly spaced onsets with random rotation. Their onset patterns sit 0.26 apart, against 0.86 across all styles.
- **Effect:** jazz electronic's "walking" bass has 17% of its onsets on the beat.
- **Suggested cells, mutated by 1–2 steps per record:**

  | Style | Cell |
  |---|---|
  | jazz electronic, organic beats, downtempo | `x...x...x...x.x.` (a walk) |
  | soul house | `x..x..x...x.x...` |
  | micro house | `x..x.x...x.x..x.` |
  | rominimal | `..x...x.x....x..` |
  | bassline | `x..xx.x.x..xx.x.` (octaves on the off-beats) |
  | hyperpop | `x.......x...x...` (long gliding notes) |

**Y5. Fills and builds that belong to the style.** *Medium impact, small-medium effort.*
- **Fills (after H27), by kind:** an echo throw for dub; a kick drop or hat roll for techno; a clap flam for house.
- **Builds:** a multi-bar snare-roll build (8 or 16 bars) for trance, progressive house, rave hardcore, big room and hard techno. Today their build is a 2-bar riser.

**Y6. One swing grid.** *Medium impact, small effort. Measured.*
- **Today:** hats, percussion and vocal chops get full swing; the bass gets half and the chords none.
- **Effect:** in UK garage (23 ms of swing), 53% of the stabs land 23 ms ahead of the hat on the same step. Soul house and micro house behave the same way.
- **Suggested:** per-style swing factors per lane, with the chords at 1.0 and the bass at 0.9–1.0 wherever the swing is 12 ms or more.

**Y7. Separate big room techno from hard techno.** *Medium impact, small effort. Measured; the suggestion is judgment.*
- **Today:** it is the most-confused pair. 9 of 20 big room records sit nearest hard techno's centroid, sharing the arrangement, the driven kick, the scale and the pools.
- **Suggested:**
  - its own arrangement: a 16-bar breakdown without the kick, then a build with a roll;
  - riff odds .5, with a filtered lead stab as the hook;
  - a cleaner kick (drive .2–.4) and rumble .8–1.1;
  - percussion density 2, low-tom odds .5.

**Y8. Psytrance plays one bass note for the whole record.** *Medium-low impact, small effort. Measured.*
- **Today:** the psylock rule writes the root on every pluck; all 20 records are alike in kick, bass, arrangement and chord engine.
- **Suggested:** a 1–2-bar degree cell per record in phrygian dominant (to ♭2 on bar 2, or ♭7 on bar 3), with an octave on the last pluck every other bar.

**Y9. A deep house.** *Medium-low impact.*
- **Today:** soul house is the nearest, but it has no organ bass (m1 is in filter house's and garage's pools, not soul house's), static harmony on 56% of records, the shared groove bass, and its open hats on the clap.
- **Suggested:** either give soul house `[m1,m1,sub,glide]`, organ chords and an i7–iv7 vamp at 2 bars per chord, or add deep house as a 54th style.

---

## Checked and found fine

- **Scheduler:**
  - in normal nights no step threw;
  - nothing was swallowed or late;
  - the decks stayed bar-aligned;
  - no handover left both decks silent;
  - two kicks never shared the low band (0 of about 3,300 coincident pairs);
  - every uncut handover started on the outgoing phrase.
- **Long nights:**
  - every list and cache is capped;
  - 1,728 automation events a minute over 187 parameters, none scheduled more than 1.6 s ahead;
  - listeners are added once.
- **Determinism:**
  - the composer uses no `Math.random` or clock;
  - 16 codes composed identically after a 15-minute night and eight changed settings.
- **Hostile track codes:** about 3,300 mutations caused no hang, no failed step and no markup on the page.
- **Motion:**
  - no jumps at 50–300%;
  - the old-night knob migration is exact;
  - deck sleep and wake behave;
  - the v1.488 zero-lookahead echo guard matches the engine to the sample.
- **Styles:**
  - every tempo band matches its genre;
  - the contract laws hold (four-on-the-floor, 303-only acid, sub-only dub, one chord in dub techno, minor-only deep minimal);
  - the swing amounts are right;
  - the signature devices fire at their declared odds.
- **Instruments:**
  - the sub-bass note overlaps are ±0.2–1.7 dB;
  - filter Q is used correctly in dB everywhere;
  - the NaN guards are thorough;
  - the pad envelopes are sound.
- **Mix:** see the survey above.

## Suggested order

1. **Small changes, big audible gains:**
   - H24, H25, H26 (open hats, kicks on the snare, the dub chord);
   - H11 (the 303);
   - N1 and N2 (JAM and LOOP);
   - H2 (outro homecoming);
   - H3 (level moves that move the sends too).
2. **The signal order and the gain:** H20 and H21 together, then S1, S3 and S2.
3. **The bass filter path:** H1, then let the motion offer the kind only where it is heard.
4. **The styles' structure:** Y1, Y2, Y3, Y4, then Y5–Y9.
5. **Voices:** H12–H19, then S5–S7.
6. **The night and the code:** N3–N11 and the test fixes (N6, N8, the strict mock).

---

## Appendix: the render survey

One record per style, its first peak (8 bars; the longest groove for minimal 909 and raster, which have no peak), with the sample library, at the defaults.

| Style | LUFS | Peak dBFS | PLR | <60 Hz | 60–250 | 2.5–6k | 6–16k | corr >150 Hz |
|---|---|---|---|---|---|---|---|---|
| acid | −14.1 | −2.6 | 11.5 | −7.9 | −1.5 | −26.6 | −23.3 | 0.999 |
| braindance | −13.7 | −3.6 | 10.1 | −3.1 | −5.7 | −23.8 | −24.1 | 0.971 |
| dark electro | −13.6 | −1.7 | 11.8 | −2.9 | −3.7 | −25.4 | −21.1 | 0.973 |
| hypnagogic techno | −13.4 | −3.2 | 10.2 | −1.4 | −5.9 | −32.0 | −20.0 | 0.983 |
| uk garage | −13.3 | −2.8 | 10.5 | −1.9 | −5.1 | −33.2 | −35.4 | 0.900 |
| hyperpop | −12.8 | −3.8 | 9.0 | −1.2 | −7.0 | −36.7 | −36.3 | 0.992 |
| deep reggaeton | −12.5 | −2.9 | 9.6 | −1.4 | −5.8 | −43.2 | −38.6 | 0.957 |
| bassline | −12.4 | −2.2 | 10.2 | −3.5 | −4.0 | −31.2 | −26.8 | 0.916 |
| electronica | −12.4 | −1.3 | 11.1 | −6.8 | −1.4 | −21.1 | −16.8 | 0.895 |
| hard techno | −12.3 | −2.4 | 10.0 | −3.9 | −3.1 | −27.2 | −29.1 | 0.985 |
| rave hardcore | −12.3 | −2.0 | 10.2 | −1.9 | −5.3 | −29.7 | −35.0 | 0.981 |
| pop ambient | −12.3 | −2.6 | 9.6 | −0.5 | −12.3 | −21.4 | −26.2 | 0.783 |
| psytrance | −12.2 | −3.3 | 9.0 | −1.9 | −6.7 | −26.9 | −17.6 | 0.972 |
| bass pop | −12.1 | −2.0 | 10.1 | −1.8 | −5.0 | −34.6 | −22.7 | 0.928 |
| footwork | −12.1 | −3.2 | 8.9 | −2.3 | −4.5 | −37.9 | −31.8 | 0.909 |
| lo-fi house | −11.9 | −2.3 | 9.6 | −2.3 | −4.4 | −35.6 | −29.2 | 0.919 |
| micro house | −11.9 | −2.0 | 9.9 | −1.8 | −5.0 | −39.4 | −31.2 | 0.908 |
| tech house | −11.9 | −3.7 | 8.2 | −4.9 | −3.4 | −30.1 | −26.4 | 0.662 |
| robot pop | −11.8 | −3.1 | 8.6 | −2.2 | −4.2 | −26.9 | −35.6 | 0.989 |
| festival EDM | −11.8 | −2.3 | 9.5 | −1.0 | −8.3 | −31.4 | −24.3 | 0.939 |
| EBM | −11.7 | −2.8 | 8.9 | −4.3 | −2.8 | −30.3 | −25.3 | 0.918 |
| detroit electro | −11.7 | −2.7 | 9.0 | −1.0 | −7.3 | −32.6 | −27.3 | 0.994 |
| IDM | −11.6 | −2.2 | 9.5 | −2.6 | −3.5 | −31.6 | −30.6 | 0.968 |
| uplifting trance | −11.6 | −3.1 | 8.5 | −1.1 | −7.5 | −27.0 | −20.9 | 0.954 |
| progressive house | −11.6 | −1.8 | 9.8 | −2.7 | −4.0 | −25.2 | −25.1 | 0.977 |
| soul house | −11.6 | −2.7 | 8.9 | −0.9 | −8.2 | −31.5 | −26.2 | 0.909 |
| jersey club | −11.6 | −3.7 | 7.9 | −3.0 | −3.4 | −29.1 | −27.3 | 0.979 |
| drill n bass | −11.5 | −3.0 | 8.5 | −0.7 | −9.4 | −31.8 | −25.4 | 0.979 |
| gqom | −11.5 | −3.6 | 7.9 | −0.7 | −9.2 | −36.9 | −32.1 | 0.996 |
| jazz electronic | −11.5 | −3.7 | 7.8 | −4.1 | −5.0 | −27.6 | −20.4 | 0.498 |
| amapiano | −11.5 | −1.6 | 9.9 | −7.0 | −2.4 | −28.1 | −22.6 | 0.738 |
| big room techno | −11.4 | −2.3 | 9.1 | −4.6 | −2.4 | −31.4 | −25.2 | 0.981 |
| wizard techno | −11.4 | −3.5 | 7.9 | −2.3 | −5.3 | −31.0 | −37.6 | 0.989 |
| dubstep 140 | −11.3 | −2.7 | 8.6 | −1.9 | −5.5 | −28.7 | −24.8 | 0.937 |
| filter house | −11.1 | −3.5 | 7.6 | −2.4 | −4.3 | −33.3 | −33.6 | 0.978 |
| rominimal | −11.0 | −2.3 | 8.7 | −1.1 | −6.6 | −39.5 | −23.2 | 0.982 |
| chillwave | −10.9 | −2.2 | 8.7 | −11.6 | −1.4 | −33.7 | −28.4 | 0.902 |
| trance | −10.8 | −2.2 | 8.7 | −3.0 | −4.0 | −19.9 | −19.8 | 0.874 |
| dub techno | −10.7 | −2.5 | 8.2 | −1.4 | −5.8 | −35.0 | −24.6 | 0.989 |
| progressive rave | −10.6 | −2.1 | 8.5 | −5.0 | −2.3 | −21.0 | −21.0 | 0.931 |
| downtempo | −10.5 | −2.3 | 8.2 | −3.5 | −2.7 | −32.2 | −28.6 | 0.981 |
| electro breaks | −10.5 | −1.7 | 8.7 | −2.0 | −4.6 | −29.0 | −27.2 | 0.999 |
| hypnotic techno | −10.4 | −2.6 | 7.8 | −1.1 | −6.8 | −30.9 | −30.2 | 0.980 |
| afro house | −10.4 | −2.5 | 7.9 | −1.5 | −5.8 | −37.1 | −25.7 | 0.912 |
| organic beats | −10.4 | −1.8 | 8.6 | −1.6 | −5.7 | −24.8 | −22.4 | 0.982 |
| emotive breaks | −10.2 | −2.5 | 7.6 | −2.6 | −4.1 | −28.2 | −27.3 | 0.965 |
| deep minimal | −10.1 | −3.1 | 7.0 | −5.2 | −1.6 | −40.6 | −30.0 | 0.988 |
| ambient techno | −10.1 | −3.7 | 6.4 | −7.2 | −0.9 | −39.9 | −29.1 | 0.991 |
| minimal 909 | −9.8 | −2.9 | 7.0 | −6.4 | −1.2 | −33.2 | −32.1 | 0.990 |
| night bus | −9.7 | −2.7 | 7.0 | −3.2 | −2.9 | −34.7 | −31.6 | 0.977 |
| rubber techno | −9.2 | −2.9 | 6.3 | −7.1 | −1.0 | −31.0 | −28.6 | 0.998 |
| raster | −8.4 | −2.1 | 6.2 | −4.9 | −1.8 | −43.5 | −37.2 | 0.994 |
| drum & bass | −8.0 | −2.1 | 5.9 | −9.1 | −0.6 | −32.9 | −28.2 | 0.991 |

How to read the band columns: each is the band's energy in dB relative to the record's total. One record per style is a sample, not a style's average, so read the extremes, not the order.

**Scratch material (sandbox, not the project):**
- the review agents' scripts: `/tmp/rev-instr/`, `/tmp/rev-mix/`, `/tmp/rev-styles/`, `/tmp/rev-sched/`, `/tmp/rev-new/`, `/tmp/rev-code/`;
- the survey: `/tmp/gd/sv/`.
