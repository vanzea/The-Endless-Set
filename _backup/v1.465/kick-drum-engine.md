# The kick drum engine: what it can sound like, and when (v1.465)

A description of every sound the kick can make, the conditions that pick each one, and how much the kick really
varies from record to record, written as the starting point for tuning it. Nothing in the engine was changed for this
document.

**How the numbers were made.** `tools/kick-lab.js` (new, about 50 seconds) composes 1,272 records exactly as the set
composes them: 24 per style for all 53 styles, all five producers, keys 1–12, energies 1–9, each style at its middle
tempo. Composition includes the music layer: producer DNA, the low-end relationship and the segment motion. For each
record it collects the kick voicing the scheduler reads, then renders that record's kick alone, one hit at velocity 1,
through `playKick` itself on the Web Audio emulator, and measures it. The 51 kick samples in `samples/kits` are
measured the same way, as a yardstick for how much a library of kicks varies. Re-run it after any change (section 7).

---

## The short version

The kick is **one fixed recipe with four knobs**. Three layers are summed: a sine body that glides down in pitch, a
sine sub under it and a burst of noise for the click. The shape of each layer is fixed in code: the length of the
glide (110 ms), the sub's level, length (420 ms) and pitch curve (a fixed ratio of the body's end pitch), and the
click's colour and length (white noise above 1.2 kHz, 20 ms). These are the same on every record, and they decide
most of what you hear:

- every kick rings for **260–280 ms** (to −40 dB, middle 80% of records). The library kicks range from 125 to 630 ms.
- every kick's tail sits on **34–41 Hz**, whatever key the record is in (log drums aside).
- every click is the same noise; only its level changes.

The four knobs: the start pitch (130–180 Hz, set by the **producer**, not the style; ×0.85 on the organic styles), the
end pitch (40–48 Hz at random), the body's decay and the click level (also the producer's: within one producer the
middle 80% of records spans about ±4%). On top, a **drive** switch that 7 styles turn on. Measured as sound,
**two records' kicks differ by a median of 2.4 dB in spectral shape and 3.1 dB in envelope. Two kicks from the sample
library differ by 10.2 and 10.9 dB, and two from the same kit still by 9.3 and 9.2 dB.** The engine's kicks are three
to four times more alike than a sample pack's.

The producer DNA, which pulls decay and click toward fixed values, does flatten things. But it is not the main cause.
Rendering every record with the composer's own decay and click instead only moves the median from 2.4 to 2.8 dB. The
sameness is built into `playKick` itself, not into the numbers fed to it. A real widening of the range needs new
dimensions in the voice (glide time, sub shape, click colour, drive amount, tuning), and a place in the style registry
to set them.

---

## 1. Anatomy of one hit

```
playKick(out, t, v, vc)                                   (index.html, function playKick, ~line 10498)

 body   sine  f0 ──exp, 110 ms──▶ f1 ─[drive: tanh(2.6x)/tanh(2.6), ×0.8, only if vc.drv]─▶ gain v·0.9 ──exp──▶ 0.001 at dec
 sub    sine  1.6·f1 ──exp, 200 ms──▶ max(34 Hz, 0.85·f1) ─────────────────────────────▶ gain v·0.55 ──exp──▶ 0.001 at 420 ms
 click  white noise ─▶ highpass 1.2 kHz ──────────────────────────────────────────────▶ gain v·click ──exp──▶ 0.001 at 20 ms
                                                                                                       all three ─▶ deck "dry" bus

playKitKick(d, out, t, v·0.5)   only in the browser, when the record's kit has kick samples   (~line 13888)
        the kit's kick sample ─▶ highpass 110 Hz ─▶ gain v·0.5·0.8·peak-normalisation, held 30 ms ─▶ 0.001 at 160 ms

playRumbleExciter + duckRumble   on every pattern kick, into the deck's rumble bus   (~lines 9872, 9903, 10158)
        sine 90 ─▶ 28 Hz over 300 ms ─▶ 2.8 s dark-noise reverb ─▶ mild drive ─▶ 32–120 Hz ─▶ ceiling rumCap,
        ducked to 7% at the hit, swelling back over 340 ms
```

**What is fixed and what varies:**

| Layer | Fixed in code | Varies per record | Varies within a record |
|---|---|---|---|
| Body | sine wave; 110 ms exponential glide; drive curve (one curve, k = 2.6) | `f0`, `f1`, `dec`, `drv` (on/off) | level (velocity), `dec` × √(KICK TONE) |
| Sub | sine; pitch curve 1.6·f1 → 0.85·f1 over 200 ms; 420 ms decay | its pitch (through f1); level 0.55, or 0.12 on log-drum records | level (velocity) |
| Click | white noise, highpass 1.2 kHz, 20 ms | `click` (level) | level (velocity × KICK TONE) |
| Kit layer | highpass 110 Hz, 30 ms hold, 160 ms gate, at half the hit's velocity | which sample (or none) | level |
| Rumble | exciter pitch and length, reverb, band, duck shape | `rum` (amount), `rumCap` (ceiling) | – |

Each layer's level ramps down to an *absolute* 0.001, not to a level relative to the hit. A quieter hit therefore
falls a few dB less over the same time, so it rings fractionally longer. This is the only way velocity touches the
sound beyond level (0.4 dB spectral difference at half velocity).

**Where the hit goes.** `A.dry` → the drum group compressor (transparent unless the record's archetype asks for drum
glue) plus a parallel squash → the lane-alignment delay → the DJ filters (a lowpass, then a highpass, each two
cascaded biquads, 24 dB/oct) → the deck fader → the three-band isolator (whose low band the transitions use for kick
discipline) → trim → the deck colour (character compressor, saturation `mfx.sat`, crush, drive, tilt `mfx.tilt`,
flutter) → the producer's mastering (glue / punch / dense / clean / airy) → master. The kick is not on the percussion
bus, so the DRUM LP move and the whole-groove filter ride never touch it. Every kick ducks the deck's pump bus, which
carries the tonal lanes (bass, chords, pad, arp, the rooms and echo returns) and the rumble. The floor of that duck is
1 − (1 − pump) × PUMP × duck amount: the style's `pump` residual (0.32 by default, 0.16–0.24 on the three styles that
set one), the PUMP control (80% by default) and the low-end relationship (log drum 0.28, offbeat 0.5, shared 0.85,
sustained 1.08). On a default night that puts the rest of the mix at about 0.41–0.85 of its level under each kick: how
hard the kick seems to hit depends as much on this as on the kick.

---

## 2. Every parameter, and who writes it

| Parameter | Drawn by the composer (~line 4928) | Changed afterwards by | Final range over 1,272 records |
|---|---|---|---|
| `f0`, start pitch | uniform in the **producer's** `kickF`: MIRA 140–168, KASKO 152–180, VELDT 130–152, ORRIN 136–160, TESSA 144–170 Hz | organic styles ×0.85 (~line 5173) | 111–180 Hz (p10–p90 136–168) |
| `f1`, end pitch of the body | uniform 40–48 Hz on every record | low-end class *log drum*: 65 Hz (composer, ~line 5230), at least 60 Hz (music layer, `musicLowEnd`, ~line 6669) | 40–48 Hz; 65 Hz on log-drum records |
| `dec`, body decay | 0.22–0.31 s | organic ×1.3; low-end class *offbeat* ×0.9, *log drum* ×0.55; then **producer DNA**: pulled 78–86% of the way toward MIRA .26 / KASKO .215 / VELDT .29 / ORRIN .235 / TESSA .245 (the target jittered ±4%), so 14–22% of the composer's value survives (`musicApplyProducerDNA`, ~line 6792); log drum capped at 0.14 | 0.14–0.31 (p10–p90 0.22–0.285) |
| `click`, click level | 0.15–0.35 | organic ×0.4; producer DNA toward MIRA .23 / KASKO .31 / VELDT .16 / ORRIN .19 / TESSA .27 | 0.14–0.32 (p10–p90 0.17–0.30) |
| `drv`, drive | the style's `kickDrive` flag | contracts force it on (hard techno, big room techno, EBM, dark electro) or off (detroit electro, robot pop); three hard-techno archetypes set it | on in 13% of records (7 styles) |
| sub level (`musicSubMix`) | none (`playKick` uses 0.55) | music layer: 0.12 on log-drum records | 0.55, or 0.12 (2.4% of records) |
| `rum`, `rumCap` (rumble) | the style's `rum` range (0.1–1.7); `rumCap` 4.5% (hard techno 6.5%, big room 5.5%, wizard 5%) | composer class *sustained* ×0.8, *log drum* ×0; music layer: *log drum* → 0, ***sustained* → at most 0.25** (~line 6670) | 0–1.07, median 0.25 |
| velocity (each hit) | none | the corpus velocity of that step (ensemble phrase, fill or lane, `completeDrumEvents`), else 1; turnaround double 0.82; stutter 0.95/0.70/0.78/0.60; triplet kicks 0.92; drop riff 1 | median hit per record 0.77 (p10–p90 0.52–1.0) |
| KICK TONE (each bar) | none | segment motion: click × m, dec × √m, with m between 0.55 and 1.65 (`MOTION_KINDS.kickTone`, ~line 7356) | on 6% of records, covering 12–39% of their bars |

The style registry (`STYLE_PROFILE_DATA`, contracts, archetypes) has **one** field made for the kick's sound,
`kickDrive`. `organic` also reaches into the voice (start pitch ×0.85). The rest of what a style changes reaches the
kick indirectly: its bass (log drum, low-end class), `rum`/`rumCap`, `pump`, drum glue on four archetypes, and the deck
colour.

---

## 3. Conditions → sound

### 3.1 The four kick families

| Family | When | Share of records | What it sounds like (measured) |
|---|---|---|---|
| **Standard, clean** | everything not below | ~77% | starts at 136–168 Hz, glides to 40–48 Hz in 110 ms; sub tail on 34–41 Hz; punch (to −12 dB) 50–85 ms; ring (to −40 dB) 260–280 ms; click energy 29–35 dB below the whole hit |
| **Driven** | `kickDrive`: hard techno, wizard techno, big room techno, dark electro, rubber techno, EBM, festival EDM | 13% | the same kick with its body through a tanh saturator: the 500 Hz octave +13 dB and 1 kHz +9 dB (odd harmonics of the glide); envelope unchanged; 4.9 dB from the clean kick, the largest single switch the style registry has |
| **Organic** | the `organic` styles: chillwave, downtempo, jazz electronic, organic beats | 8% | start pitch ×0.85 (111–153 Hz, median ~130). It was meant to be longer and softer too (dec ×1.3, click ×0.4), but the DNA pull keeps only ~20% of that: decay about +6% and click about −11% against the rest |
| **Log drum** | the bass model is `log`: amapiano always, afro house about 1 record in 4 | 2.4% | short (dec ≤ 0.14), tuned up (ends on 65 Hz), sub almost gone (0.12), no rumble: punch 30 ms, energy moves from the 63 Hz octave to 125 Hz. The most distinct kick in the engine (4.4 dB spectrum, 4.5 dB envelope from the standard) |

### 3.2 What the producer decides

The producer decides the start pitch and, through the DNA, the decay and the click:

| Producer | Start pitch f0 (p10–p90) | Decay dec (p10 / p50 / p90) | Click (p10 / p50 / p90) | Punch / ring (ms, median) |
|---|---|---|---|---|
| MIRA | 141–164 Hz | 0.250 / 0.261 / 0.271 | 0.212 / 0.234 / 0.250 | 65 / 270 |
| KASKO | 153–177 Hz | 0.214 / 0.223 / 0.233 | 0.282 / 0.298 / 0.314 | 70 / 275 |
| VELDT | 131–150 Hz | 0.274 / 0.284 / 0.297 | 0.159 / 0.174 / 0.191 | 65 / 265 |
| ORRIN | 137–157 Hz | 0.230 / 0.238 / 0.247 | 0.182 / 0.198 / 0.210 | 65 / 270 |
| TESSA | 145–167 Hz | 0.238 / 0.249 / 0.260 | 0.244 / 0.263 / 0.282 | 65 / 275 |

In a live night the producer changes only every 6–10 records (`state.producerLen`, ~line 18451, "the crate moves
on"). So stretches of six to ten records share one start-pitch window and one decay/click target. Two records by one
producer differ by a median of 1.7 dB, against 2.4 dB for any two records.

### 3.3 What the style decides

Apart from the organic styles' lower start pitch, not the pitch, the glide, the decay or the click. A style's kick
differs from another style's only through:

- **drive** (`kickDrive`, the 7 styles above),
- **organic** (×0.85 start pitch),
- the **log drum** (via its bass model),
- the **rumble**: `rum` per style, see 3.4,
- the **pump depth** (how far the rest of the mix ducks under each kick),
- **drum glue** on the archetypes "break-led" (emotive breaks), "percussion and bass" (afro house), "played keys" and
  "bass and hand drums" (organic beats): a group compressor (threshold −18 to −14 dB, ratio 3.5–5, attack 6–12 ms)
  and a parallel squash,
- the deck colour (the style's tilt window, crush and vinyl odds) and the kit it tends to draw (3.6).

Measured: two records of the same style differ by 1.9 dB; two of different styles by 2.4 dB. The style barely moves
the kick.

### 3.4 The rumble

The rumble is a separate low layer that every kick excites. How loud it sits under the kick, measured over two bars at
130 BPM:

| `rum` | ceiling | rumble under the kick |
|---|---|---|
| 0.10 | 4.5% | −39 dB |
| 0.25 | 4.5% | −32 dB |
| 0.50 | 4.5% | −27 dB |
| 0.80 | 4.5% | −24 dB |
| 1.07 | 4.5% | −22 dB |
| 0.25 | 5.5% | −30 dB |
| 1.00 / 1.35 | 5.5% | −20 / −19 dB |
| 0.25 | 6.5% | −29 dB |
| 1.30 | 6.5% | −17 dB |
| 1.70 | 6.5% | −17 dB (the exciter tops out at `rum` ≈ 1.43 with the fader at 0.7) |

The music layer caps `rum` at 0.25 on every record whose bass it classes as **sustained** (a long bass overlapping the
kicks, `musicLowEnd`, ~line 6670). It also re-classifies records the composer had classed differently. The result:
**all 24 hard techno records and 23 of the 24 big room techno records end at 0.25**: about −29 dB under the kick at
hard techno's raised ceiling, −30 dB at big room's. Hard techno's contract asks for "rumble as low-end body" with `rum`
1.3–1.7 (about −17 dB), big room's for "rumble/tool pressure" (its own range, 1.0–1.35, would sit at −20 to
−19 dB). The styles that keep a strong rumble are the ones classed *shared* or *offbeat*: tech house and dark electro
(median about 0.9, −23 dB), hypnagogic techno (0.8), progressive rave, rave hardcore, psytrance and the two trances
(about 0.6).

### 3.5 Within one record

| Condition | What changes in the kick |
|---|---|
| velocity (accents, ghosts, fills) | level only. Drive sits *before* the envelope, so a driven kick distorts the same at any velocity; the click scales linearly. Half velocity: 0.4 dB spectral difference |
| KICK TONE segment move | the only change to the voice itself within a record: click ×0.55–1.65 and decay ×0.74–1.28. A move to the top bound is 2.0 dB from the record's own kick, to the bottom 2.5 dB. On 6% of records; most moves go up (more click) |
| turnaround double, stutter, kick skip, hold/pull | placement and level. The extra kicks (double, stutter) are the synthesized voice alone: no kit layer, no rumble |
| drop riff (festival EDM; rave hardcore on about 3 records in 10) | riff half: kicks only with the riff, at velocity 1; melodic half: the downbeat only |
| triplet kicks (gqom, jersey club, footwork) | velocity 0.92 with the record's base voice, no kit layer, no rumble; they ignore a KICK TONE move (they read `V.kick`, not `kickV`) |
| section (intro, build, peak, breakdown) | the voice: on or off only. The deck stages it passes through do move on some records: the mfx ride (always on hard techno, braindance, hypnagogic techno, dark electro and hyperpop; on 12–30% of big room techno, EBM, rubber techno and psytrance records) sets the deck's saturation and crush from the section every bar; filter house's filter ride sweeps the deck lowpass down to about 1.9 kHz over 8 bars (the click goes, the body stays); the drive build (1 in 5 records of the hard wing) overdrives the deck for the four bars into a drop |
| energy 1–9, tempo | nothing: a 174 BPM drum & bass kick rings as long as a 120 BPM house kick |
| DJ blend | at the start of every blend except the wizard cut, kick discipline kills the incoming deck's lows (below ~200 Hz); in plain, roll, hpOut, burnout, lpIn and hpIn blends the low bands swap at the midpoint (bassSwap and hiTrade steer their own). Until then the incoming kick is click and upper body only. DJ filter sweeps and isolator moves act on the whole deck, the kick included |

### 3.6 The sample layer (browser only)

When the samples folder is present, every record binds a kit, and the kick's top is layered from a sampled kick when
that kit has kicks. The synthesized kick always plays: `kitMode: "replace"` swaps the other drums, never the kick. The
kit is drawn by style affinity (`kitAffinity`):

| Kit | Kick samples | Weight |
|---|---|---|
| Analog Percussion | 25 (13 analog, 12 sub) | ×2.5 on the analog styles (tech house, deep minimal, minimal 909, hard/dub/wizard/hypnotic techno, micro house, rominimal, soul house), else 1 |
| FLF | 6 | 1 everywhere |
| Trap Type | 20 | ×3 on trap-adjacent styles (footwork, dubstep 140, jersey club, gqom, hyperpop, deep reggaeton, night bus, drill n bass, drum & bass), ×0.3 elsewhere |
| Circuit Bending Glitch | none: no kick layer | ×3 on IDM, raster, braindance, electro breaks, detroit electro, rubber techno, robot pop, else 0.4 |

These weights are what a record's own seeded binding uses. A live night deals the kits instead, from a shuffled deck
in which each kit gets max(1, round(2 × weight)) cards, so the ×0.3 and ×0.4 kits get one card against a neutral kit's
two (×0.5 in effect). Dealt that way, a record has a kick layer about 83% of the time (89% on the analog styles, 91%
on the trap-adjacent ones, 45% on the glitchy ones). In the lab, which uses the seeded weights, 82% did. The layer
sits 6.5–16 dB under the synthesized kick (median 9.6 dB), highpassed at 110 Hz and gated at 160 ms. It changes the
attack and the mids, not the low end or the length: the median distance between two records rises from 2.4 to 4.2 dB
in spectrum, and stays at 3.0 dB in envelope. Without samples, or on the glitch kit, the synthesized kick plays alone.

---

## 4. How much it varies, measured

**Features** (p10 / median / p90; the library is the 51 raw samples):

| Feature | Engine | Engine + kit layer | Sample library |
|---|---|---|---|
| punch, to −12 dB (ms) | 50 / 65 / 85 | 50 / 65 / 80 | 80 / 120 / 280 |
| ring, to −40 dB (ms) | **260 / 270 / 280** | 255 / 270 / 280 | 125 / 205 / 630 |
| click, 2–10 kHz in the first 15 ms (dB of the whole hit) | −35 / −32 / −29.5 | −34.6 / −31.5 / −28.9 | −46.5 / −36.6 / −29.4 |
| sub, energy below 70 Hz (dB of the whole hit) | −4.8 / −3.9 / −3.5 | −5.5 / −4.3 / −3.3 | −6.8 / −2.4 / −0.3 |
| brightness, centroid of the first 50 ms (Hz) | 92 / 99 / 106 | 91 / 106 / 125 | 49 / 93 / 190 |
| tail pitch, 150–450 ms (Hz) | **35 / 38 / 40** | 35 / 38 / 40 | 25 / 41 / 66 |

**Distances** (median, dB: spectral shape / envelope):

| Comparison | Spectrum | Envelope |
|---|---|---|
| any two records | 2.4 | 3.1 |
| two records of one style | 1.9 | 3.0 |
| two records of one producer | 1.7 | 3.0 |
| any two records, with the kit layer | 4.2 | 3.0 |
| any two records, *without* the DNA pull (composer's own dec/click) | 2.8 | 3.2 |
| two samples from the library | 10.2 | 10.9 |
| two samples from one kit | 9.3 | 9.2 |
| a record's kick vs its KICK TONE extremes (up / down) | 2.0 / 2.5 | 1.4 / 0.9 |

**One parameter at a time**, from a typical kick (f0 155, f1 44, dec .26, click .23, sub .55):

| Change | Punch (ms) | Ring (ms) | Distance (spec / env) | Reading |
|---|---|---|---|---|
| f0 130 → 180 | 70 → 85 | 265 → 265 | 2.0 / 1.9 and 1.7 / 2.4 | the start pitch moves the punch, not the length |
| f1 40 → 48 | 65 → 80 | 285 → 260 | 1.2 / 3.1 and 1.0 / 2.7 | small; the tail follows f1 (34 → 41 Hz) |
| f1 65 (log-drum pitch) | 40 | 255 | 3.4 / 2.6 | the sub thins out (below 70 Hz: −14 dB) |
| dec 0.14 → 0.32 | 70 → 85 | 275 → 265 | ≤ 1.5 / 1.4 | the sub hides the body's decay: the whole drawn range moves the punch by 15 ms |
| dec 0.40 (beyond the range) | 105 | 305 | 1.0 / 2.9 | only past the sub's length does decay show |
| click 0.15 → 0.33 | 75 | 265 | 1.9 / 0 and 1.7 / 0 | level of the top only |
| sub 0 | 55 | 180 | 4.4 / 5.3 | the biggest lever in the voice, and it is fixed |
| sub 0.12 (log drum) | 70 | 225 | 2.8 / 2.2 | |
| drive on | 70 | 265 | 4.9 / 0.2 | tone only |

No knob the engine draws today moves the kick more than about 3 dB. Only the fixed parts (the sub, the drive switch)
reach 4–5 dB, and the sample library's median is 10 dB.

---

## 5. Why it sounds the same, ranked by cost

1. **The sub layer is identical on every record, and it sets the length and the low end.** Its pitch curve (1.6·f1 →
   0.85·f1 over 200 ms; only its end points follow f1), level (0.55) and decay (420 ms) are constants in `playKick`. Because it outlasts the body, it decides
   the ring: 260–280 ms on 80% of records, against 125–630 ms in the library. It also hides the body's decay, whose
   whole range moves the punch by only 15 ms. Taking the sub away moves the kick 4.4 / 5.3 dB, more than any drawn
   parameter.
2. **The pitch drop has one shape.** A 110 ms exponential glide on every record; only its end points move. A fast
   snap of a drop (20–40 ms), a slow boom (200 ms and more) or a kick with almost no drop cannot happen.
3. **One click.** The same white noise, highpassed at 1.2 kHz, 20 ms long. Only its level varies, and within a narrow
   band: −35 to −29.5 dB, against −46.5 to −29.4 dB in the library. No tonal click, no beater thump, no colour.
4. **The style registry has no kick voice.** `kickDrive` is the only field made for the kick in `STYLE_PROFILE_DATA`,
   the contracts and the archetypes (`organic` also scales the start pitch). The start pitch comes from the producer,
   `f1` from a fixed 40–48 Hz draw, the decay and click from the producer DNA. Dub techno, gqom and progressive house
   therefore draw their kick from the same distribution when the same producer is on.
5. **The tail is not tuned.** `f1` is random in 40–48 Hz and the sub ends on 34–41 Hz whatever the key. A kick a
   semitone against the bass root is as likely as one on it, and the kick never moves with the key from record to
   record.
6. **The producer DNA pulls decay and click to fixed values** (78–86% of the way, ±4%), and the crate keeps one producer
   for 6–10 records. This erases the composer's spread and the organic and low-end adjustments. It is real but small:
   without it, the median distance is 2.8 dB instead of 2.4.
7. **Dynamics are level only.** Velocity scales all three layers alike; the drive sits before the envelope, so an
   accent is just louder, never harder or brighter. One drive curve (k = 2.6) for every driven style.
8. **Little movement inside a record.** KICK TONE is in every producer's move list, but ranks 7th to 13th there; it
   lands on 6% of records. Sections, energy and tempo never touch the kick's voice.
9. **The rumble is clamped on the styles that are about it.** The music layer's *sustained* cap (0.25) overrides hard
   techno's contract (1.3–1.7) and big room techno's own range: their rumble sits 11–12 dB under what the style asks
   for (−29 and −30 dB under the kick instead of −17 and −19).

---

## 6. Tuning levers

Grouped by where the change lives. Style definitions belong in the registry (`STYLE_PROFILE_DATA`, contracts,
archetypes), per the project's rule; the voice's structure lives in `playKick`; the producer's share lives in
`PRODUCER_PROFILE_DATA` / `PRODUCTION_DNA_DATA`.

### A. Give the styles a kick voice (registry)

| Lever | Where | What it would do |
|---|---|---|
| A per-style kick profile, e.g. `kick:{f0:[lo,hi], glide:[ms,ms], dec:[..], sub:{lvl:[..], dec:[..], ratio:[..]}, click:{lvl:[..], hz:[..], ms:[..]}, drive:[..], tune:"root"}` | `STYLE_PROFILE_DATA`; hard bounds in `STYLE_CONTRACT_DATA`; overrides in archetype `over` | lets a style say *what kind* of kick it has: a short tight 909 for minimal 909, a long tuned boom for trap-adjacent styles, a soft thud for organic, a hard driven techno kick. The composer reads it where it draws `voice.kick` (~line 4928) and falls back to today's draws where a style is silent |
| Drive amount instead of on/off | `kickDrive` → a range; the curve's k (2.6 today) drawn from it | EBM, hard techno and festival EDM driven differently; 4.9 dB today between off and on, with nothing in between |
| Rumble that honours the contract | `musicLowEnd` (~line 6670): let a contract's `rum` survive the *sustained* cap, or let a style declare that its rumble is the low-end body | hard techno and big room techno get their rumble back: −17 to −19 dB under the kick instead of −29 to −30 dB |

### B. Make the fixed parts parameters (`playKick`, ~line 10498)

| Lever | Today | What it would do (measured hints from section 4) |
|---|---|---|
| glide time | 0.11 s, fixed | 20–40 ms = a tight snap; 150–250 ms = a boom. The single most recognisable dimension of a kick |
| sub decay | 0.42 s, fixed | the only way to move the ring; tie it to `dec` (e.g. 1.2–1.8 × dec) or draw it per style. Sub level 0 → ring 180 ms; library 125–630 |
| sub level and ratio | 0.55; 1.6 → 0.85 × f1 | sub level alone is a 4.4 / 5.3 dB lever; the ratio sets how much the sub glides |
| click colour and length | white noise, highpass 1.2 kHz, 20 ms | a bandpassed click (2–6 kHz), 5–30 ms, or a short pitched blip, gives a different attack per style |
| tuning | `f1` random 40–48 Hz | tune the tail to the record's root (or fifth) in 41–62 Hz: the kick follows the key and the bass |
| velocity → tone | velocity is level only | let an accent raise the click, f0 and the drive input (feed the shaper from a velocity-scaled gain, not a full-scale oscillator); ghosts get rounder |
| length → tempo | no tempo dependence | scale `dec` and the sub's decay to the beat at high tempos (drum & bass, footwork, hardcore) |

### C. The producer's share

| Lever | Where | What it would do |
|---|---|---|
| DNA as a lean, not a target | `musicApplyProducerDNA` (~line 6792): `pull(V.kick,'dec'…)`, `pull(V.kick,'click'…)` with the producer's `inherit` 0.78–0.86 | a lower kick-specific weight (e.g. 0.3), or a multiplier around the style's value, keeps the producer's signature while the style's choice survives. Alone it is worth ~0.4 dB, so do it together with A or B |
| wider or overlapping `kickF` ranges | `PRODUCER_PROFILE_DATA` | the start pitch is the drawn knob with the most audible range (about 2 dB either way across 130–180 Hz) |
| KICK TONE more often | `PRODUCER_MOTION_DATA`: kickTone ranks 7th to 13th in the producers' lists | more within-record movement (2–2.5 dB per move); today 6% of records |

### D. Smaller items found on the way

- The triplet kicks (gqom, jersey club, footwork) read `V.kick` instead of `kickV`, so they ignore a KICK TONE move
  (`stepBreaks`,
  ~line 15686).
- The kit kick layer always plays at half the hit's velocity, about 10 dB under the synthesized kick. Its level, or the
  kit weights, are a cheap variety lever in the browser (2.4 → 4.2 dB with the layer as it is).

### What a change will touch

- **The bass and pad highpasses follow the kick.** `musicLowEnd` derives the bass highpass on *sustained* records (not
  for the sub and log basses) from `f1` (`kickHz*1.6`, clamped to 55–95 Hz), and the split bass's crossover from `f1`
  and the bass line's lowest note (`max(kickHz*1.6, subHz*.85)`, clamped to 65–120 Hz). `setLowEnd` uses the same
  value for the pad's highpass. Retuning `f1` moves the bass's and the pad's floor too.
- **Level.** The kick lane has no `LEVEL_PLAN` entry. A longer or louder sub, or a stronger rumble, raises the low end
  into the deck compressor, the saturation and the mastering. Check with `tools/lane-balance.js` and the sound tier
  (`tests/sound`).
- **The deck readout** shows `f0 → f1 Hz · dec ms`. New fields would want a place there.
- **Fingerprints.** Any change to the drawn kick changes every record: `tests/ax-stream-fingerprint.js` needs a new
  baseline with its field diff.

---

## 7. Measuring a change

```
node tools/kick-lab.js --records 1272 --out /tmp/kick.json     (about 50 s)
```

It prints the parameter ranges, the sound features for the engine, the engine with the kit layer, the engine without
the DNA pull and the sample library; the distance table; the one-parameter sweeps; and the rumble levels. The JSON
holds per-producer and per-style breakdowns and the per-sample library measurements.

Useful targets for a re-tune, as a starting point:

- median distance between any two records: from 2.4 / 3.1 dB toward 5–8 dB (the library is 10 / 11);
- between two records of one style: from 1.9 / 3.0 dB to well below the between-style figure (styles should differ more
  than records within a style);
- ring (−40 dB) p10–p90: from 260–280 ms to a spread of at least 150 ms;
- tail pitch: following the record's key rather than a fixed 34–41 Hz.

---

## Appendix A: per style (24 records each)

Low end = the music layer's relationship (sustained / shared / offbeat / log drum). Punch and ring are medians.

| Style | Driven | Rumble (median) | Low end: sus / sha / off / log | Kick velocity (median hit) | Kit kick layer | Punch / ring (ms) |
|---|---|---|---|---|---|---|
| acid |  | 0.25 | 16 / 7 / 1 / 0 | 0.66 | 79% | 65 / 275 |
| afro house |  | 0.46 | 0 / 16 / 2 / 6 | 0.84 | 83% | 58 / 265 |
| amapiano |  | 0.00 | 0 / 0 / 0 / 24 | 0.84 | 96% | 30 / 245 |
| ambient techno |  | 0.25 | 24 / 0 / 0 / 0 | 0.77 | 92% | 73 / 275 |
| bass pop |  | 0.39 | 0 / 23 / 1 / 0 | 0.77 | 88% | 65 / 275 |
| bassline |  | 0.25 | 22 / 1 / 1 / 0 | 0.77 | 75% | 58 / 270 |
| big room techno | yes | 0.25 (cap 0.055) | 23 / 1 / 0 / 0 | 0.77 | 100% | 70 / 275 |
| braindance |  | 0.25 | 22 / 2 / 0 / 0 | 0.77 | 38% | 68 / 273 |
| chillwave |  | 0.25 | 17 / 3 / 4 / 0 | 0.55 | 92% | 73 / 265 |
| dark electro | yes | 0.92 | 0 / 22 / 2 / 0 | 0.77 | 67% | 65 / 275 |
| deep minimal |  | 0.25 | 24 / 0 / 0 / 0 | 0.77 | 96% | 70 / 275 |
| deep reggaeton |  | 0.29 | 0 / 24 / 0 / 0 | 0.84 | 96% | 73 / 275 |
| detroit electro |  | 0.35 | 0 / 22 / 2 / 0 | 1.00 | 42% | 75 / 275 |
| downtempo |  | 0.18 | 16 / 3 / 5 / 0 | 0.55 | 88% | 60 / 265 |
| drill n bass |  | 0.21 | 0 / 22 / 2 / 0 | 0.52 | 96% | 65 / 275 |
| drum & bass |  | 0.25 | 24 / 0 / 0 / 0 | 0.77 | 75% | 75 / 270 |
| dub techno |  | 0.25 | 24 / 0 / 0 / 0 | 0.77 | 100% | 55 / 273 |
| dubstep 140 |  | 0.54 | 0 / 22 / 2 / 0 | 0.79 | 96% | 68 / 270 |
| EBM | yes | 0.25 | 24 / 0 / 0 / 0 | 1.00 | 92% | 63 / 270 |
| electro breaks |  | 0.45 | 0 / 18 / 6 / 0 | 0.78 | 29% | 70 / 273 |
| electronica |  | 0.45 | 2 / 21 / 1 / 0 | 0.77 | 83% | 70 / 270 |
| emotive breaks |  | 0.43 | 1 / 22 / 1 / 0 | 0.52 | 88% | 65 / 275 |
| festival EDM | yes | 0.25 | 24 / 0 / 0 / 0 | 0.77 | 79% | 65 / 270 |
| filter house |  | 0.53 | 1 / 23 / 0 / 0 | 0.84 | 83% | 63 / 270 |
| footwork |  | 0.16 | 0 / 23 / 1 / 0 | 0.70 | 92% | 63 / 270 |
| gqom |  | 0.25 | 14 / 10 / 0 / 0 | 0.77 | 100% | 75 / 270 |
| hard techno | yes | 0.25 (cap 0.065) | 24 / 0 / 0 / 0 | 0.66 | 92% | 63 / 275 |
| hyperpop |  | 0.25 | 16 / 5 / 3 / 0 | 0.77 | 100% | 65 / 275 |
| hypnagogic techno |  | 0.79 | 0 / 24 / 0 / 0 | 0.77 | 83% | 75 / 275 |
| hypnotic techno |  | 0.25 | 24 / 0 / 0 / 0 | 0.77 | 96% | 75 / 275 |
| IDM |  | 0.34 | 1 / 23 / 0 / 0 | 0.68 | 38% | 68 / 275 |
| jazz electronic |  | 0.24 | 16 / 4 / 4 / 0 | 0.55 | 75% | 65 / 263 |
| jersey club |  | 0.31 | 0 / 24 / 0 / 0 | 0.77 | 96% | 65 / 273 |
| lo-fi house |  | 0.46 | 2 / 21 / 1 / 0 | 0.84 | 96% | 70 / 275 |
| micro house |  | 0.25 | 20 / 3 / 1 / 0 | 0.84 | 96% | 68 / 270 |
| minimal 909 |  | 0.25 | 24 / 0 / 0 / 0 | 0.66 | 92% | 63 / 270 |
| night bus |  | 0.18 | 22 / 2 / 0 / 0 | 0.47 | 96% | 63 / 275 |
| organic beats |  | 0.25 | 19 / 5 / 0 / 0 | 0.55 | 100% | 63 / 265 |
| pop ambient |  | 0.14 | 21 / 3 / 0 / 0 | – (no kick) | 79% | 75 / 270 |
| progressive house |  | 0.49 | 0 / 23 / 1 / 0 | 0.84 | 88% | 75 / 270 |
| progressive rave |  | 0.59 | 2 / 22 / 0 / 0 | 0.77 | 92% | 65 / 273 |
| psytrance |  | 0.62 | 0 / 0 / 24 / 0 | 1.00 | 88% | 65 / 275 |
| raster |  | 0.22 | 23 / 0 / 1 / 0 | 1.00 | 58% | 63 / 270 |
| rave hardcore |  | 0.61 | 0 / 24 / 0 / 0 | 0.66 | 88% | 75 / 270 |
| robot pop |  | 0.26 | 2 / 22 / 0 / 0 | 1.00 | 50% | 68 / 270 |
| rominimal |  | 0.25 | 17 / 5 / 2 / 0 | 0.77 | 100% | 68 / 270 |
| rubber techno | yes | 0.25 | 24 / 0 / 0 / 0 | 0.59 | 25% | 70 / 273 |
| soul house |  | 0.25 | 14 / 10 / 0 / 0 | 0.84 | 83% | 65 / 270 |
| tech house |  | 0.91 | 3 / 21 / 0 / 0 | 0.84 | 75% | 65 / 275 |
| trance |  | 0.61 | 0 / 0 / 24 / 0 | 0.77 | 88% | 65 / 273 |
| uk garage |  | 0.34 | 1 / 18 / 5 / 0 | 0.50 | 79% | 68 / 270 |
| uplifting trance |  | 0.58 | 0 / 0 / 24 / 0 | 0.77 | 88% | 65 / 275 |
| wizard techno | yes | 0.25 (cap 0.050) | 24 / 0 / 0 / 0 | 0.66 | 79% | 75 / 275 |

A velocity of 1.00 means the style plays every kick at full level: the precise styles (detroit electro, EBM,
psytrance, raster, robot pop), which take no corpus velocities. Pop ambient's records have no kick, so its punch and
ring are the voice it would play.

## Appendix B: code map (v1.465; line numbers drift, function names don't)

| What | Where |
|---|---|
| the voice | `playKick` ~10498; `makeSatCurve` ~9193 (the drive curve) |
| the kit layer | `playKitKick` ~13888, `kitAffinity` ~13905, `startKit` ~13919, `kitNorm` ~13955; binding in `musicBindSources` ~6673 |
| the rumble | `makeRumbleIR` ~9860, `RUMBLE_MAX` ~9871, `playRumbleExciter` ~9872, `duckRumble` ~9903, `deckRumble` ~10158 |
| the composer's draw | `composeTrackRaw`, `voice.kick` ~4928; organic ~5173; low-end class table `T` ~5225–5231; drum glue ~5203 |
| producer ranges and DNA | `PRODUCER_PROFILE_DATA` (`kickF`) ~2273; `PRODUCTION_DNA_DATA` (`kickDecay`, `kickClick`, `inherit`) ~2295; `musicApplyProducerDNA` ~6786 (the pull ~6792) |
| low-end relationship (music layer) | `musicLowEnd` ~6658 (log drum ~6669, rumble cap ~6670) |
| style flags | `kickDrive` in `STYLE_PROFILE_DATA` (hard techno ~1254, wizard ~1367, big room ~1390, dark electro ~1452, rubber ~1564, EBM ~1612, festival EDM ~1642); contracts ~1775, ~1792–1795, ~1816; hard techno archetypes ~2486–2488 |
| segment move | `MOTION_KINDS.kickTone` ~7356; producer preferences `PRODUCER_MOTION_DATA` ~2328 |
| playback | `kickV` in `scheduleDeckStepBody` ~15441; `stepDrums` ~15539 (hit, turnaround ~15561); `stepBreaks` ~15658 (drop riff ~15670, triplets ~15680); velocities `completeDrumEvents` ~3111 |
| deck bus | `deckDrumGroup` ~9993 (drum compressor, parallel squash, alignment); `setLowEnd` ~12175 (drum glue applied); `duck` / `duckForTrack` ~10451 / ~10477 |
| the crate | producer change every 6–10 records ~18451 |
| measurement | `tools/kick-lab.js` |
