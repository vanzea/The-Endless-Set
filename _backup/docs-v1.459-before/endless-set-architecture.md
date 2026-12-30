# THE ENDLESS SET
## Architectural Design Document & Technical Reference

**Version v1.387 -- generative club system -- single-file Web Audio application**
**Conceived by Jeroen van Zutphen**

> **On the numbers in this document.** Counts of styles, voices, engines and contracts are
> stated here as prose, and prose goes stale: this file carried a v1.173 header and
> "thirteen bass voices, eight chord engines" while the engine had twelve and ten. The
> engine is the register. `tests/z-how-it-works.js` reads the live counts and the HOW IT
> WORKS panel derives them at load; if a number here disagrees with that panel, the panel
> is right. At v1.387 the engine reports: 53 styles, 42 style contracts, 43 archetypes,
> 5 producers, 3 personas, 7 themes, 12 bass models, 10 chord engines, 16 arrangement
> grammars, 7 scales, 49 voice generators.

---

# 1. Design thesis

The Endless Set is an autonomous club night in a single HTML file. Three actors share one process:

- a **Composer** that writes complete tracks -- notes, patterns, grooves, synth-parameter automation -- in the *symbolic domain*;
- a fixed **Renderer** that turns those symbols into sound through a hand-built Web Audio instrument collection;
- a **DJ** that plans an energy arc, commissions each next track to fit key, tempo and energy, and beat-matches, blends, slams and rides forever.

Four architectural decisions define everything downstream:

**1. Symbolic, never audio-analytical.** The system never inspects rendered audio to make musical decisions. Because the DJ *writes the brief* for every track it will later mix, all DJ-relevant facts -- BPM, key, phrase boundaries, section map, energy contour, cue regions -- are known *by construction*. There is no beat detection, no key detection, no cue scanning: the metadata problem that dominates real DJ software simply does not exist. (The only analysis anywhere is utilitarian: autocorrelation pitch detection to re-tune sampled 808s and ambience slices, and loudness metering for gain control.)

**2. Determinism as identity.** Every track grows from one 31-bit seed through a mulberry32 PRNG. Seed + commission spec + persona fully determine a track, and this triple is serializable as a short **track code**. The same seed always yields the same song; the set never repeats because seeds never repeat. Determinism is a hard law: every runtime variation mechanism (per-bar mutations, section evolution, jam rides) is re-seeded from the track seed, never from wall-clock randomness, so replays and offline renders are bit-identical in the symbolic domain.

**3. A fixed sound world.** The Renderer is deliberately *not* composable per track. It is one studio -- one 909-ish kit, twelve bass models, ten chord engines, one mastering chain -- and every track is a different session in the same room. Variation comes from seeded, bounded parameter draws (the "patch compositor" model), not from new instruments. This is what makes twenty-hour sets coherent.

**4. One engine, two clocks.** Every wall-clock read goes through a single `NOW()` abstraction: `AudioContext.currentTime` live, a hand-advanced clock in offline render mode. The identical scheduler, commissioning logic, transition planner and watchdog run in both worlds; an offline render is not a simulation of the system, it *is* the system, run faster than real time.

---

# 2. Application architecture

## 2.1 Layering

The application is one HTML file (~9,000 lines): CSS, markup for a twelve-panel control surface, and one script. The script layers cleanly even though it shares one scope:

```
+--------------------------------------------------------------+
|  UI layer: panels, canvases (grid, arrangement, timeline,    |
|  VU, spectrum), logs, MIDI-learn, persistence                |
+--------------------------------------------------------------+
|  DJ layer: energy arc, crowd model, night narrative, themes, |
|  style walk, Camelot planning, commissioning, transition     |
|  planner, gestures/jams, ears, watchdog                      |
+--------------------------------------------------------------+
|  Composer: STYLES table (53 profiles), enabler system,       |
|  note generators, corpora (WaivOps, NRG-CP, FOLKMEL,         |
|  FOLKRUN), harmony planner, arrangement grammars, validator, |
|  curation, auto-gain                                         |
+--------------------------------------------------------------+
|  Scheduler/transport: one shared clock, lookahead loop,      |
|  per-bar mutation cache, per-16th dispatch                   |
+--------------------------------------------------------------+
|  Renderer: instrument functions (fire-and-forget node        |
|  graphs), per-deck bus architecture, master chain, IMC       |
+--------------------------------------------------------------+
|  Web Audio / Web MIDI / localStorage / File System Access    |
+--------------------------------------------------------------+
```

Data flows downward only at scheduling time: the DJ never touches nodes directly except through deck-level handles (filters, isolators, trims, the drive stage); the Composer never touches audio at all -- it emits a plain-object **track manifest**.

## 2.2 The transport and the lookahead scheduler

One transport serves both decks -- beatmatching is a property of the *room*, not of a deck:

- A 25 ms `setInterval` wakes the scheduler; it schedules every 16th-note event up to **140 ms ahead** on the sample-accurate audio clock. All audible timing is therefore AudioParam/`start(t)` timing; the JS timer only has to wake up often enough.
- `transport.bpm` ramps toward `transport.targetBpm` at 2% of the gap per tick (4.5% during shortened blends) -- this *is* the beatmatch. A **tempo wander** of +/-0.15 BPM (`0.1 sin(t/47) + 0.05 sin(t/13.7)`) removes the last machine-grid feel.
- Robustness at the transport: tempo hard-clamped 60-200 with NaN guards, any scheduling burst capped at 400 steps, per-deck try/catch that *advances the step pointer* past a poisoned step (a composition bug can cost a 16th, never the transport), auto-ECO after two stall events in a minute, and a once-per-second watchdog that rescues total silence by dropping the queued track cold or forcing an emergency commission.

Each deck consumes `d.step` (a global 16th counter per track); per-bar state is computed once per bar into a **mutation cache** (`barMutations`, re-seeded from `seed XOR bar * 2654435761`) so per-16th dispatch stays cheap and deterministic.

## 2.3 The two-clock design and offline rendering

`NOW()` is the only clock read in the entire engine. In render mode (`?render=N`, up to 60 min) the page reloads itself on an `OfflineAudioContext` (44.1 kHz):

1. `start()` builds the *identical* engine against the offline context.
2. Suspend points every 10 s of timeline: at each, `RENDER.clock` hops forward 10 s, `tick()` runs (scheduling everything the lookahead would have scheduled across that window), pending async sample decodes land, and the context resumes.
3. `startRendering()` produces the buffer; a streaming encoder interleaves it into a **24-bit WAV** in 30-second chunks (no giant intermediate allocations) and downloads it.

Because commissioning, blending, slamming, gestures and the watchdog all run inside `tick()`, an offline render is a genuine, brand-new set -- not a bounce of a fixed arrangement. The **radio edit** mode (`?edit=<trackCode>`) reuses this machinery for a single track: the spec gains `edit:true`, the arrangement is compressed to a fixed 112-bar single (section 8.6), commissioning and watchdog are disabled, and the render length is computed from the track's own BPM.

## 2.4 Per-deck audio graph

Each deck is an isolated mixer channel with a per-song master-FX insert:

```
voices --> dry bus (drums)         --+
voices --> pump bus (bass, chords,  +--> deck LP (2x biquad, 24 dB/oct)
           open hats, beds;         |    --> deck HP (2x biquad)
           sidechain-ducked to 32%  |    --> crossfade gain
           in 15 ms per kick,       |    --> 3-band isolators
           recover 240 ms)        --+        (kills: <200 Hz / mid / >2.5 kHz)
                                          --> auto-gain trim
                                          --> per-song master FX:
                                              character comp (thr -6..-12 dB,
                                              1.8-3.5:1, 9 ms/220 ms)
                                              -> tanh saturation (0.55-1.1 x persona)
                                              -> optional bitcrush (12..6 bit)
                                              -> DRIVE STAGE (parked-dry hot
                                                 tanh(5) shaper on wet/dry gains)
                                              -> tilt shelf +/-4 dB @ 3.2 kHz
                                              -> wow/flutter (LFO on a 6 ms
                                                 delay; stretched to 500 ms it
                                                 IS the rewind/slam spinback)
                                          --> master
vinyl-crackle bed (generated) injects pre-fader per song
```

Per-deck send/return systems: the chord **dub delay** (ping-pong at 1.5 beats, 46% feedback through a 2.4 kHz dark loop) and **hall** (4.5 s IR) both behind a per-track chord-bus lowpass that sweeps +/-1.8 octaves on a 10-30 s sine; an arp ping-pong; the **perc space** (small room IR + tempo-synced darkened slap, shared by all percussion *and* the hats, with per-hit accent gating); and the rumble bus (dark convolution boom, hard-capped at 4.5% of full scale, ducked at each kick so it lives *between* kicks).

The **DJ filter** deserves its note: the deck LP/HP are each two cascaded biquads (24 dB/oct) because a single 12 dB/oct biquad was audibly too gentle for filter *mixing* -- sweeps have to register against a full mix.

## 2.5 Master chain

```
decks --> dry || reverb (3.2 s IR, dry-to-drenched crossfade slider;
          BEFORE the filters so sweeps shape the tail)
      --> master HP --> master LP        (live-FX sweeps)
      --> beat-synced stutter gate (1/2/4x beat square)
      --> saturator (user "glue", drive 0.8-2.4, compensated)
      --> character compressor (user, thr -8..-30, 1.5-8:1, auto makeup)
      --> master gain
      --> 9-band graphic EQ (60/120/250/500/1k/2k/4k/8k/12k, +/-9 dB,
          shelves on the ends)  [last user-touchable stage]
      --> FIXED IMC-style mastering chain (no parameters):
          +0.7 dB low shelf @ 90 Hz, +1.2 dB high shelf @ 12 kHz,
          VCA glue 2:1 @ -14 dB (30/150 ms) +1.2 dB makeup,
          DC-corrected asymmetric tanh "transformer" (even harmonics),
          5 Hz DC blocker, 4x-oversampled soft-clip guard (knee 0.75,
          unity drive -- a guard, not a color)
      --> destination
analysers + all recording taps sit POST-IMC: what you see and record
is what leaves the box
```

The IMC stage is modelled on portable "instant mastering" boxes: an always-on finisher that buys loudness without raising peaks. Its numbers were retuned in v1.161 after listening reports (sub shelf 1.5 -> 0.7 dB, clip drive 1.1 -> 1.0, makeup 1.22 -> 1.15) -- the bass-dominance post-mortem in section 9.6.

## 2.6 State taxonomy

Section 4 formalizes which attributes belong to a *track* and which do not; architecturally, state lives in exactly four places:

1. **The track manifest** (`tr`): pure data, seed-determined, serializable via track code.
2. **Deck runtime** (`decks[i]`): step pointer, playing sample layers, evolution windows, audio node handles. Reset at `loadDeck`.
3. **Set state** (`state`): arc, crowd, personas, walk position, queue, transition flags, history, learned gain bias.
4. **Persistent** (localStorage): favorites, MIDI map, the resume-night snapshot.

---

# 3. Determinism and the identity system

## 3.1 Seeds and draws

All composition randomness flows from `mulberry32(seed)`. Draw *order* is therefore part of a track's identity: inserting a new random draw into `composeTrack` changes every subsequent decision for the same seed. The project treats this as acceptable *between* versions (codes replay exactly within a version) and unacceptable *within* a runtime: no live decision may consume composer randomness.

Runtime variation gets independent seeded streams instead:

- per-bar mutations: `mulberry32(seed XOR bar * 2654435761)`
- section evolution windows: `mulberry32((seed XOR 0xE0E0) + sectionStart*131 + window)`
- chord evolution windows: `mulberry32((seed XOR 0xC0DE) + window*197)`

DJ-level chance (gesture draws, transition move rolls, crowd asks) intentionally uses `Math.random()` -- the *night* is live even though every *track* is fixed.

## 3.2 Track codes

`TC1:<seed36>.<style#>.<camelot>.<bpm>.<energy>.<persona#>.<mixStyle#>.<mixW>`

A code recomposes the exact track: same notes, same patch draws, same enablers, same generated artist credit. Codes power the CODE box (replay with request urgency, passing through the same slam/ride-down doors as any commission), the favorites list, set-history replay, the radio edit, and the resume-night snapshot. Caveats, by design: sample-layer *picks* may differ if libraries changed on disk; guest-persona tracks replay under a resident; codes assume the style list is append-only (it is, by law).

## 3.3 Where determinism deliberately ends

The DJ's choices -- walk, transition moves, gesture timing, crowd feedback, floor requests -- are not seeded. Two nights started from the same first track diverge immediately. The boundary is precise: *material* is deterministic, *performance* is not.

---

# 4. Track vs non-track attributes

The system's central data-modelling discipline: everything musical is either **part of the song** (travels with the code, replays exactly) or **part of the night** (never serialized into a track). The table below is the authoritative split.

## 4.1 Track attributes (the manifest -- seed-determined)

| Group | Attributes |
|---|---|
| Identity | seed, style (+ optional blend partner and weight), camelot key (+ camelotOut after gear change), BPM, energy, persona, generated artist credit and title |
| Patterns | kick/hat/open-hat/clap/snare/handclap/perc 1-3 patterns; bass line (+ bar-B answer, bass rule); chord stab steps and voicings; arp sequence; lead/anthem melody; vox-chop rows; triplet grids; odd-cycle lengths |
| Harmony | harmony plan (static/swing/breakShift/loop4/prog), pedal flag, phrase-end lift, gear-change bar, scale, voicing pool |
| Sound | per-voice patch draws (kick tuning, hat brightness, bass patch-compositor macros, chord engine/mode/detunes, send levels, perc modes and auto-pan LFOs), per-song master-FX profile (comp, sat, crush, tilt, flutter, vinyl bed level), pump depth, transition-FX amounts |
| Arrangement | section list with per-section voice masks and filter openness, total bars, boundaries, prelude/interlude/closer flags |
| Enablers | every drawn per-track feature: riff, jam, live-jam, wobble map, acid ride, filter ride, sub dive, drive build, skank, folk hooks, speech, modular patch, kit pick and mode, mfxRide, evolution eligibility, etc. |

## 4.2 Non-track attributes (deck, set, night, persistent)

| Scope | Attributes | Lifetime |
|---|---|---|
| Deck runtime | step pointer, crossfade gain, isolator/filter/trim states, drive-stage wet/dry, active sample layers (which ambience/vox/break/kit file actually decoded), evolution windows, open-hat choke handle, wah/hold windows | per track-on-deck |
| Transition | queued track, inTransition, blend length, transition move, slam/ride-down/double-drop flags, pre-match state, kick-discipline phase | per handover |
| Set/night | energy arc (auto or pinned), crowd level + peak, night phases, active theme, style-walk position, chapter-jump timer, Camelot journey, persona rotation + guest, night motif (the anthem quote), interlude-used flag, learned gain bias ("ears"), floor requests, set history, JAM mode, LOOP, vinyl night, ECO | per night |
| Persistent | favorites (track codes), MIDI CC/note map, resume-night snapshot | across nights |
| User surface | mixer faders/mutes/solos, master FX sliders, GEQ, bass-model override, jam-rate slider, master volume | until changed |

The practical consequence: replaying a track code in a different night context produces the same *song* under different *treatment* -- different deck FX states, different transition into it, different crowd. That is exactly how a record behaves.

---

# 5. The Composer

## 5.1 Pipeline

```
commission spec {style, camelot, bpm, energy, mix?, flags}
  -> style profile resolution (STYLES table; 50% two-style interpolation)
  -> consolidated enabler draws (bassRuleX, riffOn, chopX, liveJam, ...)
  -> voice/patch draws (patch compositor, engine choices, send levels)
  -> note generation per voice (corpus -> algorithm fallback chain)
  -> harmony plan
  -> arrangement grammar -> sections, bounds, total bars
  -> constraint validation (repair, log violations)
  -> per-track auto-gain estimate
  -> COMPOSE A SECOND CANDIDATE, score both, keep the winner
  -> track manifest
```

Two-candidate **curation** scores: +0.3 per bass note clear of the kick's neighbors, -0.15 per onset of distance from the 18-hit percussion sweet spot, +0.5 chords present, +0.4 lead present, +0.1 per bass note (capped). Cheap heuristics, but they measurably reject the emptiest and muddiest draws.

## 5.2 Rhythm generators

Fallback order everywhere: **style-forced pattern -> corpus -> algorithm**.

- **WaivOps drum corpus** (offline pipeline, embedded as compact tables): four CC-BY audio loop datasets (EDM-TECH 11,270 loops, EDM-HSE 8,000, EDM-TR9 3,780, EDM-TR8 3,790) distilled by band-split spectral-flux onset detection into 16-step patterns plus per-step velocity contours. At compose time: 65% a genuine top pattern, 35% a per-step Bernoulli draw over empirical onset probabilities. Style-to-family mapping (electro/IDM/detroit/140/dnb/footwork -> TR-808; acid/hard techno/rave -> TR-909; garage/amapiano/afro -> house; else techno).
- **Euclidean fallback**: E(k,16) via Bjorklund, k = 5-9 (+2 above energy 6, + style hatDense), rotated. Percussion voices 2/3 draw their own loop lengths from {16,14,12,10,8} -- polymeter by construction.
- **Grid exceptions**: gqom/jersey triplets (12-slot grids fired as beat/3 offsets against the duple transport); drill n bass odd cycles (14- or 10-step loops shared by kick/snare/bass over 4/4, resolving every 7/5 bars); night bus free timing (fixed per-track +/-9..22 ms placement offsets per 16th -- placed, not swung); the hypnagogic lurch (the same 1-2 kick steps 20-35 ms late every bar).

## 5.3 Pitched generators

- **Bass**: a first-order Markov chain over scale degrees (transition table biased hard toward the root: `0 -> [0,0,0,3,5,6]` etc.), gated to steps the kick does not own, density `(0.28 + 0.05 energy) x bassDensity`, off-beat bias x1.5, 35% root-force for calm models, octave-jump odds per model. Per-style **bass rules replace the walk wholesale**: offbeat galloper (psy), roller (dnb), log-drum bursts (amapiano), EBM accent hammer, groove (Traumer rolling 8-11 note whisper with legato glides), motif (2-bar hook with bar-B answer), analord (flowing 16th 303 melodies). **Bass answer diffusion**: any style without a rule draws micro house's 4-bar answering bar-B at ~28% (dub 12%, ambient 10%, minimal 909/raster opt out).
- **Chords -- the minor law**: every voicing keeps root + b3 + 5 (pool [0,3,7],[0,3,7,10],[0,2,3,7,10],[0,3,7,12]; the 9th sits *inside*). Filter house alone pivots to the relative major; chillwave is lydian; style voicing pools (amapiano m9/m11, hypnagogic sus2/sus4, wizard clusters) override. Stab rhythms: 60% from the **NRG-CP corpus** (30,943 real EDM chord-progression MIDI files parsed for where chords actually strike), else style templates.
- **Harmony plans**: one chord is the default (~55%; ~90% dub/ambient). Otherwise exactly one diatonic device: two-chord swing, breakdown shift, epic four-chord loop, or jazz electronic's voice-led prog (3-4 chords per 4-bar phrase, nearest-inversion folding). Independent add-ons: phrase-end dorian IV lift; tonic-pedal bass. The **gear change** (~7% of trance/rave/filter/garage) jumps every pitched voice +1 semitone at the final peak and *rewrites the manifest key* (camelotOut) so the next commission mixes out of the shifted key.
- **Corpus melody models** -- the components learned from real music:
  - **FOLKMEL** (~5 KB embedded): 191 key-segments / ~13,000 notes of Nottingham folk tunes (ABC, parsed offline; transposed to a common tonic; chromatic notes break chains) distilled to an order-2 Markov table over two octaves of scale degrees (156 contexts, 95%-mass pruned), phrase-opening pairs, and the *measured* cadence distribution (80% tonic). `folkLine()` walks it per track seed: strong beats always sing, offbeat 8ths at p=.38, bar 1 cadences *away* from home (question), bar 2 lands home (answer). Degrees render through the current style's 7-note scale, so major-corpus contours sing in phrygian. Feeds the lead hook in melodic styles (chillwave .4 ... dark electro .2) and the uplifting-trance anthem's A/B phrases (A-A-B-A form, +2 lift and cadence targets stay hand-held).
  - **FOLKRUN** (~2.5 KB): the reels alone (4,765 notes, 94 contexts) -- statistics of *running* lines. ~35% of drawn arps abandon chord-tone cycling for a 16-step FOLKRUN walk through the style scale.
- **Wrongness, licensed**: braindance's music-box melody allows ~9% chromatic neighbors that must resolve home by semitone within two steps -- the only sanctioned departure from scale safety, with per-note +/-8 cent error and a per-track sour offset up to +/-22 cents (Drexciya-diffused to detroit electro at 25%, BoC-strength .4 in downtempo).

## 5.4 Arrangement grammars

Eight section forms, each a list of `{name, bars, mask, energy, filter-openness}`:
*standard* (~136 bars, the club default), *rolling* (dub/ambient: kick never leaves, shallow valleys), *epic* (trance: 24-bar build, beatless 20-bar breakdown, E+2 peaks), *punchy* (~76 bars, half-length sections), *drop* (dnb: kickless 16 -> full-energy 32-bar drop, switch, second drop), *strip* (minimal 909: 14-18 phrases of 8 bars, exactly one element enters or leaves per phrase; a 70%-likely kick-pulling "dub" phrase), *tool* (wizard: ~88 bars, full groove inside 8, flat high arc), *song* (electronica: verse/chorus x3/middle8, the vox hook bound to choruses). Plus the *interlude* (52-bar beatless palate cleanser) and the *prelude* (70% of set openers: 16 bars of ambience and a spoken phrase before the first kick).

**Anti-stasis lanes** (both fully seeded, render-safe):
- **Section evolution**: past bar 16 of any groove-family section, each 8-bar window draws one move from {rest x2, shaker layer, doubled ghosts, half hats, bass +12} -- rest-heavy so it breathes; the DJ's gesture odds run x1.6 while a window is active.
- **Chord evolution**: keyed to absolute bar (stab patterns repeat from bar 0), windows draw from {rest x3, first inversion, pattern displaced an 8th, pluck envelopes, thinned hits, brightened filter, echo double}. The wizard RIFF and the dub SKANK are exempt -- repetition is their identity.

## 5.5 Validation, gain, credits

The **constraint validator** repairs rather than rejects: four-floor kicks forced to exactly 0/4/8/12, bass evicted from step 0 unless a rule owns the line, open hats forced >=2 steps apart, non-finite pitches scrubbed (with a violations list printed to the commission log). **Auto-gain** estimates loudness from note density and layer count, writes a makeup trim (0.75-1.15) into the manifest, and is later corrected live by the ears (9.6). **Artist credits** are generated per seed through six alias formats -- the crate reads like a label roster, and codes reproduce the credit.

---

# 6. The style atlas

Fifty-three profiles sit on a bidirectional adjacency graph. A profile is a bundle of distributions (tempo band, swing window, kick templates, densities, FX odds) plus **hard sound rules** and **enablers** -- named mechanisms a style owns and neighbors may borrow at low odds (enabler diffusion). Roughly half of all commissions are *interpolations* of two adjacent profiles: numeric fields lerp, discrete pools are picked whole from either parent, and everything else inherits from the dominant parent -- so identities never dilute into grey.

Below, each style with its artist basis and its exact influence. "Notes" = what it does to composition; "Sound" = renderer/mix treatment; "DJ" = behavior it imposes on the set layer.

## 6.1 The techno core

- **dub techno** (Basic Channel / Rhythm & Sound) -- 118-124, 4/4. Notes: aeolian; chords voiced -5 semitones, ~90% single-chord with tonic pedal; the **SKANK** (60%: chords forced to offbeat 8ths at whisper velocity, breathing on a 16-bar filter cycle). Sound: vinyl bed 95%, deepest send weights into the dub delay/hall (fxW 2.2), echo throws borrowed at 50%. DJ: rolling arrangement means shallow transitions; bassAns lowered to 12%.
- **deep minimal** (Berlin school, Klockworks/Dettmann lineage) -- 122-126, 4/4, dorian. Notes: restrained optional voices, micro-ghosts 30%, echo throws 30%. Sound: dark tilt, modest sends. The set's default opener style.
- **tech house** (contemporary tool-house) -- 124-128. Notes: phrase edits 60%, bounce contour 50%, percDense +1. DJ: loop roll 15%. The graph's busiest junction (11 neighbors).
- **minimal 909** (Richie Hawtin / Plastikman, Concept-1 era) -- 128-133. Notes: **strip arrangement** (one element per 8-bar phrase), voice budget 4, 909 ride 80%, Concept-1 click perc, **echo throws** (one clap/rim thrown into a fresh long-feedback ping-pong every 8/16 bars -- the drama that replaces breakdowns), cavern 303 drowned in the dub delay. Opted out of bass answers -- repetition is the point.
- **wizard techno** (Jeff Mills, The Wizard) -- 132-140. Notes: **THE RIFF** (4-7 hit stab loop, never skipped by any mutation), cluster voicings ([0,1,7],[0,6,13]), **909 jam** (per-bar hand-played hat mutations). Sound: strings engine, driven kick, rumble cap 5%. DJ: blends hard-capped at 8 bars whenever wizard is on either deck, 40% **WIZARD CUT** (both decks full to the midpoint phrase, then a 20 ms trade), rewind odds x3, gesture rates x2 -- the style rewires the DJ, not just the track.
- **hypnotic techno** (Donato Dozzy / Rrose) -- 128-132. Notes: **REICH PHASING** (a second perc copy, panned opposite, drifts one 16th every 4 bars -- a 64-bar lock/unlock cycle), drone bed, chord cloud 20%.
- **hypnagogic techno** (Jon Hopkins) -- 118-124. Notes: motif bass-as-lead with bar-B answer; sus2/sus4 pool. Sound: **mfxRide** -- drive, bit depth and squash follow the section curve (the drop is the same material crushed, the breakdown is it suddenly cleaned); the lurch (1-2 kicks 20-35 ms late per bar); root drone; breath swells; felt piano.
- **ambient techno** (early-90s lineage: B12 / ART) -- 118-122, eCap 6. Notes: no 909 guests, cloud 35%, breath 50%. DJ: the palate-cleanser branch; the closer is always composed here.
- **hard techno** (contemporary warehouse) -- 144-150. Notes: riff borrowed 25%, EBM hammer 20%, 909 ride 40%. Sound: rumble cap raised to 6.5%, driven kick, mfxRide 20%. DJ: drive-build eligible (20%: four bars of overdrive instead of a riser, snapped clean on the drop).
- **rubber techno** (Blawan) -- 130-138. Notes: **RUBBER FM toms** carry the groove where the bassline would be (pitch-knocked, per-hit 6-9 Hz wobble); bass density 0.6. Sound: driven kick, throws 30%, mfxRide 15%.
- **big room techno** (Carl Cox) -- 128-132. Notes: latin percussion (congas + timbale), 40% relative-major pivot, hype vocals on the drop, phrase edits 40%. DJ: **the third deck** (an 8-bar shaker/timbale tool faded over peak grooves), **LOOP ROLL** transition (outgoing gated at doubling rates with rising HP into the drop).
- **acid** (Phuture / Hardfloor lineage) -- 126-132. Notes: **always a 303** (hard law), bassDensity 1.4, analord melodies borrowed 35%, chords absent 50%. Sound: **ACID RIDE** (resonance and cutoff climb every section's progress squared -- the squelch screams into each boundary and resets).
- **raster** (Alva Noto / raster-noton) -- 108-120. Notes: **PRECISION as identity** -- swing, push, jitter, ghosts and fills all zeroed; microsound kit (exact-frequency sine bleeps, flat noise bursts); budget 5; vocoder 15% (the voice tests). Sound: near-zero reverb, perc space weight 0, vinyl 5%. Opted out of bass answers.

## 6.2 The machine wing

- **detroit electro** (Drexciya) -- 122-130, broken. Notes: bass octave bounce; **sour** detune 25% (the haunted chorus); vocoder 15%; folk hook 25%. Punchy arrangement.
- **robot pop** (Kraftwerk) -- 112-120. Notes: **the VOCODER** -- an 8-band channel vocoder in native nodes (spoken modulator: bandpass -> |x| -> 25 Hz LP envelope followers driving carrier band gains; detuned saw + sub square carrier) singing a 4-6 note melody in alternating 8-bar windows; radioVox 30% (Radioactivity); metronomic swing 0-4 ms; arp 50%.
- **EBM** (Nitzer Ebb / DAF) -- 118-126. Notes: **accent-sequenced bass** -- one root hammered in 16ths, the velocity pattern IS the composition, 15% octave stabs on accents. Sound: metal perc modes (anvils), driven kick, militant tight snare, mfxRide 20%.
- **dark electro** (Gesaffelstein) -- 106-118. Notes: portamento motif bass; orchestral string stabs; cluster voicings; accent hammer 25%; folk hook 20%. Sound: driven kick, black-leather tilt, mfxRide 20%.
- **electro breaks** (big beat: Chemical Brothers / Fatboy Slim) -- 126-132, broken. Notes: breaks crate played nearly straight; hype vox 40%; **never a 303** (hard law -- the anti-acid). DJ: edits 50%, loop roll 15%.
- **IDM** (Autechre / early Warp) -- 128-135, poly 0.8, phrygian. Notes: micro-chopped breaks every bar; melt 25%; wrong-note melody 20%; odd cycles 15%; folk hook 25%. Sound: crush 80%.
- **braindance** (Aphex Twin) -- 100-126. Notes: **licensed WRONGNESS** -- music-box melody with ~9% chromatic neighbors resolving home by semitone; per-track sour offset to +/-22 cents; **MELT chop** (break slices repitched per bar +/-12 -- the amen squeals); melodic **analord** 303 rule; jazzProg 25% (the "Flim" chords); mixolydian.
- **drill n bass** (Squarepusher) -- 160-174. Notes: **ODD CYCLES** (kick/snare/bass on a shared 14- or 10-step loop over 4/4 -- 7/8 you can still beatmatch, resolving every 7 bars); drill-chopped breaks with retrigger stutters; fusion bass guitar in the pool; wrongMel 20%.
- **the modular lane** (Colin Benders -- an enabler, not a style; ~15% of machine-wing tracks). A generated west-coast patch: inharmonic core (cross-FM/ring/fold at non-integer ratios) struck through a low-pass gate, sequenced by a **Turing machine register** that flips one bit per bar -- always the same, never identical; 60% carry a cross-clocked register B whose clock is A's gates. JAM mode (the infinity button) is its set-level twin: commissioning stops and the arrangement dissolves into a live mask random-walking every 8 bars -- the patch is the night.

## 6.3 The house wing

- **filter house** (Daft Punk / French touch) -- 120-126. Notes: **the only major-harmony family** (relative-major pivot as the home quality); organ stabs on 4s; the FLIP borrowed at 50% (French house IS loops). Sound: **FILTER RIDE** (60%: the deck lowpass walks a raised-cosine 8-bar arc to ~1.5 kHz and back across static sections -- the filter as arrangement), pump deepened to 0.28. DJ: loop roll 20%.
- **micro house** (Traumer) -- 126-129. Notes: **groove bass rule** (rolling 8-11 note whispered line, legato glides between close neighbors), **micro ghosts** (near-inaudible rim/shaker ticks rolled fresh per bar), **vox micro-cuts** (60-140 ms unpitched slivers as percussion debris), **the bounce** (velocity contour [1,.6,.85,.52]), **4-bar phrasing** with the answering bar-B bassline, **phrase edits** (the last bar of each phrase is handled, not looped). eCap 7.
- **rominimal** (Ricardo Villalobos / [a:rpia:r]) -- 124-128. Notes: **LENGTH as a parameter** (50%: sections x2.5 -> 10-14 minutes), **percussion orchestra** (2-3 extra polymetric voices on 9/11/13/15-step loops), micro-house ghosts/bounce/edits inherited, throws 40%.
- **soul house** (Moodymann / KDJ) -- 115-122. Notes: **dusty-loop engine** (harmony that sounds sampled off a warped record: per-voice wow, crackle tick per stab, dark lowpass, abrupt loop-cut tails at 82% of each note), **MPC lazy swing** (snares/claps drag 10-22 ms), flip 45%, gospel vox chops 40%.
- **lo-fi house** (the degraded-machine school; DJ Seinfeld-era aesthetics via Actress-adjacent color) -- 118-124. Notes/Sound: **DEGRADE** -- crush 0.5-0.75, heavy hiss, seasick flutter, tilt forced dark, chord detune x1.6; sour 25%.
- **jazz electronic** (Floating Points) -- 110-120. Notes: **always a voice-led progression** (3-4 chords per 4-bar phrase, iv-V-i and friends, nearest-inversion playback), 9th/11th extensions, groove bass on bass guitar, swing 14-22, arp 40%, folk hook 30%.
- **afro house** (Black Coffee lineage) -- 118-124. Notes: featured hand percussion (percDense +3), log drum in the pool, mantra 20%, drone 25%, triplets 20%.
- **amapiano** (SA school) -- 110-116. Notes: **the log drum IS the low end** (melodic burst rule), jazzy m9/m11 pool, lazy drag 60%, percDense 2, throws 25%. Rolling arrangement.
- **uk garage** (Todd Edwards / MJ Cole lineage) -- 128-134, broken, swing 18-28 ms. Notes: the track's own vocal chopped into a pitched riff (chop enabler at 92%); shuffle-chopped breaks (slices drop OUT -- 2-step holes); wub in the bass pool; MPC drag 30%, bounce 40%.
- **bassline** (DJ Q / Niche) -- 138-142, 4x4. Notes: **the WUB** -- a talking bass: saw layer through two parallel vowel formants morphing in opposition at beat divisions over a 42% sub; wobble map 40%; bounce 50%. DJ: loop roll 20%.
- **jersey club** (UNIIQU3) -- 135-140. Notes: the five-kick cell [0,2,4,8,10]; bed-squeak vox chops 85%; triplet roll builds borrowed from gqom; hype 30%.
- **footwork** (DJ Rashad / RP Boo, Teklife) -- 156-162. Notes: chopped-vocal pressure at 160; triplet rolls 40%; tumbling 808-tom chatter (percDense +2); hatDense 2.
- **gqom** (DJ Lag, Durban) -- 124-128. Notes: **TRIPLETS** -- the engine's first non-duple grid (12-slot patterns as beat/3 offsets; kick avoids slot 0 so the duple kick anchors); cavernous emptiness (chdProb 0.25, bass density 0.5); chant chops 70%; mantra 20%; dark drone 30%.
- **deep reggaeton** (DJ Python) -- 100-108, eCap 5. Notes: **the DEMBOW cell** (snare forced to one of three displaced-tresillo patterns [3,6,11,14] family) under a 4/4 kick; dreamy pads; glide bass; vox debris; folk hook 25%.

## 6.4 The epic / rave wing

- **trance** (the dark rolling cousin -- mid-90s European school) -- 136-140. Notes: epic arrangement; trance gate 40%; 25% 303 in the pool; folk hook 20%. Explicitly NOT the anthem style.
- **uplifting trance** (Tiesto, circa ISOS) -- 136-140, pump 0.15. Notes: **THE ANTHEM** -- a 16-bar A-A-B-A melody whose phrase contours come from the folk corpus model (form, +2 lift and cadence targets hand-held; A repeats exactly), **sung by chopped vocals** since v1.166 (one seeded slice of the track's own vocal repitched per note, folded within +15 semitones -- the supersaw was removed by decree); **the EDM BUILD** (8-bar choreography: 7.5-bar riser, accelerating snare roll 8ths->16ths->32nds, progressive highpass, then **THE GAP** -- one engineered beat of silence -- before the drop); breakdown piano in the chord pool.
- **progressive house** (Eric Prydz) -- 126-128. Notes: **the TRANCE GATE** (a 16-step gate pattern pumping the whole chord group to a 0.08-0.2 floor); epicLen 30% (prog patience); clean (crush 5%).
- **progressive rave** (Underworld) -- 126-132. Notes: **the VOCAL MANTRA** (a spoken slice looping rhythmically as an instrument in alternating 16-bar windows); 90s prog arps (55%); breath 30%; folk hook 25%.
- **festival EDM** (Martin Garrix) -- 128-130, pump 0.18. Notes: **the UNISON DROP RIFF** -- at the drop, kick and a five-saw DRY-routed stab-lead hammer the same 2-bar syncopated pattern in lockstep while the bassline stands down; peaks breathe in 8-bar riff/melodic halves; the build TEACHES the riff on tuned toms; hype 40%.
- **rave hardcore** (92 hardcore / early Prodigy) -- 138-146. Notes: breaks rolled under a four-floor kick; alpha-Juno **HOOVER** and M1 piano stabs; pitched-up vocal chops; sped-up vox hook 30%; unison riff borrowed 30%.
- **psytrance** (Goa/psy lineage) -- 142-148, phrygian dominant. Notes: **the offbeat galloper** (psy pluck on every non-kick 16th); zap percussion lane; arp 50%; Reich phasing borrowed 20%; fixed 1/8-triplet perc slap.
- **dubstep 140** (DMZ / Mala lineage) -- 138-142, halftime. Notes: reese/wub pool; **WOBBLE MAP** 60% (a seeded per-bar LFO-rate pattern from {1/4,1/2,1,2,3} beats -- the bass talks in sentences); melt 20%; lone snare on 8.
- **drum & bass** (roller tradition) -- 170-175, halftime. Notes: roller bass rule (two long reese notes per bar); cracky snare with drag/ruff ghosts; real sliced breaks (jungle chop maps); **SUB DIVE** 60% (an octave-falling sine under every drop); wobble map 35%; drop arrangement.
- **hard techno** and **wizard techno** double as this wing's techno border (see 6.1).

## 6.5 The home-listening wing

- **chillwave** (Tycho) -- 96-104 (the set floor bends to 92), LYDIAN. Notes: fingered **bass guitar** leads on the groove rule; **Karplus-Strong plucked-string** chord engine (chords strummed 35 ms apart); maj7/add9 pool; organic kit (rounder kick, brushed snare, 8 ms loose timing); folk hook 40%; cloud 20%. Sound: tape flutter always on.
- **downtempo** (Boards of Canada) -- 86-94 (the set floor drops to 84), boom-bap grid. Notes: **TAPE WARBLE** as aesthetic (audible pitch instability on everything); radio vox (shots band-limited through a 1.2 kHz bandpass); sour 40% -- BoC IS detune; majorOdds 0.6 over mixolydian; flip 40%; folk hook 35%.
- **electronica** (Moderat) -- 118-124. Notes: **SONG FORM** (verse/chorus x3/middle8; the vox hook sings only in choruses, which land with impacts like peaks); strings/felt engines (Modeselektor crunch under Apparat ache); breath 30%; folk hook 35%.
- **organic beats** (Bonobo) -- 104-112. Notes: **THE FLIP** -- a tonal slice of the track's own ambience sample, pitch-detected, tuned to the key and looped as a melodic ostinato (ambience promoted from texture to instrument); brushed kit; hand percussion; triplets 15%; folk hook 35%.
- **emotive breaks** (Bicep) -- 128-132. Notes: **the VOX HOOK SEQUENCER** (one vocal slice repitched into a recurring 4-6 note topline, sung in the big sections); huge detuned pads over breaks; trance gate borrowed 35% (the "Glue" pads); breath 40%; folk hook 35%.
- **night bus** (Burial) -- 136-140, 2-step. Notes: **FREE TIMING** (fixed per-track ms offsets per 16th -- hits are PLACED, the same limp every bar); **ghost vocals** (pitched wordless slices AS the melody, drowned in the hall); crackle promoted to an instrument (vinyl 100%, bed to 12%); dark drone 30%; eCap 6.
- **pop ambient** (GAS / Wolfgang Voigt) -- 118-122, eCap 5. Notes: **the CHORD CLOUD** -- overlapping 3.5-bar pad swells spawned every 2 bars, harmony as fog under a soft kick; no snares, no claps; deepest perc-space weight (2.4).
- **hyperpop** (SOPHIE) -- 132-145. Notes: **LATEX voices** (elastic FM pops bending an octave in 30 ms with a rubber bounce-back); squelching portamento square bass; vox chops 50%; gear-change odds x0.7; majorOdds 0.5; folk hook 30%.
- **bass pop** (Jamie xx) -- 120-126. Notes: **the STEEL PAN** takes the arp line (pitch-flare strike + fast-dying 2.02x/3.9x barrel partials, 90% arp); party chops 70%; island bounce 40% + lazy 25%; folk hook 35%.


---

# 7. The Renderer: from symbols to sound

## 7.1 The rendering model

There is no sequencer object and no per-track audio pipeline. Rendering is **fire-and-forget node spawning**: for every scheduled 16th, the dispatcher calls instrument functions (`playKick(out,t,v,vc)`, `playBass(...)`, `playChord(...)`) that build a tiny node graph -- oscillators, a gain envelope, a filter or two -- schedule its AudioParams (`setValueAtTime`, `exponentialRampToValueAtTime`, `setTargetAtTime`), `start(t)`/`stop(t+dur)` it, and abandon it to the garbage collector. Typical cost: 3-8 nodes per note. Long-lived graph elements are only the deck buses, sends, per-song FX and the master chain.

Consequences of this model:

- **Sample-accurate timing for free**: every event is scheduled on the audio clock 25-140 ms ahead; JS jitter never reaches the ear.
- **All musical automation is AudioParam automation.** Filter rides, drive builds, gear changes, kick discipline, blends -- everything is expressed as parameter curves, which is why the whole system survives offline rendering (curves execute inside the audio engine, not in JS time).
- **Curves cannot be automated, gains can** -- the rule that shaped the drive stage: a fixed hot tanh(5) waveshaper sits permanently in each deck with wet/dry *gains*; every overdrive gesture is a schedulable gain move.
- **Voice accounting by tap**: each instrument's output passes a named tap gain (`tap(g,"hat")`) feeding per-voice metering and the user mixer's `lvl()` lookup -- the mixer scales *future* notes at spawn time, which is why fader moves feel instant but never click.

## 7.2 Instrument inventory (fixed world)

- **Drums**: pitch-drop sine kick (persona-tuned 130-180 Hz, optional tanh drive) over a slow sub boom; rumble bus (convolved 90->28 Hz exciter, ducked per kick, capped 4.5% -- 6.5% hard techno, 5% wizard); noise hats with a true 909 choke group and four cycling stereo seats; 3-burst clap; 909 snare with five characters (classic/crack/tight/fat/noisy); 909 handclap; three perc voices with per-track modes (blip, shaker/rim/metal/click/bleep/latex, conga/zap/wood/timbale/rubber/burst); 909 ride; reverse cymbal; impact boom; sampled kit layer (section 7.4).
- **Thirteen bass voices**: sub, moog (3-saw ladder), 303 (two-saw ladder, per-note squelch, acid ride), reese (3 wide-detuned saws, wobble LFO at beat divisions), psy pluck, log drum, m1 organ bass, wub (vowel-formant talker), glide (portamento triangle), bassgtr (fingered emulation with thump and slides), motif (wavefolded lead-bass), latex (elastic FM pop), cavern-303 variant. Ladder-family voices pass the **patch compositor**: seeded waveform pool (saw/square/pwm), optional drive stage, ladder-vs-bandpass color, sub-layer blend -- two acid tracks never share one 303.
- **Eight chord engines**: analog ensemble (jittered detuned saw stack into cascaded lowpass), FM rhodes, drawbar organ, M1-ish piano, alpha-Juno hoover, felt piano, sci-fi strings, Karplus-Strong plucked string. Envelope modes stab/pluck/pad; every chord adds a 12% triangle sub-octave root and a 130 Hz body highpass.
- **Melodic voices**: GLASS lead (2-op FM tine/bell -- deliberately not a synth lead), supersaw (retired from the anthem, kept in the codebase), arp voice (one oscillator, resonant LP breathing with a slow sweep), steel pan, music box, vocoder (8 native bands), tuned toms.
- **The modular voice**: the generated west-coast patch of section 6.2.

## 7.3 Voice-to-bus routing

Drums land on `dry`; bass, chords, open hats, leads, beds and all sample layers land on `pump` (sidechain-ducked per kick at the style's pump depth -- house 0.32, rolling wing ~0.45, festival 0.15-0.18: the gasp is a *style voice*). Sends are per-song data (`voice.pfx`, chord dly/rev, hat sendC/sendO), so the same instruments sit in a different room every track.

## 7.4 Sample subsystem

Five optional libraries (ambience, vox, spoken, speech, breaks, kits) load from manifest JSONs; **empty folders mean silent layers** -- no synthesis stand-ins, ever (hard law 4). Notable machinery: shuffle-bag picks (full coverage, no repeats -- the coupon-collector fix), per-tag shuffle bags for the tagged ambience crate, key-matched vox picks (Camelot distance <=1 parsed from filenames), source-BPM folding for breaks (halve/double toward the track tempo, then slice per 16th under per-bar chop maps), autocorrelation pitch detection for keyed 808s and the FLIP, and peak-normalization of kit one-shots into per-role loudness targets so hot packs land in the synth kit's loudness class.

---

# 8. The DJ

## 8.1 The DJ profile system (personas)

The booth is a rotating b2b of three **residents** plus occasional guests; a persona is a *sound world* plus a *hands profile*:

| Persona | Sound world | Hands (dj vector) |
|---|---|---|
| UNIT MIRA | 909 kit, kick 140-168 Hz, motif [1-b7-5-4], neutral sat/tilt | blend 1.0, gestures 1.0, jams 1.0, rewinds 1.0 -- balanced |
| KASKO | hard-tuned kit 152-180 Hz, bright hats, ensemble leaning, sat x1.15, tilt +1 | blend 0.6 (cuts short), gestures 1.7, jams 1.5, rewinds 1.8 -- works the mixer |
| VELDT | soft deep kit 130-152 Hz, rhodes leaning, dark tilt -1.2 | blend 1.5 (long patient rides), gestures 0.55, jams 0.8, rewinds 0.4 -- barely touches |

Rotation every 3-5 tracks; 15% of handovers instead bring a **procedurally generated one-night guest**: seeded name (syllable pairs), fresh motif bank, kick/hat ranges, chord leaning, and a random hands vector (blend 0.6-1.6, gest 0.5-1.9, jam 0.6-1.8, rewind 0.4-2.0). The persona in charge at composition time is *baked into the track code*; the persona's hands scale live behavior (blend length, gesture odds, rewind odds) at performance time. Handover log lines narrate who plays how.

## 8.2 How a set is generated

Four independent processes multiply into the programme; none of them locks the others:

1. **The energy arc** -- `energy = clamp(round(5.5 + 2.4 sin(min/4.5) + 1.2 sin(min/1.7+2)), 3, 9)`, or the user's pin. Every commission takes its target energy from the arc (capped by style eCap).
2. **The crowd model** -- an invisible floor drifts 5%/bar toward `40 + 5 x sectionEnergy (+6 peak, -4 breakdown)`, spiked by events (drop +4, rewind +8, slam +7, double drop +10, chapter jump +5, acapella/guest +3; pulses halve per bar). Feedback: crowd < 42 eases the arc -1; > 88 pushes +1. The crowd also *speaks*: >=10 min apart, a flat floor (<44) asks for a harder adjacent style, an ecstatic one (>86) demands more of the same -- soft requests the DJ honors ~60% of the time.
3. **The night narrative** -- five clock-mapped phases (doors -> building -> peak -> afterhours -> sunrise, cycling ~3.3 h on long nights) that *bias* the walk 3:1 toward the hour's wing, steer out styles the hour left behind, aim chapter jumps into the hour's pool, and lean the arc (peak +1.2, sunrise -1.8). **Themes** (warehouse / sunrise / rave) are optional hard subgraph filters on top. Requests beat everything.
4. **The style walk** -- priority per commission: user request queue -> floor request (60%) -> pending steer -> chapter jump (~every 30 min, to a non-adjacent style, bridge-flagged) -> 50% stay -> energy-aware neighbor drift (candidates within +/-1.8 of the arc target preferred).

**Key planning** runs underneath: keys move +/-1 Camelot per handover (hard law 10), with a 15% +2 "energy lift" at energy >= 7, the rare gear change rotating the wheel +7 from inside a track, and the **Camelot journey** (p=0.10 per commission): a planned 3-4 hop route in one direction, announced ("key journey: A min -> C# min over the next 3 tracks"), walked one hop per commission; while active it owns the key and suppresses the random walk and the lift.

**Commissioning** fires 36 bars before the playing track ends: the brief is {style from the walk, key from the wheel, tempo pulled <=3 BPM toward the style's home band (6 across jumps) *unless* the gap exceeds 14 BPM -- then the commission lands inside the target band and the transition becomes a slam, energy from the arc, ~50% a two-style blend}. Two candidates are composed; the better one is queued. The DJ never analyzes audio -- it wrote the brief.

## 8.3 What the DJ does with the material

Because every track arrives with its full section map, the DJ treats tracks the way a vinyl DJ treats known records:

- **Phrase alignment**: blends start on 8-bar phrase boundaries; the incoming always starts at its top (its intro is part of the blend) except where a move dictates otherwise (double drop enters at its first peak bar; slams enter at bar 16, the groove).
- **Playing the arrangement**: gestures target static stretches (statc sections x1.9, evolution windows x1.6); acapella throws land two bars into breakdowns; pre-drop isolator tricks (bass cut for four bars, slammed back ON the one) target rising boundaries; the rewind (p=.05, KASKO x1.8) only fires at bar 18 of a *fresh* track -- the crowd just learned the hook.
- **Working the aging groove**: mid-track gestures every 8th bar at p=.09 x persona x age -- echo throw, deep filter dip, hat choke, isolator lo-cut/mid-scoop/iso-stab, drive throw, and the scratch when the track carries a vocal.

## 8.4 The transition system

**The tempo problem first.** All transitions are gated by the tempo geometry:

- **|dBPM| <= 14 -- blendable.** The **pre-match** starts `blendLen + |dBPM|` bars before the end: the *whole room's* transport walks toward the incoming tempo in 1-BPM steps per bar, so most blends begin already matched. Adaptive blend length `32 - round(|dBPM| x 2.5)` bars, clamped 12-32, scaled by the persona (8-48), hard-capped at 8 when wizard techno is on either deck. Shortened blends ramp the beatmatch at 4.5%/tick instead of 2%.
- **dBPM +15..+? beyond +14 -- SLAM** (the halftime door upward: 126 -> 172 dnb). Tape spin-down (the flutter delay stretched to 500 ms) with a reverse cymbal over the last two bars, cold tempo jump, the incoming drops at bar 16 at full level. No blend is attempted -- wider than 14 BPM is never blended (hard law 9).
- **dBPM -15..-24 -- RIDE-DOWN.** No slam on the way down if it can be ridden: the pre-match walks the outgoing tempo *down* 1 BPM/bar over its final bars and lands a normal blend at the new tempo -- the classic end-of-night move.
- **dBPM < -24 -- SLAM** again (nothing rides that far).

**The decision cascade** at commission completion:

1. tempo gate above (slam / ride-down);
2. chapter jump, |dBPM| >= 3, or four-floor <-> broken-grid change -> **BESPOKE BRIDGE**: a 56-bar drums-only track composed *in the incoming key and style* at the midpoint tempo, sculpted (sparse 16 -> build 8 -> full 16 -> strip 16 under the incoming blend), station ID at bar 4. Skipped entirely for user requests -- the floor asked *now*;
3. both decks >= 138 BPM, p=.18 -> **DOUBLE DROP**: the incoming enters at its first peak bar, both run the last 8 bars together;
4. otherwise **THE BLEND**: equal-power cos/sin crossfade over the adaptive length, plus a **transition move** drawn per blend: bass swap at the midpoint (p=.22), highs-early-lows-late (.10), highpass bleed-out (outgoing HP climbs to ~6 kHz with singing resonance, .08), lowpass unfold (incoming opens from a 90 Hz murmur on a p-squared curve, .08), radio-thin entry (incoming enters above 1.2 kHz, drops its lows past the midpoint, .08), **BURNOUT** (the outgoing overheats -- drive wet ~1.15p as its level falls; it dies glowing, .06), plain (.38). Wizard adds the CUT (40% when wizard present); big-room adds the LOOP ROLL (outgoing gated at 4->8->16 retrigs/bar with rising HP).

**Kick discipline** (always, under plain/roll/hpOut/burnout): whatever the blend length, the low band (<200 Hz isolator) ignores it -- the incoming's lows are held at zero through the entire first half, then the decks trade low ends in ~a beat at the midpoint. Two kicks never share the sub; mids and highs keep the long fade. (bassSwap/hiTrade steer lows themselves; lpIn/hpIn govern their spectrum by filter; the cut trades everything at once.)

**Transition FX inventory** (the DJ's own hands, distinct from track content): riser and reverse-cymbal boundary FX belong to *tracks*; the DJ's kit is the gesture pool (8.3), the LIVE JAM rides (~12% of tracks carry hand-on-hardware rides: filter grab with overshoot, chord wah, tilt bend, resonance scream, echo-feedback ride, pump ride, pitch lurch, drive ride -- scaled 0-200% by the JAM RATE slider), the drive stage moves, the isolators, the master live-FX rack (reverb crossfade, HP/LP, beat-synced stutter, echo throw), the rewind, the acapella throw, LOOP (bit-identical bar hold), and FORCE TRANSITION (decisive cut to the blend window, button lit until the handover lands).

## 8.5 Closing, safety, one-song mode

**CLOSE THE NIGHT** composes the closer synchronously (ambient-leaning finale, energy 2, reduced tempo, doubled outro), shelves everything planned, fades the master over the final 6 bars, stops the transport, files the **night review**, and clears the resume snapshot. **JAM mode** freezes the set into one endless evolving track (the Benders move). The **watchdog** rescues silence every second; **auto-ECO** halves synthesis cost after repeated stalls. **Resume the night** (localStorage snapshot every ~10 s) survives a dead tab: clock, history, persona, walk, bias and the interrupted track (from its code, restarting at its top).

## 8.6 Derived deliverables

The set continuously emits artifacts: the **set history** (with exact-replay codes), the **.cue sheet** aligned to a recording started at set open, the **setlist JSON**, the **night review** (markdown, stats + house-journalist prose), **MIDI export** per track (drums ch10, bass/chords/lead/arp ch1-4), and the **radio edit** (any track code re-rendered as a 112-bar single: intro 8 / groove 24 / build 8 / peak 24 / breakdown 8 / peak II 24 / outro 16, borrowing the track's own section masks).

---

# 9. Set-level services and I/O

## 9.1 MIDI clock out -- generating a stable clock from JS

Web MIDI has no clock primitive, and naive `setInterval` at the tick rate drifts (timer quantization accumulates). The CLK implementation:

```
tick():
  send 0xF8 to every output           // 24 ppqn
  bpm   = clamp(transport.bpm, 60, 200)   // re-read LIVE each tick
  next += 60000 / (bpm * 24)              // absolute schedule, ms domain
  setTimeout(tick, max(0, next - performance.now()))
```

The schedule is **absolute**: `next` accumulates exact intervals from the enable moment, and each timeout aims at the *remainder*. Timer jitter (+/- a few ms) affects individual tick placement but never accumulates -- long-run drift is bounded by `performance.now()` accuracy, not by timer error. Because the BPM is re-read every tick, hardware follows pre-match ramps, ride-downs, slams and the tempo wander in real time. START (0xFA) on enable, STOP (0xFC) on disable. Jitter could be further reduced by sending with Web MIDI timestamps (`send(msg, when)`) -- noted as future work; in practice drum machines PLL the incoming clock and the current implementation locks tightly.

## 9.2 MIDI in

One LEARN mode: touch any on-screen control, move a hardware control, bound (CC -> range input via synthesized `input` events, note -> button `click`). Mappings persist in localStorage. Because hardware drives the *same DOM events* as the mouse, every MIDI action flows through the identical UI->core path (section 10.3) -- there is no second control API to maintain.

## 9.3 Recording and loudness

Three recorders tap post-IMC: quick in-memory 24-bit WAV; hourly-rotating lossless 24-bit WAV segments streamed via the File System Access API (~950 MB/part -- twenty-hour sets welcome); Opus at 192 kbps. The **=LUFS meter** approximates BS.1770: two-stage K-weighting pre-filter (+4 dB high shelf at 1.68 kHz, 38 Hz highpass), 2048-sample mean-square blocks at ~10 Hz, 3 s short-term window, two-stage-gated integrated (-70 absolute, -10 relative), slow-decay sample peak.

## 9.4 The ears (closed-loop auto-gain)

While one deck plays alone, short-term loudness is attributed to it; after 12 clean readings (~6 s) the track mean is compared to the set's running average (EMA .85/.15) and the deck trim corrected once, max +/-3 dB over 2 s. Corrections feed a **learned bias** (EMA .7/.3) applied to every future track's initial trim -- the compose-time estimate calibrates itself over the night. Because K-weighting under-hears the sub octave, a spectrum-measured low-band term (bins under ~130 Hz vs mids, up to +5 dB perceived) is added before comparison -- sub-heavy tracks are trimmed *down*, not pushed hotter.

## 9.5 Vinyl night

A global re-skin, fully parameter-schedulable: wow floor (flutter >= .0011), surface-noise bed floor (vinylGain >= .05 against a generated 3 s crackle loop: one-pole-lowpassed hiss + ~5 pops/s at +/-1.2), and a **needle drop** on every fresh deck load (120 -> 28 Hz thump through the crackle gain, bed jumping to .35 and settling over ~1.5 s, pre-fader so the record is heard going on before the deck fades in).

## 9.6 A tuning post-mortem: the low end

v1.161 documents the system's one significant *listening* correction: bass read as dominant and the mix as faintly saturated. Root causes were structural, not of taste: (a) low-end stacking (bass sub layers + chord sub-octave roots + rumble + a +1.5 dB IMC shelf), (b) the K-weighted ears pushing sub-heavy tracks *hotter* (the weighting's bass blind spot), (c) an always-on saturation floor (0.9) plus soft-clip drive at the IMC. Fixes: shelf 1.5->0.7 dB, clip to unity drive, makeup 1.22->1.15, per-track sat floor 0.9->0.55, bass fader default 55%, and the ears' low-band compensation. The lesson is recorded here because it is architectural: **closed-loop gain systems inherit the blind spots of their weighting curve.**

---

# 10. The UI and visualization layer

## 10.1 One frame loop, budgeted

All visuals run off a single `requestAnimationFrame` loop (`uiLoop`) with a frame counter; every display owns a **cadence divisor** so the whole surface costs a fraction of a frame:

| Cadence | Work |
|---|---|
| every frame | playhead blits (pattern grid, arrangement view), big VU segments, spectrum |
| %6 (~10 Hz) | LUFS block sampling, ears attribution |
| %30-45 | LUFS readout text, set-intensity timeline redraw, persona countdown |
| %60 (~1 Hz) | night-phase readout, watchdog adjuncts |
| %600 (~10 s) | resume-night snapshot |

ECO halves visual rates along with synthesis cost.

## 10.2 How each visual gets its data

- **Spectrum analyzer**: `imcOut` feeds a channel splitter into two `AnalyserNode`s (fftSize 2048, smoothing .8) -- *post-mastering taps*, so the display shows what leaves the box. Per frame, `getByteFrequencyData` fills two 1024-bin arrays drawn as mirrored L/R columns with a log-ish bin walk (low bins drawn wider) -- analysers are dead ends in Web Audio, so metering never touches the sound.
- **Big VU**: the same taps' `getFloatTimeDomainData`, RMS per channel mapped to 32 LED segments with peak-hold needles and a dB scale.
- **Per-voice VU / mixer meters**: every instrument note passes a named tap gain; each tap feeds a small per-voice analyser whose RMS drives the fader-strip meters -- the mixer shows *composition* activity per voice, not bus levels.
- **Pattern grid**: pure symbolic rendering -- the current track's patterns drawn from the manifest; the moving playhead comes from `state.uiSteps`, a queue of `{t, deck, step, bar}` stamps pushed by the *scheduler* at schedule time and consumed by the UI when `NOW()` passes each stamp. The playhead therefore shows scheduled truth, not audio analysis; a burst cap keeps the queue from stranding the display.
- **Arrangement view**: the playing song as a DAW overview -- one lane per voice the track owns, one column per bar, activity derived from the same section masks and per-voice gates the scheduler reads, shaded by section filter openness. The static image renders ONCE per track to an offscreen canvas; per frame only the playhead is blitted over it. Gear-change marker and section boundaries drawn from the manifest.
- **Set-intensity timeline**: one block per played track (height = energy, color by heat), night-phase bands behind, a white line tracing the arc, playhead at now -- fed from `state.playedBars` and the history.
- **Logs**: two narrative channels -- the composer log (`clog`: commissions, patch prints, corpus notes, evolution moves) and the DJ log (`djLog`: transitions, gestures, journeys, floor requests, reviews). The **hands strip** (`djAction`) is a fixed-height pill ticker of the DJ's physical moves, capped at 5 pills so the layout never shifts.

## 10.3 How the UI drives the core

Three interaction contracts, all one-directional and schedule-safe:

1. **Continuous controls -> parameters.** Faders and sliders write either the `MIX` table (consumed by `lvl()` at *note spawn* -- affects future notes only) or AudioParams via `setTargetAtTime` (master FX, GEQ, filters -- click-free by construction). No control writes composition state.
2. **Buttons -> state flags read at musical boundaries.** LOOP sets a flag the scheduler consults at bar ends (`d.step -= 16` -- the loop is bit-identical because per-bar mutations are seeded); FORCE truncates `totalBars` to the blend window and lets the normal transition machinery act; JAM/VINYL/CLK/ECO toggle set-level modes; REQUEST/CODE/SINGLE enqueue work for the *commission* boundary. The UI never mutates a playing bar.
3. **Core -> UI is fire-and-forget**: log lines, pills, canvas invalidations (`arrCache.id = -1`), button lit-states (the shared `.litBtn` convention for LOOP/FORCE/CLOSE/CLK/VINYL: lit while the operation is pending, cleared by the completion path that actually lands -- handover, slam, double drop, or set-closed).

Custom dropdowns keep a hidden native `<select>` for value/change semantics, so scripted and MIDI-learned interactions use the same path as clicks. Modals (how-it-works) close on Escape; every interactive control is MIDI-learnable.

---

# 11. The hard laws

1. Rumble never exceeds 4.5% of full scale (6.5% hard techno, 5% wizard).
2. Minor harmony only -- every voicing keeps root+b3+5 -- except filter house's relative-major pivot (and the lydian/major home-listening qualities that declare it).
3. Acid always runs a 303; electro breaks never does; bass models come only from the style's pool.
4. Empty sample folders mean silent layers. No synthesis stand-ins.
5. Harmony is a plan, not a progression: one chord by default, at most one diatonic device; only the gear change leaves the key, and it rewrites the manifest so the DJ mixes out of the *shifted* key.
6. The lead never plays during a vocal or spoken sample; vox and spoken never overlap (4.2 s exclusion); speech tracks own the voice slot entirely.
7. The synthesized kick and sub own the low end: breaks highpassed at 110 Hz, sampled kicks layer but never replace, the outgoing deck surrenders its lows in every blend (kick discipline).
8. Four-floor styles get exactly 0/4/8/12 -- repaired if violated; bass stays off the one; open hats >= 2 steps apart.
9. Tempo travels 84-176 BPM (style floors: chillwave bends the set to 92, downtempo to 84) at <= 3 BPM per handover (6 on jumps); wider than 14 BPM is slammed or ridden down, never blended.
10. Keys move +/-1 Camelot (or the planned journey / the rare +2 lift); acapella throws are key-matched too. Harmonic mixing is never violated.
11. User requests beat everything: the walk, themes, phases, in-flight commissions.
12. The same seed always yields the same track.

---

# 12. Corpus pipelines and extension points

## 12.1 Offline training pipelines

All learned components are trained *offline* by small Python pipelines and embedded as compact ASCII JSON tables -- the browser never trains anything:

| Model | Source | Size | Feeds |
|---|---|---|---|
| WaivOps drum tables | 26,840 CC-BY audio loops (EDM-TECH/HSE/TR9/TR8), band-split spectral-flux onsets | tables per family/instrument | drum patterns + velocity contours |
| NRG-CP stab rhythms | 30,943 EDM chord-progression MIDIs | placement statistics | chord stab timing |
| FOLKMEL | 191 key-segments / ~13,000 notes Nottingham folk (ABC) | ~5 KB | lead hooks, the anthem |
| FOLKRUN | the reels alone, 4,765 notes | ~2.5 KB | melodic arp walks |

The ABC pipeline (parse -> strip chords/ornaments -> transpose to tonic -> scale degrees over two octaves, chromatics break chains -> order-2 Markov, 90-95% mass pruning -> opening pairs + cadence histogram) is retraining-ready: `folk_a.abc`, `folk_b.abc` and the JSON artifacts ship next to the app.

## 12.2 Extending the system

- **Styles are append-only** (track codes index the style list). A new style is one profile object: distributions, pools, hard rules, enablers -- plus adjacency edges. The enabler system is the extension surface: name a mechanism, gate it on a flag/odds field, and let diffusion carry it to neighbors.
- **Enablers accept `true` or a probability** -- the pattern that let ~45 per-style expansions land in one pass.
- **New corpus models** follow the FOLKMEL recipe: train offline, embed a pruned table, walk it with the track's seeded PRNG, map degrees through the style's scale at the last moment.
- **The fork surface**: everything below the Composer (scheduler, decks, transitions, mastering, UI) is genre-agnostic; a sibling genre system (see the funk fork brief) replaces the STYLES table, the note generators and the instrument set while keeping the entire performance architecture.

*End of document.*
