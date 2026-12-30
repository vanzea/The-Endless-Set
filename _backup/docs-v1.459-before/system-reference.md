# The Endless Set — System Reference

Complete technical reference for the generative club system: every instrument, note generator, effect, and the rules that orchestrate them. Everything is generated in the **symbolic domain** — notes, patterns, grooves, synth parameters — never raw audio. A Composer writes songs, a fixed Renderer synthesizes them live, and a DJ mixes them forever.

---

## 1. The fixed frame

**Seeds.** Every track grows from one 31-bit random seed through a mulberry32 PRNG. The same seed always yields the same track; the set never repeats because seeds never repeat.

**Transport.** One shared clock for both decks. A 25 ms timer schedules every 16th note up to 140 ms ahead on the sample-accurate audio clock. Beatmatching is simply ramping `transport.bpm` toward the incoming track's tempo (2% of the gap per tick). A **tempo wander** of ±0.15 BPM (`0.1·sin(t/47) + 0.05·sin(t/13.7)`) strips the last machine-grid feel.

**Audio quality.** 32-bit float synthesis at the device sample rate; offline renders at 44.1 kHz.

**Clock abstraction.** Every wall-clock read goes through `NOW()`; in live mode it returns `AudioContext.currentTime`, in render mode a hand-advanced clock — the identical engine runs in both worlds.

---

## 2. The style system

Nineteen style profiles sit on a bidirectional **adjacency graph**. Each profile is a bundle of distributions plus hard sound rules.

| Style | BPM | Grid | Bass pool | Chord engines | Signature rules |
|---|---|---|---|---|---|
| dub techno | 118–124 | 4/4 | sub×3, moog | ensemble, rhodes×2 | chords −5 semitones, vinyl 95%, rolling arr, dub sirens |
| deep minimal | 122–126 | 4/4 | sub×2, moog | ensemble, rhodes | dorian scale |
| tech house | 124–128 | 4/4 | moog×2, sub | ensemble | — |
| electro breaks | 126–132 | broken | moog×2, sub | ensemble | **never a 303**; breaks crate (straight chop, 40%) |
| acid | 126–132 | 4/4 | **303 only** | ensemble | bassDensity 1.4, chords sit out 50%, punchy arr |
| IDM | 128–135 | broken | sub, moog | rhodes, ensemble | phrygian, poly 0.8, crush 80%, breaks (micro chop, 32%) |
| ambient techno | 118–122 | 4/4 | sub | rhodes, ensemble | energy capped at 6, no 909 guests, rolling arr |
| filter house | 120–126 | 4/4 | sub, moog, m1 | organ×2, piano, ensemble, rhodes | **the only major-harmony family** (relative-major pivot) |
| trance | 136–140 | 4/4 | sub, moog×2 | ensemble | arp 50%, epic arr |
| hard techno | 144–150 | 4/4 | sub×2, moog | ensemble | rumble cap lifted to 5.5%, driven kick, punchy arr |
| detroit electro | 122–130 | broken | sub, moog | rhodes, ensemble | bass octave jumps, punchy arr |
| uk garage | 128–134 | broken | sub×2, moog, m1 | rhodes, organ, piano, ensemble | swing 18–28 ms, vox chops, forced snare backbeats, breaks (shuffle, 30%) |
| dubstep 140 | 138–142 | sparse | reese×2, sub | rhodes, ensemble | halftime, lone clap on 8, snare pattern [8] |
| drum & bass | 170–175 | broken | reese, sub | rhodes, ensemble | halftime, roller bass rule, crack snare, hatDense +4, breaks (roller, 50%), drop arr, ghost snares |
| amapiano | 110–116 | sparse | **log drum only** | rhodes×2, organ | log bass rule, m9/m11 voicing pool, rolling arr |
| afro house | 118–124 | 4/4 | sub, log | organ, rhodes, ensemble | percDense +3, rolling arr |
| psytrance | 142–148 | 4/4 | **psy pluck only** | ensemble | offbeat bass rule (every non-kick 16th), phrygian dominant |
| uplifting trance | 136–140 | 4/4 | moog, sub | ensemble (pads) | **THE ANTHEM** (16-bar A-A-B-A supersaw melody, phrase grammar with fifth-cadence questions and a tonic cadence home, A repeats exactly; naked in breakdowns, full at peaks; suppresses the shy lead). Supersaw v2: weighted unison (center 1.0, ±9 at 0.6, ±18 at 0.4, each voice dephased ≤6 ms), pluck filter envelope 5.2 kHz→1.5 kHz per note, delayed vibrato (6 cents blooming over 350 ms), sub-octave saw at 0.16, HP at max(240, 0.6·f0), note length capped at 1.4 s, dub-delay send 0.14 / hall 0.5, **EDM BUILD** (8-bar choreography: 7.5-bar riser, accelerating roll 8ths→16ths→32nds with creeping pitch, progressive highpass ×2.1/bar, then **THE GAP** — beat 4 of the last bar schedules nothing — before the drop resets to full width), **pump 0.15** (sidechain depth is a per-style voice now; house default stays 0.32), epic arr, clean (crush 5%) |
| festival EDM | 128–130 | 4/4 | sub, moog | ensemble, piano | **UNISON DROP RIFF** (2-bar syncopated pattern, 5–9 hits from the root/fifth family, bar B answers bar A; at peaks the kick + a 5-saw DRY-routed stab-lead fire it in lockstep, the bassline stands down), **8-bar riff/melodic halves** (melodic half: kick on downbeats only, pads carry), **tuned-tom teaching** (the EDM build previews the riff pitches on melodic toms), borrows edmBuild/gap, pump 0.18, majorOdds 0.4, driven kick, epic arr |
| braindance | 100–126 | broken (poly 0.7) | 303, sub (**analord rule**: flowing 16th arpeggio-melodies) | rhodes, felt, ensemble | **wrong-note melody** (4-bar music-box line, ~9% of notes chromatic neighbors, 100% resolving home by semitone within 2 steps — the only licensed departure from scale-safety), **music box voice** (sine + 3.01× tine, ±8 cents random error per note + per-track **sour** offset up to ±22, widened ensemble detune, flutter floor), **MELT chop** (breaks repitched per bar ±12 from {+2,−3,+7,±12} on 30% of steps), mixolydian, TR-808 corpus family via IDM adjacency |
| electronica | 118–124 | broken | sub, moog, bassgtr | strings, felt, ensemble | **SONG FORM** (intro/verse/chorus×3/middle8/outro, 104 bars; vox hook bound to choruses, which land with impacts like peaks), sus voicings, crunch (crush 45%) |
| organic beats | 104–112 | broken | bassgtr, glide (groove rule) | rhodes, felt, pluckstr | **THE FLIP** (a slice of the track's ambience, pitch-detected at its offset, folded to the key ±6 semitones, looped as a 3–6 hit ostinato with a per-step pitch row), organic kit + brush snare, percDense +2, swing 16–26 |
| raster | 108–120 | broken | sub (0.5) | felt, rhodes (chdProb 0.5) | **PRECISION** (swing/push/jitter/ghosts all 0, fills forced "none", perc sends dry, chord hall at 0.05), **microsound kit** (sine BLEEPS at exact freqs with rectangular envelopes; flat white-noise BURSTS), budget 5, strip arr, crush 55%, vinyl 5% |
| robot pop | 112–120 | 4/4 | m1, sub | ensemble, piano | **VOCODER** (8-band channel vocoder in native nodes: modulator bandpass → \|x\| → 25 Hz LP envelope followers driving carrier band gains; detuned saws + sub square carrier; sings a 4–6 note melody in alternating 8-bar windows), metronomic, tight snare, arp 50% |
| progressive house | 126–128 | 4/4 | moog, sub | ensemble, piano (pads) | **TRANCE GATE** (85%: 9–12-hit 16-step gate pattern pumping the whole chord group between 1 and a 0.08–0.2 floor, 9 ms slews), clean (crush 5%), epic arr |
| bass pop | 120–126 | mixed | sub, glide, m1 | rhodes, piano, felt | **STEEL PAN** takes the arp line (arp 90%: pitch-flare strike + 2.02×/3.9× barrel partials), party vox chops 70%, majorOdds 0.5 |
| EBM | 118–126 | 4/4 | moog×2, latex | ensemble, strings (chdProb 0.4) | **accent-sequenced bass rule** (root hammered in 16ths, velocity patterns [1,.45,.7,.45]-style ARE the composition, 15% octave stabs on accents), driven kick, tight militant snare, phrygian |
| deep reggaeton | 100–108 | 4/4 | glide, sub (groove rule) | rhodes, felt, ensemble (pads) | **DEMBOW cell** (snare always on, forced [3,6,11,14]), drone, vox debris, eCap 5, rolling arr |
| gqom | 124–128 | broken/**triplet** | sub (density 0.5) | ensemble, rhodes (chdProb 0.25) | **TRIPLETS** — the first non-duple grid: each beat schedules its 3 triplet slots at beat/3 offsets, 12-step kick/perc patterns (kick avoids slot 0; the duple kick anchors), chant vox chops 70%, phrygian-dark, near-empty |
| hyperpop | 132–145 | mixed | **latex** (squelching portamento square, groove rule) | piano, strings, ensemble | **LATEX voices**: elastic FM pops bending an octave in 30 ms with a rubber bounce-back (perc 2 pool), majorOdds 0.5, punchy arr |
| bassline | 138–142 | 4/4 | **wub**×2, m1 | organ, piano, ensemble | **WUB bass**: saw layer through two parallel vowel formants (Q6 bandpasses at ~380/1450 Hz) morphing in opposition at a beat division over a 42% sub — the talking bass; swing 16–26, vox chops 60% |
| pop ambient | 118–122 | 4/4 | sub (density 0.5) | ensemble, rhodes, felt | **CHORD CLOUD**: a 3.5-bar pad swell spawned every 2 bars (92%) — overlapping harmony as fog; drone, granular boost, eCap 5, snare/hclap 0 |
| rubber techno | 130–138 | mixed | sub (density 0.6) | ensemble (chdProb 0.3) | **RUBBER FM toms** (prc3 pool ×2: pitch-knocked FM with per-hit 6–9 Hz wobble) as the tonal lead, percDense +3, driven kick, punchy arr |
| jersey club | 135–140 | five-kick cell | sub, m1 | piano, organ | the [0,2,4,8,10] kick cell, triplet grid borrowed from gqom for roll builds, bed-squeak vox chops 85%, majorOdds 0.4 |
| drill n bass | 160–174 | broken/odd | bassgtr, sub, reese | rhodes, ensemble | **ODD CYCLES** (65%: kick/snare/bass share a 14- or 10-step loop over the 4/4 transport, resolving every 7/5 bars), **drill chop** on the breaks (6–12 ops/bar + 28% retrigger stutters at half-step), crack snare, punchy arr |
| jazz electronic | 110–120 | broken | bassgtr, glide (groove rule) | rhodes×2, felt, piano | **prog harmony plan** (always: 3–4 chords per 4-bar phrase — iv–V–i, III–VI–VII–i, VII–iv–i — voice-led at playback by nearest-inversion folding into crBase−3..+9), 9th/11th voicings, organic kit, eCap 6 |
| soul house | 115–122 | 4/4 | glide, sub (groove rule) | **dusty**×2, rhodes | **dusty-loop engine** (per-voice wow ±7 cents at 0.35–0.75 Hz, dark LP 1.5–2.2 kHz, crackle tick per stab, abrupt loop-cut tails at 82% of the note), **MPC lazy swing** (snares/claps drag 10–22 ms behind; swing 22–30), majorOdds 0.3, vinyl 95% |
| progressive rave | 126–132 | 4/4 | moog, sub | ensemble | **vocal mantra** (a spoken slice looping on a 4–6 hit Euclid pattern, occasionally +12, in alternating 16-bar windows), arp 55%, epic arr |
| rominimal | 124–128 | 4/4 | glide, sub (groove rule) | rhodes, ensemble | **epic length** (50%: sections ×2.5 → ~330 bars, 10–14 min), **percussion orchestra** (2–3 extra perc voices on 9/11/13/15-step loops), plus micro house's ghosts/bounce/edits, chdProb 0.35 |
| lo-fi house | 118–124 | 4/4 | sub, glide | rhodes, dusty, ensemble | **degrade** (crush 0.5–0.75, vinyl 6–10%, flutter 0.0009–0.0017, tilt forced ≤ −2 dB, chord detune ×1.6), majorOdds 0.35 |
| night bus | 136–140 | 2-step | sub×2, reese | rhodes, felt, ensemble | **FREE TIMING** (fixed per-track ±9/±22 ms offsets per 16th — placed, not swung; folds into every voice's timing incl. the kick), **ghost vox** (4–6 pitched wordless slices of the track's vocal as the melody, hall-drowned), crackle promoted to instrument (vinyl 100%, up to 12%), eCap 6 |
| hypnotic techno | 128–132 | 4/4 | sub×2, moog | ensemble, rhodes | **REICH PHASING** (a second perc-pattern copy, panned opposite, drifts +1 sixteenth every 4 bars — 64-bar lock/unlock cycle), drone bed, granular-pad boost, chdProb 0.3 |
| emotive breaks | 128–132 | broken | sub, moog | ensemble×2, piano | **VOX HOOK SEQUENCER** (one vocal slice repitched into a recurring 4–6 note topline over 2 bars, sung in build/peak sections), breaks crate (straight), minor add9 voicings, epic arr |
| downtempo | 86–94 | boom-bap | sub, glide (groove rule) | rhodes, felt, pluckstr | **TAPE WARBLE** (flutter 0.0012–0.0022 — audible pitch instability on everything), **radio vox** (shots band-limited through a 1.2 kHz bandpass), organic kit, majorOdds 0.6 over mixolydian, swing 20–30 ms, eCap 5; the set tempo floor drops to 84 |
| dark electro | 106–118 | mixed | **motif**, glide | strings×2, ensemble | portamento menace on the motif rule, cluster + orchestral-stab voicings, militant snares, driven kick, punchy arr |
| big room techno | 128–132 | 4/4 | moog, sub, m1 | organ, ensemble, piano | **majorOdds 0.4** (relative-major pivot ~40%), **latin perc** (congas + timbale, percDense +2), **hype vocals** on the drop (50%), **third deck** (8-bar shaker/timbale tool over peak grooves, 35%/16 bars), **LOOP ROLL** transition (30% of its blends: outgoing gated at 4→8→16/bar with rising HP), swing 10–18 |
| chillwave | 96–104 | mixed | **bassgtr** (fingered bass guitar, glides) | **pluckstr** ×2 (Karplus-Strong strums), felt, ensemble | major/**LYDIAN** [0,2,4,6,7,9,11], maj7/add9 voicings, groove bass rule, **organic kit** (kick ×0.85 f0, brush snare, dark long hats, 8 ms jitter), flutter always on, vinyl 80%, rolling arr, eCap 6, tempo floor of the whole set lowered to 92 |
| micro house | 126–129 | 4/4 | **glide** (mono portamento bass) | rhodes×2, ensemble | **groove bass rule** (rolling ~8-note whispered line, legato glides between close neighbors, 55% of notes slide in over 70 ms), **micro ghosts** (~2 near-inaudible rim/shaker ticks per bar between real hits), **vox micro-cuts** (≤3 unpitched 60–140 ms vocal slivers per bar as percussion), **the bounce** (velocity contour [1, .6, .85, .52] on hats and perc), **4-bar phrasing** (an answering bar-B bassline every 4th bar: ~18% notes rest, ~30% move), **phrase edits** (last bar of each 4-bar phrase, 60%: hat cut / kick-tail skip / perc double-time roll / bass rest), breathing glide-bass filter (600–1300 Hz slow sine), echo throws (76%), swing 16–24 ms, chdProb .55, vinyl 75%, rolling arr, eCap 7, house corpus |
| minimal 909 | 128–133 | 4/4 | sub×2, 303 | ensemble | **strip arrangement** (one element toggled per 8-bar phrase, possible kick-pull "dub" phrase), **voice budget 4**, 909 ride (80%), click perc, echo throws (75%: one clap/rim/snare into a fresh long-feedback ping-pong per 8/16 bars), cavern 303 (darker floor, drowned in the dub delay), chdProb 0.35 |
| wizard techno | 132–140 | 4/4 | sub×2, moog | ensemble×2, **strings** | **THE RIFF** (dense 4–7 hit 1-bar stab loop, never skipped), cluster voicings ([0,1,7], [0,6,13]…), **909 jam** (per-bar hat rotations/runs/drops/open-hat swaps), tool arr (88 bars, no ceremony), driven kick, rumble cap 4%, TR-909 corpus — and DJ behavior: blends capped at 8 bars on either deck, 40% WIZARD CUT (decks trade in 20 ms at the midpoint phrase), rewind odds ×3, gestures ×2 |
| hypnagogic techno | 118–124 | 4/4 | **motif** (folded lead-bass) | felt×2, ensemble | **mfxRide** (drive/crush/squash follow the section curve), 2-bar motif bass rule with bar-B answer, lurch groove (1–2 kicks 20–35 ms late, 85%), root drone (80%, gear-aware, swells in sparse sections), breath swells (80%, phrase exhales), sus2/sus4 voicing pool, felt piano, rolling arr, eCap 8 |
| footwork | 156–162 | broken | sub | rhodes | vox chops, forced snare patterns, percDense +2, punchy arr, TR-808 corpus |
| rave hardcore | 138–146 | 4/4 | sub×2, m1 | **hoover×2, piano** | breaks under a four-floor kick (rave chop, 45%), vox chops, epic arr, TR-909 corpus |

**Enabler diffusion.** Signature enablers travel to related styles at per-track odds (a flag value of `true` = always, a number = probability; all draws verified within sampling noise): acid→analord 303 (35%), hard techno→wizard riff (25%) + EBM hammer (20%), dub techno→echo throws (50%) + chord cloud (25%), ambient techno→cloud (35%) + breath (50%), filter house→flip (50%) + loop roll (20%), tech house→phrase edits (60%) + bounce (50%), amapiano/afro house→bounce (always; afro also triplets 20%), footwork→triplets (30%), uk garage & dubstep→wub in the bass pool, dnb/dubstep→melt chop (20%), IDM→melt (25%) + wrong-note melody (20%), rave hardcore→unison drop riff (30%), electro breaks→hype vox (40%), downtempo→flip (40%), trance→trance gate (40%, no anthem — the darker cousin), pop ambient→gated cloud (15%), detroit electro→sour detune (25%). **Pump depth per wing**: rolling styles ~0.42–0.5, hard wing ~0.24–0.28, house default 0.32; explicit style values kept. **Energy-home corrections**: gqom 7.2, jersey club 7, hyperpop 7.5, night bus 4.2, raster 3.8, braindance 5. Note: track codes minted before this pass recompose differently for the ~18 touched styles (draw sequences changed).

**Density pass + hotter vocals.** A per-style table raises the odds of the optional voices (arp / 909 snare / handclap; modular weight up in deep minimal and tech house) for ~43 styles, tuned to identity — dense styles like IDM now average ~1.4 optional voices per track, tech house ~1.3, while the sparse-by-design styles (minimal 909, micro house, rominimal, raster, gqom, night bus, pop ambient, ambient techno, hypnotic techno) were deliberately left untouched (raster still averages 0.37). All vocal layers run +15%: vox/spoken shots (0.6→0.69 on section changes, 0.12→0.14 mid-phrase), vox chops (×1.15, capped 0.97), speech tracks (10→11.5%, opener 35→40%), acapella throws (0.35→0.4).

**Second diffusion + set features.** Additional borrowings (verified): soul house→flip 45% (Moodymann samples soul), emotive breaks→trance gate 35%, lo-fi house & chillwave→flip 30%, psytrance→Reich phasing 20%, gqom→drone 30%, amapiano→lazy drag 60%, hyperpop→gear-change weight 0.7. **Cue sheet**: the history panel exports a standard .cue (TRACK/TITLE/PERFORMER/INDEX at mm:ss:ff, REM genre/BPM/key) whose timestamps match a recording started at set open. **The night's anthem**: a 4-note motif composed at set open; roughly every 45 minutes a commission quotes it in the lead slot (steps 0/8/16/24, long notes) — the set rhymes with itself. **Kit affinity**: the kit picker weights by style — name keywords (trap/808→trap-adjacent ×3 else ×0.3; glitch/circuit→IDM wing; analog→techno/house core ×2.5) or an optional `tags` array per kit in the manifest (match ×3, else ×0.4).

**The night narrative.** Five clock-mapped phases bias the walk without locking it: doors (0–40 min: dub/minimal/micro/ambient wing), building (40–90: house wing), peak (90–150: hard/wizard/rave/dnb wing), afterhours (150–210: minimal/IDM/hypnagogic), sunrise (210+: organic/ambient); long nights cycle building→sunrise every ~3.3 h. Neighbors in the hour's pool are preferred 3:1, a style the hour left behind gets steered out (45%/commission, bridge-worthy), chapter jumps land in the hour's pool, and the energy arc leans with the phase (doors −1, peak +1.2, sunrise −1.8). Themes still filter; requests beat everything. Current phase shows in the transport header.

**Style energy homes.** Every style gets an inherent intensity derived from its profile at boot: `5 + (avgTempo−125)/9 + 0.7·kickDrive + 0.4·(epic/drop/tool/punchy) − 0.8·rolling`, capped by eCap−0.5, clamped 2–9.5 (chillwave 2.0 … dnb 9.5). The walk is **energy-aware**: neighbor drift prefers candidates within ±1.8 of the current arc target (falling back to all neighbors if none qualify), and chapter jumps land within ±1.5 of the arc when possible — so an arc valley pulls the set toward mellower styles even inside peak hour, and a crest pulls it harder. Verified: pinning the arc at 4 vs 8 during peak hour moves the walked average energy home from ~5.3 to ~7.5.

**Style walk.** Priority order each commission: (1) user request queue, (2) pending steer, (3) **chapter jump** if ~30 minutes since the last one — a deliberate leap to a non-adjacent style, flagged bridge-worthy, (4) 50% stay in the current style, (5) drift to a random adjacent neighbor.

**Style interpolation.** ~50% of commissions sit between two adjacent styles (secondary weight 20–50%). Numeric parameters are lerped; discrete pools (kick templates, bass models, scales, engines) are picked whole from either parent, weighted by the blend — a picked acid pool is still pure 303. **Every field not explicitly blended (break usage, chop mode, halftime, major pivot, snare character, voicing pools, …) is inherited wholesale from the dominant parent**, so enablers never vanish in a blend.

**Tempo window (v1.202).** `state.tempoWin=[lo,hi]` (null = full 84–176). `tempoOk(st)` passes when the style's own band overlaps the window and is folded into `themeOk()`, so every walk decision — neighbour drift, chapter jumps, blend partners, floor requests, stranded fallback, opener — inherits it. `tempoClampBpm(bpm,style)` then clamps the commissioned tempo to window ∩ style band. `tempoNearest()` returns the styles whose bands sit closest (within 2 BPM of the best) sorted by mid-band distance, used when a window admits nothing — the walk is never stranded. Presets: downtempo 84–110, organic 104–122, house 118–128, techno 128–142, fast 138–176. Persisted in the resume snapshot; set-level only, so track codes are unaffected.

**Night themes.** An optional subgraph confines the walk: *warehouse* (7 techno-wing styles), *sunrise* (7 organic/atmospheric), *rave* (11 high-energy). Themes filter neighbor drift, chapter jumps, AND blend partners. Requests override; a style stranded outside the theme jumps to a random member.

---

**Style pass 2 (v1.159).** Five section-level mechanisms: **ACID RIDE** (acid, always; any 303 track in the style) — per bar the composer computes section progress 0→1 and the scheduler scales the 303's `q` by 0.8→2.4 (squared curve) and `cut` by 0.7→1.6, so the squelch climbs into every boundary and resets after. **WOBBLE MAP** (dubstep .6, bassline .4, dnb .35; only when the drawn bass is reese/wub) — a seeded 4-bar pattern of `wobDiv` values from {¼, ½, 1, 2, 3} beats replaces the fixed per-track wobble rate. **SKANK** (dub techno, ~60% of non-riff tracks) — chord hits forced to offbeat 8ths (steps 2/6/10/14), whisper velocity (.3–.42), pluck envelope, halved delay/reverb sends, and a 16-bar sine breath on the chord-bus cutoff at playback. **FILTER RIDE** (filter house, 60%) — in groove/verse/peak sections of the live deck (suspended during transitions, holds, LOOP), the deck lowpass walks a raised-cosine 8-bar arc from open down to ~1.5 kHz and back. **SUB DIVE** (dnb, 60%) — at every peak/chorus landing, an octave-falling sine (root+12 → root over 1.1 s) under the impact. Also in this pass: `micro`, `voxMicro`, `mantra`, `vocoder`, `radioVox`, `voxHook`, `epicLen`, `oddCycle` and `jazzProg` now accept probabilities as well as `true`, enabling ~45 per-style expansions (hard techno ride+perc, dark trance 25% 303, uplifting-trance breakdown piano, downtempo sour .4, garage lazy+bounce, soul-house vox chops, gqom/afro-house mantras, detroit/raster vocoder .15, robot pop radioVox .3, braindance jazzProg .25, psytrance zap perc + arp .5, rave-hardcore voxHook .3, three dembow cells, festival hype .4, prog-house epicLen .3, and kin). Sparse-by-design styles (minimal 909, pop ambient, ambient techno, hypnagogic) unchanged.

## 3. Note generators (the Composer)

All generators draw from the per-track seeded PRNG. Fallback order everywhere: style-forced pattern → WaivOps corpus → algorithm.

**Kick.** A template picked from the style's pool (e.g. `[0,4,8,12]`, `[0,6,10]`, `[0,10,14]`). Broken-grid non-halftime styles using the TR-808 corpus may sample a real 808 kick grid instead (kept if 2–6 hits). Constraint validator repairs any four-floor style whose kick isn't exactly `0,4,8,12`.

**WaivOps corpus.** An offline Python pipeline distills four CC-BY audio datasets (EDM-TECH 11,270 loops, EDM-HSE 8,000, EDM-TR9 3,780, EDM-TR8 3,790) via band-split spectral-flux onset detection (low <150 Hz = kick; mid = clap/snare/perc gated by each loop's instrument inventory; >6 kHz = hats, with a sustain ratio separating open from closed), quantized to a 16-step grid, plus per-step velocity contours. NRG-CP (30,943 MIDI chord progressions) is parsed for stab-rhythm statistics. When loaded, drum patterns come **65% from a genuine top pattern, 35% from a per-step Bernoulli draw** over empirical onset probabilities. Style→family mapping: electro/IDM/detroit/140/dnb/footwork → TR-808; acid/hard techno/rave hardcore → TR-909; garage/amapiano/afro → house; everything else → techno; graceful fallbacks per family and instrument down to Euclid.

**Hats.** Corpus, else Euclidean rhythm E(k,16) — Bjorklund's algorithm distributes k hits maximally evenly — with k = 5–9 + 2 (energy > 6) + style hatDense, capped at 12, randomly rotated. Open hats: corpus open-hat pattern (thinned to ≤5), else `[2,6,10,14]` each kept with p=0.65 (4/4) or one of `{2,6,10}` (broken). Validator enforces ≥2 steps between open hats.

**Percussion 1/2/3.** Three independent voices. Perc 1: corpus or E(2–5+percDense, L) where L is 16, or polymetric 10/12/14 with probability = style `poly`. Perc 2: own length from {16,16,14,12,10}, E(2–4). Perc 3: sparsest, length from {16,12,10,8,14}, E(1–3). Different loop lengths create polymeter — patterns drift against the 4/4 and realign after many bars.

**909 snare & handclap** (rare guests, per-style probability, e.g. snare 4% deep minimal / 55% footwork / 95% dnb). Pattern priority: style-forced backbeats (`snPat`) → corpus (kept if ≤6 hits) → templates `[4,12] [12] [7,15] [4,12,14]`. Handclap: E(2–3,16) rotated 1–8, with steps 4 and 12 cleared so it never stacks on the resident clap. Clap placement itself: style-forced (`clapSteps`) → corpus (60% of tracks, 1–6 hits) → backbeat `[4,12]`.

**Bass — the Markov walk.** A first-order Markov chain over scale degrees, transition table:

```
0→[0,0,0,3,5,6]  3→[0,0,5,3,2]  5→[0,3,6,5]  6→[5,0,3]
2→[0,3,3]        1→[0,2]        4→[0,5]
```

Candidate steps are all 16ths **not owned by the kick**. Note probability per step = `(0.28 + energy·0.05) · bassDensity · (303 ? 1 : 0.65)`, boosted ×1.5 on steps ≡ 2 (mod 4). Calm models (sub/moog) lean home: 35% chance to force degree 0. Octave jumps: 15% for 303, 22% with style bassOct, 6% otherwise. Note length: 2 steps with p = 0.3 (303) / 0.55 (others). ~55% of tracks quote the persona's four-note **signature motif** on steps 2/6/10/14 first. Three per-style **bass rules replace the line wholesale**: `offbeat` (psytrance: root on every non-kick 16th), `roller` (dnb: two long notes per bar, second at step 6/8/10, pitch from {0,0,−2,+3,−5}), `log` (amapiano: E(5–7,16) burst of {0,0,0,+7,−5,+12}). Validator: no bass on step 0 unless a bass rule owns the line.

**Chords — the minor law.** Voicings always contain root + minor third + fifth: pool `[0,3,7] [0,3,7,10] [0,2,3,7,10] [0,3,7,12]` (the 9th sits inside the chord, never on top). Filter house pivots to the **relative major** (same Camelot number) with `[0,4,7] [0,4,7,11] [0,4,7,11,14] [0,4,7,14]`; amapiano brings its own m9/m11 pool. Chords are registered per style (dub/ambient −5 semitones). Stab rhythm: 60% from the NRG-CP corpus (kept if 1–6 hits) else style templates; per-hit velocity from corpus contours when extracted. Styles with `chdProb` sit the chords out entirely with probability 1−chdProb.

**The chord agrees with the scale (v1.277).** A style's own `voicings` pool used to be used verbatim whatever quality the track ended up in, and `SCALE` was bound *before* the relative-major pivot was decided. Both are fixed: `SCALE` is derived after `isMaj`, and the drawn voicing has its third swapped to whatever third the mode actually carries (3↔4, 10↔11, 15↔16 — the same mapping already used for `shapeMaj`/`shapeMin`). Voicings with **no** third are modal identities — sus, the phrygian ♭2, the gqom tritone — and are never touched. The printed key is then derived from the root that sounds and the third the chords play, not from the flag; the track ships `isMaj` = the quality it plays and `pivot` = whether the relative-major pivot fired.

**Harmony plans.** One chord remains the default (~55% of tracks; ~90% in dub/ambient, forced for interludes), but a track may carry exactly one diatonic device: **swing** (25%: home ↔ one of VI/VII/iv/v every 1–2 bars; dark styles — hard techno, IDM, dubstep, acid, psytrance, dnb — keep the all-minor pairs; major tracks use I ↔ IV/V/vi), **breakdown shift** (12%: the breakdown moves to iv or the relative major III, snapping home at the drop), or the **four-chord loop** (8%, epic wing only: i–VI–III–VII; major: I–V–vi–IV; 1–2 bars per chord). Independent add-ons: the **phrase-end lift** (15% of non-dark minor static/swing tracks: a lone dorian IV-major stab on step 14 of every 8th bar) and the **tonic pedal** (25%, always in dub/ambient: the bass ignores the chord root and holds home). Chord roots are folded to ±6 semitones so everything stays in register; major-quality degrees morph the track's voicing (3→4, 10→11, 15→16). Bass follows the chord root unless pedaled; arp, lead and vox chops stay in the key — diatonic-safe over every plan chord. **Gear change**: ~7% of trance/rave hardcore/filter house/uk garage (3.5% hard techno) tracks jump **+1 semitone at the final peak** — every pitched voice at once (bass, chords, arp, lead, chops, grains, keyed 808s). The manifest records the shifted key (`camelotOut` = +7 on the wheel) and the next commission keys off it, so the gear change rotates the whole set's key journey. Acapella throws skip post-shift bars.

**Arp** (per-style occurrence, 5–50%). Chord tones +1 octave, optionally doubled across 2 octaves; direction up/down/updown/random; rate 16ths or 8ths; gate 0.4–0.85; osc square/saw/triangle; cutoff 900–3500 Hz; ping-pong delay at 0.75 or 1.5 beats, feedback 0.35–0.55; a 10–30 s sine sweep (depth 0.45–0.8) rides the cutoff.

**Lead** (~10% of tracks). A 2-bar phrase: the persona motif anchors steps 0/8/16/24 (length 3–5, vel 0.7–0.9), then every even step has p=0.28 for a passing tone from the style scale (+1 octave with p=0.15). Confined to one 8-bar window in the breakdown (bars 2–10) and one in peak II (bars 8–16), and **never sounds while a vocal/spoken sample is active**.

**Vox chops** (per-style probability: garage/footwork/rave 92%, filter house 60%, amapiano 50%, dnb/dubstep 45%, electro breaks/afro house 40%, tech house/IDM 35%, detroit electro 25%, deep minimal 20%). E(3–5,16) rotated; per-step random sample offsets; a pitch row drawn from {0,0,+2,+3,+5,+7,−5,+12} semitones; gate 90–160 ms.

**Groove signature.** Swing per style (0–28 ms on odd 16ths), hats pushed +9 ms on step ≡ 2 (mod 4), ±3 ms jitter, ghost-hat velocity 0.24–0.36. Corpus velocities modulate hats (0.45 + v·0.7), claps and percussion when extracted.

**The phrase turnaround (v1.211).** Drawn in `barMutations` (so it is seeded and replay-exact): at `bar % per === per-1` (per = 8 for punchy/drop arrangements, else 16), with probability `TURN_W[genre]` (default .35; 0 for dub techno, pop ambient, ambient techno and raster; .08–.12 hypnotic/minimal 909/wizard/psytrance; .4–.5 across the house, garage, hard and breaks wings), and never when a rising section boundary follows (the fill owns that bar). Kinds: **pull** (steps ≥12 suppressed), **double** (an extra kick at step 11 or 14 at .82 velocity), **stutter** (kick at 12/13/14/15 with velocities .95/.7/.78/.6, replacing the anchor), **hold** (the whole bar's kick suppressed). Four-floor tracks draw from all four; broken-grid tracks draw pull/double/hold only.

**Per-bar mutations** (re-seeded per bar from `seed XOR bar·2654435761`): one ghost-hat step; 6% fully hat-dropped bars; bass octave jumps (30% of bars for 303, 12% otherwise, one step); fill bars every 8th bar adding snare hits on steps 13–15 (p=0.7 each); 25% of bars skip their chord stab; dnb re-rolls 2–4 ghost-snare positions from {2,3,6,7,9,11,13,15} with 25% drag/ruff doubles; and the **escalating fill** into every rising boundary — kind drawn per bar from {short, short, long, perc, none} with a freshly rolled snare character.

**Candidate curation.** Every commission composes TWO candidates and keeps the higher-scoring: +0.3 per bass note clear of the kick's neighbors, −0.15 per hit of distance from the 18-onset percussion sweet spot, +0.5 chords present, +0.4 lead present, +0.1 per bass note (≤8).

**Auto-gain.** Loudness estimate: 1.0 + 0.05·bassNotes + 0.18·chordStabs + 0.02·percOnsets + 0.15 snare + 0.12 hclap + 0.2 arp + 0.1 lead → trim = `clamp(1/√(loud/1.7), 0.75, 1.15)` written into the track definition, so sparse and dense tracks hand over at matched level.

---

**The anthem is sung (v1.166).** The uplifting-trance supersaw lead is removed. The anthem melody (still the corpus-fed A-A-B-A of v1.162) is now delivered as CHOPPED VOCALS: one fixed slice of the track's own vocal (`anthemVox` = seeded offset + gate .20–.34), repitched per melody note via playback rate, pitches folded to ≤ +15 semitones so repitching never chipmunks, gate following note length (0.22–1.4 s), through the vox path (hp 220 / lp 6.5k, chord-hall + dub-delay sends). If no vocal samples are stocked the anthem is silent (sample-silence rule). `playSupersaw` remains in the codebase but has no callers.

**The anthem is corpus-fed (v1.162).** Uplifting trance's A-A-B-A anthem now draws its phrase contours from FOLKMEL (same Markov walk, 24 degrees per phrase, mapped to dg 0–6 + octave flag); the form, the B-phrase +2 lift, and the cadence targets (A→5th, B→3rd, C→tonic, final cadence forced to octave 0) remain hand-held. Playback moved up an octave (root+p+24) and the supersaw envelope tightened: 4 ms attack (was 12), peak 0.26·v / sustain 0.22·v (was 0.20/0.17).

**FOLKMEL — the corpus-trained topline (v1.160).** The first component learned from real data. Offline pipeline: 191 key-segments (~13,000 notes, 390 phrases) of the Nottingham folk collection (jigs + reels) parsed from ABC → chord symbols/decorations stripped → transposed to a common tonic → mapped to scale degrees over two octaves (0–13, 7 = upper tonic; chromatic notes break the chain) → distilled into `FOLKMEL` (~5 KB embedded JSON): `t` an order-2 Markov table (156 contexts, transitions pruned to 95% mass), `s` phrase-opening degree pairs, `c` the cadence distribution (80% tonic — measured, not designed). At compose time `folkLine(r, SCALE)` walks the table with the track's seeded PRNG: onsets on an 8th grid (strong beats always, offbeats p=.38), the last note of bar 1 nudged OFF the tonic (question), the final note forced home (answer). Degrees render through the current style's 7-note scale, so major-corpus contours sing in any mode. Drawn via `folkMel` odds (chillwave .4, electronica/emotive/downtempo/bass pop/organic .35, jazz electronic/robot pop/hyperpop .3, detroit/IDM/prog rave/reggaeton .25, trance/dark electro .2); it takes the lead slot (GLASS FM voice, breakdown + peak II only) and replays exactly from track codes. Data files (`folk_a.abc`, `folk_b.abc`, `folkmel.json`) kept in the outputs folder for retraining.

**The low tom (v1.206, revoiced v1.226).** `tom={pat,lvl,f}`: 1–3 hits per bar, placed by `take()` from anticipation steps [3,7,11,15] (p=.75 for the push) then offbeat eighths or odd sixteenths, always excluding kick and bass steps and preferring holes the interlock responder did not claim. Voice (v1.226): a pitched floor tom — `f` is the track root folded into the 82–164 Hz register with a ±1.5% detune, sounded as a sine fundamental plus a quiet fifth (×1.49, 20% level), each struck 22% sharp, settling to the tuned note in 75 ms and sagging to ×0.89 across a 460 ms decay, with a bandpass noise mallet at 7× the fundamental over 50 ms, all through a 46 Hz highpass; level .30–.46 × the LOW TOM channel. Before v1.226 this lane was a second KICK (sine f0×1.05 → f1×1.08 with a noise tick through a 62–88 Hz highpass), replaced on request because a pitched tom answers the kick instead of doubling it. Per-style `tomWT` (amapiano .6, afro .55, tech/micro house .5, garage .5, filter/rominimal .45, minimal 909 .35, hard/hypnotic .3, dub .2; 0 for raster, pop ambient, ambient techno, wizard techno, night bus, gqom and the broken grids; non-four-floor default 0). Measured: 48% of four-floor tracks carry one, 2.0 hits/bar, 82% include the push, never doubling an anchor or a bass note.

**The pad lane (v1.221-v1.223).** A second harmonic voice per track, drawn at `padWT[genre]` (pop ambient .95, ambient techno .9, dub techno .85, hypnagogic .8, night bus/chillwave .75, hypnotic/progressive/emotive .7, deep minimal/organic/trance .6, micro house .35, tech house .25, minimal 909 .2; 0 for hard techno, gqom, footwork, jersey, EBM, drill, raster, wizard, psy, hyperpop, bassline, rave hardcore). Engine from the sustaining set (ensemble ×2, felt, rhodes, strings, pluckstr, dusty); notes 2 or 4 bars long; `wide` (50%) voices root/fifth/octave, else the track's full chord voicing — measured distribution 61% three-note, 26% four-note, 13% five-note; `oct` is −12 on two thirds of tracks. Its bus: padIn → padLp (slow drift ±35% around 1.4–3.6 kHz) → dry .34 into the pump, plus a dotted ping-pong (0.75 beat, 34% feedback after v1.224, 2.2 kHz dark) at .42 and the chord hall at .32, with a 6:1/-22 dB compressor across the lane — the first values were sized for stabs and a sustained source accumulated to ~2.6x in the delay alone. Section rule: full level in intro/breakdown/outro/prelude/interlude/re-entry, half under groove/verse/build/jam/chorus, silent at peaks. Notes follow the same harmony (chords[0] plus the live shift/gear change). FOREGROUND FOCUS does not suppress it. Length is compensated for playChord's ×1.25 and pad-mode ×1.9 so chords ring 1.15× their spacing (v1.223).

**Chords and hats join the conversation (v1.217).** `chdAns`: with probability .6 (0 for raster, the wizard riff and the dub skank), each stab step that coincides with a bass onset is moved, with p=.7, to the nearest free sixteenth in the order ±1, ±2 (never onto a kick, a bass note or another stab); measured across ~900 tracks, stabs landing on a bass note drop from 36% to 17%. `hatLean`: a 16-slot velocity multiplier drawn for 65% of tracks — .82 where the bass plays, 1.0 on kick steps, 1.2 in the holes — applied to the closed-hat velocity at playback; the pattern itself is never altered, only its accents.

**The field (v1.227).** One published structure, built progressively during composition and shipped on the track as `field`: `kick[16]` (1 per kick onset), `bass[16]` (peak velocity per onset), `perc[16]` (prc2Pat folded to 16), `chord[16]` (final stab steps, after `chdAns` has moved them) and the derived `accent[16]` = `kick + bass·0.8 + perc·0.45 + chord·0.3`. Helpers: `FIELD.on(lane,s)`, `FIELD.free(s)` (neither kick nor bass), `FIELD.holes()`, `FIELD.weigh()`. Publishers `pubKick/pubBass/pubPerc/pubChord` run at the point each voice is finalised — the groove contract republishes perc on acceptance, `pubChord` runs after the stabs have stepped aside. All five couplings (contract, low tom, `chdAns`, `hatLean`, the lock velocity boost) read the field instead of rebuilding private sets from `bass`/`kick`/`prc2Pat`; the low tom additionally ranks candidate holes by the accent lane rather than by "not claimed by the responder", which is the same idea expressed once. Behaviour-preserving: measured over 640 tracks, 0 inconsistencies between field and parts, and the coupling rates are unchanged (contract 72%, tom 42%, hat lean 62%, chords answer 23%).

**The groove contract (v1.204).** After the bass exists, `prc2Pat` is discarded and rebuilt as a derived part: ANSWER (for each bass note with v>=.55, p=.75 to place a hit 2 or 3 sixteenths later, never on a bass or kick step), FILL (2–4 onsets drawn from the remaining holes), LOCK (1–2 hits placed ON bass steps), PUSH (p=.4, one sixteenth before a random kick anchor). Kept only if answers+fills+locks>=3; on acceptance `prc2Len` is forced to 16 (a contract beats a polymetric draw), bass and bar-B notes coinciding with the responder are boosted ×1.18, and the prc2 pan is pushed to ±.28–.60 for separation. Per-style weight table (`ilWT`, default .45): groove wings .65–.85, dub/trance/festival .3, wizard/night bus .2, minimal 909 .15, ambient techno .1, raster and pop ambient 0. Contracted tracks are exempt from the voice-budget strip and from the `bassRest` phrase edit. Measured over 400 groove-wing tracks: 78% contract, ~3.1 answers / 1.5 locks / 2.6 fills, ~80% of responder onsets in the bass's holes.

**FOREGROUND mode (v1.205; ON by default since v1.213, as is VARIANCE at 200%).** Three independent switches plus a master toggle, all playback/selection only (verified: identical composition from one code with the mode on or off). **FOCUS** — odd 4-bar phrases of any chord-bearing section (not intro/breakdown/outro/prelude) suppress chords and arp, and a contracted responder plays 30% louder: roughly half the body of every track (v1.206). **RISK** — four candidates are composed instead of two and the strongest groove score (answers + 2·locks + .5·fills + push) wins outright (v1.206). **CONTRAST** — `scheduleDeckStep` returns early for steps 8–15 before a rising peak (two full beats of silence), the first bar of a groove section suppresses hats/chords/arp, and the first half of every breakdown drops all three percussion voices and the hats — harmony and ambience only (v1.206).

## 4. Instruments (the Renderer)

Every voice takes a per-track voicing object — bounded, seeded variations of the resident persona's patches.

**Kick.** Pitch-drop sine: f0 (persona range 130–180 Hz) → f1 (40–48 Hz) over 110 ms, decay 0.22–0.31 s; a deeper slow sub sine underneath (f1·1.6 → max(34, f1·0.85), 420 ms decay, all weight below ~70 Hz); a 1.2 kHz-highpassed click (level 0.15–0.35, 20 ms). Hard techno drives the body through a tanh stage (k=2.6).

**Rumble.** Per kick, an exciter (90→28 Hz sine boom) feeds: dark mono 2.8 s convolution IR → tanh drive (1.3) → HP 32 Hz → LP 120 Hz → ducked output. Ducking drops it to 7% of cap at the hit, swelling back over 340 ms — it lives *between* kicks. **Hard cap 2% of full scale (5.5% for hard techno); the fader shapes character below the cap, never above it.**

**Hats.** Highpassed noise (persona HP 7.0–10.4 kHz; open hats −1.7 kHz), closed decay 35–60 ms, open 240–420 ms. One 909-style choke group: a closed hat kills any ringing open hat in 8 ms. Closed hats cycle four stereo positions. **Since v1.294 they are two mixer channels, not one** (`CL HAT` and `OP HAT`), matching the CH and OH rows the pattern grid has always shown; the choke group is synthesis and ignores both faders, and the 909 ride and the crash ride `CL HAT`.

**Clap.** Three noise bursts through a bandpass (1450–2100 Hz, Q 1.4) spaced 11 ms, third burst full level with a 140 ms body.

**909 snare.** Two detuned triangle shells (185/330 Hz, +18% pitch drop over 30 ms) + snappy highpassed noise. Five characters as multiplier sets {tune, decay, shell, snap, HP}: classic, **crack** (dnb: 1.45/0.5/0.5/1.6/1500), tight, fat, noisy.

**909 handclap.** Three retriggered noise bursts (0/11/23 ms) through a 1.15 kHz Q-1.9 bandpass, then a wide 160 ms decay body.

**Perc 1** — tuned square blip through a bandpass (f 360–540 Hz, ×2.1 when accented; Q 4–9). **Perc 2** — per-track mode: shaker (4.8 kHz noise burst), rim (1.7 kHz triangle ping + noise click), metal (two inharmonic squares 1:1.51 through HP 2.2 kHz). **Perc 3** — conga (320→150 Hz sine knock), zap (2.6 kHz→140 Hz square sweep through resonant BP), wood (2.5 kHz Q-14 noise ping). All three share per-song sends into a small room IR (1.6 s) and a darkened tempo-synced ping-pong slap.

**Bass voices** (requested by name in style pools):
- **sub** — sine one octave down + 22% triangle at pitch. Pure weight.
- **moog** — three detuned saws into a 4-pole ladder (two cascaded biquads, 24 dB/oct), ride center 110–700 Hz swept by a 10–30 s sine (depth ×4^±0.8), resonance breathing with it; sine sub underneath.
- **303** — two saws (+7 cents), ladder with most resonance on the first pole (Q up to ~10 at the top of the ride), per-note squelch envelope closing to 25% of the ride center; slow sweep center 150–900 Hz, excursion ×6^±0.8 — from sine-thud to full scream.
- **reese** — three saws detuned ±22+ cents churning in a dark 24 dB ladder; the signature **wobble LFO at a beat division** (¼–1 beat) modulates both poles ±45%; 30% sine sub.
- **psy pluck** — tight saw pair, fixed dark ladder (Q 3), 100 ms and gone.
- **log drum** — sine with 1.35× pitch knock dropping in 40 ms, 420 ms boom, 900 Hz noise knuckle.
- **m1 organ bass** — sine fundamental + soft square an octave up through LP 1.3 kHz; percussive ≤340 ms envelope.

**JAM MODE (Benders).** The ∞ button freezes the set into one endless evolving track: commissioning and blends stop, the playing track's length extends indefinitely, and the arrangement dissolves into a live mask that random-walks one element every 8 bars (biased to strip when ≥5 on, add when ≤2) with a drifting filter — logged like patch moves. Toggle again and the set resumes. The modular lane also gained a **cross-clocked register B** (60% of patches): register A's gates are B's clock — B only steps when A fires, its blips sitting a fifth up at 70% level, half a step behind.

**Live jam (KiNK enabler, any style).** ~12% of tracks (seeded off-line, so track codes survive) carry hand-on-the-hardware rides: every 4 bars with p=0.28, one of seven — filter grab (deck LP to 700 Hz, released with overshoot past open), chord wah (700→6.5k→2.8 kHz), tilt bend (+3.2 dB and back), **resonance scream** (LP parked at 1.1 kHz while Q rides to 6, all released over a bar), **echo feedback ride** (master delay regeneration pushed to 0.92 for six beats and pulled back — the dub mixer move), **pump ride** (sidechain floor dragged to 0.12 for 8 bars via a deck override consulted at every kick), and **pitch lurch** (the flutter delay line ramped 6→50 ms and back: the vinyl hand-nudge, pitch dips then catches up) — logged and shown on the hands strip.

**Bass patch compositor.** Every ladder-family bass (moog, 303, reese, psy, motif) additionally draws seeded per-track macros: waveform from {saw ×3, square, pwm-as-square-pair}, an optional drive stage between the ladder and the VCA (40%, tanh 1.5–2.5), filter color (25% the first pole becomes a bandpass — hollow instead of round), and a sub-layer blend of 0.18–0.36. Nine distinct patch combinations observed across 40 acid tracks alone; the commission log prints the patch (`303/pwm +drive (bp) bass`). The character voices (sub, log, m1, glide, bassgtr) stay fixed by design.

**Chord engines** (eight — ensemble, rhodes, organ, piano, hoover, felt, strings, pluckstr):
- **ensemble** — 4-voice unison per note (detunes ±0.45/±1.3 × spread), per-voice onset jitter 0–15 ms, slow detune-drift LFOs, −4 cent pitch sag, panned ±0.7; pre-drive attenuator 1.8/(4·notes) → tanh (1.15) → cascaded double lowpass; noise breath on the same envelope; ×2.1 envelope makeup.
- **rhodes** — 2-op FM (1:1), modulation depth decaying from 0.8·f0 to 0.06·f0; a 14.02× inharmonic tine strike (90 ms).
- **organ** — additive drawbar partials [1, 2, 3, 4]× at [0.7, 0.45, 0.22, 0.1] + 2.5 kHz key click.
- **piano** — additive strike [1, 1.002, 2, 3, 5.1]× at [0.8, 0.5, 0.3, 0.14, 0.05] with fast 60% decay, detuned layers, 3.2 kHz noise thump.
- **hoover** — four saws per note detuned ±13/±38 cents + a sub-octave square growl (50%), all sliding down from ×1.19 pitch over 70 ms (the alpha-Juno slide), driven (tanh 1.6) into a dark Q-1.2 lowpass.

Envelope modes shared by all engines: stab (attack 20 ms), pluck (4 ms, ×0.7 length, brighter), pad (100 ms, ×1.9 length, ×0.8 cutoff). Every chord adds a triangle sub-octave root (12%) and a 130 Hz body highpass; all stabs send into the deck's dub delay and hall.

**Lead voice.** 2-op FM glass: sine carrier (plus a +4 cent twin) struck by a sine modulator at ratio 1.5/2/2/3, index 1–3.2 decaying to 0.12 over the note; slow pitch waver (3.2–4.8 Hz, ±2.5–6 cents); Q-0.7 lowpass at 1.8–3.4 kHz; 45% send to dub delay, 50% to hall; pan drifts with `sin(t·0.7)·0.35`; routed through the pump so it breathes with the kick.

**Arp voice.** One oscillator through a resonant lowpass (Q 2.5, breathing with the sweep), quick envelope — the interest is in the per-song settings, not the patch.

**Modular voice** (~15% of machine-wing tracks, weighted: IDM ×1.6, detroit ×1.4, electro/acid/hard techno/psytrance ×1.2, down to dub/ambient/dnb ×0.6; never the organic wing or interludes). A generated west-coast patch: an inharmonic core — cross-FM at a non-integer ratio {1.26, 1.414, 1.62, 2.33, 2.76, 3.14, 0.618} with strike-decaying index 0.8–3.2, ring mod at the same ratios, or a wavefolded sine (fold depth 1.5–4.5) — struck through a **low-pass gate**: cutoff (900–3300 Hz → 160 Hz) and amplitude fall together over 50–190 ms. Sequenced by a **Turing machine**: an 8/12/16-step register (density 35–65%) clocked at 16ths and gated by the percussion mask; each bar with p = 0.12–0.37 it flips one gate bit (70%) or re-rolls one pitch (30%), and the mutations persist on the deck for the life of the track. Pitch pool is deliberately non-melodic: root ×3, ±fifth, ±octave, +19, +24 semitones. Ratchets (2–3× retrigs, decaying) on 8–20% of hits. Hard-panned ±0.4–0.75, 50% send into its own darkened ping-pong delay at an odd division (usually 3/16ths, tempo-synced). Own MODULAR mixer channel; the patch prints in the commission log and shows as a lane in the arrangement view.

---

## 5. Sample layers

All layers load **lazily** (manifest at startup, one file fetched+decoded per pick, cached; failed files are logged and removed from the pool). Picks use a **shuffle bag** — deal from a shuffled deck, reshuffle when empty: guaranteed full library coverage, no repeats within a cycle. **No samples = the layer is silent. Never a synthesis fallback.**

**Waiting for the load (v1.311).** Four layers (ambience, breaks, kits, speech) can be asked for
before their manifest has arrived — the very first track's quiet opening usually is. They used to
poll with a `setTimeout`, capped at forty tries in v1.298 to stop a missing manifest re-arming
timers all night. That cap was a DEADLINE on the network: 40 x 250 ms is ten seconds for the
ambience manifest, so on a slow connection the opener's sixteen bars never got their bed and nothing
tried again until the next record. Each library now settles exactly once (`libDone`) and runs
whatever was waiting (`libWhen`); stale waiters are harmless because every callback re-checks that
the deck still holds the record it was asked about.

**LITE mode + lazy ambience (v1.176).** iOS Safari's silent refresh-after-seconds is the jetsam OOM kill; decoded audio is raw PCM, so the budget dies on caches. Fixes: the ambience crate is now LAZY on every platform (manifest at startup, per-track fetch of ONE pick, LRU cache) — v1.174's eager parallel decode is superseded; the deck claims its bed slot synchronously ({pending:true}) and the fetch fills it, so the prelude retry logic keeps working. LRU caps everywhere via CACHE_CAP: ambience 4 / vox+spoken 16 / breaks 8 / kit one-shots 64 on desktop; 2/8/4/24 in LITE. LITE detects iPhone/iPad (UA or MacIntel+touch) or deviceMemory<=4 and also defaults ECO on. Memory stays flat for arbitrarily long nights.

**Ambience load race (v1.174).** The library decodes with 6 parallel workers and files become playable as they land (the bed's start gate is "any buffer exists", not "library complete"). The prelude safety now distinguishes states: library finished empty -> skip at bar 5 ("no ambience available"); still decoding -> re-ask at bars 3 and 6, hard skip at bar 10 ("still decoding") — a quiet opening can be late, never endless.

**Ambient bed** (`samples/ambience/`). One looped sample per track at a seeded ±rate. Level follows the arrangement (prelude 30%, intro 17%, breakdown 20%, peaks 5.5%) with a slow ±35% sine drift.

**Vox / spoken** (`samples/vox/`, `samples/spoken/`). A track carries EITHER a vocal OR a spoken sample (60/40 when both exist), preferring key-compatible files (Camelot distance ≤1, parsed from filenames) not heard in the last 8 picks. Fired as one-shots (max ~4 s, 320 ms ramps): at section changes (p=0.6, never into the outro), mid-phrase (bar ≡ 4 mod 8, p=0.12), and into prelude bars 2 and 9. Spoken shots get dub-delay (32%) and hall (28%) sends. A global 4.2 s exclusion window means vox and spoken never overlap — and the lead yields to both.

**Speech** (`samples/speech/`). 10% of tracks (35% for the set opener; a quiet-opening prelude joins the speech sections, so the night can open on the voice over ambience — with late entry once the file decodes) are **speech tracks**: they carry no vox/spoken sample at all (no chops, shots, scratches or acapella throws — the speech owns the voice slot). One long-form speech plays through the breakdown plus one other per-song section (intro/groove/peak II/outro), heavily effected: highpass 220 Hz, a lowpass whose cutoff (center 900–2000 Hz) rides a slow LFO (0.05–0.14 Hz, depth 55–90%), sends of 0.45–0.7 into the ping-pong dub delay and 0.35–0.65 into the hall, dry at 34% through the pump. Each section continues the speech where the last left off — one narrative across the track. Files are huge, so the cache keeps only the current pick. Its own SPEECH mixer channel.

**Breaks** (`samples/breaks/`). Five styles use the crate. Source BPM from the filename else estimated from duration, then **folded toward the track tempo** (halved/doubled until within ×1.45) so a 67 BPM break under 172 BPM dnb plays as its half-time double. Sliced per 16th, resequenced by a per-bar **chop map**: `roller` (dnb — straight, 2–3 swaps 35% of bars, 5 on fill bars), `straight` (big beat — one stutter on 50% of fill bars only), `shuffle` (garage — steps ≡3 mod 4 drop out with p=0.4: literal holes), `micro` (IDM — 4–8 operations every bar), `rave` (hardcore — slice roll on the phrase turn). Highpassed at 110 Hz (the synthesized kick and sub own the low end), gated by the kick mask, level per style (dnb 50%, garage 30%).

**Kits** (`samples/kits/`). The manifest maps kit names to role pools: kick, snare, hat, oh, clap, perc, crash, sub808. Each track picks one kit and one file per role (seeded). Every one-shot is peak-normalized once at decode (first second, cap ×3) and scaled by a per-role target matched to the synth voice it stands in for (hat 0.32, oh 0.34, perc 0.35, clap 0.42, snare 0.5), so hot-mastered packs land in the same loudness class as the synthesized kit. Per-track `kitMode`: **layer** (samples at 45% under the synth drums) or **replace** (samples swap out hats/claps/snares/perc; the kick is always layered at 50% instead — highpassed at 110 Hz and gated to a 30 ms hold + ~150 ms decay, so long 808-style pitch glides contribute only their knock while the synthesized body and sub stay ours). **crash** fires only at drops/peak entries (full 5 s ring). **sub808** is pitch-detected once by autocorrelation (post-attack 8k window, best lag 27.5–220 Hz) and repitched to the track's root (nearest octave, shift folded to ±6 semitones); at drops in footwork/dubstep/IDM/electro breaks (p=0.8 per track) it replaces the synth impact.

**Granular pad.** The track's own ambience sample ground into 7 grains per bar (4 in eco), 0.3–0.8 s each, rate from {0.5, 0.75, 1}, every grain rung through a Q-14 bandpass tuned to a chord tone (root +{0,3,7,12,15}, +12 with p=0.3) — any field recording comes out key-locked. Only in sparse sections (intro/breakdown/outro/prelude/interlude); 60% of dub/ambient tracks, 35% IDM, 12% elsewhere, always on interludes.

---

**Tagged ambience.** The ambience manifest may map filenames to tags (`{"files":{"name.wav":["nature"]}}`; a plain array still works, untagged = free pick). Genre regexes choose the wing's preferred tags — night bus/garage/dubstep → urban+dark, the organic wing → nature, raster/IDM/braindance → weird+dark, the hard wing → dark, ambient/dub/minimal → dark+nature; no match → free pick. Tag-filtered picks draw from per-tag-set shuffle bags (full coverage, no repeats within a cycle); pools smaller than 2 fall back to the whole crate.

**Hat/perc space (v1.165).** Hats gained a send into the per-deck perc FX bus (room convolver + beat-synced dark ping-pong): closed .03–.08, open .10–.25, per track. All perc-space amounts (hat sends + the pfx room/slap draw) scale by a per-style weight `fxW` (pop ambient 2.4, dub/ambient 2.2, night bus/hypnotic 2.0, hypnagogic 1.8, deep minimal/gqom/garage 1.6, jersey/bassline 1.5, filter/afro/amapiano 1.4, psy 1.3 with a fixed 1/8-triplet delay division, soul 1.3, big room 1.2, rominimal .9, micro house .7, minimal 909 .6, raster 0; caps rev/dly .5, sendC .35, sendO .6; wet wings draw longer dlBeats [.75,.75,1,1.5]). ACCENT ECHO: every perc send passes a per-hit gain — 1.4 when the pre-fader velocity ≥ .62, .5 below — so only accented hits bloom. AUTO-PAN: perc/prc2/prc3 carry per-track `panR` (.02–.06 Hz), `panD` (.1–.25), `panPh`; each hit is placed at the LFO's current drift around its seat. The Traumer micro-ghosts now route through the bus too (their tiny velocities keep them nearly dry via the accent gain). Hats stay dry under ECO.

**Overdrive as drama (v1.168).** Each deck chain gained a parked DRIVE STAGE between the per-track crush and tilt: a fixed tanh(2.6) shaper (2× oversampled; tanh(5) until v1.210) on a wet/dry gain pair — curves can't be automated, gains can, so all overdrive moves are sample-accurately schedulable and render-safe. Users: **drive throw** (gesture pool; wet .45/dry .7 for 2 bars), **drive ride** (LIVE JAM pool; wet .38/dry .8 over 1.2 beats, held 8 beats), **BURNOUT** (blend move at 6%; outgoing wet ≈ .7p capped .55, dry falling to .55 — kick discipline active), **drive build** (hard wing at 20%; wet→.5/dry→.65 over the last 4 bars, snapped clean ON the drop in 12 ms). All levels dialled back in v1.210 (blend gain ~1.9x → ~1.5x at mid level). The stage is reset dry in applyMfx and at handover. mfxRide now accepts odds and diffuses to hard techno/EBM/dark electro (.2) and rubber techno (.15).

## 6. Signal chain & FX

**Pump amount (v1.209).** `duck()` now applies `floor = 1 − (1 − styleDepth)·state.pumpAmt` (default .8, slider 0–150% in the Master bus panel, saved in the resume snapshot) and shortens the recovery slightly at low amounts. Per-style depth remains the character; this is how much of it reaches the bus. Verified: at 100% every style reproduces its original floor exactly, at 80% house .32→.46 and the trance gasp .15→.32, at 0% no ducking.

**Per deck:** two buses — `dry` (drums) and `pump` (bass/chords/open hats/beds, **sidechain-ducked** to 32% in 15 ms, recovering in 240 ms on every kick) → deck lowpass (DJ filter) → deck highpass (DJ filter) → crossfade gain → **3-band isolators** (low <200 Hz / mid / high >2.5 kHz kill gains) → auto-gain trim → **per-song master FX**: character compressor (threshold −6 to −12 dB, ratio 1.8–3.5:1, attack 9 ms, release 220 ms) → soft tanh saturation (persona-tempered) → optional bitcrush (12 down to 6 bits) → tilt shelf ±4 dB at 3.2 kHz → wow/flutter (0.9–2.3 Hz LFO on a 6 ms delay — this same delay line stretched to 500 ms IS the rewind/slam spinback) → master. A generated vinyl-crackle bed (dark hiss + sparse pops) injects pre-fader per song.

**Per-deck sends:** chord dub delay (ping-pong at 1.5 beats, 55% feedback through a 2.4 kHz dark loop = dub haze), chord hall (4.5 s IR, 28% return), both into a per-track chord-bus lowpass that **sweeps exponentially ±1.8 octaves** on a 10–30 s per-song sine with breathing resonance; arp ping-pong delay; perc room + slap; the rumble bus.

**Master chain:** decks → dry ∥ reverb (3.2 s IR, slider crossfades dry→drenched, sitting BEFORE the filters so sweeps shape the tail) → master HP → master LP → beat-synced stutter gate (square LFO at 1/2/4× beat) → saturator (drive 0.8–2.4, compensated) → character compressor (threshold −8 to −30 dB, ratio 1.5–8:1, auto-makeup) → master gain → **9-band graphic EQ** (60/120/250/500 Hz, 1/2/4/8/12 kHz; ±9 dB; shelves on the outer bands, peaking Q 1.1 between — the last user-touchable stage, in the Master bus panel) → **fixed IMC-style mastering chain** (no user parameters, modelled on the portable instant-mastering boxes: +1.5 dB low shelf @ 90 Hz, +1.2 dB high shelf @ 12 kHz, VCA glue compressor at 2:1 / −14 dB / 30 ms attack / 150 ms release with +1.7 dB makeup, a DC-corrected asymmetric tanh "transformer" stage for gentle even harmonics, a 5 Hz DC blocker, and a 4×-oversampled soft-clip output — knee at 0.75, slight drive in, peaks never exceed ~0.97) → destination. Stereo analysers and all recording taps sit after the chain, so displays and recordings reflect the mastered output. A tempo-synced dotted-8th ping-pong echo taps post-filter.

**Stereo staging.** Every delay is ping-pong. Hats cycle positions, ghost hats flip sides, perc voices own per-song positions (±0.45), ensemble/organ/piano pan their voices, lead drifts. Kick, bass, rumble stay mono-centered.

**Transition FX at section boundaries** (amounts per-song, halved for rolling arrangements): riser (noise through a bandpass sweeping 500 Hz→7 kHz over the last 2 bars, cut dead at the drop), reverse cymbal (noise swell, HP 2.6→7.5 kHz, over the bar before a peak, dead cut on the one), impact (70→30 Hz sine boom + darkening noise splash) or the keyed 808, sampled crash, plus an extra sidechain duck and a crowd pulse.

**Eco mode.** Halves unison voices, skips detune-drift LFOs and noise breath, mutes hall convolvers, half-rate visuals — no note changes.

---

## 7. The DJ (orchestration)

**Energy arc.** `energy = clamp(round(5.5 + 2.4·sin(min/4.5) + 1.2·sin(min/1.7+2)), 3, 9)` over set time, or the user's manual pin. The **crowd model** feeds back: an invisible crowd drifts 5%/bar toward `40 + 5·sectionEnergy (+6 peak, −4 breakdown)`, spiked by events (drop +4, rewind +8, slam +7, double drop +10, chapter jump +5, guest/acapella +3) that halve each bar; below 42 the arc eases −1, above 88 it pushes +1. Styles with `eCap` (ambient techno: 6) clamp their commissions.

**B2B hands.** The three residents (and one-night guests) differ in DJ behavior as well as sound world, via a per-persona `dj` habit vector: **blend** scales `blendLenFor` (KASKO 0.6 — cuts short; VELDT 1.5 — long patient rides; MIRA 1.0; clamped 8–48 bars, the wizard 8-bar cap still wins), **gest** scales mid-track gesture odds (KASKO 1.7, VELDT 0.55), **rewind** scales the bar-18 rewind draw (KASKO 1.8, VELDT 0.4), and **jam** scales the per-track LIVE JAM chance at compose time (persona is part of the track code, so replays stay exact). Guests roll random habits (blend 0.6–1.6, gest 0.5–1.9, jam 0.6–1.8, rewind 0.4–2.0). Handover log lines name the habit; the persona card shows it.

**Camelot journey.** With p=0.10 per commission (after 4 played tracks, never while closing), the DJ plans a 3–4 hop route in one direction around the wheel, announces "key journey: X minor → Y minor over the next N tracks," then every commission steps exactly one hop in that direction until the counter runs out (arrival announced with the key actually reached — gear changes may shift the ground). While a journey is active it owns the key: the random ±1 walk and the +2 energy lift are suppressed.

**Commissioning** (36 bars before the current track ends; `<=` so short bridges can't skip it). The brief: style from the walk; key ±1 on the **Camelot wheel** — or +2 (the "energy lift") with p=0.15 at energy ≥7; tempo pulled toward the style's home band at max 3 BPM per step (6 across chapter jumps) **unless the gap exceeds 14 BPM, in which case the commission lands directly inside the target band** and the transition becomes a slam; energy from the arc; ~50% a two-style blend. Global tempo bounds 108–176. Two candidates composed, better one kept. Because the DJ writes the brief, it never analyzes audio — BPM, key, phrase boundaries and cue regions are known by construction.

**Constraint validation** before anything ships: four-floor kick repaired to `0,4,8,12`, bass evicted from step 0 (unless a bass rule owns the line), open-hat spacing enforced.

**The arrangement grammars.** Five section forms (masks control kick/hats/open/claps/perc/bass/chords per section):
*standard* (~136 bars: intro 16 → groove 16–20 → build 16 → peak 20–28 → breakdown 16 → peak II 20–28 → outro 16), *rolling* (dub/ambient: chords from bar one, kick never leaves, shallow valleys), *epic* (trance: 24-bar build, E+2 peaks, 20-bar beatless breakdown), *punchy* (electro/acid/footwork: half-length sections, ~76 bars), *drop* (dnb: 16-bar kickless intro straight into a 32-bar full-energy drop, an 8-bar switch, second drop, breakdown, one last ride). And *strip* (minimal 909): no arc — 14–18 phrases of 8 bars where exactly one element enters or leaves per phrase (additive for the first five, then a walk biased 70% toward stripping when ≥4 elements are on and adding when ≤2; only elements with content participate, and the 909 ride is muted by its own lane — the "o" element — so the loudest constant voice takes part), a 70%-likely mid-track "dub" phrase that pulls the kick, and a stripped final phrase; the voice budget (max 4 optional voices, seeded strip order) enforces the minimalism, echo throws supply the drama. Plus the *interlude* (52 bars: 16 beatless + 24 with perc/bass + 12-bar re-entry with kick) and the *prelude* (70% of set openers: 16 bars of ambience and a spoken phrase before the first kick — skipped at bar 5 if no ambience ever loaded).

**The cue (v1.169 as section evolution, v1.227 as the cue).** Long sections self-vary, and the whole band answers the same moment. Once a groove-family section (groove/verse/jam/peak*) passes bar 16, each 8-bar window draws ONE cue from {rest ×3, lift ×2, drive, turn, strip, open, float}, seeded `mulberry32((seed^0xE0E0)+sectionStart·131+window)` — render-safe (no timers). `CUE[kind]` names the answer for each lane and `d.cue` is `{win,sec,kind,vel,pan}` merged with it; every consumer reads `d.cue.<lane>`:

| cue | bass | hats | perc | chords | low tom |
| --- | --- | --- | --- | --- | --- |
| lift | octave (+12) | ghosts (2nd ghost hat at (ghostStep+7)%16) | shaker | inv | ×1.18 |
| drive | octave | ghosts | shaker | pluck | ×1.25 |
| turn | — | shift (hatLean read at (s+2)%16) | shaker | rot | ×1 |
| strip | — | half (odd 16ths skipped) | — | thin | 0 (silent) |
| open | — | half | — | bright | 0 |
| float | — | half | — | echo | 0 |

Chord answers: **inv** = first inversion (lowest note +12); **rot** = stab pattern displaced one 8th ((s+14)%16 lookup); **pluck** = envelope forced to pluck at 0.7× length; **thin** = stabs where (s>>1)&1 rest; **bright** = chord-bus cutoff ×1.7; **echo** = a quiet pluck double one 8th behind (v ×.36, cut ×.8). Harmony plans, gear change and voice-leading apply before the cue answer, so they compose. The wizard RIFF and the dub SKANK ignore the chord answer (repetition is their identity). Exempt sections: intros, breakdowns, outros, interludes, the closer. While a non-rest cue is active the DJ's mid-track gesture odds run ×1.6. Cues are logged once per new draw ("THE BAND TURNS").

Measured over 40 cue windows (per-bar event density): rest 1.77 tom / 9.07 hat / 0.70 chord / 7.01 perc; lift 1.82 / 10.44 / 1.10 / 15.57; strip 0.00 / 7.59 / 0.22 / 5.72; float 0.00 / 7.22 / 1.31 / 9.47 — the lanes move together, not independently.

**Chord evolution (v1.170, folded into the cue at v1.227).** Was a parallel lane on its own clock (absolute bar, seed `^0xC0DE`), drawing independently of section evolution. Merged into the cue table above: the same six chord moves survive, but as answers to a shared decision rather than as private dice.

**Isolator crossovers (v1.307).** 4th-order Linkwitz-Riley at 200 Hz and 2.5 kHz. `BQ = 20*log10(1/sqrt(2))` = **-3.0103**, because the Web Audio spec computes lowpass and highpass from `alpha = sin(w0)/(2*10^(Q/20))` — the Q attribute on those two types is a dB figure, not a linear Q. Setting it to 0.7071 gave linear Q 1.0848 and a +7.43 dB in-phase sum at both corners from v1.276 to v1.306. `tests/g-isolator-sum.js` asserts the three bands sum flat (0.07 dB worst case) and reads the constants out of the source, so the regression cannot recur silently. The same unit applies to the BS.1770 meter's stage-2 high-pass.

**Voicing reconciliation (v1.307).** Every member of a drawn voicing is mapped to the nearest pitch class present in `SCALE`, ties resolving downward, with the root and fifth pinned and third-less identity voicings (sus, the phrygian b2, the gqom tritone) left alone. It replaced three fixed substitutions that assumed an ionian seventh. Reconciliation happens at the pitch the chord actually sounds, so `chReg` offsets that are not octaves — dub techno and ambient techno are at -5 — are accounted for. Chord tones outside the track's own scale: 0.35%, on 1.0% of tracks, all of it the two deliberate tritone clusters.

**Track codes: TC4 (v1.313).** `TC4:<seed36>.<style#>.<camelot>.<bpm>.<energy>.<persona#>.<mixB>.<mixW>.<flags>.<wvStamp>.<motif>` — flags are 1 interlude, 2 nightQuote, 4 speechBoost; `motif` is four base36 digits (note+12), written only when the track quotes the night's motif. TC2 and TC1 still parse; a legacy code that quotes a motif it cannot name is returned with `motifMissing` so the caller can say so. `wvStamp` (WV_ALGO 4) is FNV-1a over the corpus DATA — onset probabilities, velocity contours, every top pattern and its count, rounded to 4 decimals — not merely its shape.

TC4 (v1.313) carries the same eleven fields in the same order and with the same meanings. What changed is the engine behind them: making composition corpus-independent (item 51) moved the bass writer, the stab velocities and the three couplings onto their own PRNG streams, which re-rolls every seed exactly once. A TC1/TC2/TC3 code still parses and still composes a good track with the same style, key, tempo, energy, persona and blend — it is a different take, and the app says so on every replay path rather than quietly playing something else.

**Corpus independence (v1.313, forked streams).** v1.279 forked the corpus DRAWS (`rw = seed ^ 0x57415601`) so a missing table could not shift the main stream. That was half of it: the bass writer writes into the holes the kick leaves, the stab velocities are drawn once per stab, and three couplings (the groove contract, the low tom, the stab answer) read the drawn patterns — so the NUMBER of `r()` calls still depended on the corpus, and everything drawn afterwards diverged. Measured over 1,200 seeds with the tables and without: the voice patch differed on **424** tracks, the groove on **410**, the harmony plan on **346**, the title and artist on ~**390**. The bass writer now draws from `rb = seed ^ 0x42415353` and the couplings and stab velocities from `rc = seed ^ 0x434F5550`; instrumented at six checkpoints through composition, the two runs are call-for-call identical, and all four divergences are 0. What still differs is the drum patterns and the four things computed FROM them — the auto-gain, the stab steps, the chord send level and the couplings — which is the corpus doing its job.

**Closing the night (v1.306).** One `closingPlan(cur)`, used by both the CLOSE button and `commissionCloser()`: key from `camelotOut`, tempo `outgoing − 3` clamped into the user's window and never above the outgoing tempo, and the style chosen from `CLOSER_STYLES` as the one whose band reaches that tempo. When none can, the tempo is kept and the nearest style's band is bent, announced in the DJ log.

**Recording (v1.306).** Stopping is a draining phase: detach the tap, finish every queued write, patch the header, close, then report. `closing` gates the producer only. The queue is bounded at 64 MB and refusals are counted and reported; a rejected write is recorded on the recorder and announced rather than swallowed.

**Accessibility (v1.306).** The styled dropdowns implement the ARIA combobox/listbox pattern with arrow keys, Home/End, PageUp/Down, type-ahead, Enter, Escape and `aria-activedescendant`; the native select remains the source of truth underneath. Faders take their accessible name from their row label, M/S buttons carry `aria-pressed`, and the help modal is a focus-managing dialog.

**The arp (v1.304).** Tone: oscillator type per track, plus a second oscillator on 45% (own waveform; sub-octave / octave / fifth / detuned unison), filter 66% lowpass / 23% bandpass / 11% highpass with the per-song 10-30 s sweep driving it (inverted for a highpass), attack 3-48 ms, a gentle tanh on 37%. Sequence: the four directions (up/down/updown/random) over chord tones or a FOLKRUN walk, plus a shape on 40% (converge / diverge / pinky / octJump), a rest mask on 44% (4/8/16 steps, 55-95% density), an accent contour on 50%, ratchets on 24% and an octave lift every 2 or 4 cycles on 30%. All of it is drawn from a forked PRNG so it cannot shift the main sequence. 2,273 distinct patch-and-shape combinations, against 12 before.

**The ensemble stack (v1.303).** Per note: one CENTRE voice at the true pitch, panned to the note's own seat, at 1.4x the level of one outer voice (1.2x in eco), plus the four detuned voices (-1.3/-0.45/+0.45/+1.3 x (det+6) cents, panned -0.7/-0.25/+0.25/+0.7). 26% of the stack's energy sits at the true pitch. The centre voice drifts on its own pooled LFO (0.14-0.36 Hz, 1.8 cents) against the outer voices' three pooled LFOs (0.4-1.6 Hz, 2.5 cents), and sags -2 cents over the note against their -4. The drive input is renormalised by the summed voice weight so adding the centre voice changed the spectrum and not the loudness or the saturation.

**The pad never doubles the chords (v1.302).** Three rules, applied at compose time: the pad's engine must differ in FAMILY from the chord voice's (saw / key / lofi, with `pluckstr` compared as the `felt` it is substituted with) whether the chord lane is sustained or a stab; the pad's note set is built as `playPadChord` will build it and dropped an octave if it comes out identical to the voicing it will sound against; and the chord cloud sustains the track's own chord voice rather than a hard-coded ensemble, so it falls inside the same guard. The pad's two wet sends -- its own ping-pong, and its send into the SHARED chord hall -- are scaled per track, hardest against a sustained chord lane, because two sustained voices on one harmony into one tail read as one loud voice rather than two. Measured over 261 tracks carrying both: same family 0%, identical notes 0%; the 8.4% sharing pitch classes are the intended bed-under-a-chord.

**Night themes (v1.301).** Seven, covering all 53 styles between them. `warehouse` and `rave` are hand-curated and cut across the night; `doors`, `building`, `peak`, `afterhours` and `sunrise` ARE the five phase pools, read directly (sliced at load), so the hour called sunrise and the theme called sunrise play the same music by construction. The selector's options are generated from `THEMES`, each carrying its own style count. A theme gates `themeOk()`, which gates the walk, the chapter jump and the blend partner pool; requests still override it.

**Per-style weight tables (v1.300).** Five of the eight genre-keyed tables -- `ilWT` (groove contract), `fxWT` (perc space), `tomWT` (low tom), `padWT` (pad odds) and `TURN_W` (phrase turnaround) -- carry an entry for every one of the 53 styles; their defaults remain only as the fallback for a 54th. The other three, `brkWT` (broken exception), `modW` (modular lane) and `gearW` (gear change), default to zero and are OPT-IN registers: a style absent from them has declared it does not do that thing. The completed values were derived from the median of each style's adjacency neighbours and hand-corrected.

**The harmony wing (v1.299).** Each profile declares `hWing`: **epic** (filter house, trance, rave hardcore, emotive breaks, progressive rave, progressive house, uplifting trance, festival EDM) unlocks the four-chord loop; **dark** (acid, IDM, hard techno, dubstep 140, drum & bass, psytrance, wizard techno, dark electro, drill n bass, gqom, rubber techno, EBM) narrows the two-chord swing's alternate to iv and v, no bVI/bVII lift; **atmos** (dub techno, ambient techno) forces the swing plan and a pedal. The other 31 styles declare no wing and use the full pool. It replaced three hand-maintained lists inside `composeTrackRaw`, and it is a FIELD rather than a derivation from `arr` because filter house is `arr:"standard"` and belongs to the epic harmony -- the arrangement arc and the chord plan are different questions. A blend reads it from the dominant side.

**Density lives on the profile (v1.299).** `arp`, `snare` and `hclap` are stated once, in the profile literal. The 43-entry table that used to `Object.assign` over them after declaration is gone; the profile is the source.

**One register of channels (v1.298).** `MIX` is the single list: `initMeters`, the per-row VUs and the folded meter strip all read `Object.keys(MIX)`, and the strip is generated from the fader rows in their own order, so a new channel is one MIX key plus one `<div class="mixrow">` and everything else follows.

**Safe handler binding (v1.298).** The fifty-four top-level handler assignments read `EL("#id")`, which returns the element or an inert stand-in that warns once and records the selector in `MISSING_EL`; a renamed id costs its own control and nothing else. `$()` is unchanged and still returns null.

**Blends and weight tables on the DOMINANT side (v1.297).** A two-style commission keeps the commissioned name (`genre`) for the code, the crate and the history, but every genre-keyed weight table -- break odds, interlock, low tom, pad, perc FX, modular, gear change, corpus family, the three harmony wings, the phrase turnaround and the ambient bed -- reads `tGenre`, the side `blendStyles` actually took the profile from (`w<=.5` keeps the commissioned side). `tGenre` is derivable from style + mix, so track codes replay unchanged. The `validateTrack` style invariants are judged on it too.

**Ambient bed preference (v1.297).** `AMB_PREF` is an explicit style-to-tags map (`urban`/`nature`/`weird`/`dark`), one line per style: 43 styles prefer a bed, 10 draw unfiltered from the whole library. It replaced five ordered regexes that matched three names which are not styles and two which they did not mean.

**The resume snapshot (v1.296).** `saveNight()` writes every setting the operator can touch, not just some of them: set time, history (last 400), played count, the playing track's code, style, persona, gain bias, crowd, arc mode + value, variance, tempo window, pump, night motif, interlude flag — and, since v1.296, the THEME (by name), the live trim, the jam rate, the jam toggle, vinyl night and the three FOREGROUND switches. Every one of them is written back to its control on resume, so no button can read one thing while the engine does another. Favourites are deliberately NOT in it: they live in `endless-favs` under their own key, which is why a star survives the night being closed.

**VARIANCE (v1.198).** `state.variance` (0–2, slider 0–200%, default 1, saved in the resume snapshot) shapes set-level programming only — composer draws untouched, codes replay identically. Above 1: **style memory** `styleCooled(n) = 1 − (V−1)·0.8·(1 − dt/1200)` weights every neighbor-drift and chapter-jump pick (fresh visit at V=2 weighs 0.2, warm after 20 min); stay odds ×(1−.6(V−1)); jump interval 1800·(1−.6(V−1)) s; blend odds .5→≤.85 with secondary weight up to .5; +2 lift ×(1+.8(V−1)); journey p=.1·V; persona length ×(1−.35(V−1)), guest ≤.4; arc amplitude ×(1+.35(V−1)) and speed ×(1+.3(V−1)); **novelty-seeking curation** with p=(V−1): keep the candidate with the larger fingerprint distance (bass model, chord engine, snare/arp/lead/breaks presence) from `state.lastFp`. Below 1 all formulas invert toward dwelling (stay ×(1+.8(1−V)), jumps up to ~75 min) — the tunnel. Measured on the walk: same-style repeat 44% → 18% at V=2. Also v1.197: visibilitychange resumes only system suspensions (transport.running gate) and flushes stale VU holds. **The stand-down (v1.295)** is separate from the cooling and does not depend on the dial: a style that fails to compose three times running is written to `state.badStyles[style] = NOW() + 1200` and excluded outright from the walk and the blend pool by `walkOk` = `themeOk && !stoodDown`, dropped wholesale if it would ever leave the walk with nothing reachable.

### Transition rules (evaluated once per bar on the primary deck)

**Kick discipline (v1.164).** Under plain, loop-roll and hp-bleed-out blends, the low band (<200 Hz, the per-deck isolator's gLow) ignores the long crossfade: the incoming deck's lows are held at zero for the entire first half, then at the midpoint both decks trade low ends with a ~120 ms time constant (≈ a beat). Mids and highs keep the full-length equal-power fade. bassSwap and hiTrade already steer gLow themselves, the wizard cut trades everything at once, and lpIn/hpIn govern their spectrum by filter — all untouched.

The decision cascade at commission completion:

1. **ΔBPM > +14, or below −24 → SLAM** (the halftime door — upward jumps and huge drops). **ΔBPM −15 to −24 → RIDE-DOWN**: no slam; the track queues normally and the pre-match walks the outgoing tempo down in 1-BPM steps per bar over its final bars, landing a normal blend at the new tempo. Two bars before the end: the outgoing's flutter delay stretches to 500 ms (tape spin-down), a reverse cymbal rides it, the deck fades. At track end: transport jumps cold to the new tempo, the incoming starts **at bar 16 (the groove), full volume**. Safeties: an early-dying outgoing promotes the queued slam; the watchdog adopts track tempo on rescue.
2. **Chapter jump, |ΔBPM| ≥ 3, or four-floor ↔ broken grid change → BESPOKE BRIDGE** — skipped entirely for user requests (the floor asked now; the requested track blends or slams straight in). A 56-bar drums-only track (no bass/chords/melody) in the incoming key and style at the midpoint tempo, sculpted rather than static: sparse opening (16 bars, kick+hats) → build (8, open hats + perc, riser/fill boundaries fire) → full (16, claps join) → strip-down (16) under the incoming blend. Station ID at bar 4, possibly a dub siren at bar 10.
3. **Both ≥ 138 BPM, p=0.18 → DOUBLE DROP.** At 8 bars remaining the incoming enters directly **at its first peak bar** at full level; both tracks run the outgoing's last 8 bars together; the outgoing dies at the phrase end; the incoming is already primary.
4. **Otherwise → THE BLEND** — preceded by the **pre-match**: once the next track is queued (and not a slam/double drop), the transport walks toward its tempo in 1-BPM steps per bar over the outgoing track's final bars, starting `blendLen + |ΔBPM|` bars from the end. Most blends therefore begin already beat-matched and get the full overlap; the adaptive length is judged on the LIVE transport gap: `32 − round(|ΔBPM|·2.5)` bars, clamped to 12–32 — matched tempos get the full 64-beat overlap, an 8 BPM gap blends in 12 bars, and blends under 24 bars ramp the beatmatch at more than double speed (4.5%/tick vs 2%). Phrase-aligned equal-power crossfade (cos/sin), and always the EQ-style low-end handover (the outgoing's lowpass closes from 18 kHz to 260 Hz across the back half). On top, a **transition move** drawn per blend: bass swap at the midpoint phrase (p=.22), highs-trade-early-lows-late (.10), highpass bleed-out on the outgoing to ~1.2 kHz (.08), lowpass unfold on the incoming with a p² curve (.08), incoming radio-thin dropping its lows past the midpoint (.08), plain blend (.44).

**The hands grid (v1.199–v1.200).** Both hand layers fire only at `bar % 8 === 0` — the phrase downbeat — including bars that open a section (the v1.200 exclusion was dropped in v1.201 by request). Live-jam rides previously fired at `bar % 4 === 2` (off-phrase); their probability doubled (capped .9) to keep the same felt density with half the opportunities. `d.handsBar` claims a bar for a ride so a gesture can't stack on it (both automate the deck lowpass). Phrase boundaries remain reserved for track-owned production (risers, fills, impacts).

**Mid-track gestures** (bar ≡ 4 mod 8, p=0.09, only >8 bars in and >24 remaining): echo throw (master ping-pong open for 2 bars), deep filter dip (to 350 Hz with Q 2.2 over 3 bars, release over 3), two-beat hat choke, or — when the track carries a vocal — the **scratch** (forward strokes with rate dips 1.7→0.07, 6–9 strokes over 2 beats, chopped by a gain gate, highpassed at 300 Hz).

**The rewind** (bar 18 of a fresh track, p=0.05, never on bridges/closers): spinback via the flutter delay, a two-beat breath of silence, the track drops again at bar 16.

**Acapella throw**: two bars into a primary-deck breakdown, p=0.35, a DIFFERENT key-matched vocal (never the track's own) over the instrumental.

**Beatless interlude**: once per set, after ≥6 tracks, when the arc energy ≤5, p=0.12 per commission — current tempo (never a slam), no bridge in front of it, granular pad forced on.

**B2B personas.** Three residents rotate every 3–5 tracks — UNIT MIRA (909 kit, kick 140–168 Hz, motif [1-♭7-5-4]), KASKO (hard-tuned, 152–180 Hz, sat bias 1.15, ensemble leaning), VELDT (soft deep kit, 130–152 Hz, rhodes leaning, dark tilt) — each with its own motif bank, hat brightness, chord leaning and FX temperament. 15% of handovers bring a procedurally generated one-night guest.

**Requests** act immediately: the first request shelves any planned successor, orphans in-flight commissions, and shortens the playing track; later requests queue in order. **Close the night** composes the closer synchronously: an ambient-leaning finale at reduced tempo, energy 2, doubled outro; the master fades over its last 6 bars and the transport stops. **Watchdog**: every second, if both decks are silent while the set should run, it drops the queued track cold or forces an emergency commission.

---

**The broken cut (v1.212).** `brokenOn` is drawn per track for four-floor styles from `brkWT` (tech house/micro house/rominimal/lo-fi .1, deep minimal .09, filter/afro/soul .08, acid .07, big room/hard techno/robot pop/EBM .06, minimal 909/progressive rave .05, hypnotic .04; every other style 0, including all of trance, psytrance, festival, dub techno and ambient — genre law). On a hit the kick is redrawn from a pool that displaces ONLY the fourth beat — [0,4,8,14], [0,4,8,13], [0,4,8,11], [0,4,8,10], [0,4,8] (dropped) or [0,4,8,12,15] (doubled) — and 55% also set `brokenEvery2`, playing a straight [0,4,8,12] on even bars so the figure spans two measures (v1.218; the original pool allowed [0,5,10]-style patterns that read as a genre change). The four-floor validator repair is skipped, `tr.fourFloor` still reports true (the pulse is intact, so the track blends normally), and the low tom keeps half its usual odds. Measured: tech house 9%, micro house 12%, hard techno 5%, genre-law styles 0%; replay-exact from the track code.

## 8. Hard rules (the baked-in laws)

1. Rumble never exceeds 4.5% of full scale (6.5% hard techno, 5% wizard techno — raised twice by request from the original 2%). The fader shapes character below the cap.
2. Minor harmony only — except filter house's relative-major pivot — and the chord, the scale and the printed key always agree (v1.277).
3. Acid always runs a 303; electro breaks (the big-beat family) never does. Bass models come only from the style's declared pool.
4. Sample layers are silent when their folders are empty. No synthesis stand-ins, ever.
5. Harmony is a plan, not a progression: most tracks hold one chord; the rest use exactly one diatonic device (swing / breakdown shift / epic loop / phrase-end lift). Only the gear change leaves the key — and it rewrites the manifest so the next commission mixes out of the shifted key.
6. The lead never plays during a vocal or spoken sample; vox and spoken never sound together (4.2 s exclusion).
7. The synthesized kick and sub own the low end: breaks are highpassed at 110 Hz, sampled kicks only layer (never replace), the outgoing deck always surrenders its lows in a blend.
8. Four-floor styles get exactly `0,4,8,12` — repaired if violated, *unless* the track drew the licensed BROKEN CUT (v1.212). Bass stays off the one. Open hats keep ≥2 steps apart.
9. Tempo travels 108–176 BPM at ≤3 BPM per handover (6 on jumps); anything wider than 14 BPM is slammed, never blended.
10. Keys move ±1 Camelot (or the rare +2 lift) — harmonic mixing is never violated, even by acapella throws (key-matched, distance ≤1).
11. User requests always win: over the walk, over themes, over in-flight commissions.
12. The same seed always yields the same track.

---

**v1.171 additions.** **Radio edit**: `?edit=<trackCode>` (or the SINGLE button by the CODE box) renders one track as a standalone WAV: `spec.edit` replaces the arrangement with intro 8 / groove 24 / build 8 / peak 24 / breakdown 8 / peak II 24 / outro 16 (112 bars ≈ 3.5 min), borrowing the track's own section objects by name (chorus/verse fallbacks for song form) so masks and energies survive; commissioning and the watchdog are disabled; file: `endless-radio-edit-<seed36>.wav`. **Bass answer diffusion**: styles without a bass rule draw bar-B at `bassAns` (default .28; dub .12, ambient .1, minimal 909/raster 0), same rest/move recipe as micro house, bassAlt "4bar". **FOLKRUN**: a reels-only corpus table (4,765 notes, 94 contexts, ~2.5 KB) embedded beside FOLKMEL; ~35% of drawn arps replace their chord-tone seq with a 16-step seeded walk mapped through the style's scale (register cr+12..+34). **Floor requests**: in the crowd block, ≥10 min apart, crowd<44 → wants a harder adjacent style, crowd>86 → wants the current style again (15 min validity); nextStyle honors fresh floor wants at 60% after user requests, logged "the DJ reads the room".

**Night review (v1.172).** When the closer finishes ("set closed"), `nightReview()` compiles the set history into a markdown file and downloads it (`endless-night-review-<date>.md`), skipped in renders. The numbers: track count + duration, style visit counts (top 3), BPM span, keys visited, style-move count and longest single-style run, the energy-peak track with its clock position, the floor's best moment (`state.crowdMax`/`crowdMaxAt`, tracked in the crowd model), starred tracks. The prose: two paragraphs assembled from fact slots plus phrase pools (openers/arcs/closers picked at random) in a house-journalist voice.

**Resume the night (v1.173).** Every ~10 s (uiFrame%600, skipped in renders) a snapshot goes to localStorage `endless-night`: set-clock seconds, history (last 400), played count, the primary deck's track code, curStyle, persona rotation, learned gainBias, crowd, arc pin, night motif, interlude flag. On load, a fresh snapshot (<24 h, non-empty history) reveals RESUME LAST NIGHT on the start overlay: `start()` restores the clock offset (night phases stay honest), history/persona/walk/bias, recomposes the interrupted track from its code (restarting at its top — mid-bar state is not restorable) and skips the prelude. START THE SET or closing the night properly clears the snapshot.

**Background playback + external review fixes (v1.184-v1.185).** v1.184: on iOS-family devices (LITE) the master routes through a MediaStream into a hidden `<audio>` element instead of the WebAudio destination — the system treats the page as media playback, so audio survives screen-off, with a Media Session lock-screen card (title/artist follow the live deck, play/pause wired) and `navigator.audioSession.type="playback"`; the scheduler lookahead widens 0.14 s -> 2.4 s while `document.hidden`, and a visibilitychange handler re-arms context/element cleanly. v1.185 (external review, all verified before fixing): unTap now disconnects `imcOut` (was `master` — every recording leaked a live ScriptProcessor) with isolated try/catch per teardown; Opus recording pushes chunks through a closure so the final `dataavailable` after `stop()` lands (short recordings were 0 bytes) and picks a supported mime (`webm;codecs=opus` -> `webm` -> `mp4`), naming the file `.m4a` and logging AAC on Safari; recording is refused during offline renders; favorites rendering HTML-escapes all imported fields (stored-XSS via crafted favorites JSON closed); the five canvases size through `sizeCv` (assign-on-change only — no per-frame backing-store reallocation); the MIDI clock is a due-tick pump woken by both its own setTimeout and the worker-driven transport tick, so background tabs keep hardware clocked (catch-up capped at one beat); the resume snapshot moved from the rAF loop to a real 10 s interval (rAF pauses when hidden); segment-recording duration math fixed for 24-bit stereo (x6 not x4); SEC_COLORS gained prelude/interlude/re-entry/verse/chorus/middle8/jam plus a fallback; the dead 16-bit WAV encoder was removed and stale comments corrected. Note: the deployed file is now `index.html` in Desktop/AI/DJ.

**Batch renders + WAV tags (v1.190-v1.195).** `?batch=N` (≤100, Chrome/Edge over http(s)): the start button becomes "choose folder & render"; the parent mints N fresh solo commissions (any style, own tempo band, energy ≤ eCap), renders each in a hidden iframe (`?edit=<code>&full=1&post=1` — natural arrangement via a symbolic pre-compose for exact length; `post` delivers the WAV to the parent via postMessage transfer instead of downloading), writes 24-bit WAVs into the picked directory plus `batch-manifest.csv` (file;code;artist;title;style;bpm;key;bars;seconds). Every rendered WAV (batch, single, set) carries RIFF LIST/INFO + an embedded ID3v2.3 chunk: TIT2/TPE1/TALB "The Endless Set"/TCON/TBPM/TKEY, the track code in COMM, and TCOM "The Endless Set by Jeroen van Zutphen" (RIFF size includes the chunks; byte-level parse verified). Hardening from live debugging: children post progress ("child up"/"rendering") and forward all errors incl. window.onerror to the parent (15 s fail-fast if a frame never starts — the file:// case); batch children skip the visual loop entirely and every canvas draw guards against zero-size (hidden iframes crashed drawImage); render starts are DEFERRED one task so the whole script evaluates first (a mid-evaluation start hit the MIDI const's TDZ inside tick — silent render death). The same deferral fixes the radio SINGLE, which shared the bug since v1.185.

## 9. Modes & I/O

**Recording.** Quick: in-memory 24-bit WAV. Segmented: lossless 24-bit WAV streamed to a local folder via the File System Access API, rotating hourly (~950 MB/part) — 20-hour sets welcome. Opus: MediaRecorder at 192 kbps in 10 s chunks.

**Judging a track (v1.312).** `scoreTrack` was one number for every style. It is three questions, each 0–1 and each able to say why: `validScore` — does the track obey the rules of ITS OWN style (four-floor kick where the profile says so, a hard bass rule, the energy cap, the tempo band, nothing needing repair); `intentScore` — does it realise THIS commission (the energy, key and tempo asked for, the identity mechanisms the style declares, weighted by the odds it declares them at, and a density appropriate to the energy); `fitScore` — does it belong HERE (Camelot distance, tempo gap, how many of six voices repeat the last record, whether the styles are neighbours on the graph, energy against the night phase). `arrangeScore` judges the performed shape separately: section count, whether the energy moves and comes back down, whether the peak is prepared, whether the lane masks change, whether sections are whole phrases — style-relative, so the `strip`, `tool` and `rolling` grammars are not marked down for having no arc. `judgeTrack` returns all four plus a weighted total; `scoreTrack` is the total, so the curation tiebreak reads the same but now knows what it is choosing for. Measured over 2,000 commissions: valid 1.000, intent 0.83, fit 0.75, arrangement 0.98. Shown in the song-definition panel and in the commission log.

**The performance planner (v1.313, completed v1.315).** `PLAN` states each lane once — the chord voicing for a stab under the bar's harmony (`PLAN.chord`, with rootless voicing and the `prog` voice-leading fold), the fitted bass note and its glide target (`PLAN.bass`, with the tonic-pedal exemption), the lead's note with the gear change (`PLAN.lead`) and the arp's note with its rest mask, accent contour and octave lift (`PLAN.arp`). Since v1.315 it also states the percussive side (`PLAN.drums`: kick, hats, open hats, clap, snare, handclap, ride, low tom, the three perc lanes, the percussion orchestra and the triplet grid, with the odd-cycle fold applied once), the pad's voicing (`PLAN.pad`) and the six side lanes (`PLAN.extras`: anthem, music box, drop riff, the three vocal melody lanes, the modular register). Playback, the MIDI export and the pattern grid all read it. Before that there were three readings of the same patterns: the export had drifted on all four pitched lanes, the export and the grid both lacked any notion of `oddL`, and the export silently dropped ten lanes — the pad on 42.8% of tracks, the low tom on 21.0%, the anthem on 1.3%. What the planner deliberately does NOT hold is performance: the turnaround kill, the cue answers, the fills, the phrase edits, the kit substitution, the foreground gut and the jam's open hat are not written into the track. Verified differentially — the real scheduler over 5,120 steps with every performance layer off, against the planner: 0 mismatches.

**Scheduling health (v1.312, acting since v1.316).** `PERF` records, for every tick, how far past its due time it started and how long it then held the main thread — a 4,096-sample reservoir, so the percentiles are real rather than decayed. `perfReport()` prints them; the SESSION panel shows p95 of each and turns amber when lateness passes the lookahead window. Measured over 200,000 ticks (~83 minutes of set) in the headless harness: tick p50 under 0.001 ms, p95 0.019 ms, p99 0.035 ms, worst 4.4 ms, nothing over 140 ms. Since v1.316 auto-ECO also trips on this: p95 lateness over the last ~10 s crossing 60% of the live lookahead window, which is pressure with the glitch still ahead of it. The old trigger &#8212; two 500 ms scheduler stalls inside a minute &#8212; only fired after the set had audibly glitched twice, and never at all on a machine that was merely struggling.

**The composition bench (v1.318).** `?test=1` opens a child page that runs the live engine on ONE track with no DJ around it: pick a style, generate, listen, generate again. It reuses the arrangement canvas, the song-definition panel, the 24-channel VU strip and both logs by marking them `data-bench` and hiding the rest; it forces FULL view (COMPACT sets `VIEW.arrangement` false) and draws the arrangement before playback starts. It is a child page rather than a mode on purpose: a mode would make four worlds to keep correct, where this needs exactly two gates in the live path &#8212; the same two that already say "one song, nothing follows" for the radio edit. Verified by 120,000 ticks with a bench track playing: 0 commissions, 0 watchdog rescues, 0 handovers.

**Style rules panel (v1.320).** The bench shows what the engine says the selected style IS, read at render time from the profile and the genre-keyed tables rather than written out anywhere. Grouped into identity, grid, harmony, low end, lanes, colour, voice and signatures, then the appetite tables &#8212; where an ABSENCE from `BRK_W`, `MOD_W` or `GEAR_W` is reported as the decision it is ("never &#8212; absent by choice: an opt-in register") and the four with a real default report what they fall through to. `FX_W` and `MOD_W` print as weights, not percentages. A bass pool of length one is labelled a hard rule; the scale is named as well as listed. The grouping is presentation only: any profile field the panel has not been taught about appears raw under "not yet grouped", and the suite asserts that every one of the 106 distinct fields across all 53 styles reaches the panel, so a style that gains a knob cannot quietly stop being described.

**Seeking, and why it needs more than a playhead (v1.319).** The bench's SECTION skip moves `d.step`, and three things then have to be repaired. Every long automation queued against the OLD timeline is still queued &#8212; filter arcs, drive builds, the low-band trade &#8212; and would fire against a bar that is never coming; `parkDeck`, factored out of `loadDeck` where the same cure has lived since v1.283, cancels and re-parks all of them. Whatever is already sounding keeps sounding, since a scheduled note cannot be reached into, so the deck fades out, the jump happens in the gap, and it fades back in on the new bar; the gap is one beat clamped to 0.25&#8211;0.6 s. And `transport.nextT` still points at the old timeline, so it is re-anchored past the gap. Tails longer than the gap are still heard fading under the new section &#8212; a seek is not a re-render.

**Offline render.** `?render=N` (max 60 min) reloads the engine on an OfflineAudioContext at 44.1 kHz: suspend points every 10 s of timeline hop the `NOW()` clock forward and call the same `tick()` — identical commissioning, blending, slamming, watchdog. Lazy sample decodes land between hops, and since v1.311 the render AWAITS any still-outstanding fetch or decode before it writes (capped at 8 s, so a dead fetch cannot hang it) — the same seed used to give a different file depending on the network. The three draws whose timing depended on when files arrived (sample bags, crash pan, speech position) moved off the seeded `RND` stream onto `keyRnd()`, an FNV-1a of the seed and a name. The desk is drawn but inert during a render (v1.311): PAUSE would otherwise suspend an `OfflineAudioContext`, and CLOSE / JAM / REQUEST / FORCE would mutate the set being written. Output: 24-bit WAV download. Every render is a brand-new set.

**Export.** Any crate track exports as a standard MIDI file: drums on channel 10, bass/chords/lead/arp on channels 1–4.

**Low-end / saturation budget (v1.161).** The IMC sub shelf sits at +0.7 dB (was +1.5), the output soft-clip runs unity into its knee (was 1.1× drive) with +1.2 dB makeup (was +1.7) — the clip is a guard, not a color. Per-track master saturation draws from 0.55–1.1 × persona (was 0.9–1.4): clean tracks exist. Default bass fader 55%. The ears add a spectrum-measured low-band term (bins ≲130 Hz vs mids, up to +5 dB perceived) to the K-weighted reading, so sub-heavy tracks are trimmed down instead of pushed hotter — K-weighting's bass blind spot, compensated.

**Closed-loop auto-gain ("ears").** While one deck plays alone (no transition, other deck below 0.2 crossfade), the K-weighted short-term loudness is attributed to it; after 12 clean readings (a true ~6 s since v1.311, when the sampler moved onto the audio clock) the track's mean is compared to the set's running average (EMA, 0.85/0.15) and the deck trim corrected once, max ±3 dB, smoothed over 2 s. The correction feeds a learned bias (EMA 0.7/0.3) applied to every future track's initial trim — the estimate calibrates itself over the night. Disabled during offline renders (no live analysers).

**Set history.** Every track that hits the decks (bridges excluded) is logged with timestamp, credit, style, key, BPM and its track code. The panel shows the last 60 with ★ favorite toggles and ▶ exact replay (through the same code machinery); EXPORT downloads the full setlist as JSON.

**Artist credits.** Every commission is credited to a generated producer, seeded per track: first/last pools (Kolt, Reya, Verra… / Voss, Osei, Tanaka…) through six alias formats — "Kolt Voss" (40%), single first name (15%), "DJ Voss" (10%), duos "Kolt & Reya" (10%), single surname (10%), initials "K. Voss" (15%). `tr.name` = "artist — title NN"; bridges and closers keep their functional names; track-code replays reproduce the same credit.

**Track codes.** A track is fully determined by seed + spec + persona; `TC1:<seed36>.<style#>.<camelot>.<bpm>.<energy>.<persona#>.<mixStyle#>.<mixW>` encodes it (shown in the song-definition panel). Pasting a code into the CODE box recomposes that exact track and cues it with request urgency, passing through the same slam/ride-down doors as any commission. Caveats: sample-layer picks may differ if libraries changed; guest-persona tracks replay under a resident; codes assume the style list order is stable (styles are only ever appended).

**MIDI clock out (CLK).** Streams real-time MIDI clock (0xF8) at 24 ppqn to **every** connected MIDI output, absolute-time scheduled against `performance.now()` so long-run drift stays near zero; the live `transport.bpm` is re-read every tick, so hardware follows ramps, pre-matches and slams. START (0xFA) on enable, STOP (0xFC) on disable. Button lights while running.

**Vinyl surface v2 + VIN channel (v1.175).** `makeCrackleBuffer` rebuilt as record surface rather than tape hiss: Poisson-timed dust ticks (~42 candidates/s, amplitudes ~r^3 skewed tiny, 24-sample damped impulses), density amplitude-modulated at 0.55 Hz (one revolution at 33 rpm) with per-channel phase (decorrelated stereo), ~0.45 pops/s (impulse + 70-120 Hz damped thump), air at 0.05; 8 s loop. The bed finally has a mixer channel: VINYL row (data-ch "vin", default 90%), METER tap, per-bar reassert in onBar (`base x lvl("vin")`, skipped for 2.5 s around a needle drop), and the fader applies at applyMfx, the VINYL-night toggle, and needle drops. Muting VIN silences all surface noise regardless of per-track patina or vinyl night.

**Vinyl night (VINYL ◎).** A global toggle that re-skins the whole set as records: a wow floor (`fltAmt ≥ 0.0011` — audible tape/turntable instability on every track), a constant surface-noise bed (`vinylGain ≥ 0.05`), and a **needle drop** on every fresh `loadDeck` — a 120→28 Hz falling thump plus a crackle swell (bed jumps to 0.35, settles onto the floor over ~1.5 s), injected pre-fader so the record is heard going on before the deck fades in. Toggling mid-set re-applies to whatever is already playing; per-track `mfx` values return untouched when switched off.

**Lane guards (v1.280, knee made an argument in v1.316).** The pad and chord lanes end in a soft-clip backstop rather than a compressor: it does nothing below its knee, has no make-up, no attack, no release, and cannot be exceeded. The knee was a flat 0.7 of the ceiling &#8212; which starts bending the signal 3.1 dB below the number it enforces. On a transient lane that is character; on the pad it is the whole section, and measured, the pad lane's safety device was soft clipping continuously every bar (median pad 0.583 with one chord, 0.770 with the 15% legato overlap, against a knee at 0.595). The pad now asks for 0.92 of a 0.95 ceiling; the stabs keep 0.7. Separately, the ensemble's summed output no longer depends on the note count: `nrm` keeps the drive input constant per note, and a `sqrt(3/n)` factor in the envelope keeps the SUM constant too, closing a 5.2 dB spread between a two-note and a five-note voicing to 1.2 dB.

**≈LUFS meter.** Post-IMC, K-weighting approximated by the standard two-stage pre-filter (+4 dB high shelf at 1.68 kHz, 38 Hz highpass), 2048-sample mean-square blocks at ~10 Hz *measured on the audio clock* (v1.311 — it used to fire every 6th animation frame, so on a 120 Hz display every window was half its stated length and the ears decided after 3 s instead of 6; `tick()` also wakes it while the tab is hidden, where `requestAnimationFrame` does not run): short-term over a 3 s window, integrated with two-stage gating (−70 LUFS absolute, then −10 relative, capped at the last hour), plus a slow-decay sample-peak readout — in the Master bus panel.

**Panels (v1.219).** The persona block's groove row reads from the LIVE track (swing, push, ghost range, lurch/drag/free timing) and refreshes at 2 Hz; it was static HTML with incorrect ghost values before. Song definition now also reports harmony plan and gear change, kick grid (incl. broken cuts), low tom, the field, groove contract counts, chord/hat couplings, turnaround odds, live jam, bass and deck rides, the anthem, folk leads and a signatures list.

**UI hooks.** Per-voice faders with VU meters (click a grid label to mute, double-click to solo); manual arc pin and live ±2 intensity trim (adds/strips arrangement layers); live FX (master reverb, HP/LP, stutter, echo); master saturation/compression; force transition; request queue; night theme; the song-definition panel exposing every parameter above.

**Arrangement panel completeness (v1.228).** The panel draws one lane per voice the track owns, and two voices had none. The **PAD** (37% of tracks) does not follow the chord mask at all: `room` sections (intro, prelude, breakdown, interlude, re-entry, outro) play it at full level and `groove` sections at .55, everything else silent -- so its lane runs deliberately OPPOSITE to CHORDS. Without a lane, a pad opening an intro showed as a dark CHORDS row, and on the 11% of pad tracks that carry no stabs at all no chord lane was drawn at all. The **LOW TOM** now has a lane too (rides the kick mask, .75). Reproduced headless: a tech house track, intro, `m.ch=0` at bar 0, CHORDS dark, PAD lit.

**Kamerbreed pad (v1.229).** Two changes, both confined to the pad lane. (1) **Per-note placement**: `playChord` computes `PW = vc.mode==="pad" ? 1.9 : 1` and every engine's fixed pan table is passed through `pw(x)=clamp(x*PW)`, so the widening reaches all seven pad engines rather than only the ensemble; the ensemble branch additionally gives each NOTE its own base position (`nBase`, lowest voice centred because it carries the root, the voices above fanning out alternately) with its detune pair spread ×1.15 around it. Measured pan standard deviation, stab vs pad: ensemble .536 -> .671, rhodes .381 -> .723, strings .335 -> .637, pluckstr .302 -> .574, felt/dusty .224 -> .425. (2) **Mid/side widener** on the pad's DRY path only (the ping-pong and the hall are already decorrelated): `padLp -> padStereo -> split -> M=(L+R)/2, S=(L-R)/2 -> side highpassed at 220 Hz -> side ×1.75 -> L=M+S, R=M-S -> merge -> padDry`, with `padOutL/R` at .82 for headroom and `padDry` raised .34 -> .40 to compensate. The side highpass is the mono-safety: the octave-down root stays centred and survives a mono sum. A 0.021 Hz LFO (±0.35) breathes the side gain between about 1.4× and 2.1×. Verified: no new graph cycles (only the intended ping-pong loops remain), every pad engine wider in pad mode than in stab mode.

**Like lights (v1.230).** The thumbs-up buttons (`like0`, `like1`, `likeC`) were fire-and-forget: they pushed a track code into `FAVS` and looked identical afterwards, so there was no way to see whether the playing track was already in the crate. `refreshLikes()` now toggles a `.liked` class (full-colour thumb, accent border, glow) from `isFav(track)` -- i.e. from the actual favorites list, not from a click flag -- and runs from `uiLoop` at `uiFrame%15===4` (~4 Hz), so the light follows the deck through track changes, lights up when a favorite is replayed from the crate, and survives a reload because `FAVS` is read back from `localStorage`. `likeTrack()` is now a toggle: liking a track already in the crate removes it (and clears its history star). Removing a favorite from the crate list also refreshes the lights. Verified headless with a class-recording DOM mock across all seven states: fresh, liked, deck moves on, liked track replayed, after reload, second deck liked, un-liked.

**Arrangement completeness, second pass (v1.231).** The v1.228 fix added a PAD lane but the same class of gap remained twice over, because two more sustained-harmony voices ignore the chord mask and had no lane. **GRAIN** (`granPad`, 18% of tracks; hypnotic techno 70%, pop ambient 60%, ambient techno 58%, dub techno 55%, hypnagogic 47%, IDM 39%, ~13% elsewhere) is the granular pad built from the ambience buffer, playing only in room sections (intro/prelude/breakdown/interlude/outro) and requiring the bed to have loaded. **CLOUD** (`cloud`, 4%) is the pop-ambient chord fog: a 3.5-bar `playChord(..., mode:"pad")` swell re-fired every second bar in EVERY section, with no mask at all. 9% of all tracks played a sustained pad voice with no pad lane drawn anywhere -- most visibly the 13% of minimal 909 and similar styles that draw a grain pad but no `padV`. Both now have lanes. Still lane-less and a candidate for a third pass: the vocal layers (vox/spoken one-shots, `voxHook`, `anthemVox`, `ghost` vocals, `mantra`), which have only CHOP and SPEECH between them.

**Arrangement completeness, third pass -- the vocal layers (v1.232).** The engine uses a voice in eight ways and the panel drew two of them (CHOP, SPEECH). Added: **VOX** for the melodic layers, one lane ORing the five routines that are largely alternatives to each other -- `ghost` (Burial wordless wisps, gate `m.ch||m.bs`), `voxHook` (peak*/build/chorus), `anthem`+`anthemVox` (breakdown and peaks), `mantra` (`m.bs` on alternating 16-bar blocks, `(bar>>4)%2===1`), `vocode` (`m.ch` on alternating 8-bar blocks, `(bar>>3)%2===0`) -- and **SHOTS** for the one-shots, lit on section-entry bars (~69% fire) and dim every 8th bar (~14%), i.e. the lane marks opportunities, not certainties. `voxMicro` (unpitched micro-house debris used as percussion) folded into CHOP at .55 on `m.p`, which is what it is.

Because the vocal sample attaches asynchronously, these lanes depend on the DECK, not the track: `buildArrangement(tr,W,d)` now takes the deck and `arrCache` carries `vox:hasVox`, so the panel rebuilds when the sample lands after the first draw. Verified headless across all six routines plus the late-attach cache case.

**Bridge corrections (v1.233).** Two documentation gaps closed in "how it works": bridges are gated on `Math.abs(gapT)<=14`, so above a 14 BPM gap the slam (`gapT>=15` up) or the ride-down (`gapT<-14`) pre-empts them entirely; and bridges are excluded from the set history by `if(!tr.isHist&&tr.styleMix!=="drums-only bridge")`, so they never reach the setlist export or the .cue sheet. One real bug fixed: the bridge dub siren (bar 10, p=.55) drew from `Math.random()` rather than `d.barCache.r()`, making it the only event inside a bridge that could not reproduce on an offline render -- a rendered set would differ from the one heard. Now seeded like everything else. (The remaining `Math.random()` calls in the audio path are texture -- noise buffers, vinyl crackle, per-hit pan jitter, LFO phases, sample picks -- which vary the grain, not the events. The modular RATCHET, the one other event decision on the same footing, was fixed in v1.234: `playModularBlip` now draws its burst decision and burst length from `d.barCache.r()`, falling back to `Math.random` only if no bar cache exists. Verified: 96 bars of a psytrance modular track built an identical 20,045 nodes on two passes, where the ratchet bursts previously varied.)

**Pad triad voicing (v1.235).** `pad.wide` (root+fifth+octave) became `pad.triad`: root, THIRD and fifth, the third taken from the track's own quality -- `tr.isMaj?4:3` -- so it can never fight the stabs on the styles that pivot to the relative major. `pad.ninth` (`!isMaj && r()<.45`) adds root+2 on minor tracks only. The old voicing had no third at all, so half of all pads carried no tonality: the pad floated under the track rather than belonging to it. Measured over 1,477 pad tracks: 51% take the triad; of those, 47% are [0,3,7], 40% [0,2,3,7] and 13% [0,4,7]; every minor track gets a minor third and only a minor third, every major track a major third and only a major third, and no bare 1-5-8 is produced anywhere. Note counts are now 3 notes on 46% of pads, 4 on 42%, 5 on 12% (was 66/21/14). The ninth sits at root+2, a whole tone above the root in the pad's own register rather than voiced up as root+14.

**The minor law and the ninth (v1.316, by request).** A plain minor chord carries its ninth, voiced at the bottom with the root left to the bassline: in C minor, D &#8211; Eb &#8211; G. It was the most ordinary sound in the file and a third of every chord drawn &#8212; `[0,3,7]` on 16.3% of tracks and `[0,3,7,12]`, the same chord with the root doubled on top, on another 15.9%. The ninth is written as interval 2 and read through the mode by `toMode`, so the six phrygian styles get their b9 (Db &#8211; Eb &#8211; G) rather than a note their scale does not have. Four styles carrying a bare minor triad in their own pool &#8212; hypnagogic techno, emotive breaks, electronica, raster &#8212; get the same treatment; their sus voicings do not, being neither minor nor triads. It is applied AFTER the rootless predicates rather than in the voicing pools, because `&&` short-circuits: a phrygian triad reading `[1,3,7]` makes `!vh9(1)` fail, which stops the `r()<.55` draw happening at all and moves every draw after it. Done at the pool it changed two of the twenty benchmark commissions' swing and length for no musical reason; done here, 0 of 20 move.

**Keeping the pad and the stabs apart (v1.302, corrected in v1.317 and again in v1.368).** The anti-doubling guard no longer derives the pad's notes at all: it calls `PLAN.pad` and `PLAN.chord` on a shim carrying exactly the fields they read, and judges the result against every chord the harmony plan can reach rather than only the home one. Three times a change to the pad's voicing left a re-derived guard testing a chord the renderer no longer played &#8212; v1.316 when the plain minor triad was revoiced 9-b3-5 and the lowest note stopped being the root, and v1.367 when the close triad became an open bed reaching `root+12+third`, at which point the guard and `PLAN.pad` disagreed on 100% of tracks and 84.9% of tracks with both lanes shared an exact MIDI note. A guard that re-derives what it guards is a second copy of the rule, and the second copy is the one that rots.

**Keeping the pad and the stabs apart (v1.302, register rule corrected in v1.317).** Two rules, applied after both voices exist so each can see the other. TIMBRE: the engines must differ, and by FAMILY where the stabs are themselves sustained &#8212; a saw ensemble and a saw string section are one sound under two names. Measured over 2,311 tracks with both lanes: 0% share an engine, 0% share a family. REGISTER: until v1.317 the test was whether the two note arrays were EQUAL, which is not what is heard &#8212; the case that reads as one layer is a SUBSET, a close triad at oct 0 whose notes are three of the stabs' four in the same octave. 8.8% of tracks did that. The test is now two or more shared MIDI notes, and the pad drops an octave; after it, no track shares two, pads left in the stabs' octave fall from ~16% to 1 in 2,311, and the pad's centre sits a median 13.7 semitones below the stabs'. The comparison triad is built on `cr`, the chord ROOT, not on the voicing's lowest note &#8212; which stopped being the root when v1.316 revoiced the plain minor triad 9-b3-5. Sharing pitch CLASSES is expected and correct on 99.4% of tracks: both lanes read the same harmony plan, and a shared pitch class an octave apart is two instruments playing one chord.

**Rootless voicings (v1.236).** `tr.rootless` is drawn per track at 55% among eligible tracks; eligibility needs `bass.length>=3`, `!riffOn`, and a voicing containing a fifth and a third but neither 1 nor 6 (so sus2/sus4, the phrygian b2 pools and the gqom tritone keep their roots -- their identity IS the interval off the root). Net incidence: 44% of tracks with stabs. At playback `rootlessVoice(ns,root)` drops the lowest note and the 9th above it &#8212; and since v1.316 it takes the chord's root explicitly and does nothing at all when the root is not in the chord, because a plain minor triad now arrives already voiced 9-b3-5 and "removing its root" would strip the ninth and leave a b3 and a natural 3 sounding together. The pad's close triad is likewise built on the root the planner reports rather than on the lowest note it happens to play; before that correction it would have built itself on the ninth, a chord a whole tone sharp of the stabs, on 190 of 1,228 pads. It (or the [0,2,3,7,10] pools would end up with a doubled 9th) and pushes `lo+2`, never thinning below three notes. Applied under `tr.rootless && sec.m.bs` -- so the chord is rooted again, within the bar, in any section where the bass rests. In the harmony-plan path it is applied BEFORE the `prog` voice-leading fold, while the root is still the lowest note. The pad follows on its full-chord voicing and keeps its root on the close triad.

Measured over 1,828 tracks with stabs: where the bass plays, 92% of chords have the 9th as their lowest note -- rootless m9 `[2,3,7,10]` 32%, `[2,3,7,12]` 19% (root still present an octave up), `[2,3,7]` 17%, rootless maj9 `[2,4,7,11]` 6%; where the bass rests, 0%.

**Chord-group overload on sustained styles (v1.237).** Reported as an intermittent sharp, feedback-like edge on both the chord and pad meters during a chillwave track. Three causes, all of them the same mistake in different places -- machinery sized for STABS being fed a sustained source:

1. *Resonance.* The chord group's lowpass Q breathes with the per-track sweep up to ~2.0. A stab excites that peak and leaves; a sustained chord sits in it. Chillwave (and hypnagogic techno) declare `chdMode:["pad","pad"]`, so their stabs ring `x1.25 x1.9` and overlap continuously. Sustained chord voices now take half the resonance (`qm9`), which is also why the artefact came and went on roughly the sweep's ~20 s cycle rather than continuously.
2. *The hall send.* `playChord` already halved the DELAY send for `mode==="pad"` but not the reverb send, so a sustained voice drove the 4.5 s hall at full stab level. Now halved to match.
3. *No backstop.* The pad lane got a compressor in v1.224 for exactly this exposure; the chord group had none, despite carrying the stabs, the delay return, the reverb return and the chord cloud. Added `cCmp` (-20 dB, 5:1, 15 ms / 280 ms) between `cLp` and the trance gate.

Also: the CHORD CLOUD fired a 3.5-bar swell every 2 bars, so it was always at least two deep. On styles whose stabs already sustain it now fires every 4 bars, 2.4 bars long, at .12 instead of .2 -- fog over fog was pure accumulation. Measured on chillwave: worst-case overlapping sustained voices on the chord bus fell from 7 to 4 across a 40-track sweep. The remaining overlap is the style working as intended -- sustained chords ARE chillwave -- which is why the fix is in the sends, the resonance and the limiter rather than in the note lengths.

**Sampled hi-hat choke (v1.238).** Reported on deep minimal with the "Analog Percussion" kit: the hat lane sounded like one continuous, slightly overdriven, too-loud hat. Cause: a kit loads ONE file per role, so every hat hit is the same one-shot retriggered, and the Analog Percussion hat files run 0.01-0.74 s (median 0.06). Draw the long one, fire it on sixteenths (0.119 s at 126 BPM) and six identical copies overlap permanently -- constructive summation of the same waveform, which is both a continuous tone and roughly 6x the level. The synth hat pair has had a 909 choke since the start via `d.ohGain`, but that handle is set inside the synth callback, which `kitDo` skips entirely in "replace" mode, so the sampled pair had no choke at all. `playKitHit` now keeps `d.kitHat` and, on any `hat`/`oh` hit, ramps the previous hat to zero in 8 ms and stops it 60 ms later; the hard stop for `hat` also came down from 2 s to 1 s. Measured with a 0.74 s hat on a full sixteenth pattern: simultaneously sounding copies fell from 6 to 2 (the 60 ms release overlap), median hat lifetime from 0.74 s to the step spacing.

**Clicking a favorite (v1.239).** Reported as "nothing seems to happen". Two causes, one of them a real defect and one of them the design.

The design: clicking a favorite calls `cueCodeTrack`, which sets `state.queued` and truncates the playing track to `bar+40`. At 126 BPM that is up to 76 seconds before anything is audible -- the DJ log said "is next" and the crate updated, but nothing changed in the music, which reads as a dead click. An explicit pick is a request, so `cueCodeTrack(spec,soon)` now caps at `bar+16` (floor `bar+8`) for favorites and pasted codes, ~30 s, and the log states the wait in bars and seconds.

The defect: `if(spec){...}` with no else. A favorite whose code does not parse -- a style index from a build with a different `STYLE_NAMES` length, or a malformed entry from an import -- produced no log, no pill, nothing. It now says so and flashes the row red; a successful click flashes it in the accent colour, so the click is acknowledged at the row rather than only in a panel the user may not be watching. Round-trip checked over 1,500 freshly composed tracks including two-style commissions: 0 codes fail to parse, so unreadable entries can only come from older saved data.

**The booth (v1.240).** The controls that steer the set were spread across four places: the header (master, force transition, jam, loop, close the night, vinyl, rec/render/MIDI/clock/eco), the commission panel in the left column (tempo window, theme, request, track code) and five separate right-column panels (mixer, foreground, intensity, live FX, master bus). The right column is now one booth in four groups, ordered by the time-scale you operate on: **what plays next** (theme, tempo window, request, FORCE TRANSITION since v1.305, set arc, variance, track code), **how it plays** (jam/loop/close, reverb/LP/HP/echo/stutter, live trim, jam rate, foreground), **how it sounds** (vinyl, pump, saturate, compress, gain reduction, LUFS, 9-band EQ) and a folded **session** block. The channel mixer keeps `id="mixer"` (a JS selector reads `#mixer input[type=range]`) but is now a `<details class="fold">`, folded by default, as is session; both persist their state under `endless-fold-*` in localStorage. The header keeps pause, master level, the set clock and HOW IT WORKS.

Purely a move: every block was relocated verbatim, so all handlers bind as before. Verified by diffing the element ids in the body against the previous build -- 124 before, 124 after, none missing, none added, all `data-ch` faders and all VU meters intact (24 of each since v1.294, when the open hat got its own channel). Two notes: the per-channel VU meters live inside the fader rows, so they fold away with the mixer (the Master VU and the live-pattern grid in the middle column still show activity); and `grooveView` is duplicated in the markup, which predates this change.

**Compact meter strip (v1.241).** The per-channel VU meters live inside the fader rows, so folding the mixer took them with it. A 23-hairline strip now sits inside the mixer's own `<summary>`, which `<details>` keeps visible in both states: `.mstrip .mvu>i` bars driven from the same `METER[ch].lvl` peak the full meters use (`mvuEls`, filled by height rather than width), so there is no second analyser and no extra cost. Channel order follows the desk, each bar carries its channel name as a tooltip.

**The hands strip moved (v1.242).** `#djHands` had always sat in the middle column under the decks -- fine while the buttons that fire it also lived up top, wrong once v1.240 moved force transition, jam, loop and close the night into the booth on the right: the cause was three panels away from the effect. The strip now sits inside HOW IT PLAYS, directly under those four buttons. Two consequences of the narrower home: pills are inserted NEWEST FIRST (`insertBefore` after `.handsLbl` rather than `appendChild`), because a 280 px box with `overflow:hidden` clips the far end and the newest action is the one you must be able to see; and the trim now drops the oldest (`hs[i]` for `i>=5`) rather than the first child. Height 28 -> 26 px and the margins tightened to sit inside a panel. The how-it-works text said the strip was "under the transport", which was never quite true and is now plainly wrong; corrected.

**Sustain load (v1.243).** The v1.237 chord-group fix was aimed at the slow per-bar filter sweep and missed the loud half of the problem: the HAND gestures, which are the intermittent ones. `playJamRide` was setting a fixed chord-bus resonance of Q 4.5 for the WAH, Q 7 on the deck isolator for the RESONANCE SCREAM, and delay regeneration of 0.92 for the ECHO RIDE -- values chosen for a track that fires stabs. Against a continuously sounding source, 0.92 regeneration settles at 1/(1-.92) = 12.5x its input, which is not a dub tail, it is a howl; and a high-Q peak swept across a sustained chord rings instead of pinging.

`sustainLoad(tr)` scores continuously sounding harmonic material: +1 stab voice in pad mode, +1 pad lane, +1 chord cloud, +0.5 grain pad, +0.5 drone. `sustainTame = 1/(1+load*0.45)` then scales the WAH resonance (`1.2+3.3*tame`), the resonance scream (`0.8+6.2*tame`), the filter-grab Q (`1+1.8*tame`) and the echo-ride regeneration (`0.45+0.47*tame`). The v1.237 `qm9` boolean was replaced by the same measure, so the slow sweep now reads the whole sustain load rather than just the stab mode.

Measured across 2,600 tracks: pop ambient 3.66 load (wah Q 2.5, echo regeneration 0.63 -> 2.7x tail), hypnagogic techno 2.28, ambient techno 2.18, chillwave 2.12 (wah Q 2.9, regeneration 0.69 -> 3.3x tail, scream Q 4.0); raster, psytrance, hard techno, rave hardcore and jersey club sit at 0.03-0.06 and keep the gestures essentially untouched (wah Q 4.4-4.5, regeneration 0.91). Before this every track got Q 4.5 / 0.92 / Q 7 regardless of what was ringing.

**Stopped platters (v1.244).** `renderDeckUI` added `.spin` whenever a deck held a track and never removed it, so the discs kept turning through a pause. `updatePlatters()` now toggles a `.halt` class from the real condition -- live context, running transport, deck playing, and not held silent through a rewind spinback. Two details that matter: `.deck.halt .disc::after{animation-play-state:paused}` freezes the marker where it is instead of removing the animation and snapping it back to twelve o'clock; and the call sits ABOVE `uiLoop`'s `if(!transport.running) return` guard, since a paused set is precisely the case it exists for -- the first attempt put it in the deck loop below that line and did nothing. Also called directly from the pause button and from the media-element `onpause`, so the lock screen and Control Centre stop the platters too. Verified headless across eight states: playing, paused, resumed, suspended context, context restored, rewind hold, hold released, idle deck.

**Handover countdown (v1.245).** A `.cdown` line on each deck, shown only on the one that is about to open up: the incoming track's name, the wait in BARS (the unit the mix happens in) and in mm:ss (the unit you wait in). `handoverBar(tr)` resolves the three different doors -- a normal blend loads the incoming when the outgoing has `blendLenFor(tr)` bars left, a DOUBLE DROP enters 8 bars from the end, a SLAM waits for the outgoing to finish and drops on the spin-down -- and the last two are labelled, since the countdown reaching zero means something different in each case. Hidden when nothing is queued, during the transition itself, and on a deck that is already playing. It updates from `uiLoop`, so it freezes rather than drifts while the set is paused. Verified headless across eight states including both non-blend doors.

**How often the hands actually move (measured, v1.246).** 180 complete tracks, 763 minutes, one blend per track, with a vocal sample loaded on every deck so the scratch was reachable.

| | rate |
| --- | --- |
| jam rides | one every 5 min |
| scratch | 17 min |
| lows out | 24 min |
| drive ride / iso stab | 28 min |
| filter dip / hat choke | 32 min |
| echo throw (gesture) | 33 min |
| mid scoop | 45 min |
| rewind | 127 min |
| **all mid-track hands** | **one every 2.0 min** |
| transition moves (70% of blends) | one every 6.0 min |
| **everything** | **one every 1.5 min** |

Two corrections came out of this. The how-it-works text said "roughly half of all blends get a treatment beyond the crossfade"; sampling the actual roll over 4,000 pairs gives **69.7%** -- bassSwap 19.6%, lpIn 12.1%, hpOut 10.8%, hiTrade 10.4%, hpIn 8.8%, burnout 4.7%, roll 1.9%, cut 1.5%. Corrected in the document. And the THIRD DECK is much rarer than the list implies: `tools` is set by a single style, so it reaches only 1.9% of tracks, and then needs a peak section plus a 35% roll -- it never fired once in the 180-track sample.

**Late ambience fade (v1.247).** The bed is fetched lazily, so on the first track of a set it normally lands after the music has started. Its gain was created at 0 and only written by `onBar`, with `setTargetAtTime(..., 0.8)` -- so a bed that arrived just after a bar line sat silent for up to a full bar (1.9 s at 126 BPM) and then crept up over a further ~2.4 s. `startAmbient`'s fetch callback now checks whether the deck is already running and, if so, ramps the bed in linearly over exactly one second from the moment the buffer lands, seeding `d.amb.base` so the next `onBar` continues from the same level. When the buffer arrives before playback starts nothing is forced -- the bed comes up with the music, as before. The composer log says which case applied.

**Hands strip back under the decks (v1.248).** v1.242 moved `#djHands` into HOW IT PLAYS on the argument that cause and effect belong together. Reverted on request: the moves it reports happen TO the decks, and the decks are where you are already looking, so the strip reads better under them even though the buttons that fire it sit in the booth. Original geometry restored (28 px, 12 px padding, 10 px top margin) as a standalone element between the deck pair and the stereo spectrum. The newest-first pill order from v1.242 is kept -- it was introduced because a narrow container clips the far end, and in a wide one it still means the newest action is always in the same place.

**Opening bed fade (v1.249).** Companion to v1.247, which covered a bed landing after playback had started. The other case -- the buffer arriving BEFORE playback -- was left to `onBar`'s `setTargetAtTime(..., 0.8)`, a ~2.4 s creep. That is fine for every bed except the first: the others arrive under a crossfade and have music to hide behind, while the opening bed is what the set starts on. `state.ambOpened` (reset in `start()`) makes the first bed of the night take the same defined one-second linear ramp; every later bed keeps the time constant. The v1.247 mid-track path sets the same flag, so a bed that faded in on arrival is not re-faded from zero by the next bar.

**Grain pad hall send (v1.250).** Third pass at the reported chord/pad "feedback". Rather than guess again, the hall was instrumented: every gain node feeding `cRvIn` was recorded with its peak scheduled value across six sustain-heavy styles. Every voice in the engine reaches the shared 4.5 s hall through a send gain of .25-.6 -- except the GRAIN PAD, which was wired `g.connect(d.audio.cRvIn)` at UNITY. And it is not one voice: seven overlapping grains per bar, each a bandpass at Q 14 (narrow enough to sing almost as a sine), sustained for the whole of a room section, on 55-70% of ambient/dub/hypnotic tracks. It measured as 14-23% of all hall drive while being the only unity feed, and its narrow-band content is what would make an accumulation sound sharp rather than merely loud. Now sent at .25 like everything else, with Q 9. Note the earlier passes fixed different real problems (v1.237 the chord group's missing limiter and the pad-mode hall send, v1.243 the hand gestures' fixed resonance and 0.92 regeneration against a sustained source), so if the artefact survives this it is a fourth thing.

**Handclap off the kick (v1.251).** Reported: kick and handclap sounding together for long stretches. The 909 handclap generator cleared steps 4 and 12 -- the resident clap's backbeat -- but never looked at the Kick. Since its pattern is fixed for the whole track, a hit that collided landed on that same kick in every bar for the length of the song, which stops reading as two voices and starts reading as one thickened drum. Measured over 4,000 tracks: 15% carry a handclap, and **32% of those had at least one hit welded to a kick** (16% of all handclap hits). Colliding hits now step aside to the nearest free sixteenth (+1, -1, +2, -2, skipping the kick, the backbeat and occupied steps), the same move `chdAns` makes for stabs around the bass; with nowhere to go the hit drops. After: 0 of 1,447 handclap hits land on a kick, and the number of tracks carrying a handclap is unchanged, so no density was lost. The resident clap is untouched -- it never doubled a kick other than the backbeat, and the backbeat clap over a four-floor kick is the genre, not a bug.

**Percussion 1 made percussive (v1.252).** Reported as "loops the same sound, which sounds like a synth" -- an accurate description of what it was. `playPerc` was a square oscillator at ONE fixed frequency (or x2.1 on odd steps) through a fixed bandpass at Q 4-9 with a fixed 70 ms decay and no transient at all: two bit-identical pitches per track, alternating by step parity, on a polymetric loop. That is a one-note ostinato, and the high Q made it a tone rather than a knock. Now per HIT: pitch +/-3.5% with a small downward knock (x0.94 over 45 ms, what a struck body does), bandpass centre +/-9%, Q x0.7-1.15 with a floor of 1.6, decay 50-100 ms, and a 8-14 ms band-limited noise STICK above the body, panned with it and skipped in ECO. All drawn from `mulberry32((t*1e4)^0x9E37)` -- the schedule time -- so an offline render still matches the set it renders. Measured over twelve consecutive hits: pitch spread 4.8% within the low hits and 5.8% within the high ones, against 0.0% before.

**Mute all, and energy display (v1.253).** A MUTE ALL button beside UNMUTE ALL in the mixer's summary line: clears any solo (which would contradict a full mute) and sets `MUTES[k]` for every key of `MIX` -- the 909 operator's starting point, silence, then bring the track up one voice at a time. Both buttons now `preventDefault` and `stopPropagation`, because since v1.240 they live inside a `<summary>` and a click on them was also toggling the fold.

Energy is continuous -- the arc meanders and the live trim adds to it -- so it reached the screen as `3.7800000000000002` and `6.390000000000001`. `nrg(x)` rounds to two decimals and drops trailing zeros (integers stay integers), applied to the song-definition row, the deck's section line, the commission panel, the commission and composer logs, the arc-override log and the night review's energy peak.

**Snare roll variation (v1.254).** Reported: the fill roll always sounds like the same canned snare. `fillVc` already drew a fresh character per fill (tune, snap, decay, mode), but `playSnare909` had no per-hit variation at all, so every hit sharing a character was bit-identical -- inaudible on the backbeat, obvious in a roll, which is nothing but several hits in a row. Two changes. (1) Per-hit jitter inside the voice, seeded from the schedule time: shell tune +/-3%, decay x0.86-1.16, snap x0.88-1.14, noise highpass +/-9%. Measured over eight consecutive hits with ONE character: pitch spread 4.9%, highpass spread 11.7%, both previously 0.0%. This lifts the track's ordinary 909 snare too. (2) The roll has a contour: `rollVc(k)` raises tune by up to 11%, shortens the decay by up to 30% and adds up to 18% snap across the roll, and the closing flam goes further at k=1.25 -- a drummer tightening into a boundary pulls the stick closer to the head. The fill mode pool gained "crack" (and a second weight on "tight"), so a fill is less often the plain classic 909.

**Mixer summary layout (v1.255).** MUTE ALL pushed the summary line out of its panel: the row carried the title, the 23-bar meter strip and two buttons in a 280 px column, and `<summary>` was `display:flex` with no wrapping. Fixed by giving the row `flex-wrap` and putting the meter strip on its own full-width line (`flex:0 0 100%; order:2`), so line one is the title plus both buttons (~225 px of the 256 px available) and line two is the strip. The strip also went from 3 px bars with 2 px gaps to 2 px and 1 px, halving it to 68 px. `margin-left:auto` now applies only to the first button (`button~button` resets the rest), which had been spreading the pair apart.

**Per-channel solo button (v1.256).** Solo existed but had no control of its own: it was a DOUBLE-CLICK on the row's M button, with the button's label flipping to "S" once you got there. Nobody finds that. Every fader row now builds an M and an S, both wired to the same `MUTES` state and both refreshed by `refreshGridLabels` (M reads `MUTES[ch]`, S reads `MUTES._solo`, and the non-soloed rows dim). The double-click on M still solos, for hands that learned it. Row geometry tightened to fit the second button in a 280 px column: gap 7 -> 5 px, `.mbtn` 18 -> 16 px, VU 36 -> 26 px, value 36 -> 32 px. Verified: 23 rows, 23 M, 23 S; soloing the bass silences the other 22 and lights S on bass while dimming the rest; clicking again releases it.

**Delay ring times (v1.257).** Fourth pass at the chord/pad "feedback", and the first derived from a measurement rather than a hypothesis: every cycle in the live graph was enumerated with its loop gain AND its round-trip delay, then ranked by T60 = roundTrip x log(0.001)/log(gain). Loop gain alone is meaningless -- the Karplus-Strong string in the `pluckstr` engine runs at 0.93 and decays in milliseconds because its loop is 1/f0 long -- so every earlier analysis that looked at gains was looking at the wrong number.

The chord dub delay's round trip is `2 x 60/BPM x 1.5` = 180/BPM seconds; at 100 BPM its 0.46 feedback gives a **16 second** ring, and the pad's ping-pong 9.6 s. For stabs that is the intended dub haze: each hit decays into the next. For a sustained voice it is not -- everything played in the last sixteen seconds is still circulating and summing, so as the harmony moves the notes it left behind pile into the ones that replaced them. That matches the report exactly: intermittent, tied to the harmony rather than to any single event, on both the chord and pad channels because both feed delays of this kind.

`ringFeedback(roundTrip,t60)` solves the feedback backwards from a target ring time, and `sizeHarmonicDelays(d,tr)` applies it at `loadDeck` with the target scaled by `sustainTame(tr)` squared -- chord `3+12.5*tame^2`, pad `2.5+6*tame^2`. Measured: hard techno and psytrance 14.8 s (essentially unchanged), tech house 11.9, micro house 11.5, dub techno 7.0, chillwave 6.7, ambient techno 6.2, pop ambient 4.7; pad delay 8.2 s down to 3.7 s across the same range. The dub THROWS are untouched -- they build their own ping-pong per hit at up to 0.77 feedback, so the dub character survives on the throw while the bus itself clears.

**MUTE ALL is a toggle (v1.258).** Clicking it when the desk is already silent brings every channel back, and the button relabels itself ALL BACK and lights while that is the case. "Already silent" means every key of `MIX` muted AND no solo -- a partial mute completes rather than undoes (mute the hats, click, everything goes down, which is what you meant), and an active solo reads as not-all-off, so the first click still mutes and clears the solo. UNMUTE ALL is kept as the separate, unconditional "clear every mute and any solo". Verified across six states: fresh, after mute, after the toggle back, a third click, a partial mute, and a solo.

**The floor readout (v1.259).** The crowd model has driven the energy arc, the floor's style requests and the night review since it was written, but nothing on screen ever showed it. A FLOOR stat now sits in the header beside NIGHT: the value 15-99 and a 42 px bar scaled across that range, updated from `uiLoop` at ~6 Hz. The bar goes grey below 44 (the threshold where a flat room starts asking for something harder) and pink above 86 (where it wants more of the same), matching the two thresholds the model actually acts on, and the tooltip carries the night's peak once there is one. Nothing is shown before the set starts.

**The floor, animated (v1.260).** A stylised room in the middle column under the hands strip: one figure per handful of people, drawn as body, legs, arms and head. **Headcount** follows the crowd model -- `5+(crowd-15)/84*27`, so 5 in an empty room and 32 in a full one. **Movement size** follows the section's energy (`sec.e + trim`, normalised): the bob, the sway and whether the arms go up all scale with it, and above 0.62 the hands start going in the air. **The beat** is taken from the live deck's step stream (`state.floorBeat`, set when a step with `step%4===0` is consumed for the dominant deck), not from a wall clock, so the dancers stay locked through tempo ramps and slams. Each dancer's character -- position, depth, height, whether it dances on the offbeat (about one in four) -- is fixed by `mulberry32(i*2654435761)`, so the room is stable frame to frame rather than reshuffling. Colour follows the same thresholds as the header readout: grey below 44, teal in between, pink above 86. Drawn at half rate in eco; a few dozen strokes per frame.

**The floor moved left (v1.261).** From the middle column to the left one, directly under Active commission and above Requested commissions: what the DJ is planning, then how the room is taking it. The left column is 290 px against the middle column's flexible width, so the canvas is narrower and holds fewer dancers per unit of width -- the headcount is unchanged (it follows the crowd model, not the space), they simply stand closer together.

**Three gaits on the floor (v1.262).** The room now slides between walking, dancing and jumping on the section's energy. `walk = max(0,(0.5-nrg)/0.5)` and `jump = max(0,(nrg-0.72)/0.28)`. **Walking** (below energy 5) gives each dancer a fixed direction and pace and translates them across the canvas, wrapping at the edges, with an alternating stride; the bob is damped to a quarter and the sway to 40%, so a quiet section reads as people crossing the room rather than dancing in it. **Jumping** (above energy 7.2) lifts the figure off the floor on its own beat -- `sin(pi*p)`, so it launches on the beat and lands by the next -- with the feet following at 0.82 of the lift, arms up while airborne, and participation ramping `jr < jump*0.9`: none at energy 7, 11 of 24 at 8, 19 of 24 at 10. Offbeat dancers (about one in four) jump on the offbeat, which is what stops the room pulsing as one block. Measured: at energy 2 a dancer crosses ~4 px per second; at 5 and above the position is static.

**Headcount doubled (v1.263).** `10+(crowd-15)/84*54`: 10 in an empty room, 29 at the flat threshold, 47 at a working 72, 64 at a roaring 99. In the 290 px left column a full room is about 4.5 px per person, so the figures overlap heavily by design -- the depth variation (size, alpha) is what keeps it legible as a crowd rather than a fence. If it reads as too dense the levers are the multiplier here, or narrowing the figures (leg spread and arm length are both fixed multiples of `depth`).

**View modes (v1.264).** Three, selected in the header and persisted under `endless-view`.

Visibility is one ordinal attribute per block: `data-vw="c"` survives into compact, `"q"` into quiet, `"f"` is full only. 23 blocks tagged -- 4 c, 16 q, 3 f -- so FULL shows 23, QUIET 20, COMPACT 4, and a new panel is labelled once instead of being added to three mode lists. The rules are pure CSS off a body class (`vm-quiet`, `vm-compact`), with a separate rule for the 11 `.hint` paragraphs since those live *inside* control panels and would not fall out of the panel tags. Compact additionally collapses the grid to one column, caps it at 640 px, stacks the deck pair and drops the header stats after the first two.

QUIET drops the composer log, the DJ decision log, the dance floor and every hint. COMPACT keeps the deck pair, Active commission, Master VU and How it plays.

The second half is that hiding stops the WORK. `VIEW` carries flags the draw loop consults, so `drawSpectrum`, `paintGrid`, `drawArrangement`, `renderSongDef` and `drawFloor` are skipped rather than painted into a `display:none` box: full draws all six, quiet five, compact none -- per-frame cost in compact is the meters alone. And because switching changes canvas widths, `setViewMode` drops `arrCache.id` and `gridTrackId`, both keyed partly on width; without that the arrangement and the pattern grid redraw stretched.

**Compact contents adjusted (v1.265).** Master VU dropped to `q` and How it sounds raised to `c`. Compact is now the deck pair, Active commission, How it plays and How it sounds: on a phone the level meter is something you look at, while master level, pump, drive, compression and the EQ are things you reach for. Counts unchanged at 4 blocks; the VU's per-channel meters were already outside compact, and the master VU panel is the last of the display-only blocks to leave it.

**Requests in compact (v1.266).** Compact gains What plays next and Requested commissions -- but the tag is ordinal on any element, not just panels, so the panel comes through carrying ONLY its request row. `tonight:`, `tempo:`, `code:`, SET ARC and VARIANCE are marked `q` and drop out on a phone: they are programming you do sitting down, and putting the whole panel through would have made compact the biggest block on the screen. Adding the queue panel alongside matters because the request row alone gives no feedback -- you would be requesting blind. Compact is now six blocks: deck pair, Active commission, Requested commissions, What plays next (request row only), How it plays, How it sounds.

**Commission group and full compact controls (v1.267).** Two adjustments. The dance floor sat between Active commission and Requested commissions in the left column, splitting the three blocks that describe the same thing -- what is on the decks, what has been commissioned, what is queued behind it. The floor moved down below them, so the group reads as one in every view; it is `f`-tagged anyway, so quiet and compact never saw the split. And the row-level tags inside What plays next were removed: the panel now carries all six controls in compact as well -- theme, tempo window, request, set arc, variance and the track-code box. Compact is still six blocks, but the programming panel is the full one.

**ECO moved out of Session (v1.268).** It had been in the folded Session block since the v1.240 reorganisation, on the reasoning that it is not musical. But Session is `q`-tagged, so ECO did not exist in the compact view at all -- and compact is the phone view, which is exactly where halving the voice cost matters. It also is not a session utility in the way REC and RENDER are: those are deliberate one-off actions, ECO is a response to the machine struggling. It now sits unfolded in HOW IT SOUNDS as a LOAD row above SURFACE, which is `c`-tagged and therefore present on a phone.

**The room stopped teleporting (v1.269).** Reported: every few minutes the dancers are redrawn in different positions. The walk was computed from absolute time -- `x = bx + NOW()*speed` -- which is correct only while `speed` is constant. It is not: `speed = walk*pace*dir` and `walk = (0.5-nrg)/0.5`, so every energy change multiplies a clock that is already hundreds of seconds old by a NEW number. Ten minutes into a set, a change of 1 px/s in speed relocates a dancer by 600 px -- more than the canvas width -- so any section boundary that moved the energy reshuffled the whole room. "Every few minutes" is the section length.

Position is now integrated rather than computed: each dancer carries `floorWalk[i]`, advanced by `speed*dt` per frame with `dt` clamped at 0.25 s. They stop where they are when the energy rises and resume from there when it falls. The offset and the base position are both fractions of the canvas width rather than pixels, so a resize or a view-mode switch does not move anyone either. The stride now scales continuously with `walk` instead of switching on and off. Measured ten minutes into a set: total displacement across four dancers at an energy 2 -> 8 boundary is 1.9 px, and that residual is the sway and bob changing, not the position.

**ECO lights like VINYL (v1.270).** ECO signalled its state with an inline `style.color` set from the click handler alone, so it read as a faint text tint against VINYL's full `litBtn` treatment (amber text, border, tint and glow) -- and worse, the two other routes into the flag did not show at all. AUTO-ECO had to repeat the colour line by hand after calling `setEco`, and LITE mode on mobile, which turns ECO on at boot, never lit the button at all: a mode that was already active looked off. The class is now set inside `setEco` itself, so every route through the flag -- manual click, auto-eco after two stalls, LITE boot -- lights it identically, and the inline colour is gone from all three places.

**Eco: stopping the convolution (v1.271).** Reported: an iPad 6 struggling. Measured first -- eco was saving only 4-25% of node creation per bar, nothing like "half". The standing graph is 295 nodes before a note is played, and the expensive part of it is not voices at all but **seven ConvolverNodes**: the master hall (3.2 s stereo), a chord hall (4.5 s stereo) and a percussion room (1.6 s stereo) per deck, plus a rumble tail (2.8 s mono) per deck.

Eco was already muting the chord hall and the percussion room -- and muting a convolver does not stop it. A ConvolverNode convolves whether or not anything is connected to its output, so those four were running at full cost while contributing silence. `setEco` now disconnects their INPUTS, which is audibly identical (both were at zero) and removes the work. The master hall is unhooked whenever the REVERB slider sits at zero, which is its default and where it spends most of a night; `rvHook()` reconnects on the first movement of the slider. Five of seven convolvers stop; only the two rumble tails keep running, since eco does not mute those and cutting them would change the low end.

Three smaller eco additions: the pad's mid/side widener is bypassed (a splitter, a merger, eight gains, a highpass and a permanently running LFO per deck -- the pad becomes narrower, not absent); the per-note drive waveshaper in the chord ensemble drops from `oversample:"2x"` to `"none"`, which matters because it is one shaper PER NOTE; and the 23 per-channel meters read at a third of the frame rate.

**The dub delay was never tempo-synced (v1.272).** Fifth report of chord/pad ringing, after v1.257 appeared to fix it. The ring-time model was right; the number it was fed was not. `cpp` is created inside `mkDeck` as `pingPong(60/transport.bpm*1.5, ...)` -- once, at deck construction, from whatever the tempo was at that moment -- and nothing ever moved `delayTime` again. A deck built during a 92 BPM opener carries a 1.96 s round trip for the rest of the night, whatever plays through it.

v1.257 then solved the feedback backwards from an ASSUMED round trip of `2*(60/transport.bpm*1.5)`, which is correct only for a track at the deck's birth tempo. Measured: deck built at 92 BPM, a 140 BPM track assumed 1.29 s and set a feedback for an 11 s ring -- the delay was still 1.96 s, so it rang for 17. The faster the night got relative to its opening, the further the correction drifted, which is why it looked fixed and came back.

`sizeHarmonicDelays` now glides `cpp.L`/`cpp.R` to `60/tr.bpm*1.5` (the incoming track's own tempo, not the transport's, which at load time is still the outgoing one) with a 0.35 s time constant, and solves the feedback from the delay time actually in the node. The pad delay reads its own `delayTime` too rather than assuming 1.5 s. Measured with a deck built at 92 BPM: hard techno and psytrance at 140 ring 14.9 s, tech house 15.5, micro house 8.9, dub techno 5.8, chillwave 5.8, pop ambient 4.9 -- and the round trip now tracks the tempo, 1.29 s to 1.80 s, instead of being frozen at 1.96.

**"Click ECO twice" (v1.273).** On any device matching LITE -- every iPad and iPhone -- `if(LITE) ECO=true` runs while the page is still evaluating, setting the flag DIRECTLY rather than through `setEco`. v1.271 moved the button lighting into `setEco`, which fixed the manual and auto-eco routes but not this one, because this one never calls it. So the iPad booted with eco already ON and the button dark; the first press called `setEco(!ECO)` = `setEco(false)`, which turned eco OFF and left the button dark, so it read as doing nothing; the second press turned it back on and finally lit it. Reproduced with a spoofed iPad user agent: at boot ECO=true, button dark. `syncEcoBtn()` now reconciles the button with the flag once the document is up, at the same point the view mode is restored. After: at boot ECO=true, button lit, and the first press visibly turns it off.

**Full layout with COMPACT in the menu (v1.274).** Reported on iPad after a refresh. TWO things remember the view and they can disagree: our `endless-view` entry, and Safari's own form-control restoration, which puts a `<select>` back to its last value on reload without asking anyone. When storage is unavailable -- which it is on iOS Safari under strict privacy settings, and always for a `file://` page -- `getItem` returned nothing so we applied FULL, while Safari independently restored the control to COMPACT. Hence the layout and the menu disagreeing.

Three parts to the fix. `autocomplete="off"` on the select stops the browser guessing. The boot sequence reads the control's value BEFORE calling `setViewMode` (which writes to it, destroying the evidence) and resolves in order: our stored value, then whatever the browser restored, then full -- so a blocked-storage device still honours the last choice. And a `pageshow` handler re-asserts our mode onto the control, since the back/forward cache restores controls a second time. Verified in both directions: storage blocked with the control on compact gives compact; storage saying quiet with the control on compact gives quiet.

**Chord/pad watchdog (v1.275).** Six rounds of reasoning about the graph have each removed a real defect -- the missing limiter and unhalved hall send (v1.237), the gestures' fixed resonance and 0.92 regeneration against a sustained source (v1.243), the grain pad's unity feed into the hall (v1.250), the delay ring times (v1.257), the delay never being tempo-synced (v1.272) -- and none has ended the report. This stops theorising and collects evidence instead.

When `METER.chd.lvl` or `METER.pad.lvl` sits above 0.86 for 15 consecutive frames (about a quarter of a second), `chordWatch()` writes ONE line to the DJ log, rate-limited to one per 20 seconds: both meter peaks, the style and tempo, the section and bar, the sustain load, the chord and pad delay round trips with their feedback and resulting ring times, the chord engine and mode, the pad engine, whether the cloud and grain pad are present, the active cue -- and the TRACK CODE, so the exact track can be recomposed and dissected here. The threshold is high enough that it should stay silent through a normal night. Verified: silent at normal levels, one line when pinned, correctly rate-limited.

## Phase 1 of the external code review (v1.276)

A static review of the whole file arrived on 4 September 2026. Its top findings were verified against the source before acting; all of the following were confirmed, several of them explaining problems chased for weeks.

**Isolator crossovers.** Each deck split into three bands with single 2nd-order biquads summed at `trim`. A 2nd-order lowpass and highpass at the same corner are 180 degrees apart, so with all three bands at unity -- the normal state -- low+mid cancelled at 200 Hz and mid+high at 2.5 kHz. A permanent notch in the kick body and another in the presence region, on every deck, all night. Now two cascaded Butterworth sections per corner (4th-order Linkwitz-Riley), which come back in phase and sum flat. Filter count per graph 52 -> 60.

**`fx.fb` was an orphan.** `pingPong()` builds its own feedback gain; `fx.fb` was the unused GainNode from the object literal and was never reassigned. Every automation of it -- the echo feedback ride, and the sustain-load taming added to it in v1.243 -- was writing to a node connected to nothing, so the ride has never been audible and v1.243's work on it was fixing a control that did not exist. Now `fx.fb = mpp.fb`, with the ride's ceiling pulled from .92 to .45+.33*tame since the old number was tuned against silence.

**B-to-A handovers started a sixteenth late.** `tick()` iterates decks in index order and skips `!d.playing`; a blend loads the incoming deck from inside the OUTGOING deck's `onBar`, which runs inside its step. If the incoming is deck 0 and the outgoing deck 1, deck 0's turn had already passed, so its step 0 went to the next tick -- 117 ms at 128 BPM, for the whole blend, on half of all handovers. `loadDeck` now records `d.pendingStart` and `tick()` runs a second pass for decks that started mid-step. Measured: both decks now schedule step 0 at the same time, gap 0.0 ms.

**The corpus was teaching the composer to put claps on the kick.** In the tech family, patterns hitting all four downbeats account for 89% of clap mass, 92% of snare and 97% of perc, against 6.5%/5.5%/0% for the plain backbeat; per-step onset probability at 0/4/8/12 runs 0.82-0.92. That is a kick layer captured into the clap and snare stems. `wvPattern` now takes an `avoid` flag that rejects a draw hitting three of the four anchors (or both half-bar downbeats), retrying six times before falling through to Euclid, and perc 2 no longer accepts perc 1's exact pattern. Measured over 1,800 corpus tracks, before -> after: clap on 3+ kicks 11% -> 0%, snare 10% -> 0%, perc1 25% -> 5%.

*This is also the answer to a report I mishandled earlier.* When "the kick and a handclap sound together for a long time" was raised, the 909 handclap was fixed (v1.251) and the resident clap measured at 0% -- but that measurement was made without `waivops-tables.js` loaded, so it only ever exercised the Euclid fallback. Every pattern statistic quoted in this reference before v1.276 has the same defect.

**The "house" family never existed.** `wvPref` puts `house` first for six named genres and for any genre containing "house", but the extraction only produced tech, tr9, tr8 and nrg. `find()` then resolved ONE family up front, so tech house, filter house, soul house, micro house and lo-fi house fell through to tr9 -- which has no clap, snare or perc at all -- and lost those roles entirely. `wvPattern`/`wvVel` now take the whole preference list and fall back per ROLE. Measured: tech house `tr9` -> `tech,tr9`.

**The stab velocity column is constant.** `nrg.stab.v` is 0.728 at every step, so corpus chord dynamics were flatter than the fallback's `.5+r()*.3`. `wvVel` now returns null when a column's range is under 0.02, so a constant column reads as a missing one.

**Karplus-Strong could never play in tune.** A DelayNode inside a feedback cycle has its `delayTime` clamped to one render quantum (~2.9 ms), so every note above ~344 Hz collapses to the same pitch -- and the chord is voiced an octave up, so effectively all of them. The `pluckstr` branch is disabled and substituted with `felt` at the top of `playChord` until it can be rebuilt as a rendered buffer or a worklet.

**Two writers on the chord delay.** `cdl` IS `cpp.L`, and `tick()` was rewriting its delay time from `transport.bpm` forty times a second, overwriting `sizeHarmonicDelays`' glide to the incoming track's tempo -- which during a blend is the outgoing one. That is why the ring-time work of v1.257 and v1.272 kept half-holding. `loadDeck` owns it now, and the pad's feedback is re-solved whenever `onBar` moves its delay.

**Two silent-death paths closed.** The clock Worker had no `onerror`: a CSP or blob failure fires asynchronously, so the `try/catch` never ran, `tick()` never fired and the watchdog -- which lives inside `tick()` -- could not rescue it. Now `onerror` falls back to a main-thread timer, plus a 900 ms liveness check. And `commissionCloser` ran a bare `setTimeout` with no error handling, so a throw left `state.commissioning` set and the watchdog gated off it; it now has try/finally, and a stale flag older than 10 s is cleared.

**The custom dropdown never re-labelled itself.** `themeSelects()` hides every `<select>` and draws its own button; `sync()` was a local closure, so anything setting `sel.value` programmatically updated the control while the visible text kept its old value. That is the "FULL layout with COMPACT in the menu" report, which v1.274 only half-fixed. `sync` is now exposed as `sel._dselSync` and called from `setViewMode`.


## Phase 2 of the external code review (v1.277)

Three composer findings, all harmonic or ordering. Each was verified headless over 6,000 tracks with `waivops-tables.js` loaded.

**1. The scale was decided before the key was.** `SCALE` was bound from the style profile, and only afterwards did the relative-major pivot move `rootMidi` up three semitones. Every scale-driven writer — the Markov bass, the folkrun arp, the lead, `boxMel`, the anthem — therefore kept walking minor-mode offsets underneath a major tonic. `SCALE` is now derived after `isMaj`.

The same finding's second half: twelve styles carry `majorOdds`, and a style that defines its own `voicings` had that pool used verbatim regardless. The four cases the review named, all now measuring clean:

| style | was | now |
| --- | --- | --- |
| soul house | minor chords on a relative-major root, printed "C maj" | major chords on C, printed "C maj" (39/120 at 8A); minor chords on A, printed "A min" (81/120) |
| downtempo | A-major chords printed "A min" — a three-position Camelot error | quality and name agree on both branches |
| braindance | mixolydian scale, default *minor* pool: a cross-relation on every bass third | major chords over the mixolydian third |
| filter house | `qual:'major'` inherited onto a dorian scale through a blend | reconciled to the scale before anything reads it |

Over 6,000 tracks: chord-third-vs-scale disagreement **0%**, printed-key-vs-chord disagreement **0%** (both were nonzero before).

**2. Harmony plans are built on the style's own scale.** The plan pools were written as fixed semitone offsets with hard-coded qualities — `[VI maj, VII maj, iv, v]` for the bright swing pool, `i–VI–III–VII` for loop4, a dorian IV for the phrase-end lift. That is right for **aeolian** and wrong for the **23 dorian styles**, whose sixth is natural: their ♭VI is not in the mode at all, and a ♭VI-major triad puts an A♭ against the A that the bass, the arp, the lead and the vox chops are all playing.

A degree is now a candidate only if its root, its third and its fifth are all in `SCALE`, and its quality is whatever that stacking gives. Degrees that come out diminished or out-of-mode drop out; if a pool empties the plan falls back to `static`, which is the honest answer. Two licensed exceptions: the **raised V** of a minor cadence (that is what a dominant *is*), and the tonic itself on the cluster scales that have no perfect fifth. The **lift** now only appears where the mode really gives a major IV.

**3. The bass is re-quantised, not parallel-shifted.** The bassline is written once out of `SCALE`, and the renderer moved it wholesale by the chord root — a parallel modal shift. Over a major III, VI or VII that dropped the Markov walk's minor third onto the chord's major third, the single wrongest interval available. `harmNote(tr, n, h)` now moves the note by the chord root and snaps it back into the key, preferring a chord tone when both neighbours are diatonic and never a raised leading tone on a tie. Measured across 171,360 transposed notes: **12.3% were landing outside the scale, now 0%**. Notes already in the scale are untouched, so tonic-chord bars — most bars — are bit-identical.

**4. The genre invariants run first.** The three repairs (four-floor kick grid, bass off the one, open-hat spacing) sat at the very end of composition, eight hundred lines after the writers. By the time the kick was snapped to 0/4/8/12, the hand-clap avoidance, `kickSet`, the bass gate, the **FIELD**, the groove contract, the low tom, the stab answer and the hat lean had all been derived from the un-repaired pattern — and the field exported on the track described a grid that no longer played. The clearest case was a mostly-four-floor blend: it could draw `[0,6,10]` from the other side, build the whole rhythm section around that syncopation, and then have the kick straightened out from under it.

The kick and open-hat laws now run the moment their writers finish; the bass law runs the moment the bass writer finishes; both are before anything reads them. `blendStyles` also takes `kicks` and `fourFloor` from the **same** side — they are one decision — and the bass **model** pool from the dominant side, which is what hard rule 3 (acid always runs a 303) requires.

Verified: exported field matches the played kick on 6,000 single-style tracks and 800 two-style blends; 0 grid violations, 0 bass-on-the-one, 0 non-diatonic plan degrees.

## Phase 3 of the external code review (v1.278)

### The blend did not fit inside the record

Commissioning started at a fixed **36 bars remaining**; `blendLenFor` could ask for up to **48**; and composing a track takes about two seconds of wall clock, so the successor arrived with fewer bars left than the crossfade wanted. The blend fired anyway and the outgoing simply ran out partway through.

Simulated 150,000-tick set, per persona, counting how many blends finished through the emergency *"handover complete (outgoing ran out)"* path instead of the fade:

| resident | before | after |
| --- | --- | --- |
| UNIT MIRA (patience ×1.0) | 18 of 20 | **0 of 21** |
| KASKO (×0.6) | 17 of 21 | **0 of 22** |
| VELDT (×1.5) | 20 of 23 | **0 of 22** |

The review predicted this for the patient persona; it was happening on all three.

Three bounds now apply to a blend: the tempo gap and the resident's patience (as before), what the outgoing record has left, and the **mix-out floor the piece declares for itself**. The commission window is `blendCapFor(tr)+8` rather than 36. Only pieces that *mean* their manifest get the third bound — an ordinary track's `mixOut` is a cue region, and capping every blend at 16 bars would be wrong:

- **the 56-bar drums-only bridge** declares `mixOut [24,56]`. VELDT was drawing a 44-bar blend and handing over at **bar 12**, so the bridge never held the floor alone. Now bar 24 exactly.
- **the 52-bar beatless interlude** is silent until its re-entry section at bar 40. It was getting the next record's kick at **bar 19** — through the middle of the silence that is the entire point of it. Its manifest now names bar 40 and the handover lands there for every persona.

The emergency path itself also parks the tape delay now: a `bassSwap` or a spin-down caught mid-move used to leave the incoming deck smeared for the rest of the record.

### The gain staging, written down

A Web Audio `DynamicsCompressor` silently applies a make-up gain of `pow(1/fullRangeGain, 0.6)`, where `fullRangeGain` is its own output for a 0 dBFS input. Nothing in the API mentions it and nothing can turn it off. **Three** of them sit in series:

| stage | settings (defaults) | hidden make-up |
| --- | --- | --- |
| per-deck SP-303 glue (`mxComp`) | −9.0 dB, 2.65:1 | +3.36 dB |
| master character (`comp`, COMPRESSION 50) | −19.0 dB, 4.75:1 | +9.00 dB |
| IMC finisher (`glue`) | −14.0 dB, 2:1 | +4.20 dB |
| | **total** | **+16.6 dB** |

Because each one feeds the next, three gentle stages behaved as a single **2.41:1 limiter across the entire dynamic range**: 40 dB of input arrived as 16.6 dB of output, with quiet passages lifted by up to 18 dB. Every intro, breakdown, interlude and closing fade was being pushed back toward the peaks. And the peaks — above 0 dBFS by then — met an output clip whose curve was written over `[-1,+1]` and reaches only **0.9404** at `|x|=1`. A WaveShaper *clamps* input outside its domain, so those peaks were not soft-clipped at all; they were flat-topped, with 4× oversampling paying for the privilege. This is the mechanism behind the long trail of "was X, lowered to Y" constants.

**The model now, stated once:**

1. every compressor's hidden make-up is cancelled by a computed post-gain (`compMakeup()` / `trueUp()`), so each does exactly what its settings say;
2. the character compressor carries one **written** auto make-up — the reduction it takes at the nominal **−14 dBFS** operating level, plus a deliberate 2 dB "denser reads louder" tilt (the intent of the old `1+a*.9`);
3. one **written +9.3 dB** output make-up sits before the transformer, chosen so a nominal −14 dBFS program leaves at exactly its v1.277 level;
4. the clip guard's curve is written over a **±4 domain** with a 1/4 input gain — identical below the knee, identical at 0 dBFS, genuinely asymptotic above it (a +6 dB peak lands at 1.00 instead of being sheared to 0.94).

What this does to the sound, modelled from the actual node settings:

| program level | v1.277 out | v1.278 out |
| --- | --- | --- |
| −40 dBFS | −21.7 | −27.2 |
| −24 dBFS | −7.6 | −11.2 |
| **−14 dBFS (nominal)** | **−5.9** | **−5.9** |
| −6 dBFS | −5.3 | −4.8 |
| 0 dBFS | −5.1 | −4.4 |

Loud material is unchanged within about 1 dB at every COMPRESSION setting. Quiet material sits 3–5 dB lower, which is the dynamic range the arrangements were already writing and the chain was flattening. **40 dB of input now becomes 22.8 dB rather than 16.6 dB — an effective chain ratio of 1.76:1 instead of 2.41:1.** The COMPRESSION slider also stops being a hidden loudness control: it was worth +9 dB of unasked-for gain at 50%, and the whole range now stays within ~1.6 dB at the nominal level.

### The ≈LUFS meter had one ear

An `AnalyserNode` downmixes to `0.5*(L+R)`; BS.1770 sums the mean-square of each channel with equal weight. That is a 3 dB under-read on centred material and close to 6 dB on wide material, because anything that differs between the channels partially cancels in the downmix. The auto-trim "ears" were therefore hearing the **kamerbreed pad, the ping-pong delays and the widened chord ensemble as quiet**, and pushing those tracks hotter than narrow ones — a systematic width-dependent error in the one measurement that is supposed to level the night.

Fixed: split L/R, sum mean-squares over the full 2048-sample window (the old line read every *second* sample of the downmix), gate in 400 ms blocks with the standard 75% overlap, and take sample peak from the louder channel rather than the average. The meter still only *sees* 46 of every 100 ms — an AnalyserNode cannot be asked for contiguous audio without a Worklet — so it remains an approximation, and the readout still says ≈.

## Phase 4 of the external code review (v1.279)

### Replay-by-code is exact now

Hard rule 12 promises that the same seed yields the same track, and every favourite, history entry and cue sheet ships a code on that promise. Three things broke it.

**The corpus was drawing from the main stream.** `wvPattern` consumes one call for the top/probability branch and then up to six more for rejection retries — a *variable* number, and zero if `waivops-tables.js` never loaded. Everything drawn after the hats therefore read a shifted position in the PRNG, so the same code produced a different track on a deployment without the tables or with re-extracted ones. The corpus now runs on a forked stream, `mulberry32(seed ^ 0x57415601)`.

What a fork cannot fix is that the *drawn pattern itself* depends on the tables. So the code carries `wvStamp()` — an FNV-1a hash over each family/role's bar count and pattern-list length — and pasting a code written against different tables logs a warning instead of silently playing something else.

**The code did not carry the flags the composer branches on.** `spec.interlude` gates six draws; an interlude could not be replayed at all. Codes are now **TC2**, with a flags nibble (bit 0 interlude, bit 1 night quote) and the corpus stamp appended. TC1 still parses.

```
TC2:<seed36>.<style#>.<camelot>.<bpm>.<energy>.<persona#>.<mixB>.<mixW>.<flags>.<stamp>
```

**The blend weight was continuous but the code stored two digits.** The DJ drew `w` as a float and the code stored `round(w*100)`, so a replayed 0.304 became 0.30 — and since `blendStyles` runs *first*, any pick that fell in the gap flipped and the whole track diverged from there. `w` is now quantised where it is decided.

Plus the title: it embedded the running `trackNo`, so a replayed code produced the right music under the wrong name. It comes from the seed now.

Verified over **4,000 round-trips** including 1,333 two-style blends and 800 interludes: **zero differences**, zero title differences, and zero across 800 same-seed pairs.

> **Codes saved before v1.279 will replay as different tracks.** Moving the corpus off the main stream necessarily shifts every seed's output. The old behaviour was the bug — the same code was already producing different music on different deployments — but the discontinuity is real and one-time.

### `w = 0.5` gave the blend to the wrong style

Chasing the review's remark that *"an acid 70% / tech house 30% commission has a 30% chance of violating hard rule 3"* found something bigger. `blendStyles` picked its dominant side with `dom = w<.5 ? A : B`, so at **exactly** 0.5 the dominant side — carrying every un-blended enabler *and every hard rule* — went to the SECONDARY style.

That is not a rare boundary. The DJ draws `w = min(.5, .2 + r()*(.3 + .2*(VARIANCE-1)))`, so the clamp lands on 0.5 exactly; at VARIANCE 200% that is about **40% of all two-style commissions**.

Measured over 20,000 acid commissions: **308 came out without a 303**, every one of them at w=0.5. The same flip was quietly swapping `fourFloor`, the kick pool, the voicings, the snare mode, `rumCap` and the rest onto a style the commission never named. Ties now go to the style that was commissioned. **0 of 20,000.**

### The energy cap was not a cap

`E = min(energy, S.eCap)` was applied once, and the arrangement grammar then wrote `e:E+2` at both peaks — so the cap was honoured everywhere *except the two moments per track where it matters*, and ambient techno's `eCap:6` became an 8 at the drop. At the other end `e:E-1` and `e:E-2` were unclamped, so a replayed code with `energy:1` wrote `e:0` for its groove, which the renderer reads as `sec.e||5` — a zero-energy section playing back as a five. One clamp pass now runs after every grammar, including the epic-length and interlude rewrites. **0 of 29,365 sections out of range.**

### ECO, finished

| | before | after |
| --- | --- | --- |
| master saturator | eco-aware | eco-aware |
| per-deck `mxSat` | eco-aware | eco-aware |
| master transformer (`xf`, 2×) | always on | eco-aware |
| master clip guard (4×) | always on | eco-aware |
| per-deck dub-wash (2×) | always on | eco-aware |
| per-deck rumble drive (2×) | always on | eco-aware |
| three per-**note** drives (2×) | one of three | all three |

Oversampling in Chrome is a polyphase resampler per node; on a per-note shaper that is set-up cost plus double the shaping work for every note the track plays. All of them now route through one `OS()` helper.

`makeSatCurve` also built a fresh 4 KB `Float32Array` on **every call**, and four of its callers are per-note — a dense bar handed the garbage collector dozens of allocations a second at exactly the moment the audio thread had least to spare. Memoised on `k` rounded to two decimals: **five tables cover the entire file**.

And `setEco(false)` was overwriting the track. It slammed the chord hall to a flat `.28`, overriding raster's deliberate `.05` and every `precise` track; it never restored the percussion room at all, so one eco toggle left a deck permanently dry for the rest of the record; and it dereferenced `d.audio` without the guard the loop above it already had. It now asks `applyMfx` for the numbers the track actually wants — verified over four toggles on a raster track, whose `.05` survives all of them (it used to come back as `.28`, 5.6× more hall than the style asks for).

## The pad and chord lanes (v1.280)

Reported: *"the pads and chords sound anemic, especially in intros… sometimes the synth sounds overdriven, that doesn't sound good for pads."* Five causes, none of them taste.

### 1. Two compressors Phase 3 missed — and they were the worst two

`padCmp` and `cCmp` are `DynamicsCompressor`s like the three the v1.278 gain-staging pass fixed, so they carry the same undocumented `pow(1/fullRangeGain, 0.6)` make-up. Nobody had compensated them:

| lane | settings | hidden make-up |
| --- | --- | --- |
| pad (`padCmp`) | −22 dB, **6:1**, knee 8, 20 ms | **+11.0 dB** |
| chords (`cCmp`) | −20 dB, **5:1**, knee 8, 15 ms | **+9.6 dB** |

Those are the two largest uncompensated stages in the file, and they sat on exactly the two lanes in the complaint. What that does to a sustained voice:

| pad lane in | v1.279 out | v1.280 out |
| --- | --- | --- |
| −34 dBFS | −23.0 | −24.8 |
| −28 | −17.0 | −18.8 |
| **−20 (reference)** | **−10.9** | **−10.9** |
| −16 | −10.0 | −7.6 |
| −12 | −9.3 | −5.3 |
| −8 | −8.7 | −3.6 |

Read the old column from −18 to −6: **two dB of output for twelve dB of input.** The pad could not get louder. That is "anemic" — not a tone problem, a dynamics problem.

Both were installed as emergency backstops (v1.224, v1.237) while the lane was fighting the chord/pad runaway. Every actual cause of that runaway has since been found: the orphan `fx.fb` and the chord delay's double writer (v1.276), the unsolved ring times (v1.277), the 16.6 dB make-up stack (v1.278). The backstop was doing a level control's job because it was the only thing standing between the lane and a bug.

So the ceiling moved to `laneGuard()` — a soft-clip WaveShaper over a ±4 domain. That is what a ceiling should be: nothing below the knee, no make-up, no attack, no release, cannot pump, cannot be exceeded. The compressors became glue (**2.5:1 / 60 ms** pad, **2.2:1 / 35 ms** chords), each with a make-up computed by `laneMakeup()` as *exactly the level the old stage delivered at −20 dBFS*. The legacy settings stay in the call so the calibration is reproducible rather than a magic constant.

**A 20 dB swell now arrives as 18.5 dB (pad) and 19.0 dB (chords), against 13.3 and 15.2.**

### 2. On every iPad, pads and chords had no reverb at all

ECO unhooked `cRvIn → cRv`. That was the largest single saving ECO made — and that send is the *entire* space of the pad **and** the whole chord group. `LITE` turns ECO on before the page has finished loading, so on the machine the report came from, pads and chords were bone dry by default.

Convolution cost scales with the tail, so ECO now swaps the 4.5 s hall for the 1.6 s room rather than removing it: about a third of the work, and the pad still has somewhere to be. Wet lifted .28 → .34 in ECO, since a shorter tail carries less energy.

### 3. ECO was the crunchy mode

The per-note drive attenuator normalised by `sqrt(notes × dets)`, and ECO halves `dets` — so every voice hit its own `tanh` shaper **3 dB harder in ECO than out of it**. The *summed* level came out right, which is why it was never spotted; the distortion did not. The drive input is now normalised against the full voice count either way, and the missing level is made up after the shaper, in the envelope.

### 4. A pad was being driven like a stab

`tanh(1.45)` is a stab's curve — its grit is gone in 200 ms. A pad held for two bars through the same curve is distortion with no way out, and it is the whole section. Pad mode uses `tanh(1.15)`.

### 5. `padDry` was double-attenuated

v1.229 rescaled the node to `.40` so that `.40 × .82` through the mid/side decode equalled the old `.34`. The per-bar writer kept writing `.34`. The rescale never took effect: the pad has been playing **1.7 dB under its own spec** since v1.229, and 6.9 dB under it outside intros and breakdowns.

### Then, phatter, on request

- pad reverb send `.32 → .45`, delay send `.42 → .50` (both were sized down in v1.224 while the lane was fighting the runaway)
- pad lane lowpass `2600 → 4200 Hz` — 2600 reads as dull on the one section where the pad is the entire track
- the sub-octave under a pad `.12 → .19`. Stabs keep theirs: a stab's weight is its transient, and the kick owns that region.

## The last two review items (v1.281)

### The sidechain clicked

`duck()` and `duckRumble()` both opened with `cancelScheduledValues(t)`. That removes every event at or after `t` — **including the end of the recovery ramp that is currently in progress**. The parameter's scheduled value then reverts to whatever the last surviving event set, which is the *bottom* of the duck, while the audio thread has already rendered its way most of the way back up. The next line then jumped it to 1. Two discontinuities per kick, in a gain that multiplies sustained bass, chords and pads.

At 124 BPM the kicks are 484 ms apart and the 240 ms recovery has finished, so there was nothing left to cancel and nothing to hear. It bit on everything faster: drum & bass eighths above 170 BPM (172 ms), the sixteenth-note stutter turnaround (107 ms at 140), the phrase-turnaround double kicks (117 ms), and the low tom's pushes.

`cancelAndHoldAtTime` is the correct call — it keeps the value the ramp had actually reached — with `cancelValuesAndHoldAtTime` as the old-Safari fallback and a best-effort `cancelScheduledValues` + `setValueAtTime(param.value)` behind that. The new duck then starts from where the last recovery got to, which is also what a real sidechain does when it is retriggered before it has recovered. The rumble's duck rides down over 4 ms rather than stepping, because that one is sub-bass and a step there is a thump.

Measured, 8 kicks per rate:

| kick spacing | cancel-and-snap events before | after |
| --- | --- | --- |
| 484 ms (124 BPM four-floor) | 7 | **0** |
| 172 ms (174 BPM d&b eighths) | 7 | **0** |
| 117 ms (double kick at 128) | 7 | **0** |
| 107 ms (16th stutter at 140) | 7 | **0** |

Event sequence per duck: `cancel → set → lin` became `hold → lin → exp`.

### The ensemble pad's node count

| engine | nodes per 4-note chord, v1.280 | v1.281 |
| --- | --- | --- |
| **ensemble** | **91** | **65** |
| felt | 68 | 68 |
| strings | 48 | 48 |
| dusty | 48 | 48 |
| rhodes | 28 | 28 |

Every detuned oscillator was given its own drift LFO *and* its own gain — two nodes per voice, so a three-note chord carried **24 nodes of nothing but detune drift**, a third of the whole chord. And a pad is *held*: at 125 BPM a four-bar pad overlaps the next one, so that cost is paid two and three times over — 182 live nodes for the pad alone.

It is also unnecessary. What the ear hears is that neighbouring voices drift *apart*; it cannot follow twelve independent rates. Three LFOs at different rates, handed out so that no two voices of the same **note** share one, give the same beating for six nodes. **182 live nodes → 130.**

A pad's drive shaper also stops being oversampled. `tanh(1.15)` on a source that soft adds almost nothing to alias, and Chrome's polyphase resampler is paid per note — on the one voice in the system that overlaps itself.

Both changes are sonically neutral by construction: the drift rates and depths are unchanged, and nothing about the level, filtering or voicing moved.

## The waivops corpus, audited (v1.282)

All seven findings in section 6 of the review, checked against the code as it stands.

| # | finding | status |
| --- | --- | --- |
| HIGH | clap/snare/perc tables are dominated by kick-grid patterns | fixed v1.276 (the `avoid` guard) |
| HIGH | no `house` family; house genres fall through to tr9 and lose clap/snare/perc | fixed v1.276 — the preference list travels and is looked up **per role**, which is the review's own `['house','tech','tr9']` shape |
| MED | `nrg.stab.v` is a constant 0.728, so corpus chord dynamics are flatter than the fallback | fixed — `wvVel` returns null when max−min < .02 |
| MED | perc and prc2 can draw the same pattern | already handled — identical draws are redrawn as Euclid |
| MED | determinism depends on whether the tables loaded and on their contents | fixed v1.279 (forked PRNG + stamp in the code) |
| MED | **the 65/35 split draws from a thin slice, and the 35% branch ignores step correlations** | **fixed v1.282** |
| LOW | **corpus hat velocities push the hat gain above 1** | **fixed v1.282** |
| LOW | **nothing says so when the tables are missing** | **fixed v1.282** |

### The 35% branch was not sampling the corpus

It sampled each of the sixteen steps **independently** from the per-step onset probability. Step independence is precisely the structure a drum pattern does not have, so the result was not a corpus sample — it was noise shaped by the corpus's marginals.

Measured over 20,000 draws per role:

| role | hits/bar | is a pattern the corpus actually contains |
| --- | --- | --- |
| tech.ch | 9.4 | **0.7%** |
| tr9.ch | 10.0 | 1.1% |
| tech.perc | 6.7 | 8.5% |
| tech.clap | 6.7 | 9.2% |

The reason the branch existed is real, though: the top-32 lists cover only **26–43%** of the bars for hats, claps and perc (kick is 77–92%), so drawing from them alone plays a quarter of the corpus over and over and never touches the long tail.

So it is a **mutation** now — take a real pattern and move one or two steps, *adding* where the corpus says onsets are likely and *removing* where it says they are not. It stays inside the idiom because it starts inside it, and it reaches patterns the top list does not hold.

| | corpus baseline | v1.281 draw | v1.282 draw |
| --- | --- | --- | --- |
| tech.ch hits/bar | 10.19 | 9.40 | **10.11** |
| tech.ch stray hits/bar | 0.52 | 0.22 | **0.49** |
| tr9.ch hits/bar | 10.91 | — | **10.84** |
| distinct hat patterns reachable | — | 32 verbatim | **1,693** |

(Percussion, clap and snare draw sparser than the raw corpus — 3.4 hits/bar against 5.5 — because the v1.276 kick-grid guard rejects the dense four-downbeat patterns. Those really are kick layers captured into the stems, so that gap is the guard working.)

The snare's `<=6` hit filter also stopped firing: 5.3% rejection → 0.2%, so a corpus snare reaches the track 39.6% of the time instead of 32.7%.

**The stamp now covers the algorithm as well as the data** (`nrav` → `46by`): a code written before this change replays a different pattern from identical tables, and announcing that is the entire point of having a stamp.

### Two small ones

**Hat velocity exceeded 1.0.** The fallback tops out at 1.0 by construction; the corpus path did not. The tech/tr9/tr8 hat tables peak at 0.830–0.836 on the offbeat, so `.45 + cv*.7` plus the `.12` jitter reaches **1.155**, and `playHat` multiplied it in without a clamp — the offbeat hat ran up to 15% hotter than anything the fallback could produce, on exactly the step the corpus accents hardest, with `hatLean`'s ×1.2 able to push it further. Clamped.

**A missing corpus said nothing.** Without `waivops-tables.js` every kick, hat, clap, snare and stab pattern quietly reverts to Euclid — a different record collection — and no line anywhere mentioned it. One console warning.

### And one found while verifying: `eCap` was being lerped

`blendStyles` interpolated the style energy ceiling between the two parents. That does two wrong things at once:

- it produces a **fractional** ceiling — a raster × hypnagogic blend capped at 5.84, so the v1.279 energy clamp rounded a section to 6 and then clamped it back to 5.84, a non-integer energy the renderer was never written for (293 of 25,920 sections);
- and it lets a blend **raise** the ceiling of the style that was commissioned. Night bus caps at 6 because night bus is not a loud record; blending it half-and-half was quietly licensing energy 8.

A cap is a rule, not a parameter. It comes from the dominant side now, like `fourFloor`, `kicks` and the bass pool. **0 of 25,878.**

## Review status at v1.283

The external review contains **88 findings**. A full re-audit at v1.282 found that the four "phases"
had closed 26 of them — the audible and composer work was done, section 5 (UI, export, recorder,
offline render, MIDI) was barely touched, and **two HIGH findings were still open**. v1.283 closes
54 more.

| | v1.282 | v1.283 |
| --- | --- | --- |
| Fixed | 26 | **80** |
| Partial | 13 | **6** |
| Not fixed | 49 | **2** |

The two remaining open findings (`365`, `460`) are the same edit: thirteen genre lookup tables and a
density-override table that both belong in `STYLES` as fields with defaults. The six partials are
each the structural half of something whose defect half is fixed. Full per-finding detail lives in
`review-status.md`.

### The two HIGHs that were still open

`id="grooveView"` was on two elements — a span in the song definition and a div under the pattern
grid — and both writers resolved to the first, so the grid line never updated and the other
flip-flopped between two unrelated strings.

`renderSet` ran a bare `tick()` inside its suspend callback with `AC.resume()` as the last
statement. One throw anywhere in the engine left the `OfflineAudioContext` suspended for ever:
`startRendering()` never settled, nothing was logged, and a batch parent waited for a message that
was never coming. It now has `try/catch/finally`, reports the first three errors and carries on,
and counts pending decodes so a slow sample is waited for rather than rendered as silence.

### Notable fixes

**The echo throw leaked a feedback loop per throw.** `echoThrow` builds a fresh ping-pong and
disconnected only its input and output — the `L → R → f → L` cycle stayed wired, and a connected
cycle cannot be collected. Measured: 40 throws added 45 reachable cycles to the graph; now 0.
`pingPong` returns a `dispose()` that zeroes the feedback gain and cuts every node.

**Five teardowns were on the wrong clock.** `setTimeout` is throttled to one second on a hidden tab
and to one *minute* after five minutes hidden; an offline render advances its timeline hundreds of
times faster than the wall clock; and a paused transport leaves the audio clock still while
`setTimeout` keeps counting. All five now schedule from a zero-length `BufferSource`'s `onended`,
which is the audio thread's own schedule and behaves identically in both context types.

**Renders are reproducible.** Everything downstream of the composer called `Math.random` directly —
the impulse responses, the vinyl crackle, the siren, the sample-slice offsets, the auto-pans, the
vocal chops, the whole DJ planner, *and the per-track seed itself*. So `?edit=<code>`, which exists
to reproduce one exact track, came out different every time. One `RND` now serves all of it:
`Math.random` during a live set, a seeded stream during any render. `?render=30&seed=N` repeats a
whole set; without a seed one is drawn and printed so a render worth keeping can be repeated.

**`endTrack` scheduled at the wrong time.** Every fade, gain snap and filter park was anchored to
`NOW()` while the triggering step was at `when` — up to 140 ms ahead normally and **2.4 seconds**
ahead on a hidden tab, so the outgoing deck faded out two seconds before the bar it was supposed to
end on and the slam's tape stop began before the record it was stopping.

**A reused deck remembered the last record.** Whatever the previous track left on that deck — a
filter sweep parked mid-arc, a wound-up resonance, a bassSwap's killed low band, a half-finished
flip slice, a ducked pump — was still there when the next one loaded, so the blend faded *in* to a
deck that was already filtered. Everything the transitions touch is now parked at load.

**"Phrase-aligned mix-in" was not phrase-aligned.** The blend length was any integer from 12 to 48,
so a 29-bar blend put its midpoint — where the bass swap and the low-end trade happen — five bars
into a phrase. Both decks are phrase-locked to 8 bars; the crossfade between them now is too.

**The MIDI export ignored the harmony plan.** It read `tr.bass` and `tr.chords` straight — the one
chord the track was written on — so a swing, a breakdown shift, a four-chord loop, a jazz
progression and the gear change were all absent, and a track whose point is its progression
exported as four minutes of one chord. It now calls `harmAt` and `harmNote`, the same two functions
the renderer uses, and closes a ringing pitch before repeating it.

**Batch IPC accepted a WAV from anywhere.** The only check was a seed match, so any window at any
origin could post `{t:"esBatchWav", seed, buf}` and have it written to the user's chosen folder as a
finished track. It now requires the message to come from the frame the batch created, at this
document's own origin.

**HOW IT WORKS is generated in part (v1.369).** The panel's counts are not written in the prose.
`installBenchWiring` builds a `howCounts` map from the engine itself — `STYLE_NAMES.length`,
`Object.keys(STYLE_CONTRACTS).length`, `PRODUCERS`, `PERSONAS`, `ARCHETYPES`, `THEMES`, and four
`uniq()` sweeps over the style table for distinct bass models, chord engines, arrangement grammars
and scales — and writes each into a span (`howStyleCount`, `howContractCount`, `howProducerCount`,
`howPersonaCount`, `howArchCount`, `howThemeCount`, `howBassCount`, `howChdCount`, `howArrCount`,
`howScaleCount`). Add a style, a contract or a chord engine and the panel updates itself. Only
`howVoiceCount` is a literal, because the 49 voice generators are function declarations and cannot
be counted from inside the running program; `tests/z-how-it-works.js` counts them in the source and
fails if the literal drifts. That suite also holds the panel to its other claims: the 33 mechanisms
it names by name must still exist, and the three statements it makes about what the program will not
do — silence when a sample layer is empty, nothing uploaded, the limits it admits to — must be present.

**The sweeper (v1.370).** `trackAudioContext` gives every node made on the live context outside
`captureGraph` a `SWEEP` record `{src, ins:Set, outs:[[target, ...indices]], swept, pinned}`.
`AudioNode.prototype.connect/disconnect` are replaced once (`installSweep`; the harness, having no
prototype, gets per-instance wrappers through `RAW`): `sweepConnect` records the edge, adds the
caller to the target's `ins` (or marks the target `pinned` when the caller has no record, i.e. is
permanent or was made outside deck scope), and restores a swept target first; `sweepDisconnect`
forgets the edges it removes. Each source gets an `ended` listener that calls `sweepRelease`:
every downstream node whose `ins` is now empty, not a source, not pinned, is `sweepOut` -- native
disconnect-all, `outs` kept -- and the cascade continues below it. `sweepRestore` re-connects a
swept node's recorded `outs` (restoring swept nodes below it first) and is triggered by any
connect into it. Offline contexts are not wired (`live` is `typeof ctx.startRendering!=='function'`).
`AH` is the census (`made`, `freed` via `FinalizationRegistry`, `transient`, `swept`, `restored`,
`load`, `under`); `audioCensus()` subscribes to `AC.renderCapacity` where present; `audioReport()`
is printed by the scheduling button next to `perfReport()`.

**Tempo-synced delays are set at load (v1.370).** `sizeTempoDelays(d,tr,t0)` runs in
`loadDeckBody` right after `parkDeck`: `cancelScheduledValues(t0); setValueAtTime(v,t0)` on
`aDl/aDlR` (`bt*tr.arp.dl`), `mDl/mDlR` (`bt*tr.modular.dlBeats`), `padPP.L/R` (`bt*.75`),
`pDl/pDlR` (`bt*tr.voice.pfx.dlBeats`) and `cpp.L/R` (`bt*1.5`), with `bt=60/tr.bpm`. The onBar
glides (tau .5-.6) are unchanged and now only follow a moving tempo.

**The pad stops below the stabs (v1.387).** `PLAN.pad` computes `ceil = min(stabNotes) - 2` and
maps every voice through `fit(v){ while(v>ceil) v-=12; return v; }` before dedupe and sort.
`stabNotes` is the pad's own `PLAN.chord` result when the two agree on rootlessness, and a second
`PLAN.chord` call with the stab lane's own `rootless` (`tr.rootless && o.bassPlaying`) when they do
not -- the pad's internal call also considers `P.triad`. Consequences worth knowing before touching
this: the pad's lowest note is no longer necessarily its root (a fitted fifth can sit below it),
and where the stabs themselves state the root an octave down the whole pad moves under them. Tests
that want "the pad is built on the root" must ask for the root's pitch class, not for `ns[0]`.
The composer's octave-drop guard (`padV.oct -= 12` while `shared() >= 2`) is still there and now
rarely fires; the seam is enforced per chord at planning time instead.

**Nothing may throw inside a scheduled step (v1.387).** `runDeck`'s per-step try/catch exists so
one bad note cannot stop the clock, and it reports at most once per set via `state._schedWarned`.
That makes a real defect inaudible as an error and visible only as missing music, which is how
v1.372's temporal-dead-zone read survived: it threw on every step where a chord landed, skipped
the step, and took the pad restrike, the vocoder, the modular and the arp with it.
`tests/ad-no-thrown-steps.js` schedules every style twice on both decks and fails if the catch
fired at all. Any change inside `scheduleDeckStepBody` should be run past it.

**Lane gates and the resting readout (v1.388).** About a dozen conditions can rest a lane that has
notes written for the step: the section mask (`sec.m.ch/bs/p/...`), FOCUS (`fgFocus`), CONTRAST
(`fgNaked`, `fgGut`), the theme's withholding (`thOff(motif)`), the bar mutations (`M.stabSkip`,
`M.edit==="bassRest"`), dub gaps (`dpGap`), exposure thinning (`exposeThin.*`), the hook's answer
(`hookAns`) and the phrase's stop (`phStop`). Each gate that rests the stabs, the arp or the bass
calls `laneResting(d,lane,why)` at its own site, using its own locals; `laneRestingNow(d,maxAge)`
returns the entries newer than eight beats and `paintResting()` (in `uiLoop`) dims the grid row and
writes `#restingWhy`. The reader must never derive a reason -- if a new gate is added, it reports
itself there and nothing else changes.

**FOREGROUND defaults (v1.388).** `state.fgFocus` is **false**, `fgRisk` and `fgContrast` true.
The three buttons no longer carry `active` in the markup; `fgSync()` runs every frame in `uiLoop`
so the buttons cannot drift from the flags. `#fgBtn` still sets all three together. None of the
three is captured in a track code: the same code composes identically with them on or off, so a
code sent to another machine can sound different from the one it was taken from.

**The two pattern views are not claims about the present.** `paintGrid` paints a synthetic section
(`gsec`, every mask 1, `e:5`, `f:.6`) on purpose, and `buildArrangement`'s lane rows are the
section masks alone (`R("CHORDS",...,(b,m)=>m.ch)`). Neither knows about the other gates. If either
is ever made to look live, it must read the engine, not re-implement the gates.

**Segment motion selection (v1.389).** `musicBuildSectionMotion` draws each move from the whole
`available` pool with a front-weighted index (`pool[Math.floor(pool.length*Math.pow(r(),1.8))]`),
so `STYLE_MOTION_PREFS` and the per-producer preference order weight the draw without excluding
anything. The old `m===0 && drumsHere` filter, which forced the first move of every section with
drums onto the hat/perc/kick lanes, is gone. `MOTION_REACH` (1.45) multiplies `depth` and the
result is clamped to the kind's `lim`, so per-kind bounds -- and the renderer's own clamps, e.g.
the hat's 4.5-12 kHz -- stay the authority on how far anything can move. Balance after the change,
over 400 records: 70% of moves on drum lanes (was 83%), 22% on chordFilter/padFilter/bassFilter/
drumLow (was 13%), all 17 kinds reachable. The ramp window is unchanged at a median of six bars.

**Chord/pad separation is enforced in two domains (v1.390).** Symbolically: the engine test and
family test in `composeTrackRaw` (via `CHD_FAM`) and in `musicEnsureChordPadSeparation` (via
`musicPadFamily`), plus the note seam in `PLAN.pad` from v1.387. In audio: nothing chord-derived
may reach `padIn`. The second is a real and separate requirement -- `playDerivedWash` satisfied
every symbolic guard while playing the chord lane's rendered performance an octave down into the
pad bus, on 77% of records with both lanes. It was removed at v1.390 and `derived.wash` is pinned
to 0; `derived.reverse` is unrelated (a riser into `d.audio.dry` before a peak). The check lives in
`x-pad-chord-separation`: it supplies `tr._rs` by hand (the harness cannot run an offline render,
so `musicSourceBuffer` is otherwise null and the check is vacuous), calls `playPadChord` directly
(the arrangement may not strike the pad in the bars under test) and tests graph REACHABILITY to
`padIn`, not a direct edge. Any future layer that feeds the pad from the chord source must fail it.

**Why the chords and the pad fall silent together (v1.390).** Every node downstream of `cBus` is
also downstream of `padIn`: the pad's reverb send feeds the chord hall (`padRvWet -> cRvIn`, v1.302)
and returns through `cRvWet -> cBus -> cLp -> cCmp -> cTrue -> cMk -> cGuard -> tGate -> pump`. The
pad's dry and delay paths bypass that chain, so a dead chord chain removes the chords entirely and
the pad's tail with them. The two lanes are also the only users of `cleanBusGuard`, so a guard
failure hits exactly that pair. `guardReport()` (folded into `audioReport()`, printed by the
scheduling button) names each guard's mode, a missing worklet node, a module-load error and the
number disposed -- `dispose()` deletes the guard from `info.guards`, so `info.gone` counts it.

**The shared room (v1.391).** One convolver per deck, `cRvIn -> cRv -> cRvWet -> cRvLp -> cRvOut ->
pump`. Fourteen call sites send into `cRvIn`; the return no longer passes through `cBus`, so it
misses `cLp`, `cCmp`, `cTrue`, `cMk`, `cGuard` and `tGate` by design. `cRvOut.gain` is set in
`mkDeckAudio` to `cTrue.gain.value * cMk.gain.value` -- the chord channel's static make-up, copied
on the adjacent line so the two cannot drift. `cRvLp` is a fixed lowpass: built at 3100 Hz, set
once per record in `applyMfx` from `tr.voice.chd.lp` clamped to 900-6000, and never automated
(exactly two writes to `cRvLp.frequency` exist, and `tests/ag-shared-room.js` asserts that).
Any new voice may send into the hall; nothing may return it to a lane bus.

**Guards that report (v1.392).** `swallowed(where,e,tellTheUser)` is the reporter for catch blocks
that sit around real work: console warning with place and reason, once per session via the
`SWALLOWED` set, plus a DJ-log line when `tellTheUser`. Used by `validateTrack` (repairs and style
checks -- console only, it is a developer diagnostic), `nightReview` and `saveNight` (both tell the
listener), `bandWatch` and the appetite-table coverage check. The rule this encodes: an empty catch
is correct where the *operation* is optional (a disconnect, a manifest that may not exist, a
disabled storage API) and wrong where the *check* is the thing being protected, because then the
catch hides the guard rather than the error.

**The empty-catch rule (v1.392).** An empty catch is correct where the *operation* is optional:
teardown (`disconnect`, `stop`, `close`, `terminate`, `removeItem`...), feature detection
(`navigator.*`, `mediaSession`, `audioSession`, `matchMedia`), browser storage, a sample-manifest
fetch (the silence-when-empty law), a lone `console.warn`, or a body under 90 characters. It is
wrong anywhere else, because then the catch hides the check rather than the error and a broken
guard is indistinguishable from a passing one. `tests/ah-guards-report.js` classifies all of them
on every run and fails on the remainder; the classification lives in the test's prologue, in plain
Node, because an earlier version ran inside the eval'd template literal where the regex escapes
were eaten and it reported zero empty catches in a file with 123.

**Perc 2's per-record colour (v1.393).** `voice.prc2` carries `tone`, `q` and `ratio` alongside the
existing `mode`, `f`, `dec` and pan fields. They are drawn from `mulberry32((seed^0x50524332)>>>0)`,
a fork, so adding them did not shift the main composition stream and pre-v1.393 track codes still
resolve to the same records. `playPerc2` consumes them: `tone` multiplies whichever filter the mode
uses (the shaker's bandpass centre, the rim's 900 Hz highpass, the metal's 2200 Hz highpass), `q`
is the shaker's bandpass Q, `ratio` is the metal's second partial. All three fall back to the old
constants if absent. The rim's decay is `.03*(vc.dec||1)`; before v1.393 it was a fixed .03 and the
rim ignored `dec` entirely. `MIX.prc2` is .47 (was .62) and the slider markup says 47.

**Shipped defaults that markup must match (v1.394).** Two controls have no boot-time sync from the
DOM the way `syncMixFromFaders` gives the mixer, so their constant is the source of truth and the
markup merely paints it: the three FOREGROUND switches (`state.fgFocus` false, `fgRisk` and
`fgContrast` true -- `fgSync()` in `uiLoop` keeps the buttons honest from v1.388) and the VARIANCE
dial (`VAR_DEFAULT=1`, slider `value="100"`, label `100%`). `VARX()` clamps `state.variance ??
VAR_DEFAULT` into 0..2. `tests/ae-lane-resting.js` asserts both against the markup.

**Sampled kit roles are monophonic (v1.395).** `playKitHit` keys a choke slot per role from
`{kick:"kick",snare:"snare",clap:"clap",perc:"perc",hat:"hat",oh:"hat"}` and holds the ringing
voice in `d.kitVoice[slot]` (reset to null in `loadDeckBody`). A new hit on a slot ramps the
previous voice to silence (tau .008 for hats, .012 otherwise) and stops its source 60 ms later.
`crash` and `sub808` are intentionally not in the table. Before v1.395 only hat and oh were
choked, so any pack whose perc, snare, clap or kick files run longer than the gap between hits
stacked copies of itself -- and most packs contain such files. The outer `src.stop(t + (hat?1:2))`
cap remains, but it is a backstop, not the mechanism.

**`isBreakdown` and the framing sections (v1.396).** Order matters: the named list
(`breakdown`, `middle8`, `dub`, `interlude`) returns true; then `intro`, `prelude`, `outro` and
`re-entry` return **false**; only then does the v1.283 behavioural test run (energy below the
track's mean minus 0.5, and the kick or perc mask off). Without that middle step the framing
sections satisfy the behavioural test by nature, and `harmAt`'s `breakShift` branch borrowed its
chord in the intro and the outro -- the key stated wrong and never resolved. Callers: `harmAt`
(the shift), `themeAt` (which excludes the framing sections itself anyway) and `dpGap` (dub gaps,
which may now fall in framing sections: 2.45% of bars on records carrying a dub plan).

**Section role vs section name (v1.396/v1.397).** Rules about what a section *is* must ask
`isBreakdown(sec,tr)`, never `sec.n==="breakdown"`: `song` calls its low section `middle8`, `strip`
calls it `dub`, and `interlude` counts too. The lead's window (playback, `buildArrangement`'s
`leadWin`, and `exportMidi` -- all three must agree) is `isBreakdown(sec,tr) || sec.n==="peak II"`;
`peak II` stays a literal because it means the second peak specifically. `validateTrack` drops a
lead when no section can host it and narrates that through `clog`, NOT through the `bad` list --
`bad` becomes `tr.violations` and `validScore` treats any entry as "something needed repairing",
so filing a form/lane mismatch there marks a legal record invalid.

**Heavy work never runs on a scheduler tick (v1.398).** `resamplePerformance` claims `_rsBusy[key]`
synchronously and defers the build (`const build=()=>{...}; if(RENDER.on) build(); else
setTimeout(build,0);`). Its callers are both inside ticks -- `resampleChords` via `loadDeckBody`
(a handover calls it from the outgoing deck's onBar) and the stab lane on a new transposition --
and the build is a few hundred nodes plus an OfflineAudioContext. Deferring is safe because every
consumer plays the stab live while `tr._rs[key]` is absent. `RENDER.on` must stay inline: the
offline render drives the clock by hand and never yields to a macrotask. If another expensive
builder is added, the same rule applies: claim the slot on the tick, do the work off it.

**The paint loop's element caches (v1.399).** `GRID.labels` and `GRID.cells[step]` are filled by
`buildGrid` and reset by it (`GRID.lit=-1`); the playhead toggles `ph` on `GRID.cells[old]` and
`GRID.cells[new]` instead of querying the DOM. `byId(id)` memoises in the `BYID` Map and is used
ONLY by per-frame callers (`lit`, `syncForceBtn`, `fgSync`, `drawBigVU`, `paintResting`) -- do not
use it for anything whose element is rebuilt, because the cache has no invalidation. `lit` and
`fgSync` keep `_lit`/`_fg` on the element and skip the class write when unchanged; `paintResting`
keeps a signature of the resting lanes and returns early when it matches. Any future per-frame
work should follow the same rule: look the element up once, and write only on a change.

**VU repaint rules (v1.400).** The per-channel meter loop keeps the last written string on the
element (`_vw` for `vuEls`, `_vh` for `mvuEls`) and writes only on a change; the string is
`Math.min(100,m.lvl*135)+"%"`, unrounded, so the rendered result is identical to before. `vuEls`
live inside the `#mixer` `<details>` and are skipped while it is closed; `uiLoop._mixWasOpen`
tracks the fold and clears `_vw` on the frame it opens. `mvuEls` (the `#mstrip` beside the summary)
must NEVER be skipped -- it is visible in both states by design. Note for future harness work: the
`mv_*` ids are built at run time, so they do not exist in the test DOM and cannot be measured there.
