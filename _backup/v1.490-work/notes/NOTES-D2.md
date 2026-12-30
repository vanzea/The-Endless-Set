# D2 -- code and tests (N5, N6, N7, N8, N11 rest) -- notes for the integrator

All changes are tagged `(v1.490; review-v1.488.md, Nx)` in index.html. Checks at the end of the work: ASCII 0,
`</script` 3, fingerprint field diff 0 fields on 0 of 424 records (`/tmp/v490/D2/fp.json` vs `/tmp/fpd/c489.json`),
and every suite in tests/ passes under the new strict harness (list at the end), plus one sound-tier suite (sa-).

---------------------------------------------------------------------------------------------------------------
## N5. The performed MIDI export released notes early

**Cause (confirmed).** `musicMidi` pushed every note as its own on/off pair, so a pitch struck again while it still
sounded wrote on, on, off, off, and the earlier note's off released the later one. The symbolic writer (`exportMidi`)
has handled this since v1.306 by keeping a reference to the pending off and moving it.

**Change.** `musicMidi`: notes are collected, sorted by onset, and one pending note-off is kept per channel and pitch
(a Map); a new onset of a sounding pitch moves the pending off to the tick before it (`max(own onset+1, new onset-1)`,
as the symbolic writer's `t-1`), and the same pitch struck twice on one tick is one note held to the later end. Offs
still sort before ons on a shared tick.

**Measured** (106 records, two per style, performed events through the scheduler with `planOnly`; my census script):
- v1.489: 47,098 of 228,564 pitched notes (20.6%) released early by another note's off; 29,165 retriggers and stale
  offs. Worst: night bus 57%, ambient techno 41%, amapiano 40%; progressive rave 32%; hypnotic techno 5%, its chord
  and pad notes cut by a median 3.1 s. (The review's sample said 15% / 59% / 9.5 s; same defect, other seeds.)
- v1.490: 0 notes released early, 0 retriggers, 0 stale offs.

**Tests.** `tests/b-midi-note-offs.js` rewritten in the house pattern: B1-B5 (the symbolic writer) are now
assertions, B6 (chunks, a plain file), B7 (a pitch struck again while sounding: on, off, on, off, the second held to
its own end; a double strike on one tick is one note), B8 (five real records through the scheduler: the control
counts 2,311 same-pitch re-strikes; no retrigger, no stale off). On v1.489: 5 checks fail (B7 x4, B8).

**How it works (proposed).** "The MIDI file of a record's performance closes every note once. MIDI cannot hold the
same pitch twice on one channel, so when a note is struck again while it still sounds, the first is released just
before the second begins and the second keeps its full length."

---------------------------------------------------------------------------------------------------------------
## N6. The error report could not see scheduler failures; a failed render chunk was saved as a success

**Cause (confirmed).** The scheduler's catch counted failures in `state._schedErrs` only for its own log rate limit;
`errorReport` read `__SWALLOWED` and `__HUSH` and never this. `renderSet`'s chunk failures went to `renderErr` and the
console; the WAV was downloaded or posted to the batch parent as finished.

**Change.**
- New register `stepFault(where, e)` (on globalThis as `__STEPFAULTS`, next to `swallowed`/`hush`), with
  `stepFaultCount()` and `faultBadge()`. Fed by: the scheduler's step catch ("a scheduled step"), every part of
  `onBar` (N7, "onBar: <part>"), and render chunks ("a render chunk").
- `errorReport()` now begins "FAILED, the music played on: <where> xN (msg); ..." and says "no unexpected failure"
  only when nothing failed. `state._schedErrs` is gone (replaced by the register).
- The page: a header `.stat` badge `#faultStat` ("FAULTS <n>", `#faultView`), hidden until the first failure, then
  kept (display inline-flex, so it shows in every view including COMPACT and the bench); clicking it prints the
  report in the DJ log (as the SCHEDULER row does). ASCII only; the How it works modal is untouched.
- `renderSet`: failed chunks are recorded with their times and counted through `stepFault`; at the end the verdict
  counts the chunks lost and the other failures caught during the render. A batch child with any of them posts
  `esBatchErr` ("the render is incomplete: 1 chunk(s) of 10 s lost (from 0:20)") instead of the WAV, so the batch
  logs it as failed and writes nothing; a single render (?render= / ?edit=) still downloads, named `...-INCOMPLETE.wav`,
  and the log says what was lost. (Also fixed in passing: the old "render error at m:ss" line used Math.round for the
  minutes and did not escape the message.)

**Measured** (tests/dw-step-faults-are-seen.js, a seeded tech house night):
- barMotion throwing for 14 minutes: v1.489 report "no unexpected failure", no badge; v1.490 "FAILED, the music
  played on: onBar: barMotion x545 (...)", badge "FAULTS 545".
- applyXfade throwing (blends only): v1.489 invisible; v1.490 counted, "onBar: applyXfade x116".
- a render whose third chunk throws: v1.489 delivered as a WAV / downloaded as `endless-set-render-1min.wav`;
  v1.490 fails the batch track / downloads `endless-set-render-1min-INCOMPLETE.wav`.

**Tests.**
- New `tests/dw-step-faults-are-seen.js` (sections 1-4; 7 checks fail on v1.489).
- `tests/ad-no-thrown-steps.js`: a new section, a seeded 16-minute night through tick() that blends (5 blends):
  no failure in the register, the report says so, and the strict mock refused nothing the app does not expect.
- `tests/bv-errors-are-seen.js`: each night (live, ECO, LITE) also asserts no failure in the register, at least one
  blend (measured 4-6 per 20-minute night over several runs), and no unexpected strict-mock refusal; the planted
  night also makes barMotion fail every seventh bar, which must be reported by the part's name.

**How it works (proposed).** "When something fails while the music plays -- a step the scheduler has to skip, a part
of a bar's DJ work, a ten-second chunk of an offline render -- the music carries on, and the failure is counted. A
FAULTS badge appears in the header with the count and stays for the session; clicking it prints what failed, and
where. A batch render with a lost chunk is reported as failed instead of being saved; a single render is saved with
INCOMPLETE in its name."

---------------------------------------------------------------------------------------------------------------
## N7. One failure in the per-bar work dropped beat one and the rest of the bar

**Cause (confirmed).** `onBar` ran its parts bare, from inside the step that plays beat one, so a throw in any part
skipped the rest of the parts (the blend, the commission) and that step's notes.

**Change.** `onBarPart(d, name, fn)`: each part (barFilters, barTextures, barGestures, barMotion, barAcapella,
applyXfade, barPrimary, barCommission) runs in its own try; a failure goes to `stepFault("onBar: <name>")`, with a
log line on the first and every 200th; the remaining parts and the step's notes play.

**Measured** (same night, barMotion throwing for 14 minutes): v1.489 0 beat-one kicks and 0 blends (399 and 5 in the
clean stretch before it); v1.490 403 beat-one kicks (92% of bars against 91% clean) and 5 blends.

**Tests.** `tests/dw-step-faults-are-seen.js` section 2 (fails on v1.489).

**How it works (proposed).** Covered by the N6 paragraph ("a part of a bar's DJ work ... the music carries on").

---------------------------------------------------------------------------------------------------------------
## N8. Tests that could not fail

- `tests/aw-bass-nervousness.js:70` passed a literal `true`. Now asked of the tables: `BASS_CHAR` gives "root" for
  both acid and big room techno, acid draws only the 303 and big room techno never does (sub/sub/moog).
- `tests/bb-bass-envelope-follows-the-grid.js:163` ended in `||true`. Without it the check FAILED -- and the engine is
  right: the probe measured the 303's own accent, which opens its cutoff x1.5 by design (`c*(acc?1.5:1)` in the 303
  branch), while the claim is that the generic `artF` is not applied on top. It now asserts that: velocity .4 to 1.0
  moves the 303's filter x1.00 (the other models x1.4 or more), and its accent is x1.50 (its own), not x2.25.
- `tests/b-midi-note-offs.js`: see N5 -- every printed count is an assertion.
- `tests/a-recorder-drain.js`: A1-A4 are assertions now (all chunks written across a Stop and a rotation, bytes, the
  rejected write said, the queue's cap and refusals). A mutation (segDrain that does not drain) makes it fail.
- `tests/aa-suite-hygiene.js`: new check 5 -- no `must(` has a literal `true` for its verdict (a small walker finds
  the second top-level argument; comments stripped, line numbers kept) and no suite writes `||true`. Run against
  v1.489's suites it flags exactly `aw-bass-nervousness.js:70` and `bb-bass-envelope-follows-the-grid.js:163`.

---------------------------------------------------------------------------------------------------------------
## N11 (the rest)

### The curation judge, and the extras
**Cause (confirmed, my numbers).** 80 commissions at the shipped defaults (RISK on, VARIANCE 100%, the dance-floor
walk), the curation winner observed at `dealCommit`: the groove contract decided 56 picks, the judge 24 -- and inside
the judge the fit's "voices identical to the last track" term flipped 4 of those 24 (it is worth 0.013 of a total per
voice; two candidates' totals sit a median 0.017 apart, p10 0.004, 30% under 0.01). 48 of the 80 winners were one of
the two extras, composed plain (no sketch). Above VARIANCE 100% a coin flip (`RND()<novP`) kept the DIFFERENT
candidate whatever the judge said. (The review's "36 unsketched" counted the queued record, which is a drums-only
bridge on some commissions; I count the curated winner.)

**Change** (behind `CURATION_UPGRADES={sketchExtras:true, noveltyTie:true}`, each half restoring v1.489 exactly when
false):
- `sketchExtras`: the extras are composed as the first candidate is: `composeOnKey(copy, s=>composeSketched(s,4))`
  (on the walk's key, so the old "extra off the walk's key does not compete" skip now rarely fires). The seed draw is
  the same `(RND()*2**31)|0` as before, so the DJ stream's consumption is unchanged.
- `noveltyTie`: `noveltyScore(t, prev)` (share of six voices that differ from the record playing) is returned by
  `judgeTrack` as `j.novelty`, beside the total and not in it; `fitScore` drops its novelty ask; the curation keeps
  the higher `total + curationNoveltyWeight()*novelty`, where the weight is `CURATION_NOVELTY.atDefault` (.005) at
  VARIANCE 100%, scaled linearly to 0 at 0% and to `.atFull` (.02) at 200%. The coin flip is gone; its log line
  ("curation (variance)") no longer appears; a decision novelty turned is logged "a near-tie, broken by novelty".
  `state.lastFp` is still kept (the switch-off path reads it).
**After** (same 80 commissions): groove 61, judge 19, novelty-broken near-ties 0, unsketched winners 0; 72 of 80
commissions ship a different record. The commission's composing step costs about the same in node (median 515 -> 526
ms, max 1276 -> 1307 ms over 20 commissions; the max was already above the 0.9 s lookahead on v1.489 -- worth a look
in Chrome, not mine to change). Fingerprint: 0 fields moved (the curation is outside composeTrack; the fingerprint
dump never commissions). At VARIANCE above 100% the coin flip's RND() draw no longer happens, so such a night's later
commissions draw differently; at 100% that draw never happened (novP was 0), so default nights are unaffected by it.
Page copy outside the modal updated to match: the VARIANCE slider's title and the TONIGHT panel's hint.
**Tests.** New `tests/dx-curation-and-small-ones.js` sections 1-3 (fail on v1.489). `tests/bx-curation-runs.js`
section 2's control updated: it planted the strong contract through composeTrack, which the sketched extras no longer
use -- it now plants through composeOnKey (and, with the switch off or on v1.489, on the first plain extra outside
composeSketched; the old plant landed on the sketch's own base compose, and its check passed on any groove decision).
It also now asserts that the winner IS the planted candidate.
**How it works (proposed, replacing the last two sentences of "Commissioning").** "With RISK on, three candidates are
composed -- each as four sketches with one committed to -- and the one with the stronger groove contract is kept; when
their contracts tie, the judge keeps the better record. Novelty only breaks a near-tie: the candidate that repeats
fewer of the playing record's voices wins a close call, and at high VARIANCE a less close one."

### A seeded render depended on localStorage
**Cause (confirmed).** `musicScore` read the Music Lab's learned weights from localStorage on every call, renders
included. **Change.** Under `RENDER.on` the store is not read. **Measured** (40 sketched commissions under RENDER.on,
a planted store vs none): v1.489 6 of 40 takes changed; v1.490 0. On the live page they still rank (6 of 40).
**Test.** `tests/dx-curation-and-small-ones.js` section 4 (fails on v1.489).

### options.strategy without an own-key check
**Change.** `developRecord`: `ownKey(MUSIC_STRATEGIES, prior.strategy)`. A TC8 code with strategy "constructor"
threw ("Cannot read properties of undefined (reading 'length')"); now it composes on the strategy the record would
draw. Valid codes are unchanged (an own key and a truthy lookup are the same for them). **Test.** dx- section 5.

### The strict mock (tests/lib/harness.js)
**Change.** On by default (`setup({lenient:true})` restores the old mock). Every AudioParam a node hands out --
from the default `mkParam` (now prototype-based: cheaper than the old one's per-param closures; ag-shared-room's peak
RSS went 1.57 -> 1.38 GB) or from a suite's own `mkParam` (through a Proxy with one shared handler) -- checks its
arguments as Chrome does and throws Chrome's error: TypeError for a missing or non-finite number, RangeError for a
negative time or time constant, an exponential ramp to 0 (float zero) or a curve duration <= 0, InvalidStateError for
a curve of fewer than two points; automation methods return the param, as Chrome's do. Sources: start() once, never
at a negative time (and a buffer source's offset/duration), stop() only after start() (unless a suite replaced
start()). Also: connect() to something that is not a node or a param, a buffer source given its buffer twice, a
WaveShaper curve that is not a Float32Array of at least two points (InvalidAccessError, as Chromium), osc.type =
'custom', and createDelay / createBuffer / createPeriodicWave / createScriptProcessor / OfflineAudioContext with
impossible sizes, AudioBuffer.getChannelData out of range. Nodes now start with Chrome's defaults where it mattered
(an unset buffer or curve is null, osc type sine, filter lowpass) and know their `context`. Every refusal is kept in
`MOCK_REFUSED` (count, kind by message and the place that asked -- sampled for the first 20 of each message, so the
timing suites are not slowed); `HARNESS_STRICT=report` prints them at exit; `MOCK_REFUSED.unexpected(allowRe)` lists
kinds a suite did not expect.
**What it found in v1.489, and what was done:**
1. `duckRumble` scheduled at a negative time when a kick lands in a context's first 1.0-1.7 ms (the kick plays
   `laneOff("kick")` early): Chrome's RangeError took the rest of the drum step with it (44 of 10,176 steps in
   ad-no-thrown-steps, whose first step is at 0; never live, where the first step is 0.1 s in). Fixed in the engine:
   duckRumble lets such a time go, as `duck()` always has. No sound change in a real night.
2. `deckSleep` stops every source a record made, and chordOrgan's Leslie LFO and chordRhodes's tremolo LFO are made
   and connected but only started when their free-running phase falls inside the note: stop() before start(), which
   Chrome refuses -- the app catches it and hushes it as "not started" (hundreds per night). Benign and expected; left
   alone (deckSleep is D1's area this wave, the LFOs wave 2's instruments). The tidy fix is to make those LFOs only
   when they will start. The night suites allow exactly this kind (`stop without calling start first @ deckSleep`).
3. Mock artifacts fixed in the harness, not the engine: an unset buffer read as a made-up param (playGrainPad then
   started a grain at NaN -- cw-shots-shown-are-played failed), nodes without `context` (disposeBenchDeck read NaN
   times -- y-bench crashed), and a suite (bi-chord-pad-voices) replacing start() without calling through.
Nothing else was refused anywhere in tests/. The emulator tools/wa2.js (the sound tier, renders) is still lenient: it
drops non-finite values and clamps negative times silently -- the same treatment would be worth doing there.

### Dead code
Checked against index.html, tests/ and tools/ (no reader anywhere), then removed: `MOTION_MATES`, the
`PRODUCTION_DNA` Proxy (comments that named it updated), `state._schedWarned` (both writes), `BENCH.sketches` and
`BENCH.sketchPick` (the same statement; the sketch buttons close over their own `sc` and `win`), and
`state._schedErrs` (replaced by the register, N6). The docs still describe `PRODUCTION_DNA` as a facade
(endless-set-architecture.md "The registry"; system-reference.md lines 27 and 2170) and `state._schedWarned`
(system-reference.md line 1150): update them with the docs.

### Not mine (skipped as briefed)
Safari and the guard worklet; the played motion plan and labels (A); clicks that compose (D1).

---------------------------------------------------------------------------------------------------------------
## For the integrator
- **The harness is strict now, for every suite.** Other packages' new suites were written against the lenient mock.
  If one fails at integration, run it with `HARNESS_STRICT=report node tests/<suite>.js` to see what was refused and
  from where. The likely class is a test that schedules its first step at t=0 while a voice subtracts a lane offset
  (start the suite's clock at AC.currentTime=1, as dw- and ad- do), or a genuine Chrome refusal in new engine code.
  `setup({lenient:true})` is the escape hatch for a suite that cannot be fixed in time.
- **onBar** is wrapped part by part: if D1 (N2/N3/N9) edits onBar, keep each part inside `onBarPart(d,"name",()=>...)`.
  The scheduler's catch in `tick()` (runDeck) now calls `stepFault`; `renderSet` has the verdict block before its
  encode. `errorReport` has a new first segment.
- **Curation** (`commissionNext`'s step at 1650 ms): only the extras' compose line and the judge block changed.
  Switches: `CURATION_UPGRADES`, `CURATION_NOVELTY`. Records do not change (fingerprint 0); nights do (72/80 picks).
- **No main-stream draws added or moved**; no new per-style tables.
- `fitScore` no longer has the novelty ask while `CURATION_UPGRADES.noveltyTie` is on, so the bench's and the song
  panel's "fit" and judgement totals read slightly differently (novelty is listed separately in `why`).
- Suites updated (all keep their intent): b-midi-note-offs, a-recorder-drain, aw-bass-nervousness,
  bb-bass-envelope-follows-the-grid, aa-suite-hygiene, ad-no-thrown-steps, bv-errors-are-seen, bx-curation-runs,
  tests/lib/harness.js. New: dw-step-faults-are-seen, dx-curation-and-small-ones.
- Suites run under the strict harness, one at a time, on the final copy, all passing: every suite in tests/ (a-*
  through z-*, including ca-scan-fixes, cm-, cn-, bv-errors-are-seen, q-scheduling-health, ax-stream-fingerprint and
  the new dw-, dx-), plus tests/sound/sa-renders-clean.js under the lock. Remaining refusals are only kind 2 above.
