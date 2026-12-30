# C2 -- harmony per style, bass cells, the psytrance walk, the contract flags, deep house (v1.490)

Package C2 of the v1.490 work: H29, Y2, Y4, Y8, Y9 of review-v1.488.md. Everything is in the registry (profile
facets / per-style tables) and read where the composer draws; every new draw is on a stream of its own; the three
taste changes sit behind one switch object, `STYLE_IDIOM={harm:true, bassCells:true, psyWalk:true}` (next to
ARR_VARIETY). With all three off (and deep house left out) the composition is v1.489 to the bit -- measured: over the
424-record fingerprint only `rules` / `music.rules` move, on 80 records of 10 styles, because those profiles carry the
new `harm` / `psyCell` fields and deep reggaeton lost its dead `dembow` flag (the recipe snapshots the profile).

Checks: `grep -cP '[^\x00-\x7F]' index.html` = 0; `grep -o '</script' index.html | wc -l` = 3.

---------------------------------------------------------------------------------------------------------------------

## Y2 -- harmony per style

**Cause (confirmed).** `composeTrackRaw`'s plan block: one draw `hr`, fixed thresholds (swing < .25, breakShift < .37,
loop4 < .45 in the epic wing, else one chord) for every style; jazz electronic's progression at a fixed `hPer=4`.
Measured on v1.489, 60 records a style (scratch census, same specs before/after):

| style | v1.489: plans (static/swing/shift/loop4/prog) | changes /64 bars | v1.490 | changes /64 bars |
|---|---|---|---|---|
| filter house | 45/33/15/7/0 % | 19.5 | 62/0/28/10/0 % (300 recs: 70/0/20/10) | 2.9 |
| hypnotic techno | 73/22/5/0 | 5.9 | 85/0/15/0 | 0.1 |
| uplifting trance | 67/15/13/5 | 7.5 | 8/15/13/63 | 24.8 |
| festival EDM | 53/32/8/7 | 13.5 | 28/25/0/47 (300 recs: 21/22/0/57) | 27.8 |
| trance | 58/28/7/7 | 9.6 | 20/35/18/27 | 21.2 |
| progressive house | 57/22/12/10 | 6.9 | 28/32/27/13 (300 recs: 24/35/19/22) | 10.9 |
| soul house | 63/23/13/0 | 6.8 | 43/42/15/0 | 8.6 |
| jazz electronic | prog, 4 bars a chord | 15.7 | prog, 1 or 2 bars a chord, turns over in 4 or 8 | 38.4 |
| deep minimal, dub techno | unchanged (no field) | 5.1 / 0 | identical | 5.1 / 0 |

**What changed.**
- `STYLE_HARM_DATA` (after STYLE_PAD_DATA), merged into the profiles as the `harm` facet:
  `{static, swing, shift, loop4, prog, per, to, vamp}`. Values per the review: filter house .7/-/.2/.1 per [2,4];
  hypnotic techno .85/-/.15; uplifting trance .05/.25/.15/.55 per 2; festival EDM .2/.2/-/.6; trance and progressive
  house .2/.35/.2/.25; soul house .35/.45/.2 (the .2 the review left unassigned went to the breakdown shift) to [5]
  per 2; jazz electronic prog 1 per [1,2]; deep house .2/.7/.1 to [5] vamp per 2.
  `to` = the swing's chord (scale offsets; a mode without a triad there keeps the plan's own pool, e.g. soul house's
  lydian-pivot major records). `vamp` = the swing alternates evenly (i-iv), only where the second chord is minor or the
  record major -- a major chord borrowed into a minor record keeps v1.385's tonic-three-bars-in-four, by the user's
  old complaint ("too many major chord stabs in a minor song"); so soul house (dorian: its iv is IV major) is *not* a
  vamp, deep house (aeolian: iv7 minor) is. A progression given `per` pads three chords to four slots (the last, the
  tonic, held over two) so it turns over on the phrase.
- The plan block is rebuilt around `hBuild(kind, rr, H)` (the v1.489 pool logic, unchanged, parametrised by the
  stream). **Main stream:** the v1.489 plan (`hpL`) is still built first, every draw from `r` exactly where v1.489
  took it (taped). A style with `harm` reads the SAME `hr` against its own cumulative odds (swing, shift, loop4, prog;
  static the rest, normalised). Same kind as v1.489 -> its chords come from the taped draws (a record whose plan does
  not change keeps every chord it had). Another kind -> its draws come from `rH` (`0x4841524D` "HARM"). The later
  conditional draws -- the phrase-end lift, `anticipate`, `fastTail`, the bass's `onBar`, the lead's `suspend` -- go
  through `hTwin(cL,cN)`: taken from the main stream exactly when v1.489's plan would have taken them, read for this
  record's plan (`rH` where only the new plan needs one). Result: **no main-stream draw moves**; measured on the
  fingerprint with only Y2 on: `harm` moves on 35 records, no other field on any record.
- Laws kept: `stillHarm` (dub techno) and the interlude bypass the facet; `qual()` (deep minimal's minor-only) applies
  to every pool; the lift still needs a static or swing plan and a major IV in the mode; the raised dominant rules are
  the v1.489 ones.
- `RULE_GROUP.harmony` and `RULE_LABEL` know `harm` ("harmony plan odds").
- Switch: `STYLE_IDIOM.harm=false` -> v1.489's plan on every record (verified: identical records).

**Tests.** `tests/dp-harmony-per-style.js` (new; fails on v1.489 with 17 checks, passes here, ~30 s): the shares
near the odds for the seven styles (160 records each, within .12), the contract laws (below), jazz electronic's
phrase, soul house's iv, dub techno / deep minimal / interlude laws, and the same-draws property (on vs off: the
45 styles without the field identical, the 9 with it differ only in `harm`).

**How it works (proposed).** *"How often a record leaves its one chord is the style's own. Filter house and hypnotic
techno hold one chord through the groove -- at most a shift in the breakdown, or for filter house its disco loop now
and then; uplifting trance loops its four chords on more than half its records and festival EDM on six in ten;
trance and progressive house swing, shift and loop in turn; soul house swings to its iv; deep house vamps i7-iv7,
two bars a chord; jazz electronic's progression turns over every four or eight bars, a chord every bar or two. The
plan is read from the same numbers as before, so a style that declares nothing plays exactly what it did. Until
v1.490 every style drew from one set of odds: filter house changed chord twenty times in 64 bars, against its
contract."*

**Integrator.** No main-stream draw added or moved. Harmony-related fields move on the 9 declaring styles only.
Note for a follow-up (not done, taste): the minor loop4 is v1.385's tonic-interleaved i-VI-i-III-i-VII, six slots,
so at uplifting trance's 2 bars a chord it spans 12 bars across 16-bar phrases.

## H29 -- contract laws and unread flags

**(a) the contract laws.** Verified with Y2 (dp, check 2): filter house's records whose groove swings or loops 40% ->
13% (its loop4 .1), chord changes 19.5 -> 2.5-3.2 per 64 bars (300 / 120 records); hypnotic techno 22% -> 0% (only
a breakdown shift, 0.1 changes per 64 bars). The review's 52-62% "change chord" counted breakdown shifts too; those
now remain only as the declared .2 / .15 shift.

**(b) the unread flags.**
- `strictFourFloor` -- *the review is half right*: the helper `styleContractStrictFour()` was never called, but the
  flag IS read: `resolveMusicRules` puts it on the recipe (`RR.strictFourFloor`, enforced on the contract's own terms)
  and the broken-cut draw (`brokenOn`) refuses a displaced fourth kick under it. Measured: 0 of 300 records of the 15
  strict styles that list a BRK_W appetite take the broken cut; with the recipe flag forced off, 32 do. So the flag
  stays and the dead helper is removed (comment in its place). dp check 6 asserts both (and `typeof
  styleContractStrictFour==="undefined"`).
- deep reggaeton's `dembow:true` -- read by nothing (profile and contract `hard`). The dembow it names is guaranteed
  by what is read: the kick pool, the snare at .98 (1 under the contract) on snPat's three displaced-tresillo cells,
  drawn among those that leave the kick alone (v1.489, H25), and `bassRule:"dembow"`. Measured 80 of 80 records: a
  dembow cell, none of it under the kick, the dembow bass. The flag is removed from the profile and the contract (a
  comment in the profile says why); the contract's "dembow kick/snare relationship" stays checked by
  `styleContractScore`. Composition unchanged (only `rules` moves on deep reggaeton records).

**How it works (proposed, one line).** *"A contract that keeps a style four-on-the-floor is read where the broken cut
is drawn: no record of a strict style takes it on a pure commission."*

## Y4 -- bass rhythm cells per style

**Cause (confirmed).** The `groove` rule: `rot(euclid(8..10,16), 0..3)` for all nine styles, a 50% kick dodge, l 1-2.
Measured (24 records a style): the nine styles' onset histograms 0.291 apart (mean pairwise L1; review 0.26), all
styles 0.874 (review 0.86); jazz electronic 20% of onsets on the beat (review 17%); hyperpop's mean note 1.5
sixteenths.

**What changed.**
- `BASS_CELL` (with BASS_CHAR / BASS_SKEL) and `bassCellFor(name, rr, kickSet)`: the review's cells, `x` onset, `o`
  an onset an octave up: walk `x...x...x...x.x.` (jazz electronic, organic beats, downtempo; hold .9), soul house
  `x..x..x...x.x...`, micro house `x..x.x...x.x..x.`, rominimal `..x...x.x....x..`, bassline `x..ox.o.x..ox.o.` (root
  under the beat, octave on the off-beat), hyperpop `x.......x...x...` (hold .95, glide reach 4, glide odds 1),
  chillwave (my choice) `x.......x.x.....` (hold .8: the band's lazy one, three and its "and"), deep house
  `x.....x.x.....x.` (hold .7). Per record: 1 or 2 moves of a sixteenth (off-quarter onsets first, never the downbeat,
  never onto the kick or another onset), on its own stream `0x4243454C` "BCEL".
- In the groove branch: the Euclid is still drawn (rb keeps its first two draws); a cell replaces the onsets; the
  rule's pitches (dg walk, 22% octave), glides (BASS_GLIDE only; reach 3, a cell may say 4 -- the slide law's limit),
  velocities and the 4-bar answer are unchanged. `o` = the note it answers + 12; the `octave` charPass is skipped for
  a cell that places its own octaves (bassline), every other BASS_CHAR pass runs as before. A cell's lengths come from
  the gap to the next note x (the cell's hold or the character's BASS_HOLD), computed after the last pass that moves a
  note (new block after the hold/accent/slide passes).
- Kick gate: the rule's 50% "dodge the kick" coin is not tossed for a cell's own onsets (they are written with the
  kick: the walk's quarters, the bassline's roots); a mutation never lands on a kick. Note floor untouched (it fires
  only under 3 notes; no cell has fewer). Slides only on gliding models (unchanged check).
- The bass writer's own stream (`rb`) shifts *inside* these styles' bass (fewer onsets, fewer per-note draws);
  nothing outside the bass and what reads it moves (dq check 6: title, artist, kick, sections, harm, scale, bpm,
  camelot, clap, snare, the voices identical on vs off).
- Switch: `STYLE_IDIOM.bassCells=false` -> the v1.489 Euclid (verified: identical records).

**Measured after.** The nine styles 0.291 -> 0.955 apart; all styles 0.874 -> 0.966 (with deep house 0.969; ten
groove styles 0.947); jazz electronic on the beat 20% -> 75%; hyperpop 5.3 sixteenths a note; bc-bassline-distinctness
(T12): indistinguishable style pairs 50/1326 (3.8%) -> 29/1378 (2.1%) -- the closest pairs left are the three walk
styles, which share one cell by the review's design.

**Tests.** `tests/dq-bass-cells.js` (new; fails on v1.489 with 6 checks; passes here, ~4 s).
**Updated:** `tests/ck-scan471-bass-kick.js` section 1 -- its sample-size controls (`wN>40` written slides, `sl>200`
played) assumed the Euclid's glide density; the cells glide less (walks of quarters, long notes). Written sample
doubled (GROOVE x6 records, 62 slides), played threshold 200 -> 50 (68 measured); the substance (0 slides from
another pitch, 0 from no note / too far) unchanged.

**How it works (proposed).** *"The groove rule -- the bass of micro house, chillwave, downtempo, jazz electronic, soul
house, rominimal, hyperpop, bassline, organic beats and deep house -- plays the style's own one-bar cell: a walk of
quarter notes for jazz electronic, organic beats and downtempo, the root under each beat and its octave on the
off-beats for the bassline, three long gliding notes for hyperpop, and so on, each record moving a note or two by a
sixteenth and holding each note most of the way to the next. Until v1.490 all of them played the same eight to ten
evenly spaced notes and could hardly be told apart."*

## Y8 -- psytrance's roll

**Cause (confirmed).** `bassRuleX==="psylock"` wrote `rootMidi` on all 12 plucks; 20 of 20 records one line, one
pitch class.
**What changed.** The psytrance profile's `psyCell` (4 cells: bar 2 on the b2; bar 2 to the b7 from beat 3; every bar
to the b7 from beat 3; the last beat on the b2), per beat, scale degrees (0 root, 1 the b2, -1 the b7 below), drawn
per record from `0x50535957` "PSYW"; bar B (`bassAlt "2bar"`, every other bar) answers, its last pluck +12. The
rhythm, the velocities (their rb draws) and l=1 are the law's, unchanged; psy does not glide. `RULE_GROUP.bass` /
`RULE_LABEL` know `psyCell`. Switch `STYLE_IDIOM.psyWalk=false` -> the root on every pluck.
**Measured.** 20 records: 1 -> 4 distinct lines, 20 -> 0 on one pitch class; every note the root, b2 or b7 (or their
octaves); 12 plucks a bar, none on the beat, all l 1.
**Tests.** `tests/dr-psytrance-walk.js` (new; fails on v1.489 with 5 checks).
**How it works (proposed).** *"Psytrance's roll keeps its three plucks after every kick and now walks: each record
draws a cell whose every other bar answers -- up to the phrygian flat second, or down to the flat seventh -- with that
bar's last pluck an octave up. Until v1.490 every psytrance record played one note from its first bar to its last."*

## Y9 -- deep house, the 54th style

**What was added** (appended LAST to STYLE_PROFILE_DATA: track codes carry the style index; `STYLE_COUNT_AT_V1283`
53 -> 54):
- profile: tempo 118-124, swing 10-18 ms, four on the floor, bdKickOut .7, lazy .3, majorOdds .12, voxChops .3,
  voicings m9 / m7 / m11 / m9+11, bass `["m1","m1","sub","glide"]` + `bassRule:"groove"` (its BASS_CELL), kick family
  `deep` (near 909 .2, thump .15), chords `["organ","rhodes","rhodes","organ","piano"]` modes stab/pad, chdFx
  {dly 1.15, rev 1.3, ring 1.15}, organ-house stab pool, aeolian (the iv a minor seventh), snare .1, hclap .3, arp
  .12, crush .14, vinyl .6, tilt -1.5..+.5, eCap 7, arr "rolling", adj soul house, lo-fi house, micro house, filter
  house, afro house, deep minimal (made bidirectional at load: all six list it back).
- contract "warm keys over a patient vamp" (strictFourFloor; hard: four-floor, rolling, groove bass rule, the bass
  pool, the keys, chdProb 1, no degrade, arp .12) and a `styleContractScore` branch (four-floor, warm keys, organ or
  sub bass).
- tables: BRK_W .08, IL_W .8, TOM_W .4, PAD_W .55, FX_W 1.3, TURN_W .35; STYLE_PAD_DATA {PAD_ORGANIC, lp .9};
  STYLE_HORIZON_DATA wide (shim .35, lp 4600); STYLE_MOTION_DATA grooveFilter, chordFilter, padFilter, chordSpace
  d .95; STYLE_HARM_DATA (the i7-iv7 vamp); MUSIC_STYLE_ROWS ['persistent suspension dialogue',16,'keys','preserve'];
  PUMP .42; BASS_CHAR root-fifth; BASS_CELL; ARCHETYPES (organ vamp .4, rhodes and strings .35, late-night bass .25);
  HYBRIDS "deep house|soul house" ("gospel keys": the pair the v1.463 note says was meant); AMB_PREF urban/nature;
  kitAffinity's analog list; PHASE_POOLS doors, building, afterhours, sunrise (so THEMES); the recipe regression
  corpus (deep house / MIRA); the request dropdown `<option>`.
- Automatic, no entry needed: the corpus preference chain (`tGenre.indexOf("house")` -> house, tech, tr9), the tempo
  window and the four-on-the-floor walk (its tempo band and fourFloor), v1.489's ohOffTheBackbeat (four-floor), the
  keys wing regex (/deep/), the kick family and flavours.
**Measured (40 records):** all compose and validate (judgeTrack valid 1), contract met 40/40, four on the floor
40/40, bass m1 23 / sub 12 / glide 5, keys organ 17 / rhodes 14 / piano 9; plans (200 records) swing 66%, static
24%, shift 10%, every swing i7-iv7 at 2 bars, both minor; 0 of 91 open-hat steps on the clap; 31 of 40 breakdowns
without the kick. A 4-bar render of its first peak: rms -11.1 dBFS, peak -2.7, no bar silent, bass lane -15.7 dBFS,
chord lane -30.7 (the keys sit low, as the level plan puts every chord lane).
**Tests.** `tests/ds-deep-house.js` (new; fails on v1.489) and `tests/sound/ds-deep-house-plays.js` (new, sound tier,
~12 s under the lock; fails on v1.489: the render composes filter house). p-judging passes with 54 styles.
**Updated:** `tests/bz-gaps-closed.js` (the hybrid count 4 -> 5), `tests/y-bench.js` (two labels said "53 styles";
they read STYLE_NAMES.length now). No suite asserted the count 53; the rest iterate STYLE_NAMES.

**For C1 (not added by me, per the brief):** deep house's fills -- sparse: a clap flam or an open-hat/conga lift at the
phrase end (the house wing's), the snare roll rare (its snare is .1); 909 rolls not at all. FILL_W about .35 (soul
house's neighbourhood). Swing feel: a modest shuffle (the profile's 10-18 ms); per lane, the hats and percussion full,
the keys about .9-1.0 of it and the bass .9 (Y6's rule for swing >= 12 ms), so the organ stabs sit with the hats.
Corpus rhythm odds for the stabs low (about .3): its organ stab templates (off-beat 2/10, 2/6/10/14) are the style.

**How it works (proposed).** *"<b>Deep house</b>, the 54th: four on the floor at 118-124 BPM with a modest swing, warm
minor seventh and ninth chords on organ and rhodes over a pad, an M1 organ or a sub bass, an i7-iv7 vamp two bars a
chord, open hats off the clap, the patient rolling form, breakdowns that may drop the kick -- Larry Heard, Kerri
Chandler, the Moodymann side of Detroit."* The panel's prose that says 53 (for the integrator): "22 of the 53 are
dorian" (the scales paragraph; deep house is aeolian, so 22 of the 54). The spans howStyleCount (53) and
howContractCount (42) are filled at load (54 and 43). The harmony paragraph ("One chord stays the default, but a track
may carry exactly one idiomatic device ...") and the bass paragraph ("Per-style bass laws can replace the walk
wholesale -- psytrance's every-offbeat gallop ...") want the Y2 / Y4 / Y8 sentences above; the Styles paragraph's
artist list could add Larry Heard and Kerri Chandler.

## Fingerprint (vs /tmp/fpd/c489.json, 424 records)

- **Deep house left out of the registry** (Y2 + Y4 + Y8 + H29): 136 records of 17 styles move (8 each: the 8 harm
  styles, the 9 groove styles, psytrance, deep reggaeton); 288 records of the other 36 styles identical.
  Fields: rules / music.rules 80 (profile facets), bassB 80, bass 78, bassAlt 8, harm 35; downstream of the bass
  (they read it by design): lowEnd.evidence 74, music.paletteFingerprint 74, gainTrim / field / __gt 72, theme 60,
  prc2Pat 55, hatLean 46, ilock 45, chords 42 (the stab answer and collisions read the bass), lowEnd.relationship /
  duckAmount / recoverySeconds 26, phrase 25, chdAns 24, lowEnd.hp 23, voice.rum 22, tom 22, lowEnd.gate 3.
  No main-stream field (title, kick, sections, voice.*, harm outside the 9, ...) moves on any record.
- **With deep house**, the same (seed, style) pairs as v1.489 (scratch/dump53.js): 160 records -- the 136 above plus
  24 of deep minimal, afro house and lo-fi house whose only change is `rules` (their adjacency gained deep house).
- **The dump as it is** (style i % 54): 391 of 424 records move (every index re-maps to another style).
- All three switches off, deep house out: rules / music.rules on 80 records, nothing else.

## Suites run (all pass unless said)

New: dp-harmony-per-style, dq-bass-cells, dr-psytrance-walk, ds-deep-house, sound/ds-deep-house-plays (each fails on
v1.489 in C2-old). From the brief: k-voicing-degrees, w-minor-ninth, x-pad-chord-separation, be-every-song-has-harmony,
bw-harmony-every-section (run in four slices of its catalogue section through a temporary copy -- the tool's time cap
was below its run time; every slice and every other section passed), da-dub-chord, ba-bass-line-exists,
bc-bassline-distinctness, aw-bass-nervousness, bb-bass-envelope-follows-the-grid, av-bass-integration,
az-low-end-ownership, ay-sub-character, ck-scan471-bass-kick (updated), cj-scan471-composer, n-tables-and-lanes,
cq-dance-floor, p-judging, r-planner-and-streams, j-corpus-determinism, z-how-it-works, de-arrangement-variety,
dd-producer-lean, bs-every-asked-mode-exists, bx-curation-runs. Also: aa-suite-hygiene, y-bench (updated),
bz-gaps-closed (updated), ca-scan-fixes, ak-framing-not-breakdown, cd-dub-techno-thinned, ci-scan471-phrase,
bk-groove-filter-ride, cz-kick-off-the-snare, cy-open-hat-off-beat, s-opening-screen, c-track-code-context,
ad-no-thrown-steps, cx-kick-flavours, ce-openkick-kick, cr-horizon, ct-pad-motion, cm-scan471-dj,
cc-scan-fixes-scheduler-dj, dg-ears, q-scheduling-health. **ax-stream-fingerprint fails, as it must** (not re-baselined).

## Merge notes for the integrator

- Lines I touched that other packages may also touch: the STYLE_APPETITE_DATA lines (BRK_W, IL_W, TOM_W, PAD_W, FX_W,
  TURN_W: deep house appended at each table's end -- C1 adds FILL_W etc. nearby), PHASE_POOLS (D1's night), the
  composer's harmony block and `harm.anticipate` block, the groove/psylock branches, the hold-pass tail, RULE_GROUP /
  RULE_LABEL, MUSIC_STYLE_ROWS, the archetype and hybrid tables, the request `<select>`.
- New streams: `0x4841524D` (HARM), `0x4243454C` (BCEL), `0x50535957` (PSYW). No main-stream draw added, removed or
  made conditional.
- New registry: STYLE_HARM_DATA (+ profile `harm`), BASS_CELL + bassCellFor, profile `psyCell`, STYLE_IDIOM.
- Removed: `styleContractStrictFour` (never called), `dembow:true` (profile and contract hard).
- If C1 gives a per-style blend length or the DJ a per-style blend factor, deep house wants the long end ("long
  patient blends"); today it gets them from the rolling form and the resident's patience (no per-style blend field
  exists, and the blend code is D1's).
