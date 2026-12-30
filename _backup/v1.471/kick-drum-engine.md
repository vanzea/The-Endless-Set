# The kick drum engine: what it can sound like, and when (v1.466, brought to v1.471)

Since v1.466 the kick is **OpenKick**: the engine you delivered (`openkick/openkick-engine.js`, a clean-room model of
the Open Kick 1.0.2 plugin's synth), embedded in the page as delivered. Each style plays one of twenty **kick
families**, and every record draws its own patch inside that family's ranges. This document describes what the kick
can sound like, what decides each sound, how much it varies (measured), what became of each suggestion in the
v1.465 version of this document, and where to tune it now. The v1.465 version, which described and measured the old
three-layer kick, is kept as `_backup/v1.465/kick-drum-engine.md`.

**Brought to v1.471.** v1.471 (the second scan's fixes, `scan-v1.470.md` S13, S14, S25) changed how the set plays the
kick in five places, each written in where it applies: the log drum's knock has a level of its own, 3.8 dB under the
plan, where v1.465 kept it; a gear change retunes the kick, from a hit a semitone up rendered ahead; the click and
noise filters are held under a fifth of the sample rate; a long boom renders to 2.5 s; and the closer, CLOSE THE
NIGHT and a cued code, favourite or history replay render their kick when they are queued. `tools/kick-lab.js`
re-run on v1.471 (848 records, as below) reproduces every figure in this document but one: the afro family's level,
now −21.3 LK at v .7 (section 3.1).

**How the numbers were made.** `tools/kick-lab.js` composes 848 records exactly as the set composes them: 16 per style
for all 53 styles, all five producers, keys 1–12, energies 1–9, each style at its middle tempo. It renders each
record's kick alone through `playKick`, one hit at velocity 1, on the Web Audio emulator, and measures it. The 51
kick samples in `samples/kits` are measured the same way, as a yardstick for how much a kick library varies. The
v1.465 figures come from the same tool run on v1.465 (1,272 records). `tools/kick-gallery.js` writes every style's
kick to `kick-gallery/` as a WAV, for listening.

---

## The short version

| | v1.465 kick | v1.466 kick (OpenKick) | a sample library |
|---|---|---|---|
| two records' kicks differ by (spectral shape / envelope) | 2.4 / 3.1 dB | **8.9 / 11.0 dB** | 10.2 / 10.9 dB |
| two records of one style | 1.9 / 3.0 dB | **4.9 / 4.3 dB** | |
| ring, to −40 dB (middle 80% of records) | 260–280 ms | **210–850 ms** | 125–630 ms |
| punch, to −12 dB (middle 80%) | 50–85 ms | **85–410 ms** | 80–280 ms |
| tail pitch (middle 80%) | 34–41 Hz, whatever the key | **41–62 Hz, the record's tonic or fifth** | 25–66 Hz |
| click, 2–10 kHz in the first 15 ms (middle 80%) | −35 to −29.5 dB | **−43 to −27 dB** | −46.5 to −29.4 dB |
| brightness, centroid of the first 50 ms (middle 80%) | 92–106 Hz | **67–197 Hz** | 49–190 Hz |

The engine's kicks now vary about as much between records as a sample pack's kicks do. Within one style they vary
about half as much, so the style keeps its identity. The level stays where it was: every patch is rendered to the
old kick's measured loudness, so the mix keeps its balance.

---

## 1. Anatomy of one hit

**The sound (OpenKick, per sample; parameter reference in `openkick/ENGINE.md`).**

```
 pitch sweep: osc1_pitch x 2^(sw_depth/12) --(sw_time, sw_shape, sw_knee, sw_hold)--> osc1_pitch, + drift, + bounce
 osc 1   sine --> texture (saw warp, self-FM, sync, fold, square, triangle, bits, mix)
              x amp envelope (attack^2, hold, delay, exp decay + linear curve, two-stage break)
 + osc 2      a ratio of osc 1, or a fixed pitch; its own decay, curve and share of the sweep
 + knock      an FM burst on osc 1 (depth, decay, ratio, sweep)
 + noise 1    the click: off / LPF / BPF / HPF, 12-48 dB/oct, 1-20 ms, tone
 + noise 2    a noise tail, up to 2 s
 --> shell    three comb resonators (pitch, damping, decay, tone, predelay, pitch envelope)
 --> bits --> EQ (HPF, two bells, LPF + filter envelope) and saturation (tanh to hard clip), in either order
 --> output level --> a 4 ms fade at the end
```

**How the set plays it (`playKick`, `kickEntry`, `kickPrepare`, ~lines 11454–11705).**

- **Rendered offline, off the main thread, cached.** The record's hits are rendered into AudioBuffers when the
  record is commissioned, long before it plays: in a **worker** built from the engine's own source, as ENGINE.md
  recommends, so the scheduler never waits for them. Since v1.471 so are those of a record queued without a
  commission -- the closer, CLOSE THE NIGHT's, a typed code, a favourite, a history replay (`cueCodeTrack`) --,
  which had rendered their base hit at the load, inside the scheduler (27–37 ms in Node; ENGINE.md quotes 40–140 ms
  a hit). Where the browser refuses a worker, they render on the main thread in small tasks while the scheduler's
  window is widened, as the commission and the export already do. An offline render does it all at once, so it stays
  sample-exact. A deck that loads a record whose base hit is not ready renders it there; a hit whose variant is
  still with the worker plays the nearest one that is ready. The cache holds 128 hits; the least recently played
  patch goes first, never one a deck is playing or the DJ has queued (a gear change's kick is pinned with its
  record). A hit is rendered for seven time constants of its longest oscillator (−61 dB), within 0.25–2.5 s
  (`KICK_RENDER.maxDur`; v1.471: at 1.4 s the long booms were cut wherever no hit followed within it, a hyperpop
  boom at −23 dB; nothing shorter than 1.4 s moved).
- **Every hit of a variant is the same sound**, as a sampled kick's is: OpenKick's noise has a fixed seed. Velocity
  and KICK TONE give the variants; the old kick drew its click from a bank of four noise buffers.
- **One buffer per hit.** A hit is a buffer source and a gain into the deck's drum bus: two nodes, where the old
  kick built seven (nine driven).
- **The level.** The base hit (velocity 1, no tone move) is brought to `LEVEL_PLAN`'s kick level: −17.3 LK at
  velocity .7, the v1.465 kick's own, measured. Each family can sit below that by its `lvl` offset. If the level
  would put the peak over 1.35 at velocity 1, the hit sits at that peak instead; none of the 53 styles' first
  records reach the cap. Velocity then scales the level exactly, as it always did. On a log-drum record the knock
  sits 3.8 dB under the plan (v1.471: `KICK_KNOCK_LVL`, an offset on the voice's `lvl` like a family's, carried by
  the cache key and in the plan as `LEVEL_PLAN.lanes.kick.offsets.knock`, applied once however often the low end is
  read). v1.466 had brought the knock, with every patch, to the plan's level -- −14.2 LK a hit at velocity 1, where
  the v1.465 knock sat at −18.0 under the log drum it serves (eight amapiano records) -- and it is back at −18.0:
  amapiano seed 303's kick lane −16.4 → −20.2 LK.
- **The tone.** A family can let velocity colour the tone (`vel_noise`, `vel_decay`, `vel_depth`, and `velDrive`
  for the saturation). Those patches are rendered at velocities .5, .75 and 1, and a hit takes the nearest. A ghost
  note of a played kick differs from its accent by 8.9 dB after matching level; half velocity moves a kick a median
  1.9 dB in spectral shape. A KICK TONE move multiplies the click by m and the decay by √m, rendered in steps of .1.
- **The choke.** A new hit fades the one still ringing on the same bus over the patch's `choke` (2–8 ms), ending on
  the new hit. This happens in time order, whatever order the hits were scheduled in; a triplet kick is scheduled
  before the pattern kicks it falls between.
- **The gear change (v1.471).** From a record's gear change on (the last peak's semitone up), its kick plays the
  same patch a semitone up (`kickShifted`: `osc1_pitch` × 2^(1/12), its own level and variants), so the tail
  follows the new key. It is rendered ahead with the record (`kickPrepare`, its KICK TONE variants from the change's
  bar on; without a worker in a task of its own, never "now"), pinned with it, and played once its hit is in the
  bank (`kickReady`): the scheduler never renders it, and plays the unshifted kick until it is there. Before, the
  tail sat a semitone under the new tonic (a tritone from it on a kick tuned to the fifth) through 23–32% of those
  records' bars. The untuned glitch kick (`tune:"free"`) has no key to follow and stays as it is.
- **The sample rate (v1.471).** The engine's state-variable filter runs away towards a third of the sample rate, so
  the click's and the noise tail's filters are held under a fifth of it (`KICK_RENDER.filtMax` .2, in
  `kickVariantPatch`). At 24 kHz (a headset in hands-free mode) the tight and blip families' 4.5–8 kHz click had
  spiked in the first millisecond and the peak cap left the kick up to 3 dB light; at 16 kHz the render was a
  full-scale tick, 9–11 dB light; now it is within 1.5 dB of 48 kHz. At 44.1 and 48 kHz no family reaches the cap,
  so nothing there moved.
- **The kit layer (browser only).** When the samples folder is present, the record's sampled kit kick is layered on
  top, highpassed at 110 Hz and gated at 160 ms. Its level is drawn per record from the style's or the family's
  range (.19–.68 over the records; it was .5 everywhere). It sits a median 12 dB under the synthesized kick. The
  synthesized kick always plays; `kitMode: "replace"` swaps only the other drums.
- **The rumble.** Unchanged: a 90→28 Hz exciter into the deck's rumble reverb on every pattern kick, ducked by it
  (see 3.4).

---

## 2. What decides each part of the sound

| What | Decided by | Where |
|---|---|---|
| **the family** (the kind of kick) | the style's profile, `kick:{family}` (a name, or two weighted); a contract that names its kick forces one (`kickFamily`) | `STYLE_PROFILE_DATA`, `STYLE_CONTRACT_DATA` |
| **every other OpenKick parameter** | the family's `set` (fixed) and `draw` ranges, the style's own `kick.set` and `kick.draw` over them; one uniform draw per range per record, from the kick's own stream (`seed^0x4B49434B`) | `KICK_FAMILY_DATA` (~line 1956), `kickDraw` (~3251) |
| **the drive** | `kickDrive`: `true` draws the family's saturation range (40–70% where a family tops out under 30), an array is the range, a contract's `false` zeroes the saturation, fold and square | profile, contract |
| **the tuning** | the tail is the record's tonic, or its fifth at the family's `fifthOdds`, whichever lies inside the family's pitch range, else the tonic nearest it; a drifting kick (the 808 boom's droop) starts sharp by what it falls by the middle of its tail (300 ms), so the tail sounds the note; the glitch family is untuned (`tune:"free"`); from a gear change on, the record's patch a semitone up (v1.471) | `kickTuned` (~3240), `kickDriftAt`, `kickShifted` |
| **the length vs tempo** | the decays × (126/bpm)^`tempoExp`, within ×0.72–1.15 (`tempoExp` .7; dub and 808 .5, boom .3, blip 0) | `kickDraw` |
| **the producer** | `kickF` leans the sweep by half of 12·log2(kickF/154) semitones (MIRA −0.8…+0.8, KASKO −0.1…+1.4, VELDT −1.5…−0.1, ORRIN −1.1…+0.3, TESSA −0.6…+0.9); the DNA's `kickDecay` and `kickClick` scale the record's decay and click by the square root of their ratio to the producers' mean (KASKO 6% shorter and 16% clickier, VELDT 9% longer and 17% softer), once (v1.471: a sketch's palette, copied from a developed record, had been leaned again, KASKO's click coming out about +35%) | `kickDraw`; `kickLean` in `musicApplyProducerDNA` (~7071) |
| **the low end** | the composer's low-end class multiplies the decay (offbeat ×.9, log drum ×.55, tuned up an octave to at least 60 Hz); on a log-drum record the music layer makes the kick a knock (decay ≤ 30 ms, no osc 2, highpassed at 45 Hz), 3.8 dB under the plan's level (v1.471): the log drum owns the sub | `kickLowEndClass` (~3276), `kickLogDrum` (~3286) in `musicLowEnd` |
| **the level** | `LEVEL_PLAN.lanes.kick` (−17.3 LK at v .7) + the family's `lvl` (tight and blip −3, glitch −2, acoustic −1) + the knock's −3.8 on a log-drum record (`KICK_KNOCK_LVL`, the plan's `offsets.knock`, v1.471), held under a 1.35 peak at v 1 | `kickEntry`, `kickTarget` |
| **velocity** | level: exactly; tone: the family's `vel_*` amounts and `velDrive` | `kickSteps`, `kickVariantPatch` |
| **within a record** | the KICK TONE segment move (click ×0.55–1.65, decay ×0.74–1.28); from a gear change on, the patch a semitone up, once its hit is in the bank (v1.471) | `kickV` in the scheduler (~16919), `kickShifted`, `kickReady` |
| **the render** | seven time constants of the longest oscillator, within 0.25–2.5 s (v1.471: 1.4 s); the click's and the noise tail's filters under a fifth of the sample rate (v1.471) | `kickMaxDur`, `kickVariantPatch`, `KICK_RENDER` |
| **the kit layer's level** | the style's `kick.kit` range or the family's | `kickDraw`, `kickKitLvl` |

---

## 3. Conditions → sound

### 3.1 The families (measured over 848 records, medians)

| Family | Records | Punch / ring (ms) | Click (dB) | Sub < 70 Hz (dB) | Brightness (Hz) | Tail (Hz) | Level at v .7 (LK) | Two of one family (spec / env) |
|---|---|---|---|---|---|---|---|---|
| 808 | 48 | 273 / 738 | -40.6 | -1.4 | 76 | 46 | -17.5 | 4.2 / 6.7 |
| 909 | 44 | 135 / 315 | -31.1 | -3.7 | 115 | 49 | -17.3 | 4.7 / 4.1 |
| acoustic (played) | 64 | 105 / 253 | -31.3 | -1.2 | 66 | 56 | -18.6 | 5.0 / 3.4 |
| afro | 32 | 68 / 145 | -34.6 | -31.1 | 184 | 62 | -21.3 | 8.0 / 2.9 |
| big | 16 | 400 / 793 | -30.6 | -1.0 | 269 | 52 | -17.6 | 5.1 / 6.3 |
| blip | 16 | 48 / 128 | -35.1 | -10.0 | 75 | 73 | -20.3 | 5.5 / 2.9 |
| boom | 64 | 603 / 900 | -42.5 | -1.0 | 112 | 44 | -17.5 | 6.4 / 8.9 |
| deep | 41 | 215 / 465 | -38.1 | -2.5 | 97 | 49 | -17.4 | 4.6 / 4.8 |
| driven | 64 | 310 / 620 | -28.6 | -1.4 | 271 | 52 | -17.6 | 4.5 / 5.7 |
| dub | 64 | 270 / 558 | -40.6 | -1.9 | 88 | 45 | -17.4 | 4.1 / 5.9 |
| glitch | 43 | 105 / 260 | -26.6 | -2.8 | 81 | 55 | -19.3 | 7.2 / 4.6 |
| gqom | 16 | 460 / 898 | -41.2 | -1.0 | 161 | 46 | -17.6 | 4.9 / 6.4 |
| hardcore | 16 | 145 / 280 | -27.1 | -1.7 | 131 | 53 | -17.6 | 4.6 / 4.3 |
| industrial | 32 | 180 / 360 | -31.9 | -1.4 | 108 | 53 | -17.6 | 4.7 / 5.6 |
| lofi | 48 | 195 / 410 | -38.5 | -1.9 | 102 | 46 | -17.3 | 4.9 / 3.7 |
| psy | 16 | 93 / 188 | -27.5 | -2.5 | 78 | 55 | -17.3 | 4.3 / 2.5 |
| punch | 92 | 130 / 265 | -29.5 | -2.0 | 87 | 55 | -17.3 | 5.3 / 4.5 |
| thump | 52 | 173 / 340 | -32.5 | -2.4 | 138 | 52 | -17.3 | 4.7 / 4.5 |
| tight | 32 | 80 / 268 | -26.1 | -2.8 | 68 | 55 | -20.4 | 4.6 / 3.1 |
| trance | 48 | 193 / 390 | -33.0 | -1.8 | 133 | 52 | -17.3 | 5.0 / 4.3 |

Punch and ring are read off a 5 ms envelope, so they come out longer than the decay setting (a 75 ms time
constant gives a 145 ms punch). The ring window ends at 900 ms, so 900 means "at least". The afro row is mostly
amapiano: on a log-drum record the kick is the knock an octave up (hence the missing sub and the 62 Hz tail), and
since v1.471 the knock sits 3.8 dB under the plan (`KICK_KNOCK_LVL`), so the row's level is −21.3 LK (−17.5 at
v1.466); every other figure in the table is the same on v1.471.

What each family is, in its own words (the `label` in `KICK_FAMILY_DATA`):

- **909**: punch and click. A 22–30 st drop over 32–58 ms, a highpassed tick, a little drive.
- **thump**: the house thump. Knock and a bandpassed tick, a faster convex drop, mild saturation.
- **deep**: deep and round. A soft low-passed click, a slower drop, a longer body, low-passed overall.
- **tight**: tight minimal. A fast drop (12–26 ms), a sharp tick and a short body with a two-stage break.
- **dub**: deep, long and soft. A 60–110 ms drop, a long curved body, almost no click, low-passed.
- **driven**: driven techno. Folded, squared and saturated (45–80%), a 100–140 Hz bump, low-passed.
- **industrial**: squared, knocked and hard-clipped.
- **808**: a gentle drop (10–18 st) and a long tuned body.
- **boom**: the 808 boom. A slow tuned sub drop that droops (drift), with a long curved decay and a second partial.
- **punch**: a fast drop, a knock and a bandpassed snap (drum & bass, garage, dubstep, breaks, jersey club).
- **psy**: short, tuned and knocked, leaving room for the bass between the kicks.
- **trance**: punchy, with a lifted low end (an 80 Hz bell).
- **big**: big room. A long saturated tone with a mid "tok" (a second oscillator near ×3).
- **hardcore**: short, folded and driven.
- **acoustic**: the played kick. A beater knock, the shell resonators and a little room noise; velocity colours it
  most of all.
- **lofi**: bit-reduced (9–12 bits), low-passed, with a breath of noise.
- **blip**: a tiny clean sine (58–92 Hz, 12–30 ms).
- **glitch**: self-FM, sync and bits, untuned.
- **afro**: round and tom-like, with a touch of shell.
- **gqom**: dark, boomy and saturated.

### 3.2 Which style plays which (Appendix A has every style measured)

| Family | Styles |
|---|---|
| 909 | acid, minimal 909 (shorter, its contract's "909 pulse"), filter house (60%) |
| thump | tech house, progressive house (smoother), bassline (shorter), filter house (40%) |
| deep | deep minimal (shorter), soul house, electronica (50%) |
| tight | micro house, rominimal |
| dub | dub techno, ambient techno and pop ambient (softer, darker), hypnotic techno (rolling, shorter) |
| driven | hard techno, big room techno (both by contract), wizard techno (a little bounce), rubber techno (bounce) |
| industrial | EBM, dark electro |
| 808 | detroit electro, electro breaks (tighter), robot pop (shorter) |
| boom | footwork (by contract), hyperpop (distorted), bass pop and deep reggaeton (shorter) |
| punch | drum & bass, uk garage (rounder), dubstep 140 (lower, longer), emotive breaks, jersey club (pitched up), drill n bass (60%) |
| psy | psytrance |
| trance | trance, uplifting trance (clickier), progressive rave |
| big | festival EDM |
| hardcore | rave hardcore |
| acoustic | downtempo, organic beats, jazz electronic, chillwave (all four by contract, bar downtempo; chillwave low-passed) |
| lofi | lo-fi house, hypnagogic techno, night bus (muffled) |
| blip | raster |
| glitch | IDM, braindance, drill n bass (40%), electronica (50%) |
| afro | afro house, amapiano (shorter; the log drum makes it a knock) |
| gqom | gqom |

A blend takes its kick from the dominant side, as it takes the kick pattern and the four-floor law.

### 3.3 Within one record

| Condition | What changes in the kick |
|---|---|
| velocity (accents, ghosts, fills) | the level exactly; the tone where the family has `vel_*` amounts (most do) |
| KICK TONE move | click ×0.55–1.65 and decay ×0.74–1.28, from 1.5–1.6 dB (spectrum) and about 5 dB (envelope) at either bound. On 21% of records, and on 81–100% of the kick-led styles' records (hard techno, big room techno, psytrance, minimal 909, rubber techno, gqom; tech house 50%) |
| turnaround double, stutter, triplets | placement and level; the same voice, the bar's KICK TONE included (the triplets since v1.466), without the kit layer or the rumble |
| section, energy | on or off only; the deck stages the kick passes through (mfx ride, filter ride, drive build) move on some records |
| tempo | set per record: the decays follow the record's tempo |
| gear change (the last peak, on the records that draw one) | from the change on, the record's patch a semitone up, rendered ahead with the record, so the tail follows the new key (v1.471; the glitch kick, untuned, stays) |
| DJ blend | kick discipline still kills the incoming deck's lows at the start of a blend |

### 3.4 The rumble

The rumble is unchanged, except on the two styles whose contracts call it their low end. Hard techno and big room
techno declare `rumBody`, so a sustained bass no longer caps their rumble at .25. Their records now keep 1.0–1.7,
about 17–20 dB under the kick, where the cap held them at 29–30 dB under. Every other sustained record is still
held at .25.

---

## 4. What became of each suggestion in the v1.465 version of this document

| Suggestion | Done in v1.466 |
|---|---|
| **A1** a per-style kick profile in the registry | `KICK_FAMILY_DATA` (20 families) and `kick:{family, draw, set, tune, kit}` on all 53 style profiles; seven contracts force `kickFamily` and their contract checks read it. A contract bounds the family, not single parameters; an archetype can override its style's kick through its `over`, though none does yet |
| **A2** drive as an amount | `kickDrive` draws a saturation amount (36–79% over the driven styles' records), a range is a range, `false` is none |
| **A3** rumble that honours the contract | `rumBody` on hard techno and big room techno (profile and contract): 1.0–1.7 instead of .25 |
| **B1** glide time | `sw_time` per family and style: 5–190 ms over the records (it was a fixed 110) |
| **B2** sub decay; **B3** sub level and ratio | OpenKick has no separate sub layer: the body is the sub. Its decay, curve and break, and a second oscillator as a partial (boom at ×2, big near ×3), are per family and style: the ring runs 210–850 ms over the middle 80% (it was 260–280) |
| **B4** click colour and length | noise 1's filter type, frequency, slope, Q and decay, the knock, per family |
| **B5** tuning | the tail is the tonic or the fifth on every record of the 19 tuned families (805 of 848; 8 of the 43 untuned glitch kicks land there by chance), checked on the engine's own pitch track at 300 ms, the drifting booms included |
| **B6** velocity → tone | `vel_noise`, `vel_decay`, `vel_depth` and `velDrive`, rendered as variants |
| **B7** length → tempo | the decays × (126/bpm)^`tempoExp`, within ×0.72–1.15 |
| **C1** DNA as a lean | `kickLean`: the square root of the producer's ratio to the mean, the same two jitter draws |
| **C2** wider / overlapping `kickF` | not widened: the start pitch is now set by the family's sweep depth, and `kickF` only leans it (half of 12·log2(kickF/154) st, ±0.8–1.5 st); the ranges overlap as they did |
| **C3** KICK TONE more often | moved up every producer's list, listed by the kick-led styles and drawn with the musical lanes there: 21% of records (it was 6.3%) |
| **D1** triplet kicks ignore KICK TONE | they play `kickV` |
| **D2** the kit layer's level | drawn per record from the style's or the family's range (.19–.68) |
| the level plan | `LEVEL_PLAN.lanes.kick`; `se-level-plan` holds every family to it |

---

## 5. Tuning it now

**Where to change what.**

- **A style's kick**: its `kick` entry in `STYLE_PROFILE_DATA` (~line 1144), placed after its `rum` range. It
  takes a different family (or two, weighted: `family:[["909",.6],["thump",.4]]`), its own ranges over the family's
  (`draw:{osc1_decay:[45,75]}`), fixed settings (`set:{n1_filter:2}`), a tuning rule (`tune:"fifth"` or `"free"`)
  and a kit range (`kit:[.2,.4]`). A contract can force the family (`kickFamily` in its `hard`).
- **A family**: its entry in `KICK_FAMILY_DATA` (~line 1939). The parameter names, ranges and meanings are
  OpenKick's (`openkick/ENGINE.md`, "Parameter reference"). `osc1_pitch` is the range the kick is tuned inside, so
  keep it at least a fourth wide, or most keys will land outside it.
- **The level of a family**: its `lvl` in dB. The level plan reads the families' offsets from the table.
- **How strongly length follows tempo**: `tempoExp` per family.
- **How much velocity colours it**: `vel_noise`, `vel_decay`, `vel_depth` in the family's `set`, and `velDrive`.
- **The producer's share**: `kickF` in `PRODUCER_PROFILE_DATA` (the sweep lean) and `kickDecay` / `kickClick` in
  `PRODUCTION_DNA_DATA` (the length and click lean).

**How to hear and measure a change.**

```
node tools/kick-gallery.js                       every style's kick as a WAV in kick-gallery/ (about 6 s)
node tools/kick-gallery.js --styles "tech house,dub techno"
node tools/kick-lab.js --records 848 --out /tmp/kick.json     the whole range, per family and per style (about 90 s)
node tests/ce-openkick-kick.js                   the engine, the registry and the levers, held
node tests/sound/se-level-plan.js                every family at the plan's level
```

**What a change touches.**

- **The bass and pad highpasses follow the kick's tail.** `musicLowEnd` derives the bass highpass on sustained
  records, and a split bass's crossover, from `f1` (the tail pitch); `setLowEnd` uses the same value for the pad's
  highpass. With the kick tuned to the key, that floor follows the key too: over 424 records the sustained records'
  bass highpass moved from 65–75 Hz (median 71) to 70–95 Hz (median 83), and 13 of 99 sit at its 95 Hz ceiling, in
  the high keys, where the kick plays the tonic's fundamental and the bass the octaves above it. This is the low
  end's own rule ("the kick owns the sub"); if the bass sounds too thin there, cap `kickHz` in `musicLowEnd` (at
  48 Hz the floor stays where v1.465 had it). A family's pitch range moves these floors too.
- **The level is held.** A patch is normalised whatever its settings, so a family change moves its tone, not its
  loudness. A family whose peak would pass 1.35 at velocity 1 sits at that peak instead, so very peaky designs end
  up quieter; give them a negative `lvl`, as the short families have.
- **The render costs CPU.** A hit costs about 15–30 ms to render, 50–65 ms for the longest patches; a kick-led
  record with KICK TONE moves asks for up to about 30 hits. They run in the worker when the record is planned; only
  without a worker do they share the main thread, in widened scheduler windows.
- **Fingerprints.** Any change to a kick table changes every record's kick and its rules: re-baseline
  `tests/ax-stream-fingerprint.js` with its field diff. The kick draws from its own stream, so nothing else moves,
  except what reads the kick: the bass and pad highpasses (above).

---

## Appendix A: per style (16 records each, medians)

| Style | Family | Tail (Hz) | Punch / ring (ms) | Drive | Rumble | KICK TONE | Kit level |
|---|---|---|---|---|---|---|---|
| acid | 909 | 50 | 135 / 313 | 12% | 0.25 | 25% | 0.53 |
| afro house | afro | 58 | 128 / 293 | 9% | 0.46 | 6% | 0.46 |
| amapiano | afro | 104 | 63 / 138 | 12% | 0.00 | 25% | 0.47 |
| ambient techno | dub | 46 | 305 / 603 | 0% | 0.25 | 13% | 0.36 |
| bass pop | boom | 45 | 535 / 895 | 20% | 0.36 | 6% | 0.25 |
| bassline | thump | 52 | 143 / 305 | 25% | 0.25 | 0% | 0.47 |
| big room techno | driven | 50 | 335 / 690 | 63% | 1.16 | 88% | 0.44 |
| braindance | glitch | 57 | 118 / 293 | 0% | 0.25 | 6% | 0.49 |
| chillwave | acoustic | 57 | 110 / 283 | 0% | 0.25 | 13% | 0.54 |
| dark electro | industrial | 52 | 193 / 385 | 48% | 0.91 | 6% | 0.44 |
| deep minimal | deep | 49 | 178 / 393 | 4% | 0.25 | 6% | 0.45 |
| deep reggaeton | boom | 44 | 555 / 900 | 24% | 0.31 | 0% | 0.24 |
| detroit electro | 808 | 46 | 318 / 865 | 0% | 0.36 | 19% | 0.22 |
| downtempo | acoustic | 58 | 103 / 243 | 0% | 0.18 | 25% | 0.50 |
| drill n bass | punch 12 / glitch 4 | 57 | 113 / 248 | 24% | 0.19 | 13% | 0.41 |
| drum & bass | punch | 57 | 113 / 225 | 24% | 0.25 | 25% | 0.57 |
| dub techno | dub | 46 | 273 / 593 | 0% | 0.25 | 0% | 0.34 |
| dubstep 140 | punch | 49 | 178 / 368 | 25% | 0.54 | 13% | 0.51 |
| EBM | industrial | 55 | 173 / 343 | 46% | 0.25 | 0% | 0.47 |
| electro breaks | 808 | 46 | 283 / 758 | 3% | 0.41 | 0% | 0.24 |
| electronica | deep 9 / glitch 7 | 52 | 180 / 380 | 1% | 0.45 | 13% | 0.47 |
| emotive breaks | punch | 50 | 133 / 265 | 27% | 0.46 | 13% | 0.51 |
| festival EDM | big | 52 | 400 / 793 | 56% | 0.25 | 13% | 0.50 |
| filter house | 909 12 / thump 4 | 50 | 153 / 350 | 16% | 0.53 | 6% | 0.49 |
| footwork | boom | 45 | 725 / 900 | 24% | 0.16 | 0% | 0.25 |
| gqom | gqom | 46 | 460 / 898 | 46% | 0.34 | 100% | 0.43 |
| hard techno | driven | 52 | 295 / 568 | 55% | 1.48 | 81% | 0.42 |
| hyperpop | boom | 44 | 793 / 900 | 57% | 0.25 | 0% | 0.25 |
| hypnagogic techno | lofi | 48 | 193 / 408 | 29% | 0.77 | 19% | 0.55 |
| hypnotic techno | dub | 45 | 233 / 460 | 0% | 0.25 | 6% | 0.38 |
| IDM | glitch | 57 | 108 / 255 | 0% | 0.37 | 6% | 0.53 |
| jazz electronic | acoustic | 55 | 98 / 243 | 0% | 0.24 | 25% | 0.58 |
| jersey club | punch | 62 | 125 / 270 | 24% | 0.29 | 0% | 0.51 |
| lo-fi house | lofi | 46 | 193 / 413 | 25% | 0.47 | 25% | 0.56 |
| micro house | tight | 58 | 78 / 273 | 0% | 0.25 | 38% | 0.46 |
| minimal 909 | 909 | 50 | 120 / 280 | 11% | 0.25 | 88% | 0.48 |
| night bus | lofi | 49 | 195 / 400 | 23% | 0.18 | 13% | 0.57 |
| organic beats | acoustic | 55 | 113 / 265 | 0% | 0.25 | 13% | 0.47 |
| pop ambient | dub | 44 | 295 / 590 | 0% | 0.14 | 0% | 0.36 |
| progressive house | thump | 49 | 183 / 363 | 24% | 0.52 | 6% | 0.49 |
| progressive rave | trance | 53 | 220 / 455 | 24% | 0.58 | 0% | 0.44 |
| psytrance | psy | 55 | 93 / 188 | 31% | 0.60 | 100% | 0.26 |
| raster | blip | 73 | 48 / 128 | 0% | 0.23 | 0% | 0.23 |
| rave hardcore | hardcore | 53 | 145 / 280 | 61% | 0.61 | 19% | 0.40 |
| robot pop | 808 | 46 | 238 / 665 | 0% | 0.31 | 13% | 0.24 |
| rominimal | tight | 53 | 80 / 260 | 0% | 0.25 | 25% | 0.50 |
| rubber techno | driven | 50 | 308 / 625 | 61% | 0.25 | 94% | 0.47 |
| soul house | deep | 49 | 225 / 510 | 5% | 0.27 | 0% | 0.44 |
| tech house | thump | 52 | 180 / 363 | 20% | 0.93 | 50% | 0.53 |
| trance | trance | 55 | 183 / 378 | 23% | 0.61 | 25% | 0.43 |
| uk garage | punch | 58 | 133 / 270 | 28% | 0.31 | 0% | 0.48 |
| uplifting trance | trance | 52 | 175 / 355 | 27% | 0.58 | 31% | 0.43 |
| wizard techno | driven | 52 | 330 / 645 | 65% | 0.25 | 6% | 0.46 |

"KICK TONE" is the share of the style's records with a kick tone move; "Rumble" is `rum` after the low-end rules
(0.25 is the sustained cap).

## Appendix B: code map (v1.466; line numbers drift, function names don't)

| What | Where |
|---|---|
| the delivered engine | `openkick/openkick-engine.js`, `openkick/ENGINE.md`, `openkick/openkick-selftest.js`; embedded as `OPENKICK_FACTORY` ~10697 and `const OpenKick` ~11108 |
| the families | `KICK_FAMILY_DATA` ~1939; `MUSIC_KNOWLEDGE.kicks`; the recipe's `kickFamilies` (`resolveMusicRules`) |
| the style profiles and contracts | `STYLE_PROFILE_DATA` ~1144 (`kick`, `rumBody`), `STYLE_CONTRACT_DATA` ~1770 (`kickFamily`, `rumBody`) |
| the composer | `kickDraw` ~3229, `kickTuned` ~3218, `kickFamilyPick` ~3213, `voice.kick` ~5112, `kickLowEndClass` ~5413 (helper ~3254) |
| the music layer | `kickLean` ~3268 (in `musicApplyProducerDNA` ~6975), `kickLogDrum` ~3258 (in `musicLowEnd` ~6852) |
| the motion | `STYLE_MOTION_DATA` ~1895, `PRODUCER_MOTION_DATA` ~2414, the musical-lane rule in `musicBuildSectionMotion` ~7715 |
| the voice | `KICK_RENDER` ~11136, `kickDriftAt`, `kickSummary`, `KICK_DEFAULT_VOICE`, `kickVoiceOf`, `kickVariantPatch`, `kickMaxDur`, `kickLoudness`, `kickTarget`, `kickEntry`, `kickVariant`, `kickPinned`, `kickTrim`, `kickSteps`, `kickVariantsFor` ~11136-11250 |
| the render worker | `KICK_WORK`, `kickWorker`, `kickPost`, `kickJobDone`, `kickWorkerLost`, `kickPrepareLocal`, `kickPrepare` ~11254-11320 |
| the hit | `kickCut`, `kickChoke`, `playKick` ~11320-11360 |
| the level plan | `LEVEL_PLAN.lanes.kick` ~13104 |
| playback | `kickV` ~16278, `stepDrums` ~16376, `stepBreaks` ~16495 (the triplets ~16523), `kickKitLvl` ~14723 |
| preparing the render | `loadDeckBody` ~15901 (the base hit at once), the commission ~19554 and the bridge ~19593 |
| screens | `kickDescribe` ~3280 (the deck panel; the log names the family and the note), `ruleFmt` (style rules), How it works (`howKickCount`) |
| tools and tests | `tools/kick-lab.js`, `tools/kick-gallery.js`, `tests/ce-openkick-kick.js`, `tests/sound/se-level-plan.js` |
