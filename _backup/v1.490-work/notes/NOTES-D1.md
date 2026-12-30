# D1 -- the night (v1.490): N2, N3, N4, N9, N10, S8, compose-on-click (N11)

All changes are in index.html (scheduler, DJ, buttons, resume); nothing in the composer. Fingerprint: the 424-record
dump against /tmp/fpd/c489.json moves **0 fields** (no record composes differently). No new draw on any stream: the key
clash reuses the transition's existing `fxRoll`, the echo throw keeps its draw where it was and decides after it, and the
jam's `RND()` calls are unchanged. ASCII check 0, `</script` count 3.

Measurement tool (not in the patches): `out/night-census.js` runs nights through the real scheduler
(`node night-census.js <root> plain|cuts|jam <seed0> <nights> <minutes> <out.json>`, `HABITS_OFF=1` switches S8 off;
`night-census-sum.js` summarises). All before/after numbers below are from it, one night per process (a process's
history changes later nights), v1.489 = /tmp/v490/D1-old.

---------------------------------------------------------------------------------------------------------------------
## N2. JAM runs a record past its written sections -- fixed

**Cause, confirmed.** `sectionAt` returned `sections[3]` past the written sections (a jam grows `totalBars` 64 at a time
but not the sections). The interlude has 3 sections, so every step threw (dt-jam-and-cuts on v1.489: 1,698 caught
steps, the interlude grown to 180 bars, nothing after it); other records played their fourth section past the end, and
after a release; the tick renamed the jam's section `"jam"`, so everything gated on the name (anthem, vocal hook, drop
riff, lead, the pad's room) stopped. Also JAM grew a drums-only bridge (312 bars in the test) and shelved its successor.
Found next to it: JAM pressed during a handover (the v1.489 N1 path) set `transport.targetBpm` to the *leaving*
record's tempo, so the record it then held played at the wrong tempo -- fixed by the same "record it lands on" logic.

**What changed.**
- `jamHolds(tr)` (not the closer, the interlude or a bridge) and `jamLive(d)`; barPrimary's JAM branch, the tick's live
  mask and the contrast's fill check use them. A bridge or an interlude is waited out: it plays its own length, hands
  over, and the jam holds the record after it.
- `jamTake(tr,bar)` records `tr._jam={sec,from,held,written}` when the jam takes hold: the section written at that bar
  (past the written end, the section an earlier jam held). A frame is not held (`JAM_FRAME`: intro, prelude, outro,
  re-entry, interlude): pressed in an intro the jam holds the first body section after it, in an outro the last before.
- `sectionAt`: from `J.from` the held section while the jam holds the record (`J.held&&state.jamOn`), and past the
  written sections after a release; the fallback past the sections is the held section or the last one, never
  `sections[3]`.
- The tick keeps the section's own name (`sec0={...sec0,m:J.m,f:J.f}`); the live mask still random-walks the parts.
- JAM button: works out the record the jam lands on (the incoming in a blend, the slam's record, else the primary); only
  if it can be held are the cued record and the bridge's successor shelved and the tempo set (to that record's);
  waiting on a bridge/interlude it says so. Release: `_jam.held=false` (and the cut-back is on a phrase, N3).

**Behaviour change to know:** while a jam holds a record its section no longer advances through the written arrangement
(v1.489 walked on through breakdown, peak II and even the written outro, under the jam's mask): it stays in the
section it was pressed in -- "keep the section JAM started in". Released inside the written arrangement, the record
resumes its written sections from that bar.

**Measured.** dt-jam-and-cuts: interlude 0 thrown steps (v1.489: 1,698), keeps 52 bars, hands over, the jam holds the
next record; a record jammed in "peak II" plays 55 bars under "peak II" (v1.489: "jam"), 24 bars past its written end
still "peak II" (v1.489: the fourth section, the first "peak"), released: 39 bars of peak II then 8 of outro; pressed in
the intro it holds "groove"; a bridge keeps 56 bars (v1.489: 312) and its successor comes in. Jam nights (2 x 40 min,
JAM held 4-6 min): 0 step errors either way; handovers after a release on the phrase 8/8 (v1.489: 0/8).

**How it works (proposed, Handovers paragraph):** <b>JAM</b> holds the record in the section it was pressed in &#8212;
a peak stays that peak, under its own name, so its anthem, its hook, its riff and its lead play on &#8212; while the live
mask walks its parts; pressed in an intro or an outro it holds the nearest body section. It never holds the beatless
interlude or a drums-only bridge: those play out, and the jam holds the record after them.

---------------------------------------------------------------------------------------------------------------------
## N3. Every user cut ends mid-phrase -- fixed

**Cause, confirmed.** Request `bar+40`, FORCE `bar+1+len` / `bar+24` / again `bar+2|8`, code/favourite `+40/+16`, CLOSE
`+34/+44`, JAM release `bar+cap+16`. A blend fires only when what is left is a whole number of phrases (blendLenFor
floors to 8), so the cut decides where it starts. Four nights with a hand on the buttons (request, FORCE, code,
favourite, JAM every 3-6 min; v1.489): 13/30 handovers after a cut and 1/7 after a jam's release started on the
outgoing's phrase (14/37; the review's 6/36), uncut 35/37 (the two misses: the interlude, see "not done").

**What changed.** `phraseCut(tr,bar)` (next to `endBars`): the first phrase start (phraseAt, P=8) at or after `bar`, at
most 7 bars on, never past `endBars(tr)` (the record's end or an earlier cut); left as asked if no phrase starts within
7. Used by the request, FORCE (all three cuts), cueCodeTrackNow, CLOSE and the JAM release. The mix-in log says
"phrase-aligned" only when the blend's first bar is a phrase start ("mix-in N bar(s) into the outgoing's phrase"
otherwise). FORCE with a record cued now blends from the next phrase start (up to 7 bars after the next bar) at full
length; its log says "on the next phrase" then.

**Measured.** Same four nights (v1.490): after a cut 30/30, after a release 5/5, uncut 34/35. dt-jam-and-cuts section 4:
all eight cut kinds land on a phrase start within 7 bars (v1.489: 0/8); section 5: a 40-minute night, 7/7 (v1.489 4/7),
and "phrase-aligned" said exactly of the blends that are.

**How it works (proposed, Handovers paragraph):** A hand on the buttons &#8212; a request, FORCE, a code or a favourite,
CLOSE, a jam&#8217;s release &#8212; brings the handover forward to the next phrase the record can reach, at most seven
bars on, so the blend still starts on the outgoing record&#8217;s phrase (FORCE blends from the next phrase rather than
the next bar), and the log calls a mix phrase-aligned only when it is.

---------------------------------------------------------------------------------------------------------------------
## N4. Pasted codes and favourites ignore key distance -- fixed

**Cause, confirmed.** No key term in `blendLenFor` or the move. The walk only commissions wheel neighbours (0 handovers
three or more steps apart in six plain nights, before and after), so it is codes, favourites and history replays.
In the four "cuts" nights (v1.489), 7 handovers 3-5 steps apart: blends of 8, 8, **32**, 8, **24**, 8, 8 bars, four of
them plain crossfades (both harmonies laid over each other).

**What changed.** `KEY_CLASH_STEPS=3`, `keyGap(out,inc)` = camDist of the keys the two *play* (camPlayed /
camPlayedOut). blendLenFor caps at 8 ("N steps apart on the wheel" in the log); barCommission replaces the move with
`bassSwap` or `hpOut` on the same `fxRoll` (the wizard's cut stays); applyXfade's bassSwap also takes the outgoing's mid
band out at the trade when the keys clash (the outgoing's harmony, with its lows).

**Measured.** Same nights (v1.490): all 7 key-clash handovers 8 bars, hpOut or bassSwap. du-keys-tail-clicks: six
pasted codes 3-6 steps apart: 8 bars each, hpOut/bassSwap, the mids at 0.00 after a swap's trade (v1.489: 8-24 bars,
hiTrade/roll/plain); a code in the same key keeps its 32-bar blend.

**How it works (proposed, Handovers paragraph):** Two records three or more steps apart on the wheel &#8212; a pasted
code, a favourite or a replay can come from anywhere &#8212; are never laid over each other for long: the blend is eight
bars, through a high-pass out or a bass swap that takes the outgoing&#8217;s mids with its lows.

---------------------------------------------------------------------------------------------------------------------
## N9. The deck sleep cuts the night's last four seconds -- fixed

**Cause, confirmed.** endTrack runs inside the closing deck's step (`withDeckAudio(d._resources,...)`), so the two
`atTime` sources were the deck's; `deckSleep(d,T+1.5)` stopped them, the fade and the stop came at 1.5 s.
**Changed:** both timers made inside `withDeckAudio(null,...)`. **Measured** (du section 2): the night stops 4.05 s after
the closer (v1.489: 1.65), its last ramp to silence starts at 3.65 s (v1.489: 1.65).
**How it works (proposed, The night):** When the closer ends the night rings out for four seconds &#8212; the reverb,
the echo, a recording&#8217;s tail &#8212; and fades to silence before the clock stops.

---------------------------------------------------------------------------------------------------------------------
## N10. Resuming a saved night -- fixed

**Cause, confirmed.** saveNight kept only the primary's code. **Changed:**
- `nightKeep()`: the record that stays (incoming in a blend, slamPending in a brake, a bridge's successor --
  `afterBridge` or a queued non-bridge -- in place of a bridge); snapshot `ver:2` (`NIGHT_SNAPSHOT_VER`), `closer`,
  `closing`. A snapshot without `ver` is read as v1.489's and resumes as before.
- `cleanResume(s)`: every field read as input (own keys for theme/style, numbers clamped to their controls' ranges,
  persona/producer indexes folded like cleanSpec, the history's entries rebuilt as plain strings/numbers, tempoWin kept
  undefined vs null as before). start() reads `cleanResume(state.resume)`; the style and theme checks are `ownKey`.
- start(): a resumed closer is `closerize`d and the close re-armed (`state.closing`, `closeAt`); an armed close stays
  armed; the resumed record is not re-entered in the history when it is the last entry.
- `startNight()` wraps start() for the START and RESUME buttons: on a throw the clock stops, the half-built context is
  closed, the overlay comes back, and the resume button (shown, disabled) says what failed; START plays a fresh night.
- `closerize(tr)`: the closer's long goodbye in one place (CLOSE, commissionCloser, resume).
- The resume button's title (overlay, not the How-it-works modal) now says the record that stays restarts.
**Measured** (dv section 1-2; v1.489 in brackets): mid-blend -> the incoming (the leaving record); bridge -> its
successor (a 104-bar record with its bass from the bridge's code); closer -> the closer, closing on (forgotten); close
armed -> armed (forgotten); history 2 -> 2 (3); `ver` 2 (none); a v1.489 snapshot resumes; personaIdx 99 + theme/style
"constructor" -> plays, real persona, no theme, deep minimal (start threw "reading 'name'"); a start that throws -> the
screen is back (gone).
**How it works (proposed, The night):** A saved night resumes where it stood &#8212; in a blend the record coming in, in
a bridge the record after it, with the close armed or the closer playing the close &#8212; and the snapshot is read as
input: a value out of range is folded back or left out, and a start that fails brings the opening screen back.

---------------------------------------------------------------------------------------------------------------------
## N11 (part). Clicks that compose -- fixed

**Changed.** CLOSE and `cueCodeTrack` (the code box, favourites, history replays) raise `state.heavyTask` (the 0.9 s
window a commission uses) and compose `CLICK_COMPOSE_MS`=150 ms later (`cueCodeTrackNow`; the closer's `mk`), lowering it
in a `finally`. Offline (RENDER.on) they compose at once. CLOSE takes the shelved record off the queue at the click, and
`state.closerDue` keeps commissionCloser from composing a second closer meanwhile; a closer that fails to compose
leaves the close armed (the next bar's commissionCloser tries). **Measured** (node, 6 clicks): CLOSE 29-58 ms inside the
click -> 0.1-0.4 ms; a code 18-49 ms -> 0.1-0.4 ms; du section 3: 0 compositions inside the click (v1.489: 1), the
scheduler 0.99 s ahead on the next tick, the record cued after the delay, one closer.
**How it works (proposed, one sentence wherever CLOSE is described):** A click that composes &#8212; CLOSE, a code, a
favourite &#8212; widens the scheduler&#8217;s window first and composes a moment later, so the click never holds up the
music.

---------------------------------------------------------------------------------------------------------------------
## S8. The DJ's habits -- behind `DJ_HABITS={bridges:true, throws:true}` (on), next to DJ_MOVES

- **bridges**: the commission bridges a gap of `BRIDGE_GAP`=6 BPM or more (was 3), a chapter jump or a change of grid
  as before; smaller gaps are ridden by the pre-match. Off: `>=3`, exactly v1.489.
- **throws**: the throw's draw stays where it was (`d.barCache.r()` under the same conditions), then `throwSpaced`
  decides: at most once per `max(16,every)` bars on the record's phase, at 60%, and never while another throw (either
  deck) is ringing (`state.throwUntil`, 12 s). Off: `roll<.8`, exactly v1.489.
- **Shares, six plain nights x 50 min, before -> after:** handovers into a bridge 20/92 (21.7%) -> 11/86 (12.8%; most of
  the rest are chapter jumps); records throwing every 8 bars: a throw ringing a median 53% of the record (max 68%) ->
  20% (max 30%); every-16 records 25% -> 18%; time with two throws ringing at once 59 s -> 0; share of the whole night
  with a throw ringing 15.8% -> 7.3%.
- **Switch off restores v1.489 exactly**: the six nights with `HABITS_OFF=1` give identical handovers, bridges, throw
  counts and shares to v1.489 (92 handovers, 20 bridges, 246 throws).
- dv sections 3-4: gaps 3 and 5 ridden, 6, 9 and a jump bridged, off -> 3 and 5 bridged; a minimal 909 record that
  throws every 8 bars: 4 throws in 200 s, ringing 24%, 29.5 s apart at the closest (off: 11, 65%, 14.8 s).
- **How it works (proposed, Handovers):** a drums-only bridge comes where the tempo gap is six BPM or more (a smaller one
  the DJ rides on the pitch fader), on a chapter jump or a change of grid; an echo throw comes at most once in sixteen
  bars, and never while another is still ringing.

---------------------------------------------------------------------------------------------------------------------
## Tests

New (each fails on v1.489 in /tmp/v490/D1-old, passes here):
- `tests/dt-jam-and-cuts.js` (N2, N3; ~22 s): 13 of 14 checks fail on v1.489.
- `tests/du-keys-tail-clicks.js` (N4, N9, N11; ~11 s): 6 of 9 fail on v1.489 (the 32-bar control, the 0.9 s window
  and "one closer" are regression guards that pass on both: v1.489 widened the window too, after composing, for the
  kick's render).
- `tests/dv-resume-and-habits.js` (N10, S8; ~7 s): 14 of 16 fail on v1.489 (the v1.489-snapshot check and "6 and 9
  bridged" pass on both).

Updated (legitimately broken):
- `tests/d-closing-plan.js`: drains its timer queue after the CLOSE click (the closer is composed 150 ms later).
- `tests/cm-scan471-dj.js` section 7: runs the click's own timers before reading the queued closer.
- `tests/cn-scan471-transitions.js`: the VELDT bridge night runs with `DJ_HABITS.bridges=false` (it checks how a bridge
  plays and needs three; with the habit it drew two); FORCE "blends from the next phrase, at the full length" (was the
  next bar; the second-press check is unchanged); the 76-bar record is composed in the outgoing's key (at 3 steps the
  key cap made the "third of the record" check pass for the wrong reason).

Run and passing here: the three new suites, db-handover-buttons, d-closing-plan, cm-scan471-dj, cn-scan471-transitions,
cc-scan-fixes-scheduler-dj, q-scheduling-health, bu-one-clock, cq-dance-floor, cs-backspin, bv-errors-are-seen,
o-hold-spec-field, c-track-code-context, s-opening-screen, a-start-button, cg-blend-view, dg-ears,
de-arrangement-variety, and those that grep for what changed: ab-sweeper, ah-guards-report, an-paint-loop,
aq-v1405-fixes, au-cut-not-composition, bk-groove-filter-ride, br-one-owner-per-setting, bz-gaps-closed,
cb-scan-fixes-voices-mix, ce-openkick-kick, ci-scan471-phrase, cj-scan471-composer, ck-scan471-bass-kick,
co-scan471-instruments, cp-motion-groups, cu-cpu, cw-shots-shown-are-played, cy-open-hat-off-beat,
cz-kick-off-the-snare, l-corpus-mismatch-paths, r-planner-and-streams, t-planner-drums, z-how-it-works, aa-suite-hygiene.
Note: cm-scan471-dj and cn-scan471-transitions take 70-75 s here.

---------------------------------------------------------------------------------------------------------------------
## For the integrator

- **Edits inside onBar's parts (D2/N7 wraps them):** barGestures (the echo throw), barPrimary (the JAM branch: `jamHolds`,
  `jamTake`), barCommission (the honest mix-in log, the key-clash move). All local lines; no structural change.
- **sectionAt** gained the jam's held section and lost `sections[3]`; package A (motion/playback) reads sectionAt in many
  places -- unaffected unless a jam holds the record.
- **tick / scheduleDeckStepBody:** the jam block uses `jamLive`/`jamTake` and keeps `sec0.n`.
- New globals: `phraseCut`, `jamHolds`, `jamLive`, `jamTake`, `JAM_FRAME`, `KEY_CLASH_STEPS`, `keyGap`, `DJ_HABITS`,
  `BRIDGE_GAP`, `throwSpaced`, `NIGHT_SNAPSHOT_VER`, `nightKeep`, `cleanResume`, `startNight`, `closerize`,
  `CLICK_COMPOSE_MS`, `cueCodeTrackNow`; state fields `closerDue`, `throwUntil`, `tr._jam`.
- Switches: `DJ_HABITS.bridges`, `DJ_HABITS.throws` (S8, taste). N2-N4, N9-N11 are bug fixes, not switched.
- No main-stream or composer draws; fingerprint unchanged (0 fields / 424).

## Not done / left as found

- The interlude's own hand-on: its 12-bar re-entry phrases 8+4 and its blend out starts at bar 44, four bars into a
  phrase (the two uncut misses above). Not a user cut; outside N3.
- CLOSE pressed while JAM holds a record: the jam keeps clearing the cut, so the closer waits for the release
  (pre-existing; not in my items).
- Cueing a code while the close is armed still replaces the queued closer, as in v1.489 (now 150 ms after the click).
