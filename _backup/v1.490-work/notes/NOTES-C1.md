# C1 -- rhythm and form of the styles (H27, H28, Y5, Y6, Y7)

Work copy `/tmp/v490/C1` (v1.489 + this package), v1.489 copy for the failing runs `/tmp/v490/C1-old`.
Deliverables: `out/index.patch`, `out/tests-tools.patch`, this file. ASCII check 0, `</script` count 3.

Measurement scripts (not deliverables, kept for the integrator): `/tmp/v490/C1/work/` -- `run.js` (evaluates a script in the
app scope of any copy), `fills.js` (fills and boundary rolls per style, from `barMutations`), `stabs.js` (stabs a bar,
corpus use), `sched.js`+`swing.js` (the scheduler, every voice timed against the step and the hat), `trace.js` (a hash
of every voice call of whole records, to prove "unchanged"), `fpdiff.py` (fingerprint field diff). Records: 24 a style
for the counts, seeds salted by the style's index; the review's own counts were on other seeds.

---------------------------------------------------------------------------------------------------------------------

## H27 -- fills and 909 rolls that ignore the style

**Cause, as found in v1.489.** Confirmed. The phrase-end fill is `barMutations`' `fill: phraseAt(tr,bar).last` -- the
last bar of every 8-bar phrase of its section -- played in `stepBreaks` (the 909 snare on 2-3 of steps 13-15 where
the record has a snare and the section a clap) and `stepPercussion` (the percussion's accent at .9 on those steps where
the section has percussion). Nothing reads the style. Over 24 records a style it played in 46 of 53 styles (the review
counted 45): dub techno on 237 of 399 phrase ends, ambient techno 250 of 406, pop ambient 135 of 137 -- the three whose
TURN_W is 0. The boundary fill (`bigFill`, `fillKind` short/short/long/perc/none) drew the 909 roll three times in five
whatever the style's snare: dub techno into 38 of 68 rising boundaries (snare odds .02), ambient techno 41 of 68 (0).
(The review: 18 of 32 and 21 of 32.)

**Change.**
- `STYLE_APPETITE_DATA.FILL_W` (new appetite table, read as `appetite.fill` through `musicKnowledgeAppetite`; absent =
  `FILL_DEFAULT={p:1}`, i.e. v1.489). An entry is `{p, own, roll}`: `p` the odds the drum fill plays on a phrase end
  (H27), `own` the style's own fills (Y5), `roll` the build (Y5). p is 0 for dub techno, ambient techno, pop ambient;
  .25-.4 for hypnagogic, hypnotic, minimal 909, deep minimal, .35 wizard techno, .6 micro house; 1 elsewhere.
- `fillOfTheBar(tr,bar,M)` (called at the end of `barMutations`): draws the bar's fill on its own stream
  (`mulberry32(seed ^ 0x46494C4C ^ imul(bar+1, 0x9E3779B1))`, two draws: own kind, then drum-fill odds), sets
  `M.fillType` ("snare" = the v1.489 drum fill, or "echo"/"kickdrop"/"hatroll"/"flam"), or `M.fill=false`.
- The drum fill's two sites read `M.fillType==="snare"`.
- `fillKind`: a drawn short/long becomes "none" where `fillSnareRoll(tr)` says the style's snare odds are under .1
  (same draw, remapped: no stream moves). "none" was already a drawn kind: the riser carries it, CONTRAST may silence
  the last two beats before a peak.

**Measured, v1.489 -> v1.490** (24 records a style; "drum fill" = the v1.489 fill, as played; own fills: Y5):

| style | drum fill v1.489 | drum fill v1.490 | own fills v1.490 | 909 roll into a rising boundary v1.489 | v1.490 | build roll v1.490 |
|---|---|---|---|---|---|---|
| dub techno | 237 of 399 | 0 of 399 | echo 191 | 38 of 68 | 0 of 68 | - |
| deep minimal | 251 of 411 | 68 of 411 | echo 89, kickdrop 60 | 40 of 68 | 0 of 68 | - |
| tech house | 85 of 247 | 49 of 247 | flam 32, kickdrop 25 | 42 of 92 | 42 of 92 | - |
| acid | 136 of 263 | 87 of 263 | hatroll 49, kickdrop 44 | 46 of 92 | 46 of 92 | - |
| ambient techno | 250 of 406 | 0 of 406 | - | 41 of 68 | 0 of 68 | - |
| filter house | 232 of 407 | 142 of 407 | flam 71 | 36 of 68 | 36 of 68 | - |
| trance | 319 of 452 | 319 of 452 | - | 39 of 120 | 39 of 120 | 416 bars, 23 of 24 records |
| hard techno | 216 of 284 | 108 of 284 | kickdrop 70, hatroll 70 | 47 of 72 | 47 of 72 | 168 bars, 17 of 24 |
| afro house | 133 of 406 | 86 of 406 | flam 38 | 25 of 68 | 25 of 68 | - |
| rave hardcore | 238 of 403 | 238 of 403 | - | 48 of 92 | 48 of 92 | 464 bars, 23 of 24 |
| minimal 909 | 222 of 382 | 40 of 382 | hatroll 51, kickdrop 93 | 29 of 59 | 29 of 59 | - |
| hypnagogic techno | 237 of 390 | 39 of 390 | echo 124 | 36 of 68 | 36 of 68 | - |
| wizard techno | 226 of 289 | 71 of 289 | hatroll 65 | 44 of 72 | 44 of 72 | - |
| micro house | 261 of 422 | 113 of 422 | flam 61 | 32 of 68 | 0 of 68 | - |
| big room techno (Y7 form) | 213 of 281 | 149 of 413 | kickdrop 79, hatroll 107 | 44 of 72 | 51 of 96 | 432 bars, 24 of 24 |
| hypnotic techno | 233 of 381 | 47 of 381 | hatroll 52, kickdrop 84 | 42 of 68 | 0 of 68 | - |
| soul house | 232 of 402 | 135 of 402 | flam 78 | 31 of 68 | 31 of 68 | - |
| rominimal | 631 of 1055 | 631 of 1055 | - | 38 of 68 | 0 of 68 | - |
| lo-fi house | 234 of 414 | 146 of 414 | flam 71 | 23 of 68 | 23 of 68 | - |
| pop ambient | 135 of 137 | 0 of 137 | - | 0 of 48 | 0 of 48 | - |
| rubber techno | 132 of 254 | 74 of 254 | hatroll 57, kickdrop 49 | 44 of 92 | 44 of 92 | - |
| progressive house | 348 of 505 | 248 of 505 | flam 84 | 45 of 120 | 45 of 120 | 352 bars, 22 of 24 |

The other 31 styles: identical counts (and, through the scheduler, identical voice calls -- below). Styles playing a
drum fill at all: 46 -> 43 (not dub techno, ambient techno, pop ambient); with any phrase-end fill (drum or own): 44
(ambient techno and pop ambient have none).
Rising boundaries with the 909 roll in the 7 styles whose snare odds are under .1 (dub techno, deep minimal, ambient
techno, micro house, hypnotic techno, rominimal, pop ambient): 0 (dl, check 2: 0 of 126; elsewhere 64%, as before).

**Not done / judgment.** The odds for the minimal and dub wing are mine (scaled from their TURN_W and the review's
reading). With the own fills on, some techno styles fill MORE phrase ends than before (acid 136 -> 180 fills of any
kind), because a kick drop or a hat roll needs only a kick or a hat, where the drum fill needed a snare or percussion
in the section. Rominimal keeps its drum fill (its percussion accent is idiomatic); only its 909 roll went.

## H28 -- the EDM chord-rhythm corpus over minimal and ambient stab templates

**Cause.** Confirmed: `stabRoll<.6` took `wvStabFor` (the NRG chord-MIDI rhythm, conditioned on the drums) for any
style without a stab cycle. Over 24 records: ambient techno drew it on 16 and played 4.19 stabs a bar there (its
templates 1.75; 3.38 over all its records; the review: 14 of 24 at 3.8); pop ambient on 6 at 4.5 a bar (template: one
hit); deep minimal 3.75 (templates 1.40), minimal 909 4.17 (1.44), hypnagogic 4.47 (1.78).

**Change.** Profile field `stabCorpus` (the share of records that take the corpus's rhythm; absent = .6) -- 0 on ambient
techno, pop ambient, hypnagogic techno, deep minimal, minimal 909, rominimal, micro house, hypnotic techno, raster (dub
techno already declines it by its stab cycle). In `composeTrackRaw` the corpus is still drawn where it was (`stabRoll`
and `wvStabFor`'s `rw` draw unchanged), and used only if `stabRoll<stabCorpus`. Main stream untouched; the couplings
stream (`rc`, the stab answer) moves after the stabs on the records that drew the corpus.

**Measured** (stabs a bar over all chord records, v1.489 -> v1.490): ambient techno 3.38 -> 1.79, pop ambient 1.88 ->
1.00, hypnagogic 3.46 -> 1.63, deep minimal 2.22 -> 1.39, minimal 909 2.13 -> 1.38, rominimal 1.67 -> 1.46, micro house
1.48 -> 1.39, hypnotic 1.14 -> 1.00, raster 1.42 -> 1.25. Every other style identical (diff of the full table: only
these 9 rows move). Night bus (pads, 8 of 24 corpus records at 4.1 a bar) left at .6 -- not in the review's list;
a candidate.

## Y5 -- fills and builds that belong to the style

**Change** (behind `STYLE_FILLS={kinds:true, roll:true}`, in the registry next to `ARR_VARIETY`).
- Own fills, drawn by `fillOfTheBar` from `FILL_W[style].own` (first draw; what is left goes to the drum fill at p):
  - `echo` (dub techno .5, hypnagogic .35, deep minimal .2): on step 12 the clap -- a rim where the section has none --
    thrown into a fresh long ping-pong (`echoThrow(d,when,tr,{target,fb:.62,fill:true})`; `echoThrow` takes an optional
    throw spec, and a fill's throw does not log as a DJ hand); skipped on a bar the record's own throw plan lands on,
    or the bar before.
  - `kickdrop` (techno: hard, big room, acid, rubber, minimal 909, hypnotic, tech house, deep minimal): no kick (and so
    no rumble or duck) on steps 8-15 -- unless the bar carries a turnaround, whose kick figure it then is (`!TU`).
  - `hatroll` (hard, big room, acid, rubber, minimal 909, hypnotic, wizard): closed hats in 32nds across beat four,
    velocity .34 -> .85, choking an open hat; the pattern's closed hat, its ghost and the open hat stand aside on those
    steps (their M.r() draws are still taken).
  - `flam` (the house wing: tech, filter, soul, lo-fi, afro, micro, progressive house): step 12's clap becomes a grace
    (x.45) on the beat and the clap 20 ms behind; a soft pickup clap (.4) on step 15 where the pattern has none.
- The build roll: `FILL_W[style].roll={p,len}` (trance .85 [8,16], progressive house .6 [8,16], rave hardcore .85
  [8,16], big room .9 [8,16], hard techno .5 [8]). `buildRollAt(tr,bar)` finds the next rising boundary into a peak
  within 16 bars and draws, on the boundary's own stream (`seed ^ 0x524F4C4C ^ imul(k+1, 0x9E3779B1)`), whether it rolls
  and how long, clipped to the section that ends at the boundary; `M.roll` = bars to go, `M.rollLen`. Played in
  `stepLeadAndFills` (next to the EDM build): quarters over the roll's first half, eighths to its last quarter,
  sixteenths, plus thirty-seconds in its last bar; velocity .16 -> .76, the 909 snare's tune 1 -> 1.45 ("tight" mode).
  One strike a step (`strike("snare")`): the pattern's snare keeps its hits, the boundary's 909 roll gives way.
  CONTRAST stands down on a bar the roll plays (`fillB ... || C9.roll>0`); the music layer's 'brk' foreground, a
  consequential edit and a precise style clear it.
- Measured (dl): the roll runs on 3-4 of 4 records of each roll style, 3.3-5.3 hits in its first bar -> 31-32 in its
  last, velocity .18-.28 -> .71-.74. Kick drops: 20 bars on 8 hard techno records, no kick in their last two beats.
  Hat rolls: 84 half-step hats on 23 bars. Flams: 38 of 40 flam bars (two lost to CONTRAST's silence before a peak).
  Echo throws: 40 on 52 echo-fill bars of 6 dub techno records (the rest: the record's own throw plan, or no drums).

**Switch off** (`STYLE_FILLS.kinds=false, roll=false`): every phrase-end fill is the drum fill at the style's `p` and
nothing rolls; for a style whose p is 1 that is v1.489 exactly (dl check 5: on 2,192 bars of three styles the fill
bars are the same and every other draw of the bar is identical). H27 (p, the 909 gate) stays: it is the fix.

## Y6 -- one swing grid

**Cause.** Confirmed: `scheduleDeckStepBody` computes one `swing` per step; hats, percussion and vocal lanes add it
whole, the bass `swing*.5`, the chords `when` (none). Through the scheduler (8-12 records a style), stab against the
closed hat on the same swung step: UK garage (22.6 ms of swing) -24.2 ms, soul house (25.7) -25.1, micro house (21.5)
-20.7 -- every such stab ahead by half the swing or more; 25-61% of those styles' stabs sit on a swung step (the
review: 53% for UK garage). The bass half the swing behind the grid (-10.6, -12.9, -10.6 ms).

**Change** (behind `SWING_GRID={lanes:true}`). Profile field `swingLanes:{chd, bass}` and `swingLane(tr,lane)`
(default `SWING_LANE_DEFAULT={chd:0,bass:.5}`, v1.489). Declared on the 16 styles whose records swing 12 ms or more on
average (measured, 40 records each: downtempo 27.2 ... chillwave 12.6; the next, ambient techno, 10.7): chords 1.0; bass
1.0 for UK garage, bassline, downtempo, organic beats, jazz electronic, .9 for the rest (soul, micro, lo-fi, afro,
filter, tech house, rominimal, amapiano, bass pop, night bus, chillwave). Applied in `stepHarmony` (`wC`: the stab,
its resampled slice/loop window, the echo answer, the fill run, the phrase-end lift), `stepBass` (`wB`, the tie-out
`swAt`), and the resampled performance's render (`swC`: odd-step hits on the swung grid). Everything else -- the arp
(.3), the lead (.5), the tom (.4), the modular -- keeps its share; the table can carry them (`SWING_LANE_DEFAULT` keys).

**Measured, stab against the hat on the swung steps, v1.489 -> v1.490** (8 records a style; bass on the swung steps
against the swung grid):

| style | swing | stab - hat | bass |
|---|---|---|---|
| uk garage | 22.6 ms | -24.2 -> 0.0 ms | -10.6 -> 0.0 |
| soul house | 25.7 | -25.1 -> 0.0 | -12.9 -> -2.6 |
| micro house | 21.5 | -20.7 -> 0.0 | -10.6 -> -2.1 |
| downtempo | 26.8 | -39.4 -> -10.4 | -14.3 -> -0.1 |
| organic beats | 20.4 | -35.1 -> -11.8 | -10.3 -> -0.1 |
| bassline | 23.0 | -25.7 -> -1.5 | -11.4 -> 0.0 |
| jazz electronic | 19.0 | -20.3 -> 0.0 | -10.0 -> 0.0 |
| rominimal | 19.5 | -20.0 -> -1.6 | -10.0 -> -2.0 |
| amapiano | 18.3 | -25.1 -> -4.2 | -9.2 -> -1.8 |
| bass pop | 16.0 | -14.3 -> -1.4 | -7.7 -> -1.5 |
| afro house | 13.7 | -15.1 -> -3.6 | -6.7 -> -1.3 |
| filter house | 12.1 | -16.2 -> -3.9 | -6.0 -> -1.2 |
| night bus | 13.8 | -13.0 -> -1.4 | -4.9 -> 2.3 |
| tech house | 12.7 | -17.8 -> -4.8 | -6.2 -> -1.2 |
| chillwave | 12.4 | -16.2 -> -2.1 | -6.6 -> -1.3 |

(lo-fi house: none of its stab templates sits on a swung step.) What is left in downtempo and organic beats (-10/-12
ms) is the hats' own played-groove lag (the corpus's per-role timing, `laneOff`), not swing. Styles with little swing
(hard techno, deep minimal...) play exactly as before (dn check 3; the voice-call traces below).

**Switch off**: the chords none and the bass half everywhere -- v1.489 (dn check 4).

## Y7 -- big room techno, not hard techno by another name

**Cause.** Both styles played the `tool` form (big room by its profile and its contract), the `driven` kick at the
family's 45-80% saturation, the same scale and pools. **The confusion measure** (`tools/style-confusion.js`, new): one
vector a record -- the review's eight features (kick drive, rumble, tempo, percussion density z-scored; the riff a 0/1
flag; the form, the chord engine and the bass model one-hot, two different names one SD apart), or `--set wide` (adds
swing, chord hits, kick share, length, tom, ride, kickless breakdown, build, kick family, scale) -- each record assigned
to the nearest style centroid, its own taken without it. On v1.489 it does NOT reproduce the review's 9 of 20: with 20
records a style, eight features, big room is 19 of 20 nearest its own (1 nearest hard techno), but hard techno's
centroid is its nearest, 1.36 SD away, and its records sit only 0.55 nearer their own; wide: 18 of 20 (2 nearest hard
techno), 3 hard techno records nearest big room, 1.54 SD. (A first version that z-scored the flags weighed the rare
riff six times over and gave 12 of 20 own, 5 hard techno, 3 wizard techno -- I corrected the measure, not the result.)

**Change** (behind `STYLE_REVISIONS={bigRoom:true}`, a registry const read as the profile is built, defined before
`STYLE_PROFILE_DATA`):
- its own form `arr:"bigroom"` (composeTrackRaw): intro 16, groove 24, peak 24, breakdown 16 without the kick (p and the
  chords: the riff filtered down, f .55), build 8 (kick back, the Y5 roll), peak II 24, outro 16 -- 128 bars, varied by
  ARR_VARIETY in whole phrases (breakdowns 8/16/24 on 9/22/9 of 40 records); the contract's `hard.arr` and the
  contract score follow it (`q(... t.arrForm===C.hard.arr)`);
- riff odds .2 -> .5 (`riffOdds`) and the riff's voice the saw ensemble (`riffEngine:"ensemble"`, a new profile field
  read where the chord engine is drawn, after the draw -- "the filtered lead stab": its cutoff rides the sections' f and
  the chord motion; the strings engine does not read the cutoff);
- a cleaner kick: `kickDrive:[20,40]` (profile and contract; was `true`, the family's 45-80), rumble `[.8,1.1]` (was
  [1,1.35]), `percDense:2` (two extra hits on perc 1's own Euclidean loop; a 16-step lane may still take the corpus's),
  low tom TOM_W .4 -> .5; FILL_W: own kick drop .2 / hat roll .3, roll .9 at 8 or 16 bars;
- `STYLE_E` (the night's energy estimate) counts "bigroom" as it counted "tool" (+.4), and `motifSketchTerms` judges
  its density as the tool form's -- so big room's place in the night is unchanged.

**Measured** (do; 40 records): every record has the breakdown without the kick, the build, peak II; 36 of 40 builds
roll; the riff on 55%, all on the ensemble; drive 20-39%; rumble .80-1.07; perc 1 4-7 hits on its own loop (v1.489
2-5); the tom on 40%. Confusion, v1.489 -> v1.490 (20 a style): eight features -- own 19 -> 20 of 20, hard techno
centroid 1.36 -> 2.79 SD, big room records 0.55 -> 1.70 nearer their own than hard techno's, hard techno records nearest
big room 1 -> 0; wide -- 18 -> 20 of 20, 1.54 -> 3.44 SD, margin 0.48 -> 1.98, hard techno nearest big room 3 -> 0.
**The new nearest neighbour is tech house** (eight features 1.32 SD; wide 2.36): the review's numbers (rumble .8-1.1,
drive .2-.4, perc density 2, tom .5) are tech house's own; what separates them is the tempo, the riff, the form, the
kick family and the swing. No tech house record sits nearest big room, nor the reverse.

**Switch off**: big room composes exactly as v1.489 (fingerprint: no big room field moves but `rules`; traces: every
voice call identical) -- do check 4 runs it in a child process.

---------------------------------------------------------------------------------------------------------------------

## Unchanged, proved

- Voice-call traces (`work/trace.js`, every call of 2 whole records a style through the scheduler, names, times and
  first arguments hashed): switches on -- 22 styles identical to v1.489 (electro breaks, IDM, detroit electro, dubstep
  140, drum & bass, psytrance, footwork, emotive breaks, dark electro, drill n bass, progressive rave, gqom, hyperpop,
  jersey club, robot pop, EBM, deep reggaeton, uplifting trance, festival EDM, electronica, raster, braindance), the 31
  others differ by design; all three switches off -- 43 identical, the 10 that differ are exactly the H27/H28 ones
  (dub techno, deep minimal, ambient techno, minimal 909, hypnagogic, wizard techno, micro house, hypnotic, rominimal,
  pop ambient).

## Fingerprint field diff (424 records, against /tmp/fpd/c489.json)

256 of 424 records have a field moved:
- `rules` and `music.rules` on all 256 = every record of the 32 styles that gained a registry entry (FILL_W through
  `appetite.fill`, `swingLanes`, `stabCorpus`, `riffEngine`): metadata, no sound.
- H28 (the 9 declining styles, the records that drew the corpus): `chords`, `field` 20; `voice.chd` 14 (its delay and
  hall sends read the stab count); `music.paletteFingerprint` 15; `bass` 7, `lowEnd.*` 5, `gainTrim`/`__gt` 7, `bassB`
  2, `chdAns` 1 (the couplings stream after the stab answer); `theme` 2.
- Y7 (all 8 big room records): `arrForm`, `sections`, `totalBars`, `bounds`, `manifest`, `music.sections/motion/
  interruptWindow`, `consequential` 7, `voice.kick`/`__kick`, `voice.rum`, and on the records whose riff draw flipped
  (main stream: riff odds) everything after it (`riff`, `tom`, `percPat`, voices, title...).
- With the three switches off: only the H28 fields move (and `rules`).

## Tests

New (all fail on v1.489, run in /tmp/v490/C1-old, and pass here): `dl-style-fills` (H27, Y5: 13 checks; v1.489 9
fail), `dm-corpus-stab-rhythm` (H28; v1.489 2 fail), `dn-one-swing-grid` (Y6; v1.489 4 fail), `do-big-room-own` (Y7,
runs tools/style-confusion.js and a child process with the switch off; v1.489 9 fail).

Updated, minimally:
- `ci-scan471-phrase` check 3: "the silence where the section has no kick for the fill" now leaves out the bars a build
  roll plays (a fill that plays without the kick); on v1.489 nothing is left out.
- `ce-openkick-kick` check 3: a driven style's drive floor is its own declared range's low end (big room declares
  20-40), else 30 as before.
- `as-music-layer-folded`: it stepped the deck twice a step (the body already ends with d.step++), visiting only even
  steps; deep minimal's template stab on step 11 (H28) struck nothing in its 4 bars. It now visits every step.

Passing here: the brief's list (t-planner-drums, ci, cn, cd, cq, cz, cy, de, i, j, h, n, bz, ca, cb, ce, cx, ch, bs,
p, r, z) and every suite that greps what changed (ad, af, ah, am, as, aw, ay, bi, bk, bv, cc, cf, cm, co, cs, dd,
y-bench, aa-suite-hygiene), and the sound tier's sa, sb, sc, se, sf, sk (records of deep minimal, dub and ambient
techno). `bw-harmony-every-section` takes more than this machine's ~100 s call limit: run in four chunks of check 2
plus the rest (`work/bw-part.js`, `work/bw-rest.js`): 98.7% of body bars with a part in front of the pad, no bare
section, checks 1, 3-5 pass. `ax-stream-fingerprint` fails, as it must (not re-baselined).

## For the integrator

- **New registry**: `FILL_W` (STYLE_APPETITE_DATA, appetite key `fill`), `STYLE_FILLS`, `SWING_GRID`,
  `SWING_LANE_DEFAULT`, `STYLE_REVISIONS`, profile fields `stabCorpus`, `swingLanes`, `riffEngine`, form `bigroom`;
  functions `fillTable`, `fillSnareRoll`, `fillOfTheBar`, `buildRollAt`, `swingLane`; `M.fillType`, `M.roll`,
  `M.rollLen` on the bar's mutations. RULE_GROUP/RULE_LABEL/ruleFmt list the three profile fields.
- **Deep house (C2)**: FILL_W `"deep house":{own:{flam:.4}}` (the drum fill otherwise, p 1, no roll); `swingLanes:
  {chd:1,bass:.95}` -- and note `dn-one-swing-grid` check 4 requires exactly the styles whose records swing 12 ms or
  more on average to declare swingLanes (chords 1, bass .9-1.0): give it the field if its swing range averages 12 ms or
  more (with the producers' bias, about range-midpoint + 1.4), not otherwise; `stabCorpus` default (.6) unless its idea
  is minimal; snare odds under .1 would take its 909 roll away automatically (H27).
- **Touches the scheduler (A's area)**: stepDrums (kick drop, hat roll, flam), stepBreaks and stepPercussion (the drum
  fill gated by fillType), stepLeadAndFills (build roll, echo throw), stepHarmony (`wC`), stepBass (`wB`), the
  CONTRAST check and the consequential edit in scheduleDeckStepBody, `echoThrow`'s signature,
  `resamplePerformanceBody` (`swC`). Composer: the stab rhythm block, the chord engine draw, the form chain.
- **C2 overlap**: H28 changes 9 styles' stabs and so the couplings stream after them (bass moved on 7 of the 424
  fingerprint records); C2's bass cells (Y4) touch micro house and rominimal, both in that list.
- **D1**: big room records are ~128 bars (88 on the tool form); its STYLE_E is kept.
- **Main-stream draws**: none added in the composer except big room's own (riff odds etc., big room only). Playback:
  two new streams (FILL per bar, ROLL per boundary); the bar's own stream and M.r() are untouched (dl check 5).
- **Machine note**: bash calls here are cut at ~100-110 s whatever timeout is asked; long suites must be chunked.

## Proposed How-it-works text (the integrator writes it)

**Fills belong to the style.** A phrase's last bar may fill, and how is the style's: the drum fill -- a 909 snare where
the record has one, the percussion's accent -- at the style's own odds (never in dub techno, ambient techno or pop
ambient, rarely in the minimal wing), or a fill of the style's own: dub throws one hit into a long echo on beat four,
techno drops its kick for the last two beats or rolls its hat in 32nds, house flams its clap. The 909 roll into a rising
section plays only where the style has a snare at all. And the styles that build -- trance, progressive house, rave
hardcore, big room and hard techno -- roll the snare over the last 8 or 16 bars before a peak: quarters, eighths,
sixteenths, thirty-seconds in its last bar, louder and higher as it goes.

**The stabs' rhythm.** On six records in ten the stabs take their rhythm from a corpus of EDM chord MIDI, fitted to the
record's drums; the ambient, minimal and dub styles never do -- they play their own one- and two-hit stabs, and pop
ambient strikes its pad once.

**One swing grid.** Where a style swings 12 ms or more, the chords swing with the hats and the bass sits on the same
grid or a hair inside it; elsewhere the chords stay straight and the bass takes half the swing.

**Big room techno** is the stage, not the warehouse: its own form -- a 16-bar breakdown without the kick, then a build
that rolls into the drop -- the riff on half its records as a filtered lead stab, a cleaner kick, a lighter rumble and
more percussion than hard techno's.
