# Review v1.499: bugs, risks and ways to improve

> Nothing in the project was changed for this review; v1.500 then did the work package named under "The ten to do first". Line numbers are those of `index.html` at v1.499. Each finding says whether it was **measured** (a run, a render, a trace, a browser) or **read** (the code path only).

## How this review was made

Two rounds of parallel reviews by area were started, and both ran into the usage limit before they finished. Three areas left complete notes (mix and master, instruments, the night); three were cut off part-way (composer, the page, the tests). I finished in one thread: I re-ran or re-read everything ranked high below, and completed the unfinished areas from their scripts and with checks of my own.

What ran:

- **A render survey of all 54 styles**: one record each, the first peak, with the sample library, at the measured loudness trim (table in the appendix).
- **About 4,000 composed records**: 864 (54 styles x 16) traced note by note through the real scheduler, and censuses of 2,160 and 1,080 records for the hoover, the piano and the speech records.
- **58 fuzzed nights** of 30 to 60 minutes with a simulated user pressing things (REQUEST, FORCE, CLOSE, JAM, LOOP, codes, favourites, hiding the tab), 34 of them re-run with fixes patched in memory; one unattended 90-minute night.
- **6,925 rendered notes** of every voice, for clicks and level steps.
- **Static scans with a parser**: undeclared names, duplicate declarations and keys, assignments to constants, functions nothing calls, and a set of linter rules.
- **The page in real Chrome** (a copy of v1.499 with the analytics tag removed, master at 0): loading, five minutes of a night, a hostile track code, the hoover's filter case, and the layout at phone widths.

What did not get done: function coverage of the suites (71 of 148 ran under coverage before it proved too slow here), mutation testing, renders of real blends between two records (the survey is single records), Safari and Firefox, and a Chrome reading of the limiter's gain. I cannot hear: every "you hear" below is inferred from a measurement.

The scripts behind the numbers are in `review-v1.499-scripts.zip`, next to this file. Their paths point at the review's sandbox and need editing to run elsewhere.

---

## The ten to do first

| # | What | What you hear or see | Area | Effort | Status |
|---|---|---|---|---|---|
| 1 | Uplifting trance throws on every sung anthem note (`thDev is not defined`) | With the vocal library loaded, one sixteenth in five of every breakdown and peak loses its percussion, bass, chords and pad, and the anthem is never sung | scheduler | one line | **Fixed in v1.500.** One name added to the destructuring; `ex-samples-on-the-deck`: the anthem is sung on every uplifting trance record and no step is lost |
| 2 | A track code can carry markup that the page runs as script | A pasted code, or a link with `?edit=`, runs someone else's script on your page | security | small | **Fixed in v1.500.** The field list (`musicCleanRecipe`), the palette's fourteen fields, 57 escapes and the policy tag; a hostile code was inert in Chrome |
| 3 | The output limiter rides every beat on records the loudness trim lifts | On minimal 909, rominimal and acid the whole mix dips about 2 dB on each kick and swells back | master | small to medium | **Partly fixed in v1.500.** The release now depends on the over's length (a switch, on): the deepest dip is the same; minimal 909's time more than 0.5 dB down 99% → 34%, its swing inside a beat 1.9 → 2.7 dB (larger: the gain is back at unity between kicks); acid and the dense styles barely move. **Measured, not listened to.** The cap on the trim is built and off; the third remedy is not done |
| 4 | A record queued during a slam's two-bar brake | It blends in under the brake; the slammed record drops a whole record later (seen: in the night's last four seconds), and until then FORCE and requests do nothing | DJ | one condition | **Fixed in v1.500** (with 2.2). A record cued in the brake waits; CLOSE there cuts the slam's record; JAM leaves the tempo to the slam; `ez-slam-brake` |
| 5 | The gate has no check for undeclared names and never runs a branch that needs a sample | Finding 1 has been in since v1.464, under 148 green suites | tests | small | **Fixed in v1.500.** `tools/undeclared-names.js` with `ey-no-undeclared-names`, and `ex-samples-on-the-deck` |
| 6 | The first strike of every piano note is a stand-in sound | A piano record's first chord, and the first statement of each new chord, is five oscillators: duller and up to 3 dB louder | instruments | small | **Fixed in v1.501.** `pianoPlan` and `pianoPrepare` render the record's notes when the deck loads; the cache is a true LRU |
| 7 | On a phone the default view is wider than the screen and cannot be scrolled sideways | The right 20 to 90 px of every panel is cut off; COMPACT fits but has to be found | page | small | **Fixed in v1.501.** The grid's columns shrink; a first visit under 480 px opens COMPACT. Read in Chrome in a 390 px frame |
| 8 | A filter asked for more than half the sample rate: Chrome passes, the emulator rings | Every emulator render of a hoover record is wrong (chord lane +59 dBFS); in a browser the hoover's sweep starts with the filter open | tools, instruments | small | **Fixed in v1.501.** `fcap` (.45 of the rate), the hoover held to 18 kHz (a switch), the emulator passes as a browser does |
| 9 | Hiding the tab on a throttled clock counts as a stall | A gap of 0.5 to 0.9 s; two tab switches inside a minute switch ECO on, and it stays on (needs a check in Safari and Firefox) | scheduler | small | **Fixed in v1.501** (not checked in Safari or Firefox). A tick on hiding the page; the rescue is not a stall |
| 10 | Text of 9 to 11 px, low-contrast labels, controls without names | 98% of the page's text is 11 px or smaller; 52 of 56 inputs are named only by a tooltip | page | medium | **Fixed in v1.501.** 11 px floor, `--dim` 5.9:1, names on every control, canvas descriptions, landmarks, 24 px targets, reduced motion |

Status as of v1.500 (asked: "Yes do that, include 2 and 3"): steps 1 to 4 of "Suggested order" below were done as one version, 1.500
(CHANGELOG v1.500): the one-liners, the gate, the track code and the limiter's release, with the cap on the trim built and off.
Status as of v1.501 (asked: "Fix 6 to 10"): items 6 to 10 of the table were done as one version (CHANGELOG v1.501); the lines marked
"v1.501" in the Status column and below say what was done and what was left.
Status as of v1.502 (asked: "Fix 1, 2, 2.3, 2.5, 10"): 1.5, 2.3, 2.5 and 7.5 are done (CHANGELOG v1.502); 1.2's third remedy was
measured and not changed, and the figures are in 1.2 below.
What is done and what is left:

| Item | v1.500 |
|---|---|
| 1.1 | done |
| 1.2 | partly (table above); the third remedy measured in v1.502 and not changed (see 1.2). No Chrome reading of the live gain: the real AudioWorklet's output on ten signals was hashed in Chrome and is bit-identical to the page's code run in Node, and the emulator's port agrees with the page on 2.7 million samples. The review's third remedy (the four records that still stop 0.5-0.7 LU short at +3 dB -- rominimal, acid, amapiano, drill n bass -- taking their missing loudness in their own chain) is not done; it changes how they sound and wants listening |
| 1.3, 1.4 | done in v1.501 |
| 1.5 | done in v1.502 (`SPEECH_VOCAL_FREE`: the vocal lanes are dropped, and the styles whose contract names one do not speak) |
| 2.1, 2.2 | done |
| 2.3, 2.5 | done in v1.502 |
| 2.4 | done in v1.501 (no Safari or Firefox check) |
| 3.1, 3.2, 3.3 | done |
| 3.4 | closed by the owner's decision (v1.510): the tag stays as it is, and this item is not to be raised again |
| 4.1-4.4 | done in v1.501 (canvas-drawn text and paragraph size are left) |
| 4.5 | not done |
| 7.1 | done |
| 7.2, 7.4 | not done |
| 7.3 | the filter case done in v1.501 (a lowpass at or above half the rate); the limiter is still a hand port in `tools/wa2.js`, and v1.500's release is mirrored in it and held to the page's by `fc-limiter-release` |
| 7.5 | done (the theme loop in v1.500, the piano cache's comment before v1.502) |
| Parts 6, 8, 9 | not done |

---

## Part 1. Bugs you can hear

### 1.1 Uplifting trance loses a fifth of its notes (HIGH, one line)

**Measured** three ways (a render, traced records, a simulated night) and read.

`stepLeadAndFills` (21057) unpacks its inputs on line 21058 and `thDev` is not among them, but line 21133 calls `thDev("anthem")`. `thDev` exists only inside `scheduleDeckStepBody` (20814) and travels in `X` (20829); the other step functions unpack it. The call was added in v1.464, after v1.459 split the scheduler into step functions.

It fires when a record has an anthem, in a breakdown or a peak, with a vocal sample decoded on the deck. That is every uplifting trance record (40 of 40 composed) on a machine with `samples/vox` or `samples/spoken`; no other style has an anthem.

Each sung note throws, and the scheduler's catch (25028-25035) drops the rest of that sixteenth. A step runs drums, breaks, lead and fills, percussion, bass, harmony, extras (20830-20837), so the drums sound and everything after them on that sixteenth does not. Counts: 288 to 390 thrown steps a record, 19 to 22% of all breakdown and peak steps; 290, 324 and 303 on three records of a simulated night. In a render of the first peak: 59 errors and no vocal lane. With the name added in memory: 0 errors, the vocal lane at -19.4 dB rms (the third loudest of the peak), chords +5.3 dB, arp +1.5 dB, the peak -11.9 to -11.1 LUFS.

Why nobody saw it: the test deck has no vocal buffer, so no suite enters the branch; and at the default tempo window (118-128) the walk does not reach uplifting trance (a request, a code, a favourite or a wider window does). The page itself did say so: the DJ log reads "scheduler caught a bad step (thDev is not defined)" and the fault badge counts up.

**Fix**: add `thDev` to the names on line 21058. The two guards in 7.1 keep the class out.

### 1.2 The output limiter pumps on records the trim lifts (MEDIUM)

**Measured** on the emulator; I re-ran minimal 909. The limiter's constants there are the page's (attack 0.4 ms, hold 40 ms, release 350 ms), but its gain has not been read in Chrome.

The loudness trim is measured at the first peak and applied in front of the master. On a record that needs lifting, the lift lands on the limiter:

| Record (trim) | Deepest | Mean | Time below -0.5 dB | Swing inside a beat (median) |
|---|---|---|---|---|
| minimal 909 (+3.0 dB) | -3.1 dB | -1.5 dB | 99% | 1.9 dB |
| rominimal (+3.0) | -2.4 | -1.1 | 96% | 1.4 |
| acid (+3.0) | -2.9 | -1.1 | 91% | 1.0 |
| dark electro (+0.2) | -2.0 | 0.0 | 1% | 0.0 |

On minimal 909 the gain sits at -0.8 dB just before a kick, falls to -2.5 dB after it and climbs back over the beat. So bass, pads and hats are turned down about 2 dB on every kick and swell back: pumping written by the output limiter, not by the record. On a record near its estimate the limiter only catches a stray peak.

Across the 54 surveyed peaks the limiter works on 46, deeper than 1 dB on 24 and deeper than 1.5 dB on 14. And the lift buys little: the master gives back a median 0.58 LU per dB of trim, and 0.28 to 0.42 on the six records at the +3 dB limit (rominimal: +4.9 dB of trim for +2.1 LU). Those six still play 0.2 to 1.2 LU quiet.

**Fix**, in this order, each behind a switch since each changes the sound:

1. Cap the upward trim near +1.5 dB, or stop raising once the measured slope is under about 0.45 LU per dB. A record 1 LU quiet is less audible than a pumping master.
2. Give the limiter a two-stage release: fast (60-100 ms) for what a transient pulled down, the slow 350 ms only for sustained overs, so a kick's dip is over inside its own tail.
3. Make the six styles that always land at the limit louder inside the record's own chain: rominimal, minimal 909, acid, micro house, amapiano, drill n bass.

*v1.502, remedy 3 measured, not applied.* Of the six, minimal 909 and micro house reach the target after v1.500's release; rominimal, acid, amapiano and drill n bass stop 0.5-0.7 LU short. First-peak LUFS at the survey's +3 dB trim (target -11.55): the mastering amount and drive +0.2 move them -0.04 to +0.23 LU, +0.4 by -0.28 to +0.10; the kick 1 or 2 dB lower makes rominimal and acid quieter and leaves amapiano and drill n bass within 0.06; a soft clipper in front of the trim at 0.4 gives acid +0.55 and rominimal +0.11, and a hard one at 0.15 gets rominimal to -11.83, amapiano to -11.91 and drill n bass to -11.92. A higher trim ceiling (limiter share of time below -0.5 dB): amapiano -11.61 at +4 (14%), drill n bass -11.86 at +4 and -11.76 at +5 (84%), rominimal -11.83 at +4 and -11.92 at +5 (88%), acid -12.02 at +4 and -11.86 at +5 (100%). The gap is not a peak the chain can give up, so nothing was written.

Where: `masterGuard` 11797, the processor at 29004, `AUTO_GAIN_MEASURE` 10296 (trim -6 to +3 dB), `autoGainRun` 10384.

### 1.3 The first strike of each piano note is a stand-in (LOW to MEDIUM)

**Measured** and read. `pianoBuffer` (16915-16930) never renders on the scheduler's tick: a note not yet in the cache is rendered in the next task, and meanwhile the caller plays five oscillators and a noise tick (17336-17348). Nothing renders a record's notes ahead, so the first strike of every pitch, in both hammer layers, is the stand-in.

That is 779 of 83,105 piano notes (0.9%) over 69 piano records: a median of 11 notes a record, up to 24, always including the record's first chord and the first statement of each new chord. The stand-in is duller (centroid 268 Hz against 658 Hz on a uk garage stab) and up to 3.3 dB louder (a progressive house chord). Piano is the chord engine of 10.6% of records. Each render costs 8 to 46 ms of main thread, so a four-note chord's first strike queues 60 to 120 ms of work at the moment it sounds.

**Fix**: render a record's piano notes when it is loaded, in idle tasks, as `kickPrepare` does for the kick. Small extra: the cache drops the oldest entry rather than the least recently used one (16970-16971), though its comment says LRU; refresh a key's place on a hit. That matters on LITE (16 slots; a record can need 24).

### 1.4 The hoover's filter is asked for more than the sample rate allows (LOW for listeners, MEDIUM for the tools)

**Measured** on the emulator and, for this review, in Chrome.

`chordHoover` (17518-17520) starts its lowpass at `c0h*1.3` and ramps to `c0h*.45`, and `c0h` has no ceiling: the chord cutoff is built at 21426-21451, and a chord-filter move multiplies it by up to 5 at the default MOTION. The start lands at 27 to 28 kHz on the surveyed record and up to 50.6 kHz in the census. Half the sample rate is 22 or 24 kHz.

In Chrome nothing breaks: a saw through that filter, set to 28.4 kHz and ramped to 9.8 kHz, comes out identical to its input (to -224 dB) while the cutoff is above 24 kHz; the peak stays at 1.0 to 1.25 and the console stays empty. What is lost is the sweep: on those stabs the filter starts fully open and most of its fall happens above hearing. 35 of 42 hoover records (83%) have such stabs at 44.1 kHz and 26 at 48 kHz; 1,352 of 11,817 stabs. The hoover is the chord voice of 1.6% of records (hard techno 40%, rave hardcore 65%). `barMotion` (10 writes, up to 28.7 kHz) and `deckEntry` (1) write above half the sample rate too.

On the emulator the same write rings to +55 to +65 dBFS, so every emulator render of such a record is wrong. The survey's "-55.9 dB lane guard" on rave hardcore is this artefact, not the record.

**Fix**: one helper that caps every written filter frequency at 0.45 x the sample rate, which also makes 44.1 and 48 kHz machines sound alike. A ceiling on the hoover's own cutoff (about 18 kHz) would bring its sweep back into hearing; that is a sound change, so a switch. The emulator's half is in 7.3.

### 1.5 Speech records carry vocal parts that cannot sound (LOW)

**Measured**: 109 of 1,080 composed records are speech records, and a speech record carries no vocal sample (19323). 47 of them (4.4% of all records) were also composed with vocal parts: chops 37, mantra 6, hook 4, vocoder melody 2, anthem 1. A uk garage speech record loses its two-step vocal chops; the render warns "No vocal source: vocal lane is silent" (9930).

**Fix**: decide the vocal source before the vocal lanes are written, so a speech record either gets no vocal part or the part wins over the speech.

---

## Part 2. Bugs in playing a night

### 2.1 A record queued during a slam's brake (MEDIUM, one condition)

**Measured**: the fuzz, and I re-ran the two-press history. Read.

In `barCommission` (22840) the slam branch (22866) and the double-drop branch (22879) both check `!state.slamPending`; the blend branch (22901) does not. The brake empties `state.queued` (22871), so CLOSE, a cued code, a favourite or a history replay can fill it again during the brake's two bars. The new record then gets a one-bar blend under the brake, the handover flips the primary deck, and the braking deck's `endTrack` (21988) no longer drops the slam.

The slammed record stays pending. It drops cold a whole record later; with CLOSE that is after the closer, as the night's last four seconds under the fade. Until then nothing can be commissioned, and FORCE says "commissioning the next track right now" and nothing comes.

Shortest history: REQUEST a far style, wait for "the slam: the reverse cymbal rises", press CLOSE inside its two bars. In the fuzz: "slam pending for more than 12 s" in 21 of 58 nights, "a record queued while a slam is pending" in 28; none in the 34 nights re-run with the fix.

**Fix**: add `&&!state.slamPending` to the blend branch at 22901; the cued record then waits and is mixed in from the slammed record. For CLOSE in the brake, also cut the slammed record short as the playing one is cut, or it plays out in full before the closer.

### 2.2 JAM in the brake jumps the tempo (LOW)

**Measured**: 22 of 58 fuzzed nights, by 26 to 46 BPM. The JAM handler (28299-28303) sets the tempo target to the record that "lands", which in a brake is the pending slam record; the braking record then accelerates through its last bar or two (+13 BPM after one bar). **Fix**: skip that line while a slam is pending; `endTrack` sets the tempo when the slam drops.

### 2.3 A blend forced inside the opening's quiet prelude runs a sixteenth out of line (LOW)

**Measured** in the harness, where the ambience never decodes: 8 of 58 nights, each after a handover forced in the first 15 seconds. When the prelude is skipped (22638-22648) the deck's step is set on the bar's first step, so the next downbeat comes a sixteenth late, and the whole blend runs with two kicks a sixteenth apart. In a browser it needs a slow ambience decode and a handover forced before it lands. **Fix**: do not skip while the other deck is playing, or make the jump on the bar's last step.

### 2.4 Hiding the tab on a throttled clock (LOW to MEDIUM, needs a browser check)

**Measured** in the harness with the clock worker dead and timers at one a second while hidden: 47 "scheduler stalled 0.5-0.9 s" in 11 of 15 nights, each right after the tab was hidden. `tick` looks 2.4 s ahead only once the page is already hidden (24968); the last visible tick scheduled 0.14 s ahead, and the next comes up to a second later. Each stall is a gap, and two inside a minute switch AUTO-ECO on, which stays on. The 900 ms rescue at a night's start (27557) is itself counted as a stall.

Chrome does not throttle the worker's clock, so this is for browsers that do and for the fallback timer. **To check**: switch tabs in Safari and Firefox and look for "scheduler stalled" in the DJ log. **Fix**: call `tick()` once when the page becomes hidden (the handler at 28027 acts only on becoming visible), and once after a resume while hidden.

### 2.5 REQUEST right after FORCE, FORCE (LOW)

**Measured** once in 58 nights. FORCE twice cuts the playing record two bars away; a REQUEST then shelves the queued record (28857-28866), the commission lands 0.1 s after the record ended, and both decks are silent for about a second until the watchdog drops the request in, with no slam and no cymbal. **Fix**: when the handler shelves a queued record and the playing one ends within about four bars, push the cut out as FORCE does with nothing queued.

---

## Part 3. Security, privacy and robustness

### 3.1 A track code can run script on the page (HIGH if codes are ever shared)

**Measured** in the harness and in real Chrome.

A track code is a recipe. Its `pin.palette` is copied onto the composed record with `Object.assign` (10455), with no list of allowed fields, so a code can set any field of the record, among them `name`, `key`, `artist` and `title`. Those strings are then written into the page as HTML without escaping: the crate's cards (25261), the deck's key badge (25240), the DJ log (22858, 22909, 27689, 28672) and the composer log (24316, 24630, 24647, 24665, 24713, 27687, 28448).

In Chrome I pasted a code whose record name was an image tag with an `onerror` handler and pressed PLAY: the handler ran (the tab's title changed, the page got a red outline), from the crate and from the DJ log. In the harness the same code in a link, `index.html?edit=<code>`, reaches six page writes at load with no click, because `?edit=` starts a render at once (27853-27897).

A script on the page can read and change everything the page's address stores (favourites, the saved night, and anything else hosted under the same site name) and can act as the page.

**Fix**, all three:

1. In `applySketchPalette`, copy only the 14 fields `sketchPalette` writes (10446-10449: `voice`, `mfx`, `groove`, `lowEnd`, `harm`, `pad`, `mix`, `crBase`, `rootMidi`, `scale`, `isMaj`, `pivot`, `key`, `kitMode`) and check their types; recompute `key` from `rootMidi` and `isMaj` rather than trusting it.
2. Escape record strings where they enter HTML. `escH` exists and is used 60 times; the places above are the ones missed. The up-next card added in v1.499 does escape (the payload showed there as text).
3. Add `<meta http-equiv="Content-Security-Policy" content="script-src-attr 'none'">`. The page has no inline handlers (none in the markup, none written by the script), so this costs nothing and blocks handler attributes like this one even where an escape is forgotten. Check it in a browser after adding.

### 3.2 A track code can stall the night (LOW to MEDIUM, same fix)

**Measured** in the harness. A valid code whose palette says `sections: []` is accepted, cued and played: 12,241 thrown steps in 25 minutes, and the night stays on that record. Codes with a null voice, zero bars or a text tempo are survived. The field list in 3.1 closes this too.

### 3.3 One bad entry in the stored favourites stops the page's script at load (LOW)

**Measured** in the harness. Line 28251 checks that the stored favourites are a list, but not what is in it; `renderFavs()` on the next line reads `f.code` of every entry. A `null` entry throws at the top level of the script, and nothing after line 28252 runs: the handlers for LOOP, JAM, the code box and REQUEST, and the view restore. The import (28207-28226) filters its entries, so this needs a hand-edited store or another build on the same site writing a different shape. Thirteen other corrupt-storage cases boot fine. **Fix**: `FAVS=FAVS.filter(f=>f&&typeof f.code==="string")` after 28251.

### 3.4 Analytics loads without asking

**Closed (v1.510).** The owner has decided: the tag stays as it is. This item is not to be raised again.

**Read**. The Google tag loads on every real visit (21-36) and the page has no notice or consent step. In the EU, a tag that sets analytics cookies generally needs consent first. I am not a lawyer, and what applies depends on how the tag is set up and where the page is published. Options: load the tag only after a yes on the start overlay, use a cookieless analytics service, or drop the tag. Note that with an `?edit=` link, the address sent to Google contains the track code.

---

## Part 4. The page

### 4.1 Phones

**Measured** in Chrome on a copy of the running page at 360, 390 and 430 px wide (scripts off, so the canvases were not redrawn). FULL and QUIET lay out 452 px wide whatever the screen: the step grid `#pgrid` needs 409 px and the single column grows to hold it. `body{overflow-x:hidden}` (81) then hides what does not fit, so 22 to 92 px at the right of every panel cannot be reached. COMPACT fits (349, 379 and 419 px). The view is FULL unless the visitor chose another (28894).

**Fix**: start in COMPACT on a first visit when the screen is narrower than about 480 px, and let the grid's columns shrink (`minmax(0,1fr)`) or scroll inside their own panel.

### 4.2 Text size and contrast

**Measured** in Chrome at desktop width: of 596 visible pieces of text, 585 (98%) are 11 px or smaller: 2 at 8 px, 85 at 9 px, 197 at 10 px, 301 at 11 px. Computed from the style sheet's colours, dim text on panels has a contrast of 3.4:1 (the common minimum for body text is 4.5:1), and dimmed labels 1.4 to 1.6:1. **Suggestion**: 11 px as the floor and 12 to 13 px for anything meant to be read; lighten the dim colour.

### 4.3 Names and sizes of controls

**Measured**. Of 56 visible inputs and selects, one has a label, 52 are named only by a long `title` tooltip and two have no name. Of 44 buttons, six are a glyph only and none has an `aria-label`. The six canvases have no text alternative, and the page has no `<main>` or `<nav>`. Of 151 visible controls, 130 are under 24 px in one dimension and 141 are under 32 px tall. A keyboard focus ring is there (215-216). **Suggestion**: an `aria-label` per control (short, with the tooltip kept for the long text), `role="img"` and a one-line label on each canvas, and a 24 px minimum hit area.

### 4.4 Motion

**Read**. No `prefers-reduced-motion` rule; the canvases animate all the time. **Suggestion**: under that setting, paint the decorative canvases at a low rate or hold them still.

### 4.5 Weight

**Measured**. The page is 2.37 MB (852 KB gzipped) plus 582 KB of tables (58 KB gzipped). Comments are 45% of the script's characters (4,657 comments, 991 KB). With the comments stripped the page is 1.36 MB and 431 KB gzipped, half the download, and the script still parses. In Chrome the page loads with about 0.3 s of main-thread work on this machine.

---

## Part 5. The sound, measured

From the survey (54 first peaks; one record a style, so a style's row is a sample, not a verdict).

- **Loudness.** The spread across styles is 2.5 LU over the first 8 bars of the peak and 1.4 LU over 16 bars (6.1 LU at v1.488; the estimate alone would give 5.9). True peak -2.6 to -1.5 dBTP, no clipped sample, DC at most 3.2e-4.
- **Balance.** A median 94% of the energy is under 250 Hz. Band medians against the total: under 60 Hz -2.8 dB, 60-250 Hz -4.3, 250 Hz-2.5 kHz -12.9, 2.5-6 kHz -26.5 (-31 at v1.488), 6-16 kHz -27.1.
- **The darkest.** In 2.5-6 kHz: raster -43.5 dB, robot pop -41.5 (and -51 dB above 6 kHz), deep minimal -38.2. Raster and robot pop are styles whose references are bright (clicks, zaps, hats); worth a listen.
- **Bass against kick.** The bass lane is louder than the kick lane on 45 of 52 records, by a median 3.8 dB: chillwave +14.5, downtempo +12.8, jazz electronic +11.6, dark electro +11.5. On dark electro, where the kick usually leads, worth a listen.
- **Stereo.** The left-right correlation above 150 Hz is over .95 on 10 styles (34 at v1.488), median .89. Summed to mono, emotive breaks loses 0.7 LU overall and 2.0 dB above 250 Hz; filter house 1.5 dB, pop ambient 1.5, deep house 1.4, bassline 1.3. Phone speakers and many club systems are mono.
- **Low-end width.** Side content under 150 Hz is above -20 dB on IDM (-18.2) and EBM (-19.2); the median is -36.5.

Suggestions, beyond 1.2: find which lane carries the out-of-phase content on the five widest styles (fold each lane to mono in a render) and narrow that lane rather than the mix; brighten raster and robot pop at the source; check the kick's level against the bass on dark electro.

---

## Part 6. Composer: leads worth a listen

From 864 records traced through the scheduler. These are judgement calls, so each is a lead with a number, not a bug.

- **A long bass note on the 2nd under a minor chord.** A chord tone sits a minor ninth above a strong bass note on 28.8% of acid's strong bass notes (4 of 16 records heavily), bassline 21.9% (7 of 16), micro house 20.8% (3 of 16), deep house 18.9% (7 of 16) and soul house 18.0% (9 of 16); under 10% elsewhere. Example: acid, seed 2396648515, E flat minor, bars 32-33: bass F1 under F3, G flat 3, B flat 3, E flat 4. In acid that may be the style. In deep and soul house a held 2 under the minor third rubs; these come from the bass cells of v1.490. An option: allow the 2 only as a short passing note off the beat when the chord has the minor third.
- **The sub's octave is chosen per note.** In the sub model (359 of the 864 records) a note written under 40 Hz plays an octave up (16165-16166). In C, C sharp, D and E flat the root is written under 40 Hz, so it sounds above the notes written over it: C1 to G1, written as up a fifth, sounds as down a fourth. 17% of the sub's notes fold, 21% of its melodic steps move against the written line, and on 108 of the 359 records more than a fifth of the steps do. The floor is deliberate (v1.434: a 33 Hz sine is headroom nobody hears). An option that keeps both: choose the octave once per record, where the line is written, so the line keeps its shape and its lowest note still sits at 40 Hz or above.
- **Bars without the root.** On dark electro the bass never plays the bar's root in 28.8% of bars, and in 18.3% the root is in no lane at all; hypnagogic techno 26.3% and 6.9%. The first note of the bar is not the root on 59% of acid's bars, dark electro 44.5%, amapiano 43.7%, drill n bass 41.5%, chillwave 39.6%.
- **Notes outside the record's scale.** Chords 0.5% overall, but wizard techno 9.3% (5 of 16 records) and dark electro 9.7% (6 of 14), always the tritone over a phrygian scale: it reads as a chosen sour voicing, and if so the style could say so. The music-box melody is 8.0% out of scale; braindance is marked as deliberate, IDM (5.7%), drill n bass (8.1%) and hyperpop (11.7%) are not. The modular lane on IDM: 15.9% (2 of 4 records).
- **Bass at or above the pad's lowest note.** Dub techno 17.6% of bass notes (12 of 16 records), ambient techno 15.0%, hypnagogic techno 13.4%, electro breaks 12.7%, chillwave 11.2%. Pads reach down to G1 on dub techno and ambient techno, into the bass's octave.

---

## Part 7. Tests and tools

### 7.1 Two guards that would have caught finding 1

- **A scan for undeclared names.** Sixty lines on Node's bundled parser, three seconds. On v1.499 it reports `thDev` and two browser globals, nothing else.
- **A suite with samples on the deck.** Put fake decoded buffers on the mock deck (vocal, spoken, break, ambience, kit) and play a breakdown and a peak of every style, asserting zero thrown steps. Today no suite runs a branch that needs a sample.

### 7.2 A fuzzed night before a release

The harness behind Part 2 is a simulated user with invariants: no long silence, a slam never pending for more than 12 s, two decks in line, no tempo jump. 58 nights took about an hour of machine time and found 2.1 to 2.5. It is worth keeping as a tool and running a handful of nights before each release.

### 7.3 The emulator

- **Filters at and above half the sample rate**: pass through as browsers do, and update coefficients per sample while a parameter is automated (it updates once a block). A 20-line patch exists in the review's scripts.
- **The output limiter is a hand port** (`tools/wa2.js` 505, special-cased at 558), while the other worklets run the page's own code. Run the page's processor there too, so the limiter the tests hear is the one that ships; 1.2 rests on that port.
- **The convolver's output is 4,096 samples late** against Chrome (found while checking `horizon.js`): tails are placed late in renders, their level is right.
- Count writes outside a parameter's range the way refusals are counted.

### 7.4 Coverage is unknown

My coverage run did not finish. A one-off run on a faster machine would list the functions no suite executes; with 888 top-level functions that list is worth having once.

### 7.5 Small

- Line 24177: `if(st==="present"||st==="return") heard++; else heard++;`. Both arms are the same, so the check "the theme moves only after two audible presentations" counts every audible window as a presentation.
- The comment at 16910 says the piano cache is an LRU; it is first in, first out (see 1.3).

---

## Part 8. Code and project

**Measured**: one file of 29,402 lines; a script of 2.19 million characters with 888 top-level functions in one scope; `composeTrackRaw` is 3,455 lines; 307 `catch` clauses, most of which report through `hush` (132 uses) or `swallowed` (113).

Finding 1 is a symptom of the shape. The scheduler's step function was split by passing one bag of values and unpacking it by hand in each part; a name missed there is not an error until a rare branch runs. Suggestions, largest gain first:

1. **Write in several files, ship one.** A small build that joins the parts in order and strips comments keeps the single-file page (and halves it, 4.5) while a missing name becomes an error at build time. The comments stay in the source, where they are valuable.
2. **Git instead of `_backup/`** (47 folders, 136 MB), with a tag per version. Keep the repository itself out of Dropbox, or push to a remote: Dropbox can damage a live repository.
3. **An archive folder.** The project's top level has 86 entries and 42 Markdown files, many superseded (`indexBAK.html`, `endless-set-architecture-v1370 (1).md`, `CHANGES-v1.403.md`). One README that names the current documents would do most of the work.
4. **Switches.** `INSTRUMENT_FIXES`, `VOICE_UPGRADES` and `CURATION_UPGRADES` hold 16 switches, all on, read in 45 places. I did not check that the off paths still run. A suite that flips each switch and plays a peak would keep them honest; a switch that has been on for many versions could be retired.
5. **Hear about faults in the field.** The page counted finding 1 on every uplifting trance record and nobody was told. A fault count that is hard to miss in the header, and (if the analytics stay) one event per distinct fault message, would have surfaced it on day one.

---

## Part 9. Ideas beyond fixes

- **A link to a record.** `?code=...` that cues the record once START is pressed. Today sharing a record means copying a code and pasting it into a box. Safe once 3.1 is fixed.
- **A calmer first visit.** FULL shows 151 controls at once. QUIET or COMPACT as the first view, with one "show everything" control, would let a newcomer hear the set before meeting the console.
- **Keep the screen awake** during a night on tablets and phones (the Screen Wake Lock API), since the page is meant to play for hours.

---

## Checked and found fine

- **Names and declarations**: one undeclared name (`thDev`); no duplicate function declarations, no duplicate object keys, no assignments to constants. The four functions and one constant the page never uses are hooks for the tests and tools.
- **Linter rules** (self-comparisons, impossible `typeof` strings, comparisons with NaN, clamps the wrong way round, duplicate cases, unreachable code, fills with one shared object, exponential ramps to zero, automation calls with a missing argument, modulo that can go negative, sorts of numbers without a comparator): one finding (7.5).
- **Determinism**: 150 random specs composed twice, through their own code, after state and room changes, and A-B-A: identical every time.
- **Composing and stepping without samples**: 864 records, no compose error and no thrown step.
- **Note ends and level steps**: 6,925 rendered notes end under -36 dB of their own peak; 6,685 voice builds have no mid-note gain step over 3%.
- **Nights**: a 90-minute unattended night of 24 records with no violation; everything the fuzz flagged is in Part 2.
- **Corrupt storage**: 13 of 14 cases boot (the other is 3.3). Storage access is wrapped throughout.
- **Imports and history**: the favourites import filters and escapes its entries; the history list escapes.
- **No `eval`, no `new Function`, no inline handlers.**
- **Levels**: no peak over -1.5 dBTP, no clipped sample and no DC on 54 first peaks; loudness within 1.4 LU over 16 bars.
- **In Chrome**: no console output at load; five minutes of a night at 48 kHz with no thrown step and 57 to 96 MB of memory. The main thread: 38 long tasks in the first ten seconds after START, none in the next three minutes of steady play, four of up to 85 ms while a cued record was composed.

---

## Suggested order

1. **The one-liners**: `thDev` (1.1), the slam condition and the JAM line (2.1, 2.2), the favourites filter (3.3), line 24177 (7.5).
2. **The gate**: the undeclared-name scan and the suite with samples on the deck (7.1), so the next one-liner cannot hide.
3. **Track codes**: the field list, the escapes and the policy tag (3.1, 3.2).
4. **The master**: the trim cap and the limiter's release, behind switches, with a Chrome reading first (1.2).
5. **Instruments and tools**: the piano's pre-render (1.3), the frequency cap and the emulator's filter (1.4, 7.3), then re-run the survey rows for hard techno and rave hardcore.
6. **The page**: COMPACT on phones (4.1), then text sizes, contrast and names (4.2, 4.3), and the analytics decision (3.4).
7. **The rest of the night** (2.3 to 2.5), with a Safari and Firefox check for 2.4.
8. **By ear**: the composer leads (Part 6) and the survey's leads (Part 5).
9. **Structure**: the build, git and the archive (Part 8), when there is a quiet week.

---

## Appendix: the render survey

54 styles, one record each, the first peak, with the sample library, at the measured trim; quietest first. Bands are dB against the record's total. "(limit)" marks a trim at the +3 dB limit. The rave hardcore row was rendered with the emulator's ringing filter (1.4), and the uplifting trance row with finding 1 in place.

| Style | BPM | Trim: estimate, measured (dB) | First peak, 8 bars (LUFS) | 16 bars | True peak (dBTP) | 2.5-6 kHz | 6-16 kHz | L/R corr. above 150 Hz | Mono loss above 250 Hz (dB) | Limiter, deepest (dB) | Bass minus kick (dB) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| rominimal | 126 | -1.9, 3.0 (limit) | -12.7 | -12.8 | -1.5 | -22.3 | -20.5 | 0.93 | -0.26 | -2.4 | 7.4 |
| minimal 909 | 131 | -0.1, 3.0 (limit) | -12.3 | -12.3 | -1.7 | -28.5 | -33.4 | 0.96 | -0.14 | -3.1 | -2.6 |
| acid | 129 | -1.9, 3.0 (limit) | -12.2 | -12.3 | -1.6 | -16.4 | -22.3 | 0.99 | -0.03 | -2.9 | -4.9 |
| amapiano | 113 | 3.0, 3.0 (limit) | -12.2 | -12.3 | -1.7 | -30.9 | -27.6 | 0.90 | -0.31 | -1.4 | 1.0 |
| drill n bass | 170 | 1.2, 3.0 (limit) | -11.9 | -12.2 | -1.7 | -19.1 | -19.7 | 0.85 | -0.51 | -1.7 | 6.6 |
| micro house | 128 | 1.1, 3.0 (limit) | -11.7 | -11.7 | -1.7 | -32.4 | -30.8 | 0.94 | -0.25 | -1.4 | 4.5 |
| tech house | 127 | 1.0, -1.7 | -11.6 | -11.5 | -1.7 | -27.2 | -29.9 | 0.98 | -0.07 | -0.2 | 4.4 |
| ambient techno | 120 | -2.4, -4.0 | -11.6 | -11.5 | -2.2 | -32.1 | -28.4 | 0.96 | -0.14 | 0.0 | 2.0 |
| soul house | 119 | -1.1, 0.6 | -11.6 | -11.6 | -1.6 | -26.2 | -34.1 | 0.75 | -0.98 | -1.5 | 1.7 |
| uk garage | 131 | 0.4, 0.3 | -11.6 | -11.6 | -1.7 | -22.3 | -24.1 | 0.96 | -0.09 | -1.1 | 4.3 |
| downtempo | 90 | -0.8, -1.8 | -11.6 | -11.5 | -1.7 | -24.6 | -27.1 | 0.88 | -0.61 | -1.1 | 12.8 |
| trance | 137 | -0.8, -1.7 | -11.6 | -11.6 | -1.7 | -17.7 | -17.5 | 0.85 | -0.40 | -0.7 | 2.0 |
| electro breaks | 128 | 0.4, -0.9 | -11.6 | -11.6 | -1.6 | -26.5 | -25.7 | 0.93 | -0.22 | -0.5 | 0.9 |
| IDM | 132 | -1.0, -0.8 | -11.5 | -11.6 | -1.7 | -26.7 | -33.6 | 0.82 | -0.57 | -2.1 | 4.7 |
| chillwave | 100 | 0.4, -1.4 | -11.5 | -11.5 | -1.7 | -25.0 | -29.1 | 0.80 | -0.48 | -0.6 | 14.5 |
| detroit electro | 126 | 0.2, -1.7 | -11.5 | -11.5 | -1.7 | -29.7 | -24.6 | 0.96 | -0.11 | -0.7 | -4.8 |
| dubstep 140 | 140 | 0.8, 0.1 | -11.5 | -11.5 | -1.6 | -24.4 | -23.9 | 0.91 | -0.26 | -1.6 | 3.5 |
| big room techno | 133 | 0.1, 0.5 | -11.5 | -11.5 | -1.7 | -26.4 | -29.7 | 0.78 | -0.62 | -0.8 | 0.8 |
| robot pop | 116 | -1.0, -2.2 | -11.5 | -11.5 | -1.7 | -41.5 | -51.2 | 0.54 | -1.15 | -0.3 | 1.3 |
| emotive breaks | 130 | -0.5, -1.8 | -11.5 | -11.6 | -1.7 | -26.3 | -30.7 | 0.35 | -1.98 | -1.5 | 6.2 |
| psytrance | 145 | 0.3, 0.4 | -11.5 | -11.5 | -1.7 | -21.2 | -17.7 | 0.92 | -0.23 | -1.7 | -4.5 |
| deep reggaeton | 99 | -1.6, 1.7 | -11.5 | -11.5 | -1.7 | -26.8 | -31.2 | 0.93 | -0.14 | -1.6 | 9.3 |
| bass pop | 123 | 0.1, -1.1 | -11.5 | -11.5 | -1.7 | -21.7 | -25.5 | 0.86 | -0.59 | -0.4 | 4.0 |
| jazz electronic | 114 | -0.8, -2.1 | -11.5 | -11.5 | -1.7 | -28.2 | -29.5 | 0.92 | -0.54 | -0.2 | 11.6 |
| afro house | 121 | -1.3, -1.4 | -11.5 | -11.5 | -1.7 | -29.7 | -25.5 | 0.96 | -0.16 | -0.9 | 0.1 |
| jersey club | 139 | -0.7, -1.8 | -11.5 | -11.5 | -1.7 | -28.9 | -31.8 | 0.97 | -0.14 | -0.6 | 1.8 |
| drum & bass | 173 | -2.2, -5.2 | -11.5 | -11.4 | -1.7 | -22.6 | -27.4 | 0.70 | -1.08 | -0.2 | 6.5 |
| festival EDM | 128 | -0.5, -1.6 | -11.5 | -11.5 | -1.7 | -22.7 | -25.2 | 0.88 | -0.31 | -0.0 | - |
| uplifting trance | 138 | -0.2, 1.0 | -11.5 | -11.6 | -1.6 | -17.7 | -18.1 | 0.95 | -0.16 | -2.0 | -0.6 |
| pop ambient | 106 | 0.3, 0.1 | -11.4 | -11.5 | -1.7 | -29.6 | -41.0 | 0.56 | -1.45 | -0.5 | - |
| rave hardcore | 142 | 0.1, -2.4 | -11.4 | -11.5 | -1.7 | -23.0 | -23.5 | 0.87 | -0.30 | -0.1 | 5.2 |
| dub techno | 121 | -1.4, -1.1 | -11.4 | -11.5 | -1.7 | -32.9 | -24.3 | 0.90 | -0.47 | -0.4 | 5.3 |
| electronica | 121 | 1.0, 0.9 | -11.4 | -11.5 | -1.7 | -22.7 | -25.4 | 0.72 | -0.83 | -1.9 | 6.1 |
| wizard techno | 136 | -0.6, -1.9 | -11.4 | -11.5 | -2.4 | -32.6 | -42.4 | 0.75 | -0.84 | 0.0 | 5.8 |
| lo-fi house | 121 | -2.1, 0.7 | -11.4 | -11.6 | -1.7 | -33.5 | -40.2 | 0.87 | -0.39 | -1.2 | 5.7 |
| raster | 114 | 0.3, 0.3 | -11.4 | -11.6 | -1.7 | -43.5 | -47.7 | 0.84 | -0.79 | -0.9 | 2.2 |
| braindance | 113 | 1.0, 0.6 | -11.4 | -11.5 | -1.7 | -23.3 | -22.9 | 0.93 | -0.22 | -1.7 | 8.9 |
| EBM | 122 | -1.1, -0.5 | -11.4 | -11.6 | -1.7 | -17.6 | -19.5 | 0.93 | -0.11 | -0.3 | -1.0 |
| deep minimal | 123 | -1.6, -4.0 | -11.4 | -11.4 | -2.2 | -38.2 | -40.9 | 0.93 | -0.40 | 0.0 | 5.7 |
| footwork | 161 | -1.4, -2.1 | -11.4 | -11.5 | -2.1 | -27.6 | -27.7 | 0.98 | -0.10 | 0.0 | 0.7 |
| filter house | 123 | -0.6, -0.8 | -11.4 | -11.6 | -1.7 | -31.2 | -36.6 | 0.55 | -1.49 | -0.7 | 4.6 |
| night bus | 137 | -1.5, -4.2 | -11.3 | -11.4 | -2.6 | -28.2 | -27.5 | 0.88 | -0.46 | 0.0 | 7.8 |
| dark electro | 112 | -0.1, 0.2 | -11.3 | -11.5 | -1.7 | -22.5 | -22.7 | 0.94 | -0.27 | -2.0 | 11.5 |
| rubber techno | 134 | -0.9, -3.7 | -11.3 | -11.4 | -2.3 | -27.8 | -27.2 | 0.98 | -0.05 | 0.0 | 6.4 |
| bassline | 140 | -0.1, -1.4 | -11.3 | -11.5 | -1.6 | -23.2 | -22.6 | 0.57 | -1.30 | -1.0 | 0.6 |
| gqom | 126 | -0.8, -0.8 | -11.3 | -11.5 | -1.7 | -26.4 | -24.7 | 0.74 | -0.89 | -0.5 | 1.0 |
| hypnagogic techno | 121 | -1.3, -0.1 | -11.2 | -11.5 | -1.7 | -28.6 | -25.1 | 0.93 | -0.28 | -1.7 | -1.9 |
| hyperpop | 144 | 0.0, 0.2 | -11.2 | -11.5 | -1.7 | -23.5 | -24.8 | 0.79 | -0.57 | -1.9 | 1.0 |
| hard techno | 147 | 0.3, 1.1 | -11.2 | -11.5 | -1.7 | -26.5 | -35.8 | 0.86 | -0.46 | -1.1 | 1.2 |
| progressive rave | 129 | -2.3, -3.5 | -11.1 | -11.6 | -1.7 | -23.0 | -28.4 | 0.72 | -1.00 | -0.9 | 0.9 |
| progressive house | 125 | -1.7, -1.5 | -11.1 | -11.5 | -1.7 | -22.8 | -23.5 | 0.94 | -0.18 | -1.0 | 3.6 |
| hypnotic techno | 130 | -0.4, -2.9 | -11.1 | -11.4 | -1.6 | -22.4 | -22.4 | 0.86 | -0.38 | -0.2 | 3.5 |
| deep house | 121 | -0.8, -1.4 | -10.6 | -11.5 | -1.7 | -31.1 | -31.8 | 0.51 | -1.39 | -1.2 | 4.8 |
| organic beats | 107 | 0.8, -1.7 | -10.3 | -11.5 | -2.0 | -27.5 | -22.4 | 0.94 | -0.46 | 0.0 | 9.1 |
