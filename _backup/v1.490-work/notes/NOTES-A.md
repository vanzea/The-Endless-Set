# Package A -- motion and playback (v1.490; review-v1.488.md H3, H4, H5, H6, H7, H8, H10, H23, N11 x2)

All work in `/tmp/v490/A`; v1.489 runs in `/tmp/v490/A-old`. Deliverables: `out/index.patch`, `out/tests-tools.patch`, this file.
Checks: `grep -cP '[^\x00-\x7F]' index.html` = 0; `grep -o '</script' index.html | wc -l` = 3; the extracted script passes `node --check`.

Every number below was measured here, on v1.489 and on this build, unless it says "(the review)".

---

## H3. The chord and pad level moves only moved the dry sound

**Cause (confirmed).**
- Chords: `playChord` and `playResampled` take each note's hall send (`rsend` = `cRvIn`) and its HORIZON send (`horizonSend` -> `hzIn`) from the note's own gain, in front of `cBus`; the level move rides `cMk` behind the bus (`barMotion`). The echo returns into `cBus`, so it already followed; the hall and the far field did not.
- Pad: the level move, the room (`lvl9`: half level under a groove) and the exposure were written on `padDry` only (the pad strike in `stepHarmony`); `padLp` feeds `padDry` (through the widener), `padPP`/`padDlWet` (echo) and `padRvWet` (hall) in parallel, and the echo sits 9 dB over the dry pad.

**Measured on v1.489** (renders on the emulator, the lane soloed, the level held for the whole stretch):
- deep minimal seed 387277894, groove bars 40-47, chord level x0.25 against x1: the chord lane after `cMk` -12.0 dB, the hall return (`cRvOut`) 0.0, the far field (`hzRet`) 0.0.
- progressive house seed 2654436738, groove bars 36-43, pad level x0.2 (-14 dB) against x1: `padDry` -14.0, `padDlWet` 0.0, `padRvWet` 0.0, the deck (`fx.in`) -0.9 dB.

**Change.**
- New deck nodes (returned by `mkDeckAudio`): `cRvLvl` (the chord lane's way into the hall, -> `cRvIn`; found through the new map `CHD_HALL`), `hzLvl` (in front of `hzIn`; `HZ_SEND` now maps `cRvIn` -> `hzLvl`, so every HORIZON send, all of them chords', passes it). `barMotion` writes both with `cMk`'s own value and glide (`mvCG`, tau 0.6); `deckEntry` sets them (H8). The pad's, arp's and voices' hall sends still go straight into `cRvIn`.
- `padLvl`: a gain between `padGuard.out` and `padLp` (the guard hears what it always heard). The pad strike writes the level move, the room and the exposure there and only the distance (far pad, distant develop) on `padDry` (`padLevels`).
- Switch: `PAD_AT_HEAD={room:true,exposure:true}`. Off puts that factor back on `padDry` alone, as v1.489 had it (the level move stays on the whole pad: that is the bug). Measured: the pad alone in the groove above, at x1: v1.489 -46.2 dB, this build -50.2 (the room now reaches the echo and hall: the biggest audible change of the package), switch off -46.20.

**After:** chords at x0.25: lane, hall and far field all -12.0 dB. Pad at x0.2: dry, echo and hall -14.0, the deck -14.0.

**Tests:** `tests/dh-level-moves-reach.js` 1-3 (the graph, a bar's writes, a pad strike: padLvl x0.11 = room .55 x move .2, padDry .40); `tests/sound/sp-level-moves-heard.js` 1-2 (the renders). Both fail on v1.489.

**How it works (proposed):** *A level move moves all of it.* A move that makes the chords or the pad louder or quieter now takes their room with them: the chords' hall and far field follow the chord level, and the pad's level, its "half level under a groove" and its step back behind an exposed part act at the head of the pad's lane, so its echo and hall follow too. A far pad still sits back by its dry sound alone, which is how distance is heard.

**Not done:** the arp has the same shape (`playArpNote`/`playSteelNote` take the hall send from the note, before `aBus`, so the arp level move does not reach the arp's hall). Not in the brief; one more `CHD_HALL`-style node would do it.

---

## H4. A chord-space homecoming halved the HORIZON swell

**Cause (confirmed).** `musicBuildSectionMotion` brings every drifted kind home over the last 8 bars of the section before a return/establish section -- usually the breakdown -- and the chord space rides the far field's send (`hzMul`) while `horizonBar` raises the return through a swelling breakdown.

**Measured on v1.489:** 424 records (the fingerprint set), at 100/200/300%: 37 of 110 swelling breakdowns had the send fall 2-2.9 dB through the swell (34%; the review: 36%), every one a chord-space homecoming. Rendered, deep minimal seed 1605610326 (spec in `tests/sound/sp-level-moves-heard.js`), breakdown bars 104-111: the far field rose +1.9 dB from bar 105 to 111 with the move, +4.6 with the space held.

**Change:** in `musicBuildSectionMotion`, a chord-space homecoming whose section before is a breakdown with a swell (`horizonSwellPlan(t)`, read once per record; only where `hz.send>0`) goes to the returning section's first 8 bars (`homeHere`) instead -- the planner's own path for a kind the section before already moves. `isBreakdown`'s lazy cache (`t._eAvg`) is removed again after the read, so the record carries nothing new.

**After:** 0 of 110 swells cut; the render rises +4.6 dB with the move (= held).

**Composition / fingerprint:** this changes what composes. Field diff over 424 records against `/tmp/fpd/c489.json`: **only `music.motion` moved, on 48 records** -- on 32 only the chord space's homecoming moved; on 16 the returning section's later draws changed too, because chordSpace leaves that section's pool (the planner's rule for a homecoming placed there). No main-stream draw: the planner draws on `musicRng(t,'segment-motion')`, and `horizonSwellPlan` on its own `'horizon-swell'` stream (a fresh generator per call; the load reads the same plan). `tests/ax-stream-fingerprint.js` fails for this reason (not re-baselined).

**Tests:** `tests/dj-horizon-wah-eco.js` 1 (the census and the homecoming's new place); `tests/sound/sp-level-moves-heard.js` 3 (the render). Fail on v1.489.

**How it works (proposed):** *The swell rises whole.* Where a breakdown's far field swells toward the drop, the chords' space no longer comes home over the breakdown's last bars -- that pulled the far field down while the swell pushed it up. It comes home over the first eight bars of the section after, and the swell rises its full four decibels.

---

## H5. The JAM wah dove into a closed chord bus

**Cause (confirmed):** `playJamRide`'s wah range was fixed in cents, as if the bus sat at 2.8 kHz (x1/8 .. x2.5 of whatever `cLp` holds); over a closed groove (floor 260 Hz) it swept 33-650 Hz.

**Change:** the range is worked out from the cutoff the bar gives the bus (`chordBusTarget`, the owner's own formula, now a function): down to an eighth of it but never under 350 Hz (the wah's own bottom) nor under the cutoff itself where the bus is darker; up to x2.5 as before. At a bus of 2.8 kHz and above nothing changes.

**After:** closed groove 260-650 Hz (v1.489 33-650); a bright bus x1/8..x2.5 as before. **Test:** `dj-horizon-wah-eco.js` 2 (fails on v1.489). The "15% of eligible bars" figure is the review's, not re-measured.

---

## H6. Ghost hats, the JAM's open hat, percussion fills and rolls ignored the level moves

**Cause (confirmed):** fixed levels at the ghost (`stepDrums`, both ghosts), the JAM's substituted open hat (`.7`), the fill accent (`.9`, `stepPercussion`), the boundary fill's perc figure (`stepLeadAndFills`) and the percRoll edit (`.45`).

**Change:** each multiplied by `mvHG` / `mvPG` (stepLeadAndFills now destructures `mvPG`). The gesture and the phasing copy are left as they were (the motif, and not in the brief).

**After / test:** `dh-level-moves-reach.js` 4 plays a bar of each with the hats at x0.38 and the percussion at x0.40: every such hit is exactly x0.38 / x0.40 of its unmoved level (v1.489: every one at its own level).

---

## H7. ECO's HORIZON swap saved nothing and cut the tail; the bloom was unplugged before its fade

**Cause (confirmed):** since v1.482 all three tails are 3.5 s (`HZ_TAIL_MAX`), so `horizonEco` swapped one 3.5 s buffer for another -- a new buffer empties the convolver -- on every toggle, auto-ECO's included; and it closed the shimmer and bloom gates at once (`closeNow`) before `hzSet`'s 0.1 s fade began.

**Change:** `horizonTailKind(hz)`: ECO takes the short tail only where it is shorter than the record's own (never at today's cap; raising `HZ_TAIL_MAX` gives ECO its saving back), used by `horizonLoad` and `horizonEco`. The two gates close with `closeAfter(NOW()+8*.1+.05)`, after the fade. (A record loaded under ECO now gets its own kind's 3.5 s buffer, a different noise realisation of the same tail.)

**Test:** `dj-horizon-wah-eco.js` 3 (the same buffer through ECO on and off; both gates still plugged right after the toggle, unplugged a second later). Fails on v1.489. **Updated:** `tests/cr-horizon.js` 4 (it asserted the swap to 'short' and the immediate unplug; it now asks for the record's own tail and the unplug after the fade).

---

## H8. Slams and double drops started from the previous record's filters and levels

**Cause (confirmed):** the chord bus, pad, drum, arp and modular lowpasses, the chord and arp levels and the echo guard's gains are written per bar with glides and never set at a load; `applyMfx` glided the trim over 0.3 s from the load. `barMotion` writes the chord and arp levels only for a record with a motion plan.

**Measured on v1.489** (`tests/di-entry-state.js`, a night through the real scheduler: the seed-4 opener on deck A, the second record blended onto B, the third slammed onto A): at the drop the chord lowpass sat at 1376 Hz against the 2963 its bar writes (2508 a second later), the pad's at 1763 against 2794, the trim at 0.896 against its own 0.854 (+0.4 dB). A double drop onto a fresh deck: chord lowpass 2999 (the build's) against 2487, pad 4199 against 3026. A record with no motion plan on a deck left at chord level x0.30 and arp x0.40 played at x0.30 / x0.40.

**Change:** `deckEntry(d,tr,bar,t)` sets (cancel + `setValueAtTime`) the values of the bar a record enters on: `cLp` frequency and Q (`chordBusTarget`), `cMk`, `cRvLvl`, `hzLvl`, `cEchoPre`/`cEchoPost`, `aBus` (`arpLevelAt`), `percLp`, `aLp`, `mLp` (`grooveLps`), and with a pad `padLp` (`padLpTarget`), `padLvl` and `padDry` (`padLevels`, `stepExposure`). Called from `loadDeckBody` (bar 0, at the load) and from `onBar` on the first bar each record plays on its deck (`d.entryOf`), before anything glides -- which covers the slam's and the double drop's drop bar, chosen after the load, without touching the DJ paths. Motion plan or not (a record without one rests at its own lowpass, Q 1.2, levels x1). `deckTrim` sets when called with tau 0; `applyMfx` calls it with 0. The per-bar writers now read the same helpers (formulas moved, not changed).

**After:** every value at its bar's target from the drop's first sample, still there a second later; the trim exact; the legacy record at x1.00 / x1.00.

**Not done:** the pad's and the percussion's sends (`padSends`, `percSends`) are set at a load to their rest values and glide to the entry bar's space move (0.8-0.9 s); not in the review's list.

**Tests:** `tests/di-entry-state.js` (fails 5 checks on v1.489). **Updated:** `tests/br-one-owner-per-setting.js`: `deckEntry` added to its lifecycle set (it writes a record's values as it arrives, with the load). Renders: the sound tier's renders now start with their first bar's values set instead of gliding from the deck's build values over the first 1-2 s; every sound suite I ran passes.

**How it works (proposed):** *A record arrives as itself.* When a record is loaded, and again on the first bar it plays, its filters and levels are set to that bar's own values before anything glides -- so a slam or a double drop, which come in at full level, start from the record's own sound, not from where the previous record left the deck.

---

## H10. The chord echo's guard stepped where the chord level glides; the bus resonance was uncounted

**Cause (confirmed):** `chordEchoGuardSet` used `setValueAtTime` at the bar while `cMk` glides (tau 0.6); the chord bus lowpass between the two guards peaks +2.1 dB at its resting Q (1.2) and +4.6 at a closed groove's (4.2).

**Change:**
- `cEchoPre`/`cEchoPost` glide with `setTargetAtTime(..,.6)`. Not exactly reciprocal while gliding: at most (r-1)^2/4r for a bar's step r -- 0.33 dB at the steepest bar of an 8-bar -18 dB ease move, about 0.02 dB at an ordinary 0.75 dB/bar ramp. `deckEntry` sets them at a record's entry; called every bar now, plan or not (a sweep moves the resonance).
- The margin adds the bar's lowpass peak **above the resting one** (`lowpassPeakDb(q)-lowpassPeakDb(CHORD_BUS_REST_Q)`, `CHORD_BUS_REST_Q=1.2`): +0.6-0.7 dB at a sweep's top, +2.4 under a closed groove, +2.7 at both, nothing at rest.
- Why not the full peak, as the brief says: tried first. The resting peak was inside the 106 windows v1.488 calibrated this guard on; counted again it broke `tests/sound/sc-chord-space-heard.js` -- with the space held the dub techno record's echo guard took 7.1 dB (v1.489 4.8, the check wants < 6) while the lane guard went 0.2 -> 0.0, and the move's own sound fell 8.1 -> 7.0 dB. With the peak above rest: lane 0.1, echo 4.9, the move 8.1 dB, every check passes. To count the full peak set `CHORD_BUS_REST_Q=-40`.

**Tests:** `tests/dk-motion-as-played.js` 3 (the glide constant, exact reciprocals at rest, the margin at rest and under a closed groove; fails on v1.489). Kept: `sc-chord-space-heard`, `cu-cpu`, `v-pad-headroom` all pass.

---

## H23. The returns' comments promised the chord channel's static make-up

**Cause (confirmed, measured on a deck):** `cTrue` = 0.686 (-3.27 dB), `cMk` = 2.500 (+7.96 dB); `cRvOut`, `vRet` = cTrue x cMk = 1.716 (+4.69 dB), `hzRet` = 1.5 x that. The chord lane at rest is `cMk` alone (its compressor adds back what `cTrue` takes off), so the returns sit 3.27 dB under it.

**Change:** comments only (`deckChordGuard` x3, `deckHorizon`, `HZ_RET`, `deckChordDelay`'s voices' echo note, `deckPadLane`'s v1.391 note): they now say cTrue x cMk, 3.3 dB under the lane at rest, kept by choice. No sound change.

---

## N11 (a). The played plan kept homecomings that do nothing

**Measured on v1.489** (424 records): no-op homecomings (a home move whose played start is already home) were 10.6% of the moves played at the default (200%), 34.8% at 100%, 49.7% at 50% (the review: 9.3/28/43%), each drawn as a move and hovered "x1.00"; on the chord and groove lanes each also counted as "ramping" and stepped the chords' sweep back.

**Change:** `musicMotionPlan` skips a home move whose carried start is within 0.02 octave of its end at the knob's depth (and leaves the part at home). The record's plan is untouched.

**After:** 0 at every knob. The sweep's "ramping" bars on sweep records 49.1% -> 48.9%.

## N11 (b). Labels and hovers stated the plan, not what plays

**Measured on v1.489** (424 records, default): of the 199 chord-level moves whose label states a size (the other 192 are homecomings labelled "0 dB"), 72 (36%) overstated what plays by more than 1 dB, up to 2.7 dB (the review: 39%, homecomings counted).

**Change:** `motionPlayed(tr,ms,m)`: a move's two ends read from `musicMotionValue` where it starts and where it arrives; used by the arrangement's drawn size, its row scale and the hover (`motionMoveText`).

**After:** every chord-level label and hover equals the played size to the rounding (`dk-motion-as-played.js` 2; v1.489 fails, 34 of 198 on its 212 records).

**Composed plan / fingerprint:** both N11 changes are playback and view only; `dk-motion-as-played.js` 1 checks that playing the plan leaves `t.music.motion` exactly as composed. (The fingerprint diff above is H4's alone.)

**How it works (proposed, for the segment motion paragraph):** The arrangement view writes each move's size as it plays -- a chord level move that yields to the chord lane's shared headroom says what is heard, not what was planned -- and a homecoming that the MOTION knob has left with nothing to bring home is not played or drawn.

---

## Tests

New (all fail on v1.489 in `/tmp/v490/A-old`, pass here):
- `tests/dh-level-moves-reach.js` (H3 graph and writes, H6) -- v1.489: 12 checks fail
- `tests/di-entry-state.js` (H8) -- 5 fail
- `tests/dj-horizon-wah-eco.js` (H4 plan, H5, H7) -- 4 fail
- `tests/dk-motion-as-played.js` (N11 a/b, H10) -- 6 fail
- `tests/sound/sp-level-moves-heard.js` (H3 and H4 renders; ~37 s, run it under the lock) -- 4 fail

Updated (minimal, intent kept): `tests/br-one-owner-per-setting.js` (`deckEntry` is lifecycle), `tests/cr-horizon.js` (sections 3-4: the chords' sends enter through `hzLvl`; ECO keeps the tail and unplugs after the fade), `tests/cc-scan-fixes-scheduler-dj.js` #39 (the pad's level is padDry x padLvl).

Run and passing: af, bf, bl, by, cp, ct, cr, dc, v-pad-headroom, bq, br, cu, ao, ap, db, cs, u-deck-audio-exports, bm, ag, ai, as, bk, bv, bz, cb, cc, cd, ci, cl, cn, co, f, q, z, ad, ar, h, ae, bt, x, aa-suite-hygiene; sound: sa-renders-clean, sc-chord-space-heard, sk-horizon, sl-pad-reveal, so-mixer-after-chain, sp. Expected failure: `ax-stream-fingerprint` (H4; not re-baselined).

## For the integrator

- New functions: `chordBusTarget`, `lowpassPeakDb`, `grooveLps`, `padLpTarget`, `arpLevelAt`, `padLevels`, `stepExposure`, `deckEntry`, `motionPlayed`, `horizonTailKind`. New consts: `CHD_HALL`, `PAD_AT_HEAD` (switch), `CHORD_BUS_REST_Q`. New deck nodes: `padLvl`, `cRvLvl`, `hzLvl`. New deck field: `d.entryOf`.
- Merge points other packages may touch: `onBar` (one line at its top; D2 edits onBar), `loadDeckBody` (one line after `applyMfx`; D1's paths), `barMotion`, `scheduleDeckStepBody` (the s===0 groove filters and `exposeThin`), `musicBuildSectionMotion` (the homecoming condition; C1/C2 edit the composer), `stepDrums`/`stepLeadAndFills`/`stepPercussion` (single values).
- Order matters in `onBar`: `deckEntry` must stay before `barFilters`/`barMotion`/`chordBusFilter`, and before the step's own s===0 writes, so their glides start from the set value.
- Sound changes to expect: the pad under a groove 4 dB lower overall (switch `PAD_AT_HEAD`); level moves heard in the chords' room and the whole pad; swelling breakdowns keep their full swell; slams/double drops start clean; ghost hats and percussion fills follow the level moves; the echo guard 0-2.7 dB earlier under resonant buses.
