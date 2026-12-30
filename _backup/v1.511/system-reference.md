# The Endless Set — System Reference

Complete technical reference for the generative club system: every instrument, note generator, effect, and the rules that orchestrate them. Everything is generated in the **symbolic domain** — notes, patterns, grooves, synth parameters — never raw audio. A Composer writes records, a fixed Renderer synthesizes them live, and a DJ mixes them forever.

Sections 1–9 describe the engine **as it is at v1.489** (v1.490's changes are summarised in the history's second-to-last note and in `CHANGELOG.md`, and sections 1–9 are not yet rewritten for them; v1.491's, every style's intro reveal, is written into the segment motion paragraph and its note; v1.492's, the modular lane's ten families, into the modular paragraph of section 4 and its note; v1.493's, segment motion as long as its section, into the segment motion paragraph and its note; v1.494's, the quiet opening set in front of the record, into its note; v1.495's, five small fixes, into its note; v1.496's, the emulator that refuses what Chrome refuses, into its note; v1.497's, the trim measured at the first peak, the modular at one level and the drums through a whole reopening, into its note; v1.498's, the grit lane, into its note; v1.499's, the record lined up shown on its deck, into the last note and the paragraph after the desk's, in section 9; v1.500's, the output limiter's release and the track code's door, into its note and the paragraphs on the master chain (section 6) and on track codes (section 9)), checked claim by claim against the code and against composed records at v1.461–v1.462 and brought to v1.464–v1.489 where they changed them; the gaps that check found are closed in v1.463 (section 15 of the architecture document lists them and what became of each), the logic and DSP errors the v1.463 scan found are fixed in v1.464 (section 16 there, and the note in the history here), and the 48 findings of the v1.470 scan (`scan-v1.470.md`) in v1.471 (the note at the end of the history here). Everything after them is history: notes written as the engine changed, each true when it was written, in the version its title names — where a later version changed something, sections 1–9 say how it is now. The architecture document (`endless-set-architecture.md`) is the design overview; `CHANGELOG.md` is the full log; the HOW IT WORKS panel in the app is the plain-language version, its counts read from the engine as it loads.

---

## 1. The fixed frame

**Seeds.** Every record grows from one 32-bit seed through a mulberry32 PRNG (a fresh draw is 31-bit; the sketches and curation candidates derive theirs as `(base ^ imul(i, 0x9E3779B1)) >>> 0`); the same seed under the same recipe always writes the same record. A live commission composes in a timer and takes its seed from the unseeded `RND`, so two live nights diverge at their first commission; a render composes each commission inside the outgoing deck's step, so its seed comes from that step's re-seeded stream and a render given `&seed=` repeats. Seeds carry no uniqueness check. What fixes a record is the whole recipe the TC8 code carries (§9): seed, style, key, tempo, energy, producer, persona (a guest's name and hands since v1.471), blend, the interlude / night-quote / speech-boost flags and motif, the corpus stamp, the sample room and picks, the options, and the sketch comparison that picks the take on replay. Forked streams keep a writer whose number of draws varies from moving everything after it: `r` writes the structure; `rw` (seed ^ `0x57415601`) takes every corpus draw, so a deployment without the tables writes a closely related record rather than a different one (not the same one with other drums: 20 of 60 measured also differ in bass line, stab steps or chord sends); `rb` (^ `0x42415353`) is the bass writer; `rc` (^ `0x434F5550`) the groove contract, low tom, stab answer and stab velocities; later forks hold the arp's tone (`0x41525002`), the organ and rhodes fields (`0x4B455953`), the live-jam draw (`0x11FE`) and the harmonic floor (`0x4A11C0DE`), and the music layer draws from `musicRng(t,name)` = seed ^ `musicHash(name)` — the vocal slice family from one of its own since v1.471 (`slice-family`: as the concept stream's third draw it moved on a replay, which pins the strategy and the ending and skips their draws, so a replayed code chopped other slices).

**Every step its own stream.** `scheduleDeckStep` re-seeds `RND` for each 16th and restores it after — `mulberry32(seed ^ musicHash('event:'+step))` on a developed record (every record this build composes), `seed ^ imul(step+1, 0x9E3779B1)` on one replayed from a legacy code — so everything drawn at playback (the gestures and DJ planning inside `onBar`, the noise-bank pick, pans, LFO phases) is a function of (seed, step). Draws behind a sample load take a key instead of the cursor (`keyRnd`, FNV-1a of its arguments); per-hit humanisation in the voices is seeded from the schedule time.

**Transport.** One shared clock for both decks. A blob Worker posts every 25 ms and each message runs `tick()`; a main-thread `setInterval(tick,25)` takes over when the worker cannot start, errors, has not ticked 900 ms after start, or falls silent for 4 s (`clockRescue`). Each tick schedules every 16th up to the lookahead on the sample-accurate audio clock: 0.14 s steady, 0.9 s while a commission or a heavy task holds the main thread, 2.4 s on a hidden tab; a step is as long as the tempo that plays it, read as each deck runs and again as the clock moves on (`stepDur()`, v1.471: worked out once before the decks ran, a slam's cold drop took the outgoing's step length and its downbeat stood 38 ms late at 120 → 92 BPM, 32 ms early at 126 → 172). Beatmatching ramps `transport.bpm` toward `targetBpm` by 2% of the gap per scheduled 16th (4.5% in a transition whose blend is under 24 bars), and a **tempo wander** of ±0.15 BPM (`0.1·sin(t/47) + 0.05·sin(t/13.7)`) rides on the target. Tempo is clamped to 60–200 BPM with NaN guards, a tick schedules at most 400 steps, and a step that throws is skipped and logged — never the clock. During a blend the incoming deck is scheduled first, and a deck loaded inside the other's step gets a second pass in the same tick (`d.pendingStart`), so a handover starts on one sample.

**Stalls and pressure.** More than 0.5 s behind, the scheduler skips to the present instead of replaying the missed steps and parks the bands, gesture layers, pump and tape layers; two such stalls within 60 s switch ECO on. `PERF` keeps a 4,096-tick reservoir of lateness and main-thread time, and every 400 ticks `perfPressure()` also trips auto-ECO when p95 lateness over the last 400 ticks exceeds 60% of the lookahead, or three of them do. A commission that never clears its flag is cleared after 10 s. The SCHEDULER row of the HOW IT SOUNDS panel shows both p95s and, clicked, prints `perfReport()`, `audioReport()`, `errorReport()` and `modeReport()` to the DJ log.

**Audio quality.** 32-bit float synthesis at the device sample rate; offline renders at 44.1 kHz.

**Clock abstraction.** Every musical clock read goes through `NOW()`: `AudioContext.currentTime` live, the hand-advanced `RENDER.clock` in a render — the identical engine runs in both worlds; the guards, the bench and the Music Lab read their own contexts. The timing model is **one clock where it matters**: a step's writes to long-lived parameters are timed at its own `when`, never at `NOW()` (setting up a silent deck at load excepted); teardowns and deferred callbacks on the music's time run on the audio clock (`atTime(t,fn)`, a one-sample source whose `onended` fires at `t`), never `setTimeout`; a speech file that arrives late enters on the deck's next downbeat (`deckNextBar(d)`), while a late ambience bed fades in from `NOW()` and an acapella throw plays at the later of its bar and `NOW()` + 50 ms; a finished record's 303 voice, drone and bed stop at its end's time, not at the scheduling time (`stopAcid`/`stopDrone`/`stopAmbient(d, T)`, v1.471: up to 890 ms early in a double drop); the closer stops the transport about four seconds of audio after its last step (`atTime(NOW()+4)` at scheduling, so up to one lookahead less). The wall clock is left to MIDI clock out (`performance.now()` and `setTimeout`, §9) and to work that only has to happen soon: a commission's composing steps and the resample and piano renders, which `setTimeout` defers.

---

## 2. The style system

**53 styles, one registry.** Fifty-three style profiles sit on a bidirectional **adjacency graph** (a profile lists its outgoing edges; the reverse ones are added at load). The style definitions live in one registry, `MUSIC_KNOWLEDGE.styles[name] = {name, profile, contract, composition, motion, appetite}`, folded once from `STYLE_PROFILE_DATA`, `STYLE_CONTRACT_DATA`, `STYLE_COMPOSITION_DATA` (from `MUSIC_STYLE_ROWS`: strategies, phrase bars, touch, break mode), `STYLE_MOTION_DATA` and `STYLE_APPETITE_DATA`, with `.producers` and `.djs` beside them; `STYLES` and `PRODUCTION_DNA` are read-through Proxy facades (names from outside are still asked through `ownKey`). `STYLE_NAMES` is append-only, because legacy codes store a style index. A profile bundles distributions — tempo band, swing, kick templates, scale, chord types, modes and engines, bass pool, stab templates, lane odds, arrangement, neighbours — and signature flags. The archetypes and hybrids are part of it since v1.463 (`styles[name].archetypes`, `MUSIC_KNOWLEDGE.hybrids`). Some style knowledge still sits beside it: `BASS_CHAR`, `BASS_SKEL`, the DJ's `PHASE_POOLS`, `THEMES` and `CLOSER_STYLES`, `MUSIC_MASTERING_STYLE_SCALES`, `AMB_PREF` and `kitAffinity`; and the composer tests some style names directly (the drum-table family chain, a few signatures).

**Style contracts.** 42 styles carry one: a label, MUST and AVOID lists and a `hard` block laid over the profile, enforced (`styleContractActive`) on a pure commission and on any blend the style holds at ≥ `STYLE_CONTRACT_DOMINANCE` = .68, never on an interlude. 22 declare `strictFourFloor`; five force vocal chops (`forceVox`: uk garage, footwork, hyperpop, jersey club, EBM), one the odd cycle (drill n bass), and two keep the acapella throw off (`acapella:false`: hypnotic techno, which avoids "hook-heavy vocals", and rominimal, "vocal-hook foreground"; v1.471). The eleven profile-led styles — IDM, ambient techno, afro house, rave hardcore, hypnagogic, wizard, gqom, rubber techno, downtempo, bass pop, electronica — drift further from themselves. `styleContractScore` runs three hard-coded checks per style on a finished record; the MUST and AVOID lists are shown, not tested.

**The resolved recipe.** `createResolvedTrackRecipe` resolves each commission once, before any writer reads a profile (`resolveMusicRules`): the dominant and the commissioned style, the blend, the contract and its mode (enforced, relaxed, profile), the hard constraints, appetites, composition vocabulary, style and producer motion preferences, the producer's profile and DNA, the DJ's behaviour, a mastering scale and the commission context — validated, fingerprinted, deep-frozen and kept as `tr.rules`; the writers read it rather than the registry, except `bassSkelFor` (the raw profile, for the 48 derived skeletons) and the tables named above, read directly. A TC8 code does not carry the snapshot: a replay resolves it again on the build it runs on. At load a determinism check composes 53 cases twice ("53/53 compose identically twice").

**Archetypes.** 101 record concepts across 43 styles (`ARCHETYPES`; none for IDM, ambient techno, rave hardcore, hypnagogic, wizard, downtempo, gqom, rubber, bass pop, electronica) plus four hybrids for near-even blends (`MUSIC_KNOWLEDGE.hybrids`; the keys-led one, keyed "deep house|soul house" until v1.463 and so never matched, is deep minimal × soul house). The archetype is drawn first, after the contract: it names the `lead` role that IS the record, may add kick rules a corpus phrase — and since v1.471 a corpus 808 kick grid — must satisfy (`needKick`, `noKick`), and overlays profile fields — after which the contract is laid over again, so it varies inside the contract, never outside it. A blend at ≥ .70 takes the dominant style's list, a nearer one a hybrid where one exists; a break-led archetype is skipped when the break library is known to be empty, unless every archetype of the style is break-led (drill n bass), when the list is kept.

**Producers and their DNA.** Five producers (`PRODUCER_PROFILE_DATA`, append-only: codes carry the index) own a record's sound — a bank of three motif cells, a kick lean and hat ranges, saturation and tilt biases, a chord leaning, a taste for repetition, reductions (the arp ×.35 beside a hook, anthem or folk lead; the chord hall ×.5), swing and push biases, an editing hand:

| producer | kick f0 (`kickF`; the sweep's lean since v1.466) | hat HP | sat / tilt | chord lean | master | world |
|---|---|---|---|---|---|---|
| MIRA | 140–168 Hz | 7.8–9.4 kHz | 1 / 0 | — | glue | 909 kit · dub stabs |
| KASKO | 152–180 | 8.6–10.4 | 1.15 / +1 | ensemble | punch | hard-tuned kit · driven stabs |
| VELDT | 130–152 | 7.0–8.4 | .85 / −1.2 | rhodes | dense | soft deep kit · dark tilt |
| ORRIN | 136–160 | 7.4–9.0 | .95 / −.5 | dubstab | clean | dry kit · stab and return |
| TESSA | 144–170 | 8.0–9.8 | 1.05 / +.6 | piano | airy | bright kit · piano and voice |

`PRODUCTION_DNA_DATA` adds drum envelopes, bass, keyboard, pad, mix and timing values, a mastering topology and the odds of a derived sound family; after composition `musicApplyProducerDNA` applies them in two ways (v1.489). Where the style has its say — the hats' `dec`/`odec`, the chords' and the percussion's `rev`/`dly`, the master saturation `mfx.sat` — it **leans**: × √(producer's value ÷ the producers' mean, `PRODUCTION_DNA_MEAN`) × the jitter; the tilt moves by half the producer's difference from the mean tilt, inside the contract's tilt window and ±4 dB. The rest — the chords' lowpass and detune, the pad, the bass — it **pulls** toward them by the producer's `inherit` share (.78–.86; the bass at .62 of it) with a per-record jitter. Until v1.488 everything was pulled, and the styles' tilts collapsed (a spread of 5.9 dB → 1.1; lo-fi house −3.1 → −0.6, hyperpop +2.8 → +0.4; raster took drum space it declares none of); the spread is 5.7 dB now, lo-fi house −3.0, hyperpop +2.7, raster dry (`tests/dd-producer-lean.js`), so a profile's sound numbers are starting points — once a record: a sketch that copies a developed palette is not pulled again (§3, v1.471). The kick is the exception since v1.466 (`kickLean`): its DNA (`kickDecay`, `kickClick`) scales the style's own decay and click by the square root of their ratio to the producers' mean (.245, .232) — KASKO 6% shorter and 16% clickier, VELDT 9% longer and 17% softer — with the same two jitter draws the pulls spent, and `kickF` leans the sweep by half of 12·log2(kickF/154) semitones (MIRA −0.8…+0.8, KASKO −0.1…+1.4, VELDT −1.5…−0.1, ORRIN −1.1…+0.3, TESSA −0.6…+0.9). The crate moves between producers every 6–10 records, independently of the DJs.

**The style table** (from the live registry at v1.461, unchanged at v1.462, in `STYLE_NAMES` order):
- Bass pool and chord engines carry multiplicity (a record draws one entry uniformly: "sub ×3, moog" is a 75% sub; for the chord engine, a producer's leaning that is in the pool is taken first half the time); Bass character is `BASS_CHAR`; Arr is `profile.arr`.
- Grid is derived from the profile (`fourFloor` → 4/4, else halftime or broken; "broken + 4/4" when the kick pool also holds [0,4,8,12]; plus any grid flag); Identity is the contract label and MUST list, or a profile-led style's signature fields.
- This is the PROFILE, the variation space: on a pure or dominated (≥ .68) commission a contract's `hard` block is laid over it and an archetype may follow (dub techno plays dubstab ×3 under its contract). Archetypes overlay the profile-led styles too: afro house's [sub, sub, moog] puts the moog, outside its pool, on about 17% of pure records.

| Style | BPM | Grid | Scale | Bass pool | Bass character | Chord engines | Arr | Identity |
|---|---|---|---|---|---|---|---|---|
| dub techno | 118-124 | 4/4 | aeolian | sub | monotone | dubstab x3, ensemble, rhodes | rolling | stab / space / return dub system: four-floor sparse pulse; dub-stab source family; planned throw/gap return; one chord all record and one stab every two bars (v1.465) |
| deep minimal | 121-125 | 4/4 | dorian | sub x3, moog | monotone | rhodes, ensemble | rolling | restrained sub-led minimal: four-floor anchor; sub-led sparse repetition; long restrained plateaus |
| tech house | 124-129 | 4/4 | dorian | moog x2, sub | root-fifth | ensemble, organ | punchy | bass-percussion club conversation: four-floor anchor; bass/percussion call-response; short stab/edit pressure |
| electro breaks | 124-132 | broken | aeolian | moog, sub, m1 | octave | ensemble, rhodes | punchy | broken electro / breakbeat hybrid: broken electro kick grammar; machine bass or break lead; electro/break edit language |
| acid | 126-132 | 4/4 | aeolian | 303 | root | ensemble | punchy | articulated 303 phrase performance: four-floor anchor; 303 bass only; accent + slide articulation with filter ride |
| IDM | 128-135 | broken; odd cycle .15 | phrygian | sub, moog | root-fifth | rhodes, ensemble | standard | no contract -- useBreaks, chop micro, brkLvl .32, voxChops .35, meltOdds .25, wrongMelOdds .2, oddCycle .15, folkMel .25 |
| ambient techno | 118-122 | 4/4 | dorian | sub x3, moog | monotone | rhodes, felt, ensemble | rolling | no contract -- bassColor [ladder], bassWave [sawtooth], bassRide .4, dubSend .5, cloudOdds .35, breath .5, bassAns .1, eCap 6, chReg -5 |
| filter house | 120-126 | 4/4 | ionian | sub, moog, m1 | root-fifth | dusty x2, organ, rhodes | rolling | loop + filter performance: major-tonic loop family; long filter ride; repetition carries the hook |
| trance | 134-140 | 4/4 | aeolian | moog x3, sub | rolling | ensemble | trance | rolling trance machine: four-floor kick; rolling/offbeat bass; long tension/release form |
| hard techno | 144-150 | 4/4 | phrygian | sub x2, moog | root | ensemble | punchy | kick / rumble peak-time pressure: driven four-floor kick; rumble as low-end body; heat/filter movement rather than lush harmony |
| detroit electro | 122-130 | broken | dorian | sub, moog, m1 | octave | ensemble, rhodes | punchy | syncopated machine-funk electro: broken electro kick grammar; octave-aware machine bass; alien/detuned synth colour |
| uk garage | 128-134 | broken | dorian | sub x2, m1, moog | answering | organ x2, piano, rhodes | punchy | swung two-step vocal garage: broken 2-step kick; shuffle break/ghost percussion; vocal chops + sub/organ dialogue |
| dubstep 140 | 138-142 | halftime | phrygian | wub, reese x2 | octave | rhodes, ensemble | drop | halftime wobble-space dubstep: halftime snare on three; wub/reese bass foreground; drop/space contrast |
| drum & bass | 170-175 | halftime | aeolian | reese, sub | octave | rhodes, ensemble | drop | break-source + layered bass DnB: sampled break lane; declared DnB break archetype; reese/sub low-end role separation |
| amapiano | 110-116 | broken | dorian | log | root-fifth | rhodes x2, organ | rolling | log-drum / shaker / piano conversation: log drum owns the bass role; percussion interlocks with log accents; dragged piano/keys pocket |
| afro house | 118-124 | 4/4; triplet .2 | dorian | sub, log | root-fifth | organ, rhodes, ensemble | rolling | no contract -- percDense 3, voxChops .4, bounce, tripletOdds .2, mantra .2, drone .25 |
| psytrance | 142-148 | 4/4 | phrygian dominant | psy | rolling | ensemble | trance | phase-tight kick/bass lock: four-floor kick; three short bass plucks after each kick; tight machine timing |
| footwork | 158-164 | broken; triplet | aeolian | sub x3, wub | octave | rhodes | punchy | vocal-cut 808 footwork: broken fast kick grammar; vocal chops; triplet/perc tumble over sub |
| rave hardcore | 138-146 | 4/4 | aeolian | sub x2, m1 | octave | hoover x2, piano | epic | no contract -- useBreaks, chop rave, brkLvl .45, breaks, dropRiffOdds .3, voxChops, voxHook .3 |
| minimal 909 | 128-133 | 4/4 | aeolian | sub x2, 303 | monotone | ensemble, dubstab | strip | dry 909 mute / reveal tool: four-floor 909 pulse; ride/click micro-variation; strip/mute arrangement |
| hypnagogic techno | 118-124 | 4/4 | aeolian | motif | root-fifth | felt x2, ensemble | rolling | no contract -- bassRule motif, mfxRide, lurch, drone, breath, eCap 8 |
| wizard techno | 132-140 | 4/4 | phrygian | sub x2, moog | root | ensemble x2, strings | tool | no contract -- rumCap .05, kickDrive, riff, jam, phasingOdds .15 |
| micro house | 126-129 | 4/4 | dorian | glide | root-fifth | rhodes x2, ensemble | rolling | microscopic ghost-groove house: four-floor pocket; glide bass groove; micro/vox debris as percussion |
| big room techno | 130-136 | 4/4 | phrygian | sub x2, moog | root | ensemble, strings | tool | peak-time techno tool: driven four-floor kick; rumble/tool pressure; dark terse stabs or riff |
| chillwave | 96-104 | broken + 4/4 | lydian | bassgtr | root-fifth | pluckstr x2, felt, ensemble | rolling | warbled band-memory electronica: fingered bass-guitar pocket; brush/organic drum feel; audible tape pitch drift + song form |
| night bus | 134-140 | broken; free time | aeolian | sub x2, reese | root | felt, rhodes, ensemble | rolling | unquantized ghost-vocal night garage: free-timed broken 2-step; ghost vocal melody; crackle/drone foreground atmosphere |
| hypnotic techno | 128-132 | 4/4 | aeolian | sub x2, moog | monotone | ensemble, rhodes, dubstab | rolling | phasing / polymetric spectral loop: four-floor anchor; phasing percussion; long 16-bar timbral development |
| emotive breaks | 128-132 | broken | dorian | sub, moog | root-fifth | ensemble x2, piano | epic | breakbeat / emotional-hook long arc: broken sampled break; recurring vocal/piano hook family; long breakdown and re-entry |
| downtempo | 86-94 | broken | mixolydian | sub, glide | walking | rhodes, felt, pluckstr | rolling | no contract -- warble, radioVox, organic, majorOdds .6, flip .4, sour .4, folkMel .35, bassRule groove, eCap 5 |
| dark electro | 106-118 | broken | phrygian | motif, glide | octave | strings x2 | punchy | brooding portamento electro: broken dark kick grammar; motif/glide bass lead; string-stab menace + distortion motion |
| drill n bass | 164-176 | halftime; odd cycle | aeolian | bassgtr, reese | octave | rhodes, ensemble | punchy | odd-cycle drill-break mutation: sampled break lane; drill chop treatment; odd-cycle kick/snare/bass resolution |
| jazz electronic | 108-120 | broken + 4/4 | dorian | bassgtr, glide | walking | rhodes x2, felt, piano | rolling | voice-led electronic jazz: real multi-chord progression; extended keyboard voicings; played bass/drum relationship |
| soul house | 115-122 | 4/4 | dorian | glide, sub | walking | dusty x2, rhodes | rolling | dusty soulful swung house: four-floor house pulse; lazy MPC feel; dusty/extended sampled-key harmony |
| progressive rave | 126-132 | 4/4 | aeolian | moog, sub | root-fifth | ensemble | raveprog | 90s progressive-rave mantra: patient four-floor development; mantra/voice-loop identity; long arp/harmony motion |
| rominimal | 124-128 | 4/4 | dorian | glide, sub | monotone | rhodes, ensemble | rolling | long-form polymetric minimal: extended horizontal form; polymetric percussion orchestra; sparse melodic content |
| lo-fi house | 118-124 | 4/4 | dorian | sub, glide | root-fifth | dusty, rhodes | rolling | degraded resampled house: four-floor house pulse; audible crush/hiss/dark tilt; simple dusty loop harmony |
| gqom | 124-128 | broken; triplet | phrygian | sub x3, moog | root | ensemble, rhodes | standard | no contract -- triplet, voxChops .7, drone .3, mantra .2, bassDensity .5 |
| hyperpop | 135-152 | broken + 4/4 | dorian | latex | octave | piano, strings, ensemble | hyper | hyperreal production excess: latex low-end/percussion; vocal-cut foreground; abrupt edits + audible distortion arc |
| bassline | 138-142 | 4/4 | dorian | wub x3 | octave | organ, piano | punchy | 4x4 talking-bass garage: four-floor garage bounce; wub bass foreground; morphing wobble performance |
| pop ambient | 96-116 | beatless | aeolian | sub | root | ensemble, rhodes, felt | ambient | beatless pop-ambient drift: no club kick sections; cloud/drone tonal mass; spectral or spatial development |
| rubber techno | 130-138 | broken + 4/4 | phrygian | sub x2, moog | monotone | ensemble | punchy | no contract -- percDense 3, kickDrive, throws .3, mfxRide .15, prc3Modes [rubber,rubber,zap], prc2Modes [metal,rim,click], bassDensity .6 |
| jersey club | 136-142 | broken; five-kick cell; triplet | dorian | sub, m1 | octave | piano, organ | jersey | five-kick vocal club grammar: five-kick cell; vocal-chop foreground; triplet/squeak-like percussion |
| robot pop | 112-120 | 4/4 | dorian | m1, sub | root-fifth | ensemble, piano | song | precise vocoder machine-pop: metronomic four-floor pulse; vocoder melody; economical tonal song form |
| progressive house | 122-128 | 4/4 | dorian | moog, sub | root-fifth | ensemble, piano | progressive | long-form progressive layering: four-floor continuity; gradual layer/filter development; small peak/groove energy delta |
| bass pop | 120-126 | broken + 4/4 | dorian | sub, glide, m1 | octave | rhodes, piano, felt | standard | no contract -- steel, voxChops .7, majorOdds .5, bounce .4, lazy .25, folkMel .35 |
| EBM | 118-126 | 4/4 | phrygian | moog x2, latex | root | ensemble, strings | punchy | militant body-music sequence: four-floor machine pulse; 16th-note accent bass; metallic/shouted foreground |
| deep reggaeton | 94-104 | broken; dembow | dorian | glide, sub | root-fifth | rhodes, felt, ensemble | reggaeton | dembow song groove: broken dembow kick/snare relationship; bass answers the dembow cell; vocal/pad-led song form |
| uplifting trance | 136-140 | 4/4 | aeolian | moog x3, sub | rolling | ensemble x2, piano | trance | anthemic uplifting trance: rolling trance bass; 16-bar anthem; long breakdown/build return |
| festival EDM | 126-130 | 4/4 | dorian | sub, moog | root | ensemble, piano | festival | build-gap-drop festival grammar: four-floor anchor; explicit EDM build; unison drop riff |
| electronica | 118-124 | broken + 4/4 | aeolian | sub, moog, bassgtr | root-fifth | strings, felt, ensemble | song | no contract -- voxHook, majorOdds .25, breath .3, folkMel .35 |
| organic beats | 102-112 | broken; triplet .15 | dorian | bassgtr, glide | walking | felt, pluckstr, rhodes | rolling | source-flip organic downtempo: source-derived tonal flip; played/brush percussion; fingered/glide bass pocket |
| raster | 108-120 | broken + 4/4 | aeolian | sub | monotone | felt, rhodes | strip | precise microsound / silence composition: sample-accurate precision; gesture/click/burst foreground; strip form with deliberate silence |
| braindance | 100-126 | broken | mixolydian | 303, sub | root-fifth | rhodes, felt, ensemble | standard | playful wrong-note acid-break mutation: melted break treatment; deliberately wrong/playful melody; acid/sub melodic bass with abrupt edits |

**Enabler diffusion.** Signature enablers travel to related styles at per-record odds (`true` = always — though the throws still roll .75, the trance gate .85, breath and drone .8 — a number = probability; a contract's value in brackets): acid → analord 303 line (.35 [.58]); hard techno → wizard riff (.25) and the EBM accent hammer (.2; dark electro .42); dub techno → echo throws (.5 [.65]) and chord cloud (.25); ambient techno → cloud (.35) and breath (.5); filter house → flip (.55) and loop roll (.22); tech house → phrase edits and bounce (always), loop roll (.25); amapiano and afro house → bounce (always; afro also triplets .2); footwork → triplets (always); drum & bass → melt chop (.2); IDM → melt (.25) and the wrong-note melody (.2); rave hardcore → unison drop riff (.3); trance → trance gate (.55; no anthem — the darker cousin); detroit electro → sour detune (always). Dubstep's melt is 0 and its pool wub, reese ×2; garage carries no wub, electro breaks no hype vox, pop ambient no gated cloud. These are the profiles' odds; an archetype may override them, so on pure commissions trance's gate runs at about 62%, filter house's flip 74% and drum & bass's melt 10%. **Pump residual per style** (the floor of the duck before the pump amount; else .32): uplifting .16, festival .2, big room .22, filter house and EBM .24, hard techno .25, wizard and rave hardcore .26, dark electro .27, drill n bass, gqom, rubber and jersey .28, hypnagogic .4, jazz electronic, organic beats and soul house .42, dub, ambient techno, chillwave, downtempo and deep reggaeton .45, pop ambient .5.

**Density and the vocal layers.** The optional voices' odds — arp, 909 snare, handclap — are stated once, in each profile (a contract may override them: acid's arp .12 → .03; raster has neither arp nor handclap). All vocal layers run hot: shots fire at .69 on section changes and .14 mid-phrase (in an intro .4, in a sparse one .6, v1.485); chops at `min(.97, voxChops×1.15)` from the profile (rave hardcore 97%, filter house and amapiano 57.5%, dnb 52%, dubstep 37%, detroit 21%, deep minimal 9%), 100% under `forceVox` (garage, footwork, hyperpop, jersey club, EBM), and higher where a vox-led archetype asks (filter house about 74%, detroit about 50%); speech records 11.5% (the opener 40%); acapella throws .4 (none under hypnotic techno's or rominimal's contract, v1.471).

**Second diffusion and set features.** Soul house → flip (always), lo-fi house → flip (.45), chillwave → flip (.3), emotive breaks → trance gate (.35 [.45]), psytrance → Reich phasing (.15), gqom → drone (.3), amapiano → lazy drag (.6 [.65]), hyperpop → gear change (`GEAR_W` .7). **Cue sheet**: the history panel exports a standard .cue (TRACK/TITLE/PERFORMER/INDEX at mm:ss:ff, REM genre/BPM/key) matching a recording started at set open. **The night's motif**: four notes composed at set open, quoted in the lead slot (steps 0/8/16/24, long notes) by the first commission 45 minutes after the last quote (never an interlude); the quote travels in the code. **Kit affinity**: kits are weighted by style — name keywords (trap/808 ×3 on the trap-adjacent styles, else ×0.3; glitch/circuit ×3 on the IDM wing, else ×0.4; analog ×2.5 on the techno/house core) or a `tags` array per kit (match ×3, else ×0.4).

**Signatures in performance.** **ACID RIDE** (acid, on any 303 record of the style; braindance's Analord break-melody archetype): the section's progress 0→1 scales the 303's resonance 0.8→2.4 on a squared curve and its cutoff 0.7→1.6 linearly, so the squelch climbs into every boundary and resets. **WOBBLE MAP** (dubstep and bassline always, dnb .35; reese or wub only): a seeded 4-bar pattern of `wobDiv` values from {¼, ½, 1, 2, 3} cycles a beat replaces the fixed wobble rate. **SKANK** (dub techno, 60% of non-riff records): the chord as offbeat 8ths (2/6/10/14) at whisper velocity (.30–.42) on the pluck envelope, delay send ×.5, hall ×.7, with a 16-bar sine breath — on the per-stab cutoff of the saw engines and the resampled performance, and as tone on the keyboards and the dub stab, which dub techno always plays (v1.463; before, the dub stab never heard it). **FILTER RIDE** (filter house, always): in groove, verse and peak sections of the live deck (not during transitions, holds or LOOP) the deck lowpass walks a raised-cosine 8-bar arc from open to about 1.9 kHz and back. **SUB DIVE** (dnb .6 [.72]): at every rising boundary into a peak or chorus an octave-falling sine (root+12 → root over 1.1 s) under the impact.

**The appetite tables.** Eight per-style tables (`STYLE_APPETITE_DATA`, read through the recipe and the registry's `appetite` facet) answer "how much does this style want X": `IL_W` the groove contract (facet key `interlude`; default .45), `FX_W` the percussion space, `TOM_W` the low tom, `PAD_W` the pad lane, `TURN_W` the phrase turnaround — these five list all 53 styles — and three opt-in registers, `BRK_W` the broken cut (16 styles — fifteen of them strictFourFloor under their contract, which keeps the cut off a pure commission by design; they take it on the blends where the contract relaxes), `MOD_W` the modular lane (15) and `GEAR_W` the gear change (6), where an absence is a decision ("never — absent by choice", as the bench's style rules panel says).

**The harmony wing.** `hWing` in the profile: **epic** (filter house, trance, rave hardcore, emotive breaks, progressive rave, progressive house, uplifting trance, festival EDM) unlocks the four-chord loop; **dark** (acid, IDM, hard techno, dubstep, dnb, psytrance, wizard, big room, dark electro, drill n bass, gqom, rubber techno, EBM) narrows the swing's alternate to iv and v and takes no phrase-end lift; **atmos** (dub techno, ambient techno, pop ambient) holds 90% of records on one chord over a tonic pedal and swings the rest. A field, not a derivation from `arr`; a blend reads it from the dominant side.

**The night narrative.** Five clock-mapped phases bias the walk without locking it: doors (0–40 min), building (40–90), peak (90–150), afterhours (150–210), sunrise (210–240), then building → sunrise again every 200 minutes, counted from the night's start (`nightPhase`: `transport.startedAt`, null until a night starts — v1.471: "not started" was a falsy 0, so a night whose clock started at 0, an offline render's, stayed in doors all night). Each is a curated pool (`PHASE_POOLS`: 17/20/24/18/16 styles, together all 53). In-phase neighbours are preferred 3:1, a style the hour has left is steered out (45% per commission, bridge-worthy), chapter jumps land in the hour's pool, and the arc leans with the phase (doors −1, building 0, peak +1.2, afterhours −0.7, sunrise −1.8). Themes still filter; requests beat everything; the phase shows in the transport header.

**Style energy homes.** `STYLE_E` = `5 + (avgTempo−125)/9 + 0.7·kickDrive + 0.4·(epic/drop/tool/punchy) − 0.8·rolling`, capped at eCap−0.5 and clamped 2–9.5 (chillwave, downtempo 2 … dnb, drill n bass 9.5), with hand corrections gqom 7.2, jersey club 7, hyperpop 7.5, night bus 4.2, raster 3.8, braindance 5. Neighbour drift prefers styles within ±1.8 of the arc's target and chapter jumps land within ±1.5 where they can, so an arc valley pulls the set toward mellower styles even in peak hour.

**Style walk.** `nextStyle()` decides in this order: (1) the request queue (an entry leaves it only once its record exists; one outside the tempo window is logged as playing at its own tempo, one off the floor as not four-on-the-floor, v1.473); (2) a pending steer, if the walk still admits it (v1.471: a theme's steer passed unchecked and was clamped into the window); (3) a fresh floor request, 60%; (4) a **chapter jump** once the interval has passed (30 min at 100% VARIANCE, ~12 at 200%, ~75 at 0%: a non-adjacent style, in the hour's pool and near the arc where possible, else any admitted one, else — only when the settings admit no style at all — the nearest tempo bands, bridge-worthy; with nowhere to go, no jump: v1.476, where a jump had stepped outside settings that admit one style, and jumped from robot pop to robot pop); (5) stay, 50% when the style belongs to the hour and 30% otherwise (scaled by VARIANCE) — on a **dead end**, a style with no neighbour the walk admits, for a second record at most (v1.475; `state.styleRun`, the records in a row of one style, counted by `nextStyle` around `walkStep`); (6) with p = .75 an in-phase neighbour near the arc; (7) out of phase, with p = .45 a steer to a random in-phase style; (8) any allowed neighbour near the arc; (9) on a dead end, a move to the nearest styles on the graph the walk admits (a breadth-first search over `adj`; robot pop on a four-on-the-floor night: two steps, nine styles), the hour's first, picked near the arc, bridge-worthy (`chapterJumped`) and logged — or, where it admits nothing else, stay (v1.475: it always stayed, until the next chapter jump); or jump into the allowed set if stranded. Every candidate passes `walkOk` = theme, tempo window and rhythm (`themeOk`), not stood down, and `roomOk` (a vocal-led style — anthem, a certain hook, ghost vox, vocoder — is not booked into a room known to have no vocal library). A style that fails to compose three times running is stood down for 20 minutes; the stand-down is dropped if it would strand the walk.

**Style interpolation.** About half the commissions sit between two adjacent styles (`blendStyles`; the partner 20–50%, quantised to hundredths; odds .5 at 100% VARIANCE, .75 at 200%). Numeric parameters are lerped; chord type, mode and engine and the stab templates are picked whole from either parent by weight — except that a dominant side with a stab cycle (`stabEvery`, dub techno) brings its own chord mode and stab patterns, the draws taken either way (v1.471: 89 of 800 dub-techno-led blends played the partner's two-stab pattern on the stab bar, or held a chord every two bars); kick templates, the four-floor flag, bass pool, scale, eCap and arrangement follow the dominant side (ties to the commissioned style), so a picked acid pool is still pure 303; every other field is inherited wholesale from the dominant parent, so enablers never vanish in a blend. The commissioned name (`genre`) stays on the code, crate and history; every style-keyed table reads `tGenre`, the side that dominates (`w > .5` hands it to the partner).

**Tempo window.** `state.tempoWin = [lo, hi]` (null = 84–176), starting at house, `TEMPO_WIN_DEFAULT` = 118–128 (v1.470; 31 of the 53 styles touch it), and resumed as the night had it (`resumeTempoWin`). `tempoOk(st)` passes when the style's band overlaps the window and sits inside `themeOk()`, so every walk decision — drift, jumps, blend partners, floor requests, the opener, the stranded fallback, a theme's steer — inherits it; `tempoClampBpm` clamps the commissioned tempo to window ∩ band, and `tempoNearest()` (styles within 2 BPM of the closest band, by mid-band distance) answers when a window admits nothing. A **request** for a style whose band the window does not touch is the exception (v1.471): it is composed in its own band, the slam or the ride covers the jump, the log says so, and the walk comes back into the window after it (v1.470 had clamped requests too: under the house window drum & bass came out at 128 BPM, hard techno, psytrance, footwork and dubstep 140 at 128, downtempo at 118; requests in their own band 0 of 22 → 22 of 22, and after one 24 of 24 walk records back in 118–128). The window is never opened for you. Presets: downtempo 84–110, organic 104–122, house 118–128, techno 128–142, fast 138–176. Set-level only: saved in the snapshot, invisible to codes; narrowing it mid-set steers out at the next commission.

**Rhythm** (v1.473, by request: "after 15 minutes it can be that the system has deviated to a song which has the correct tempo, but is not really danceable (the 4 on the floor)"). `state.danceOnly`, the *rhythm* select in What plays next (`#danceSel`): **four on the floor** (true, the default) or **any rhythm**. `danceOk(st)` passes every style while it is off and, while it is on, only those whose profile is four-on-the-floor (`fourFloorStyle`: `STYLES[n].fourFloor`, the registry's flag, 27 of the 53; 19 of the 31 the house window admits). It sits inside `themeOk()`, so every walk decision inherits it as it inherits the window — drift, jumps, the phase pools, blend partners, floor requests, a theme's steer, the stranded fallback — and `tempoNearest()` takes the floor's styles first among the nearest bands (`tempoNearestAll` is the old list). The night's one beatless interlude still comes while it is on (v1.474, by request; v1.473 held it back): in the walk's style, four-on-the-floor, kickless for its first 40 bars and with the kick and hats back in its 12-bar re-entry. A **request** is the exception, as for the window: it plays whatever it asks for, the log says it is not four-on-the-floor, and the walk comes back to the floor after it. Switching it on while a record off the floor plays steers out of it (`setDanceOnly`, as the theme picker steers); it is saved in the snapshot and resumed (a snapshot without it keeps the default). Measured at v1.472, 40 simulated nights of the walk under the house window: 37% of the picks off the floor (UK garage, the breaks, the electros, IDM, gqom, bass pop, raster, braindance, electronica, jazz electronic), on every night, the first at a median 33 min; with it on, 0 of 960. A four-on-the-floor style's record keeps its kick on beats one to three, and all but about 2% on the fourth too (`0,4,8,12`), which the licensed broken exception moves — afro house's, and a blend's whose contract does not hold it.

**Night themes.** Seven optional subgraphs confine the walk: `warehouse` (9 techno-wing styles) and `rave` (13 high-energy) are hand-curated and cut across the night; `doors` (17), `building` (20), `peak` (24), `afterhours` (18) and `sunrise` (16) are copies of the phase pools, so a theme and the hour of the same name play the same music and every style is reachable under some theme. The selector is built from `THEMES`. A theme gates `themeOk()` — the walk, the chapter jump, the blend partners; choosing one steers only to a member the walk admits, the tempo window and the rhythm included, and the log says how many of its members wait outside the window and how many wait because they are not four-on-the-floor (v1.471: it steered to any member, and rave keeps 4 of its 13 inside the house window, peak 9 of 24; v1.473: 1 of those 4 is four-on-the-floor); requests override it, and a style stranded outside it jumps to a member. Where the window, the theme and the rhythm together admit a single style, or none, the log says so once each time that changes — after any of the three moves and when a night resumes — naming them (`walkRoomNote`, `state.walkRoomSaid`; v1.476): "only acid fits tonight's settings (the 118–128 BPM window, the rave theme, four on the floor) — the walk stays on it", or "no style fits … the walk falls back to the styles nearest the window" with the first of them.

---

## 3. Note generators (the Composer)

**The order of writing.** `composeTrack` → `composeTrackCore` → `composeTrackRaw`, then `validateTrack` and `developRecord`. In order: the forked streams; the frozen recipe, blend and contract; the archetype; major or minor; the enablers; the corpus family and ensemble phrase; the drums; the bass (its model first, because the model shapes the writing); the groove contract and the low tom; the stabs and their couplings, pad, harmony plan, arp, lead, modular; voice and patch draws, then the chops; arrangement and gear change; purposes; then speech, the wrong-note melody, drop riff, anthem, flip, vocoder, trance gate, triplets, mantra and orchestra; the voice budget; ghost vox and the hook; the bass passes, the slides' sources read last (v1.471); the harmonic floors; the credit. The trim is left at unity there: `composeTrackCore` works it out from the finished record, and `developRecord` again once the producer's chain and the low end are the record's own (`autoGainTrim`, below; v1.471). Repairs run straight after the writer they guard (`tr.violations`); `developRecord` adds the music layer (below). Drum lanes fall back ensemble phrase → corpus pattern → authored template or Euclid.

**Kick.** A template from the style's pool (`[0,4,8,12]`, `[0,6,10]`, `[0,10,14]`, …); on a broken style the ensemble phrase's kick (2–6 hits) or, with `tr8` first, a real 808 kick grid (2–6 hits, refused on three of the four anchors and, since v1.471, where it breaks the archetype's `noKick`/`needKick` as the ensemble's phrases are — breakbeat electro's "no kick on 2 and 4" had taken a corpus kick there on 20 of 337 records; never halftime or inside an odd cycle). **The broken cut**, a licensed departure for four-floor styles at `BRK_W` odds (.04–.10 on 16 styles, tech house, micro house, rominimal and lo-fi highest; 0 for trance, psytrance, festival, dub, ambient and every other style), never on an interlude or under `strictFourFloor`: only the fourth kick moves ([0,4,8,14], [0,4,8,13], [0,4,8,11], [0,4,8,10], dropped, or doubled [0,4,8,12,15]), 55% playing a straight bar on alternate bars (`brokenEvery2`); `tr.fourFloor` stays true, the low tom keeps half its odds. **Odd cycles** (drill n bass .65, always under contract; IDM .15; braindance [.28]): kick, snare and bass share a 14- or 10-step loop over the 4/4 transport, resolving every 7 (5) bars. **Triplets** (gqom, footwork, jersey club; afro house .2, organic beats .15) write a 12-slot grid — 2–4 kick hits and E(4–6,12) percussion a bar; the dembow and jersey club's five-kick cell are kick grammars of their own.

**WaivOps corpus.** An offline Python pipeline (`waivops_audio_patterns.py`) runs band-split onset detection on CC BY 4.0 drum datasets (low band the kick; mid the clap, snare and percussion gated by each loop's instrument inventory; high the hats, a sustain ratio splitting open from closed), quantises to 16 steps and writes the external `waivops-tables.js`: six families — `tech`, `house`, `tr9`, `tr8`, `groove` (the Groove MIDI Dataset: played, unquantised) and `nrg` (NRG-CP chord progressions, for stab rhythms) — of onset probabilities, common real patterns with counts, multi-bar ensemble phrases, lane timing offsets and velocity contours. Preference (a chain in the composer, `wvPref`, not a style field): garage, amapiano, afro, chillwave, deep reggaeton and every "…house" → house, tech, tr9; psytrance, acid, hard techno, rave hardcore, minimal 909, wizard → tr9, tech; electro breaks, IDM, detroit, dubstep, dnb, footwork → tr8, tech; else tech, tr9. The `groove` family supplies the ride and the fills. **The ensemble phrase** comes first on 55% of corpus records (never a `precise` style): one joint 4-, 2- or 1-bar phrase seeds the drum lanes together, admitted only if its kick fits the style's grammar (and the archetype's `needKick`/`noKick`) and, on a broken style, lands in no bar where the style's own snare (any of its `snPat`) or its declared clap plays (v1.489: dubstep had taken phrases with a kick under its halftime snare in 58% of its bars; dubstep's archetypes now declare `noKick` [4,8,12], drum & bass's `noKick` [4,8,12] and `needKick` [10]); its per-hit timing and fill ride on the record (`tr.ens`). Otherwise a lane draws a genuine top pattern two thirds of the time, else a real pattern with one or two steps moved; clap, snare and percussion draws on three of the four anchors are redrawn (they carry kick bleed). Without the tables the hats and percussion fall back to Euclid, the clap to [4,12], the snare and the stabs to templates, the open hats to fixed steps; `tr.wvGot` records which lanes came from the records, and the corpus stamp (`wvStamp`) travels in every code.

**Hats.** Phrase, else corpus, else Euclid E(k,16) — Bjorklund's algorithm, k hits as evenly as possible — with k = 5–9, +2 above energy 6, + `hatDense`, capped at 12, rotated. Open hats (four-floor styles): the phrase's or corpus's pattern, halved above five hits, the ≥ 2-step spacing applied as it is written; else `[2,6,10,14]` each at p = .65 (4/4) or one of {2,6,10} (broken). **Off the backbeat** (v1.489, `ohOffTheBackbeat`): on a four-on-the-floor record an open hat on 4 or 12 — where the corpus's house table puts it, its open-hat stem carrying the clap's bleed (onset odds .76 there against .23–.29 on the off-beats; 50–70% of the house wing's open hats sat on the clap) — moves to the nearer off-beat eighth (2 or 6, 10 or 14) that the clap and the other open hats leave free with a sixteenth's room, the one the corpus likes better, the later on a tie, else is dropped; the phrase's open hats bar by bar, their velocity and timing carried. Nothing is drawn. None on 4/12 now; at least 72% of the house wing's on the off-beat eighths.

**Percussion 1/2/3.** Perc 1: phrase or corpus, else E(2–5 + `percDense`, L), L = 16 or polymetric {12,10,14} at the style's `poly` odds. Perc 2: length from {16,16,14,12,10}, E(2–4), unless the groove contract rewrites it. Perc 3: length from {16,12,10,8,14}, E(1–3). The loops drift against the 4/4 and realign after many bars. Each lane's sound is a per-record mode from the style's `prc2Modes`/`prc3Modes`. Rominimal's **percussion orchestra** adds two or three voices on 9/11/13/15-step loops; hypnotic techno's **Reich phasing** plays a percussion copy panned opposite, drifting a sixteenth every 4 bars (40–56-bar lock cycles at its contract's poly .65).

**909 snare, handclap and ride** (guests at per-style odds: snare 7% deep minimal, 58% footwork, 95% dnb). Snare: style-forced backbeats (`snPat`; deep reggaeton draws one of three dembow cells — on a broken style, since v1.489, among the patterns that leave its syncopated kick alone; chillwave's is [4,12] or [4,12,14], UK garage's third a pickup on 15) → corpus (≤ 6 hits) → `[4,12] [12] [7,15] [4,12,14]`; its character drawn (classic ×2, tight, fat, noisy) or declared (`snrMode`: crack, brush, tight). Handclap: E(2–3,16) rotated 1–8, steps 4 and 12 cleared, a hit on a kick moved to the nearest free sixteenth or dropped. Resident clap: `clapSteps` → corpus (60%, 1–6 hits) → `[4,12]`; on a broken style without `clapSteps` a hit on a syncopated kick step is dropped (v1.489; `[4,12]` if none is left), and the corpus snare and the phrase's clap and snare bars drop theirs the same way. The 909 ride at the style's `ride` odds.

**The low tom.** At `TOM_W` (amapiano .6 … 0 on raster, pop ambient, ambient techno, wizard, night bus, gqom and footwork; the broken grids are not zero — garage .5, jersey and reggaeton .4, emotive breaks, jazz, bass pop and organic .35, IDM .15): 1–3 hits a bar from the anticipation steps [3,7,11,15] (p = .75 for the push), then offbeat eighths or odd sixteenths, never on a kick or bass step, ranked by the field's accent lane; tuned to the root in 82–164 Hz, level .30–.46, and a semitone up with the gear change (v1.471: it stayed in the old key through the last peak).

**The field.** One published structure, `tr.field`: `kick`, `bass` (peak velocity), `perc` (perc 2), `chord` (the stab steps after they answer the bass) and `accent` = `kick + bass·0.8 + perc·0.45 + chord·0.3`, each as long as the bar (14 on a 14-step cycle); `FIELD.on/free/holes/weigh`; published where each voice is finalised (`pubKick/pubBass/pubPerc/pubChord`). Every coupling — the contract, the low tom, the stab answer, the hat lean, the lock boost — reads it.

**The groove contract.** Once the bass exists, perc 2 is rebuilt as the bass player's partner at `IL_W` odds (groove wings .65–.85; dub techno .35, trance and festival .3; minimal 909 .15; raster, pop ambient 0): ANSWER (each bass note with v ≥ .55, p = .75, a hit 2–3 sixteenths later, never on a bass or kick step), FILL (2–4 onsets in the holes), LOCK (1–2 hits on bass steps), PUSH (p = .4, a sixteenth before a kick anchor). Kept if answers + fills + locks ≥ 3: perc 2 becomes 16 steps, coinciding bass notes ×1.18, its pan ±.28–.60, exempt from the `bassRest` edit and from the budget's strip (at the cost of a slot). Odd cycles sit the couplings out.

**Chords and hats answer the bass.** `chdAns` (weight .6; 0 on precise styles, odd cycles, the riff, the skank, wizard): a stab on a bass onset moves with p = .7 to the nearest free sixteenth (±1, ±2), never onto a kick, bass note or stab. `hatLean` (65%): a 16-slot multiplier on the closed-hat velocity — .82 on bass notes, 1.0 on kicks, 1.2 in the holes; the pattern itself never changes.

**Bass — the Markov walk.** A first-order Markov chain over scale degrees:

```
0→[0,0,0,3,4,5,6]  3→[0,0,5,3,2,4]  5→[0,3,6,5,4]  6→[5,0,3]
2→[0,3,3,1]        1→[0,2]          4→[0,5]
```

Every degree is reachable since v1.464: the fifth (4) from the root and by step from the fourth and the sixth, the
2nd (1) as a passing step down from the third (no transition led to either before, and 0 of 1,624 root, octave and
answering lines held a fifth). One choice per note, as before.

Candidates are the 16ths the kick does not own. Every style now has a rhythm skeleton (below), so the per-step gate writes only 303 lines and odd cycles: p = `(0.28 + energy·0.05) · bassDensity · (303 ? 1 : 0.65)`, ×1.5 on the offbeat eighths, ×0.7 elsewhere. On every default line the walk sets the pitch, leaning home with p = .35 (.55 on a calm line; never on a 303); octave jumps 15% (303), 22% (`bassOct`), 6% otherwise; a 2-step length at p = .3 / .7 calm / .55 others, which the hold pass replaces. The producer's motif quote on 2/6/10/14 was retired in v1.463 (it had not fired since every style got a skeleton); its draw is kept. **Calm** (`root`, `rootPedal`, `monotone`, never a 303) leans home harder and, where the gate writes, reshapes the weights (offbeat eighths 2.6, odd sixteenths .3, rest .9, renormalised, so no notes are lost) and compresses only a line expected above `CALM_MAX` = 4.2 notes a bar — and since v1.463 the same shape and cap govern what a skeleton adds; `bassDensity` overrules all of it.

**Bass character and skeletons.** Every style declares what its bass does (`BASS_CHAR`, in the style table): root, monotone, root-fifth, octave, walking, rolling or answering (`rootPedal` has rows but no style). One table, ten readers — the anchor licence, the calm shape, the skeleton, the pitch pass (`charPass`), the sub's character pool, the rolling decay, the hold, accents, slides and the note floor — so the passes cannot contradict each other. **Skeletons**: five authored (`BASS_SKEL`: ambient → dub → deep minimal → minimal 909 → hypnotic techno, 1 to 5 onsets) and 48 derived by `bassSkelFor(name)` from the character (`SKEL_ONSETS`, an LHL band `SKEL_LHL`, `SKEL_EVEN_FIRST`), `round(4·bassDensity)` onsets and the kick, seeded from the style's name — 53 distinct sets. Skeleton onsets survive at `survive`, other legal steps gain one at `add` rising with energy; never for a 303, an odd cycle or a written rule.

**The bass passes.** **Anchor licence** (`ANCHOR_ODDS`: root, rootPedal, monotone .9; root-fifth .85; octave .75; walking .7; rolling, answering .12; ×.6 at energy ≤ 3): one short root on step 0, placed before the kick gate; the law then removes only unlicensed notes on the one. **Floor**: at least three notes a bar (two at `bassDensity` ≤ .45, fewer on odd cycles, never above a declared skeleton), filled onto the offbeat eighths first, after the law. **Hold**: each note lasts its gap to the next × `BASS_HOLD` (rootPedal .90, monotone .75, root and walking .70, root-fifth .55, answering .50, octave .45, rolling .30). **Accents** (`ACC_SHARE` .10–.28 of the line, 1–3, none under three notes, never step 0, weak steps favoured): velocity ×1.18 and a flag the voice turns into filter movement. **Slides** (`SLIDE_ODDS`, octave .22 … rolling 0): adjacent onsets within four steps, never to the same pitch, favouring octave and accented targets, only on a model in `BASS_GLIDE` (sub, latex, bassgtr, glide, log, moog, motif, reese, 303 — not the wub, the m1 or, since v1.471, the psy pluck; every writer asks it before it marks a slide, the groove, dembow and log rules included, v1.471: the bassline style's wub had been written slides it ignores). These three skip 303s and written rules. **No third on the one**: moved to the root, on every line. **A slide comes from the note before it as the line finally stands** (v1.471): after the last pitch pass each slide's source (`g`, and the 303's `g2`) is read again — the note before it in its line, round the loop for the first, none from the same pitch or across more than four steps — on every line (the character pass and the third fix had moved the pitches under 26–83% of the groove styles' slides); at play time a slide starts from the pitch the deck's bass last played, if it played one in the last four steps of this record, else the note just plays (`d.bassLast`: played slides from another pitch 389 of 632 → 0 of 511). `tr.bassRule` and `tr.bassChar` record what the line was written under.

**Bass rules.** Nine per-style rules replace the line wholesale: `psylock` (psytrance: three short plucks after each kick, never on the beat), `trance` (the rolling offbeat pluck, pickups at energy ≥ 7), `dembow` (the bass answers the dembow cell), `roller` (dnb: two long notes a bar, the second at step 6/8/10, pitch from {0,0,−2,+3,−5}), `groove` (8–10 onsets, legato glides between close neighbours where the model glides), `motif` (a 2-bar folded lead-bass with a bar-B answer), `analord` (flowing 16th arpeggio-melodies), `ebm` (the root hammered in 16ths, its accent pattern the composition, 15% octave stabs on accents) and `log` (amapiano: E(5–7,16) of {0,0,0,+7,−5,+12}; the slide amapiano's contract asks for goes between the first two hits within four steps that differ in pitch, and a line on one pitch gives its second hit the fifth — v1.471: it was always the second hit from the first, on one pitch as often as not). Styles without one draw an answering bar B at `bassAns` (default .28; tech house .48, dub .12, ambient .1, minimal 909 and raster 0): ~20% of notes rest and ~30% move every 4th bar.

**Chords — the minor law.** The pool is the style's `voicings` or the default — minor `[0,3,7] [0,3,7,10] [0,2,3,7,10] [0,3,7,12]`, major `[0,4,7] [0,4,7,11] [0,4,7,11,14] [0,4,7,14]` — and a plain minor triad carries its ninth at the bottom with the root left to the bass (C minor: D–E♭–G; the phrygian styles a ♭9) — the ninth read where the chord stands, `toMode(2+chOff)−chOff` (v1.464: on dub and ambient techno's chords on the fifth it had been the key's natural sixth, in 55% of dub techno's stabs and half its pads). Every degree is read through the record's mode (`toMode`; third-less identities — sus, the phrygian ♭2, the gqom tritone — untouched), so chord, scale and printed key agree. Seventeen styles play major chords: filter house and chillwave always (by declaration); downtempo, braindance and psytrance always, because their mode's third is major (mixolydian, mixolydian, phrygian dominant — downtempo's `majorOdds` .6 only moves its root to the relative major, and braindance and psytrance keep a minor key name); and twelve by `majorOdds` (hyperpop .65, bass pop .5, robot pop .48, festival .45, soul house .42, jersey .35, lo-fi, progressive house, electronica .25, bassline .2, uplifting .12, big room .05), on the relative major (same Camelot number). **Rootless** (55% of eligible records: a bass of ≥ 3 notes, no riff, a third and a fifth, no ♭2 and no tritone): the ninth at the bottom wherever the bass plays — the scale's own second above the chord's root (`scaleSecondAbove`, v1.464: it was `lo+2` in every mode) — rooted again wherever it rests. Register per style (`chReg`: dub and ambient techno −5), a rule a blend takes from its dominant side, never lerped (v1.464). **Dub techno's pool** (v1.489): standing on the fifth it had drawn the default minor pool, whose plain triad took its ninth from the mode — over E in A aeolian an F, a ♭9: the B–F tritone in 87 of 119 records, the tonic's minor third in none. Its `voicings` are now `[0,3,7,10] [0,3,5,8] [0,5,8,10] [0,3,5,10]` (over E: Em7, Am7/E, Am11/E, A7sus4), the ninth goes in only where it is a ninth (`isPlainMinor` asks where the chord stands), and the rootless roll is drawn on every one-chord record with a bass and no riff whatever the voicing, so the draws after it stay put; tritone 0, the tonic's minor third in 64 of 119 (`tests/da-dub-chord.js`). Ambient techno keeps its ninth (dorian: F♯ over E). A third-less voicing is read through the mode it was written for (soul house's 13sus4 under the major pivot, v1.464). The bar's chord shape is the record's voicing moved through the scale, degree for degree (`PLAN.shape`, which replaces `shapeMaj`/`shapeMin`: the fixed-semitone shapes put a note outside the scale on the moving bars of 11.5% of records); the licensed raised third of V stays. Stab rhythm: the riff (a dense 4–7-hit loop), else the `chdProb` roll, else NRG-CP conditioned on the record's kick and hats (60%, 1–6 hits), else the style's templates; the skank overrides with 2/6/10/14 (a mechanism no style declares since v1.465). A style may declare a **stab cycle** (`stabEvery`: dub techno 2, v1.465): it plays its own one-hit template, never the corpus's, and the record carries `stabEvery`/`stabPhase` (the pattern sounds on bar `stabPhase` of every `stabEvery` — dub techno's second of two, where the dub plan's throws land); `stabBarOn(tr,bar)` is the test the stab lane, the resampled performance, the MIDI export and the music layer's pickup ask, the exposure thins by cycles, and a dub gap is always the pair that holds a stab (the dub plan's 16 bars count from its section's first bar since v1.471). A cycle style that leads a blend brings its chord mode and stab patterns (§2, v1.471). On a cycle nothing adds a hit: the phrase's answer and pickup are suppressed, the cue's thin and rot do not apply, and its 'echo' throws the stab into the delay instead of a ghost hit.

**Harmony plans.** One harmonic timeline (`tr.harm`) feeds bass, chords, pad and every melodic lane. Most records hold one chord; the rest carry exactly one device: **swing** (25%: home ↔ an alternate every 1–2 bars, i–alt–i–i on minor records — a cycle of four, home on every phrase downbeat since v1.464; dark wing iv/v only; major I ↔ IV/V/vi), **breakdown shift** (12%: the low section moves to iv or the relative major and snaps home at the drop — recognised by behaviour, not by name), the **four-chord loop** (8%, epic wing: i–♭VI–i–III–i–♭VII; major I–V–vi–IV; on dorian, whose ♭VI is not in the mode, i–III–i–VII–i–iv — reachable since v1.464) or **prog** (jazz electronic always, braindance .25 [.35]: 3–4 chords per 4-bar phrase with a raised V, voice-led as a chain — each chord takes the placement that moves least). Add-ons: the **phrase-end lift** (15% of non-dark minor static or swing records whose mode gives a major IV, never on a style that declares minor only: a lone IV stab on step 14 of the last bar of every 8-bar phrase of its section — the key's IV, built from the root, and only over the tonic, since v1.464; counted from the section and only on a step nothing of the chord has struck since v1.471, when it had counted from bar 0 and stacked on a pattern stab at step 14) and the **tonic pedal** (25%, always atmos). Deep minimal declares `chordQuality:"minor"`: major chords leave its pools, an empty pool falls back to the tonic, and it takes no phrase-end lift (v1.462). Dub techno declares `chordChanges:false` (v1.465): the plan is static (the draw taken), no lift, no rootless voicing, `harm.still`, and the resampled performance keeps its upper voice still. **Gear change**: .07 × `GEAR_W` (trance, rave hardcore, filter house, garage 1; hyperpop .7; hard techno .5), on any form whose style asks (filter house's rolling form included since v1.463, its coin from a side stream) — every pitched voice +1 semitone at the final peak, the kick (its patch a semitone up, rendered ahead), the low tom and the modular included since v1.471 (they had stayed in the old key, the kick's tail a semitone under the new tonic or a tritone from it, through 23–32% of those records' bars); `camelotOut` = +7, which the next commission keys off.

**The harmonic floor.** No record, and no section of a record's body, is without a part in front of the pad. Per record: one with no chords, pad, arp, hostable lead, riff, hook, anthem, mantra, music box, modular or drop riff gets a chord lane from `floorChords()` — the style's own stab rhythm (the skank where it skanks), the record's voicing and plan, from seed ^ `0x4A11C0DE`. Per section (v1.460): every body section (not intro, outro, prelude, re-entry, interlude) needs the chord lane or what rides its mask (arp, music box), the modular, a 303 or motif lead-bass, or in a peak the drop riff; a bare section gets `m.ch = 1`, a record without a chord lane gets one from `floorChords()`, and a padded record given chords this late has its pad re-judged (`padApart`). Labels `tr.harmFloor`, `tr.harmSecs`. Nothing here draws from the record's stream; the pad never counts. Short deliberate rests stay, and an exposure thins the harmony without silencing it (`exposeThin.stabRest`, `arpRest`).

**The pad lane.** A second harmonic lane at `PAD_W` (pop ambient .95, ambient techno .9, dub techno .85 … 0 on hard techno, gqom, footwork, jersey, EBM, drill n bass, raster, wizard, psytrance, hyperpop, bassline and rave hardcore) or forced by an archetype. Sustaining engines only, from the style's pad facet (`STYLE_PAD_DATA`, `padEnginePool`, v1.480; until then two regular expressions on the style's name): by default ensemble ×2, warm ×2, strings ×2, air; the lo-fi wing (lo-fi house, soul house, chillwave, hypnagogic) ensemble, warm ×2, strings, air, dusty; the organic wing (organic beats, jazz electronic, amapiano, afro house) ensemble, warm ×2, strings, air; **deep minimal the warm voice alone**. The pool binds the sound family too: `musicDeriveSoundFamily` gives the pad its chords' sibling (`padSibling`: a rhodes's is the strings) only where the pool lists it. The facet's `lp` is a factor applied last, once, on the pad's filter as the producer pulled it (80% of the way to his `pad.lp`) and the family lerped it (`musicStylePad`, skipped on a developed palette): deep minimal ×0.8, its warm voice resting at 1.0–2.3 kHz, median 1.4 (v1.479: 69 of 162 deep minimal pads the strings at 3.5 kHz, the warm at a median 1.8). Chords 2 or 4 bars long, restruck at every harmony change; an octave under the stabs on two thirds of records; a close triad with the record's own third on half, else the full voicing; the ninth on 45% of minor records, left out wherever it would make a second with another voice under that second's low-interval limit — a minor second under E3, a major second under E♭3 — so the bed keeps its root, fifth and third and the stabs above carry the colour (v1.471: the fit put it a second over the root, on an open bed a semitone under the minor third, F2 against G♭2 over E♭2: a second at the bottom of 82 of 121 pads). Playback (`PLAN.pad`; where, `padRoomAt`/`padPlaysAt` with `PAD_ROOM` and `PAD_GROOVE`, v1.480: one rule for the scheduler, the arrangement view and the motion planner): full in intro, breakdown, outro, prelude, interlude, re-entry and any section `isBreakdown` calls one; .55 under groove, verse, build, jam, chorus; silent elsewhere — the peaks. The pad's filter move plays the voice (v1.480, `playPadChord`): the cutoff ×`musicMotionValue(padFilter)` at the chord's bar for the warm, ensemble and air voices, `toneMul` for the strings and the dusty loop, and `toneTo` — the move's value at the chord's end over its value at the start — which the voice's own filter glides to across the chord; the lane's lowpass rides it as before. **Chord and pad are never one layer**: their engines may not share a family (`CHD_FAM`: saw, key, lofi, string, warm, air); against a chord lane the pad sits at −12 or lower on a triad (a shell voicing under sustained stabs); `padApart` compares `PLAN.pad` with `PLAN.chord` on every chord the plan can reach and drops the pad an octave (twice at most) while two MIDI notes are shared.

**Arp** (per-style odds 2–90%; ×.35 for a producer who avoids a second melody where the style has a hook, anthem or folk lead): chord tones an octave up over one or two octaves, up/down/updown/random, or a 16-step FOLKRUN walk (35%); 16ths or 8ths, gate .4–.85. From its own stream: a second oscillator on 45%, lowpass, bandpass or highpass swept by a 10–30 s sine, attack 3–48 ms, drive on 35%, shapes, a rest mask, accents and an octave lift on a third to a half of arps, ratchets on a quarter; a ping-pong at .75 or 1.5 beats with a feedback of its own, .35–.55 (set at load since v1.471: drawn and never read, every arp had echoed at the deck's .45). It plays where the chords' mask is on.

**Lead and the folk models.** A folk lead first (`folkMel` .12–.4 on 14 styles; never beside an anthem or wrong-note melody): `folkLine` walks **FOLKMEL**, an order-2 Markov table from ~13,000 notes of the Nottingham folk collection (156 contexts, ~5 KB; onsets on an 8th grid, offbeats p = .38; bar 1 ends off the tonic, the last note home), through the style's scale. Else 10% draw a motif lead: the producer's cell on steps 0/8/16/24 with passing tones on even steps (p = .28). The glass voice plays it only in the breakdown (bars 2–10) and the second peak (bars 8–16), never over a vocal shot, a throw, speech or a vocal lane (chops, hook, mantra, ghost vox, vocoder — `vocalLaneBar`, v1.463). **FOLKRUN** (reels, 94 contexts) feeds the arp runs.

**The side lanes.** **Anthem** (uplifting trance): a 16-bar A-A-B-C topline from FOLKMEL contours (A → fifth, B lifted +2 and ending on the fifth, C new and home), sung by one slice of the record's vocal repitched per note (up to about +23 semitones; there is no cap) — silent without a vocal library. **Wrong-note melody** (braindance; IDM .2, drill n bass .28, hyperpop .18): a 4-bar music-box line, ~9% chromatic neighbours each resolving by a semitone within two steps. **Sour** (detroit and braindance always, downtempo .4, lo-fi .2): chord detune ×1.5, a flutter floor, ±22 cents on the music box. **The riff** (wizard; hard techno .25, big room .2) and festival EDM's **unison drop riff** (5–8 hits from the root/fifth family, bar B answering A, fired with the kick while the bassline stands down, in alternating 8-bar halves of its section, the drop opening on the riff — v1.471: counted from bar 0, both festival drops, bars 24 and 56, opened on the melodic half with one kick a bar and the riff the build had taught eight bars late). Vocal lanes: **chops** (E(3–5,16), a pitch row from {0,0,+2,+3,+5,+7,−5,+12}, gates 90–160 ms), the **hook** (an 8-bar A/A′/B/A″ phrase on a 3–5-note cell, sung by one slice repitched, in build, peak and chorus, from its section's first bar, `hookStep` — v1.471: from bar 0, so a section four bars off the grid entered on the answer, the second peak of every emotive breaks and rave hardcore hook record, 258 of 774 hook sections; the 4–6 note topline is the legacy writer's), the **mantra** (a spoken slice on a 4–6 hit Euclid, alternating 16-bar blocks), **ghost vox** (night bus: 4–6 wordless wisps, hall-drowned), the **vocoder** (robot pop: a 4–6 note melody in alternating 8-bar windows), micro-cuts, and the **flip** (a pitch-detected slice of the bed looped as an E(3–5) ostinato).

**Groove signature.** Swing per style (0–30 ms on the odd 16ths) + the producer's bias (−3 … +5 ms); hats pushed 9 ms + the push bias on steps ≡ 2 (mod 4); ±3 ms jitter; ghost hats .24–.36; corpus velocities are the hat velocities. Precise styles (detroit electro, psytrance, robot pop, EBM, raster) zero swing, push, jitter, ghosts and fills; **free timing** (night bus) places each 16th at a fixed ±9 or ±22 ms (kick included); the **lazy** backbeat drags claps and snares 10–22 ms; hypnagogic's **lurch** puts 1–2 of the kicks on 4/8/12 20–35 ms late.

**A phrase counts from its section** (v1.471). `phraseAt(tr, bar, P)` places a bar in its phrase: P bars (8 unless a device says otherwise) from its section's first bar, the section's last bar ending one, a tail shorter than half a phrase joining the phrase before it (P 8: a 12-bar section phrases 8 + 4, a 20-bar one 8 + 8 + 4, a 50-bar one 8 × 5 + 10; P 16: a 20-bar one is one phrase); bars past the written sections (a jam grows the record) run on in P-bar phrases, and `phraseStarts(t, P)` lists a record's phrase starts. Every phrase device reads it: the eighth-bar fill, the turnaround, the borrowed ensemble fill, the phrase-end lift, the hands' grid and the jam rides, the festival riff's halves, the hook (from its section's first bar, `hookStep`), the dub plan's 16 bars, the music layer's frame (its endings — the echo return, the incomplete statement, the phrase ending, the pickup — on a phrase's last bar), its theme windows and the interruption, the phrase across parts, the break's heavy bar, the gesture's rest, the third deck's tool and the blend's trades (§7). They all counted from bar 0, and two records in three have a section off that grid (the punchy form's 12-bar groove, the rolling form's 20s and 12s, the standard form's 20s and 28s, rominimal's 30s and 50s): 57% of the eighth-bar fills fell four bars into a phrase while the bar before the next section had none. Mid-phrase fills 2,579 of 4,547 → 0 of 4,974, turnarounds 901 of 1,255 → 0; every festival drop opens on the riff; no withhold crosses a section. Left on bar 0, by design or because moving them would rewrite every record's harmony: the progression and its fast tail, the mantra, the vocoder's halves, FOCUS's four-bar blocks, the echo-throw phase. **Every record its own plan, on the grid** (v1.489): the form gives the sections, their order, masks, energies and filters, and each record draws its lengths in whole phrases around the form's own on the arrangement's own stream (`mulberry32(seed ^ 0x4152524E)`, so nothing else moves) — a body section its length or a phrase either side (its own ×2 as likely), one between two phrases either of them, the intro and the outro their length or twice it one time in four; the epic in whole phrases; the strip, the 4-bar pop cuts of jersey club and hyperpop, the interlude and a radio edit keep their plans; `ARR_VARIETY.lengths` off plays the form's own. A style may let its breakdowns drop the kick (`bdKickOut`, the share of records: .7 on filter, afro, micro, soul and lo-fi house). Records off the grid 422 of 636 → 24 (the pop cuts), the commonest plan 28% → 7% of records, 45 styles with one plan → none (`tests/de-arrangement-variety.js`).

**The phrase turnaround.** In `barMutations` (seeded): on the last bar of a phrase of its section (`phraseAt(tr, bar, per).last`, per 8 on punchy and drop forms, else 16; `bar % per === per−1` until v1.471) with p = `TURN_W` (0 dub, pop ambient, ambient techno, raster; .08–.12 hypnotic, minimal 909, wizard, psytrance; .4–.5 house, garage, hard and breaks wings), never before a rising boundary (the fill owns it): **pull** (steps ≥ 12 out), **double** (a kick at 11 or 14 at .82, where no kick already sounds — an odd cycle's or a phrase's included, v1.464), **stutter** (12/13/14/15 at .95/.7/.78/.6, all four of beat four's kicks its own since v1.464), **hold** (the bar's kick out); broken grids draw pull, double or hold.

**Per-bar mutations** (seeded per bar, `d.barCache`): a ghost-hat step; 6% hat-dropped bars; bass octave jumps (30% of bars for a 303, 12% otherwise); fill bars on the last bar of every 8-bar phrase of a section, and so on a section's own last bar (snare on 13–15 at .7 each; `bar % 8 === 7` until v1.471); 25% of bars skip their stab; dnb ghost-snare re-rolls with drag doubles; the escalating fill into every rising boundary (short, short, long, perc or none, a fresh snare character whose roll tightens). An ensemble phrase's own fill sounds on its own bar of the loop; a borrowed one (a phrase with no fill takes its family's) is the phrase's turnaround, on the last bar of its phrase counted from the section — every four bars on a four-bar loop, the eight-bar grid on a two-bar one (`ensFillBar`, v1.471: on a two-bar loop it fired every second bar — chillwave seed 801: 5.8 snares on its odd bars, none on its even — and since the bar before a boundary is odd it cancelled every fill into a rising one). `coordinateBarMutations` settles the bar in one priority pass (`coordinateBarMutationsCore`, then the music layer's `musicalMutations`): a corpus fill, the phrase's fill or a consequential edit outranks the edits, the turnaround and the eighth-bar fill — but only the consequential bar takes the fill into a rising boundary, the arrangement's marker, which a corpus or phrase fill shares, each striking the steps the other has not (v1.471: 0 of 217 rising boundaries had kept theirs on the borrowed-fill records, now 217 of 217); edits stand down while the idea is presented; the motif's own lane is spared the bass octave and the stab skip (outside breakdowns and framing sections); precise styles drop the lot. **One strike of a voice a step** (v1.464): a step keeps a note of the voices struck on it; a pattern hit owns its step (the snare's, the perc's), and so does the gesture, which takes it from the pattern; the extras — the bar's fill snare and fill accent, the boundary's roll and perc figure, the EDM build's roll, the dnb ghosts and their drag, the percRoll edit — take what is left, the first lane to strike a voice keeping it, their draws taken either way; perc 2's phrase fill and micro ghosts and perc 3's triplet skip the pattern's own hits, and JAM's substituted open hat yields to the open-hat pattern's. The chord is struck once a step too (v1.471, `chStruck`): the stab, its answer or the pickup owns the step, and the phrase-end lift and the phrase's chord fill run take only a step nothing of the chord has struck (the lift had stacked a second chord on a pattern stab at step 14, and the run doubled the pickup's top note 48–60 ms apart). The ghost hat obeys the hat gates (the negative-space bar, CONTRAST's bare bar, the gut, the hat cut).

**The idea, and what happens to it.** `developRecord` gives each record a **strategy** from its style's vocabulary (persistent center, delayed answer, incomplete statement, long suspension, one consequential interruption, call and response; the first, fourth and fifth switch phrase edits off), a phrase length, an ending and a **motif** — the part that is the record. Each section gets a **purpose** from the grammar (frame, establish, expose, develop, strip, build, echo, return, addVoice); the **theme grammar** (`musicThemePlan`) decides per window — a phrase of the record's phrase length, each inside one section (`phraseStarts`, v1.471: windows from bar 0 ran across section boundaries, 177 of 213 withholds, 125 of them across a drop) — whether the motif is presented, developed, withheld or returned; the **phrase across parts** (`tr.phrase`) lets the lead state and another part answer in its holes (bars 1 and 3 against 2 and 4 on a four-bar phrase; `developRecord` stretches it to the strategy's length, a delayed answer answers on the last-but-two and last bars, and persistent, suspension and interruption records delete it); up to two **consequential edits** on pace-16 archetype records (p = .6, ≥ 32 bars apart) drop the drums for a bar with the filter shut and throw it all back open — which the strategy keeps (dialogue, delayed answer, incomplete statement), clears (persistent, suspension) or replaces with one planned interruption: `musicInterruptWindow` places it in the audible window nearest 58% of the record with the motif heard twice before it (once where the record allows no more) and back after it, or returns −1 and there is none (v1.464: 29 of 150 interruption records never withheld). The develop move is one the motif's lane plays (`IMPL`: bass octave/filter, stabs echo/open, pad open/distant, hook, mantra and chops distant/half, the anthem distant, the break half/flip, the gesture distance/envelope/drop; the 303 articulates), the composer's own choice kept where it is one. `musicalMutations` rations the **variations** (the edits, the stab skip, the dropped hat bar, the bass octave jump) by the strategy's generic budget; the **markers** (the fills, the turnaround, the jam, the ghosts, the micro ghosts, the vocal micro-cuts) play wherever drawn unless they touch the motif's lane (v1.464: on every non-generic bar the layer had nulled them all). A vox event with no phrase id — a micro-cut, the vocoder, a scratch, a shot — is not the hook (`musicalAllow`, v1.464). A declared **voice budget** (minimal 909 and pop ambient 4, raster 5, 4 under its contract) strips optional voices — snare, handclap, arp, lead, chops, modular, perc 3, pad, tom, ride, the orchestra, perc 2 unless the contract owns it — in a seeded order; exempt lanes cost a slot.

**Segment motion.** `musicBuildSectionMotion` writes a production trajectory into each section of 8+ bars (`tr.music.motion`, own stream), so replays and renders make the same moves: at the plan's own size one move at 8–11 bars, two at 12–23, three at 24+, none in a strip or frame — save the record's opening frame of 8+ bars, where the style declares an `intro` (v1.480: `STYLE_MOTION_DATA` `intro:{kinds,from}`, deep minimal; since v1.491 every other style, in `STYLE_INTRO_DATA` `{kinds,from,fromBy}`, which `styleMotionFacet` reads in `resolveMusicRules` while `INTRO_REVEAL.all`; in the recipe as `motion.intro`, validated, `fromBy` a kind's own start): the first kind whose track plays there (`okK`) opens from its `fromBy[kind]` or `from` to 1 over the frame's last phrase (16 bars, all of a shorter frame), `curve:'ease'`, `rank` 0, `reveal:true`, `budget` 1 so the knob plays it, nothing drawn beside it. Deep minimal `['padFilter','chordFilter']` from .45 (×0.17 at the default 200%; ×0.30 at v1.486's 150%); the 37 drum-led styles `['grooveFilter','hatFilter','chordFilter','padFilter','bassFilter']` from .55 (the keys and the pad .45; the hats from 3.35 kHz at the default); the 7 keys-led `['chordFilter','padFilter','grooveFilter']` and the 8 ambient and downtempo `['padFilter','chordFilter','grooveFilter']` from .45 (the groove .55); dub techno `['chordSpace','padFilter','grooveFilter']` from .5 (.45, .55). Over 540 records 520 reveal (the groove filter 341, the chord filter 83, the pad filter 75, the bass filter 11, the chord space 10; hyperpop's and jersey club's 4-bar intros do not), and the plan after the intro is the plan without it, to the bit — (since v1.472 the plan holds every move the MOTION knob can reach: `budget` is the section's own count, `max` its count at the knob's top (300% since v1.487, the same count 200% had), each move ranked as drawn, `rank`); a presenting section (establish, expose) gets one, never on the idea's lane — a peak of 16+ bars two, the second free to develop it. Twenty kinds (`MOTION_KINDS`): the whole-groove filter; chord filter, level, space and dub return; pad filter, level and space; arp level and filter (`arpFilter`, v1.472: the arp's and the modular's lowpass, open at rest, ×.12–1, resonant as it closes); bass filter; hat filter, decay and level; drum lowpass; percussion level, tone and space; kick tone; vocal space. Bounds and minimum sizes (v1.460; the plan's own, `lim` — since v1.487 the knob plays to wider ones, `play`, below): filters ≥ ×2.0 within ×0.20 (the bass ×0.24)–×3.2; spaces ≥ ×1.75–×1.9, up to ×3.2 for the chords (the pad and the vocal ×2.6, the percussion ×2.4); the groove filter ≥ ×2.6, closing to .10; levels ×.20–×1.72 (−14 to +4.7 dB, the headroom before the lane's guard), ≥ ×1.7; hats a 4.5–14 kHz highpass and +3 dB, percussion +5 dB. Kinds are drawn front-weighted by the style's preference (`STYLE_MOTION_DATA`: the groove filter first for the minimal and house styles, the dub return for dub techno; deep minimal's pad filter third since v1.480), then the producer's, and only on a lane that plays in the section (the pad by `padPlaysAt` since v1.480: none in a peak; a homecoming may bring it home while it rests); a section's first move is musical where one can move, later ones four times in five; no two share a lane. From its ceiling a move goes down, from its floor up, else a coin (.58 up; levels .4 outside rising sections); peaks and builds only rise; where the style leads with the groove filter a non-rising section's first move closes it four times in five (twice a record at most) and the next rising section reopens it. The chord level, dub return and echo share one headroom (product ≤ ×2.05, `ceilOf`). Every move is whole phrases (8 bars) against a section edge, as long as the section allows (`motionSpan`, v1.493; 8 or 16 bars from v1.450 to v1.492): in a build every move ends at its last bar — the first over the whole build, the second over its last half, the third its last quarter, the rest 8 or 16 bars; elsewhere the first takes the first half (in phrases, rounded up), the second the rest to the last bar, the third the whole section, the rest 8 or 16 bars against alternating edges; a groove filter reopening takes the whole build, or a peak's first half (16 bars where it has them); and a move of 24 bars or more runs straight in the log, its ease dropped (`motionCurve`; `MOTION_SPANS.long` the switch, `MOTION_SPANS.straight` = 24). A returning section brings every moved part home over the last 8 bars of the section before or its own first 8 — nothing jumps; since v1.489 the closing frame does too, over its first 8 bars (all of a shorter outro), from where the last peak left each kind, drawing no move of its own and spending no budget (a kind within 6% of home is set home): at the MOTION default the kick tone had sat off home at the outro's last bar on 81% of records and the chord filter on 61% (×5), through the bars the DJ blends over; 2% and 4% now (`tests/dc-outro-home.js`); a drifted value the draw sends home lands on 1 and is marked `home` (v1.464: the reach, ×1.45, carried it past). A record whose kit replaces the synth hats and percussion (`kitMode` replace with a bound kit; `musicBindSources` now runs before the motion plan) draws no hatFilter, hatDecay or percTone moves. The arrangement view draws the plan under the lanes; the bench can switch motion off.

**Group moves and the MOTION knob** (v1.472). `MOTION_GROUPS` — `musicFilter` (chordFilter, padFilter, arpFilter, bassFilter), `musicSpace` (chordSpace, padSpace, voxSpace), `drumsLevel` (hatGain, percGain), `drumsTone` (hatFilter, percTone) — each with its own draw (`up`, `dn`, `min`, `upOdds`): where two or more members are free in the section (their lanes unmoved; in a rising section below their ceilings), a move is a group's with p `MOTION_GROUP_SHARE` .55, the musical groups four times in five and never a drum group as a section's first move while a musical track can move; one ratio, one ramp and one curve for all, each member to `from·ratio` inside its bounds and `ceilOf` (a member at its top does not go up, at its bottom not down), committed only when two or more move (one that moves alone is a move of its own), each written as a move with `grp`. `motionCohere`: where the groove filter closes, chordFilter, padFilter, arpFilter and percTone leave the section's draw, and where one of them opens the groove filter does. Past the section's own count (`rank ≥ budget`) the chord lane's level kinds (chordGain, dubReturn, chordSpace) are not drawn, and the moves are 16 bars where the section has them. A section where no musical track could take the first move says so (`noMusFirst`). The **MOTION knob** (`state.motionAmt`, the booth's `motionSlider`, 0–3, `MOTION_AMT_DEFAULT` 2 since v1.487 — 0–2 at 1.5 before — in the resume snapshot with `motionScale` 2, an older night's knob read through `motionAmtFromOld`) is playback: `musicMotionPlan(t)` (cached per plan and amount in a WeakMap, never on the record) plays the moves with `rank < motionCountAt(budget, A)` — `round(budget·A)` to 100%, `round(budget·(1 + .75(A−1)))` above it (v1.487; `1 + 1.5(A−1)` before: the same moves at the same place in the knob's travel), at least one where the plan has any — each from where its parameter is (a kind starts at its first planned move's start), leaving out a move the choices turn round or make a move of nothing; `motionDepth(kind, v)` returns `v^e` inside the kind's `play` bounds, `e` = `motionDepthExp(A)`, A to 100% and 1 + 1.25(A−1) above it (v1.487; `v^A` inside `lim` before; the chord-lane level kinds' rises unscaled above 100%, kickTone never scaled); `motionRaw` takes a ramp's two ends as far as the knob goes and interpolates between them geometrically (straight in octaves and decibels; v1.487 — point by point before, which sat on a bound and rushed) and `musicMotionValue`, for chordGain, dubReturn and chordSpace above 1, caps each bar's value so the chord lane's parts — chordFilter^.3 (a keyboard's charged no further than the plan's bound, `motionChargeCF`, v1.487), then dubReturn, chordSpace (√ to ×2.6, a fourth of the growth past it) and chordGain, in that order — stay within ×2.05 (`motionPart`, `MOTION_CHORD_ORDER`). `kickVariantsFor` renders every kick-tone step between the farthest the plan goes either way. The arrangement view, the deck panel and the logs read the plan as it plays (the view's cache keys on the amount), a group's moves carry its label and their hover names the tracks (`MOTION_GROUP_LABEL`, `MOTION_GROUP_SAY`, `MOTION_TRACK_NAME`).

**Candidate curation.** `composeSketched(spec,4)`: `musicCandidateGroup` writes four sketches in one pinned palette (the original and seeds `base ^ imul(i, 0x9E3779B1)`) and keeps the best `musicScore` (identity 3, development 1.7, groove 1.2 — 2.3 when the motif is the bass or a break — ending, space, contrast, touch 1, source .4 or 2 for a hook or anthem, plus a learned preference when enabled). With FOREGROUND RISK on (the default) two more compositions follow and the strongest groove contract (answers + 2·locks + .5·fills + push) wins; a tie goes to `judgeTrack` — **valid** .35 (its style's own rules, nothing repaired) + **intent** .3 (the energy, key and tempo asked for and the style's identity mechanisms, by their declared odds) + **fit** .2 (Camelot distance in the keys the two records play, `camPlayed`/`camPlayedOut` since v1.471, tempo gap, voices repeated from the last record, adjacency, energy against the hour) + **arrangement** .15 (energy that moves and returns, a prepared peak, masks that change, whole phrases; style-relative) — which above 100% VARIANCE may be overruled for the candidate most different from the last record. `integrityCheck` asks separately whether the room can play the record as written. A winning sketch reads its low end off its own line: `musicLowEnd` runs for every record, pinned palette or not (v1.464: a sketch had kept the base sketch's gate, duck and highpass — 11.5% of records). **A sketch is developed once** (v1.471): the palette copied from a developed record says so (`sketchPalette`'s `developed`), and `developRecord` does not lean it again — `musicApplyProducerDNA` returns the DNA without pulling anything and `musicDeriveSoundFamily` leaves the pad its family (the pulls and leans are not idempotent and the style's chord-effect factors multiply: KASKO's kick click +15% meant had come out +35%, VELDT's −18% −32%, deep minimal's echo send ×1.76 ×2.04, the pad's lowpass pulled twice); and the palette carries no trim, so every sketch works out its own (all 144 alternatives of 48 commissions had played their base record's).

**Auto-gain and validation.** The trim (`gainTrim`) is an estimate of what is loud (v1.471, `AUTO_GAIN`; the note count it replaces — `1 + .05·bass + .18·stabs + .02·percussion onsets + …`, `clamp(1/√(loud/1.7), .75, 1.15)` — widened the spread it exists to close: at the first peak of 28 records 1.49 LU without the trims, 1.80 with them). `autoGainLoudness(t)` predicts the record's first-peak loudness at unity trim (the first section called a peak, else the loudest; its first four bars) from the two lanes that make the deck's loudness: the kick — every hit `PLAN.drums` plays, velocity squared, per second, at the patch's level — and the bass — every note to its length or the next, through the low end's gate, velocity squared × seconds × the sub's envelope (`SUB_CHAR`: a plucked sub carries a sixth of a held one), plus its model's offset from the plan's line (`AUTO_GAIN.bassModel`: psy −9.1, log −7.2, moog −2.6, reese −2.3, bassgtr −1.2, m1 −0.5, 303 +2.0 dB) — the bass weighted ×4, through the record's own chain (its mastering topology, its saturator's drive and tilt, the relaxed chain of a padded bass). Since v1.489 the terms are `autoGainFeatures(t)` — `{low, dense, airy, sat, tilt, bassPad}` — weighed by `AUTO_GAIN.out` (`c` −14.152, `low` .475, `dense` −1.030, `airy` .514, `sat` 1.195, `tilt` −.197, `bassPad` .655), fitted by least squares on 84 rendered first peaks of the engine as it now is (`tools/gain-fit.js`: 1.06 LU of error, 1.22 with a style left out, against 1.33 for the v1.471 constants — which `tools/gain-lab.js` had fitted on 113, 1.01 LU left out — on this engine). `autoGainTrim(t)` is the target, −11.55 LUFS, less that estimate, within −6..+3 dB: since v1.489 the trim comes after the record's chain (§6), so every dB of it is a dB of the output; until v1.488 it sat in front and was solved through the chain's squash (0.3–0.8 of a trim's dB came out: dL/dtrim = a + b·L). Over 14 records the first-peak spread is 1.84 LU without the trims and 1.34 with them. It is worked out in `composeTrackCore` for the raw record and again in `developRecord` after `musicLowEnd`, once the producer's chain and the low end are the record's own; every sketch works out its own; a bridge is trimmed for the drums it plays and never lifted (`min(1, autoGainTrim)`; it had kept its source record's trim). (At v1.471, on 28 records of 14 styles: 1.68 LU of spread without the trims, 1.16 with them.) Samples (breaks, vocals, a kit) are not in the estimate: the ears correct them, and the rest, live (§9). `validateTrack` finds note lanes by shape, strips non-finite events, clamps fields, drops a lead no section can host, and records every repair.

**FOREGROUND.** Three playback and selection switches, none in a track code. **FOCUS** (off by default): in echo, expose and develop sections (never breakdown, intro, prelude, outro) every other 4-bar block drops chords and arp so the groove contract plays naked, its responder ×1.3; the pad stays. **RISK** (on): the curation rule above. **CONTRAST** (on): two beats of silence before a rising peak (unless the bar carries a turnaround or a fill that sounds — its kind not "none" and a kick in the section, which JAM's live mask always has; v1.471: it stood down for every boundary fill drawn, and before 31% of drops into a peak neither was heard, now one always is), a bare first bar when a groove opens, the first half of every breakdown without percussion and hats. They are the loudest of about a dozen gates that rest a written lane (the mask, the theme's withhold, a mutation, a dub gap, an exposure, the hook answering, the phrase's stop); the line under the pattern grid names whichever is resting a lane now (`laneResting`). While two records sound (v1.469), the grid carries both patterns -- the outgoing's hits as fills, the incoming's as outlines from the first bar -- and the arrangement two strips, every lane at the share of it heard on its deck: `blendView` (the decks, the overlap from `state.mixWin`, the progress, the move and its trade marks, at `blendTrades`' points since v1.471), `deckMixAt`/`laneShare` (fader x cut x isolator band x the hands' gesture on it x the two DJ filters at the lane's frequency), read from each deck's own param schedule (`uiTrack`/`uiAt`, Web Audio's rules).

---

## 4. Instruments (the Renderer)

**The performance planner.** `PLAN` states each lane once — chords under the bar's harmony with the rootless voicing and the voice-led chain (`PLAN.chord`), the fitted bass and glide (`PLAN.bass`), lead, arp, drums with the odd-cycle fold (`PLAN.drums`), pad (`PLAN.pad`) and side lanes (`PLAN.extras`); playback, the MIDI export and the pattern grid all read it, and performance (turnarounds, cue answers, fills, edits, kit substitution, FOREGROUND, the jam) stays out of it. Every voice takes a per-record voicing object (`tr.voice`, pulled toward the producer's DNA). 48 voice generators (`play…`), most synthesized — about a dozen play samples (breaks, kit hits, vox, speech, ambience, grains, the flip); each takes its level from `lvl(ch)`, so a muted channel builds nothing.

**Kick** (v1.466, by request: the three-layer kick of v1.465 — a sine with a fixed 110 ms glide, a fixed sub layer, a fixed 20 ms noise click — replaced). An **OpenKick** patch: the delivered engine (`openkick/openkick-engine.js`, a clean-room model of the Open Kick 1.0.2 plugin) embedded with only its wrapper changed (and its header comment's closing script tag escaped, v1.467) — osc 1 (a sine whose pitch falls `sw_depth` semitones to `osc1_pitch` over `sw_time`, shaped by `sw_shape` and `sw_knee`, with drift and bounce; an amplitude envelope of attack, hold, decay, a linear `curve` and a two-stage break) through a texture stage (saw warp, self-FM, sync, fold, square, triangle, bits); osc 2 (a ratio or a fixed pitch); a knock (an FM burst on osc 1); noise 1 (the click: off / LPF / BPF / HPF at 12–48 dB/oct, 1–20 ms) and noise 2 (a tail); three shell comb resonators; an HPF, two bells and an LPF with a filter envelope; saturation (tanh to hard clip), before or after the EQ.
- *The patch* (`kickDraw`, from its own stream `seed^0x4B49434B`): the style's **family** (`KICK_FAMILY_DATA`, twenty: 909, thump, deep, tight, dub, driven, industrial, 808, boom, punch, psy, trance, big, hardcore, acoustic, lofi, blip, glitch, afro, gqom; a contract may force one with `kickFamily`), its fixed settings and one uniform draw per range, the style's own `kick.draw` and `kick.set` over the family's. **A neighbour** (v1.486): 42 styles name families their records sometimes play (`kick.near`, `[[family, share, {set, draw}], ...]`, 6–30% of a style's records, 19% of all — tech house a 909 or a punch kick, deep minimal a shorter dub kick or a tight one, dubstep an 808 boom); a neighbour takes the top of the family draw (a record under 1 minus the shares plays the family it played), plays its own family's ranges with its entry's overrides rather than the main family's, and on a driven style is driven from 30% up; a contract that names its kick has none. **A flavour** (v1.486): each family's `KICK_FLAVOUR_DATA` entry shares its records among a classic (the family as it was) and three to five coherent variants (78 in all: the 909's long decay, taped and dull or overdriven, the deep kick's boof — a filter envelope closing a 500–1100 Hz lowpass after the attack — or soft attack, driven techno's hard-clipped, wavefolded, held or long, the played kick's felt beater, boomy shell or membrane, ...), drawn from a stream of its own (`seed^0x4B49434B^0x464C4156`) after the family's draws and applied before the tuning, the lean and the tempo (`kickFlavourApply`: its `set`, `draw`, `mul` and `add`, each key sorted, held inside the engine's ranges); it never moves the pitch or the level, a style may weigh it out by name (`kick.flavours`: minimal 909 never overdriven, hyperpop never a clean boom), a flavour marked `drive` is never drawn under a contract that forbids drive, and the drive law holds after it. A classic record on its own family is the v1.485 patch to the bit; `KICK_VARIETY` (`flavours`, `near`) switches both off. `kickDrive` true draws the family's saturation range (40–70 where a family's tops out under 30), an array is the range, a contract's `false` zeroes the saturation, fold and square. **Tuned**: the tail is the record's tonic, or its fifth at the family's `fifthOdds`, whichever lies inside the family's pitch range, else the tonic nearest it (`tune:"free"` on glitch) — the note the kick sounds 300 ms in (`KICK_RENDER.tailAt`): a patch that drifts (`sw_drift`, the 808 boom's 1–3 semitones) starts sharp by what it has fallen by then, so its `osc1_pitch` is the note ×2^(drift/12). The decays follow the tempo, ×(126/bpm)^`tempoExp` within ×.72–1.15 (`tempoExp` .7; dub and 808 .5, boom .3, blip 0). The producer's lean (above), the low-end class's decay factor (offbeat ×.9, log drum ×.55 and tuned up an octave to at least 60 Hz), and on a log-drum record the music layer's knock (decay ≤ 30 ms, no osc 2, highpassed at 45 Hz, and since v1.471 a level of its own, `KICK_KNOCK_LVL` −3.8 dB on the voice's `lvl`, applied once however often the low end is read: v1.466 had brought every patch to the plan, and so the knock 3.8 dB forward of where v1.465 kept it under the log drum — −14.2 LK a hit against v1.465's −18.0; amapiano seed 303's kick lane −16.4 → −20.2). The kit layer's level is drawn from the style's or the family's range (`kit`; it was .5 everywhere). The voice keeps `f0`, `f1` (the sounding tail), `dec`, `click`, `drv` as a summary (the low end reads `f1`). The producer's lean takes the sweep to at most the engine's 48 semitones.
- *The render* (`kickPrepare`: at the commission, the bridge's too; where the closer, CLOSE, a typed code, a favourite or a history replay is queued — v1.471: those five had rendered their base hit at the load, inside the scheduler; and at load): the patch at velocity 1 (`vel_level` 0: velocity's level is the playback gain, exactly) for at most 7 time constants of its longest oscillator (0.25–2.5 s; 1.4 until v1.471, which cut the long booms where no hit followed, at −23 dB on a hyperpop record), its click and noise-tail filters held under a fifth of the sample rate (`KICK_RENDER.filtMax`, v1.471: the engine's filter runs away toward a third of it, so at 24 kHz and below — a headset in hands-free mode — the tight and blip families' click spiked and the kick came out up to 11 dB light; no family reaches it at 44.1 or 48 kHz), brought to `LEVEL_PLAN`'s kick level (−17.3 LK at v .7, the v1.465 kick's own; minus the family's `lvl`: tight and blip −3, glitch −2, acoustic −1, and the log drum's knock −3.8) unless its peak would pass 1.35 at v 1; variants at velocities .5, .75, 1 where the family lets velocity colour it (`vel_noise`, `vel_decay`, `vel_depth`, `velDrive`), and at every KICK TONE step (.1) its motion plan reaches (click ×m, decay ×√m). Rendered in a **worker** built from the embedded engine's own source (`OPENKICK_FACTORY`, as a Blob), which posts each hit's samples back; where no worker starts, on the main thread one hit per task with `state.heavyTask` raised, so the scheduler looks .9 s ahead meanwhile; in an offline render (`RENDER.on`) all at once. Cached per sample rate and patch: 128 hits, the least recently played patch out first, never a patch a deck is playing, the DJ has queued or the bridge leads to (`kickPinned`), each with its gear change's patch. **The gear change** (v1.471): from the change on, a record plays its own patch at `osc1_pitch` × 2^(1/12) — its own level, its variants from the change's bar — rendered ahead with the record (in a task of its own, never "now") and pinned with it, and used once its hit is in the bank, never rendered in the scheduler (`kickShifted`; an untuned `free` kick has no key to follow). A hit that finds no buffer: the base one is rendered there and then (a deck loaded before its commission's render); a variant still with the worker plays the nearest ready one (velocity 1 at its tone, its velocity at tone 1, the base).
- *The hit*: one buffer source and a gain into the deck's `dry`; a new hit fades the one ringing on that bus over the patch's `choke` (2–8 ms) ending on the new hit, in time order whatever order they were scheduled in (a second cut of one hit clears what the first scheduled, and its `stop()` is tried on its own, so a browser that refuses a second `stop()` cannot reopen the gain). The double, the stutter and the triplets (which read the bar's KICK TONE since v1.466) play the voice alone, without the kit layer or the rumble.
- Measured over 848 records (`tools/kick-lab.js`, velocity 1): the tail 41–62 Hz over the middle 80% (34–41 at v1.465), the punch (to −12 dB) 85–410 ms, the ring (to −40 dB) 210–850 ms (260–280); two records' kicks differ by a median 8.9 dB in spectral shape and 11.0 dB in envelope (2.4 and 3.1), two of one style by 4.9 and 4.3. Since v1.486 (`tools/kick-variety.js`, 2,120 records, with `--off` for the other side): two of one style differ by 6.1 / 6.3 / 5.9 dB in spectrum, envelope and attack (the first 20 ms; 4.8 / 4.3 / 4.8 without the flavours and neighbours), x1.0–1.7 by style, two of any style as before (9.2 / 11.6 / 9.0), the punch 80–435 ms and the ring 200–895 ms over the middle 80%; every flavour within x0.4–2.2 of its family's classic in punch and ring and 9 dB in click, at the plan's level or held by the peak cap at most 1.7 dB under it (tight's click-forward flavour).

**Rumble.** Per kick an exciter (90 → 28 Hz boom) feeds a dark mono 2.8 s convolution → a tanh drive (1.3) → HP 32 Hz → LP 120 Hz → a ducked gain into the pump: 7% of the cap 4 ms after the hit, back over 340 ms, so it lives between the kicks. **Hard cap `RUMBLE_MAX` = 4.5% of full scale; wizard 5%, big room 5.5%, hard techno 6.5% (`rumCap`); the fader shapes character below the cap, never above it.** Where a style declares its rumble the low end (`rumBody`, v1.466: hard techno and big room techno, profile and contract) neither the composer's sustained class (×.8) nor `musicLowEnd`'s sustained cap (.25) applies — at v1.465 that cap held them 11–12 dB under what their contracts ask.

**Hats.** Highpassed noise (the producer's 7.0–10.4 kHz; open hats −1.7 kHz), closed 35–60 ms, open 240–420 ms. A 909 choke: a closed hat that sounds holds a ringing open one where it is (`cancelHold`; where the browser has no `cancelAndHoldAtTime`, Firefox, the hat states its envelope on the parameter and the fallback lays that decay down to the choke and holds its value, `envAt` — v1.471: the fallback held the gain's value as of scheduling, 1 for a hat not yet sounding, an 11 dB step) and closes it in 8 ms, at the closed hat's own time (v1.464: a `cancelScheduledValues` removed the open hat's decay, so it held the hit's level until the choke — 80% of open hats, the lane 9.1 dB hot — and a skipped closed hat still choked); a sampled kit chokes each role's last hit by a hold, the hats sharing a slot, and a hit's outer cap fades over its last 40 ms rather than stopping dead. Where a closed and an open hat are written on one step the open hat plays (v1.465: both sounded, one hi-hat in two states): the closed hat stands aside with its draws taken, the ghost keeps off the step, and the open hat chokes the one still ringing itself. Closed hats cycle four stereo seats; two channels, CL HAT and OP HAT (the ride and the crash ride CL HAT).

**Clap, snare, handclap.** **Clap**: three noise bursts through a 1450–2100 Hz bandpass (Q 1.4) 11 ms apart, the third full with a 140 ms body. **909 snare**: two detuned triangle shells (185/330 Hz, an 18% drop over 30 ms) + highpassed snappy noise; six characters {tune, decay, shell, snap, HP} — classic, crack (1.45/.5/.5/1.6/1500), tight, fat, noisy, brush — with per-hit jitter seeded from the schedule time. **909 handclap**: three bursts (0/11/23 ms) through a 1.15 kHz Q-1.9 bandpass and a 160 ms body. All three, and the ride, play through the percussion bus.

**Perc 1/2/3.** **Perc 1**: a tuned square blip (360–540 Hz, ×2.1 on a high hit) through a bandpass at 0.75–1.1 kHz on a low hit, 1.5–2.2 kHz on a high one, per hit pitch ±3.5% with a downward knock, the band and decay moving, a noise stick above the body. **Perc 2**: shaker (5–8 kHz, a soft onset and a back-swing grain), rim (a 909 rimshot: ~470 Hz body, ~1.7 kHz crack, click), metal (an 808 cowbell on the record's root or fifth), click, bleep, latex; the first three vary per hit from a hash of its time, with manners (on the beat ×1.12, odd 16ths ×.86, ×.72 under clap or snare, ×.9 under hats). **Perc 3**: conga, zap, burst, rubber, timbale, wood. Every hit of all three sits at the closed hat's loudness before the fader (`LEVEL_CAL` through `calNode`, behind the envelope); they share per-record sends into a 1.6 s room and a darkened slap. **The noise bank**: eight 1.2 s noise buffers (four in LITE), one drawn per hit (`nb()`).

**Bass voices** (twelve models; `playBass` → `bassModels`: seven in functions of their own — sub, wub, latex, bassgtr, glide, m1, log — moog, motif, psy, reese and the 303 inline, the deck's 303 played by `play303`/`acidVoice`): **sub** — a sine at the lowest octave of the note at or above 40 Hz plus a harmonic layer on the written note in one of four characters, 70 ms portamento, each layer sliding in from where the source note's own 40 Hz floor put it (v1.471: both took the target's octave shifts, so G2 → G1 swept 83 → 49 Hz where both notes' sines sit at 49); **moog** — three detuned saws into a 4-pole ladder (since v1.489 the pair's detune capped by the note's length, 266 / (length × pitch) cents, so a held low note keeps its fundamental: A1 held 1.2 s at the widest 8.9 cents had lost 4.3 dB, 0.7 now; notes under about half a second are as they were), ride centre ~110–700 Hz on an 8–20 s sine (.05–.12 Hz, ×4^±0.8), resonance breathing; **303** — one mono voice per deck, one oscillator at twice the level (v1.489: two saws 7 cents apart beat for the whole record and cancelled the fundamental every 2.7–4.5 s, the level under 120 Hz swinging 18 dB note to note, 3.6 now; its hollow colour re-calibrated, `LEVEL_CAL.bassBp["303"]` 1.756 → 1.437), a per-note squelch closing to 25% of the ride centre (150–900 Hz, ×6^±0.8; minimal 909's `cavern` darker), accents charging the note (+1.6 Q, ×(1.3 + .4·charge) cutoff, a quicker squelch), slides retriggering nothing, through the deck's bass highpass wherever the low end sets one, as every other bass note (`bassOutFor`, one answer for the line, the pickup and the 303; v1.471: it went straight to the bus, and on 13 of 23 acid and braindance 303 records its lowest notes sat on the kick's fundamental under a panel saying "highpassed at 70–95 Hz"); **reese** — three saws ±25–32 cents (±22 × (1 + det·.05), det 3–9) in a dark 24 dB ladder, a beat-division wobble (or the wobble map) on both poles ±45%; **psy** — a tight saw pair, fixed dark ladder, 100 ms; **log** — a sine with a 40 ms pitch knock, a long boom, a 900 Hz knuckle; **m1** — sine + a soft square an octave up through LP 1.3 kHz, a short note-relative envelope; **wub** — a saw through two Q-6 formants (~380/1450 Hz) morphing in opposition at a beat division over a 42% sine; **glide** — triangle and sine, marked notes sliding in over ~70 ms; **bassgtr** — a fingered bass guitar with 60 ms glides; **motif** — a saw pair through a slowly drifting wavefolder into a 24 dB ladder; **latex** — a squelching portamento square. The moog, the motif and the reese glide a written slide in over the glide model's 70 ms, the sine under them from the source note's own sub (v1.471: they were in `BASS_GLIDE` with fixed oscillators); the psy pluck, like the wub and the m1, takes no slide. Synth sines go through `subUnder()` (an octave under, raised to ≥ 40 Hz, never above the note). Ten models' envelopes are fractions of the note, following tempo and the hold pass (the log and the psy blip are absolute on purpose); `LEVEL_CAL.bass` brings the seven variants it calibrates to the sub's level after the model (the others sit within the plan's tolerance, or are exempt). **The filter move after the ceiling** (v1.489, `bassMove`): the record's cutoff is what each model's ceiling reads, and `vc.mvF` — the segment motion's bass filter × the theme's filter develop × the filter performance × the consequential edit — multiplies the filter after it on every model, clamped ×0.1–6, 1 at rest; until v1.488 the moves rode inside the cutoff, which five models never read (wub, latex, guitar, glide, m1) and the moog, reese, motif and 303 capped at 700–900 Hz, where the rest already sat, so on 58% of records the commonest motion kind did nothing. Every model now brightens ≥ 5.3 dB and darkens ≥ 3.9 dB with the move (`tests/sound/sn-bass-move-heard.js`).

**The sub's character.** `SUB_CHAR`: `deep` (14 ms attack, released at 88% of the note, no drive), `round` (8 ms, released at 72%, drive .25), `plucked` (3 ms, falling to 38% of its peak by 34% of the note) and `driven` (10 ms, released at 90%, a sawtooth layer, drive .6), drawn from `SUB_POOL[bassChar]`; a character holding .65 or more never draws `plucked`, and `deep` on a `kickDrive` style becomes `driven` 60% of the time. Drive, brightness and the bass-filter move touch only the harmonic layer; the fundamental is never distorted or filtered. A note lifted an octave by the theme or a cue also plays `playSubLayer` at its unlifted pitch (not the sub or the 303).

**Bass articulation and patches.** Velocity maps to each model's colour filter (`artVel`: ×0.70 … ×1.30 around .70), an accent ×1.5, on the eight models with a colour filter (the 303 keeps its own system). The **patch compositor** draws per-record macros on the ladder family (moog, 303, reese, psy, motif): waveform (saw ×3, square, and `pwm`, which plays as a plain square), a drive stage (tanh 1.5–3.0, through `voiceDrive` since v1.471: the three saws of the moog and the reese are trimmed by 2 into the curve and the level the curve adds below its knee is taken back after it, tanh(q)/q, ECO's two-saw moog made up ×1.5 after it; the two-saw 303 and psy and the motif's folded wave keep their curve exactly, on twice its domain — three saws had met a curve normalised for one, a deep minimal moog at +3.7 dBFS into it, a clipper on every note, now −2.4 dBFS), a hollow bandpass first pole (25%), a sub blend; the atmospheric styles declare `bassColor:["ladder"]`, `bassWave:["sawtooth"]`, `bassRide:.4`.

**Chord engines.** Ten in the style pools plus two pad-only voices (`CHD_ENGINES`), one function each: **ensemble** — struck (a stab or a pluck), a dark **poly stab** since v1.468 (`chordPolyStab`): per note the record's waveform and one partner 0.4 × det (1.5–4.5 cents) off, a saw beside a square or a triangle, one slow drift of a cent for the chord's partners, no sag, no breath; the per-note drive into a 24 dB lowpass (a first stage with 0.5–1.5 dB of emphasis, a flat second), its corner 300 Hz + 0.36 × the cutoff, snapped open to 1.45–1.8 × that in 5 ms and shut in 70–150 ms (a pluck 50–90); the note on its seat, the partner within ±0.22; `POLY_STAB_LVL` 3.38 with trims for square (.559) and triangle (.726) put each waveform at −20.0 LK. Held (pad mode), four detuned voices at ±0.45/±1.3 × spread around an undetuned centre — a requested square or triangle becomes the centre — with onset jitter, drifting detune and driven per-note filters; **rhodes** (2-op FM decaying at the rate its pitch sets, brighter the harder it is struck, a gentle bark on the hardest strikes keyed on the strike and scaled by chord size (`RHODES_BARK`), a free-running stereo tremolo); **organ** (a drawbar registration from `ORGAN_REGS` as one PeriodicWave per note, percussion, a free-running Leslie, mild tube drive); **piano** (rendered once per note into a cached buffer, two strings a cent apart, a hammer, never on the scheduler tick); **felt** (six soft stretched partials over a thump); **strings** (a three-line ensemble chorus, a bow that brightens as it bites, its release played out — v1.471: the saws stopped at the note's end + .1 s, 27–34 dB under the peak, in the middle of a release that runs to 1.2 × the note); **dusty** (one wow for the chord, flutter, coarse word length, hiss, the loop cut at 82%); **dubstab** (a hit whose filter talks, living in its tail: delay ×1.7, hall ×1.5); **hoover** (four saws ±13/±38 cents and a sub square sliding down from ×1.19 over 70 ms, driven into a dark lowpass); **pluckstr** (a Karplus-Strong string rendered into a cached buffer); **warm** (a triangle bed with a quiet saw pair, opening with the swell) and **air** (a wordless choir through a vowel drifting from oo or oh, always toward ah; v1.471: half its pads had sung oo → oh). Each lands at the lane's planned loudness (`LEVEL_CAL.chd`); its saturation follows the strike and the chord's size, never a tone move.

**Playing a chord.** `playChord` keeps the strike before the fader as `velN` (.35–1.45) and `bright` (.75–1.16), which set filter tops, FM depth, tine, bow and hammer. Envelopes stab (20 ms), pluck (4 ms, ×1.35 cutoff), pad (a .22–.72 s swell, ×.92 cutoff), ringing per `CHD_HOLD` (stab ×1.25, pluck ×0.875, pad ×2.375); the skank plays as a pluck; a struck engine in the pad style (`CHD_STRUCK`) is held like a keyboard — struck in 12 ms, left to ring, damped, restruck softly each bar on long holds. Inside the music frame `chordHit` strikes a chord together and the frame's touch articulates it note by note; an archetype that plays its chords spread or top-late (`voice.chd.artic`) is that touch since v1.471 (`musicArchetypeTouch`: spread rolls the lower half, the rest 12 ms later and the top at 24 ms; top-late holds the top note back 60–110 ms, one draw an event, at .85 of the velocity and .9 of the length — live, the frame had struck them together or rolled them as its style's 'voiced' keys). A 130 Hz body highpass on every chord; a triangle sub-octave root (12% stab, 22% pad, ≥ 40 Hz) only where the bass rests (`noSub`, which the pad lane passes too since v1.471; the organ drops its 16′ too), and on a swelled pad it takes the pad's own swell (v1.471: it had a stab's 20 ms envelope in every mode, 24 dB over the pad's swell at 25 ms, then faded as the pad bloomed; 155 of 155 strikes now keep it); pad-mode pans ×1.9; sends to the dub delay (`dly` .45) and the hall (`rev` .7), halved in pad mode. A **tone move** (`toneMul`, .3–2.8) is the cutoff on the saw engines and elsewhere what makes the instrument bright (FM depth, hammer, the organ's upper drawbars — four steps a doubling, the 16′, 5⅓′ and 8′ untouched — the loop's lowpass, the bow). A **space move** is a distance move: the stab steps back by `1/√move` after its envelope, its delay send grows to ×2.6 and its hall send with move^2.5 to ×10.

**The resampled performance.** Archetypes that set `resample` (derived chord wash, sampled keys, played keys, filtered source loop, degraded dusty loop, …) play the chords as a sample: `resamplePerformance` renders two bars of the record's stab pattern (its velocities, a moving top voice, a pickup) through the chord's chain in a nested `OfflineAudioContext` (`offlineBuild`), into a drive (`makeSatCurveHR(1.6)` behind its 1/3 trim with a `tanh(1.6)/1.6` post-gain), a 3.4 kHz lowpass and a dotted echo — off the scheduler tick, up to four transpositions. Playback **loops** it (restarted every two bars and at each chord change) or **slices** it (each stab plays the nearest hit, choked by the next stab), at `lvl("chd")/MIX0.chd × RS_CAL` (1.19), applying only what the bar does to a stab (a throw, an answer), never its velocity again. A resampled chord keeps its root on a rootless record; reversed, it is the **derived reverse riser** before a peak (×3).

**Lead, arp and modular voices.** **Lead**: 2-op FM glass — a sine carrier (+ a +4-cent twin) struck at ratio 1.5/2/2/3, index 1–3.2 decaying, a slow waver (3.2–4.8 Hz, ±2.5–6 cents), a Q-0.7 lowpass at 1.8–3.4 kHz, delay and hall sends, through the pump. **Arp**: its oscillators through its filter and sweep, on its own bus. **Modular** (15% × `MOD_W` of machine-wing records — IDM 1.6 … dub, ambient techno, dnb 0.6 — never the organic wing or an interlude; since v1.492 each record draws one of ten families from its style's palette and a way of playing of its own, below — what follows first is the **blip**, every record's patch until then and still a family): cross-FM at a non-integer ratio {1.26, 1.414, 1.62, 2.33, 2.76, 3.14, 0.618}, ring mod or a wavefolded sine, through a low-pass gate (900–3300 Hz → 160 Hz over 50–190 ms), sequenced by a Turing-machine register (8/12/16 steps, density 35–65%, gated by the percussion mask; each bar with p = .12–.37 a gate flip (70%) or a pitch re-roll (30%), persisting), a non-melodic pool (root ×3, ±fifth with +7 doubled, +5, ±octave, +19, +24), seeded ratchets on 8–20% of hits, a cross-clocked register B on 60% (the same pool a fifth up through the scale — four steps of a seven-note one; a note outside the scale, or a scale of under five notes, a plain +7 — stepping when A fires; v1.471: a fixed +7 put a natural 2nd into the phrygian styles, 33 of 88 notes), both registers lifted by the gear change (`modularMidi`, which the music layer's events ask too; v1.471), panned ±.40–.75 into its own dark ping-pong (usually .375 beat). **The families** (v1.492, `MODULAR_PATCH_DATA`, voices in `MODULAR_VOICE`, each ending in `modularOutlet`: a panner into `mBus` and a send into the echo): the blip (above; its accent, pan and send now the record's); **bongo**, a sine or triangle struck with a 6–14 semitone drop over 8–30 ms through a lowpass at 3–6× the note, Q 8–14, falling to 0.8× over 60–220 ms, with a band-passed noise click (ECO: no click); **ping**, a sine pinged by FM at ratio 1–4 (index 1.5–5 falling in 4–20 ms), ringing 0.18–0.75 s through a 3.5–9 kHz lowpass; **modal**, a resonator's partials — marimba, metal bar, glass, bell or gong (`MODULAR_MODAL`: ratios, levels and decays) — ringing 0.25–1.1 s, tilted .35–.8 a partial, with a mallet tick (ECO: the first two partials, no mallet); **pluck**, a saw or square (a second one detuned 0–12 cents) through a lowpass falling from 6–28× the note to 2–5× over 60–350 ms, Q 2–12, decaying in 0.12–0.5 s, sometimes gliding (ECO: one oscillator); **zap**, a sine or triangle falling 1.5–4 octaves in 12–80 ms, sometimes to an octave under, sometimes folded; **noise**, a band of noise at 1–3× the note, Q 2–8, sometimes ring-modulated, made up by its bandwidth (at most ×7), a 2 ms onset and a 50–200 ms body; **drone**, two detuned oscillators (triangle and saw, two saws, or triangle and square, 5–16 cents apart) under a lowpass swelling from 1.5–3× to 3–8× the note, held for 1–3 clock steps and gliding (ECO: one oscillator; never ratcheted, at eighths or slower); **bits**, an FM strike at ratio 1.5–7.1 (index 4–12) through a 3–6 bit quantiser and a 140 Hz highpass; **clank**, two squares at a cowbell's ratio (1.4–1.6) through a bandpass at 1.6–2.6× the note, Q 1.5–4. **The playing** (`MODULAR_STYLE_DATA`, one palette per style that grows the lane, `MODULAR_STYLE_DEFAULT` for one without, `modularCoverage` the check): the families' weights; register lengths 5–16; a clock of 1, 2, 3 or 4 sixteenths; a Euclidean rhythm (rotated) or a random one, at least two strikes a bar (a drone one); the density from the family's range times the style's; the mutation odds a bar; ratchets; the pool (`MODULAR_POOLS`); the second register's odds; an accent register (the strikes' mean velocity held at 1: `accHi`, `accLo`); the pan (`fixed`, `wander`, `alt`); the octave (the family's weights times the style's), folded into the family's range (`modularFold`); the echo — division in beats, feedback, send and the loop's lowpass, set on the deck's loop by `startModular` — and a brightness on the family's `tone` parameters. `modularVariety` draws all of it on `mulberry32(seed ^ 0x4D4F4455)`, after every draw v1.491 made; `modularStep` clocks the register, moving the bar's shared stream exactly as v1.491's mutation did (`mut0`) and mutating on a per-bar stream of its own; a strike's pan, noise offset and ratchet come from `modularHitStream`. The level: `LEVEL_CAL.mod` per family (blip 1.12, bongo .80, ping .79, modal 1.05, pluck .70, zap 1.24, noise .54, drone .33, bits .86, clank 1.88), and `P.lvl` is v1.491's times (10 / its strikes a bar)^0.3, within ×0.7–2 (`MODULAR_LANE`). `MODULAR_VARIETY.on` (on); off, the blip as v1.491 drew it. Smaller voices: the music box (sine + 3.01× tine, ±8 cents a note), the steel pan, the 8-band vocoder, the stab lead, tuned toms, drone, breath, dub siren, flip note, station ID.

**JAM MODE (Benders).** The ∞ button freezes the set into one endless record: commissioning and blends stop, the record's length extends (a cut is dropped), and the arrangement dissolves into a live mask that random-walks one element every 8 bars (stripping when ≥ 5 are on, adding when ≤ 2) under a drifting filter. Toggle again and the set resumes. On, the queued record and a bridge's successor are shelved, the pre-match stops and the transport's target goes back to the jam's own record's tempo (v1.464: the ride's tempo had stuck); the jam grows the record 64 bars at a time and keeps the length it was written as (`_writtenBars`), and released, it is cut back to that, or to the blend's window from here if that is later (v1.464: it had played every bar it grew). **Not while a handover runs** (v1.489): JAM and LOOP act on the primary deck, which in a blend or a slam's brake is the record leaving — the jam grew it so it played on behind a shut fader (44.6 s) and held the deck the next blend needs, or, in a slam's brake, never ended (93 s of silence after the release); a loop held through a slam's brake (17.3 s) or a blend (31.6 s) kept a deck whose sound was cut. Pressed then, both wait for the handover to land and log the wait (`barPrimary`'s jam branch, the jam's live mask and the loop's tick ask `!state.inTransition && !state.slamPending`); `endTrack`'s safety path no longer releases the loop; a completed blend ends a leaving record grown past it at the next bar (`applyXfade`, `cutBar`); and the watchdog ends a deck left playing at zero beside a stopped live one (`tests/db-handover-buttons.js`: 0 s in every case).

**Live jam.** About 12% of records (seed ^ `0x11FE`, × the DJ's `jam`) carry hand-on-the-hardware rides, on phrase downbeats (counted from the section since v1.471) past bar 8 at p = .56 at the default JAM RATE (`.28 × rate × 2`, capped .9; above 100% unflagged records ride too): **filter grab** (deck LP to 450 Hz, an overshoot release), **chord wah** (two cycles 350 Hz → 7 kHz on `cLp.detune`), **tilt bend** (to +5.5 dB), **resonance scream** (LP at 900 Hz, Q ridden up), **echo feedback ride**, **pump ride** (the duck floor at .12 for 8 bars), **pitch lurch** (the tape delay +44 ms and back), **drive ride**. Resonance and regeneration scale with the record's **sustain load** (`sustainLoad`: pad-mode chords, pad, cloud +1 each, grain pad, drone +.5; `sustainTame = 1/(1+load·.45)`), so a ride never howls on a wash. A ride writes effect layers, not notes, so like the 909 jam it plays wherever it is drawn, standing down only where the music frame gives the bar to the motif (its statement at a section's opening or in a protected section, the interruption, the echo return, the incomplete statement, the phrase's planned ending); one that plays claims its bar, one that stands down does not (v1.471: it yielded on every bar the frame did not mark generic and claimed the bar anyway — 48 of 451 drawn rides played, now 132 of 460).

---

## 5. Sample layers

**Six optional libraries, one law.** `samples/ambience/`, `vox/`, `spoken/`, `speech/`, `breaks/`, `kits/`. **No samples means the layer is silent — never a synthesis stand-in;** a record is complete without them. All load lazily (the manifest at startup, one file fetched and decoded per pick); work in flight is shared (`once`, `INFLIGHT`); each cache is LRU and bounded by count and bytes, whichever comes first (`CACHE_CAP` ambience 4 / vox 16 / breaks 8 / kit one-shots 64, `CACHE_BYTES` 96/32/32/16 MB; LITE 2/8/4/24 and 40/16/16/8 MB); each library settles once (`libDone`) and runs what was waiting (`libWhen`), so a slow connection blocks nothing (an opener whose bed is still decoding at bar 10 ends its prelude and the kick comes in). A developed record binds its sources from its palette seed (`t.paletteSeed ?? t.seed`, so a winning sketch keeps the base sketch's sources; `musicBindSources`: a hashed draw per label over a sorted list — vox, break, ambience, kit and each kit role, speech) and carries them in its code; a live commission is dealt its picks from the night's keyed shuffled decks (`dealSources`, pinned into the spec; `dealCommit` gives a card up when the winning record uses it — v1.463), so a night covers a pool before it repeats; the legacy bags and the 8-pick recency window serve records replayed from legacy codes. `analyzeSample` measures each break and vocal once (onsets, pitched slices); every bed's loop seam is baked into a crossfade at decode.

**Ambient bed.** One looped bed per record, at rate 1, its level following the arrangement (`AMB_LVL`: prelude .33, intro .19, groove .11, build .13, breakdown .22, peaks .06, outro .18) with a slow ±35% drift. Picks prefer the style's tags (`AMB_PREF`, one line per style — urban, nature, weird, dark; 43 styles prefer, 10 draw from the whole library; one matching tag qualifies; untagged = free pick). A bed landing after playback has started, and the night's first bed, fade in over exactly one second.

**Vox / spoken.** A record carries either a vocal or a spoken sample (50/50 between the libraries that have files, by the record's seed — which the deal draws before it deals since v1.464, so a live commission's library is the one its seeded binding would choose; before, every live record was seeded 0 and dealt a vocal), preferring a key-compatible file (Camelot distance ≤ 1 from the key the record plays, `camPlayed`, since v1.471 — in the binding, the deal's key neighbourhood, the sketch scorer and the acapella throw alike — the file's key read from its name); never on a speech record. A chop's gate closes where its syllable ends if that comes first, with the same shape, and so does a micro-cut's (v1.471: on 2.4% of chops the source stopped with the gate open, a click). Each library is one deck (`dealPeekWhere`: the key's neighbourhood a filter on it, not a deck of its own, v1.464). Shots are one-shots of at most 4 s (20 ms in, out by 4 s) at section changes (p = .69, never into the outro), on bar 4 of 8 (p = .14; in an intro .4, and .6 in a sparse one, with at most one tonal layer among its chords, its bass and its pad, since v1.485: `SHOT_INTRO`, `introSparse`; a 16-bar sparse intro speaks at least once 84% of the time, any other 64%) and into prelude bars 2 and 9, and on a hype record at p = .5 on every rising boundary into a peak or chorus — since v1.484 drawn from the record's own stream per bar (`voxShotAt`, `voxHypeAt`; the bar's stream still drawn as it was), so a record's shots fall on the same bars however it is played, and the arrangement's SHOTS lane marks exactly those (`voxShotBars`, the shot's own 4.2 s window included; it marked the chances before); spoken shots send into the dub delay and hall. A global 4.2 s exclusion (`shotBusyUntil`) keeps vox and spoken apart, the station ID included (v1.463), and the lead yields to them and to every vocal lane. Each source is levelled once (`voxSourceTrim`, never boosted more than 10%).

**Speech.** 11.5% of records (40% of a set opener; a quiet-opening prelude joins its sections) are speech records, with no vox or spoken sample (no chops, shots, scratches or acapella throws). One long-form speech plays in the breakdown and one other section (the intro 60% of the time, else the groove, the second peak or the outro: `SPEECH_INTRO`, v1.485; it was one of the four, 25%), matched by name — every entry into a section of that name speaks (trance's two breakdowns give three passages; the song and strip forms one or none), and so does the record's first bar where its first section is one of them (v1.485: an intro has no entry, and spoke only when its file arrived after the record had begun) — continuing where it left off: highpass 220 Hz, a lowpass centred at 900–2000 Hz and swung ±(.55–.90)× by a slow LFO (about 90 Hz to 3.8 kHz), heavy delay and hall sends, dry through the pump on its SPEECH channel; a late file (one that arrives after the record has begun) enters on the deck's next downbeat with four or more bars left, counting the bar in progress (so a mid-bar entry may play three).

**Breaks.** Eight styles (`useBreaks`: electro breaks, IDM, garage, dnb, rave hardcore, emotive breaks, drill n bass, braindance; electro breaks' "electro machine" archetype, w .45, turns them off). Source BPM from the filename, else the duration, folded toward the record's tempo (halved or doubled until within ×1.45). Whole bars (`preserve`) or 4/2-step transient-aligned fragments (`reconstruct`), resequenced by a per-bar **chop map**: `roller`, `straight` (electro breaks, emotive breaks, dnb liquid), `shuffle` (garage: literal holes), `micro` (IDM: 4–8 operations a bar), `rave` (slot 12 copied onto steps 12–15), `melt` (braindance, IDM at .25, the dnb archetypes: slices repitched from {+2,−3,+7,±12} on 30% of steps), `drill` (6–11 operations, half-step stutters). Since v1.463 all of it sounds on developed records: a fragment runs only as far as the map continues and its pitch holds (`musicBreakFrag`), so a hole, a roll or a stutter inside it is played as written (rave hardcore's roll into the turn retriggers slot 12 four times); a `preserve` style's bar (electro breaks, garage, dnb, emotive breaks) is one 16-step fragment wherever the map leaves it alone and gives way only at the steps it edits; and the melt plays each slice at its pitch. (Until then a preserved bar ignored the map, a fragment read it only at its first step, and the pitch was read only by the legacy per-16th path.) Highpassed at 110 Hz, gated by the kick mask, level per style (`brkLvl`: dnb .5, .62 on its jungle-pressure archetype; rave and emotive .45 …).

**Kits.** Role pools (kick, snare, hat, oh, clap, perc, crash, sub808); a record binds one kit by affinity and one file per role. **The kit is on the level plan** (v1.471): each one-shot is measured once, as it is decoded, on the plan's meter (`kitLoud`: K-weighted, the loudest 400 ms of its first two seconds, a mono file heard in both channels, with its peak and its channels' correlation), and a hit plays at the level of the synth voice its role replaces (`kitGain`, five kit lanes in `LEVEL_PLAN`: `kitHat` and `kitPerc` at the closed hat's −35.8 LK, `kitOh` the open hat's −26.3, `kitClap` the synth clap's −38.4, `kitSnare` the classic snare's −25.5; what the step's panner takes is given back, and no hit passes a peak of 1 at full velocity) — 316 files, each within 0.2 dB. It had been the file's peak normalisation times a guessed factor (hat .32, open hat .34, perc .35, clap .42, snare .5), and on the plan's meter a clap sat 13–16 dB over the synth clap, perc 3–11, the hats 3–7, the snare 0–5. The kick and the crash keep the peak normalisation, as does a file the meter cannot read; the sub 808 plays at v·.55 without it. `kitMode` **layer** (`KIT_LAYER_DB` −7 under the synth voice it layers — the .45 of the replacing level it always played at, which had put a clap 8 dB over the synth clap) or **replace** (samples replace hats, claps, snares and perc; the kick is always layered, at the record's kit level — drawn from its style's or family's range since v1.466 — highpassed at 110 Hz, gated to 30 ms + ~150 ms). Each hit takes its synth voice's bus (only the kick stays dry) and chokes its role's last hit (hat and open hat share one slot; the layered kick never chokes, and the crash and sub 808 ring). **crash** only at peak and chorus entries, where the 808 swap fires too; **sub808** is pitch-detected by autocorrelation, repitched to the root, and replaces the impact at drops on 80% of footwork, dubstep, IDM and electro breaks records.

**Granular pad.** The record's bed ground into 7 grains a bar (4 in ECO), 0.3–0.8 s at rate 0.5/0.75/1, each through a Q-9 bandpass on a tone of the bar's chord from the plan (its root + {0, third, 7, 12, 12 + third}, +12 at p = .3; v1.463 — fixed minor offsets before, a flat third on a major record) — any field recording comes out key-locked; into the hall at .25. Only in intros, breakdowns, outros, preludes and the interlude; 66% of the five atmospheric styles, 39% of IDM, 13% elsewhere, always on interludes.

---

## 6. Signal chain & FX

**Per deck.** Each deck's graph is built once (`mkDeckAudio` and its thirteen builders) and parked between records. Kick, breaks, crash and 808 go to `dry`; every other drum, sampled or synthesised, to `percBus` → `percLp` (a lowpass the kick never sees, open and flat at rest since v1.471, the groove filter's ride raising its Q from flat to 7.5 at a full closure) → `dry` — rominimal's percussion orchestra and the jam's substituted open hat included since v1.464 (the festival build's tuned toms go to `dry`); the chords and the pad enter the `pump` through their lane buses, whose compressor and guard hold them 12 ms; every lane with no lookahead stage — the bass (through a per-record `bassHP`, the 303 too since v1.471), the arp, the modular, the lead, the vocals, the bed, the drone, the flip, the rumble, the hall's return and the voices' echo — enters through `fastIn` → `fastDl` (`LANE_ALIGN`, 12 ms; since v1.482 a whole number of samples, `laneFrames`: the compressor's pre-delay cut down and the guard's lookahead rounded up, 264 + 265 = 529 at 44.1 kHz, 576 at 48 — 0.012 s had been 529.2 samples, and a fractional line blends two, −1.4 dB at 10 kHz), so every lane reaches `f` 12 ms after it was scheduled (v1.464: the bass had led the kick by 6 ms and the chords trailed it by 6) — in Chrome a voice that passes a 2× oversampled shaper arrives 2.9 ms after that, left as it is at v1.471 (a robust fix needs a measured latency and would delay every other lane). `dry` → the drum-group compressor (transparent until a record asks for glue; since v1.482 plugged in only then, `drumCompGate` — a record without glue takes `drumBy`, a line of the compressor's own 264 samples, `drumByGate`, both chosen by `setLowEnd`) beside a gated parallel squash, both trued with their make-up written (`drumMk` from the record's settings, `DRUM_PAR_MK`, v1.463), then `drumAl` (6 ms, the rest of the 12; 265 samples at 44.1 kHz since v1.482, where 0.006 s had been 264.6 and cost the drums 2.3 dB at 10 kHz) → `f`; `pump` (ducked, the duck written 6 ms ahead of the kick as heard) → DJ lowpass and highpass (two cascaded biquads each, 24 dB/oct; both parked as flat fourth-order Butterworth pairs, Q −5.33/+2.32 dB — the highpass since v1.464, `hpPark`, the lowpass since v1.471, `LP_PARK_Q`, any resonance at or under its rest value .5 parking it flat — and a lowpass asked to be open, `LP_OPEN` 18 kHz or more, sits at 20 kHz, or .45 of the sample rate if that is lower, both poles on one corner, `lpOpen`, v1.471: parked at 18 kHz on Q .5/.3 the deck's pair sat +1.9 dB at 16 kHz under every lane, and the percussion, arp, modular and master lowpasses stacked their own on it, the hats +3.0/+5.0/+5.6 dB at 14/16/17 kHz; now every lane is within 0.3 dB to 17 kHz) → `gCut` (the gesture's cut, which must feed the tape: the backspin and the slam's brake cut what enters it while it plays out what it holds) → **per-record master FX**: character compressor (−6−6c dB, 1.55+1.45c:1, c .35–.85: −8.1 to −11.1 dB, 2.06–2.78:1; 9/220 ms, ×.48 at 22/380 ms on a bass-and-pad record) → soft saturation (× the producer's `satBias`; `mxSatIn` → `mxSat` → `mxSatOut`, and under mfxRide one fixed curve, `MFX_QMAX` 3.3, with the drive as the gain into it and the level held after it, `mfxRideDrive`, v1.464) → optional bitcrush, a wet/dry pair since v1.471 (`crushWet`/`crushDry`, the wet leg plugged in while it sounds, `crushGate`; its curve written once, at the load — the record's own, `12 − 6·crush` bits: 10.8–7.5, at full wet, or on a distortion-arc record the arc's hardest, 7 bits, parked dry for its bars to ride, `crushPark`) → the **drive stage** → tilt ±4 dB at 3.2 kHz → wow/flutter (`mxFlt`, a 6 ms delay, with the tape layers the rewind, slam and lurch ride; since v1.470 its LFO runs at the record's own rate, 0.45–1 Hz from the seed (`tapeWowRate`), and its swing is `flutter × 0.8 / rate`, so the pitch bends by 2π × 0.8 × flutter on either deck (`tapeWowSet`, `tapeWowCents`): warble 10–19 cents, degrade 8–15, an ordinary record 2–8, vinyl night's floor 9.5 — it had been a 0.9–2.3 Hz LFO drawn per deck, the same record bending 21–54 cents; a load sets the wow, and a record already playing glides to its new one, τ .5 s, on a vinyl-night toggle or an ECO re-skin — v1.471: the swing stepped at once, a click in everything on the deck; and the line holds 2 s since v1.471, for the tape stops of §7) → one of five **producer mastering topologies** (clean, glue, punch, dense, airy; `applyMasteringDNA`; each trued at its own settings, and the deck's level into the master written once as `MASTERING_STAGE`, −8.8 dB, v1.463 — until then they were trued against the browser's defaults and sat 5.4–10.8 dB under unity, unevenly; and each chain's shaper level-matched below its knee by a gain of tanh(q)/q right behind it, `mdGlueMk`/`mdPunchMk`/`mdDenseMk`, v1.464 — `makeSatCurveHR` normalises at full scale, so a curve's small-signal gain is q/tanh(q), up to +7.9 dB on punch) → fader `g` → **3-band isolators** (4th-order Linkwitz-Riley at 200 Hz and 2.5 kHz, Q −3.0103 because Web Audio reads lowpass/highpass Q in dB, so the bands sum flat; each band a transition gain and a gesture gain in series) → the trim (`deckTrim`: `gainTrim × 10^(earBias/20) × the ears`) → the master (`fx.in`). **The DJ's mixer comes after the record** (v1.489): until v1.488 the fader, the isolators and the trim sat between the DJ filter and the record's chain, so every move went through the record's compressor, saturator, tape and mastering — on a tech house peak the fader at −3/−6/−12 dB moved the output −0.9/−2.3/−6.8 dB, a low kill lifted the rest 2.6–2.9 dB, a trim delivered 18–52% of its dB; measured where the deck reaches the master (`tests/sound/so-mixer-after-chain.js`), the fader at −6 dB now gives −6.02, a low kill moves the rest above 600 Hz −0.03 dB, the trim is exact. A generated vinyl bed injects pre-fader; the needle drop's layer joins after the fader and the isolators, at the trim (v1.471: before them it went on under a shut fader, so it was never heard on a blend, a slam or a double drop).

**The pump, and who owns the bottom.** `duck()` drops the pump to `max(.0008, 1 − (1−residual)·min(1,pumpAmt)·duckAmount)` in 15 ms on every kick and recovers over `recoverySeconds·(1 − .15(1−amt))`, retriggering from where it is: `residual` is the style's pump (§2), `pumpAmt` the PUMP slider (default 80%; above 100% deeper than the style asks, to 150%, v1.463), the rest the record's low-end class. `musicLowEnd` classifies each record from its written line (occupancy, kick overlap): **logdrum** (duck ×.28, ≤ .08 s, no rumble, a shorter higher kick), **sustained** (occupancy ≥ .68, > 30% of kicks overlapped: ×1.08, .12–.34 s, rumble ≤ .25), **offbeat** (< 16% overlapped: ×.5, ≤ .13 s), **shared** (×.85, .10–.28 s). It also sets the bass highpass — a split low end above the sub lane (`clamp(max(kickHz·1.6, subHz·.85), 65, 120)`), a sustained line `clamp(kickHz·1.6, 55, 95)`, never an unsplit sub or log — so about three records in four carry no cut (662 of 870 measured; a bass with no cut bypasses `bassHP`): a cut buys transient separation at about its cost in loudness. One function answers where a record's bass goes — the line, the music layer's pickup and the 303 voice alike (`bassOutFor`, v1.471: the 303 went straight to the bus whatever its cut).

**The drive stage.** A fixed `makeSatCurveHR(2.6)` shaper on a wet/dry pair (gains can be automated, curves cannot), written only through `driveSet`, which plugs it in while it sounds: the **drive throw** gesture (wet .45 / dry .7, 2 bars), the jam's **drive ride**, the **burnout** blend (wet `min(.55,.7p)`), the **drive build** (20% of hard, EBM, dark electro, rubber, wizard and big room records: four bars into the red before a rising boundary, clean on the drop in 12 ms); parked dry at every load. **The dry leg waits for the wet one** (v1.471): an oversampled WaveShaper delays what it shapes — measured in Chrome 155, 128 frames at 2× (2.9 ms at 44.1 kHz), 192 at 4× — and the dry leg had nothing in it, so every throw, ride, build and burnout combed the record with itself 2.9 ms apart (notches at 172, 517, 862 and 1207 Hz, 40–55 dB deep at equal legs); it passes an identity shaper on the same oversampling (`dwsDryOs`, `OS_IDENTITY`: ±4 behind a 1/4 trim, unity to +12 dB, never clipping), the same resampler and so the same delay in every browser, none under ECO, where `setEco` turns both. A census of the deck, the master and 715 driven voice shapers found no other shaper beside its own bypass. **mfxRide** (hypnagogic, dark electro, hyperpop, braindance, contracted hard techno and dnb's "neuro reese pressure" archetype always; big room, EBM .3, rubber .15, psytrance .12) follows the section curve with the saturator's drive (into one fixed curve, v1.464), the crush and the character compressor's threshold (not the drive stage) — the crush since v1.471 as a wet amount on the 7-bit curve (`mfxCrushWet`: 2^(7 − bits) puts the curve's quantisation error where the asked-for word length, 12 − 5a from a = .55 up, puts it), written on the audio clock as the bar reaches the crusher, `LANE_ALIGN` + `COMP_LOOKAHEAD` after it (`crushSet`, τ 4 ms; it had swapped curves when the bar was scheduled, 0.14–2.4 s early).

**Sends and buses.** **Chord delay**: a ping-pong at 1.5 beats through a 2.4 kHz loop (every darkened loop a flat −3.01 dB lowpass since v1.464: the default Q's +1.96 dB peak near 1.9 kHz rang 21.6 s where 15.5 was solved), set at load to the incoming record's tempo and re-steered every bar from the transport (v1.464), its feedback solved from a ring time (`chordEchoRing`: T60 = `(3 + 12.5·tame²)·space^1.3` s, × the style's `chdFx.ring` — deep minimal 1.4, v1.468 — clamped .06–.55, .72 under a space move); a record's chord sends (`voice.chd.dly`, `rev`) are drawn by the composer, pulled toward the producer's `keys`, then multiplied by the style's `chdFx` factors where it declares them (deep minimal: the echo ×1.8 to at most .95, the hall ×1.35 to at most 1.2, v1.468); its return `cwet` belongs to the bar (`stepHarmony`, × √space) with a throw layer (`cwetThrow`). **The voices' echo** (v1.464): the eight senders that are not chords — the lead, the stab lead, the dub siren, the speech, the vocal melody, the acapella throw, the spoken shots and the cavern bass — feed `vdIn`, a second line of the same shape (`vpp`, steered and rung like the chords' at rest), returning `vwet` → `vLp` (the chord lowpass at rest, set per record) → `vRet` (the static make-up) → `fastIn`, past the chord channel's moves, compressor, guard and trance gate. An echo throw fades its loop out over 9.5–11.8 s before `dispose()` takes it apart at 12. **The hall**: one 4.5 s convolution per deck (the 1.6 s room in ECO) fed by some seventeen voices — the fourteen named at v1.391 (pad, lead, stab lead, music box, grain pad, dub siren, flip note, vocoder, three vocal lanes, speech, acapella, station ID) and the chord lane (stabs, the resampled performance, the cloud), the arp (through a .5 send since v1.464; it had sent the whole note) and the steel pans — returning at .28 (.05 precise) through a fixed lowpass straight to the pump, never through the chord channel. **Chord bus**: `cBus` → `cLp` → compressor → make-up → guard → trance gate → pump; `chordBusFilter` writes `cLp` once a bar — the record's lowpass × `3.5^(depth·sin)` on a 12.5–33 s sweep × the chord-filter move × groove^0.8, clamped 420 (260 with the groove closed)–8,500 Hz, the sweep ×0.3 while a chord or groove move ramps; Q breathes with the sweep (× `sustainTame`) and rises 2.5·(1−g); the wah adds through `cLp.detune` and a Q layer. **Pad bus**: HP 55 Hz → glue → guard → `padLp` (±35% drift × pad and groove moves) → a centre path and two chorus taps → a mid/side widener (side highpassed at 220 Hz, breathing about 1.6–2.7×, 1.73–2.51× at the default width .84) → `padDry` (.40) → pump, plus a dotted ping-pong (ring `2.5 + 6·tame²` s) and a hall send (`padSends`). **Arp, modular**: own buses whose lowpasses the groove filter rides (open and flat at rest, the ride's Q from flat to 5.5 at a full closure; v1.471: they rested at Q .5 dB, `.5+5(1−g)`, a shelf on top of the deck's), own ping-pongs — the arp's at its record's own feedback (`aFb`, set at load; v1.471). **Percussion**: a 1.6 s room and a dark slap (`percSends`). The **rumble** bus feeds the pump.

**HORIZON, the chords' far field** (v1.477; v1.478 without feedback). Per deck, `deckHorizon`: `hzIn` → (`hzGate`, a `stageGate`, plugged in by `horizonLoad` for a record that has one) → `hzHp`, `hzHp2` (highpass 180 Hz, Butterworth, twice) → `hzPre` (60/bpm × ¼, set at the load) → `hzConv`, a convolver → `hzLp` (lowpass, Butterworth, the style's `lp`, 1.5–9 kHz) → `hzRet` (`HZ_RET` 1.5 × the chord channel's static make-up, kept as its base) → the pump through `fastIn`, past the chord lane's guard. Nothing in it reaches its own input again (v1.477's tail was an eight-line feedback delay network with the shimmer in its loop; in Chrome it ran away). **The tail** (`horizonIR(kind)`, cached per sample rate and kind in `HZ_IRS`, the three made as the decks are built): a stereo buffer `HZ_IR_SEC` long — short 3.5, mid 5.5, long 8 s as designed, none longer than `HZ_TAIL_MAX` (3.5 s) since v1.482, so all three are 3.5 s — from `mulberry32(0x4859524E + 1, 2, 3)`; per channel, white noise through two one-pole lowpasses whose corner falls exponentially from 9 kHz to 1.45 kHz across the buffer (the coefficient worked out every 32 samples), × 10^(−3t) (−60 dB at its end) × a quarter-sine over the first 120 ms. `horizonKind(rt)`: 11.5 s and longer → long, 8 s and longer → mid, else short (no rt → mid); `horizonTail` sets the buffer, at a load and at an ECO toggle. **Shimmer** (`deckHorizonShimmer`): `hzPre` → (`hzShGate`) → `hzShIn` → a shifter → a second shifter fed by the first. Each shifter: two delays whose times are a looped buffer falling from 65 to 5 ms over 60 ms (one second per second: an octave up), half a period apart, each faded by a looped sin² that is zero where it jumps; one pair of looped sources drives both shifters. The octave → lowpass 7 kHz → `hzSh1` (the style's `shim` × .6) → `hzConv`; two octaves → lowpass 9 kHz → `hzSh2` (`shim` × .32) → `hzConv`. **Bloom** (`deckHorizonBloom`): the chord bus after its lowpass → (`hzBloomGate`) → two delays (12.5 and 20.5 ms, ±1.7 and ±2.2 ms on .071 and .093 Hz sines) → highpass 300 Hz → lowpass 5.6/5.1 kHz → `hzBloomL/R` (the style's `bloom` × .17) → panned ∓.88 → the chord compressor. **Sends** (`horizonSend`, found through `HZ_SEND`, the deck's hall send → its far-field send): every chord-lane voice of `playChord` (×.8 for a held chord) and `playResampled` (×.6), at `hz.send` × `hzMul` (the chord space move's square root, .7–1.4). **The swell**: `horizonSwellPlan(tr)` at the load, one draw per breakdown from `musicRng(tr,'horizon-swell')`: a breakdown (`isBreakdown`), not the first section, not intro/outro/prelude/re-entry, at least 8 bars, the section before it with chords, at the style's `swell` odds → `{from, rise (from + ¼ of it, 1–4 bars), to, name}`; `horizonBar` at `rise`: the return ×1.58 (+4 dB; τ a third of the bars to `to`, at least 1 s), said in the log for the primary deck; at `to`: ×1 (τ a bar/3); a load settles it. **One owner**: `hzSet(A,{lp, shim, bloom, ret},when,tau)`. **ECO**: `horizonEco` takes the short tail (since v1.482 every tail's length) and unplugs the shimmer and the bloom; at ECO off, the record's tail and both plugged in again. **Amounts** (`STYLE_HORIZON_DATA` → the profile's `horizon` → voice.chd.hz): vast `{send .5, rt 14, shim .55, bloom 1, swell .6, lp 5400}`, wide `{.36, 11, .4, .75, .35, 5000}`, light `{.1, 7, .25, .45, 0, 4800}`, each style changing what it needs (ambient techno 15 s, shim .6, swell .65, lp 5600; dub techno shim 0, lp 3600; trance and uplifting trance send .42, shim .65/.7, lp 7000/7200; acid and minimal 909 send .09; …); 31 styles, 22 none. **Cost**: 41 nodes per deck (7 the tail, 19 the shimmer, 15 the bloom); in Chrome's offline renderer the 8 s tail cost about 1.8 times one 4.5 s chord hall (the 5.5 s 1.2, the 3.5 s 0.7) and the shimmer about a twentieth of one — the reason for the cap (v1.482: a playing deck's render −13% on a vast record, −7% on a wide one).

**Hat and percussion space.** Hats send into the percussion room and slap (closed .03–.08, open .10–.25; none in ECO), and every percussion send scales with `FX_W` (pop ambient 2.4, dub and ambient techno 2.2 … minimal 909 .6, raster 0; psytrance a fixed 8th-triplet slap). **Accent echo**: a per-hit send gain of 1.4 at velocity ≥ .62, else .5. **Auto-pan**: each percussion hit lands at a slow LFO's drift around its seat.

**Lane guards.** The chord and pad lanes each run a gentle compressor (chords 2.2:1 at −15 dB; pad 1.35:1 at −10 dB) whose browser make-up is cancelled (`trueUp`) and, on the chord lane, replaced by a computed one (`laneMakeup`; the pad's is a fixed 1), then a backstop, `cleanBusGuard`: a lookahead peak limiter in an AudioWorklet (6 ms lookahead, 40 ms hold, 350 ms release; ceilings .95 pad, .9 chords) whose native-compressor fallback is unplugged once the worklet runs. Over the first peaks of 53 records the chord guard does more than 1 dB of work on none (v1.461). Its processor (v1.481) wraps its ring positions instead of taking remainders of a sample count, reads each channel once a block and, at rest (no gain held, nothing in the lookahead, a silent block), writes the block's zeros at once — a twentieth of v1.480's work, the same output to the bit; a `reset` message empties its lookahead. **The chord echo's guard** (v1.488): the chord dub delay's return (`cwet` → `cwetThrow`) passes `cEchoPre` → `cEchoGuard` → `cEchoPost` before it joins the stabs on `cBus` — the same processor with `lookahead:0` (it holds nothing back: below its ceiling the echo leaves on its own sample, to the bit) and a pass-through fallback (`cleanBusGuard(.9,{lookahead:0,bypass:true})`), named `chord echo`. `chordEchoGuardSet` (barMotion, every bar) sets `cEchoPre` to `cMk.base × chordGain × 10^(m/20)` and `cEchoPost` to its inverse, at the bar's time on both, so the echo's ceiling is the lane guard's (the lane's make-up and level move between the bus and its guard; `cTrue` only cancels the compressor's own make-up) less a margin `m` = 1.5 dB × the share of 12.5 dB the space and return moves have grown the echo (`min(2.6,chordSpace)^1.5 × dubReturn`). It sleeps and wakes with the lane guard (`deckSleep`, `deckWake`).

**The level plan.** `LEVEL_PLAN` states what each lane's voices deliver where they leave their own chain (before bus, compressor and fader), at `vRef` .7, as the momentary loudness maximum (K-weighted, 400 ms) of a reference event: chords −20.0 LK (a four-note saw-ensemble stab; hoover −.5, plucked string −1), pad −18.4 (a two-bar warm chord at v .5 as its lane plays it: the engine, its sub-octave and the foundation under it, measured together — v1.471: −19.9 was the warm engine alone, and the foundation a second bed the plan never measured; −18.4 is the warm lane as it always played, so no pad moved down), bass −13.0 (four off-beat eighths on the sub; log and psy exempt), perc 1/2/3 −35.8 (one closed-hat hit), the kick −17.3 (§4; the families' offsets and the log drum's knock, −3.8, v1.471), and since v1.471 the sampled kit's five lanes (§5: `kitHat`, `kitPerc` −35.8, `kitOh` −26.3, `kitClap` −38.4, `kitSnare` −25.5, each `layer` −7). `LEVEL_CAL` holds a factor for each variant outside the plan's tolerance of ±1.5 dB (the reference variants and those within it have none; the factors span .257–6.67, −11.8 to +16.5 dB), the pad lane's own (`LEVEL_CAL.padLane`, v1.471: one gain behind the engine, its sub-octave and the foundation — warm −1.0, air −0.4, dusty +0.9, ensemble −2.2, strings −0.2 dB — so the foundation keeps its place under the colour and no drive moves; every engine within 0.02 dB of the lane), and `RS_CAL` the resampled path; the calibration moves the level after the voice, never into it.

**One owner per setting.** A long-lived parameter has one owner, which folds in everything that is its own business; any other influence is a **layer** the browser combines sample-accurately — a gain or return multiplies (a gain in series: `gCut`, `cwetThrow`, `masterFade`, the band gesture gains), a cutoff through `detune` (the wah), a resonance, delay time, tilt or send adds (`sumLayer`: `cLpQwah`, `tapeLurch`, `tapeSpin`, `tiltFx`, the echo ride and throw). Owners: `chordBusFilter`, `padSends`, `percSends`, `deckTrim`, `chordEchoRing`, `driveSet`, `crushSet` (the crusher's pair, v1.471), `duck()`, `stepHarmony` (the chord return), `bandGesture` (every isolator gesture); the lifecycle resets layers (`layerReset`, `duckReset`, `tapeReset`).

**Only what is heard is processed.** A fed node is processed whatever the gain after it, so each stage that often sits at zero hangs off a gate on its input (`stageGate`: `open()`, `closeAfter(t)` on the audio clock): the unused mastering topologies, the drum parallel compressor, the drive stage, the crusher's wet leg (v1.471), the percussion room and slap; the guards' fallbacks and the master reverb are unplugged by their own code. A deck feeds 5–6 of its 12 compressors once the guards' worklets run (7–8 while their fallbacks stand in), sample for sample the same sound; since v1.482 4 on a record without drum glue (6 with their fallbacks), the drums taking a line of the group compressor's own latency (`drumBy`) instead of the compressor at 1:1. **A finished deck sleeps** (v1.481): `DECK_SLEEP_AFTER` (1.5 s) after `endTrack` closes its fader, `deckSleep` unplugs its two guards (a worklet's output is never silent to the browser), rests its six echo loops' feedback at zero (`loopRest`; the chord dub line, the voices' echo, the pad's, the slap, the arp's, the modular's) and stops every source it started for its record, never later than that source's own stop and never one of the deck's own (`persist`); every node of it is silent 10 s after its record. The next load wakes it (`deckWake`) — except a lane the record does not use: the pad lane and its echo without a pad, the arp's echo without an arp or steel pans, the modular's without a modular. Both decks sleep from the start until their first record. **The graph is swept by hand**: once a note's last source ends, its envelope, filter and panner are disconnected (`sweepOut`), since a running set never prompts the garbage collector; `audioReport()` counts them.

**Master chain.** Decks → dry ∥ reverb (3.2 s, ahead of the filters so sweeps shape the tail) → master HP (flat, −3.01 dB) → master LP (flat too and open at 20 kHz since v1.471, the slider's top the open corner; it rested at Q .9, +1.7 dB at 16 kHz under the whole night) → beat-synced stutter gate (1/2/4× the beat, its square started on the next beat of the transport's grid since v1.464) → saturator (.8–2.4, `makeSatCurveHR(.8 + 1.6d)`, gain-compensated as its tooltip says since v1.471: its make-up `SAT_LEVEL·tanh(q)/(q·(1 + .6d))` takes the curve's own small-signal gain back and holds the level the chain was calibrated at, the default's, +2.4 dB at every setting and the default bit-identical — 1/(1 + .9d) had left it in, the knob moving the set +1.6 → +6.2 dB) → character compressor (−8 to −30 dB, 1.5–8:1, make-up trued) → master gain (fixed at `MASTER_FEED` .8 since v1.471, the finisher's operating point) → `masterFade` → **9-band graphic EQ** (60/120/250/500 Hz, 1/2/4/8/12 kHz, ±9 dB, shelves outside, Q 1.1 between — the last user stage) → **fixed IMC-style finisher** (+0.7 dB low shelf at 90 Hz, +1.2 dB at 12 kHz, a 2:1 VCA glue at −14 dB, 30/150 ms, make-up 1.15 then `STAGE_MK` 2.92 (+9.3 dB), a DC-corrected asymmetric tanh transformer, a 5 Hz DC blocker, then **`masterOut`**, the listener's MASTER volume — slider/100/.8, `masterLevel` — after the colour stages and in front of the guard (v1.471: in front of the finisher it drove the glue and the transformer, −22.1 → −19.8 dB of products at +1.9 dB), and a 4×-oversampled soft clip written over ±4 with its knee at .75, unity in) → `imcOut` (.97) → the destination (a MediaStream `<audio>` on iOS). Spectrum, LUFS and recorders tap `imcOut`; the 25 channel VUs tap the voices. A tempo-synced dotted-8th ping-pong echo taps after the filters. **The guard's release (v1.500).** The guard in front of the clip (`masterGuard`, the true-peak limiter, ceiling .86) lets go by how long the gain has been held down, not at one 350 ms: it counts the samples in which its lookahead window asks for less than unity (`ep`, back to 0 once the gain is above .99 in the release branch), and releases in .07 s up to .04 s of that (a kick), in 350 ms from .25 s (a loud sustained passage, or overs so close together that the gain does not get back to unity between them), mixed in between (`BUS_CLEAN_SET.masterRelease`, on; off, v1.499's single release to the bit). The ceiling, the lookahead and the clamp are as they were. On a record the loudness trim lifts all the way each kick used to pull the whole mix down 2–3 dB with the gain climbing back over the beat; the dip is now over inside its own beat (53 styles measured: the deepest dip unchanged, the time more than 0.5 dB down on minimal 909 99% → 34%; the swing inside a beat larger on those records; not listened to). `AUTO_GAIN.trimCap` (+1.5 dB, through `autoGainRange`) is built and off.

**Stereo staging.** Every delay is ping-pong, except the mono echo baked into the resampled chord performance. Hats cycle four seats, ghost hats flip sides, the percussion voices own per-record seats (perc ±.35, perc 2 to ±.60, the orchestra ±.7), ensemble, organ and piano pan their voices, pads widen per note, the lead drifts. Kick, bass and rumble stay mono-centred.

**Transition FX at section boundaries** (per-record amounts; ×.45 riser, ×.5 impact, ×.4 reverse on rolling and strip forms): a **riser** (noise through a bandpass sweeping 500 Hz → 7 kHz over the last 2 bars, cut dead at the drop), replaced by the drive build or the **EDM build** (a 7.5-bar riser, an accelerating roll, a highpass climbing ×2.1 a bar into **the gap**, a beat of silence before the drop); before a peak the **derived reverse** or a reverse cymbal (HP 2.6 → 7.5 kHz, cut on the one); at a peak or chorus an **impact** (70 → 30 Hz boom and a dark splash) or the keyed 808, the sub dive, the crash, a hype shot (p = .5), an extra duck and a crowd pulse; a **pre-drop bass cut** (p = .35: lows out for four bars through a band lease, back on the one — timed to the music since v1.471: a snap completes as its beat reaches the isolator, `LANE_ALIGN` after the step, where a 40 ms glide from the step had let the drop's first kick through 2.2 dB light; a 55 Hz test kick −4.3 → 0.0 dB). All through the FX channel (`fxOut`), except the 808 drop and the sub dive (the bass channel), the crash (the hat channel) and the hype shot (vox) — so mute and solo reach every one.

**ECO.** Fewer unison voices, no per-voice detune LFOs or noise breath, no shaper oversampling (the master saturator, transformer and clip too, and the drive's dry-leg delay with its wet leg, v1.471), the chord hall swapped for the 1.6 s room at wet .34, the percussion room unhooked, hat sends off, the pad widener bypassed (through `padEcoBy`, at the widener's own energy gain, −2.79 dB, v1.464: it had joined at unity, 2.8 dB hot), the meters at a third of the frame rate and the spectrum, floor and arrangement at half — the notes are the same.

---

## 7. The DJ (orchestration)

**B2B personas.** Three residents (`DJ_PROFILE_DATA`, append-only) carry DJ behaviour only — `{blend, gest, jam, rewind}` and a habit: UNIT MIRA 1/1/1/1 ("balanced hands"), KASKO .6/1.7/1.5/1.8 ("cuts short, works the mixer hard"), VELDT 1.5/.55/.8/.4 ("long patient blends, barely touches"). `blend` scales the blend (8–48 bars; the wizard cap and a third of either record still win), `gest` the gesture odds, `rewind` the rewind's odds, `jam` the record's live-jam odds at compose time. The decks change hands every 3–5 records; 15% of handovers bring a one-night guest (`makeGuest`: a generated name, random hands — blend .6–1.6, gest .5–1.9, jam .6–1.8, rewind .4–2.0), whose records carry the guest by name and hands (`guestDJ` in the spec and the TC8 code, read back by `guestPersona`; v1.471: an unknown name read as resident 0, so three sketches in four and every replay were composed and credited as UNIT MIRA, 27 of 40); only a legacy field code replays a guest's record under a resident. The sound belongs to the producers, who rotate on their own (§2).

**Energy arc and the floor.** `arcTarget()` = `clamp(round(5.5 + 2.4·va·sin(min·vs/4.5) + 1.2·va·sin(min·vs/1.7+2) + phase lean), 3, 9)` (VARIANCE factors `va = 1+.35(V−1)⁺`, `vs = 1+.3(V−1)⁺`), or the user's pin. An invisible **crowd** (15–99) drifts 5% a bar toward `40 + 5·sectionEnergy` (+6 peak, −4 breakdown) and takes pulses that halve every bar — drop +4, rewind +8, slam +7, double drop +10, chapter jump +5, guest +3, acapella +4, energy lift +3, journey arrival +2; below 54 (`CROWD_FLAT` − 2) the arc eases −1, above 88 (`CROWD_HOT` + 2) it pushes +1, after the clamp. **Floor requests**: at most every 10 min, a crowd under `CROWD_FLAT` 56 asks (p = .02 a bar) for a harder neighbour the walk admits (v1.473: it asked for any, and one outside the window, the theme or the rhythm — UK garage off tech house — the walk never gave) and one over `CROWD_HOT` 86 for more of the same (v1.471: the crowd lives at about 50–99 — the arc keeps the music at 3–9 — and "flat" was under 44, so the floor never once asked for something harder; now about its bottom twentieth, two or three asks a night); the wish holds 15 min and the walk honours it with p = .6 at each commission in that time, so nearly every wish is met. A style's `eCap` clamps the energy it is commissioned at.

**Camelot journey.** With p = max(.03, .1·V) per commission, after 4 records and never while closing, the DJ plans a 3–4 hop route one way around the wheel, announces it, and steps one hop per commission until arrival (re-read, since a gear change may move the ground); while it runs the random walk and the +2 lift stand aside. The walk, the journey's hops included, is judged on the key a record plays (v1.471): **`camPlayed`** (`camPlayedOf(rootMidi, scale, label)`), the Camelot number whose diatonic set the record's scale fits — its label's root under its style's mode, so a dorian record plays a step clockwise of its label and a phrygian one a step anticlockwise (65% of records play off their label); a scale that is not diatonic takes the number with the most notes in common, a tie keeping the label — and `camPlayedOut`, the same with a gear change's shift. The label stays the record's name, what the decks print and the code carries. Walking labels had put G dorian soul house beside C phrygian gqom, three semitone clashes in a "neighbouring" key: one handover in six was two or three steps off as heard, now none but the designed lifts.

**Commissioning.** The brief is written when the playing record has the longest blend it could draw plus 8 bars left (`remaining ≤ blendCapFor(tr) + 8 + rideAhead(tr)`; `blendCapFor` = max(8, min(48, round(32·blend))), 8 out of wizard techno, held to a bridge's or interlude's mix-out floor and, since v1.471, to a third of the record, `blendShare`) — 40 bars under average hands, 27 KASKO, 56 VELDT, 16 out of wizard, fewer on a record too short to give a third of itself (a 76-bar one: 33) — and sooner where a long ride down could follow: where the walk could reach 15 BPM or more below this record (the window's floor, or 84 with none), `rideAhead` adds that drop, capped at 24, less 6 — up to 18 bars — since a ride earns its BPM a bar each before the blend (v1.471: the record to ride toward arrived 7–16 bars into the ride's own time, and a 20 BPM ride ate half the blend, a 32-bar one coming out 16) — with nothing queued, no commission or transition running, not on a radio edit or the bench. The record that takes over runs this check on its takeover bar (v1.471: a bar later, so a bridge that went live with 8 bars left was cued on 7 and handed on through a 7-bar blend a bar into its phrase), and that bar is the handover's: no hand move claims it. `planCommission` returns the brief, so a failure retries the same spec (three attempts in all; then a request is dropped, out loud, or the style stood down): persona and producer rotations; the style; a blend; the key (walked from the key the outgoing plays as it mixes out, `camPlayedOut`, a gear change's +7 included: +1 50%, −1 25%, same 25%, a journey hop, or the **+2 energy lift** at p = .15 when energy ≥ 7 — and written on the label that puts the incoming's own mode there, the spec's `camelot` being the walk's key less its style's shift, `camShiftFor`, and `camPlay` the key itself; a record whose pivot lands it off that key is written again once, from the same seed, on the label that puts it there, `composeOnKey`, and a RISK extra that lands off it does not compete; v1.471); the tempo (toward the band by ≤ 3 BPM, 6 across a chapter jump, ±2 drift; a band out of that reach but within 14 is commissioned inside, `want ± round(r·2)` in from the near edge, and the hop gets its bridge, v1.464 — 12% of a simulated night's records had sat 3–11 BPM outside their own band; straight into the band when it is more than 14 away; then 84–176 and the window, except a request for a style the window does not admit, which keeps its own band, v1.471); the energy (`min(arcTarget, eCap)`); interlude and night quote. The DJ never analyses audio: BPM, key, phrase boundaries and cue regions are known by construction.

**Constraint validation** before anything ships: four-floor kicks repaired to `0,4,8,12` (unless the broken cut was drawn), unlicensed bass removed from step 0, open hats ≥ 2 steps apart, the contract's laws checked; every repair filed and scored.

**The arrangement grammars.** Sixteen forms (`S.arr`; masks set kick, hats, open hats, claps, percussion, bass and chords per section; energies clamped to eCap): *rolling* (128: intro 16, groove 20, build 16, peak 24, breakdown 12, peak II 24, outro 16; chords from bar one, the kick never leaves; 17 styles), *punchy* (76: 8/12/8/16/8/16/8; 12 styles), *standard* (~130; IDM, gqom, bass pop, and braindance by its profile, which its contract makes punchy), *tool* (88, no ceremony; wizard, big room, contracted hard techno), *epic* (144; rave hardcore, emotive breaks), *trance* (176, two breakdowns; trance, psytrance, uplifting), *drop* (136: a 16-bar intro into a 32-bar drop, a switch, a second drop, breakdown, a last ride; dubstep, dnb), *strip* (minimal 909, raster), *song* (104: verse/chorus, middle 8; robot pop, electronica, contracted chillwave), *progressive*, *raveprog* (160), *festival* (80), *ambient* (96, beatless), *hyper* (48), *jersey* (44), *reggaeton* (88); `epicLen` (rominimal always, progressive house .25) stretches every section ×2.5. A deck's last bars play as its outro however it ends — cut short by FORCE, CLOSE or a code, or grown by JAM — but only as many as the outro has (`sectionAt`: the last min(8, outro) bars; v1.471: "the last 8" took the second half of hyperpop's and jersey club's final peak, their outros being 4 bars — its chords, claps and open hats gone on 40 of 40 records). **Strip**: 14–18 phrases of 8 bars, one element entering or leaving per phrase (additive for five, then 70% toward stripping when ≥ 4 are on, adding when ≤ 2; the elements are hats, open hats, claps, percussion, bass and chords, and the 909 ride follows the open hats), a 70%-likely mid-track **dub** phrase without the kick, a stripped final phrase. **Interlude**: 52 bars — 16 beatless, 24 with percussion and bass, a 12-bar re-entry with the kick (percussion, bass and chords for a beatless style). **Prelude**: 70% of set openers, 16 bars of ambience and a spoken phrase before the first kick; skipped at bar 1 when the ambience library is known empty, at bar 10 at the latest while it decodes; never in a radio edit.

**The cue.** Past bar 16 of a groove, verse, jam or peak section (not an interlude or the closer), each 8-bar window draws ONE ensemble cue, `mulberry32((seed^0xE0E0) + sectionStart·131 + window)`, from a pool set by the section's purpose — develop: rest ×3, lift ×2, drive, turn, strip, open, float; establish: rest ×2, turn, lift; expose: rest ×2, lift, open; echo: float ×2, open, lift; addVoice: lift, open, float; build: drive ×2, lift; return (and any returning theme window): lift, turn, open, float. `CUE[kind]` names each lane's answer (`d.cue`):

| cue | bass | hats | perc | chords | low tom |
| --- | --- | --- | --- | --- | --- |
| lift | octave (+12) | ghosts (2nd ghost hat at (ghostStep+7)%16) | shaker | inv | ×1.18 |
| drive | octave | ghosts | shaker | pluck | ×1.25 |
| turn | — | shift (hatLean read at (s+2)%16) | shaker | rot | ×1 |
| strip | — | half (odd 16ths skipped) | — | thin | 0 (silent) |
| open | — | half | — | bright | 0 |
| float | — | half | — | echo | 0 |

**inv** first inversion (lowest note +12); **rot** the stab pattern an 8th late; **pluck** the pluck envelope at 0.7×; **thin** stabs where (s>>1)&1 rest; **bright** chord-bus cutoff ×1.7; **echo** a quiet pluck double an 8th behind (v ×.36, cut ×.8). Plans, gear change and voice-leading apply first; the riff, the skank and a chord theme ignore the answer; a non-generic musical frame nulls the cue. A non-rest cue raises the gesture odds ×1.6.

### Transition rules (evaluated once per bar on the primary deck; the crossfade and the kick discipline run on the incoming deck's bar)

**Kick discipline.** On every move but the wizard cut (bassSwap and hiTrade included; lpIn and hpIn since v1.463) the incoming deck's lows are killed at load (`armKickDiscipline`) and held until the trade point, about the midpoint; there the decks trade low ends with a ~0.12 s time constant while mids and highs keep the full equal-power fade; past three quarters (hiTrade: not before its own low trade) the incoming always has its lows. **The trade points** (`blendTrades`, v1.471): a blend's bars are the incoming record's own from its first bar, so each trade is the incoming's phrase start nearest its fraction — the midpoint, and hiTrade's quarters — a point where the outgoing is inside a phrase costing a phrase, a tie going to a bar on both records' phrases and then toward the middle, on the 8-bar grid or the 4- or 2-bar one where the blend is too short for the points to fall apart; at p .5, .25 and .75 a 24-bar blend had traded its lows 12 bars in, mid-phrase on both records — now 393 of 400 land on both grids, and the blend view's marks show the real points. bassSwap and hiTrade then steer the low band themselves; the wizard cut trades everything at the trade point; lpIn (from 300 Hz since v1.463) and hpIn shape the incoming by filter on top of the discipline.

The decision cascade at commission completion (gap = incoming − outgoing BPM):

1. **Gap > +14, or below −24 → SLAM.** Two bars before the end a reverse cymbal rises (`playRevCym`, 1.9 bars) and the outgoing plays out at its own speed until its **last beat**, over which it brakes to a stop (`slamSpinDown` → `tapeStopCut`: the tape layer's delay grows as the square of time, (t − t0)²/2T, so the speed falls in a straight line to zero; T = one beat, at most 80% of what the record has left and `TAPE_SPIN_MAX` 3.9 s, ending as the record ends, the cut landing as the tape stops; v1.479: over 1.6 bars from two bars out, the rest of the record silent — heard as the engine failing; v1.471: a straight ramp of the delay to ~0.5 s held −3 semitones for three seconds, then snapped back); at the end the transport jumps cold to the new tempo, its first step already the new tempo's length (v1.471, §1), and the incoming starts at `dropBarFor()` — the first section with kick and bass (bar 16 as fallback) — at full level, its fader at .9 on the downbeat itself (a 2 ms ramp ending there, v1.464: it opened 20 ms into the first kick). Nothing is commissioned while the slam is pending (`barCommission` asks `!state.slamPending`, v1.464: the spin-down empties the queue, and the next bar had commissioned again for the record being thrown out — 16 of 16 slams). **−15 to −24 → RIDE-DOWN**: queued normally; the pre-match walks the outgoing down 1 BPM a bar into a normal blend. An early-dying outgoing promotes a queued slam.
2. **A chapter jump, |gap| ≥ 3, or a four-floor ↔ broken change (per record) → BESPOKE BRIDGE**, within 14 BPM, skipped for requests and interludes: a 56-bar drums-only record in the incoming key and style at the midpoint tempo — sparse (16, kick and hats) → build (8) → full (16, claps) → strip-down (16) under the next blend; a station ID four bars and a seeded dub siren (p = .55) ten bars after the bar it went live (`d.liveFrom`; v1.471: at its bars 4 and 10 they fell inside its own blend-in, the ID 8–18 dB under the outgoing record and the siren, which asks for the primary deck, never — 0 in 47 bridges; now 5 of 5 IDs alone, and sirens again); trimmed for the drums it plays and never lifted (`min(1, autoGainTrim)`, v1.471: it kept the trim of the record it was composed from); never in the history. Its music layer is rebuilt for the bridge (v1.464): no motion plan, no theme, no consequential bar, the sections its own (purpose develop, nothing protected), and the sustained voices that do not read the mask — the pad, the grain pad, the cloud, the drone — go with the bass and chords, as do the vocal and riff lanes.
3. **Both ≥ 138 BPM, p = .18 → DOUBLE DROP** (not into an interlude or out of a closer; like a blend it waits for a free deck, v1.471: the record that has just taken over checks on its takeover bar, while the deck it took over from still has a step to run): at 8 bars remaining the incoming enters at its first peak bar at full level — open on the downbeat (v1.464) — and is primary at once; the outgoing rides out above 200 Hz, its low band leased off (v1.463), and dies at the phrase end.
4. **Otherwise → THE BLEND**, after the **pre-match**: from `min(endBars−8, blendCapFor + ceil(min(30,|gap|)))` bars before the end the transport walks toward the incoming tempo 1 BPM a bar (gaps of 1–30), so most blends start matched and earn their length. `blendLenFor` = `max(12, 32 − round(|gap|·2.5))` (judged on the target once riding) × the DJ's `blend` (8–48), 8 with wizard techno on either deck, held to a mix-out floor, to a third of either record (`blendShare`: each keeps at least a third of itself alone), to a bridge's or the interlude's mix-in window (its manifest's `mixIn`, 32 and 16 bars) and to the bars left — the log naming the bound that set it (`blendWhy`; it had called every blend under 32 bars "shortened for the tempo ramp") — and floored to a multiple of 8, or, with under 8 bars left, all of them (v1.471: `max(4, rem)` made a 4-bar blend with 2 bars left): matched tempos get 32 bars (128 beats), an 8 BPM gap 8. The incoming record's say is new in v1.471: the length had been the outgoing's and the DJ's alone, so under VELDT (×1.5) the 56-bar bridge came in on 48, held the floor 1 bar and handed on through 7 a bar into a phrase — now in over 16, alone 24, out through its own 16 — the interlude was never heard alone, and on the full range a 48-bar blend outlasted a 44-bar record (33 of 41 records had held the floor alone for less than a third of themselves; 0 of 24 now). A blend waits for a free deck, as the double drop does. A phrase-aligned equal-power crossfade, always with the EQ-style low-end handover (the outgoing's lowpass from open → 200 Hz across the back half), and one **transition move**: bassSwap .20, hiTrade .10, hpOut .12 (the outgoing's highpass to ~6 kHz), lpIn .12 (the incoming opening from 300 Hz on a p² curve), hpIn .10 (entering above 2.4 kHz, its lows back past the trade point), burnout .06, plain .30; bassSwap trades the lows at the trade point and hiTrade the highs and the lows at its two (above). With wizard techno on either deck: the **wizard cut** .40 (a hard cut: the incoming held silent until the trade point, then the decks trade in 20 ms), bassSwap .20, hiTrade .15, plain .25. On a record that drew `loopRoll` (tech house, filter house, electro breaks, bassline, jersey club, festival EDM, hyperpop): **loop roll** .30 (the outgoing gated 4 → 8 → 16 a bar under a rising highpass), bassSwap .20, hiTrade .15, plain .35. Each deck's countdown shows when the other opens up (`handoverBar`).

**The hands grid.** Every mid-track hand move starts on a phrase downbeat — the first bar of an 8-bar phrase counted from its section (`phraseAt`, v1.471: bar ≡ 0 mod 8 drifted against every section off that grid), section openings included; a jam ride that plays claims its bar (`d.handsBar`), as does the bar a record takes over on; boundaries belong to risers, fills and impacts. **Mid-track gestures** (primary deck, no transition, past bar 8 with > 24 left): p = .09 (.18 wizard) × 1.9 in a static section × 1.6 under a non-rest cue × the DJ's `gest`, from echo throw (the master echo open for 2 bars), filter dip (deck LP to 180 Hz at Q 4, released after 3 bars, the lowpass leased to it for 4.5 bars so a filter-ride record's own ride stands down — v1.464: the ride wrote over it on the same downbeat and only its Q was heard), hat choke, lows out (4 bars), mid scoop, isolator stab (lows and highs out for two beats) and drive throw — lows out and the stab twice more in static sections, and the **scratch** twice when the record has a vocal (6–9 strokes over 2 beats, rate dips 1.7 → 0.07, gated, highpassed at 300 Hz). **Bands are leased**: an isolator gesture (and the pre-drop cut) takes all its bands' leases through `bandGesture` or does not fire; `bandWatch` reopens a band held below .05 for 12 s with no lease and no transition. **And timed to the music they move** (v1.471): what a step schedules reaches the isolator `LANE_ALIGN` (12 ms) later, so a snap — a time constant up to `BAND_SNAP`, 50 ms — starts on its beat with a 2.4 ms constant and is done (99%) as the beat arrives, and a slow move starts as its beat arrives, with its own constant (the lows had come back after the drop's first kick, −2.2 to −2.9 dB).

**The rewind** — switched off for now (v1.483, by request: `DJ_MOVES.rewind` false; the draw below is still made and spends the record's chance, so the rest of the night is unchanged, and the backspin is not played) (`doRewind`; two bars after the later of the bar the record went live and its drop bar, `max(d.liveFrom, dropBarFor) + 2`; primary deck, no transition, nothing queued or composing, never a bridge or closer — v1.471: the absolute bar 18 came before the longer blends had made the record primary, and in 32 simulated hours KASKO rewound 17 times, MIRA 3, VELDT 2): p = .05 (.15 wizard) × `rewind` — **a backspin** (v1.479): the record caught, thrown back and released at its drop. `backspin` writes the tape layer as the integral of one minus the record's speed (`backspinSpeed`, `BACKSPIN`): 1 → 0 over 35 ms (caught), 0 → −3.6 over 60 ms (thrown back: a delay growing 4.6 s a second reads the tape's past backwards at 3.6×), then −3.6 → −1.2 by 0.55 s, in 10 ms pieces — the tape 1.73 s behind at the end (inside the line's 2 s at every tempo), 1.2 s of the record heard in reverse; the cut closes from the catch (τ 6 ms) and the steps from it are held silent (`d.holdFrom` = the catch); the tape's output gain (`mdIn`, the one gain after the tape: the cut is in front of it) ramps 1 → 0 over the spin's last 40 ms, and the tape layer returns to 0 10 ms after the spin, inside the silence; the platter turns backwards for the spin (`.deck.rev`). The record drops again at its groove (`dropBarFor`, as the slam drops) on the pulse half a bar after the catch — `beats` = 2 where two beats leave at least 0.12 s after the spin, else 4 (above ~180 BPM): 0.42 s of breath at 124 BPM — `d.holdUntil` = catch + (4·beats − ½) sixteenths; `rewindRelease` opens the cut and `mdIn` in 3 ms onto that beat, and `tapeReset` (parking a deck, the stall guard) returns `mdIn` to 1 with the tape. (v1.479: a tape slowing to a stop over two beats, a bar's silence and the drop — reported as "the engine slows down or stops, a few seconds later it starts again ... like some CPU problem"; v1.471: a straight ramp of the delay was a constant pitch, −9.7 semitones held for 1.15 s, and the restart landed 18 sixteenths after the downbeat under a 40 ms release that took its first kick down 13 dB.) **Acapella throw** (`acapellaThrow`): two bars into a breakdown, p = .4, never on a speech record, after the gear change, or under a contract that keeps the vocal out of the foreground (`acapella:false`: hypnotic techno and rominimal, read from the record's profile under its contract, so a near-even hybrid may; v1.471: three breakdowns in ten had one) — a different vocal within distance 1 of the key the record plays. **Beatless interlude**: once a night, after ≥ 6 records, when the commission's energy (`min(arcTarget, eCap)`) is 5 or under, p = .12 — the current tempo, no slam, no bridge, the granular pad on; since it keeps the tempo it finds, it is planned only where its style's band and the window admit that tempo, and never in place of a request (v1.471: after a drum & bass request it came out IDM at 174 BPM, and a request could itself become an interlude at the tempo it was asked away from); spent only when it reaches a deck.

**Requests, FORCE and codes.** A request acts at once: the first shelves the planned successor (an in-flight commission's result is shelved on arrival) and cuts the playing record to `bar+40`; later ones queue, and an entry leaves the queue only when its record exists; a request for a style outside the tempo window plays at its own tempo (§2). FORCE TRANSITION cuts straight to the blend window when a record is cued (the blend starts next bar, the cut counted from that bar, `bar + 1 + len` — v1.471: `bar + len` left len − 1 bars, so the blend waited a phrase and came in shorter, and a second press gave 4 bars with 1 left; a slam in 3), else to `bar+24` and commissions at once; a second press cuts further. A pasted code or a history replay cuts to `bar+40`, a favourite to `bar+16` (at least `bar+8`), and the code passes the same slam and ride-down doors, ignoring key distance; its kick is rendered as it is queued (`cueCodeTrack`, v1.471). Every cut lives on the deck (`d.cutBar`), never on the composition. All ask `deskLive()` first, which refuses once the night is over. **Watchdog**: once a second, with both decks silent while the set should run, it drops the queued record in cold (adopting its tempo) or forces an emergency commission (a closer if the close is armed).

**Closing the night.** One `closingPlan(cur)` for CLOSE and `commissionCloser()`, planned from the record that stays — during a blend the one coming in, a slam's the record about to drop (v1.471: CLOSE during a blend planned from the record leaving, in its key and from its tempo): the key the outgoing plays as it mixes out (`camPlayedOut`, its label read under its mode, a gear change's shift included), the closer's label set so its own mode plays there and the record written on that key (`camShiftFor`, `composeOnKey`, v1.471: it closed on the label, `camelotOut`), the tempo `outgoing − 3` clamped into the window and never above the outgoing, the style from `CLOSER_STYLES` (ambient techno, pop ambient, dub techno, hypnagogic, chillwave, downtempo, organic beats) nearest that tempo, else the nearest band bent, announced. The rhythm needs no gate here: the closers that reach the house window (ambient, dub and hypnagogic techno, 118–124) are all four-on-the-floor and the others top out at 116, so one of those closes only a record already under 118 BPM. The closer is energy 2 with its last section extended by 16 bars, its kick rendered as it is queued (v1.471); `masterFade` fades its last 6 bars; four seconds of audio after it ends the transport stops (`stopClock`, `AC.suspend`) and the night review is filed.

**VARIANCE** (0–200%, default 100%, in the snapshot) shapes set-level programming only; codes replay identically. Above 100%: **style memory** `styleCooled(n) = 1 − (V−1)·0.8·(1 − dt/1200)` weights every drift and jump pick (a fresh visit at 200% weighs 0.2, warm after 20 min); stay odds and the jump interval ×(1 − .6(V−1)); the energy window (±1.8 → ±2.8) and the phase lean (.75 → .53) open; blend odds .5 → .75; the +2 lift ×(1 + .8(V−1)); journeys .1·V; shorter persona blocks, guests up to 33% (`min(.4, .15·(1 + 1.2(V−1)))`); a wider, quicker arc; **novelty-seeking curation** with p = V−1. Below 100% the formulas invert toward dwelling — the tunnel.

---

## 8. Hard rules (the baked-in laws)

1. Rumble never exceeds 4.5% of full scale (5% wizard techno, 5.5% big room techno, 6.5% hard techno). The fader shapes character below the cap.
2. Harmony is minor unless a style or its mode says otherwise: filter house and chillwave are always major, downtempo, braindance and psytrance play major chords because their mode's third is major, twelve styles pivot to the relative major by `majorOdds`, and deep minimal is minor only, its phrase-end lift included. The chord, the scale and the printed key always agree: every degree is read through the record's mode, the plain minor triad is voiced 9–♭3–5 with the root left to the bass, and a rootless chord is rooted again wherever the bass rests.
3. Acid always runs a 303; electro breaks (the big-beat family) never does. Bass models come only from the style's declared pool (the contract's where it is enforced).
4. Sample layers are silent when their folders are empty. No synthesis stand-ins, ever.
5. Harmony is a plan, not a progression: most records hold one chord; the rest carry exactly one device (swing, breakdown shift, epic loop or the voice-led prog), with the phrase-end lift and the tonic pedal as add-ons. The prog's raised V is the one licensed non-diatonic chord, the music box's resolving wrong notes the one licensed departure from scale safety. Only the gear change leaves the key — every pitched voice with it, the kick, the low tom and the modular included since v1.471 — and it rewrites `camelotOut`, so the next commission mixes out of the shifted key.
6. The lead never plays during a vocal or spoken sample — a shot, a throw, speech or a vocal lane; vox and spoken never sound together (4.2 s exclusion, the station ID included).
7. The synthesized kick and sub own the low end: breaks are highpassed at 110 Hz, sampled kicks only layer (never replace), every bass note — the 303's too since v1.471 — passes the highpass its record's low end sets, and in a blend the incoming deck's lows wait for the low-band trade, so two kicks never share the sub; a double drop's outgoing rides out above them.
8. Four-floor styles get exactly `0,4,8,12` — repaired if violated — unless the record drew the licensed broken cut (never under a `strictFourFloor` contract). The bass stays off the one except the root its character licenses and the written rules that anchor; no third sits on the one. Open hats keep ≥ 2 steps apart.
9. Tempo travels 84–176 BPM at ≤ 3 BPM per handover (6 across a chapter jump). A wider move is commissioned inside the target band and slammed when it goes up or falls more than 24 BPM; a fall of 15–24 is ridden down and blended.
10. Keys move by the Camelot rule — +1, −1 or the same key, the rare +2 lift, a planned journey one hop at a time, the gear change's +7 — judged on the key a record plays, its label's root under its style's mode (`camPlayed`, v1.471), and acapella throws stay within distance 1 of it. A code, favourite or history replay asks for one specific record and ignores key distance.
11. User requests always win: over the walk, over themes and the room, over in-flight commissions — and over the tempo window, a request outside it playing at its own tempo (v1.471).
12. The same code always yields the same record, and the same seed the same render: the recipe fixes every note, and every step's randomness is a function of (seed, step).
13. Every section of a record's body has a melodic or harmonic part in front of the pad; the pad never counts.
14. A contract's hard laws hold on every pure or dominated commission; an archetype varies inside its contract, never outside it.
15. Muted is silent: every voice takes its level from `lvl()`, directly or through a channel gain that does, so mute, solo and MUTE ALL reach everything that plays a note.
16. One owner per setting; a voice saturates with the strike and the size of the chord, never with a tone move; a lane guard is a backstop, never a level control.

---

## 9. Modes & I/O

**Modes and errors.** `MODES` names the five modes with what sets each and what it does: **ECO** (the button, auto-ECO, LITE), **LITE** (an iPhone or iPad, or ≤ 4 GB reported memory: smaller caches — samples, plucked strings, piano, noise bank — and ECO from the start, in full: `setEco(true)` runs once the decks exist, v1.464, where before the flag was set and the graph left as it was), **RENDER** (an offline render or a batch child: the clock driven by hand, commissions composed at once, no MIDI clock, the closer stopping on the render's clock), **NESTED** (`offlineBuild()`, the resampled performance: `lvl` reads the default levels `MIX0` past fader and mutes, nothing metered), **BENCH** (one record under study: nothing commissioned, no watchdog); `modeReport()` names those in force. No catch is empty (the five promise catches report through `hush` since v1.463): an expected failure calls `hush(why)` (counted in `__HUSH`), anything else `swallowed(where,e,tellTheUser)` (counted with the first message per place, warned once); `errorReport()` reads both.

**Recording.** Quick: an in-memory 24-bit WAV, converted as blocks arrive. Segmented: lossless 24-bit WAV streamed to a folder via the File System Access API, rotating hourly (~950 MB a part at 44.1 kHz), the write queue bounded at 64 MB, stopping as a draining phase — 20-hour sets welcome. Opus: MediaRecorder at 192 kbps in 10 s chunks (webm, else mp4/AAC). The tap is an AudioWorklet (`RECORD_TAP_PROCESSOR`, 4096-frame blocks) with a ScriptProcessor fallback; loss is measured as frames against audio time; recording is refused during a render.

**Offline render.** `?render=N` (1–60 min) runs the engine on an `OfflineAudioContext` at 44.1 kHz: suspend points every 10 s hop `NOW()` forward and call the same `tick()` — identical commissioning, blending, slamming, watchdog — each hop awaiting every tracked fetch and decode (`pendingMedia()`, capped at 8 s). `&seed=<n>` seeds `RND` and reproduces the whole render (each render prints its seed); over 30 minutes the render states its memory cost (~37 MB a minute) and asks. The desk is drawn but inert. Output: a 24-bit WAV.

**Radio edit.** `?edit=<code>` (or SINGLE by the CODE box): `spec.edit` replaces the arrangement with intro 8 / groove 24 / build 8 / peak 24 / breakdown 8 / peak II 24 / outro 16 (112 bars ≈ 3.5 min), borrowing the record's sections by name; no prelude, commissioning or watchdog; seeded from the code, so one code renders one WAV (`endless-radio-edit-<seed36>.wav`).

**Batch renders and WAV tags.** `?batch=N` (1–100): N fresh solo commissions (any style, energy ≤ eCap; vocal-led styles skipped in a voiceless room), each rendered in a hidden child (`?edit=<code>&full=1&post=1`, the natural arrangement) into a chosen folder with `batch-manifest.csv` (file;code;artist;title;style;bpm;key;bars;seconds); children report progress and errors and fail fast after 15 s. A radio edit or batch WAV carries RIFF LIST/INFO and ID3v2.3 (title, artist, album "The Endless Set", genre, BPM, key, the code in COMM, "The Endless Set by Jeroen van Zutphen" in TCOM); a `?render=` set, which holds many records, is tagged with the title, artist, album, genre and TCOM only.

**The bench.** `?test=1`: one record at a time, no DJ — pick a style and producer, GENERATE, listen, jump between sections (rebuilding both decks), hear it without motion; with the arrangement, the song definition, per-lane VU, the judgement and sketches, and a **style rules panel** read live from the profile and the appetite tables. The Music Lab compares candidate groups and exports a performed MIDI.

**Export.** A record with a music recipe (every record this build composes) exports its performed events as a Standard MIDI File (PPQ 480, `endless-performed-<seed>.mid`): bass ch 2, chords 3, pad 4, vox 5, lead 6, arp 7, music box 8, drop riff 9, drums 10, modular 11; a record without one keeps the older layout from `PLAN` (PPQ 96: bass, chords, lead and arp on 1–4, pad 5, anthem 6, vocal melody 7, music box and drop riff 8, modular 9, drums 10).

**Track codes.** A developed record writes `TC8:` + base64url(JSON `{v:1, recipe{spec, room, comparison, baseOptions, options}, sources, corpus}`) — the whole recipe, naming its style (persona and producer stay indices; a guest DJ travels by name and hands, `guestDJ`, a pasted one sanitised by `cleanSpec` to letters and `makeGuest`'s ranges, v1.471): about 330 characters for a bare composition in an empty room, about 540 for a live commission, 635–1,088 (median about 900) with the project's sample libraries bound. Legacy records write `TC7:` with 13 fields (`seed36.style#.camelot.bpm.energy.persona#.mixB#.mixW.flags.corpus.motif.producer#.sketch`; flags 1 interlude, 2 night quote, 4 speech boost). TC1–TC6 still parse; TC1–TC4, from before TC5's archetype-first re-roll, are named as earlier takes rather than silently replayed into something else; a code whose corpus stamp differs says so on every replay path (code box, favourites, history, a resumed night, `?edit=`); a pasted code is sanitised (indices folded into range, names through `ownKey`). Pasting one cues it with request urgency. **A pasted code is rebuilt, not trusted (v1.500).** `musicCleanRecipe` rebuilds every recipe that gets in (`parseTrackCode`, `composeTrack`'s `musicRecipe`) from the fields a build writes -- `musicalSpec`'s, the music layer's options as numbers, booleans and short plain words, the room, the comparison, the sources the record bound, the corpus stamp as a word -- and drops the rest (a `pin`, a palette, a name): a code a build wrote comes back byte for byte, a code with an extra field plays as the record it names. `musicValidateRecipe` checks style names as own keys; `applySketchPalette` copies the fourteen fields `sketchPalette` writes and no other; every name written as HTML (the DJ log, the crate, the deck) goes through `escH()`; and the page carries `<meta http-equiv="Content-Security-Policy" content="script-src-attr 'none'">`, so an inline handler that slipped through would still not run. Until v1.499 a `pin` in a pasted code could name the record `<img onerror=…>` and run script on the page.

**Set history, favourites, credits.** Every record that reaches a deck (bridges excluded) is logged with time, credit, style, key, BPM and code; the panel shows the last 60 with ★ and ▶ (exact replay), EXPORT (setlist JSON) and CUE. Favourites live in `endless-favs` (JSON export/import); the like buttons light from the list. Credits come from first/last pools in six formats — "Kolt Voss" 40%, a first name 15%, "DJ Voss" 10%, a duo 10%, a surname 10%, initials 15%; `tr.name` = "artist — title NN"; bridges and closers keep functional names. When the closer ends, `nightReview()` downloads a markdown **night review** (counts, styles, BPM span, keys, the longest run, the energy peak, the floor's best moment, starred records, two paragraphs of house-journalist prose).

**Resume the night.** Every 10 s `saveNight()` writes `endless-night`: set-clock seconds, played count, the primary deck's code, style, persona and producer rotation, gain bias, crowd, arc pin, VARIANCE, tempo window, rhythm (v1.473), the MOTION knob (v1.472), pump, theme, trim, jam rate and toggle, vinyl night, the FOREGROUND switches, night motif, interlude flag; the history (last 400) has its own key, `endless-night-hist`, written when it grows. A snapshot under 24 h old offers RESUME LAST NIGHT: everything is written back to its control and the interrupted record recomposes from its code at its top, without the prelude. (An untouched JAM RATE is stored at its default, 1, since v1.463; it resumed at 50% before.)

**MIDI.** **Clock out** (CLK): 0xF8 at 24 ppqn to every output, scheduled against `performance.now()` with the live tempo re-read, so hardware follows ramps, pre-matches and slams; pumped by its own timeout and the worker tick (at most 24 pulses a wake; never in a render); START and STOP on toggle. **MIDI learn**: CC to a slider, note to a button (`endless-midi-map`) — range inputs and buttons with an id (or `data-ch`/`data-b`), not M/S or the dropdowns.

**The ears.** While one deck plays alone (no transition, the other below .2 crossfade), the K-weighted short-term loudness (the meter's short-term mean, about 3.7 s) plus a spectrum-measured low-band term (up to +5 dB for sub-heavy program — K-weighting's bass blind spot) is attributed to it; after 12 clean readings (one per ≥ 95 ms of audio clock) its mean is compared with the set's running average (EMA .85/.15) and the trim corrected once, ±3 dB at most, over 2 s, through `deckTrim` with the bias the record loaded with (an ECO toggle keeps it: the trim is a load-time write and the ears' factor lives on the record, `tr._earMul`, v1.463); corrections under 0.7 dB are skipped. The correction feeds a learned bias (EMA .7/.3) for every later record. Since v1.489 they read only bars whose section has the kick and the bass in it, and start their window afresh when a deck is left alone and again when the kick and the bass come in (`LUFS.wasAlone`, `LUFS.wasFull`): about 70% of nights open on sixteen bars of the ambient bed alone, 20–25 LUFS down, and an average that started there called the next records hot and took the full 3 dB off each — a correction that, with the trim after the chain, lands in full (`tests/dg-ears.js`). Off in renders.

**≈LUFS meter.** Per-channel mean-square sum after the two-stage K pre-filter (+4 dB shelf at 1.68 kHz, a 38 Hz highpass at BS.1770's Q in Web Audio's dB units), 2048-sample (46 ms) reads at least 95 ms apart on the audio clock (woken from `tick()` on a hidden tab), "400 ms" blocks of nine reads (spanning about 0.9 s), short-term over thirty blocks (about 3.7 s) — an approximation, since an analyser cannot be read contiguously — integrated with −70/−10 gating over a one-hour ring, a slow-decay sample peak; in the Master bus panel.

**Vinyl.** `makeCrackleBuffer` writes a record surface: an 8 s stereo loop of Poisson dust ticks (~42 candidates a second, mostly tiny) breathing at 0.55 Hz (one revolution at 33 rpm), 3 pops a loop with low thumps, air at .05, on its own channel (VINYL, 90%). **Vinyl night** (VINYL ◎) re-skins the set: a wow floor (the flutter at least 0.0011, ±9.5 cents at any rate since v1.470, `tapeWowSet`), a surface bed ≥ 0.05, and a needle drop on every fresh load (a falling thump and a crackle swell on its own layer, `vinylNeedle`, joining after the fader and the isolators, so it is heard while the incoming deck's fader is still shut — v1.471: it was never heard on a blend, a slam or a double drop); toggling re-applies to what is playing, the wow gliding to its new depth (v1.471: it stepped, a click).

**The desk.** A 25-channel mixer (`MIX` is the register: faders, VUs, the meter strip, M and S follow from its keys; one peak-reading analyser per channel) with M and S on every row, MUTE ALL (a toggle) and UNMUTE ALL; the booth in four groups (what plays next, how it plays, how it sounds, session); arc pin and live ±2 trim; live FX (reverb, HP/LP, stutter, echo), master saturation and compression with gain reduction, the 9-band EQ; FORCE, JAM, LOOP (a bar hold that re-derives the bar, so its hits repeat, v1.463 — but not a pad the last strike of the bar still rings over, which comes again on its own cadence, v1.471: every pass struck it again, a looped 4-bar pad standing five deep, about 7 dB of wash), CLOSE; the song definition, the pattern grid with its resting line, the arrangement with its motion rows, the hands strip, the countdown, the big VU, the set timeline, the FLOOR readout and dance floor; FULL, QUIET and COMPACT views (COMPACT also stops the meter reads, the arc and the persona card it hides; v1.463). The set-arc panel draws `arcTargetAt` — the target the DJ commissions at, VARIANCE and the hour's lean included. On iOS the master plays through a hidden media element, so audio survives screen-off, with a lock-screen card; pause button, platters and lock screen follow `audibleNow()`.

**What is next, on its deck (v1.499).** The free deck -- the one that is not the live one, which every way in loads -- shows the record lined up for it from the moment it is queued, not when it arrives: its card gets `.next` (a dashed border), a NEXT label, the record's name (escaped), key, style (`deckStyle`: a hybrid as `A × B`, its `styleMix` in the badge's title, as the commission is logged; the live deck's badge the same since), tempo and arrangement (`deckProg`, dimmed), and how it comes in on the section line (`deckHow`: blends in, SLAM, DOUBLE DROP, the last record, a beatless interlude; a bridge "a drums-only bridge into" the record after it, with that record's style only where the bridge's badge cannot say it, a hybrid; while the bridge plays, the deck it left shows that record, "after the bridge"). `deckNext(i)` decides: only a deck that is `1 - state.primary` and holds no record, showing `state.slamPending || state.queued`, else `state.afterBridge`. The queue is written from a dozen places, some after their bar, so the card follows the result: `nextSync`, in `uiLoop` above its `if(!transport.running)` return (a commission that finishes while paused shows at once), compares the lined-up record, the one after a bridge, their slam, double-drop and closer flags, the primary and both decks' records, and re-renders only the free decks, only on a change -- a frame that changes nothing writes nothing. A deck still riding out a double drop is not drawn over; its `endTrack` redraws it. Read-only. Tests: `tests/ew-up-next.js`.

---

# History

The notes below are kept as they were written. Each describes the engine at the version in its title.

## Notes from the reference's own sections, as written (v1.159–v1.320)

Until v1.461 these paragraphs sat inside sections 1–9 beside the current-state text; they were moved here, unchanged, when those sections were rewritten.

**Tempo window (v1.202).** `state.tempoWin=[lo,hi]` (null = full 84–176). `tempoOk(st)` passes when the style's own band overlaps the window and is folded into `themeOk()`, so every walk decision — neighbour drift, chapter jumps, blend partners, floor requests, stranded fallback, opener — inherits it. `tempoClampBpm(bpm,style)` then clamps the commissioned tempo to window ∩ style band. `tempoNearest()` returns the styles whose bands sit closest (within 2 BPM of the best) sorted by mid-band distance, used when a window admits nothing — the walk is never stranded. Presets: downtempo 84–110, organic 104–122, house 118–128, techno 128–142, fast 138–176. Persisted in the resume snapshot; set-level only, so track codes are unaffected.

**Style pass 2 (v1.159).** Five section-level mechanisms: **ACID RIDE** (acid, always; any 303 track in the style) — per bar the composer computes section progress 0→1 and the scheduler scales the 303's `q` by 0.8→2.4 (squared curve) and `cut` by 0.7→1.6, so the squelch climbs into every boundary and resets after. **WOBBLE MAP** (dubstep .6, bassline .4, dnb .35; only when the drawn bass is reese/wub) — a seeded 4-bar pattern of `wobDiv` values from {¼, ½, 1, 2, 3} beats replaces the fixed per-track wobble rate. **SKANK** (dub techno, ~60% of non-riff tracks) — chord hits forced to offbeat 8ths (steps 2/6/10/14), whisper velocity (.3–.42), pluck envelope, halved delay/reverb sends, and a 16-bar sine breath on the chord-bus cutoff at playback. **FILTER RIDE** (filter house, 60%) — in groove/verse/peak sections of the live deck (suspended during transitions, holds, LOOP), the deck lowpass walks a raised-cosine 8-bar arc from open down to ~1.5 kHz and back. **SUB DIVE** (dnb, 60%) — at every peak/chorus landing, an octave-falling sine (root+12 → root over 1.1 s) under the impact. Also in this pass: `micro`, `voxMicro`, `mantra`, `vocoder`, `radioVox`, `voxHook`, `epicLen`, `oddCycle` and `jazzProg` now accept probabilities as well as `true`, enabling ~45 per-style expansions (hard techno ride+perc, dark trance 25% 303, uplifting-trance breakdown piano, downtempo sour .4, garage lazy+bounce, soul-house vox chops, gqom/afro-house mantras, detroit/raster vocoder .15, robot pop radioVox .3, braindance jazzProg .25, psytrance zap perc + arp .5, rave-hardcore voxHook .3, three dembow cells, festival hype .4, prog-house epicLen .3, and kin). Sparse-by-design styles (minimal 909, pop ambient, ambient techno, hypnagogic) unchanged.

**The chord agrees with the scale (v1.277).** A style's own `voicings` pool used to be used verbatim whatever quality the track ended up in, and `SCALE` was bound *before* the relative-major pivot was decided. Both are fixed: `SCALE` is derived after `isMaj`, and the drawn voicing has its third swapped to whatever third the mode actually carries (3↔4, 10↔11, 15↔16 — the same mapping already used for `shapeMaj`/`shapeMin`). Voicings with **no** third are modal identities — sus, the phrygian ♭2, the gqom tritone — and are never touched. The printed key is then derived from the root that sounds and the third the chords play, not from the flag; the track ships `isMaj` = the quality it plays and `pivot` = whether the relative-major pivot fired.

**The phrase turnaround (v1.211).** Drawn in `barMutations` (so it is seeded and replay-exact): at `bar % per === per-1` (per = 8 for punchy/drop arrangements, else 16), with probability `TURN_W[genre]` (default .35; 0 for dub techno, pop ambient, ambient techno and raster; .08–.12 hypnotic/minimal 909/wizard/psytrance; .4–.5 across the house, garage, hard and breaks wings), and never when a rising section boundary follows (the fill owns that bar). Kinds: **pull** (steps ≥12 suppressed), **double** (an extra kick at step 11 or 14 at .82 velocity), **stutter** (kick at 12/13/14/15 with velocities .95/.7/.78/.6, replacing the anchor), **hold** (the whole bar's kick suppressed). Four-floor tracks draw from all four; broken-grid tracks draw pull/double/hold only.

**The anthem is sung (v1.166).** The uplifting-trance supersaw lead is removed. The anthem melody (still the corpus-fed A-A-B-A of v1.162) is now delivered as CHOPPED VOCALS: one fixed slice of the track's own vocal (`anthemVox` = seeded offset + gate .20–.34), repitched per melody note via playback rate, pitches folded to ≤ +15 semitones so repitching never chipmunks, gate following note length (0.22–1.4 s), through the vox path (hp 220 / lp 6.5k, chord-hall + dub-delay sends). If no vocal samples are stocked the anthem is silent (sample-silence rule). `playSupersaw` remains in the codebase but has no callers.

**The anthem is corpus-fed (v1.162).** Uplifting trance's A-A-B-A anthem now draws its phrase contours from FOLKMEL (same Markov walk, 24 degrees per phrase, mapped to dg 0–6 + octave flag); the form, the B-phrase +2 lift, and the cadence targets (A→5th, B→3rd, C→tonic, final cadence forced to octave 0) remain hand-held. Playback moved up an octave (root+p+24) and the supersaw envelope tightened: 4 ms attack (was 12), peak 0.26·v / sustain 0.22·v (was 0.20/0.17).

**FOLKMEL — the corpus-trained topline (v1.160).** The first component learned from real data. Offline pipeline: 191 key-segments (~13,000 notes, 390 phrases) of the Nottingham folk collection (jigs + reels) parsed from ABC → chord symbols/decorations stripped → transposed to a common tonic → mapped to scale degrees over two octaves (0–13, 7 = upper tonic; chromatic notes break the chain) → distilled into `FOLKMEL` (~5 KB embedded JSON): `t` an order-2 Markov table (156 contexts, transitions pruned to 95% mass), `s` phrase-opening degree pairs, `c` the cadence distribution (80% tonic — measured, not designed). At compose time `folkLine(r, SCALE)` walks the table with the track's seeded PRNG: onsets on an 8th grid (strong beats always, offbeats p=.38), the last note of bar 1 nudged OFF the tonic (question), the final note forced home (answer). Degrees render through the current style's 7-note scale, so major-corpus contours sing in any mode. Drawn via `folkMel` odds (chillwave .4, electronica/emotive/downtempo/bass pop/organic .35, jazz electronic/robot pop/hyperpop .3, detroit/IDM/prog rave/reggaeton .25, trance/dark electro .2); it takes the lead slot (GLASS FM voice, breakdown + peak II only) and replays exactly from track codes. Data files (`folk_a.abc`, `folk_b.abc`, `folkmel.json`) kept in the outputs folder for retraining.

**The low tom (v1.206, revoiced v1.226).** `tom={pat,lvl,f}`: 1–3 hits per bar, placed by `take()` from anticipation steps [3,7,11,15] (p=.75 for the push) then offbeat eighths or odd sixteenths, always excluding kick and bass steps and preferring holes the interlock responder did not claim. Voice (v1.226): a pitched floor tom — `f` is the track root folded into the 82–164 Hz register with a ±1.5% detune, sounded as a sine fundamental plus a quiet fifth (×1.49, 20% level), each struck 22% sharp, settling to the tuned note in 75 ms and sagging to ×0.89 across a 460 ms decay, with a bandpass noise mallet at 7× the fundamental over 50 ms, all through a 46 Hz highpass; level .30–.46 × the LOW TOM channel. Before v1.226 this lane was a second KICK (sine f0×1.05 → f1×1.08 with a noise tick through a 62–88 Hz highpass), replaced on request because a pitched tom answers the kick instead of doubling it. Per-style `tomWT` (amapiano .6, afro .55, tech/micro house .5, garage .5, filter/rominimal .45, minimal 909 .35, hard/hypnotic .3, dub .2; 0 for raster, pop ambient, ambient techno, wizard techno, night bus, gqom and the broken grids; non-four-floor default 0). Measured: 48% of four-floor tracks carry one, 2.0 hits/bar, 82% include the push, never doubling an anchor or a bass note.

**The pad lane (v1.221-v1.223).** A second harmonic voice per track, drawn at `padWT[genre]` (pop ambient .95, ambient techno .9, dub techno .85, hypnagogic .8, night bus/chillwave .75, hypnotic/progressive/emotive .7, deep minimal/organic/trance .6, micro house .35, tech house .25, minimal 909 .2; 0 for hard techno, gqom, footwork, jersey, EBM, drill, raster, wizard, psy, hyperpop, bassline, rave hardcore). Engine from the sustaining set (ensemble ×2, felt, rhodes, strings, pluckstr, dusty); notes 2 or 4 bars long; `wide` (50%) voices root/fifth/octave, else the track's full chord voicing — measured distribution 61% three-note, 26% four-note, 13% five-note; `oct` is −12 on two thirds of tracks. Its bus: padIn → padLp (slow drift ±35% around 1.4–3.6 kHz) → dry .34 into the pump, plus a dotted ping-pong (0.75 beat, 34% feedback after v1.224, 2.2 kHz dark) at .42 and the chord hall at .32, with a 6:1/-22 dB compressor across the lane — the first values were sized for stabs and a sustained source accumulated to ~2.6x in the delay alone. Section rule: full level in intro/breakdown/outro/prelude/interlude/re-entry, half under groove/verse/build/jam/chorus, silent at peaks. Notes follow the same harmony (chords[0] plus the live shift/gear change). FOREGROUND FOCUS does not suppress it. Length is compensated for playChord's ×1.25 and pad-mode ×1.9 so chords ring 1.15× their spacing (v1.223).

**Chords and hats join the conversation (v1.217).** `chdAns`: with probability .6 (0 for raster, the wizard riff and the dub skank), each stab step that coincides with a bass onset is moved, with p=.7, to the nearest free sixteenth in the order ±1, ±2 (never onto a kick, a bass note or another stab); measured across ~900 tracks, stabs landing on a bass note drop from 36% to 17%. `hatLean`: a 16-slot velocity multiplier drawn for 65% of tracks — .82 where the bass plays, 1.0 on kick steps, 1.2 in the holes — applied to the closed-hat velocity at playback; the pattern itself is never altered, only its accents.

**The field (v1.227).** One published structure, built progressively during composition and shipped on the track as `field`: `kick[16]` (1 per kick onset), `bass[16]` (peak velocity per onset), `perc[16]` (prc2Pat folded to 16), `chord[16]` (final stab steps, after `chdAns` has moved them) and the derived `accent[16]` = `kick + bass·0.8 + perc·0.45 + chord·0.3`. Helpers: `FIELD.on(lane,s)`, `FIELD.free(s)` (neither kick nor bass), `FIELD.holes()`, `FIELD.weigh()`. Publishers `pubKick/pubBass/pubPerc/pubChord` run at the point each voice is finalised — the groove contract republishes perc on acceptance, `pubChord` runs after the stabs have stepped aside. All five couplings (contract, low tom, `chdAns`, `hatLean`, the lock velocity boost) read the field instead of rebuilding private sets from `bass`/`kick`/`prc2Pat`; the low tom additionally ranks candidate holes by the accent lane rather than by "not claimed by the responder", which is the same idea expressed once. Behaviour-preserving: measured over 640 tracks, 0 inconsistencies between field and parts, and the coupling rates are unchanged (contract 72%, tom 42%, hat lean 62%, chords answer 23%).

**The groove contract (v1.204).** After the bass exists, `prc2Pat` is discarded and rebuilt as a derived part: ANSWER (for each bass note with v>=.55, p=.75 to place a hit 2 or 3 sixteenths later, never on a bass or kick step), FILL (2–4 onsets drawn from the remaining holes), LOCK (1–2 hits placed ON bass steps), PUSH (p=.4, one sixteenth before a random kick anchor). Kept only if answers+fills+locks>=3; on acceptance `prc2Len` is forced to 16 (a contract beats a polymetric draw), bass and bar-B notes coinciding with the responder are boosted ×1.18, and the prc2 pan is pushed to ±.28–.60 for separation. Per-style weight table (`ilWT`, default .45): groove wings .65–.85, dub/trance/festival .3, wizard/night bus .2, minimal 909 .15, ambient techno .1, raster and pop ambient 0. Contracted tracks are exempt from the voice-budget strip and from the `bassRest` phrase edit. Measured over 400 groove-wing tracks: 78% contract, ~3.1 answers / 1.5 locks / 2.6 fills, ~80% of responder onsets in the bass's holes.

**FOREGROUND mode (v1.205; ON by default since v1.213, as is VARIANCE at 200%).** Three independent switches plus a master toggle, all playback/selection only (verified: identical composition from one code with the mode on or off). **FOCUS** — odd 4-bar phrases of any chord-bearing section (not intro/breakdown/outro/prelude) suppress chords and arp, and a contracted responder plays 30% louder: roughly half the body of every track (v1.206). **RISK** — four candidates are composed instead of two and the strongest groove score (answers + 2·locks + .5·fills + push) wins outright (v1.206). **CONTRAST** — `scheduleDeckStep` returns early for steps 8–15 before a rising peak (two full beats of silence), the first bar of a groove section suppresses hats/chords/arp, and the first half of every breakdown drops all three percussion voices and the hats — harmony and ambience only (v1.206).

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

**Hat/perc space (v1.165).** Hats gained a send into the per-deck perc FX bus (room convolver + beat-synced dark ping-pong): closed .03–.08, open .10–.25, per track. All perc-space amounts (hat sends + the pfx room/slap draw) scale by a per-style weight `fxW` (pop ambient 2.4, dub/ambient 2.2, night bus/hypnotic 2.0, hypnagogic 1.8, deep minimal/gqom/garage 1.6, jersey/bassline 1.5, filter/afro/amapiano 1.4, psy 1.3 with a fixed 1/8-triplet delay division, soul 1.3, big room 1.2, rominimal .9, micro house .7, minimal 909 .6, raster 0; caps rev/dly .5, sendC .35, sendO .6; wet wings draw longer dlBeats [.75,.75,1,1.5]). ACCENT ECHO: every perc send passes a per-hit gain — 1.4 when the pre-fader velocity ≥ .62, .5 below — so only accented hits bloom. AUTO-PAN: perc/prc2/prc3 carry per-track `panR` (.02–.06 Hz), `panD` (.1–.25), `panPh`; each hit is placed at the LFO's current drift around its seat. The Traumer micro-ghosts now route through the bus too (their tiny velocities keep them nearly dry via the accent gain). Hats stay dry under ECO.

**Overdrive as drama (v1.168).** Each deck chain gained a parked DRIVE STAGE between the per-track crush and tilt: a fixed tanh(2.6) shaper (2× oversampled; tanh(5) until v1.210) on a wet/dry gain pair — curves can't be automated, gains can, so all overdrive moves are sample-accurately schedulable and render-safe. Users: **drive throw** (gesture pool; wet .45/dry .7 for 2 bars), **drive ride** (LIVE JAM pool; wet .38/dry .8 over 1.2 beats, held 8 beats), **BURNOUT** (blend move at 6%; outgoing wet ≈ .7p capped .55, dry falling to .55 — kick discipline active), **drive build** (hard wing at 20%; wet→.5/dry→.65 over the last 4 bars, snapped clean ON the drop in 12 ms). All levels dialled back in v1.210 (blend gain ~1.9x → ~1.5x at mid level). The stage is reset dry in applyMfx and at handover. mfxRide now accepts odds and diffuses to hard techno/EBM/dark electro (.2) and rubber techno (.15).

**Pump amount (v1.209).** `duck()` now applies `floor = 1 − (1 − styleDepth)·state.pumpAmt` (default .8, slider 0–150% in the Master bus panel, saved in the resume snapshot) and shortens the recovery slightly at low amounts. Per-style depth remains the character; this is how much of it reaches the bus. Verified: at 100% every style reproduces its original floor exactly, at 80% house .32→.46 and the trance gasp .15→.32, at 0% no ducking.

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

**Kick discipline (v1.164).** Under plain, loop-roll and hp-bleed-out blends, the low band (<200 Hz, the per-deck isolator's gLow) ignores the long crossfade: the incoming deck's lows are held at zero for the entire first half, then at the midpoint both decks trade low ends with a ~120 ms time constant (≈ a beat). Mids and highs keep the full-length equal-power fade. bassSwap and hiTrade already steer gLow themselves, the wizard cut trades everything at once, and lpIn/hpIn govern their spectrum by filter — all untouched.

The decision cascade at commission completion:

1. **ΔBPM > +14, or below −24 → SLAM** (the halftime door — upward jumps and huge drops). **ΔBPM −15 to −24 → RIDE-DOWN**: no slam; the track queues normally and the pre-match walks the outgoing tempo down in 1-BPM steps per bar over its final bars, landing a normal blend at the new tempo. Two bars before the end: the outgoing's flutter delay stretches to 500 ms (tape spin-down), a reverse cymbal rides it, the deck fades. At track end: transport jumps cold to the new tempo, the incoming starts **at bar 16 (the groove), full volume**. Safeties: an early-dying outgoing promotes the queued slam; the watchdog adopts track tempo on rescue.
2. **Chapter jump, |ΔBPM| ≥ 3, or four-floor ↔ broken grid change → BESPOKE BRIDGE** — skipped entirely for user requests (the floor asked now; the requested track blends or slams straight in). A 56-bar drums-only track (no bass/chords/melody) in the incoming key and style at the midpoint tempo, sculpted rather than static: sparse opening (16 bars, kick+hats) → build (8, open hats + perc, riser/fill boundaries fire) → full (16, claps join) → strip-down (16) under the incoming blend. Station ID at bar 4, possibly a dub siren at bar 10.
3. **Both ≥ 138 BPM, p=0.18 → DOUBLE DROP.** At 8 bars remaining the incoming enters directly **at its first peak bar** at full level; both tracks run the outgoing's last 8 bars together; the outgoing dies at the phrase end; the incoming is already primary.
4. **Otherwise → THE BLEND** — preceded by the **pre-match**: once the next track is queued (and not a slam/double drop), the transport walks toward its tempo in 1-BPM steps per bar over the outgoing track's final bars, starting `blendLen + |ΔBPM|` bars from the end. Most blends therefore begin already beat-matched and get the full overlap; the adaptive length is judged on the LIVE transport gap: `32 − round(|ΔBPM|·2.5)` bars, clamped to 12–32 — matched tempos get the full 64-beat overlap, an 8 BPM gap blends in 12 bars, and blends under 24 bars ramp the beatmatch at more than double speed (4.5%/tick vs 2%). Phrase-aligned equal-power crossfade (cos/sin), and always the EQ-style low-end handover (the outgoing's lowpass closes from 18 kHz to 260 Hz across the back half). On top, a **transition move** drawn per blend: bass swap at the midpoint phrase (p=.22), highs-trade-early-lows-late (.10), highpass bleed-out on the outgoing to ~1.2 kHz (.08), lowpass unfold on the incoming with a p² curve (.08), incoming radio-thin dropping its lows past the midpoint (.08), plain blend (.44).

**The hands grid (v1.199–v1.200).** Both hand layers fire only at `bar % 8 === 0` — the phrase downbeat — including bars that open a section (the v1.200 exclusion was dropped in v1.201 by request). Live-jam rides previously fired at `bar % 4 === 2` (off-phrase); their probability doubled (capped .9) to keep the same felt density with half the opportunities. `d.handsBar` claims a bar for a ride so a gesture can't stack on it (both automate the deck lowpass). Phrase boundaries remain reserved for track-owned production (risers, fills, impacts).

**The broken cut (v1.212).** `brokenOn` is drawn per track for four-floor styles from `brkWT` (tech house/micro house/rominimal/lo-fi .1, deep minimal .09, filter/afro/soul .08, acid .07, big room/hard techno/robot pop/EBM .06, minimal 909/progressive rave .05, hypnotic .04; every other style 0, including all of trance, psytrance, festival, dub techno and ambient — genre law). On a hit the kick is redrawn from a pool that displaces ONLY the fourth beat — [0,4,8,14], [0,4,8,13], [0,4,8,11], [0,4,8,10], [0,4,8] (dropped) or [0,4,8,12,15] (doubled) — and 55% also set `brokenEvery2`, playing a straight [0,4,8,12] on even bars so the figure spans two measures (v1.218; the original pool allowed [0,5,10]-style patterns that read as a genre change). The four-floor validator repair is skipped, `tr.fourFloor` still reports true (the pulse is intact, so the track blends normally), and the low tom keeps half its usual odds. Measured: tech house 9%, micro house 12%, hard techno 5%, genre-law styles 0%; replay-exact from the track code.

**Night review (v1.172).** When the closer finishes ("set closed"), `nightReview()` compiles the set history into a markdown file and downloads it (`endless-night-review-<date>.md`), skipped in renders. The numbers: track count + duration, style visit counts (top 3), BPM span, keys visited, style-move count and longest single-style run, the energy-peak track with its clock position, the floor's best moment (`state.crowdMax`/`crowdMaxAt`, tracked in the crowd model), starred tracks. The prose: two paragraphs assembled from fact slots plus phrase pools (openers/arcs/closers picked at random) in a house-journalist voice.

**Resume the night (v1.173).** Every ~10 s (uiFrame%600, skipped in renders) a snapshot goes to localStorage `endless-night`: set-clock seconds, history (last 400), played count, the primary deck's track code, curStyle, persona rotation, learned gainBias, crowd, arc pin, night motif, interlude flag. On load, a fresh snapshot (<24 h, non-empty history) reveals RESUME LAST NIGHT on the start overlay: `start()` restores the clock offset (night phases stay honest), history/persona/walk/bias, recomposes the interrupted track from its code (restarting at its top — mid-bar state is not restorable) and skips the prelude. START THE SET or closing the night properly clears the snapshot.

**Background playback + external review fixes (v1.184-v1.185).** v1.184: on iOS-family devices (LITE) the master routes through a MediaStream into a hidden `<audio>` element instead of the WebAudio destination — the system treats the page as media playback, so audio survives screen-off, with a Media Session lock-screen card (title/artist follow the live deck, play/pause wired) and `navigator.audioSession.type="playback"`; the scheduler lookahead widens 0.14 s -> 2.4 s while `document.hidden`, and a visibilitychange handler re-arms context/element cleanly. v1.185 (external review, all verified before fixing): unTap now disconnects `imcOut` (was `master` — every recording leaked a live ScriptProcessor) with isolated try/catch per teardown; Opus recording pushes chunks through a closure so the final `dataavailable` after `stop()` lands (short recordings were 0 bytes) and picks a supported mime (`webm;codecs=opus` -> `webm` -> `mp4`), naming the file `.m4a` and logging AAC on Safari; recording is refused during offline renders; favorites rendering HTML-escapes all imported fields (stored-XSS via crafted favorites JSON closed); the five canvases size through `sizeCv` (assign-on-change only — no per-frame backing-store reallocation); the MIDI clock is a due-tick pump woken by both its own setTimeout and the worker-driven transport tick, so background tabs keep hardware clocked (catch-up capped at one beat); the resume snapshot moved from the rAF loop to a real 10 s interval (rAF pauses when hidden); segment-recording duration math fixed for 24-bit stereo (x6 not x4); SEC_COLORS gained prelude/interlude/re-entry/verse/chorus/middle8/jam plus a fallback; the dead 16-bit WAV encoder was removed and stale comments corrected. Note: the deployed file is now `index.html` in Desktop/AI/DJ.

**Batch renders + WAV tags (v1.190-v1.195).** `?batch=N` (≤100, Chrome/Edge over http(s)): the start button becomes "choose folder & render"; the parent mints N fresh solo commissions (any style, own tempo band, energy ≤ eCap), renders each in a hidden iframe (`?edit=<code>&full=1&post=1` — natural arrangement via a symbolic pre-compose for exact length; `post` delivers the WAV to the parent via postMessage transfer instead of downloading), writes 24-bit WAVs into the picked directory plus `batch-manifest.csv` (file;code;artist;title;style;bpm;key;bars;seconds). Every rendered WAV (batch, single, set) carries RIFF LIST/INFO + an embedded ID3v2.3 chunk: TIT2/TPE1/TALB "The Endless Set"/TCON/TBPM/TKEY, the track code in COMM, and TCOM "The Endless Set by Jeroen van Zutphen" (RIFF size includes the chunks; byte-level parse verified). Hardening from live debugging: children post progress ("child up"/"rendering") and forward all errors incl. window.onerror to the parent (15 s fail-fast if a frame never starts — the file:// case); batch children skip the visual loop entirely and every canvas draw guards against zero-size (hidden iframes crashed drawImage); render starts are DEFERRED one task so the whole script evaluates first (a mid-evaluation start hit the MIDI const's TDZ inside tick — silent render death). The same deferral fixes the radio SINGLE, which shared the bug since v1.185.

**Judging a track (v1.312).** `scoreTrack` was one number for every style. It is three questions, each 0–1 and each able to say why: `validScore` — does the track obey the rules of ITS OWN style (four-floor kick where the profile says so, a hard bass rule, the energy cap, the tempo band, nothing needing repair); `intentScore` — does it realise THIS commission (the energy, key and tempo asked for, the identity mechanisms the style declares, weighted by the odds it declares them at, and a density appropriate to the energy); `fitScore` — does it belong HERE (Camelot distance, tempo gap, how many of six voices repeat the last record, whether the styles are neighbours on the graph, energy against the night phase). `arrangeScore` judges the performed shape separately: section count, whether the energy moves and comes back down, whether the peak is prepared, whether the lane masks change, whether sections are whole phrases — style-relative, so the `strip`, `tool` and `rolling` grammars are not marked down for having no arc. `judgeTrack` returns all four plus a weighted total; `scoreTrack` is the total, so the curation tiebreak reads the same but now knows what it is choosing for. Measured over 2,000 commissions: valid 1.000, intent 0.83, fit 0.75, arrangement 0.98. Shown in the song-definition panel and in the commission log.

**The performance planner (v1.313, completed v1.315).** `PLAN` states each lane once — the chord voicing for a stab under the bar's harmony (`PLAN.chord`, with rootless voicing and the `prog` voice-leading fold), the fitted bass note and its glide target (`PLAN.bass`, with the tonic-pedal exemption), the lead's note with the gear change (`PLAN.lead`) and the arp's note with its rest mask, accent contour and octave lift (`PLAN.arp`). Since v1.315 it also states the percussive side (`PLAN.drums`: kick, hats, open hats, clap, snare, handclap, ride, low tom, the three perc lanes, the percussion orchestra and the triplet grid, with the odd-cycle fold applied once), the pad's voicing (`PLAN.pad`) and the six side lanes (`PLAN.extras`: anthem, music box, drop riff, the three vocal melody lanes, the modular register). Playback, the MIDI export and the pattern grid all read it. Before that there were three readings of the same patterns: the export had drifted on all four pitched lanes, the export and the grid both lacked any notion of `oddL`, and the export silently dropped ten lanes — the pad on 42.8% of tracks, the low tom on 21.0%, the anthem on 1.3%. What the planner deliberately does NOT hold is performance: the turnaround kill, the cue answers, the fills, the phrase edits, the kit substitution, the foreground gut and the jam's open hat are not written into the track. Verified differentially — the real scheduler over 5,120 steps with every performance layer off, against the planner: 0 mismatches.

**Scheduling health (v1.312, acting since v1.316).** `PERF` records, for every tick, how far past its due time it started and how long it then held the main thread — a 4,096-sample reservoir, so the percentiles are real rather than decayed. `perfReport()` prints them; the SESSION panel shows p95 of each and turns amber when lateness passes the lookahead window. Measured over 200,000 ticks (~83 minutes of set) in the headless harness: tick p50 under 0.001 ms, p95 0.019 ms, p99 0.035 ms, worst 4.4 ms, nothing over 140 ms. Since v1.316 auto-ECO also trips on this: p95 lateness over the last ~10 s crossing 60% of the live lookahead window, which is pressure with the glitch still ahead of it. The old trigger &#8212; two 500 ms scheduler stalls inside a minute &#8212; only fired after the set had audibly glitched twice, and never at all on a machine that was merely struggling.

**The composition bench (v1.318).** `?test=1` opens a child page that runs the live engine on ONE track with no DJ around it: pick a style, generate, listen, generate again. It reuses the arrangement canvas, the song-definition panel, the 24-channel VU strip and both logs by marking them `data-bench` and hiding the rest; it forces FULL view (COMPACT sets `VIEW.arrangement` false) and draws the arrangement before playback starts. It is a child page rather than a mode on purpose: a mode would make four worlds to keep correct, where this needs exactly two gates in the live path &#8212; the same two that already say "one song, nothing follows" for the radio edit. Verified by 120,000 ticks with a bench track playing: 0 commissions, 0 watchdog rescues, 0 handovers.

**Style rules panel (v1.320).** The bench shows what the engine says the selected style IS, read at render time from the profile and the genre-keyed tables rather than written out anywhere. Grouped into identity, grid, harmony, low end, lanes, colour, voice and signatures, then the appetite tables &#8212; where an ABSENCE from `BRK_W`, `MOD_W` or `GEAR_W` is reported as the decision it is ("never &#8212; absent by choice: an opt-in register") and the four with a real default report what they fall through to. `FX_W` and `MOD_W` print as weights, not percentages. A bass pool of length one is labelled a hard rule; the scale is named as well as listed. The grouping is presentation only: any profile field the panel has not been taught about appears raw under "not yet grouped", and the suite asserts that every one of the 106 distinct fields across all 53 styles reaches the panel, so a style that gains a knob cannot quietly stop being described.

**Seeking, and why it needs more than a playhead (v1.319).** The bench's SECTION skip moves `d.step`, and three things then have to be repaired. Every long automation queued against the OLD timeline is still queued &#8212; filter arcs, drive builds, the low-band trade &#8212; and would fire against a bar that is never coming; `parkDeck`, factored out of `loadDeck` where the same cure has lived since v1.283, cancels and re-parks all of them. Whatever is already sounding keeps sounding, since a scheduled note cannot be reached into, so the deck fades out, the jump happens in the gap, and it fades back in on the new bar; the gap is one beat clamped to 0.25&#8211;0.6 s. And `transport.nextT` still points at the old timeline, so it is re-anchored past the gap. Tails longer than the gap are still heard fading under the new section &#8212; a seek is not a re-render.

**Low-end / saturation budget (v1.161).** The IMC sub shelf sits at +0.7 dB (was +1.5), the output soft-clip runs unity into its knee (was 1.1× drive) with +1.2 dB makeup (was +1.7) — the clip is a guard, not a color. Per-track master saturation draws from 0.55–1.1 × persona (was 0.9–1.4): clean tracks exist. Default bass fader 55%. The ears add a spectrum-measured low-band term (bins ≲130 Hz vs mids, up to +5 dB perceived) to the K-weighted reading, so sub-heavy tracks are trimmed down instead of pushed hotter — K-weighting's bass blind spot, compensated.

**Vinyl surface v2 + VIN channel (v1.175).** `makeCrackleBuffer` rebuilt as record surface rather than tape hiss: Poisson-timed dust ticks (~42 candidates/s, amplitudes ~r^3 skewed tiny, 24-sample damped impulses), density amplitude-modulated at 0.55 Hz (one revolution at 33 rpm) with per-channel phase (decorrelated stereo), ~0.45 pops/s (impulse + 70-120 Hz damped thump), air at 0.05; 8 s loop. The bed finally has a mixer channel: VINYL row (data-ch "vin", default 90%), METER tap, per-bar reassert in onBar (`base x lvl("vin")`, skipped for 2.5 s around a needle drop), and the fader applies at applyMfx, the VINYL-night toggle, and needle drops. Muting VIN silences all surface noise regardless of per-track patina or vinyl night.

**Lane guards (v1.280, knee made an argument in v1.316).** The pad and chord lanes end in a soft-clip backstop rather than a compressor: it does nothing below its knee, has no make-up, no attack, no release, and cannot be exceeded. The knee was a flat 0.7 of the ceiling &#8212; which starts bending the signal 3.1 dB below the number it enforces. On a transient lane that is character; on the pad it is the whole section, and measured, the pad lane's safety device was soft clipping continuously every bar (median pad 0.583 with one chord, 0.770 with the 15% legato overlap, against a knee at 0.595). The pad now asks for 0.92 of a 0.95 ceiling; the stabs keep 0.7. Separately, the ensemble's summed output no longer depends on the note count: `nrm` keeps the drive input constant per note, and a `sqrt(3/n)` factor in the envelope keeps the SUM constant too, closing a 5.2 dB spread between a two-note and a five-note voicing to 1.2 dB.

**Panels (v1.219).** The persona block's groove row reads from the LIVE track (swing, push, ghost range, lurch/drag/free timing) and refreshes at 2 Hz; it was static HTML with incorrect ghost values before. Song definition now also reports harmony plan and gear change, kick grid (incl. broken cuts), low tom, the field, groove contract counts, chord/hat couplings, turnaround odds, live jam, bass and deck rides, the anthem, folk leads and a signatures list.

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

## Since v1.400

The notes from v1.401 on, drawn from `CHANGELOG.md`; identifiers were checked against v1.459's code when they were written, and an entry says so where something was renamed or removed later.

**The boot order, the tempo and the edit render (v1.401/v1.403).** These arrived from another
Claude instance with `CHANGES-v1.403.md` and were verified rather than re-derived. The boot block
parses `?edit=` while the script is still being evaluated, and the TC8-aware `parseTrackCode` was
installed by `musicInstall()` on the last line of the file -- so every code this build writes came
back null, and the radio edit and every batch child did nothing at all. `musicInstallAudio()` and
`musicInstall()` moved above the boot block (since v1.406 they install no wrappers at all). `start()`
sets `transport.bpm` and `transport.targetBpm` from the first record; the transport had sat at 125
for resumed nights, edits and batch children alike. Found by running the page in real Chromium at
v1.403: the 16-bar quiet opening is skipped under `RENDER.edit` (the `RND()<.7` draw still happens,
so a seeded night is unchanged), because an edit's render length is computed from the record alone
and its last sixteen bars were being cut off; and `transport.nextT` is set at the end of `start()`,
not the top -- the graph, the decks and the first record are one 420 ms task in a real browser, so
the first three steps of every night were started in the past.

**A pasted code is input (v1.401).** `cueCodeTrack` reports a code that does not compose in the
DJ log ("that track code does not compose ... nothing was cued") instead of throwing, and the
sanitiser folds `personaIdx` and `producerIdx` out of a pasted code into range (modulo
`PERSONAS.length` and `PRODUCERS.length`), as it already folded the key. v1.405 closed the same hole
for style names (`ownKey`, below).

**Two costs that grew with the night (v1.401/v1.402).** A shelved record releases its resample
buffers (`tr._rs` and `tr._rsBusy` set to null, and the resampler checks they still exist before it
publishes a finished render) -- up to four rendered stereo buffers per record had stayed in the
catalogue for hours, 48 MB after a two-hour night. The LUFS history is a ring (`LUFS.ring`, a
`Float64Array(36000)`, about an hour, written at `LUFS.rw` and holding `LUFS.rn` entries), which
ended a `shift()` of 36,000 elements ten times a second and two `filter()` passes with a `log10` per
element twice a second.

**The harness's extractor ends the source with a newline (v1.404).** v1.401 left the script block
ending in a `//` line comment, and every suite concatenates the extracted source with its own code
(`eval(js+...)`), so the comment swallowed each suite's opening line and 37 of 40 suites died with
`SyntaxError: Unexpected token '}'` -- a syntax error in the harness, not in the app, which parses
fine. The fix belongs in the extractor, which newline-terminates the source, and the app is free to
end with a comment. Since v1.455 the one extractor is `app()` in `tests/lib/harness.js`, which holds
the source in memory and still appends the newline.

**Auto-ECO counts late ticks against the p95 bar (v1.404).** v1.401 rightly observed that a stall
once a second touches one tick in forty and never reaches a 95th percentile, and added a count of
late ticks -- but it counted every tick more than 5 ms late, which is a machine running comfortably
inside a 140 ms window: a set a steady 20 ms late had all 400 of its recent ticks counted and was
forced into ECO, losing the pad widener and the percussion room for no reason. `perfPressure()` now
counts the ticks among the last 400 of `PERF.late` that are later than `win*.6`, the same bar the
p95 rule uses, and trips on three of them once 200 have been measured: what differs between the two
rules is the statistic, not the threshold. `tests/q-scheduling-health.js` gained the case v1.401 was
written for, which had no test: one tick in forty 300 ms late and the rest at 2 ms, where p95
measures 2 ms and only the count can see the problem. Field-checked in Chromium at v1.408: p50, p95
and p99 all 0.0 ms over 4,261 ticks, with ECO staying off.

**`MIX0` is the markup's default (v1.404).** v1.401 added `MIX0`, "the levels the engine was voiced
at", so that an offline resample bakes default levels rather than live fader positions: `lvl(ch)`
returns `MIX0[ch]` while `globalThis.__rsBuild` is set (by `offlineBuild()` since v1.459), past both
the fader and the mute. It was copied from the `MIX` literal, which the comment above it has called
key-holding only since v1.283, and the two had drifted: the literal said bass `.55`, the markup
ships `60%`. Live that was invisible, because `syncMixFromFaders()` overwrites `MIX` at boot, so .60
is what always played. v1.404 fills `MIX0[ch]` inside `syncMixFromFaders` from `sl.defaultValue` --
the `value=` attribute, so a fader the user has already dragged cannot poison it -- and corrected
the literal to `.6`. No audio changed. `tests/ap-mixer-defaults.js` checks that the literal and the
markup name the same channels and agree on every default. It was a text-level check, because the
mock built no mixer markup and a DOM version would have passed on an empty query; since v1.455 it
builds the faders from the page's own `<input>` tags and asks the running mixer.

**Style names are own keys (v1.405).** `STYLES["constructor"]` answered with a function, the
sanitiser's truthiness test passed it, and the composer later called `.filter` on it: 12 of 3,000
fuzzed TC8 codes died there. The cause is the lookup, not the call site, so `ownKey(o,k)` (an
own-property test) guards the sanitiser's `sp.style` and `sp.mix.b` and every lookup in
`archetypeListFor` (`ARCHETYPES`, `STYLES`, `HYBRIDS`); ten specs carrying prototype names now
compose. The rule: a table indexed by a name from outside -- a pasted code, a URL parameter -- is
asked through `ownKey`. Since v1.433 `STYLES` is a Proxy over `MUSIC_KNOWLEDGE` and a prototype name
resolves to undefined anyway; `ownKey` stays at the call sites in case the facade is ever a plain
object again, and `tests/aq-v1405-fixes.js` asserts both.

**The open-hat spacing law runs in the writer (v1.405).** A corpus bar can place two open hats a
sixteenth apart. The invariant removed one and filed "open-hat spacing" in `violations`, which
becomes `tr.violations`, which `validScore` reads as damage: an idiomatic record scored as damaged,
12 of 900. The same law now runs where `ohSteps` is read from the corpus, each step compared against
the last one kept, so the surviving steps are identical and no audio moved; the invariant stays as a
backstop for any other writer. This is the second instance of the v1.397 class. The check in
`tests/aq-v1405-fixes.js` was nearly vacuous at first: it read `tr.oh`, which does not exist, and
passed on 0 records. `tr.ohSteps` finds 392 of 900, and reverting the writer fix in a copy turns the
check red at 12 of 900. The suite loads the corpus on purpose: without it the lane is drawn by
Euclid, which never produces adjacent hits.

**`deskLive()`: one answer for "the night is over" (v1.405).** CLOSE learned at v1.401 that the
night was over and nothing else did: a pasted code, a history replay, a favourite, FORCE and a
request all still composed onto a stopped transport and queued a record that could never load, with
no message. `deskLive(what)` returns false once `state.nightOver` is set (or there is no context)
and says so in the DJ log with a link to start a new night; `cueCodeTrack` (paste, replay,
favourite), the FORCE button and the request button ask it first. Clearing the request queue and
deleting a favourite still work, because they put nothing on the desk.

**The night's interlude is spent when it is heard (v1.405).** `state.interludeDone` was set while
planning, so a planned interlude that was shelved -- CLOSE, a request, any shelving -- took the
night's only palate cleanser with it. It is now set in `loadDeckBody` when a `tr.interlude` record
reaches a deck, and "one is already pending" is derived in `planCommission` from `state.queued` and
the decks rather than kept as a second flag, so nothing has to remember to clear it.

**Media is tracked from the request to the decode (v1.405).** `fetch()` resolves on the headers,
and `await res.arrayBuffer()` ran before `trackMedia`, so for the whole body download
`pendingMedia()` answered "nothing in flight" and an offline render hopped past -- the failure v1.311
fixed, one `await` earlier. `decodeTracked(res)` wraps the download and the decode in one tracked
promise. `DECODES`, which was incremented, decremented and never read, is gone (the comments that
explain it remain). The nested chord-performance render is tracked media too
(`trackMedia(oc.startRendering())` in the resampler), so an outer render's hop waits for it.

**The recorder is published only once it can record (v1.405).** `startSeg` published `rec`, with a
live tap already on the master, before awaiting the first file; if that threw, the button still read
"REC", every later call believed a recording was running, and the tap processed the master all night
into nothing. It now builds the recorder locally, awaits `segNewPart`, publishes `rec` on success and
tears the tap down on failure.

**During a blend the incoming deck ticks first (v1.405).** A blend is sized to end on the outgoing
record's last bar, so both completions land on the same step, and `tick()` always ran the decks in
the order `[0,1]`: with the outgoing on deck A its record ended first and `endTrack`'s safety path
finished the handover, which releases a held LOOP and parks the filters differently from
`applyXfade`. Strictly alternating handovers took turns between two behaviours. v1.401 made the log
honest -- "(outgoing ran out)" had been printed on 14 of 27 normal handovers, and now appears only
when the blend was not due (`state.blendLen`) -- and v1.405 made the behaviour the same either way:
while `state.inTransition` the order is `[1-state.primary,state.primary]`, so `applyXfade` reaches
the last bar first. v1.407's harness confirmed it independently: 0 of 27 handovers log "outgoing ran
out".

**The closer stops the machinery (v1.405).** `transport.running=false` only told the scheduler to
idle: the Worker metronome went on posting every 25 ms and the context went on running its graph and
analysers for as long as the page stayed open. `stopClock()` and `AC.suspend()` now run with it,
four seconds of music after the closer ends (in `endTrack`; under a render `RENDER.stopAt` stops the
transport on the render's own clock). At v1.405 the live delay was a timeout; since v1.459 it is
`atTime(NOW()+4,...)` on the audio clock.

**The LUFS ears do not run under a render (v1.405).** `meterLUFS()` returns at once while
`RENDER.on`. It is driven from `uiLoop`, a wall-clock animation frame, while a render's clock hops
in chunks, so it sampled the analysers at moments unrelated to the music -- and what it measures
feeds a gain, the auto-trim. A wall-clock measurement is the one thing a deterministic render cannot
reproduce. v1.409 named this as the change since v1.403 with exactly the right shape to explain the
review's render residuals.

**The four sample caches (v1.405).** They had three faults in common. Nothing de-duplicated work
in flight, so two decks asking for the same bed in the same bar both fetched and decoded, and the
name went into `order` twice; eviction was first-in-first-out, so the bed under the current record
was evicted by age while it was still being read; and the cap counted entries, while a stereo minute
of ambience is about 23 MB ("two beds" was anywhere between 4 MB and 200 MB). Now `once(key,make)`
caches the promise in `INFLIGHT`, `touch(order,name)` moves a hit to the back (LRU), and
`cacheAdd(cache,order,name,buf,capN,capB)` bounds by count (`CACHE_CAP`) and by bytes
(`CACHE_BYTES`, via `bufBytes`), whichever is reached first -- so a cache can only hold less than
before -- and never evicts the newest entry, or a buffer larger than the budget would be dropped on
arrival.

**Narration says what the spec decided (v1.405).** Three commission lines asserted things the
record never decided: a Markov bassline for every style, including the nineteen that replace it with
a written rule; a `Math.random()` coin flip for the motif quote, outside the seeded stream, so it did
not even agree with itself on a replay; and a fixed "+9 ms push, ghost notes 30-45" whatever the
style's swing band. They report the spec and the style now (`STYLES[style].bassRule`, `nightQuote`,
the swing band). Separately, `closingPlan` blamed the style band for what the tempo window did: when
the window sits above the outgoing tempo every closer fails on the window, and the log said "bending
dub techno 0 BPM past its band". It now says the window sits above the outgoing tempo. Behaviour is
unchanged in both.

**Escaping, per-bar caching and the page head (v1.405).** Sample filenames are escaped (`escH`)
into the DJ log at ten call sites, because `clog` and `djLog` both assign `innerHTML`. The two
per-bar foreground facts (`fgGut` walked the section list on every step) are worked out once a bar
into `d.barCache.fgC`, keyed by the bar and `state.fgContrast` so a CONTRAST flip still acts on the
next step; `sec` is deliberately left per-step, because the lines below it mutate it. Three of the
four places that cut the playing record short now invalidate the arrangement bitmap
(`arrCache.id=-1`), as FORCE already did. The page has an inline data-URI favicon (a `<link>` to a
path would 404 on every load of a single-file build), a description and a theme colour.

**Review claims that did not survive checking (v1.405).** The external review of v1.403
(`endless-set-remaining-issues-v1403.md`) was verified claim by claim before anything changed. Of
the six symbols it reported as dead, `degs` and `beats` are live locals in several functions --
deleting on that list would have broken the file -- and `scoreTrack` is asserted by
`tests/p-judging.js`: dead in the app, alive as an API contract. `DORIAN`, `mkDeg` and an unused
`interlude` binding were real and are gone (`tests/aq-v1405-fixes.js` checks). The accessibility
counts were off (97 static controls, not 52, of which 92 carry only a `title`, not 48; 27 font-size
rules under 10 px, not 42), though every structural point held. Item 2.8 was deferred: the planned
conversion touched about 45 read sites, and a partial one truncates a blend silently (done
differently at v1.407, below).

**The music layer is part of the engine (v1.406).** Seven functions in `musicInstall`, eight in
`musicInstallAudio` and two in `musicInstallUI` were reassigned at load, each captured in an `old*`
closure -- the ordering that killed `?edit=` at v1.401. The genuinely two-stage ones are now pairs of
hoisted declarations: `composeTrack`/`composeTrackCore`, `composeSketched`/`composeSketchedCore`,
`coordinateBarMutations`/`coordinateBarMutationsCore`, `scheduleDeckStep`/`scheduleDeckStepCore`,
and `parseTrackCode`/`parseTrackCodeCore`, so the legacy result is stamped `musicVersion` 0 from one
place. Twelve more, from `trackCode` and `exportMidi` to `chordHit` and `resamplePerformance`, gained
a preamble. `musicInstall()` now only registers (`PLAN.frame`, `PLAN.trace`,
`musicInstallDispatch()`); `musicInstallAudio()` is empty and kept because the file and the tests
call it. `benchShow` stays a wrapper on purpose: it closes over a panel element `musicInstallUI`
creates. A hand copy of the scheduler wrapper rebuilt a truncated `playBass` call on the phrase
pickup with the wrong bus and arity; diffing the two copies before deleting the old one caught it.
`tests/as-music-layer-folded.js` checks that the installs reassign nothing and that a musical record
survives compose, TC8, parse and recompose -- the round trip that was silently returning null.

**An interlude is not a record of its style (v1.406).** The beatless palate cleanser borrows a
style for its harmony and sound world, but a contract says what a record of that style must never
stop being, and a 52-bar beatless section cannot hold rominimal's "extended form" or hypnotic
techno's "long phrase pace". Over 10,080 records six styles failed 48 of 48 interludes and filter
house 21 of 48, and nothing else failed -- the shape of a category error, not a bug.
`styleContractActive(tGenre,spec)` is false for `spec.interlude`; the style profile still applies in
full. Separately, pop ambient declares `beatless:true` and its own re-entry brought a kick in at bar
40: under `S.beatless` the interlude's re-entry comes back on percussion, bass and chords instead.

**Bands are leased (v1.406).** Every isolator gesture wrote its band's gain directly, so two could
own a band at once: a `loCut` immediately before the pre-drop bass cut gave eight bars with no low
end, and `bandWatch` then reported a fault on a healthy record about a collision it had caused
itself. `bandLease(d,band,owner,until)` records ownership in `BAND_LEASE[d.i]` and refuses a band
another owner holds unexpired; `bandHeld(d,band)` reads it. A refused gesture stands down -- not by
returning, which in the body of `onBar` would also skip the transition planning and the
commissioning trigger below it -- and a gesture that needs two bands takes both leases or neither.
`bandWatch` treats a held band as not stuck, while a band killed by a bug holds no lease and still
walks the twelve-second counter. Transitions are deliberately not lease-holders: they own everything
by definition, and `bandWatch` already stands down while one runs.

**Item 3.1 measured and declined: centred panners stay (v1.406).** `tests/ar-node-census.js`
counts what one record allocates while it plays: 146 nodes a second, dominated by gain, oscillator,
filter and buffer -- one envelope and one source per note, which is the synthesis itself. Panners
are 7.9% of that and only 4% of them sit anywhere near centre, so skipping them saves 0.32% of node
construction. It is not gain-neutral either: a mono source through a StereoPanner at pan 0 leaves at
0.707 per channel by spec, while the same source connected straight to a stereo bus is up-mixed at
unity, 3 dB louder unless the 0.707 is folded into the voice's own gain. And a shared per-lane
panner is not sample-exact: `setValueAtTime` on a shared node re-pans whatever is still ringing
through it. The census stays as a tripwire on the node rate, not as an optimisation.

**Paint and storage costs (v1.406).** Canvas widths come from a `ResizeObserver` (`cvRO` into the
`CVW` WeakMap, read by `cvW(cv)`) instead of three `clientWidth` reads a frame, each a forced
synchronous layout right after the paint loop has written text and styles. `drawArc` redraws at most
four times a second, or at once on a new bar: its future curve moves 0.0003 of a minute per frame.
The x2 canvas backing store is deliberately kept -- it is a supersample and the drawing code's fixed
pixel sizes are tuned against it, so `devicePixelRatio` would be a visual change, not a free one.
The set history moved to its own key, `endless-night-hist`, written by `saveHistory(force)` only
when it grows: it was up to 400 entries, each with its own track code, through `JSON.stringify` and
a synchronous `localStorage` write six times a minute, for a list that changes once every four
minutes. A night saved by an earlier build still resumes (`snap.history` is read as a fallback).

**Long renders ask, Lab exports are seen (v1.406).** A render over 30 minutes states its cost
before it starts -- about 21 MB a minute of render buffer plus 16 MB a minute of WAV parts, roughly
2.2 GB for the hour -- and asks rather than capping, because the ceiling is the machine's, not the
app's. `musicStatus` mirrors the Music Lab status into the DJ log whenever its own panel is not on
screen, failures included (mirrored, not moved). A performed export raises the scheduler's
look-ahead from 140 ms to 900 ms for its duration through `state.heavyTask` (cleared in a
`finally`), as a commission does, because it boots a second copy of the page in a same-thread
iframe.

**The quick recorder converts as it goes (v1.406).** `startQuick` converts each 4096-frame block to
24-bit (`i24interleave`) as it arrives instead of converting the whole capture when STOP is pressed
-- on a twenty-minute take that was one synchronous pass over 200 million samples on the main
thread, at the moment a recording can least afford a stall -- and holds 24-bit bytes rather than
32-bit floats. v1.406 also inferred lost blocks from gaps in `playbackTime`; superseded in v1.408:
that detector was wrong, and loss is now measured as frames against audio time (below).

**The recorder tap runs on the audio thread (v1.407).** `RECORD_TAP_PROCESSOR` is an
`AudioWorkletProcessor` source string, loaded from a blob URL by `recordTapReady(ctx)` (one promise
per context in `RECORD_TAP_CTX`) and registered as `endless-record-tap-1407`. It buffers to 4096
frames before posting, because the render quantum is 128 and posting every quantum would be about
344 messages a second, and it transfers the buffers rather than copying them. `mkTapBest()` returns
the worklet tap, or the unchanged ScriptProcessor tap (`mkTap()`) where the worklet will not load,
and the quick recorder says so in the log; both recorders set `t.onblock(l,r)`, so which thread
delivered a block is the tap's business. Built without a browser at v1.407; v1.408 found the premise
does not reproduce -- a busy main thread queues ScriptProcessor blocks rather than dropping them --
so the worklet is a robustness improvement (no main-thread dependency, and ScriptProcessor is
deprecated), not a rescue from ongoing data loss.

**A cut belongs to the deck, not the composition (v1.407).** CLOSE, FORCE, a request and a pasted
code brought the handover forward by writing `totalBars` on the composition -- the object the
catalogue holds, the crate draws from and the arrangement bitmap caches -- so a record cut to 49
bars read as a 49-bar record for the rest of the night. `d.cutBar` holds the cut (cleared by
`loadDeckBody`, and by JAM, since a jam does not end), and `endBars(tr)` returns
`Math.min(tr.totalBars,d.cutBar)`, finding the deck through `cutDeck(tr)` because a record sits on
at most one deck -- so all eleven read sites keep their signatures. The measurement was most of the
work: an unattended night never reaches any of the four sites, all user actions, so the harness cues
a code every seven minutes, and it is seeded, since `RND` defaults to `Math.random` (one run gave 33
tracks, the next 36). With the drums-only bridge excluded by name (it rewrites its own fresh
sections, which is construction): 2 records of 39 carried a false length before, 0 after (30 tracks,
27 handovers). `tests/au-cut-not-composition.js` asserts both halves: no composition carries a cut,
and every handover still completes through `applyXfade`, not `endTrack`'s safety path.

**Tap loss is frames against audio time (v1.408).** Driven in Chromium 141 with the main thread
blocked solid for three seconds, the ScriptProcessor tap still delivered every block -- 442,368
frames against an audio clock expecting 442,624 -- while the v1.406 `playbackTime` detector
announced 2.97 seconds dropped. It queues; it does not discard. `tapNote(t,frames)` now accumulates
frames and audio time, and `tapReport(t)` reports a shortfall only beyond three 4096-frame blocks
(the partial last block, and the first block's frames before any time has elapsed); both taps
report silence under a load of 250 ms blocked in every 400. A warning that cries wolf is worse than
none. `recordTapReady(null)` returns false instead of throwing. `tests/at-tap-loss.js` checks the
arithmetic, that the `playbackTime` detector is gone, and the worklet's buffering, transfer and
flush.

**The render residual and the global `RND` (v1.408; corrected v1.409).** Section 0 of the review
concluded that two renders issuing byte-identical instructions produce different audio, so the
fault is in what the engine makes of them. The hole: `node.buffer = someBuffer` is not a scheduling
call, an AudioParam write or a buffer fill, so it is in no fingerprint. Four identical chord hits
into a fresh OfflineAudioContext gave 1,198 byte-identical instructions and 88,094 of 96,000 samples
differing (worst -21.7 dBFS); with the global `RND` seeded first, -142.6 dBFS. `nb()` picks one of
eight `NOISE_BANK` buffers with the global `RND`, and nine more voice functions draw it for pan, LFO
rates, sample offsets and tuning error, so one extra draw shifts every choice after it. Not fixed
then, deliberately: both remedies change what every existing track code replays as, which was
Jeroen's call. Corrected in v1.409: the experiment called `chordHit` directly, while a scheduled note
goes through `scheduleDeckStep`, which seeds the stream per step -- a true fact about unseeded buffer
selection, and no evidence that it happens in a render. `RENDER-DETERMINISM-v1408-NOTES.md` has the
write-up; read its correction first.

**A healthy machine, measured (v1.408).** Driven in a real Chromium 141 over HTTP with the corpus
present: no page errors; scheduler lateness p50, p95 and p99 all 0.0 ms over 4,261 ticks, ECO
staying off; the bus guards report "4 linked lookahead", so the worklet limiter is live rather than
the fallback compressor; the band lease had taken `gLow` and `gHigh` on deck 0; `audioReport()`
showed 9,792 nodes made against 1,885 still held and 5,997 chains swept (the v1.370 sweeper); and
the resume offer was read from the separated history key. A reference for what a working set looks
like.

**Every step draws from its own seeded stream (v1.409).** For a record without `.music`,
`scheduleDeckStep` re-seeds the global `RND` from `(t.seed^Math.imul(d.step+1,0x9E3779B1))>>>0` and
restores it in a `finally`, which the music path (`mulberry32(t.seed^musicHash('event:'+d.step))`)
already did; `onBar` runs inside the step, so the DJ's gesture and commission draws are covered too.
Measured in the page, 24 of 24 records carry `.music`, so this is inert for every record this build
composes and closes a real gap only for legacy `musicVersion` 0 records replayed from a TC7-or-earlier
code. (The comment above `scheduleDeckStep` still calls it "the fix for the render blocker"; the
measurement says it is not.) Probed on v1.409 and clean to within float noise: the graph under
identical instructions (-142.6 dBFS), the resampled chord performance in its deferred `setTimeout`
(-138.5 dBFS), the sample shuffle bag (`keyRnd(dir,n,cycle,i)` since v1.311) and the vox pick
(`mulberry32(seed^0x7C3)`). No audible render residual was reproduced; the candidate with the right
shape is v1.405's LUFS ears. The settling test, two `?edit=` renders of one code byte-compared, is
written up in `RENDER-DETERMINISM-v1408-NOTES.md`.

**The bass is measured through the planner (v1.410).** `tests/av-bass-integration.js` is the
baseline for the bass work, written before the music was touched. A first pass compared `b.p` -- the
raw degree the Markov walk writes -- with the chord and reported 28.3% of notes off-chord, which was
meaningless: the pitch that sounds is `PLAN.bass(tr,b,harmFor(...)).p`, and `PLAN.bass` has snapped
strong notes (on a beat, held two steps or more, or accented) to chord tones since v1.285. The suite
goes through the planner, the path playback and the MIDI export both use, against the chord voiced
rooted, because the chords drop their root exactly when the bass states it. Both metrics carry a
control: shifting every degree by three raises strong-off-chord from 17.5% to 30.8%, and removing
every downbeat note drives the anchor and on-beat rates to 0.0%; a weaker first control (degree 0
forced onto step 0) is recorded in the suite so nobody re-writes it. Caveat from v1.411: the harmony
metric is not yet trustworthy, because `harmNote` only guarantees scale membership on the home chord
-- a C under C minor voiced D-Eb-G is correct and counts as a clash.

**Why the default bass rule could not anchor (v1.410).** The baseline, 360 records over all 53
styles (16,944 notes, 2,848 bars): 29.4% of bars state the root on a downbeat and 93.2% anywhere;
17.7% of strong notes are off-chord. Per rule, the written rules anchor -- `dembow`, `roller` and
`ebm` state the root on a beat in about nine bars in ten -- while the default `markov` rule, which 34
of the 53 styles take, manages 16.5%. The cause is one line: the candidate list `cand` filters out
every `kickSet` step, which on a four-floor grid deletes every downbeat, so the writer was unable to
anchor, not reluctant. `psylock` at 0% / 0% / 0% is correct and must stay (the psytrance kick-bass
lock never plays on the beat), which is what the per-rule table is for. `trance` (36.4%) and `motif`
(34.0%) were the worst on strong notes off-chord, against `markov`'s 22.4% -- largely the voicing
artefact described above.

**The anchor licence (v1.411).** The law stays: a default-rule note on step 0 is removed and filed
as "bass off the one". What was missing was a licence granted on purpose -- `analord` and `ebm`
escaped only because `analordOdds`/`accentOdds` draw a `bassRule`, which puts them outside the
law's `!bassRuleX` condition. `ANCHOR_ODDS` reads the declared character: `rootPedal`, `root`,
`monotone` .9; `root-fifth` .85; `octave` .75; `walking` .7; `rolling`, `answering` .12; x0.6 at
energy <= 3, because a warm-up should not thump. `anchorOK` places one short root on step 0 before
the kick gate, so it may coincide with the kick (law L5 is about two sustained low voices, not the
downbeat), at a velocity a little under a kick-free note. Over 360 records: bars stating the root on
a downbeat 29.4% -> 65.3%, `markov` 16.5% -> 69.8%, every written rule unchanged. A licensed anchor
is a grant, so the law files nothing for it (0 violations in 600 records; law L4). `BASS_CHAR` and
the `bassChar` derivation moved above the writer -- read below it they would have been a TDZ crash,
the v1.372 class -- after a check that the move alone was behaviour-neutral. `BASS_CHAR` is
module-scope since v1.428; `bassChar` is still derived in `composeTrackRaw`.

**Exempt lanes spend budget (v1.411).** Two lanes are deliberately un-strippable: minimal 909's
ride, because its contract requires the ride/click micro-variation (`rideExempt`), and percussion 2
when the groove contract owns it (`prc2Exempt`). The budget arithmetic counted only the entries on
the strip list, so each exemption quietly raised the ceiling by one: a `budget:4` minimal 909 record
shipped six lanes (snare, lead, tom, ride, prc3, prc2). Exempt lanes are now counted
(`extra=strip.length+exempt-S.budget`), so they cost a slot instead of adding one. Found by
`tests/r-planner-and-streams.js` at 1 record in 226, and pre-existing: the anchor licence moved the
stream and dealt the hand.

**Properties are searched for; pins are re-baselined (v1.411).** `tests/ak-framing-not-breakdown.js`
pinned seed 2132118796 and asserted it was on a `breakShift` plan, which stopped being true the
moment anything upstream changed how many numbers were drawn. The property belongs to the plan, so
the suite now searches for a record on the plan and says so if it finds none, rather than passing
on an empty search. `tests/al-lead-has-a-home.js` pinned two record names as evidence that the lead
repair draws nothing: a pin doing its job, re-baselined with the reason recorded rather than
loosened. Such pins are order-dependent inside one process (composed standalone, the first record
reports a different chord count than after 135 earlier composes) -- know that before trusting a name
pin as a determinism test. v1.412 moved the name pins into `tests/ax-stream-fingerprint.js`.

**The calm line (v1.412, by request).** "For techno related styles the bassline can be much less
nervous, except of course acid house." The calm/frantic split was keyed on the model, `is303` -- the
right exemption, the wrong classifier: over 1,060 records hard techno wrote 8.9 notes a bar, 75% of
them one sixteenth long and 45% on an odd sixteenth, against acid's 11.3 / 89% / 51%. `calm` is now
true for the declared characters `root`, `rootPedal` and `monotone` unless `is303`, which still
overrides it (acid's own character is `root`); `S.bassDensity` still overrules everything. At v1.412
calm meant density x0.68, odd-sixteenth weight 0.7 -> 0.42, `leanHome` .55 instead of .35, and a
two-step note 70% of the time instead of 55%: hard techno's calm records 8.9 -> 4.8 notes a bar,
dub techno 6.0 -> 4.5, acid 11.3 -> 11.3. Hard techno still reads 6.7 overall because
`accentOdds:.2` gives one record in five the `ebm` 16th-note accent rule -- a taste call, left
alone. Superseded in v1.417: the two flat multipliers emptied lines that were already sparse, and
calm became a reshaping plus a compressor (`CALM_MAX`); `leanHome` and the two-step odds remain.

**`tests/aw-bass-nervousness.js`, and a style that does not exist (v1.412).** The control is the
point: acid and big room techno both declare `BASS_CHAR` `root` and differ only in the `is303`
exemption, so if the mechanism works they come out sharply different -- measured 10.8 against 4.7
notes a bar and 4.5 against 2.4 pitch classes. A first version asked for `"techno"`, which is not in
the roster: the sanitiser nulled the name, the composer picked at random, that bucket measured 53
random styles and the control passed for the wrong reason. Each bucket now asserts
`ownKey(STYLES,style)` first. The same trap was walked into again at v1.417.

**The stream fingerprint (v1.412).** Three suites pinned record names as evidence that a fix had
not disturbed the seeded stream, and v1.411 and v1.412 each needed a re-baseline in
`al-lead-has-a-home`, `ai-perc2` and `ak-framing-not-breakdown` (one flipped back to a value it had
left a version earlier). `tests/ax-stream-fingerprint.js` digests 200 composed records to one figure
against `BASELINE`, with a `LOG` of which version moved it and why. It is expected to go red when the
composer is deliberately changed -- that is its job, and the log turns "the output moved" into a
history -- and it is not a determinism test. Baseline `923a5d5c-136f4e93` at v1.412, then
`44d99c98-1497c114` (v1.413), `4ef9177c-1516dd8a` (v1.417), `2ff3c860-160e753b` (v1.420) and
`dfbf16f0-1ad2ce90` (v1.422); its scope was widened at v1.422 and v1.423 (below). What stayed in
each old suite is the property that was never a pin: in `ai-perc2`, that one spec composed twice
gives percussion 2 the same colour. Removing the pins cut a `must(` opener and left its continuation
dangling, and a parse check passed because it parsed the file, not the eval'd template; the suite
caught it.

**The sub gets a character (v1.413).** v1.411 had blamed the bass patch's 27 independent `r()`
draws for incoherent corners; measuring which fields each generator reads said the opposite. `sub`
(41.8% of records) read one, `subTrim`; `bassgtr`, `m1` and `latex` none; only `moog`, `motif` and
`reese`, 26% between them, had a patch space at all, so 54.2% of records carried a fixed or
near-fixed bass sound. Measure which fields a generator consumes before designing a patch for it.
`SUB_CHAR` holds four joint states, attack, envelope, harmonic layer and drive moving together:
`deep` (14 ms, plateau 88%, triangle x0.85, no drive, 144 Hz), `round` (8 ms, 72%, triangle, .25,
213 Hz), `plucked` (3 ms, falling to 38% of peak, triangle x1.3, .15, 318 Hz), `driven` (10 ms, 90%,
sawtooth x0.72, .6, 245 Hz). `voice.bass.subChar` is drawn from `SUB_POOL[bassChar]`, and a `deep`
pick on a `kickDrive` style becomes `driven` 60% of the time; with the v1.413 pools monotone leaned
deep 42%, root driven 34%, octave plucked 47%, root-fifth round 48% (realigned at v1.422). `latex`,
`bassgtr` and `m1` stay fixed: identity sounds. Since v1.459 the sub voice is `bassSub`, reached
through `playBass` and `bassModels`.

**The sub's fundamental is never coloured (v1.413).** Drive and brightness act on the harmonic
layer only; the sine fundamental is never distorted and never filtered, which is how a sub chain is
built. The law is structural rather than asserted: the sine's only edge is into the envelope gain,
and the harmonic oscillator feeds its own gain, which feeds the waveshaper (where the character
carries drive) and the lowpass before the envelope. `tests/ay-sub-character.js` checks it by walking
the edges the call adds. Two bugs on the way: rewriting the branch dropped `o2.connect(g2)`, which
would have shipped the sub sine-only with the whole drive and brightness chain fed by silence; and
the test named a local `names`, shadowing the mock's node-id-to-kind map, so two of the three law
checks passed on an empty set. The third failed, which is the only reason either was noticed.

**Sub characters measured, and a trim that did not last (v1.414; reverted v1.415).** One note per
character into a 0.9 s OfflineAudioContext at 48 kHz (midi 36, `v=.28`, `subTrim` 1), in Chromium on
the served page: the four are audibly different -- `driven` carries 8.6x `deep`'s upper-partial
(h2+h3) energy, and `plucked` stays above half level until 90 ms against 273-304 ms for the others.
That closed v1.413's open question. The same measurement found `plucked` 6.9 dB down on RMS with its
peak matched, and nothing downstream sees it: the per-track auto-gain `loud+=bass.length*.05` counts
notes, not characters, and the live ears correct at most 3 dB, need about six seconds of clean solo
readings, learn one bias for all four characters and do not run under a render. A first trim (`lvl`
1.22, `hold` .34) closed the gap to 4.3 dB by peaking 1.9 dB over the loudest sibling; a sweep showed
`lvl` buys RMS one-for-one against peak, while `hold` buys it for 0.23 dB of peak and saturates near
.50. Shipped `lvl` 1.12, `hold` .46, `pluck` .62 -> .52: RMS spread 6.9 -> 4.1 dB, peak spread 3.27
-> 2.61 dB. Reverted in v1.415: at record level the trim bought 0.3 to 0.45 dB.

**Measure at the scale of the claim (v1.415).** v1.414's trim was reverted after Jeroen asked "so
the volume was ok?". `musicRenderJob` renders a real record through the real chain: four bars from
bar 32, the same record and baked `gainTrim` per row, `subChar` forced. `deep` against untrimmed
`plucked` was 1.88 dB apart on big room techno, 1.92 on deep minimal, 1.60 on tech house, and the
trim bought 0.45, 0.43 and 0.28 dB -- inaudible, and inside the 3 dB the live ears already correct --
for 1.2 dB of low-end peak headroom, the one thing the limiter fights, and 0.12 of `hold`, 34% of the
decay that makes a pluck a pluck. `lvl` is gone from all four `SUB_CHAR` rows and from `playBass`;
`plucked` is back to `hold` .34 / `pluck` .62. A plucked bass 1.5 dB under a sustained one in the mix
is what "different sound" means. `tests/ay-sub-character.js` guards the absence, with the
record-level table in the file: no character carries a `lvl`, and a `lvl` of 4 writes the same gains
while a `tri` change does not (behavioural since v1.456, when the v1.415 text probe broke on
`playBass` becoming the level plan's wrapper). The fourth error of its kind, after the v1.406
tap-loss detector, the v1.408 render-blocker location and the review's Chromium conclusion: a note
said 6.9 dB, a record said 1.7 dB.

**Item B measured and declined: no general kick-relative highpass (v1.416).** The plan item was to
generalise the kick-relative highpass, which only fires for split low ends. The census over 900
records confirms the premise -- 722 (80.2%) carry no bass highpass at all, in 426 (47.3%) the kick's
fundamental sits at or above the bass register, kick `f1` spans 40-65 Hz and the bass register 26-87
Hz -- but not that separating them is an improvement. Through `musicRenderJob` (four bars, full
chain, `t.lowEnd.hp` overridden on the track snapshot, master bus, 4th-order 120 Hz band) five of five
records were quieter at matched peak, by 0.37 to 3.31 dB, hard techno's fully sustained `sub` (the
worst collision the engine composes) by 1.78. The bass's sustained low energy is what fills between
the kick transients; remove it and the low band is kick alone, a higher crest factor by definition.
So the cut buys +1.7 to +3.1 dB of low-band crest and pays in loudness at close to 1:1, and a gentler
45 Hz cut on the worst record gave -0.82 for +0.92. No sweet spot: a tilt, not a fix. Which a
listener prefers is a mix decision, left to Jeroen. The second declined item, after 3.1.

**Who owns the bottom (v1.416).** The measurement makes the existing policy correct rather than
incomplete: it routes the trade on the time relationship between bass and kick. `musicLowEnd(t)`
classifies each record from written durations and kick overlap as `logdrum`, `sustained`, `offbeat`
or `shared`, and sets `t.lowEnd.hp`: a split low end (`voice.bass.split`) cuts the bass proper out of
the sub lane's way (`musicClamp(Math.max(kickHz*1.6,subHz*.85),65,120)`); the `sub` and `log` models
are never cut, because the bass is the low end; `sustained`, the one case that fights in time as well
as frequency, takes `musicClamp(kickHz*1.6,55,95)`; `shared` and `offbeat` are interleaved in time
and need no split in frequency. `tests/az-low-end-ownership.js` asserts each branch against a bucket
and asserts every bucket non-empty first, because a rule checked against an empty set passes on
nothing. Both negative controls were run: removing the `sub`/`log` exemption (exactly item B) and
shifting the sustained cut by 10 Hz each turn their assertion red. An assertion written as `must(...,
true, ...)` was deleted -- a sentence wearing a tick. (One such line survives in
`tests/aw-bass-nervousness.js`: "acid and big room techno both declare root".)

**Calm is a compressor, not an attenuator (v1.417).** A listener report, "I hear no bass where the
bass should be playing", on seed 2079713932 (deep minimal, 124 BPM, camelot 8, energy 4), whose whole
bassline was one note, `{s:0, p:33, l:2}`, while the arrangement had made the bass the record's
motif. The first cause was v1.412's flat multipliers, right for hard techno at 8.9 notes a bar and
wrong for anything already sparse: density `(.28+4*.05)*.72*.65 = 0.2246` over the twelve non-kick
steps gave 1.43 expected notes and a 20.8% chance that the gate writes nothing, against 2.61 and 4.9%
without them -- a 4.2x regression, and the anchor then makes an empty line read as one note. Calm now
has two separable parts: a shape (`wRaw` moves weight off the odd sixteenths onto the offbeat
eighths, renormalised by `shapeNorm` to the same total, so no notes are lost) and a compressor
(`calmPull`, applied only when the expected line `expNat` exceeds `CALM_MAX`, 4.2 notes a bar).
v1.412's intent survived and improved on the metric that mattered: hard techno 8.9 -> 7.8 notes a
bar with 45% -> 34% on odd sixteenths; acid 11.3 -> 11.5 at 51%, still nervous.

**The bassline floor (v1.417).** The writer is a gate over independent steps, so some bars come up
empty whatever the yield. Censused at v1.416 over 1,500 records: 5 with no bass note at all, 43 with
one, 105 with two (10.2%), and 3.5% of all records at two or fewer while the bass was the motif;
`monotone` worst at 22.0%. `bassFloor` fills a line to three notes -- two for a style declaring
`bassDensity` <= .45, scaled to cycle length on odd cycles -- preferring the offbeat eighths, then
the other even steps, then the odd sixteenths, each tier shuffled from the record's own stream so
floored records are not identifiable by their positions, and never step 0, which the anchor owns.
After: no record with zero or one note, two or fewer 153 (10.2%) -> 23 (1.53%), none of them while
the bass is the motif; `monotone` 4.48 notes a bar / 22.0% -> 5.13 / 2.6%. The reported record reads
`0@33/l2, 6@33/l2, 14@33/l1`. The 23 still at two are intended: an odd cycle, or `bassDensity` <=
.45 (pop ambient .25; raster .42 via its contract -- reading raster's base .5 from `STYLES` made six
records look unexplained). `tests/ba-bass-line-exists.js` pins the guarantee, the reported seed and
the nervousness profile, with controls: thin buckets non-empty, `monotone` present, the floor firing
(149 records sit exactly on it), every style name present in `STYLES`. Since v1.427 a declared
skeleton outranks the floor.

**Chord and bass fader defaults (v1.418/v1.419/v1.421, by request).** Chords `68` -> `61` (v1.418,
-0.94 dB; an exact 10% is .612, which an integer slider cannot hold), `61` -> `55` (v1.419, -0.90 dB)
and `55` -> `50` (v1.421, -0.83 dB): -2.67 dB in all, because successive "10% lower" steps compound
on amplitude rather than adding in decibels -- ask how many dB, not how many more steps. v1.421 also
took the bass `60` -> `63` (+0.42 dB), so it sits 2.01 dB above the chords where at v1.418 it sat
1.09 dB below. Every value changed on both sides, the fader markup and the `MIX` literal, and
`tests/ap-mixer-defaults.js` confirmed all 24 channels agree (25 since the FX channel, v1.458). The
PERC 2 row's label read `62%` against its markup default `47` until v1.424 -- the v1.404 class,
caught by reading the row, not by a test. The chord default has moved again since (`value="37.5"`,
`MIX.chd` .375, v1.445), and that row's label still reads `50%`.

**The hold pass: length from the gap (v1.420).** Second report on the same record: "There is a bass
sound, but it's far too short to be really heard." The default rule had never written a note longer
than two sixteenths -- over 7,724 written notes, max `l` 2, mean 1.39, 4,761 single sixteenths; only
`roller` and `dembow` ever held -- so `monotone`, "states a note and holds it", had no way to hold:
242 / 242 / 121 ms in a 1,935 ms bar through a `plucked` sub. `holdPass` sets each note's `l` to the
gap to its successor times `frac`, rounded, between 1 and the gap, with `frac` from the declared
character: `rootPedal` .90, `monotone` .75, `root` and `walking` .70, `root-fifth` .55, `answering`
.50, `octave` .45, `rolling` .30 (`BASS_HOLD`, module-scope since v1.422; `BASS_HOLD_DEFAULT` .60).
`bDur` already multiplies by .92, leaving a release window. `is303` and every written `bassRuleX`
are untouched, and no `rb()` draw is added or removed, so positions and pitches are bit-identical.
The reported record: `0@l5, 6@l6, 14@l2`, 556 / 668 / 223 ms, sounding 31% -> 81% of the bar. Longer
notes reclassify records in `musicLowEnd` (`sustained` 27% -> 48%; 26% now take a cut), and at
matched peak the net was positive: +0.66 dB on the reported record, +0.23 on hard techno `moog`
despite a new 73 Hz highpass, +0.86 on drum & bass `reese` -- as v1.416 predicted.

**Where a bass pass goes (v1.420).** A floor is a repair: it goes after the writers and after the
law, before `pubBass()`. Written straight after the bass writer, v1.417's floor did not hold -- the
law deletes an unlicensed note on step 0, so a line just filled to three came back at two (six
records). A length depends on positions: it goes after the last thing that moves one. The hold pass
sat first beside the floor, but the archetype lane-avoidance pass, 1,700 lines later, moves bass
notes by one step (off a vox chop, onto a chord step), and five records of 2,992 default-rule notes
shipped a note overlapping its successor; the giveaway was one record holding both `l3`, which only
the hold pass writes, and raw writer values (`l1`). It now runs directly after the archetype pass and
still ahead of `musicLowEnd`, which derives occupancy and the kick relationship from those lengths.

**`tr.bassRule` is provenance (v1.420).** The track publishes the rule its bassline was actually
written under (`bassRule: bassRuleX||null`), and tests attribute lines from it. Reading
`STYLES[genre].bassRule` is wrong twice over: `bassRuleX` is also drawn from
`analordOdds`/`accentOdds`, and the resolved spec can inherit a `bassRule` from a producer, persona
or archetype overlay the base table never shows. That misattribution had made v1.420's five
overlapping records look like written-rule records the pass had correctly declined -- a tidy story
that would have let a real defect ship; the same class as reading raster's base `bassDensity` while
its contract overrides it. The written rules overlap on purpose (`roller` 33.3% of its notes, worst
excess 6 steps; `groove` 15.1%; `dembow` 7.4%; `log` 1.0%; the 303's articulation 3.7%), so
`tests/ba-bass-line-exists.js` asserts the no-overlap guarantee only over the lines the hold pass
owns, with that measurement recorded beside it. `tests/z-how-it-works.js` checks the field.

**A sub that holds never plucks (v1.422).** v1.421's fader request came with a reason, "the type of
sound (fast attack, low decay) makes it hard to hear", that described the `plucked` sub the reported
record drew. At that record's longest note (668 ms, midi 33, v .78), time above half peak: `deep`
686 ms, `round` 612, `driven` 687, `plucked` 175 -- 0.26 of the note, 6.6 dB down on RMS. v1.420 had
given the root-centred characters long notes while `SUB_POOL` could still hand them the envelope that
discards the length (one draw in seven for `monotone`); flagged at v1.421, decided at v1.422. The
rule: a character whose hold fraction is .65 or more never draws `plucked` -- `rootPedal`,
`monotone`, `root`, `walking`. Below the line it stays, because a short envelope is the point
(`root-fifth`, `answering`, `octave`, `rolling`), and `octave` still leans plucked, right for garage
and drum & bass. Over 1,500 records: 0 of 320 holding records carry a plucked sub, against 49.0% of
`octave` and 31.7% of `root-fifth`. The fractions moved out of the writer to module scope as
`BASS_HOLD`, beside `SUB_POOL`, so `tests/ay-sub-character.js` enforces the pairing against the
numbers rather than a list of names, and re-checks each pool's identity.

**The fingerprint's blind spot (v1.422).** After the pool change `tests/ax-stream-fingerprint.js`
stayed green, which it should not have: the digest covered `voice.bass.model` but never `subChar`.
`SUB_POOL` is indexed by one draw, so changing what a pool yields alters the record without altering
the draw count and nothing downstream shifts; v1.413 had turned the suite red only because adding the
draw moved the stream. A tripwire that notices only changes that disturb the RNG is not watching
what it claims to. The digest gained `subChar`, `bassChar` and `bassRule`, proved by control: with
the v1.421 pools the widened digest reads `4a09ed34-163749c4`, with the v1.422 pools
`dfbf16f0-1ad2ce90`. Superseded in v1.423 by the whole-record digest.

**The fingerprint digests the whole record (v1.423).** Measured at v1.422: of 129 track fields that
vary between records the digest read twelve, and of sixteen voice lanes one, `bass` -- a boundary
nobody had chosen. The rule is inverted: digest every field and justify each exclusion by
measurement. The exclusion test recomposes the same spec three times; over 140 fields exactly one
moves, `id`, a monotonic counter (1623 | 1624 | 1625), so `EXCLUDE` holds only `id`. Coverage went 12
-> 140 fields, 3.88 MB hashed per run. The control re-runs on every invocation and is two-sided --
every drifting field must be excluded and every exclusion must drift, since an exclusion that does
not drift hides signal -- plus a negative control that the exclusion is load-bearing. `stable()`
sorts keys at every level, so reordering a literal cannot move the fingerprint, and constant fields
are digested anyway. The first proof was wrong: `BASS_HOLD.monotone` .75 -> .76 did not move it,
because rounding `gap*.75` and `gap*.76` gives the same integer for every small gap -- a genuine
no-op; .75 -> .40 moves `ce559a9b-3a34e744` to `23615a22-79d6e1f7` and back on restore. What remains
is correct scope: playback-only constants (`SUB_CHAR.deep.hold`) are not on the track, and their
instrument is the offline render measurement.

**The backtick lint (v1.423).** Every suite evaluates the app inside a template literal --
`eval(js+...)` with a backtick-quoted body -- so a stray backtick anywhere in that template,
including a comment, closes it early and the file dies with `SyntaxError: missing ) after argument
list` and a stack pointing at the eval line. That happened five times in one session (writing
`lvl`, `hold`, `sustained` and `id` in prose, and once more). `tests/run-all.js` now finds each
suite's eval template before a single test runs and reports any bare backtick by file and line,
then exits. Escaped backticks are legal and used on purpose (`u-deck-audio-exports`), so the lint
strips escapes first -- its own first version flagged those, and a lint that cries wolf gets
ignored. Both directions were controlled: a planted bare backtick is caught, a planted escaped one
is not. The v1.412 lesson is the same: a parse check of the file never sees the code inside the
template.

**Item C: m1's envelope follows the grid (v1.424).** The scheduler computes a note as
`b.l*stepDur*.92`, so a model whose envelope is a fraction of `dur` tracks tempo and note length for
free; eleven of the twelve already did. Measured in Chromium on a 668 ms note, as the fraction of
the note each model stays above half its peak: wub 1.22, glide 1.07, sub 1.03, reese .88, motif .85,
bassgtr .79, moog .75, 303 .73, latex .67, m1 .32, log .11, psy .05. `m1` used `Math.min(dur*.5,.18)`,
`Math.min(dur,.34)` and a hard `o.stop(t+.4)` -- about a third of a second whatever the grid said,
inaudible past 307 ms, harmless while every note was a sixteenth or two and a direct contradiction
of the hold pass; 4.7% of the catalogue. Now relative but still short: above half at 89 / 152 / 334
ms for notes of 145 / 290 / 668 ms, under moog. `log` and `psy` stay absolute on purpose: a log drum
is a drum, and psytrance's 100 ms blip is the idiom. The stream fingerprint correctly did not move:
this is playback, not composition. The m1 voice lives in `bassM1` since v1.459.

**Item D measured and declined: no chord-register-relative cutoff (v1.424).** Both halves of the
premise fail. The registers do not collide: over 669 records with chords, the gap from the bass's
top note to the chord voicing's lowest is a median of 14 semitones (p5 7, p25 12), and zero records
have a chord at or below the bass top. And the bass does not reach the chord band: with the cutoff
opened to 7 kHz so each model's own filter decides, energy in 150-350 Hz (chord fundamentals 98-294
Hz, median 185) is `sub` 0.0%, `m1` 0.1%, `wub` 0.5%, `glide` 0.8%, `bassgtr` 1.2%, `motif` 3.3%,
`moog` 4.9%, `reese` 8.2%, `latex` 14.7% -- about 2% catalogue-weighted and zero for the sub, 41.2%
of all records; 85-100% of every model's energy sits in 30-120 Hz. The third item declined on
measurement, after 3.1 and B, and for B's reason: the collision the premise assumed is not in the
audio. `tests/bb-bass-envelope-follows-the-grid.js` keeps the register half asserted.

**The mock keeps AudioParam times (v1.424).** The node mock discarded the time argument of every
AudioParam call (`setValueAtTime(v){o.value=v;}`), which is why every envelope question in this
project had needed a real browser. `tests/bb-bass-envelope-follows-the-grid.js` installs a `mkParam`
that records each call's time and every stop time, and checks item C offline: every model's envelope
end moves when the note gets longer (x3.3-3.7 on a 4x note), `m1` is one of them and still shorter
than moog, and `log`/`psy` stay at x1.0 -- after two controls, that the probe sees a scheduled
envelope for all twelve models and that the times are not the default zero. The shared mock in
`tests/lib/harness.js` (v1.455) still drops the time; a suite that needs times replaces
`global.mkParam`, as this one does.

**Source probes assert presence only (v1.424).** The grid-relative claim in
`tests/z-how-it-works.js` first asserted that `Math.min(dur,.34)` was gone from the m1 branch, then
that `o.stop(t+.4)` was, and failed both times -- because the comment above the code quotes the old
values as the reason it changed. This codebase documents its own history in its comments on purpose,
so a source probe cannot tell code from prose and may only assert what is there; absence is a
behavioural question. The claim was rewritten presence-only with a negative control (red when m1
loses its dur-relative envelope), and is now the behavioural `gridEnv` probe. v1.415's text probe on
`playBass` met the same end at v1.456.

**The how-it-works panel, audited (v1.424/v1.425).** The bass section of `#howModal` was one
paragraph ending "sub and moog lines are written calm, the 303 restless", untrue since v1.411.
v1.424 made it four: the twelve models; the declared characters and the four passes that read that
one table (anchor licence, calm shape, note count, hold fraction); the two floors and why the
note-count floor sits after the bass law; the four sub characters and the pool rule -- with nine new
entries in `tests/z-how-it-works.js`'s mechanism list, so each paragraph is checked against the
engine. Asked whether the panel had been updated, the honest answer was "the part I happened to be
in", so v1.425 audited all of it against everything since v1.404 and filled three gaps: who owns the
bottom (the low-end relationship deciding duck depth, recovery and the highpass, with the v1.416
numbers), the band lease and the recorder's worklet tap. 38.8k -> 40.6k characters, 81 paragraphs,
14 sections; the mechanism list reached 48, and renaming `bandLease` or `RECORD_TAP_PROCESSOR` turns
its claim red. Editing that list by line index had duplicated a comment block and silently deleted
the `tr.bassRule` claim (45 -> 44); the count printed on every run caught it.

**The LHL measure and the T12 distinctness suite (v1.426).** No engine change:
`tests/bc-bassline-distinctness.js` turns "all the basslines sound the same" into a number that can
move, from Fable's research hand-off (`bassline-rules-handoff.md`, sections 7.1 and 7.2), and
records where it stood before any change, because afterwards the baseline could not be
reconstructed. `lhl()` is the hand-off's syncopation measure verbatim. The suite first reproduces
the thirteen reference scores the hand-off publishes (all thirteen match) and checks that they
spread (8 distinct scores across the 13); if either fails it exits without reporting the rest. A
pair of styles is indistinguishable when their 16-bin onset histograms are within L1 0.5 AND fewer
than three of the ten `FEAT` features differ by more than one pooled standard deviation. Baseline:
52 styles, 1,326 pairs, 223 indistinguishable (16.8%), the worst at L1 0.078 with zero features
differing, and only 13.6% of pairs are declared neighbours. The cause was structural: every style
without a written `bassRule` (942 of 1,500 records) had exactly one rhythm generator. The assertion
is a ceiling, not a pass mark (`CEILING`, 18% at v1.426, 6.0 since v1.428), lowered as the default
rule gains skeletons and moved only with a line in the suite's log; a control asserts the test can
still fail. T12 is a proxy -- the hand-off's listening checklist is the real test.

**No derived features in T12 (v1.426, measured and removed).** The first version carried an eleventh
feature, `holdShare` = total gate / 16, which is exactly `gate x onsets / 16`. Any pair differing on
both got a third "independent" difference for free: it moved the rate from 16.8% to 12.6% and
changed nothing about the music, and it was caught only because the suite disagreed with a figure
already reported. That is the standing gaming risk in T12 -- a pair passes on three features
differing, so adding features always improves the score, and derived ones are free. The rule, in the
comment above `FEAT`: a feature must not be computable from the others, and adding one is a change
to the metric that needs a log line, exactly like moving the ceiling. `holdShare` no longer exists
in the suite except in that comment.

**The bassline hand-off, item by item (v1.426).** The rule-by-rule audit is
`bassline-rules-audit-v1425.md`: twelve of the hand-off's eighteen rules partial, three with no
concept in the engine at all (R3 skeletons, R4 anticipation, the `fused` low end), and R5/R6 already
satisfied by the v1.411 anchor licence and the v1.420 hold pass. Taken up in this range: R3 as
authored and derived skeletons (v1.427, v1.428), R7 articulation (v1.429), R13 slides (v1.430) and
R11, no third on the downbeat (v1.432); R9's register window was declined on arithmetic (v1.432) and
the sub's own register then fixed (v1.434). R4 and the fused low end are not taken up between v1.426
and v1.445.

**Authored rhythm skeletons (v1.427).** `BASS_SKEL` gives the five styles of the mutually
indistinguishable minimal/techno cluster (all monotone, all four-floor on 0/4/8/12, four on the
identical sub/sub/sub/moog pool) a ladder in both density and syncopation: ambient techno 1 onset
(LHL 3), dub techno 2 (5), deep minimal 3 (6), minimal 909 4 (7), hypnotic techno 5 (9-10). Strings
are onsets only, 16 characters of `x` or `.`; length stays the v1.420 hold pass's. `survive` is the
chance a skeleton onset is kept, `add` the chance any other legal step gains one, rising with
energy. `composeTrackRaw` uses it as `skUse`, never for an odd cycle, a style whose `bassRule`
writes the line, or a 303. Four of the five sit only on the offbeat eighths 2, 6, 10 and 14 -- the
only even non-kick steps -- so the v1.412 calm principle holds (a draft with odd steps turned
`aw-bass-nervousness` red at 33%); hypnotic techno, needing five onsets, is the one declared
exception. T12 16.8% -> 15.5%, the cluster's ten internal pairs 10-of-10 -> 0-of-10, ceiling 18% ->
16.5%. The suite asserts the declared ladder and the realised one (onsets 2.0 to 6.2, note length
6.94 to 2.08). Opt-in for five styles was superseded at v1.428. The LHL column in the comment above
`BASS_SKEL` (4/5/7/7/9-11) is stale; the strings score 3/5/6/7/9-10.

**A declared skeleton outranks the persona motif quote (v1.427).** The motif quote pushes the
producer's four-step signature cell (`MOTIF`) on about 55% of tracks, before the skeleton. On the
first attempt, styles declaring one onset realised 4.4 and the intended 1-2-3-4-5 ladder compressed
to 4.0-6.6: the quote was a second rhythm generator, the fault skeletons exist to fix. So `useMotif`
requires `!skDecl`; the `r()` draw still happens, so the stream did not move for the other styles.
That change alone took the cluster's internal failures from 6-of-10 to 0-of-10. Consequence for the
current code: `skDecl` asks `bassSkelFor`, which since v1.428 returns a skeleton for every one of
the 53 styles, so the quote no longer fires on any record.

**The bassline floor is a sounding fraction (v1.427/v1.428/v1.431).** `tests/ba-bass-line-exists.js`
(v1.417) asserted that no record ships a single note -- right while a lone note was two sixteenths,
sounding 0.13 of the bar, the reported record. v1.420 made length a fraction of the gap, so the
sounding fraction now lands near the character's hold fraction regardless of count: at v1.427
one-note records sounded 0.75 of their bar, records with three or more 0.69 median. So the floor is
a sounding fraction of 0.20 (count reported, not asserted), and the monotone thin rate is asserted
at zero once the itemised `raster` records (contract density .42) are excluded. v1.428 added that
the hold pass delivers what `BASS_HOLD` declares per character (monotone .79/.75, walking .79/.70,
root .75/.70, root-fifth .63/.55, octave .59/.45, answering .56/.50, rolling .47/.30), replacing a
flat 0.30 per-record floor that failed `rolling` (declared .30: a trance offbeat is a pluck). v1.431
found the rolling and walking rows agreeing by coincidence -- the hold pass is guarded `!bassRuleX
&& !is303` and every rolling and walking style declares a `bassRule` -- so the comparison now runs
only over records with no rule, no 303 and no odd cycle.

**Derived skeletons for every other style (v1.428).** By Jeroen's decision -- generate as a floor,
hand-author over it style by style -- `bassSkelFor(name)` returns the authored `BASS_SKEL` entry
when one exists and otherwise derives a set from what the style already declares: `BASS_CHAR` (guard
rails in `SKEL_ONSETS`, an LHL band in `SKEL_LHL`, and whether odd sixteenths are allowed,
`SKEL_EVEN_FIRST`), `bassDensity` (the count, `round(4.0*bassDensity)`) and `fourFloor` (the steps
the kick owns). It is seeded from an FNV hash of the style name through `mulberry32`, so every
record of a style gets the same set; results are cached in `SKEL_GEN` and marked `derived:true`. An
even-first character takes at most n-1 offbeat eighths and spends its last onset on an odd sixteenth
chosen by its name (25% odd at four onsets; thirty-two shapes instead of one). Why: the v1.427
failure graph was one connected component of 42 styles with 191 edges, and all sixteen worst
offenders were on the shared gate. T12 15.5% -> 4.4%, ceiling 16.5% -> 6%. `BASS_CHAR` was lifted to
module scope beside `BASS_HOLD`, `BASS_SKEL` and `SUB_POOL`. A test must ask `bassSkelFor`, not read
`BASS_SKEL` (the authored table only): reading the table, `ba-bass-line-exists` said "no skeleton"
for forty styles -- the same mistake as reading `STYLES[genre].bassRule` instead of `tr.bassRule`.

**The derived count is the gate's own yield (v1.428, two calibrations declined).** Two versions were
measured and thrown away before the formula. Ranges from intuition made the house styles sparser
than the gate had (tech house 6.2 notes a bar down to 4.3) and turned `aw-bass-nervousness` red;
ranges from the pooled per-character mean over-corrected (hard techno raised to 7.0 from its own 5.4
using `root`'s 7.17 -- a character average is not a style). The gate's expected yield is computable
instead: the sum over the twelve non-kick steps of `min(1, density*w)` is 4.0 x `bassDensity`,
checked against the engine for fourteen styles. Hence `round(4.0*bassDensity)`, with `SKEL_ONSETS`
demoted to guard rails that only prevent absurdity. The aim is to move where a style's notes fall,
not how many it gets.

**T12 cannot see two styles sharing a rhythm (v1.428).** The first derived generator gave hard
techno, festival EDM and soul house the literally identical skeleton -- a four-floor bar has four
even non-kick steps, so an even-first character asking for four onsets had one possible shape -- and
all three pairs PASSED T12, because its onset histogram is pooled over records and those styles
differ on pitch features. So `tests/bc-bassline-distinctness.js` also asserts directly, over every
style the engine composes, that no two styles share a skeleton set: 53 distinct sets over 53 styles,
5 authored and 48 derived. That check is stricter and cheaper than the whole metric, and it is the
reason not to read 4.4% as a grade.

**Bass accents change the timbre (v1.429).** Before, only the 303 branch read `vc.acc` and the
scheduler set it only inside its own 303 branch, so eleven of twelve models could not accent at all;
1.6% of default-rule onsets carried one. Each property now has one owner. The writer, `accPass`
(inside the `!bassRuleX && !is303` block of `composeTrackRaw`), decides which notes are accented and
raises their velocity x1.18 -- level is a note property. The scheduler passes `acc` and `slide` to
every non-303 model, the 303 path unchanged. The model turns accent and velocity into filter
movement on the eight models with a colour filter -- timbre is a voice property -- in `bassModels`
(wrapped by `playBass` since v1.456): `artVel` leaves a typical velocity (.70) where the model put
the filter (quietest x0.70, loudest x1.30), an accent is x1.5, and `artF` is 1 for the 303, which
keeps its own system. The count is a share of the line per character (`ACC_SHARE`; one to three,
none on a line under three notes, never step 0, weak steps entered twice): a flat one-to-three had
accented 40.3% of notes on lines averaging 3.3 onsets. After: 22.3% of onsets, 92% of records, 1.00
a bar, 60% on weak steps (the gap to the hand-off's 65% is arithmetic, not bias).
`tests/bb-bass-envelope-follows-the-grid.js` asserts per model that an accent opens the colour
filter (x1.5) and velocity alone moves it (x1.43).

**Slides only where the voice can glide (v1.430).** About 1% of onsets on the default and derived
lines carried a slide, and the `sub` -- 41% of the catalogue (616 records of 1,500) -- ignored `gf`
entirely, so a slide written for it was automation into the void. `BASS_GLIDE` is now inspectable
data (sub, latex, bassgtr, glide, log, moog, motif, psy, reese, 303) and `slidePass` consults it
before marking anything; `wub` (an LFO-modulated pitch a glide would fight) and `m1` (a percussive
organ stab) are excluded for those reasons. The sub was taught portamento: both layers slide
together over 70 ms, each keeping its own octave shift (now in `bassSub`). The hand-off's rules
kept: adjacent onsets only (within four steps), never to the same pitch, odds per character in
`SLIDE_ODDS` (rolling 0: a pluck does not bend), raised into an octave note (its `slideIntoOctave`,
x2.4) or an accented one (x1.5). Measured: 7.0% of onsets, on 23.7% of records; 54% of slides land
on an octave note, 36% on an accented one. `tests/bb-bass-envelope-follows-the-grid.js` holds three
invariants exactly -- 0 slides for a voice outside `BASS_GLIDE`, 0 spanning more than four steps, 0
to the same pitch -- and that the sub schedules more automation with a slide than without (10 events
against 6; equal before v1.430).

**Which bass-character keys are live (v1.431).** The dead-knob scan was turned on the six tables
keyed by `BASS_CHAR` value (`BASS_HOLD`, `SUB_POOL`, `ACC_SHARE`, `SLIDE_ODDS`, `SKEL_ONSETS`,
`SKEL_LHL`). Three keys are never read by the writer passes: `rolling` (136 records; trance,
uplifting trance and psytrance all declare a `bassRule`), `walking` (180 records; all four walking
styles declare `bassRule: "groove"`, which already slides on 57.7% of its onsets -- the 0% walking
slide rate seen at v1.430 was an artefact of filtering to the default lines) and `rootPedal`
(declared by no style; its entries are reserved, not live). `tests/ay-sub-character.js` lists them
in `UNREACHED` with a tripwire that goes red if a style adopts one without a rule, so the note
cannot quietly go stale.

**No plausible non-styles in a lookup table (v1.431).** That tripwire's first version failed for a
better reason: `BASS_CHAR` carried eight keys naming styles the engine cannot compose -- deep house,
disco house, french house, soulful house, big beat, breaks, techno, industrial. The lookup is by
style name, so all eight were dead; they are removed, and the stream fingerprint stayed at
`87391252-511c0375`, the proof they were never read. `techno` was the dangerous one: it looks like a
style, the sanitiser nulls it, and twice in this project a test asked the composer for it and
measured fifty-three random styles while believing it had measured techno, once passing for the
wrong reason. `tests/ay-sub-character.js` asserts that every `BASS_CHAR` key names a real style and
that every one of the 53 styles declares a character (none falls back to the default).

**No third on the downbeat (v1.432).** Item R11. 24 records of 2,339 put a third (interval 3 or 4
above the root) on step 0, the note the ear takes as the harmony's foundation; the v1.411 anchor
always writes the root, so these arrived by other routes. `thirdFix`, right after the writer passes
in `composeTrackRaw`, moves the PITCH to the root (the upper root if the note sat an octave or more
up) and clears a slide into it, rather than deleting the note, which would re-open the "bass off the
one" question the v1.411 licence settled. Step 0 only, every rule and every model: no written rule
intends a third there either. After: 0 thirds on step 0 and 91.6% of step-0 notes the root, asserted
in `tests/ba-bass-line-exists.js`.

**R9's register window, declined on arithmetic (v1.432; corrected v1.434).** The hand-off asks for
the tonic fundamental inside 40-55 Hz. That window spans 5.51 semitones and twelve keys span 12, so
at most 6 of 12 keys fit whatever the base -- and the engine already had exactly 6, the "49.9%
compliance" the audit had recorded as a shortfall. Its octave rule applied literally moves only C
and C# up an octave (65.4 and 69.3 Hz), making C the highest-rooted key; both layouts span 1.89:1,
ours centred at 44.9 Hz against its 50.4. And `rootMidi` 24 is pinned by key correctness, not
register taste: it was 26 until v1.143, when every track sounded two semitones above its printed
key. The arithmetic stands; the conclusion that nothing needed doing did not -- v1.434 found the
`sub` model sounding its sine an octave below the written root, which this decision had not
measured. A trap recorded on the way: the assertion's regex `/let rootMidi=24\+NOTE_IDX/` matched
nothing inside the eval'd template literal, which consumes the backslash first; it became an
`indexOf`, and since v1.455 the check asks composed records instead of the source.

**The MUSIC_KNOWLEDGE registry (v1.433).** An external refactor, reviewed and its collateral
repaired. `MUSIC_KNOWLEDGE` is built once: `styles[name] = {name, profile, contract, composition,
motion, appetite}`, folded from `STYLE_PROFILE_DATA`, `STYLE_CONTRACT_DATA` (renamed from
`STYLE_CONTRACTS`), `STYLE_COMPOSITION_DATA`, `STYLE_MOTION_DATA` and `STYLE_APPETITE_DATA` (the
appetite tables `BRK_W` .. `TURN_W`, no longer globals), plus `producers` and `djs`. A style can no
longer exist in one parallel table and not another. `STYLES` and `PRODUCTION_DNA` survive as Proxy
facades whose `get` trap reads the registry (for `STYLES`, `MUSIC_KNOWLEDGE.styles[key]?.profile`),
with `has`, `ownKeys`, `getOwnPropertyDescriptor` and `set`, so `in` and `Object.keys` (53) answer
correctly. That closed the v1.405 prototype-pollution hazard structurally: `STYLES['constructor']`
is `undefined`, which `tests/aq-v1405-fixes.js` now asserts (inverted from demonstrating the hazard,
with a control that a real style still resolves); `ownKey` stays, since the call sites use it.
Facade cost, measured: 65 ns a read, 7.5x the direct path, against 1.1 ms per composed record. The
renamed globals made two suites crash rather than fail; they were repointed, and
`tests/z-how-it-works.js` asserts the fold itself (a contracted style resolves the same contract
both ways; a registry entry carries all five facets).

**Log calls in the empty-catch rule (v1.433; superseded v1.459).** The refactor added two catch
bodies that only log -- a `djLog(...)` call and a console call chosen by a ternary -- and
`tests/ah-guards-report.js` flagged both as wrapping real work, because its pattern allowed only a
body starting `console.warn(`. A log that cannot report its own failure is the case the v1.392 rule
already calls legitimate, so `onlyWarn` was widened narrowly: a log call (`console.warn/log/error`,
`djLog`, `clog`, or the ternary form) at the start of the body. Since v1.459 the suite is stricter
-- no catch may be empty at all (`hush` for an expected failure, `swallowed` otherwise) -- so the
classification is still computed but no longer decides the result.

**The refactor did not change the music (v1.433, resolved).** v1.433 moved the stream fingerprint
(`9dd2bd58-bdad73df` -> `de626cc2-4be7b34a`), which a compatibility facade should not do, and with
no v1.432 copy to diff, the reason was recorded as unknown rather than invented. Resolved from a
v1.430 file (v1.431 moved nothing; v1.432 made one known composer change): the same 120 records
composed in both and compared field by field. `rules` is new on every record (a frozen copy of the
style's resolved profile, read through `musicTrackRecipe`); `music.rules` differs on 120 of 120 (an
identifier such as `rr2-02f9ce79c59e4177`); `bass` on 2 (a downbeat third moved to the root, 51->47
and 38->35 -- v1.432's own fix); `theme` on 1 (it quotes the bass). Every other field, all 140, is
identical. A whole-record digest counts name tags: `tests/ax-stream-fingerprint.js` digests every
field but `id`, its log now says so, and the baseline stood, since the record did change. A lesson
from the first review: two "regressions" taken from changelog figures (bass mean 6.45 -> 5.93,
one-note records 0 -> 5) were v1.427/v1.428's own deliberate changes -- check which version recorded
a number before using it as a baseline.

**The sub's sine has a 40 Hz floor (v1.434).** Listener report, deep minimal in A minor (seed
1271408905): "the bass is almost not sounding". The `sub` model played its sine an octave below the
written note unconditionally; written roots run C1-B1 (32.7-61.7 Hz), so the sine ran 16.4-30.9 Hz,
and over 494 sub records 89% sounded their fundamental below 30 Hz, 99% below 40 -- below what
laptops, most headphones and many PAs reproduce. `sub` is 41% of the catalogue. Rule: the sine takes
the lowest octave of the written pitch at or above 40 Hz (an octave down where that stays audible,
the written note otherwise, an octave up where the written note is itself under 40 Hz), the floor
the chord sub-octave already had; the portamento follows the same octave. Lifted are the roots under
40 Hz, C1 to D#1 (32.7-38.9 Hz) -- the changelog says C and C#, but D1 and D#1 are under 40 too --
which is why the span tops out at 78 Hz. After: 0 of 2,407 sub notes below 40 Hz, span 41-78 Hz.
v1.434 kept the harmonic layer an octave above the sine; v1.435 reverted that part. The code is in
`bassSub` (out of `bassModels` since v1.459), and `tests/ay-sub-character.js` asserts at the
oscillator, for every written pitch 24-47 and every character, a sine never below 40 Hz nor at or
above 80. Playback only; not verified by ear or by spectrum, and the balance against the kick will
have shifted.

**The sub's harmonic stays on the written note (v1.435).** Second report, deep minimal in A (seed
1277581328): "the bass misses a lot of oomph". v1.434 had moved the harmonic layer up with the sine,
so an A1 went from 27.5 + 55 Hz to 55 + 110 Hz and the body of the bass left the sub region. The
other candidate, the `sustained` duck (-7.7 dB on every kick, back in 194 ms, which v1.420's longer
notes had spread from 27% to 48% of records), was ruled out with a control already in the app: PUMP
changed nothing, after checking that the slider sets `state.pumpAmt`, which `duckSettings` reads. So
the harmonic returns to the written note and moves up only where that note is under 40 Hz; where the
sine also lands on it the two are in unison, octave-jumped notes keep the original layout, the
harmonic is never below the sine, and its lowpass stays relative to its own pitch. The reported
record sounds 55 Hz in both layers, asserted in `tests/ay-sub-character.js`. The lesson: fixing one
property of a voice by moving the voice moves every other property with it. Left open as a design
point: a `sub` is exempt from the low-end highpass because it is the low end, yet takes the deepest
duck.

**A lifted bass keeps its sub (v1.436).** Report, deep minimal (seed 1824616431): "the bass part is
an octave too high". The bass was the record's idea and the theme developed it by octave, so for
bars 48-63 and 96-111 every note of its moog line played twelve semitones up, the saw dominated at
110-165 Hz, and the record had no bass. Over 600 records 22% develop their bass by octave, lifting
about 27% of their bass bars, and the split low end's own sub layer stood aside on a lifted note
(`&&!oct`). Now a lifted note -- the theme's octave develop or a cue's octave answer -- also plays
`playSubLayer` at its unlifted pitch: the lift is heard in the colour and the bass function stays.
`playSubLayer` takes the v1.434 40 Hz floor. Exempt: `sub`, whose own sine already stays in the
unlifted register, and the 303, where an octave-lifted acid line is the idiom (not exercised: no
lifting 303 record turned up in 400). `tests/bd-lifted-bass-keeps-its-sub.js` plays the reported
record through the real scheduler: 96 of 96 lifted notes carry the sub, none is added where nothing
lifted, none is under 40 Hz, a lifting sub-model record gets no second sine. Noted then and not
changed: the moog, motif and reese sines also sat an octave under the played note (27.5 Hz on an A1)
-- `subUnder()` floored them at v1.441.

**The boot self-check checks determinism, not change (v1.437).** The load-time harness the v1.433
refactor brought (`musicScheduleRecipeRegression`, off the critical path) composes each of the 53
cases in `MUSIC_RECIPE_REGRESSION_CORPUS` twice and compares the rules fingerprint and the record
hash. No case carries an expected value, so it proves consistency only, yet it reported "Resolved
recipe regression: 53/53 passed", which reads as "nothing changed since last time".
`musicRecipeRegressionReport` now says "Recipe determinism: 53/53 compose identically twice" (with
"this checks consistency, not change: cross-version change is the test suite's fingerprint"), and
its DJ-log warning speaks of determinism cases. The corpus cycled 118/124/130/140/172 BPM regardless
of style, so 42 of 53 cases asked for a tempo outside their style's band (acid at 172 against
126-132); `musicRegressionSpec` clamps each into its band and leaves the authored specs as written
(0 of 53 outside, 53 of 53 pass). Deliberately NOT done: storing expected values in the live app (a
case still accepts `expected`/`expectedRecord`). Every intended change to the music would put a
warning in front of the listener until someone updated 53 hashes by hand; change detection belongs
in `tests/ax-stream-fingerprint.js`, with its written log.

**The harmonic floor (v1.438).** By request: no record without a melodic or harmonic part besides
the bass. 16.8% of records (109 of 650) had no chords, pad, arp, lead, riff, vocal hook, anthem,
mantra, boxed melody, modular line or drop riff -- mostly jersey club, raster, minimal 909, gqom and
EBM -- and the cause was the style's own chord roll (`chdProb`) sitting the chords out with nothing
drawn in their place, not the voice budget (18 of the 109). Near the end of `composeTrackRaw` such a
record gets its chord lane in its own style's language: a stab rhythm from the style's `stabs` table
(the skank where the style skanks), the record's voicing, register and harmony plan. Its draws come
from a side stream (`seed^0x4A11C0DE`), so records that already had harmony are unchanged apart from
the new `harmFloor` label. A lead counts only if the form can host it (the v1.397 validator test, on
the same sections); interludes are exempt; chords are not on the budget's strip list, so sparse
styles stay inside their budget. After: 0 of 650. `tests/be-every-song-has-harmony.js`.

**A style may declare its chord quality (v1.438).** `chordQuality:"minor"` in a style's
`STYLE_PROFILE_DATA` entry (deep minimal, the only one) makes the harmonic planner drop every
major-quality chord from the swing, breakdown-shift, loop and progression pools and skip the
raised-dominant licence; a pool left empty falls back to the static plan, the tonic minor, rather
than to a major chord. It filters rather than re-voices -- a diatonic major chord forced minor would
carry a note outside the style's scale -- and the draws are unchanged in number, so other styles are
untouched. Before: 1,952 of 26,112 chord bars major (the Dorian IV and the bIII) on 61 of 204
records. After: 0, with 54 records still moving between minor chords.
`tests/be-every-song-has-harmony.js` asserts it; `tests/ak-framing-not-breakdown.js` now searches
the styles that can still borrow a major chord.

**The pause button follows the engine (v1.438).** Its label was written only by its own click, so a
Mac output-device switch -- which suspends or "interrupts" the AudioContext, or sends a pause media
key -- left it saying PAUSE over silence. `syncPauseUI()` now derives the label, the platters
(`updatePlatters`) and the lock-screen `playbackState` from one fact, `audibleNow()` (context
running AND transport running), and is called from the context's `statechange` event, both media-key
handlers, the click and the return-to-tab path. The click decides from what is audible, so after a
system stop it resumes, as the label says. Tested in `tests/be-every-song-has-harmony.js`.

**Segment motion goes to the lanes you can hear (v1.439).** Report: "I'm not hearing segment
motion." Played through the scheduler it was working -- all 109 moves across 16 records reached the
graph and travelled as far as planned -- but 69% landed on the drums, whose v1.374 bounds are tight
on purpose (hats within 4.5-12 kHz, level moves on constant elements +/-3 dB), and 45 of 300 records
had no move on chords, pad, arp, bass or vocal. In `musicBuildSectionMotion` a move now goes to a
musical lane (`MUSL`) four times in five when one is available, with the producer's preference order
kept within each group. After, over 300 records: drums 33% of moves, 290 of 300 records with a
musical move; chord filter, bass filter and chord level are the most drawn kinds. Only the motion
plan changes (it has its own stream). `tests/bf-motion-on-musical-lanes.js`. Since v1.445 a
section's first move is musical wherever possible (drums 17%), and `MUSL` has also counted the
groove filter (`grv`) since v1.446.

**A peak builds (v1.440).** Report: seed 554389401 (deep minimal), "a peak section that is boring"
-- its 24-bar peak got one move, the hats 4.4 dB quieter. Three causes: an expose section is capped
at one move; the record's only movable musical lane was the pad, its idea and so off limits while
presented; and `hatGain`'s minimum step (x1.35) is above its ceiling (x1.30), so every upward
hat-level move was flipped into a cut. Now, in a section named peak, 16+ bars get at least two moves
even on an expose purpose; the second may develop the idea's own lane (`ideaKinds`); moves go up
(filters open, levels rise) and `drumLow`, which only closes, is not drawn; and a move whose minimum
step does not fit takes the kind's ceiling instead of turning round. The reported peak: hats +2.3
dB, then the pad filter opens an octave. Across 454 peaks: none without a move, none of 16+ bars
under two, 5% of moves down (returns from above). Asserted in `tests/bf-motion-on-musical-lanes.js`;
v1.445 extended the rising rule to builds.

**Every synth bass sine goes through `subUnder()` (v1.441).** Report: seed 655381594 (ambient
techno). Its sine sat an octave under Ab1, at 26 Hz: the weight was written but below hearing, so
the saw layer played alone. `subUnder(midi)` puts the synth models' sine reinforcement on the v1.434
floor: an octave under the note, then up an octave at a time to at least 40 Hz, never above the
written note -- so on C1-D#1 it stops at the written note, still under 40 Hz. Its callers in the
code are the moog, motif, reese and wub sines; the changelog and the comment above `subUnder` name
psy instead of reese, but the psy model builds no sine. This closes the v1.436 note on the moog,
motif and reese sub layers. Playback only; the reported record's sine is now at 52 Hz.
`tests/bg-atmos-bass-colour.js`.

**The atmospheric bass is declared, not drawn (v1.441/v1.442).** Two reports in a row on the same
voice in the same style, ambient techno's one-in-four moog: first the hollow bandpass colour held
for 8 steps under the slow resonant filter ride ("corny", seed 655381594), then the square (drawn as
`pwm`: three detuned squares, a reedy clarinet tone) on Db1 under the ride at depth 0.81 ("a very
weird bass sound", seed 2020922202). The atmospheric profiles -- dub techno, ambient techno, pop
ambient -- now declare in `STYLE_PROFILE_DATA` `bassColor:["ladder"]` (v1.441), and
`bassWave:["sawtooth"]` and `bassRide:.4` (v1.442). The voice builder applies them after the draws
(a colour or wave the style does not declare becomes its first declared one; `lfoDepth` is scaled by
`bassRide`, and the voice's `ride` field also scales the moog's resonance breathing), so the draws
are unchanged and no other field of any record moves. Blends inherit from the dominant style. The
reported records: a ladder; a saw with the ride x0.64 to x1.57. `tests/bg-atmos-bass-colour.js`.

**Perc 2 varies per hit, reproducibly (v1.443).** Report: "a very specific sound, but not in a good
way." Perc 2 plays on 528 of 530 records, and 92% draw shaker, rim or metal at about five hits a
bar, every hit identical. In `playPerc2` those three now vary per hit -- pitch +/-2.5% (+/-0.6% on a
tuned bell), tone +/-10%, length +/-15%, level +/-1.5 dB -- from a sine hash of the hit's own time
(`hz`/`jit`), not `Math.random`, so a render or a replay plays the same performance. The click,
bleep and latex are exact by design and stay exact. Manners, in the step scheduler: on the main lane
a hit on the beat is x1.12 and an odd sixteenth x0.86, and perc 2 steps back x0.72 under the clap or
snare and x0.9 under the hats. `tests/bh-perc2-voices.js`.

**Perc 2's three voices rebuilt (v1.443).** The rim was one triangle wave at 1.4-2.3 kHz -- a sonar
ping -- whose noise click was wired straight to the output, past the pan, the sends and the meter;
it is now a rimshot laid out like the 909's: two short resonances (a body near 470 Hz, a crack near
1.7 kHz) and a band-limited click, all through the one panned, sent, metered gain. The metal was two
squares highpassed at 2.2 kHz at an arbitrary pitch; it is now a cowbell on the 808 recipe -- two
squares at the record's `ratio` through a bandpass, a two-stage decay -- with the pitch snapped to
the record's root or fifth from the new `voice.prc2.root` (the field that moved the fingerprint).
The shaker gains a 2-5 ms onset, its band mapped into 5-8 kHz (was 3.2-10.6), and on about half the
hits a quieter second grain 18-28 ms later. This supersedes the filter constants in the v1.393
entry: `tone` now places the shaker's band inside 5-8 kHz and scales the rim's 260 Hz highpass and
the metal's bandpass. `tests/bh-perc2-voices.js`; `tests/ai-perc2.js` was moved to the new code
(since v1.455 it reads the built nodes back instead of source markers).

**Pads sustain (v1.444).** Felt was the commonest pad (a third of them), 78 of 79 made by the
chord/pad separation rule, and the pools also carried a rhodes: struck instruments that die away.
The pad pools, the separation rule and the sound-family sibling map now land on sustaining voices
only, including two new ones: `warm` (a triangle bed with a quiet saw pair, a lowpass that opens
with the swell, ensemble chorus) and `air` (a wordless choir: saw pairs through a three-formant
vowel drifting oo -> ah, breath through the same formants, a sine core). Each is its own family in
`CHD_FAM`, so they sit under saw chords without doubling. Pool lengths are unchanged, so the draw is
too: of 60 records, 10 change their pad engine and none its notes, rhythm, harmony or chord engine.
Since v1.459 the engines are `chordWarm` and `chordAir`; their levels are `WARM_LVL` and `AIR_LVL`.

**A struck instrument held is held like a keyboard (v1.444).** The pad playing style gave every
engine a 0.22-0.72 s swell and a flat hold, so a rhodes, felt, piano, plucked string or dub stab in
that style (22% of chord lanes) was heard as a bowed piano, then an organ drone. For a `CHD_STRUCK`
engine in pad mode (`held`), `playChord` now strikes gently (12 ms), lets the note ring and decay,
and damps it at the end; a hold over 1.6 bars (the chord cloud) is re-struck softly each bar with
the pedal down instead of ringing into silence. The rhodes, the felt and the piano decay by
themselves at a pitch-dependent rate, and their group envelope becomes the damper -- open at once,
closed at the end -- instead of an organ's hold-then-fall from 35% of the note.

**No chord sub-octave under a playing bass (v1.444).** Every chord added a triangle an octave down
-- connected past the stab's 130 Hz highpass, on a chord bus with no low cut -- at a median 92 Hz on
records with a bass: in the bass's register, on every stab. Where the section's bass plays, the
chord lane now passes `noSub` and `playChord` leaves the triangle out; the organ drops its 16'
drawbar with it (the 16' is the organ's sub-octave); and the resampled performance is rendered with
`noSub` whenever the record has a bass. In an intro or a breakdown the weight returns.

**Strings, ensemble, rhodes, dusty and felt rebuilt (v1.444).** Part of the eleven suggestions of
v1.444 ("not all the sounds available for the Chords and Pad tracks are good"). Strings: the string
machine's three-line ensemble chorus (`ensembleFx`, also under the new pads; dry only in eco), a bow
that brightens as it bites, a body EQ, one delayed vibrato for the section (was one per oscillator),
and stabs at their written pitch (the octave-up was shrill). Ensemble: a square or triangle is the
centre voice, surrounded by saws (59% of ensemble chords were all square or all triangle -- hollow
and reedy, or dull). Rhodes: its own pitch-dependent decay, the hit setting the FM depth and the
tine, a bark on loud hits (reworked at v1.453, `RHODES_BARK`), and the Suitcase stereo tremolo drawn
per record and free-running (`freeRunStart`), so stabs join one tremolo instead of each restarting
it. Dusty: one wow for the chord (every oscillator had its own -- an out-of-tune chorus, not a
warped record), a flutter, a warmer source and a sampler chain (`makeLofiCurve`). Felt: six
stretched partials dying faster the higher they are, a harder hit carrying more of them.

**The piano is rendered and the organ has drawbars (v1.444).** The piano is rendered once per note
into a buffer -- two strings a cent apart, inharmonic stretch, high partials dying first, a
strike-point comb, a hammer -- in two hammer layers, cached in `PIANO` (32, 16 in lite).
`pianoBuffer` never renders on the scheduler tick: it queues the render and the old stab plays until
the note lands; under an offline render, and in the chord resampler, it builds inline. The organ
draws a registration per record from `ORGAN_REGS` (eight classic settings), plays it as one
PeriodicWave per note (`organWave`; fallback sines where there is none), with percussion on the 2nd
or 3rd harmonic, a free-running Leslie (slow or fast) and a mild tube drive. The rhodes tremolo
(`trem`) and the organ's `draw`, `perc` and `leslie` are new `voice.chd` fields drawn from a side
stream (`seed^0x4B455953`), so nothing else in a record moves. Node cost per chord hit, weighted by
how often each engine is drawn: -3% (the piano 60 -> 16, the organ 52 -> 40). Since v1.459 each
engine is its own function (`chordPiano`, `chordOrgan`, ...).

**The hit brightens (v1.444).** `playChord` folds the fader into `v` on entry, so every engine used
to hear only a level and a hard hit was a louder copy of a soft one. The velocity is now kept before
the fader as `velN` (1 = an ordinary hit, clamped .35-1.45) and `bright` (a filter and tone
multiplier, .75-1.16), which set filter tops, FM depth, the tine, the bow and the hammer layer on
every engine. A pad's `v` is its mix level, not a performance, so the pad lane is treated as an
ordinary hit and its tone does not follow its fader.

**One loudness for every chord engine (v1.444).** Measured together -- with a small offline Web
Audio renderer written for the purpose, running the app's own `playChord`, old against new,
K-weighted loudness over the note -- the engines' multipliers spanned 40 dB against the saw
ensemble: dusty +9, rhodes +5, square +3.6, hoover -5.6, plucked string -8, dub stab about -30.
Every stab now lands within about a decibel of -20.3 LK at v .7, before the fader; the hoover and
the plucked string sit half a decibel and a decibel under (a driven lead and a strum read louder
than their meter); the new pads within 0.3 dB of the ensemble pad. That renderer is not in the
project's `tools/`; `tools/wa2.js` (v1.453) and `tools/lib/levels.js` (v1.456) do this work now.
Since v1.456 the multipliers are `LEVEL_CAL.chd`, which `LEVEL_PLAN` measures inside its tolerance
and `tests/sound/se-level-plan.js` holds.

**Two level bugs the measurement found (v1.444).** The dub stab was counted twice: its voices make
their level (`vv*3.4`) and the group envelope multiplied by `vv` again, where the ensemble sets the
group to unity, so the dry dub stab and both of its sends sat 25-30 dB under every other engine --
on the sound dub techno is named after. The group is unity now. The ensemble's noise breath had been
a fixed .09 since v1.220 moved the level into the per-voice envelopes, so it ignored the note and
the fader: it doubled the stabs' spectral centroid (hiss) and grew relatively louder as the chords
were turned down. It is now proportional to the note (about a quarter of its old level on a stab,
the pad's usual air on a pad). `tests/bi-chord-pad-voices.js` (36 checks at v1.444) checks the
release at the node level, these two included.

**A chord move reaches the instrument (v1.445).** Report, seed 598394244 (deep minimal / soul
house): "long sections, there I still don't hear the impact of the segment motions". Its only
movable musical lane was one rhodes pluck a bar, and its `chordFilter` moves opened a lowpass above
the rhodes's spectrum. The move now reaches the cutoff only on the saw engines (`sawEng`: ensemble
and hoover); every other engine receives it as `toneMul` (clamped .3-2.8), which `playChord` drives
into what makes that instrument bright -- the FM depth and tine, the hammer and the hard piano
layer, the organ's drive (its drawbars since v1.454) and percussion, the loop's lowpass, the stab's
and the bow's filter -- with a gentler thinning highpass (`bodyHp`). Measured on a x2.0 move:
before, the stab got 1-3 dB thinner and barely brighter; now its brightness rises 28-57% with its
level within about a decibel, and a closing move darkens it.

**`chordSpace`, a new motion kind (v1.445).** On a sparse stab -- one hit a bar is common -- the
tail is most of what is heard, so the chords' own delay and hall sends became a `MOTION_KINDS` entry
on the chord lane, `chordSpace` (`lim` .35-2.6). At v1.445 it rode the two sends (x0.35-2.6).
Changed since: at v1.454 it became a distance move -- the stab itself steps back by the square root
of the move while its sends do not, and the hall send grows with the move to the power 2.5 (capped
x6) -- because on a soft rhodes the echo read as sustain rather than space.

**The sub bass moves (v1.445).** The `sub` model ignored the cutoff the lane hands every other
model, so segment motion left it out -- 42% of records, and on the minimal styles the bass is the
record's idea. The scheduler now passes the `bassFilter` motion value as `vc.mvF`, and `bassSub`
applies it to the one part a sub may colour: the harmonic layer's lowpass follows the move and its
level the square root of it, while the sine stays clean (the v1.413 law). The planner's bass lane
(`bs` in `laneOn`) now includes the sub; it still excludes `log`. 114 of 127 sub records now carry a
bass move.

**Rising sections, and no move that cannot move (v1.445).** The same report: the record's 20-bar
groove moved only the hats, its build lowered the chords 5 dB, and one of its peak's two moves was a
bass move of x1.00, already at its ceiling. In `musicBuildSectionMotion`: a section's first move is
musical wherever a musical lane can move (91% of sections with motion; the rest have none), drums
now 17% of moves; a build rises like a peak (`rises`: a peak, or a section named or purposed build);
in a rising section a kind already within 8% of its ceiling leaves the draw while anything else can
be drawn, and when the idea's own lane is at its top another part rises instead. Null moves 44 -> 0
of 2,265. The reported record now: groove, the stabs' space x2.6; build, the rhodes brightens x2.55;
peak, chords +4.7 dB and the sub opens x2.54. Motion plans only; notes unchanged.
`tests/bf-motion-on-musical-lanes.js` gained the reported record and catalogue checks.

**A resampled performance takes the fader once (v1.445).** Found while lowering the chord default: a
resampled chord performance is baked at the default level (`MIX0`, v1.401) and `playResampled`
multiplied the live fader in again, so at the defaults a resampled record's chords sat at the level
squared -- 6 dB under the same chords played live -- and lowering the default 25% would have dropped
them 44%. Playback now applies the fader relative to the bake, `lvl("chd")/MIX0.chd`.
`tests/bj-chord-default-theme-order.js` plays a resampled stretch at the default fader and at twice
it and requires the level to double, not quadruple.

**Chord default and theme order (v1.445).** By request, the chords 25% down: `MIX.chd` .5 -> .375 in
the literal and the fader markup (`value="37.5"`; the fader now steps by half a percent so it can
hold that, and `syncMixFromFaders` takes `MIX0.chd` from the attribute). And the "tonight" list
(`themeSel`) is sorted alphabetically, "anything goes" first: `buildThemeOptions` appends the
`THEMES` keys in `localeCompare` order after the markup's own off-switch option. Both asserted in
`tests/bj-chord-default-theme-order.js`. Note: the CHORDS row's `<b>` label in the markup still
reads `50%`; mixer labels are written only by the fader's `oninput`, so it shows 50% until the fader
is moved.

**The whole-groove filter ride (v1.446).** A segment-motion kind that filters the top of the groove
as one move: `MOTION_KINDS.grooveFilter`, lane `grv`, 1 = open, `lim:[.10,1]` (it closed to .2 at
v1.446; v1.447 took it to .1). One value per bar, g = `musicMotionValue(tr,bar,'grooveFilter')`,
reaches four places: the percussion bus lowpass `percLp` at `g^1.25`, written by
`scheduleDeckStepBody` on step 0; the chord bus `cLp` at `g^.8` (inside `chordBusFilter` since
v1.456); every chord hit in the stab lane (`stepHarmony` since v1.459) -- a saw engine's cutoff at
`g^.8`, a keyboard's `toneMul` at `g^.6`; and the pad's `padLp` at `g^.8`, in `barMotion`. The clap
and the snare ride it since v1.447, the modular and the arp since v1.448; the kick, the bass, the
lead and the vocals never do. Filter house never draws it (`laneOn.grv=!t.filterRide`: that style
rides the deck filter itself), and a section offers it only when its mask plays hats, percussion or
chords. The planner's `MUSL` counts `grv` as a musical lane, and so does
`bf-motion-on-musical-lanes`.

**Close in a groove, open into the drop (v1.446).** Two rules in `musicBuildSectionMotion` give the
groove filter its arc. `reopen`: the first move of a rising section (a build or a peak) that begins
with the groove still closed (`carry.grooveFilter<.9`) is the reopening, drawn to exactly 1.
`closeG`: where the style's own first preference is the groove filter (`sm.p[0]==='grooveFilter'`),
the first move of a section that does not rise closes it four times in five (`r()<.8`), at most
twice a record (`grooveCloses<2`). The preferences are `STYLE_MOTION_DATA`, which reaches the
planner as `resolved.motion.style`: the groove filter comes first for deep minimal, micro house,
rominimal, tech house, lo-fi house, soul house, minimal 909 and hypnotic techno and second for dub
techno (after `dubReturn`), and every list in `PRODUCER_MOTION_DATA` carries it
(`STYLE_MOTION_PREFS`, named in the v1.389 entry, is renamed/removed since). v1.446 spread the
reopening over 97% of its section; v1.450 replaced that with phrases against an edge. Over 360
records: 52% carry a close-then-reopen arc (84% in the styles that lead with it), and the kind takes
19% of moves. `ax-stream-fingerprint` re-baselined; `bk-groove-filter-ride` plays the reported
record (seed 598394244) through the scheduler.

**Kit hits take the bus their synth voice takes (v1.447).** In `scheduleDeckStepBody`,
`kitBus=role=>role==="kick"?drums:pOut`, and `kitDo` hands `playKitHit` that bus in both kit modes
(`tr.kitMode` "replace", drawn by about half of the records that load a kit, and "layer"). Every
sampled hit used to go to the dry drum bus, so on a replace-mode record the hats, open hats,
percussion and clap the listener heard never passed `percLp`: the groove filter, the drum lowpass
and every hat and percussion move skipped them. Only the kick stays on the dry bus, as in the synth
path. The synth clap, the snare (all ten call sites), the 909 handclap (`playHClap909`) and the ride
(`playRide909`) moved onto `pOut` (`A.percBus`) in the same version. v1.446's scheduler test had
passed because the headless harness has no kit and took the synth path; `bk-groove-filter-ride` now
puts one on the deck (`d.kit`) and counts where `playKitHit` sends each role (on the reported record
all 1,747 sampled hits ride). A scheduler test must load what the listener's path depends on.

**The groove filter's depth and resonance (v1.447).** Reported as "still hardly noticeable": the
main cause was the routing above, and the move was also deepened and made to sing. It closes to .1
(was .2): `percLp` follows `18000*drumLow*g^1.25`, floored at `2500*g^1.25` and at 900 Hz, so the
top of the groove reaches about 1 kHz (1,012 Hz at .1) and a keyboard's tone a quarter of itself.
The resonance rises with the closure, so the sweep is heard moving rather than only arriving:
`percLp.Q` is `.5+6*(1-g)` (0.5 -> 5.9 dB; a lowpass Q is in decibels, v1.307) and the chord bus Q
gains `2.5*(1-g)` (written by `chordBusFilter` since v1.456). On the reported record: the lowpass 18
kHz -> 1,012 Hz by bar 24 at 5.9 dB, held to the build, reopened to 17.9 kHz by bar 51.
`ax-stream-fingerprint` re-baselined.

**The modular and the arp ride the groove filter (v1.448).** Both returned straight into `pump`,
which also carries the bass, so no groove move could turn them without turning the floor. Each now
has a lowpass of its own, built in `deckArpModular` (inside `mkDeckAudio` until v1.459): `aBus ->
aLp -> pump`, with the arp's echo return into `aLp` as well; `mBus -> mLp -> pump`, with the
modular's ping-pong return and the blips of `playModularBlip` (`A.mBus||A.pump`) into `mBus`. Both
are built wide open (18 kHz, Q 0.5) and written on step 0 of every bar from the groove filter:
frequency `max(700, 18000*g^1.25)`, Q `.5+4*(1-g)` (4.1 dB at the deepest). The steel pans play on
the arp bus (`playSteelNote(A.aBus,...)`) and follow it. Playback only; the fingerprint does not
move. `bk-groove-filter-ride` counts the blips on `mBus` (1,522 on the reported record) and reads
`mLp` bar by bar.

**The segment motion in the arrangement view (v1.449).** Below the lanes, `buildArrangement` draws a
SEGMENT MOTION section: one 40 px row per kind of move the record's plan uses, in the order the
kinds first move, labelled from `MOTION_LABEL` (CHORD TONE in place of CHORD FLT when the chord
engine is not a saw, because there the move is the keyboard's tone) and coloured from
`MOTION_LANE_COLOR` by the lane it acts on (`grv` its own sky blue). Each row draws
`musicMotionValue` against a home line -- above it opening, louder or wider; below it closing,
quieter or drier -- scaled to the largest excursion that row makes in the record; each move's span
is tinted and its size written where it ends by `motionMoveSize(m)` (x2.55, +4.7dB, or a word for a
move that ends at home). `motionMoveText(tr,si,m)` is the hover sentence, in the words of
`MOTION_SAY`. The plan is fixed per record, so the rows belong to the cached static image
(`arrCache.motionRows` holds the hover targets that `arrangementHover` hit-tests) and the frame loop
is unchanged. A record with no plan, or with `tr.music.motionOff` (the bench's A/B), says so. Held
by `bl-arrangement-motion-rows`.

**The script stays pure ASCII (v1.449).** The tool that writes the engine's patches turned a `\u`
escape into the character itself, which is how two non-ASCII characters reached the script for one
step; they are escapes again, and the script is back to pure ASCII. Text the script displays is
escaped where it is not ASCII (`motionMoveSize` writes its times sign as `\u00d7`, `motionMoveText`
its dash as `\u2013`). Nothing in tests/ checks this, so check the file after a patch.

**Motion ramps are phrases, against a section edge (v1.450).** Every planned move is 8 or 16 bars
long and touches an edge of its section (`L9` and `atEnd` in `musicBuildSectionMotion`): a build's
moves all end at its last bar, arriving at the drop; elsewhere the first move starts with the
section, the second ends with it and a third starts with it again; the groove filter's reopening
takes the whole build (in a peak it starts with the peak). A move is 16 bars for the reopening
(where the section has 16), for the first move of a section of 32 bars or more, and for about half
the moves in sections of 24 or more (`j9<.45`); 8 otherwise, and never longer than the section. `j9`
is the draw that used to place the old jitter, still taken at the same point so every later draw in
the plan stays where it was. This replaces evenly spaced, jittered slots of about six bars (the
"median of six bars" in the v1.389 entry). Over 300 records: 2,270 of 2,270 moves are 8 or 16 bars
against an edge (76% eight, 24% sixteen), and every build move arrives at the drop.
`ax-stream-fingerprint` re-baselined; `bf-motion-on-musical-lanes` checks length and edge.

**Homecomings are moves, and nothing jumps (v1.451).** A section whose purpose is `return` or
`establish` brings every moved parameter home. It did so by resetting the carry, so each one jumped
back at the section's first bar (vertical drops at the start of peak II in the arrangement view). A
homecoming is now a move like the others, flagged `home:true`, 8 bars against an edge: appended to
the end of the section before when that section has at least 8 bars and does not already move the
same kind (usually the breakdown, which then glides everything home into the return), otherwise over
the returning section's own first 8 bars (`homeHere`). A parameter within about 6% of home (`|log2|
<= .08`) is simply set home. Homecomings do not spend the budget. In the view, `motionMoveSize` says
"home" (a level move "0 dB"), and "open" only where home is fully open (`MOTION_OPENS`: the groove
filter and the drum lowpass) and the move goes up. Over 300 records: 3,257 moves, 987 of them
homecomings (965 at the end of the section before); sampled every eighth of a bar, not one parameter
jumps. `ax-stream-fingerprint` re-baselined; `bf-motion-on-musical-lanes` checks continuity.

**The chord sweep steps back while a planned move ramps (v1.452).** The chords' own filter sweep
(`voice.chd.swpRate`, `swpDepth`) swings the bus lowpass on a 12-33 s cycle -- on the reported
record (seed 1876013465) 300 Hz to 5.7 kHz from one four-bar reading to the next -- a bigger and
faster motion than any planned move, so a move was one more wobble inside it.
`musicLaneRampingAt(t,bar,lanes)` says whether a planned move on one of `lanes` is inside its ramp
at `bar`; while one is ramping on `ch` or `grv` the sweep runs at 30% of its depth, and once the
move has arrived the sweep rides again around the new setting (on that record it holds back for 64
of 128 bars). Since v1.456 this sits in `chordBusFilter`, the one owner of `cLp`, and a jam's wah no
longer stops the sweep. Held by `bm-chord-motion-heard`.

**The space move rides the whole echo (v1.452).** `chordSpace` used to scale only the stab's sends
into the dub delay and the hall. Now, on step 0 of every bar in the stab lane, the echo's feedback
follows the move -- `chordEchoRing(A,tr,delay,mvSp)` solves it from the delay's length and a ring
time of `(3+12.5*tame^2)*mvSp^1.3` seconds (`tame` = `sustainTame(tr)`), capped at .72 while the
move is up against the resting .55 -- and the return `cwet` rises with `sqrt(mvSp)` (`spRet`). On
the reported record's peak: sends .49 -> .93, return .40 -> .55, feedback .41 -> .68, all of it home
with the breakdown's homecoming. `chordEchoRing` became the one formula, shared with the load-time
sizing in `sizeHarmonicDelays`, at v1.456; v1.454 added the distance half of the move.

**A keyboard's tone follows a tone move one for one (v1.452).** The rhodes' brightness `hard`
(`musicClamp(hit*toneMul,.3,2.1)` in `chordRhodes`) and the felt's (`velN*(held?.75:1)*toneMul`,
clamped to .3-2, in `chordFelt`) took a tone move at `^0.8`; they take it whole now. On the reported
stab: 320 Hz of brightness at home, 657 Hz at x2.03. Because the v1.444 bark was keyed on that
brightness, this made the bark worse (53 of the record's stabs barked, 51 before); v1.453 keyed the
bark on the strike alone.

**The rhodes bark, calibrated (v1.453).** "This song also distorts" (seed 1876013465): from bar 101
to the end the bark's products sat at -16 dB against the whole mix. Two faults in the v1.444 bark:
it heard the raw sum of the chord, about one unit a note, through a curve whose knee sits near one
unit, so a four-note stab went in three to four times over it (products 8 to 12 dB under the chord);
and it was keyed on the brightness, which a tone move multiplies. In `chordRhodes` the bark is now
keyed on the strike alone (`hit`; `hard` still follows the move), engages at `hit>.95` and not in
ECO, and hears the chord scaled by its size -- an input gain of `RHODES_BARK/sqrt(n)/SAT_K` with
`RHODES_BARK=.4`, as the organ, the dusty keys and the hoover scale their drives -- with the level
put back after the curve (`tanh(q)/(q*k)`: unity for small signals, so a barking stab is within .5
dB of one that does not bark). The hardest hit's products sit about 27 dB under the chord (a single
note 30; v .7, 33), and the record's stabs, struck at v .53, no longer bark. `bn-rhodes-bark` plays
the record through the scheduler (0 of the 52 stabs under the move bark) and checks the bark's own
graph.

**The whole-song renderer (v1.453).** `tools/render-song.js` plays a track code through the real
engine -- `musicRenderJob`, the app's own offline path, with its bar cap lifted -- on
`tools/wa2.js`, a Web Audio emulator for Node built for level and distortion forensics rather than
bit-exactness: graph changes and value writes are stamped with the schedule clock, a node is
processed only while it carries signal, biquad and compressor parameters are per block, convolution
has a fixed latency, WaveShaper oversampling is ignored, and the compressor follows Chromium's
kernel. It probes every waveshaper, compressor, lane guard, lane meter and the output; `LINEAR=`
makes chosen waveshapers linear, and `tools/diff.js` measures how much of the mix differs between
two renders after matching level bar by bar, so a stage's distortion is measured against the whole
mix. `tools/report.js` summarises a render per section; `tools/chord-lab.js` renders one chord
through the real `playChord`, as is and linear. Later: `NOMOTION`, `PROBE`, `RAWNODE` and `MUTE`
(v1.454), modules under `tools/lib/` (v1.455), the emulator's own clicks fixed (v1.456), no source
patching (v1.459).

**The engine's own colour, measured (v1.453).** On the reported render every saturator but the bark
ran at the same drive as on another record of the same style and producer, against the whole mix:
the master transformer about -24 dB, the glue mastering about -28, the deck saturation about -39,
the master saturation about -44. That is the house colour, not a fault of a record. Two other
findings of the same render did not stand: the chord guard's 6 to 8 dB on the loudest peaks in 14 of
128 bars was the emulator's clicks (withdrawn at v1.456), and the organ's tube drive following a
tone move, flagged here, was replaced at v1.454.

**The space move is a distance move (v1.454).** "The chord space still cannot be heard": v1.452's
echo did rise (its return 10 dB up, 2 dB over the stabs), but a soft rhodes is nearly all
fundamental -- the chord bus centres near 320 Hz -- so its echo read as sustain, and the hall sat 22
dB under the stabs with the move and 24 without. Distance is heard as the balance of direct sound to
room, so in the stab lane a widening move gives the hit `dry=1/sqrt(mvCS)` (only above 1: 2.8 dB at
x1.9), `dly` times the move and `rev` times `min(6, mvCS^2.5)`. In `playChord` the step-back is a
gain of its own (`vc.dry`) after the hit's envelope `g`, and both sends leave from `g`, before it,
so they do not follow the stab down; the echo's ring and return ride as in v1.452. A drying move
only dries: the hall and the echo fall, the stab is never raised. At the move's height: the echo 5
dB over the stab (2 before), the hall 7 dB under it (18 before). Held by `bo-chord-space-distance`
and, in audio, `sc-chord-space-heard`.

**A tone move pulls the organ's drawbars (v1.454).** Flagged at v1.453: the organ's tube drive
followed a tone move (its curve 1.3 -> 2.1 at x2), which took the drive's products from 20 dB under
the chord to 14 -- grit, not brightness. In `chordOrgan` the drive stays at `makeSatCurveHR(1.3)`
and the move becomes drawbar steps, `tStep=round(4*log2(toneMul))` clamped to -4..6 (four steps, 12
dB, at x2). A brightening move pulls the upper drawbars out, each after the number of steps
`ORGAN_PULL` gives it (`[0,0,0,0,1,0,3,3,2]` in footage order: the 4' and 2' first, then the 2 2/3',
then the 1', then the 1 3/5' and 1 1/3'); a closing move pushes them all in. The 16', 5 1/3' and 8'
are never touched. Measured with `tools/chord-lab.js` (seed 888000000, an organ with percussion): at
x2 the products sit 18 dB under the chord (14 before) and the chord is brighter than the drive ever
made it (centroid 855 Hz, 674 at rest; 792 before). `bp-organ-tone-move` reads the periodic wave the
move builds; `sd-organ-tone-move` listens.

**One shared test setup (v1.455).** `tests/lib/harness.js` replaces 61 copies of the suites'
prologue, in eight versions that had drifted apart. `require('./lib/harness').setup(opts)` puts on
`globalThis` the app's script read out of index.html into memory (`js` -- no temporary file: every
old copy wrote the same `os.tmpdir()/es-app.js`, so two suites at once could read each other's
half-written file), the corpus tables loaded as the page loads them (`WAIVOPS`; 36 suites had been
composing with the Euclid fallback; `setup({corpus:false})` opts out), a mock AudioContext whose
nodes record their edges and kinds (`edges`, `OUT`, `names`, `KINDS`), and a mock DOM that knows
exactly the page's ids. Options: `ended`, `registry`, `strictDisconnect`. Suites still run as
`eval(js+...)`, so the v1.423 backtick pre-flight in `run-all.js` still applies. `benchmark.js` uses
the harness too (it had stopped parsing); its baseline was re-saved at v1.455, and the v1.368 one is
in `_backup/tests-scratch-v1.455/` with the 63 scratch files that sat in tests/. Its offline context
learned to render at v1.459.

**Running the suites (v1.455).** `node tests/run-all.js` runs the suites in parallel, one worker per
CPU but one; a suite whose header says `@serial` runs alone after the rest -- the five that time
themselves, and since v1.456 those that play a long simulated night (`br`, `bt`, `bu`, `bv`).
`--serial` runs one at a time, `--sound` adds the sound tier in `tests/sound/`, and bare arguments
select suites by name prefix. 77 s for the 68 suites of v1.455.

**Behaviour, not text (v1.455).** Every check that searched the source for a line now asks the
running engine: it wraps the function and watches it, presses the button, plays the stretch and
reads the level, or walks the graph the deck built (`g-isolator-sum` reads the corners and Q off the
deck's own filters). Three deliberate source reads remain, each labelled: the voice-generator count
in `z-how-it-works` (declarations cannot be counted at run time), the empty-catch lint in
`ah-guards-report` (a statement about how the code is written), and `e-dropdown-keyboard`, which
runs that one self-contained block against a small real DOM; `u-deck-audio-exports` also still scans
the script, for the names it reads off a deck. `aa-suite-hygiene` reads the suites themselves: every
suite can fail; every suite uses the shared setup and none writes the app to a temporary file; every
style a suite names exists (`composeTrack` substitutes another style for an unknown name without a
word, and six suites had asked for `deep house`, `house`, `minimal` or `techno`); and, since v1.456,
no suite reads an app function's `toString()`.

**Eight suites that could not fail (v1.455).** `c`, `d`, `f`, `h`, `i`, `j`, `k` and `l` printed
their findings and exited 0 whatever they found, and `e` did the same; they assert now. What they
had been printing: `f-eco-pad-path`, a real bug since v1.366 (two entries down);
`l-corpus-mismatch-paths` compared a track code with itself since codes became TC8 recipes and
called `warnCorpus` with five labels -- it now drives the five real paths (the code button, a
favourite, a history row, a resumed night, `?edit=` in a child process through
`tests/lib/edit-load.js`) and all five warn; `c` passed on a change left in place by the line
before; `d` compared `closingPlan` with itself and now compares what CLOSE and the automatic close
queue; `i` asked the corpus for role `snr`, the mixer's name for the snare; `e`'s mock document
answered null for every id; `k` measured chord degrees from the key root, while dub techno and
ambient techno build their chords on the fifth (`chReg` -5) -- read from the chord's own root, no
chord loses its third.

**What the corpus may change (v1.455).** `j-corpus-determinism` asserted that everything but the
drum patterns is identical without the corpus; 398 of 1200 records were not, partly by design (the
bass is gated off the kick). It now asserts what is guaranteed -- style, tempo, key, mode,
arrangement, voice models, pad engine, modular core, speech: 0 of 600 differ -- and bounds the
names, which share the main stream: 4 of 600 differ (a rootless-voicing draw is taken only when the
bass line allows it). Declined: moving the names to a stream of their own would rename every record.

**ECO touches only the two edges it owns (v1.455).** Since the ensemble bloom (v1.366) the pad
reaches its widener through `padBloomDry` and two chorus taps, but `setEco` went on cutting and
re-making a direct `padLp -> padStereo` edge, so the first ECO off ADDED it beside the bloom: the
pad centre arrived at 1 + .72 of itself (about +4.7 dB) for the rest of the night, auto-ECO
included. `setEco` now only chooses which exit reaches `padDry` -- `padMerge -> padDry` (through the
widener) or `padLp -> padDry` (round it, in ECO) -- each edge cut and made on its own.
`f-eco-pad-path` compares the whole deck graph after ten presses with the graph as built (0 added, 0
lost) and fails against the old code; it had printed `pad has a dry path: *** NO ***` at startup,
and passed.

**Perc 2 answers at the level it is answered (v1.455).** With the corpus loaded, perc 2 measured 1.7
dB above the percussion voice it answers on `ai-perc2`'s envelope measure: the corpus plays its
percussion softer (median velocity .51 against the fallback's .71) while perc 2 kept its fixed
.5-.85. In `stepPercussion` perc 2's velocity is now scaled by `d._percV`, a running mean of the
level the percussion plays at (`drumV("perc",.725)`, .85 old to .15 new, per record), divided by
.725 and capped at 1. A per-hit version came first and undid perc 2's manners (x0.85 under a clap
where they ask x0.72); the rewritten `bh-perc2-voices` caught it by measuring the manners as a
controlled A/B -- the same records with the clap and snare taken out of the plan, hit for hit.
Result: -0.3 dB, and x0.72 exactly. The audio level -- perc 2 7 to 9 dB over perc 1 at the voices'
outputs on five of six records -- was left for a listening decision, taken at v1.457.

**The sound tier (v1.455).** `node tests/run-all.js --sound` (19 s at v1.455) adds `tests/sound/`:
suites that render stretches of real records through the app's own offline path on `tools/wa2.js`
and measure the audio. The renderer became modules -- `tools/lib/page.js` (the page and the
emulator, one job per process), `tools/lib/song.js` (`renderSong`, with `linear`, `bypassGuard`,
`nomotion`, `probe`, `rawnode`, `mute`), `tools/lib/chord.js` (`chordLab`) -- and `render-song.js`
and `chord-lab.js` are thin command lines that render bit for bit what they did.
`tests/sound/lib/render.js` runs each job in a process of its own (`child.js`), hands the result
back through a temporary file of its own that is deleted once read, and leaves the sample library
out ("no samples means the layer is silent"), so a suite measures the engine and answers the same on
any machine; `ENDLESS_HTML=<file>` renders another build.

**What the sound tier listens for (v1.455).** `sa-renders-clean`: three records at their peaks --
every sample a number, under full scale, at a record's level, no bar silent, and the same stretch
rendered twice the same audio, sample for sample. `sb-rhodes-no-fuzz`: seed 1876013465 at the top of
its x2.03 tone move, as is and with the chord engine's waveshapers made linear -- the difference
must stay 30 dB under the mix -- and the bark's own law, one chord at a time.
`sc-chord-space-heard`: the peak's x1.89 space move against the move held at 1 -- the stab steps
back 2.6 dB, the echo comes forward 11 dB against it and the hall 15. `sd-organ-tone-move`: x2.03
brightens the organ 27% and costs 2 dB of grit. Each was run against a copy of the page with its fix
taken out, and failed (`sb` four checks on a v1.452-style bark, `sc` two on the v1.452 space move,
`sd` two on the v1.453 organ). `se-level-plan` joined at v1.456.

**Two tool faults the sound tier exposed (v1.455).** Delayed timers were dropped, so a record whose
chord voice resamples waited for a poll that never came and the process quietly exited 0; short
timers (up to 50 ms) fire now, and a render that never finishes fails loudly (`child.js` exits 2
from `beforeExit`). And `chord-lab` was not reproducible -- the organ's key click takes its noise
from `nb()`, which draws from `RND`, which the page seeds from `Math.random` at load -- so both
takes of every chord now draw from one seed (default 1876013465).

**`rootPedal` is reserved, not declared (v1.455).** The explanation page said every style names one
of eight bass characters; seven are declared. `rootPedal` has rows in the bass tables
(`ANCHOR_ODDS`, `ACC_SHARE`, `SLIDE_ODDS`, `BASS_HOLD`) but no style declares it (noted at v1.431,
never on the page); the page says so now.

**One owner per setting (v1.456).** The review counted the chord filter's cutoff written from 10
places, its resonance from 7, the kick duck from 7 and the echo return from 5, with nothing
combining them; v1.452's move hidden by the sweep was one such collision. The rule, stated above
`sumLayer`: a long-lived parameter has ONE owner, which writes it and folds into that one value
everything that is its own business; any other influence gets a layer of its own, which the browser
combines with the owner's sample-accurately, so nothing is overwritten and nothing has to yield. How
a layer combines belongs to the parameter. A gain, a send or a return multiplies: a gain node in
series (`gCut`, `cwetThrow`, `masterFade`; `gLowFx`, `gMidFx`, `gHighFx` after the isolator gains
the transitions own). A cutoff multiplies through the filter's own `detune`, in cents (the wah, on
`cLp.detune`). A resonance, a delay time, a tilt or a send amount adds: `sumLayer(param,label)`, a
ConstantSourceNode summed into it (`cLpQwah`, `tapeLurch`, `tapeSpin`, `tiltFx`, `fx.echoRideFx`,
`fx.echoThrowFx`; the v1.456 changelog files the tape and tilt layers with the gains, but in the
code they are sums). The needle drop has a gain beside the bed (`vinylNeedle`). A layer is written
by one gesture family and returns to neutral (0, or 1 for a gain).

**The owners (v1.456).** `chordBusFilter(d,tr,bar,when)` writes `cLp.frequency` and `cLp.Q` once a
bar (from `barGestures`): the chords' sweep x the `chordFilter` move x `grooveFilter^.8`, clamped in
one place (260 or 420 Hz to 8.5 kHz), with the wah on top through `cLp.detune` and `cLpQwah`.
`padSends` and `percSends` own the pad's and the percussion's sends, at a load (`applyMfx`) and
every bar; `percSends` writes through `sendSet` and the room's gates. `deckTrim(d,tr,earMul,tau)`
owns the deck trim: `gainTrim x 10^(_earBias/20) x earMul`. `chordEchoRing` is the chord echo's
feedback, at a load (`sizeHarmonicDelays`) and every bar; `driveSet` the drive stage's wet and dry;
`duck()` the pump. The bar owns the chord return `cwet` (in `stepHarmony` since v1.459) and
remembers it in `d._cwetBar`, so a throw can lift it. The lifecycle -- `parkDeck`, `endTrack`, the
stall guard in `tick` -- puts layers back through `layerReset`, `duckReset` and `tapeReset`.
`br-one-owner-per-setting` (serial; a 30-minute night) attributes every write of the permanent graph
to its function and requires one writer per parameter once the lifecycle is set aside.

**What one owner per setting changed in the music (v1.456).** The sweep goes on under a jam's wah
(since v1.144 the wah had stopped it for five beats). An echo throw multiplies the bar's return --
`cwetThrow` to `max(1,.7/d._cwetBar)`, x1.75 on .40 -- instead of replacing it, and the listener's
echo send survives a throw. A gesture letting go of a band no longer opens a band a transition is
holding shut. A rewind cuts with `gCut` and leaves the fader alone. And the ears kept the learned
bias only until their first correction: each correction wrote the trim without it, so the
self-calibration the explanation page describes was thrown away track by track (in the suite, 0.866
where 1.090 was due); a correction now goes through `deckTrim` with the bias the record loaded with.
The near pad's drier room, written by `setLowEnd` and overwritten by the per-bar pad send from the
next bar on, was never heard past a record's first bar: the write is gone, `padSends` owns the room,
and near or far is left to a listening decision.

**The parameter census (v1.456).** `tools/param-census.js [minutes=25] [--json out.json] [--min 2]`
plays a simulated night on the test harness's mock graph -- the real DJ loop, with commissions,
blends and moves -- and lists for every parameter of a node built before the music starts each place
in index.html that wrote it, how often, and with which kind of write. Over 30 minutes and 10
records: 110 deck parameters written, each with one writer once the lifecycle is set aside. It and
`br` keep only the long-lived parameters (keeping every note's ran out of memory). v1.459 closed a
blind spot: the mock makes a node's parameters on first touch, so a long-lived node whose parameter
was first written after the build passed for a note's and went uncounted; both now make every node's
parameters as it is built.

**Only what is heard is processed (v1.456).** The browser processes every node that is fed, whatever
the gain after it, so each deck ran four mastering topologies it had switched off, a drum parallel
compressor most records never open, a parked drive stage, the percussion room and slap behind gains
of zero, and the lane guards' native fallback compressors after the lookahead limiter had taken
over. `stageGate(from,to,label)` hangs a stage off a gate on its input edge: `open()` plugs it in at
once (harmless: its output is still at zero), `closeAfter(t)` unplugs it at `t` on the audio clock
unless it was opened again since (an `epoch` counter), `closeNow()` at once. Users: `mdGate`
(`applyMasteringDNA` opens the record's topology and closes the others after .25 s), `drumParGate`
(`setLowEnd`: only with drum glue), `dwsGate` (`driveSet`, which follows the latest move in time, so
overlapping moves keep it in), `pRvGate` and `pDlGate` (`sendSet`; ECO closes the room at once), and
each lane guard's fallback (unplugged once the worklet runs, plugged back in by `onprocessorerror`).

**What the gates save, and what they do not change (v1.456).** With a record loaded a deck feeds 7
of its 12 compressors (8 with drum glue; two fewer again once the lookahead limiter runs) and 3 or 4
of its 7 saturators, depending on the topology; the percussion room is fed only while a record sends
to it. The sound does not change: with this change alone, renders are the same as v1.455 sample for
sample. The emulator, which also skips what is not fed, renders 32 bars of the 1876013465 record in
16.9 s against 19.1 s (-11%); the browser's own saving is not measured. `bq-only-heard-is-processed`
reads the graph ("fed" means reachable from the deck's own input buses); `render-song.js`'s
`INSPECT=1` prints which stages are plugged in, and `tools/report.js` reports a stage only while it
is fed (before v1.456 an unused stage was measured at its input though its output was multiplied by
zero).

**The level plan (v1.456).** `LEVEL_PLAN` states what each planned lane's voices deliver, and
`LEVEL_CAL` holds every variant's calibration to it in one table (the chord factors had been an
if-chain in `playChord`; the bass had none). A voice is measured where it leaves its own chain --
before its lane's bus, compressor and fader -- at `vRef` .7, as the momentary loudness maximum
(K-weighted, BS.1770, 400 ms) of a reference event: a four-note stab, a two-bar pad chord (at v .5),
four off-beat eighths at C2. A lane's reference is its most-drawn variant or the one an earlier
version calibrated against: chords -20.0 LK (the saw ensemble, v1.444; the hoover .5 dB and the
plucked string 1 dB under), pad -19.9 (warm), bass -13.0 (sub; the log drum and the psy blip exempt,
their envelopes absolute since v1.424); tolerance +-1.5 dB. Moved: pads ensemble +3.8 dB, dusty
+3.1, strings +1.7; bass m1 +5.4, bass guitar +3.7, wub +3.1, latex +2.4, glide +2.2, reese +1.5,
moog -2.1. The chords sat inside it since v1.444 (12 variants, -21.4 to -18.7 LK) and did not move.
The whole mix moves +0.2 to +0.9 dB on the records compared. `se-level-plan` reads the plan from the
engine and measures every variant 400 records draw. The percussion joined at v1.457.

**The bass is calibrated after the model (v1.456).** `playBass` is a wrapper now: when
`LEVEL_CAL.bass[vc.model]` is not 1 it gives the model a calibrated output (`cg`), a calibrated send
(`sg`) and a calibrated meter input (`mg`, installed as `TAP_VIA.bass` for the call -- `tap` meters
through `TAP_VIA[ch]` when one is set) and calls `bassModels`, the body, which v1.459 split into one
function per model. Velocity still shapes the tone exactly as each model is written to (`artVel`,
the drives); only the level moves, and a note that will not sound builds nothing. The body is
`bassModels`, not `play...`, so the page's count of 48 voice generators stays true.
`ay-sub-character` had asked `playBass.toString()` whether it read a level trim -- the answer
changed the day `playBass` became a wrapper, with the voice unchanged; it now plays the same note
with and without a trim and compares every gain the note writes.

**A voice saturates with the strike, never with a tone move (v1.456).** The rule the rhodes (v1.453)
and the organ (v1.454) both broke, now written into the level plan and held per engine by
`se-level-plan`: a voice's own saturation is set by how hard it is struck and by the size of the
chord, never by a tone move. It holds for all ten chord engines at v .7 and 1, measured at x1 and
x2.03. A new engine with a drive keys it on the strike and scales it by the chord's size, as
`chordRhodes`, `chordOrgan`, the dusty keys and the hoover do.

**The renderer was clicking (v1.456).** `tools/wa2.js` evaluated a-rate automation per 128-sample
block as a straight line between the block's two ends, so a step inside a block -- an envelope's
`setValueAtTime(0,t)` on a gain whose default is 1 -- was smeared across it and a note's onset went
through at up to full gain: clicks of up to +8 dBFS at the voices' outputs, sized by where in its
2.9 ms block a note fell. Inside a block where an event falls it now evaluates per sample, as a
browser does. Withdrawn with it: v1.453's 14 bars of 6-8 dB chord-guard limiting (rendered
correctly, neither guard takes a decibel in any bar of that record), the second half of the review's
item 5, and the kick and snare peaks over full scale the level lab first reported. The chord lane's
+8 dB is real: `laneMakeup` (7.96 dB) restores the level of the stage it replaced at v1.280. The
emulator also gained ConstantSourceNode, for the summed layers.

**The percussion outside the plan (v1.456).** Measured and left for a listening decision: at the
voices' outputs, at the reference velocity, perc 1 measured -49.3 LK and perc 2's modes -24.6
(bleep) to -40.9 (shaker); in the mix perc 2 sat 7 to 9 dB over perc 1 (v1.455). The perc 3 modes
spanned 27 dB, rubber -25.0 to wood -52.0 (wood is noise through a Q 14 bandpass). And psytrance and
jersey club asked perc 3 for `click`, hyperpop for `metal` -- perc 2's modes -- so all three played
perc 3's wood. v1.457 answered both.

**Perc 3 plays the modes its styles ask for (v1.457).** A voice with modes plays its last branch for
a name it does not know -- perc 2 its metal, perc 3 its wood, the snare its classic -- so a style
that asks for a mode its voice lacks gets another sound without a word. The `prc3Modes` in
`STYLE_PROFILE_DATA` now name the perc 3 mode nearest, by measurement, to the perc 2 sound meant:
perc 2's click (2.4 ms, centroid 11.9 kHz, noisy) is nearest perc 3's burst (22 ms, 10.4 kHz,
noisy), its metal (34 ms, 776 Hz, tonal) nearest the zap (25 ms, 1.6 kHz, tonal). Psytrance `zap zap
burst`, jersey club `zap burst rubber`, hyperpop `zap zap rubber`. Compared field by field over 424
records against v1.456, 24 differ, all of those three styles, in the profile snapshot each record
carries and its fingerprints, and 10 of them in `voice.prc3.mode`; nothing else moved.
`ax-stream-fingerprint` re-baselined with that line.

**Every asked mode exists (v1.457).** `bs-every-asked-mode-exists` collects every mode the style
profiles and the archetypes name, and every mode 636 composed records drew (the composer's fallback
lists and the percussion orchestra included), plays each on its voice (`playPerc2`, `playPerc3`,
`playSnare909`), and compares the graph it builds -- every node's type and parameter values, under
fixed seeds -- with the graph of a name no voice has. Only the voice's own last branch may match it.
Against v1.456 it fails on click and metal. A profile may name a mode only together with the branch
that plays it.

**The percussion sits at the hats (v1.457).** `LEVEL_PLAN` gains `perc`, `prc2` and `prc3`, each
`{ref:"closed hat", sameAs:"hat", lk:-35.8}`: every hit of perc 1, 2 and 3, whatever mode the record
drew, delivers the closed hat's per-hit loudness before the fader, and the faders as the engine was
voiced (`MIX.perc` .65, `prc2` .47, `prc3` .72, `hat` .9) set the balance. `LEVEL_CAL`, in dB: perc
1 +12.4; perc 2 bleep -11.8, click +4.2, latex -7.3, metal -3.8, rim -4.6, shaker +5.3; perc 3 burst
-8.3, conga -7.1, rubber -10.3, timbale -4.3, wood +13.4, zap +3.2. A mode is measured as the mean
over up to 24 records that draw it, perc 1 on both pitches. Measured first (`tools/lane-balance.js`,
the first peak of twelve records): perc 1 sat 40.3 LU under the mix, inaudible, with the hats at
-21.8 and the clap at -30.1. After: perc 1 -28.0, perc 2 -32.8 (3.6 LU under perc 1), perc 3 -27.0
(-28.2 to -22.8 whatever it drew), the hats -21.9, and the whole mix moves by at most 0.03 LU.
Everything that plays through these voices moved with them: perc 1's fills, gestures and phasing
copy, perc 2's micro ghosts, the cue's quiet shaker, the percussion orchestra.

**Calibration behind the envelope (v1.457).** The percussion envelopes ramp exponentially to an
absolute floor (.001), so a hit started louder also decays faster: scaled through the velocity, perc
1 (+12.4 dB) came out 1 dB short and the rubber (-10.3) 1 dB long. `calNode(g,f)` puts one gain of
`f` behind the envelope gain `g` (it returns `g` itself when `f` is 1), and the pan, the meter and
the sends take it from there. Measured after: every percussion variant -35.78 to -35.80 LK, the
closed hat -35.79. A voice whose envelope ramps to an absolute floor is calibrated this way, never
through its velocity; `fxOut` (v1.458) is a gain behind the voice for the same reason.

**The timbale's crack, through the voice's output (v1.457).** The crack was wired straight to the
output, past the pan, the sends and the meter -- the defect v1.443 took out of perc 2's rim. In
`playPerc3` both parts of the timbale now meet in one gain (`og`) and leave through the voice's one
panned, sent, metered and calibrated output.

**Loudness, balance and the level lab (v1.457).** `tools/lib/loudness.js` measures BS.1770
(`momentaryMax`, the loudest 400 ms window; `integrated`, gated). `tools/lib/balance.js`
(`laneBalance`) and its command line `tools/lane-balance.js` render a stretch of each record's first
peak once and measure each lane's meter input against the whole output, in LU; `tools/lib/song.js`'s
`rawnode:['lane:<ch>']` returns what a lane's meter hears. `tools/lib/levels.js` (`levelLab`) gained
`perVariant`, perc 1 on both pitches, and the percussion orchestra. `se-level-plan` holds the three
lanes against the closed hat as measured and, new section 5, the balance at its own scale: over the
first peak of eight records perc 2 sits under perc 1 (-3.8 LU), the three lanes under the hats, and
perc 1 within 10 LU of them (8.3); against v1.456 it fails two checks. Found on the way: a solo
cannot measure a lane, because five voices had no mixer row (a sixth turned up at v1.458), which is
why the balance reads each lane's own meter; the first half of that reason, still in
`tools/lib/balance.js`'s header, is out of date since v1.458.

**The FX channel (v1.458).** The transition effects -- `playRiser`, `playImpact`, `playRevCym`,
`playDerivedReverse` (the record's own reversed performance, which stands in for the reverse cymbal
before a peak), `playBreath`, `playDubSiren` -- were the only voices that never asked `lvl()`, so a
mute, a solo or MUTE ALL left them playing (and the reversed performance metered on an `fx` channel
that did not exist). They are a 25th mixer row now: `MIX.fx` at 1, and since `MIX` is the register
(v1.298) the meter, the VU, the strip, M and S and MUTE ALL follow from the one key. Each event
leaves through `fxOut(out)`, one gain at `lvl("fx")`, metered on `fx`; muted or soloed away it
returns null and the voice builds nothing. A muted reversed performance is chosen and silent
(`playDerivedReverse` returns true), not handed to the reverse cymbal. The dub siren is all send, so
its gain feeds both the big delay (`cdIn`) and the hall (`cRvIn`) -- it had metered on the chord row
-- and its three `RND` draws still come first, in the order they always did.

**The FX channel changes no sound at its default (v1.458).** Rendered against v1.457 across a riser,
a reverse cymbal and an impact on two records: identical but for a few hundred samples that differ
by one float rounding step (3e-8, -150 dBFS) -- the order in which the bus adds its inputs, now that
an FX event arrives through one more node. The explanation page's mixer count is read off the engine
(`howMixCount: Object.keys(MIX).length`, 25), like its other numbers.

**Muted is silent (v1.458).** The invariant: every voice takes its level from `lvl()`, directly or
through a channel gain that does, so the mixer's mutes and its solo reach everything that plays a
note. `bt-muted-is-silent` (serial) plays three simulated nights of the real DJ loop, each in a
process of its own, and attributes every audio source started on the live context to the function
that started it. With MUTE ALL nothing that plays a note starts a source (the named exceptions are
the drone bed, which takes its level from the mixer every bar, and the engine's audio-clock timers);
with the kick soloed the FX start nothing; and, as the control, unmuted they do -- riser x23, impact
x18, reverse cymbal x6 over 20 minutes. Against v1.457 it fails both: muted, the riser x23, the
impact x16 and the reverse cymbal x4 played on.

**One clock where it matters (v1.459).** Item 6 of the v1.454 review read the timing as mixed: notes
on the audio clock, settings written at `NOW()`, the DJ's timers on the wall clock. Measured first:
`tools/timing-census.js [minutes=20] [--json out|-] [--visible] [--plant]` plays a night with the
tab hidden (the 2.4 s lookahead) and times every write the scheduler makes to a long-lived parameter
against the step it belongs to. None of about 40,000 writes to a sounding deck or the master is
timed `NOW()` ahead of its step; the ~1,100 that are all set up the deck being loaded, before its
first step (`applyMfx`, `setLowEnd`, `parkDeck`, the mastering topology -- v1.370's "the deck is
silent at this instant", by design). A write a little before its step but after `NOW()` is
micro-timing on the step's own clock (the duck going with a kick the groove pushes 20 ms early). The
DJ's wall-clock timers are the commission theatre and the closer, and each already had its render
path. So the model is one clock where it matters, and `bu-one-clock` (serial) holds it: the night, a
planted `NOW()` write the census must see (~180 writes, up to 2.4 s early), and the speech entry
below.

**Two events moved onto the music's clock (v1.459).** A speech section that catches up with a deck
already inside its section started 150 ms after its file arrived, on the network's clock; it now
enters on the deck's next downbeat with the whole bars left (four or more), from `deckNextBar(d)`:
`{t, steps}`, the steps to the next multiple of 16 counted on from `transport.nextT`. The closer
stopped the transport after a four-second `setTimeout`, which a busy or hidden tab stretches; it now
stops after four seconds of audio, `atTime(NOW()+4, ...)` live and `RENDER.stopAt` in a render.
`aq-v1405-fixes` reads the closer on the audio clock. An event that arrives on the network's clock
or the page's enters on the deck's.

**No tool patches the engine (v1.459).** `tools/lib/song.js` used to read `musicRenderJob`'s source,
replace its 32-bar cap and its deck-building line, and evaluate the result, so a tool depended on
the exact text of the engine. `musicRenderJob(job)` takes options instead: `maxBars` lifts the cap
(the Music Lab keeps 32), `meters` builds the lane meters (`initMeters`), and `onAudio` is called
once the graph exists and before the decks are made. `renderSong` passes `maxBars:4096, meters:true`
and installs its lane probes in `onAudio`. A tool that needs more of the engine adds an option; it
does not rewrite the source.

**The big functions, in parts (v1.459).** Item 7 of the v1.454 review (too much in one place)
included functions of 800+ lines. Each long one was cut into named parts, called in the order the
code always ran, each handed what it reads: `playChord` 756 -> 148 lines, plus one function per
engine -- `chordDubstab`, `chordOrgan`, `chordRhodes`, `chordPiano`, `chordFelt`, `chordDusty`,
`chordPluckstr`, `chordStrings`, `chordHoover`, `chordWarm`, `chordAir`, `chordEnsemble` -- each
handed the hit as `playChord` prepared it (`C9`: its level, envelope, damper, `velN`, `toneMul`);
`bassModels` 414 -> 186, plus `bassSub`, `bassWub`, `bassLatex`, `bassGuitar`, `bassGlide`,
`bassM1`, `bassLog`; `scheduleDeckStepBody` 815 -> 191, plus seven lanes -- `stepDrums`,
`stepBreaks`, `stepLeadAndFills`, `stepPercussion`, `stepBass`, `stepHarmony`, `stepExtras` --
handed the step it worked out (`X`; only `stepDrums` hands anything on, the duck `pumpD`); `onBar`
494 -> 19, plus `barFilters`, `barTextures`, `barGestures`, `barMotion` and `barAcapella` on both
decks, then `barPrimary` (a true return ends the bar) and `barCommission` on the primary. Functions
over 300 lines: six -> one.

**The deck, built in parts (v1.459).** `mkDeckAudio` (391 -> 65 lines) builds the core -- the fader,
the DJ filter, the pump, the dry bus, the master FX -- into `N`, then calls thirteen builders in the
order the code always ran, each handed `N` and merging what it returns back into it:
`deckDrumGroup`, `deckIsolator`, `deckDrive`, `deckMastering`, `deckPercRoom`, `deckVinyl`,
`deckRumble`, `deckChordDelay`, `deckPadLane`, `deckPadWidener`, `deckChordBus`, `deckChordGuard`,
`deckArpModular`. The object `mkDeckAudio` returns is still the only way the rest of the file sees a
deck's nodes (`d.audio`): a node a builder makes but the list leaves out is invisible, the way
`mxFlt` was until v1.316, and `u-deck-audio-exports` checks every name the script reads off a deck
against it.

**How the split was verified (v1.459).** At every step: a battery of 377 voice events (every bass
model with accents and slides, every chord engine and type in each mode, velocity and tone, every
pad engine) rendered bit for bit as before; 53 records, one per style, rendered bit for bit as
before; a seeded 25-minute night (10 records, 76 DJ log lines) made the same decisions; and every
extracted function was checked to receive every name it reads. None of the parts is named `play...`:
`z-how-it-works` counts the declarations matching `^function play` as the page's voice generators
(48). The owners of v1.456 moved with their code -- `br-one-owner-per-setting` now names
`stepHarmony` as the owner of the chord return. Everything but the speech entry and the closer's
last four seconds renders bit for bit as v1.458.

**Left whole, and why (v1.459).** `composeTrackRaw` is 3,066 lines whose sections share 215 names,
23 of them reassigned by later sections and read by helpers defined earlier; splitting it needs one
state object for the composer -- a step of its own, with the composer fingerprint
(`ax-stream-fingerprint`) as its oracle. The single file and its single global scope are how the app
is opened and shared; changing that is a decision, not a refactor. The `benchShow` install stays, as
v1.406 explains (it closes over a panel it creates).

**No catch is empty (v1.459).** 134 catch blocks were empty (the review counted 129). Each now says
which kind it is. An expected failure -- an edge that is not there, a source already stopped,
storage a browser refuses, no sample library -- calls `hush(why)`, counted under its reason in
`globalThis.__HUSH` (92 sites). Anything else calls `swallowed(where,e,tellTheUser)` (60 sites),
which keeps a count and the first message per place in `globalThis.__SWALLOWED` and warns once per
place; `SWALLOWED` is now a `{has, clear}` view of that register, for the suites that break a guard
on purpose. Both registers live on `globalThis` so a failure caught while the script is still
loading finds them. `errorReport()` reads both; a click on the SCHEDULER row (`#perfView`) prints it
beside `perfReport()`, `audioReport()` and `modeReport()`. This supersedes the v1.392 empty-catch
rule: `ah-guards-report`'s lint now fails on any empty catch at all.

**The first silent failure it showed (v1.459).** The test mock's offline context could not render,
so every resampled chord in the suites had failed without a word. `tests/lib/harness.js` now gives
`OfflineCtx` a `startRendering()` that resolves a buffer -- and only an offline context has one,
because `typeof ctx.startRendering` is how the page tells a render from a live context.

**The modes register (v1.459).** `MODES` names the five modes -- `ECO`, `LITE`, `RENDER`, `NESTED`
(the resample's offline build), `BENCH` -- each with `on()` (whether it is in force), `set` (what
turns it on) and `does` (what it changes); they are still tested where they act, but what each one
is now lives in one place, and `modeReport()` names the ones in force. `offlineBuild(ctx,fn)` is the
only way into a nested build: it swaps `AC`, sets the two flags NESTED reads (`__noTap`,
`__rsBuild`) and puts back what was there rather than `false`, so a build inside a build leaves the
outer one's modes alone; under NESTED `lvl` returns `MIX0` and nothing is metered.
`bv-errors-are-seen` (serial) plays a night in each mode a listener can be in -- live, ECO, LITE --
in a process each: no unexpected failure anywhere, and the register names the right modes; a failure
planted where a record loads is reported by place; and ECO plays the same voices as often through
fewer nodes (1,961 -> 1,750 over four bars of a peak, 89%). RENDER is the sound tier's:
`sa-renders-clean` also holds a render to no unexpected failure.

**Harmony in every section (v1.460).** After the record-level floor (v1.438), composeTrackRaw checks
every section of the body -- all but intro, outro, prelude, re-entry and interlude -- for a part in
front of the pad: the chord lane or what rides its mask (arp, music box), the modular (mask `p`), a
303 or motif lead-bass (mask `bs`), the drop riff in a peak. A section with none gets `m.ch=1` (a copy
of its mask: a grammar may share one object between sections); a record with no chord lane gets one
from `floorChords()`, the floor's own generator (style stab rhythm, record voicing, stream
`seed^0x4A11C0DE`), so it is the stab the record floor would have written. `tr.harmSecs` counts the
sections given chords. The pad never counts. It runs after every lane exists and draws nothing from
the record's stream, so a record that needed nothing is unchanged. Measured over 312 records: body
bars with a front part 84.0% -> 98.9%; records with a mostly bare body section 44% -> 1% (the reported
minimal 909 record, seed 128390777, had a pad 17-21 LU under the mix and a stab its strip walk never
toggled on). `tests/bw-harmony-every-section.js`.

**The register guard is a function (v1.460).** The pad/stab register guard (v1.302-v1.390) became
`padApart()` in composeTrackRaw so the sections' floor can run it again on a padded record it gives a
chord lane late; `tests/x-pad-chord-separation.js` saw 3 of 15 records with a moving harmony go
unjudged before.

**An exposure thins, never silences (v1.460).** `exposeThin.stabRest` rests the stabs on beats 2 and 4
only when some stab of the record falls elsewhere; a record whose stabs all fall there thins by the
bar instead. `exposeThin.arpRest` rests the arp only where there are stabs to carry the harmony, and
thins it by the bar otherwise. Before, an exposed peak could lose its only harmony for 24 bars.

**A move goes where it can (v1.460).** In `musicBuildSectionMotion` the direction coin (.58 up) no longer
decides for a kind at its ceiling (`from>=lim[1]*.92`: down) or its floor (up). The groove filter's home
is its ceiling, so an "up" draw was clamped to no move and the minimum rule turned it into the smallest
move down: 53% of its moves were x0.63. The coin is still drawn (the plan's later draws stay put).
Levels (`/Gain$/`) lean down outside rising sections (.4 up). `tests/by-motion-pronounced.js`.

**Much more pronounced (v1.460).** `MOTION_KINDS` widened: filters min x2.0 within x0.20-x3.2; spaces min
x1.9 to x3.2; the groove filter min x2.6, dn .25-.40, lim .1; levels .20-1.72 (the ceiling kept: tried
at x2.0 the chord guard went from 1 first peak in 53 to 4), min 1.7; the drums half as far again (hat
highpass now clamped 4.5-14 kHz, decay caps .2/.7 s, hatGain to x1.4, percGain to x1.7). Groove-filter
resonance .5+7(1-g) on the percussion lowpass, .5+5(1-g) on the modular and arp. Medians over 300
records: groove filter 0.68 -> 3.0 octaves, filters 1.3 -> 1.6, spaces 0.85-1.26 -> 1.1-1.5, drums
0.4-0.85 -> 0.5-1.1. `af-segment-motion`, `bl-arrangement-motion-rows` hold the new bounds.

**The chord lane's headroom is shared (v1.460).** Moves carry between sections and stacked: a peak's
+4.7 dB level over a dub return the build had raised x2.05 put the chord guard 7 dB deep for 12 bars.
`ceilOf(k)` in the planner holds chordGain, dubReturn and the echo part of chordSpace
(`sqrt(min(x,2.6))`) to a product of `HEAD_CH=2.05`; a kind without room for a whole move turns down
or leaves a rising section's draw. The dub return's own ceiling stays 2.05.

**Past x2.6 the room grows, not the echo (v1.460).** The chord space move's echo send, ring
(`chordEchoRing`) and return (`spRet`) stop at x2.6 (`spEcho`); the hall send's cap rose x6 -> x10
(reached at x2.5), so beyond it the stab steps further back against the hall. `bo-chord-space-distance`
holds both.

**The curation runs (v1.460).** In `commissionNext` with RISK on, the runner-up `alt` started null and
`gs9(alt)` threw whenever the first extra candidate lost to the sketched record: "compose error ... will
retry" in the log, the record shipped uncurated -- 9 commissions in 12 on the harness, since long
before v1.455. `gs9` is null-safe and an empty runner-up slot takes the candidate.
`tests/bx-curation-runs.js` (and v1.459 fails it: 11 of 12 not curated).

**Band gestures in one place (v1.460).** `bandGesture(d,bands,kind,when,len,depth,tIn,tOut)` takes the
bands' leases (all or none), dips their gesture layers and lets them back: the pre-drop cut (in
`barGestures`) and the low cut, mid scoop, isolator stab and hat choke (in `barPrimary`) share it.
Since v1.459's split of onBar they had been two writers of `gLowFx`, which `br-one-owner-per-setting`
saw on a night that drew both.

**The resampled performance takes its trim (v1.461).** In `resamplePerformanceBody` the drive
(`makeSatCurveHR(1.6)`, written over a +/-3 domain) was fed straight from the bus with no 1/3
`satTrim()` -- three times the named drive, +14 dB at small signals, the performance clipped flat. It
has the trim and a post-gain `tanh(1.6)/1.6` (unity small-signal gain). Resampled records (7% of those
with a chord lane) had their lanes 5-11 dB over the same records played live and the guard 1.5-8 dB
deep. Every other HR shaper already had its trim.

**A resampled stab carries its velocity (v1.461).** In `stepHarmony` the loop and slice calls of
`playResampled` take `lvRS` (the bar's dub-throw or answer factor) instead of `lvC` (which multiplied
`c.v` again over a performance rendered at its velocities). A slice now plays
`min(hold, stepDur * steps to the next stab)`: choked like a sampler pad, since a slice carries the
performance's tails and echo and overlapping slices played them twice.

**RS_CAL (v1.461).** `playResampled` multiplies by `RS_CAL=1.19`, the level plan's number for the
path: over twelve records with every move held, the lane sits 4.9 dB under to 1.3 dB over the record
played live (median 0.7 under), the guard idle. `playDerivedReverse` takes x3 for the drive the buffer
lost. Over the first peaks of 53 records the chord guard works more than 1 dB on none (one in v1.460
and v1.459). `tests/sound/sf-resampled-lane.js`; `bj-chord-default-theme-order` reads the fader once
times `RS_CAL`.

**No lift on a minor-only style (v1.462).** The phrase-end lift -- a lone IV-major stab that `stepHarmony`
plays on step 14 of every eighth bar when `tr.harm.lift` is set -- is not part of the harmonic plan, so
v1.438's `chordQuality:"minor"` filter on the plan's pools never reached it, and about one deep minimal
record in eight (33 of 250) still played a major chord at the end of each phrase. The lift's condition now
ends `&&!onlyMinor`, after its draw, so the stream is untouched: over 424 records one differs, a deep minimal
record, in `harm` alone. `be-every-song-has-harmony` holds it (no lift on 150 deep minimal records; the
control, 13 of 80 tech house records, keeps its lifts). The same check of the documents corrected the How it
works count of dorian styles (22 of 53, not 23) and found the gaps listed in section 15 of the architecture
document.

**The gaps closed (v1.463).** The document check of v1.461-v1.462 listed nineteen places where the engine did not do
what its design said (architecture document, section 15). By request they were taken together; `tests/bz-gaps-closed.js`
asks each of the engine, and v1.462 fails it.

- *Kick discipline everywhere.* lpIn and hpIn had been exempt since v1.286 ("their filters govern their spectrum") and
  shared the sub with the outgoing: lpIn's lowpass started at 90 Hz, hpIn's highpass was at 66 Hz by the midpoint.
  Both are armed and traded at the midpoint in `applyXfade`'s discipline branch; lpIn opens from 300 Hz
  (`300*60^(p^2)`). The double drop sets the outgoing's `gLow` to 0 at the drop and leases it ("double drop") for nine
  bars so `bandWatch` leaves it.
- *`vocalLaneBar(tr,d,sec,bar,thOff)`*: the lead's window closes, per bar, where the chops (`m.bs`), the hook
  (peak/build/chorus), the mantra (odd 16-bar blocks, `m.bs`), the ghost vox or the vocoder would play, with a vocal
  loaded and the theme not withholding it; `laneResting` says "the lead yields to the vocal". Measured on an EBM record:
  32 syllables and no lead notes in the window (24 lead notes with no vocal).
- *`stationID`* reserves `max(when, shotBusyUntil)` + 4.3 s before its fetch and moves the window if the fetch is late.
- *The trim is a load-time write*: `applyMfx` writes `tr._earBias` and the trim only when `!wetsOnly`; the ears store
  `tr._earMul`, and `deckTrim(d,tr,undefined)` uses it.
- *Compressors.* `applyMasteringDNA` trues all five topology compressors after `setComp`, and the chosen chain's output
  gain is `(M.ceiling||.97)*MASTERING_STAGE` (-8.8 dB, the median of the old below-threshold gain over 424 records:
  clean -10.67, airy -10.41, glue -8.71, punch -7.70, dense -6.87). Rendered (ten records, two per topology, 6 bars of
  the first peak): clean +0.7..+0.8, airy +0.7..+1.0, glue 0, punch -0.2..-0.4, dense -0.8 LU, mean +0.1, peaks below
  -0.9 dBFS. The drum group gained `drumTrue` (1/hidden) and `drumMk` (the hidden make-up, written, from
  `compMakeupAt(thr,ratio,knee)`), and the squash `drumParTrue` with `drumParG = par*DRUM_PAR_MK` (15.19 dB): three
  glue records render within 0.001 LU of v1.462.
- *`playGrainPad`* takes `harmFor(tr,bar,0,"pad")`: tones `[0,third,7,12,12+third]` above the chord's root.
- *The skank's breath* is multiplied into `toneMul` for the non-saw engines in `stepHarmony` (the cutoff keeps it for
  the saw engines and the resampled path): x0.37-x1 over 16 bars on a dub stab skank record.
- *`musicBreakFrag(t,bar,st,map,pit)`*: a fragment starts at a chunk boundary (16 for preserve, 2 or 4 for
  reconstruct) or where the map stops continuing (`map[k]!==map[k-1]+1`) or the pitch changes, and runs while it
  continues; `musicBreakEvent` plays it at the tempo rate times `2^(pitch/12)`; `musicBreakKickMatches` reads the
  same fragment; `musicalMutations` no longer nulls the map and pitch for preserve.
- *Gear change*: `gearCoin` draws `r()` on non-rolling forms (as before) and a side stream (`seed^0x47454152`) on
  rolling ones; any style with a gear appetite can shift. Filter house: 25 of 300 (was 0).
- *Registry*: `MUSIC_KNOWLEDGE.styles[n].archetypes` and `MUSIC_KNOWLEDGE.hybrids` are folded after the `HYBRIDS`
  table; `archetypeListFor` and the kick check read them. `"deep house|soul house"` is `"deep minimal|soul house"`.
- *Calm adds*: on a calm character the skeleton's add odds are weighted by `wRaw(s)/mean` and pulled to `CALM_MAX`.
  At energy 8-9: offbeat eighths 47.2% -> 53.8%, odd sixteenths 27.2% -> 19.2%.
- *The quote*: the `useMotif` branch is gone, `if(!oddL) r();` keeps its draw.
- *Dealing*: `SOURCE_DEAL`, `dealDeck/dealPeek/dealTake`, `dealSources(spec)` (in `commissionNext` and
  `commissionCloser`, pinned as `spec.musicSources`, recorded as `spec.musicDealt` -> `t.music.dealt`) and
  `dealCommit(t)`; `musicBindSources` takes a dealt kit by name and hands back a dealt vocal on a speech record or a
  dealt speech on a record that is not one.
- *Small things*: `saveNight` stores `jamAmt ?? 1`; `duckSettings` clamps the amount at 1.5; `arcTargetAt(mins,
  withCrowd, phase)` and `nightPhaseAt(m)` (arcTarget unchanged); LOOP re-derives `d.barCache` with `barMutations`;
  COMPACT skips the meters, `drawArc` and `updatePersonaCard`; the floor readout moved to `%10===5` and the timeline to
  `%45===14`; the deck readouts are cached per card (`el._rv` bumped by `renderDeckUI`); the five empty promise catches
  call `hush`.
- *Fingerprint*: every record gained the `music.dealt` label; 31 of 424 differ in their bass (calm adds), 3 of them
  with the stream moved; `bc-bassline-distinctness` holds.

**The scan's findings fixed (v1.464).** At v1.463 the engine was scanned for logic and DSP errors that make the music
differ from what was meant (records through the scheduler with every voice intercepted, single voice events rendered,
whole songs rendered, the planners asked on thousands of records). 47 confirmed, 30 suspected; by request every
confirmed one was fixed, with the suspected ones that were defects. `tests/ca-scan-fixes.js` (the composer, 23
checks), `cb-scan-fixes-voices-mix.js` (instruments and mix, 24) and `cc-scan-fixes-scheduler-dj.js` (scheduler and
DJ, 23) ask each of the engine; v1.463 fails all 70.

- *The browser's dispatch, in Node*: `tools/lib/dispatch.js` (`withBrowserDispatch`) publishes each `MUSIC_VOICES`
  function on `globalThis` before `musicInstallAudio();musicInstall();` and rebinds the local names after it, so a
  bare call reaches the wrapper as in the page; `tests/lib/harness.js` and `tools/lib/page.js` use it (event counts
  had differed on 45 of 104 records). `tools/wa2.js`: a buffer source's `start(t,off,dur)` duration is buffer time.
- *Harmony*: `blendStyles` takes `chReg` from the dominant side; `voicN` adds the ninth as `toMode(2+chOff)-chOff`;
  `triadSnd` reads a degree's triad where the chords stand (`jazzProg` not licensed when `chOff`); a third-less
  identity is mapped through the mode when a minor style has pivoted to its relative major (`pivoted`); `tr.harm.voic` replaces
  `shapeMaj`/`shapeMin`, and `PLAN.shape(tr,f,mj)` moves it through the scale (third overridden to the bar's quality,
  cached on `tr._shape`); `harmNote` takes chord tones from `PLAN.chord` in the fixed language and from the shape
  plus the root otherwise, strong notes nearest in-scale chord tone first; `rootlessVoice` uses `scaleSecondAbove`,
  the fill run `scaleStep`, the pad ninth `scaleSecondAbove(tr, rt-sh)`; the lift is built `rootMidi+24+5`, only when
  `harmFor` says f 0 and the home quality; the swing degrees are `[t,alt,t,t]` (major `[t,alt]`), the dorian loop
  fallback tests its content; `toMode` on the motif lead's cells, the night quote, the vocoder and the drop riff; the
  third-less voicing; the anthem's export `rootMidi+12+(p-36)+sh`; `keysWing` and `harm.lang` read `tGenre`.
- *Rhythm*: the Markov table above; `hardBassLaw` (a contract's hard `bassRule` before `analordOdds`/`accentOdds`);
  analord and the EBM hammer write `st<(oddL||16)`; the archetype pass's `free` excludes `kickSet` and its moves wrap
  in `LL=oddL||16`; the accent threshold is the line's top third (`vRank`); the vox-led clearing only on a 16-step
  perc 2; the dembow dodge's `occD`; the auto-gain after the harmonic floor; `FOLKRUN` from the key's tonic,
  `arp.shape=null`, `arp.folk=true`.
- *Instruments*: the choke and the kit's choke `cancelHold`; `subEnvelope(gp,t,L,atk,holdEnd,end,lin)` on moog,
  motif, reese and wub; the felt's `tA=tt+.004+k*.001`; the flip's `(F.gate+.06)*rate`; `bpQ(vc,q)` =
  `10^(q/20)` on the bp colour, `LEVEL_CAL.bassBp` {303 1.756, moog 1.226, motif 1.484, reese 1.572, psy 2.494}
  multiplied in `playBass` (`acidVoice`'s `calBp`), `LEVEL_CAL.bass` {moog .785, glide 1.288, latex 1.318, wub 1.718,
  bassgtr 1.531, m1 1.862, reese .769}; the click's `cd=.008*clamp(dec,.4,3)`; the kit cap's 40 ms fade; the arp's
  `.5` hall send.
- *Mix*: `barMotion` steers `cpp` and `vpp` every bar (and `vpp`'s ring); `deckChordDelay` builds `vdIn`/`vpp`/`vwet`,
  `deckChordGuard` `vLp`/`vRet` into `fastIn`, and the eight senders feed `A.vdIn`; `pingPong`'s loop Q −3.0103;
  `echoThrow` fades `pp.out` 9.5–11.8 s; `mdGlueMk`/`mdPunchMk`/`mdDenseMk` = tanh(q)/q in `applyMasteringDNA`;
  `MFX_QMAX` 3.3, `MFX_Q0` .9, `mfxRideDrive(A,q,when,tau)` on `mxSatIn`/`mxSatOut`; `COMP_LOOKAHEAD` .006,
  `LANE_ALIGN` .012, `fastIn`/`fastDl`, `drumAl`, `duck()` at `t+LANE_ALIGN-COMP_LOOKAHEAD` with `duckValueAt` for a
  param without cancelAndHold; the bed's and the drone's `mu`, written by the paint loop; `PAD_ECO_BYPASS`
  (−2.79 dB) and `padEcoBy`; LITE calls `setEco(true)`; `BUTTERWORTH_DB` −3.0103 on `fx.hp`, `hpf`, `bassHP`, the
  rumble's `rHp`/`rLp`, the lead's and the resampled lowpass; `HP_PARK_Q` [−5.333, 2.323] through `hpPark` in
  `parkDeck` and at a blend's end; `setStutter` starts at the next transport beat; the closer ramps `masterFade` to 0
  by `tEnd−.05` and stops the context at `tEnd`.
- *Scheduler*: `barCommission` `!state.slamPending`; the slam's and the double drop's fader `setValueAtTime(0,T-.002)`
  then `linearRamp(.9,T)`; the JAM button resets `preMatch`/`targetBpm` and cuts `totalBars` back to `_writtenBars`
  or the blend window; the orchestra through `pOut` × `mvPG`; `exposeThin.pad` false on a pad motif; the touch's
  split chord passes `chordN` and `noSub` (all but the lowest) and keeps the velocity, `nN` in `playChord` and the
  engines; `scheduleDeckStepBody`'s `strike(voice)` registry (`gPerc`/`gPrc2` worked out there), perc 2's fill
  `!(DP.prc2&&!fgGut)`, the triplet's first slot, the micro ghosts off perc 2's hits, JAM's open hat `!DP.oh`, the
  turnaround's `kickHit` and stutter `turnKill`; `hatsCut` on the ghost hat; `bandLease(d,"f","filterDip",…)` and
  `barFilters`' `!bandHeld(d,"f")`; the body returns `"silence"` for CONTRAST and a rewind's hold and the pickup asks
  for it; the resampled loop's `rsTempoOK` (|bpm/transport − 1| < .004), a window a bar from `(bar%2)·16` steps, and
  slices otherwise; `musicTouch`'s `useB` by `bassAlt`.
- *Music layer and DJ*: `musicalMutations` nulls only the variations off budget (the markers stand unless they touch
  the motif's lane); `persistent` protects the second section and the exposures, not every one; `dealSources` draws
  `spec.seed` first (`_dealtSeed`, deleted on a retry) and `dealPeekWhere` deals one deck per library; the RISK extras
  compose with seeds of their own; `composeBridge` resets the music layer's plans and drops the sustained voices;
  `musicInterruptWindow` (heard before, back after, or −1), the plan's withhold from one hearing; `musicThemePlan`'s
  `IMPL`; the pad's 'distant' ×.7 on top of its level and 'open' ×1.6 on its filter, the anthem's 'distant';
  `musicalFrame` reads the theme through `themeAt`; `musicLowEnd` for every record; `planCommission`'s inward branch;
  a homecoming lands on 1 and is marked `home`; `kitReplaces` in the motion pool, `musicBindSources` before the
  motion plan; `musicalAllow`'s vox events by phrase id; the music pickup's bass through `bassHP`.
- *Fingerprint*: re-baselined (b8186096-d8f04436), the field-by-field comparison over 424 records in its log: every
  record's `harm`, 246 `gainTrim`, 240 the theme, 226 the bass, 205 `prc2Pat`, 141 the chords, 41 the motion plan, 29
  the interruption; on 8 dark electro records the contract's bass law moved the stream.

**Dub techno less full, and the open hat wins (v1.465).** By request after v1.464 (the pad left low and the
resonances as they are). `tests/cd-dub-techno-thinned.js` asks each of the engine; v1.464 fails all 12 checks.

- *The hi-hat*: `stepDrums`' closed hat sounds only where `!DP.oh` (`hatSounds`), its draws taken; the ghost and the
  cue's second ghost keep off an open hat's step; the open-hat block chokes `d.ohGain` at its own time (`cancelHold`,
  8 ms) before it strikes.
- *The registry* (`STYLE_PROFILE_DATA["dub techno"]` and its contract's `hard`): `chordChanges:false`, `stabEvery:2`,
  `bass:["sub"]`, `chdMode:["stab"]`, `stabs:[[7],[2],[7],[10],[15]]`, no `cloudOdds` (the contract: `cloud:false`,
  `cloudOdds:0`); the archetypes "stab and return" and "derived chord wash" play `chdMode:["stab"]`.
- *The composer*: `stillHarm` holds `hPlan` static (the `jazzProg` draw is skipped on a still style, the plan's `hr`
  is drawn either way), takes no lift (tested after its draw) and no rootless voicing (after its draw), and marks
  `harm.still`; a cycle style skips the NRG-CP stab corpus (the roll drawn either way); `stabEvery`/`stabPhase`
  (`stabEvery-1`) on the record when the style declares one and the record has no riff or skank; the dub plan's gap
  is the pair `[g0,g0+1]` on a cycle; the auto-gain counts `chords.length*.18/stabEvery`.
- *Playback and export*: `stabBarOn(tr,bar)`; in `stepHarmony` a cycle record's `c0` is dropped off its bar and when
  it is not one of the record's own stabs, the cue's `thin` and `rot` do not apply, and `echo` becomes `cycThrow`
  (the send ×2.4, the dry ×.6, no ghost hit); `exposeThin.stabRest` by cycles; the music pickup skips a cycle
  record's stabs; `exportMidi` writes chords on `stabBarOn` bars; `resamplePerformanceBody` renders the pattern on
  the stab bar only, with no moving upper voice on a still or cycle record and no pickup on a cycle record.
- *Fingerprint*: re-baselined (8a3ae6c6-93fba83e); over 424 records the 8 dub techno records differ (with the skank's
  draw gone, the stream after the stab rhythm moves) and the other 416 are identical.

**The kick is OpenKick, and the kick-drum-engine.md levers are pulled (v1.466).** By request: "Replace the current
kickdrum engine with the one attached here, and afterwards implement the suggestions you made in the
kick-drum-engine.md document". `tests/ce-openkick-kick.js` checks each of the parts below (33 checks; sections 2-7 fail on v1.465).

- *The engine*: `openkick/` holds the delivered `openkick-engine.js`, `ENGINE.md` and `openkick-selftest.js`; the
  page embeds the engine as `function OPENKICK_FACTORY(){...}` and `const OpenKick=OPENKICK_FACTORY()` -- the UMD
  wrapper replaced (inside a Node module it would have taken over `module.exports`), the rest byte for byte; the
  named factory is also what the render worker is built from -- and the suite replays the self-test on it.
- *The registry*: `KICK_FAMILY_DATA` (twenty families: `set`, `draw`, `tune`, `fifthOdds`, `tempoExp`, `velDrive`,
  `kit`, `lvl`, `label`) next to the other tables, `MUSIC_KNOWLEDGE.kicks`, the recipe's `kickFamilies`; every style
  profile names its `kick` (after its rumble range); seven contracts force `kickFamily`; `rumBody` on hard techno and
  big room techno (profile and contract); `STYLE_MOTION_DATA` gives tech house, hard techno and minimal 909 the
  kick's tone move and adds big room techno, psytrance, rubber techno and gqom; every producer's motion list moves
  `kickTone` up (KASKO first); the planner treats `kickTone` as a musical lane where the style lists it.
- *The composer*: `kickDraw` (the four v1.465 draws still spent on the main stream), `kickLowEndClass`, the organic
  kick scaling gone (the organic styles play the played family), `voice.rum` keeps its value under the sustained
  class on a `rumBody` style, the record's `rumBody`; in the music layer `kickLean` replaces the two pulls (their two
  jitter draws kept), `kickLogDrum` replaces the log drum's f1/dec/sub lines, the sustained rumble cap skips
  `rumBody`.
- *The renderer*: `playKick` (same signature) plays a cached buffer through `kickEntry`, `kickVariant`, `kickSteps`,
  `kickChoke`; `kickPrepare` in `loadDeckBody` and at the commission (and the bridge's), its renders in a worker
  (`kickWorker`, `kickPost`; `kickPrepareLocal` without one), the cache's pins in `kickPinned`; `kickVoiceOf` maps a
  pre-v1.466 voicing to a patch and a call without one to `KICK_DEFAULT_VOICE`; `LEVEL_PLAN.lanes.kick`; `kickKitLvl`
  in `stepDrums` and the drop riff; the triplets play `kickV`; `kickDescribe` in the deck panel and the log;
  `ruleFmt` reads a kick profile; the bench's producer line shows the sweep lean; How it works counts the families.
- *Tools*: `tools/kick-lab.js` rewritten for the patches (families, tuning, level, variants, KICK TONE);
  `tools/kick-gallery.js` writes every style's kick to `kick-gallery/`; `tools/lib/levels.js` measures the kick by
  family, so `se-level-plan` holds every family to the plan.
- *Fingerprint*: re-baselined (9bf98a28-5e9bdc39); over 424 records every record's kick, its rules (the recipe
  carries the families), the palette fingerprint and the new `rumBody` differ; 171 the motion plan, 102 `lowEnd`
  (the bass and pad highpass follow the tuned kick: on the sustained records the bass highpass from 65-75 Hz,
  median 71, to 70-95, median 83, 13 of 99 at its 95 Hz ceiling), 16 `voice.rum`, 3 `voice.bass` (a split
  crossover); no other field.
- *Found in review*: the boom's drift had left its tail a median 1.5 semitones flat (tuned at 300 ms now, the drift
  1-3 st); the variants had rendered on the main thread (the worker); a second cut could reopen a gain on old
  WebKit; a commission could evict a queued record's kick (the pins, and 128); the lean could pass 48 semitones.

**START works again (v1.467).** By request: "Clicking 'Start the set' doesnt do anything". v1.466 embedded the
OpenKick engine with its header comment as delivered, and the header's usage line holds a closing script tag. A
browser's HTML parser ends a script at the first closing script tag it meets, inside a JavaScript comment as well, so
the page's script ended at line 10688, mid-comment: a syntax error, and none of the app ran -- START had no handler.

- *The fix*: the header's closing tag is written with a backslash; the header sits outside the engine's factory, so
  inside it the engine is still the delivered file byte for byte.
- *Why no suite saw it*: each read the script up to the LAST closing tag in the file and evaluated it inside a
  function. `tools/lib/page-script.js` now reads it where the browser does, for the harness, `tools/lib/page.js` and a
  pre-flight in `run-all` (a closing script tag or a comment opener inside the script is an error naming its line).
- *The page as a browser has it*: `tests/a-start-button.js` runs the script as a classic script (vm: its declarations
  in the global scope), presses START through the button's own handler, plays a minute of the clock, and gives the
  page a browser's Worker on a real thread: the overlay goes, the clock runs, the record and its kicks play, no step
  throws, nothing is swallowed, the kick's worker answers every job and no kick is rendered inside the scheduler. It
  fails on v1.466, as do two new checks in `ce-openkick-kick`.
- Composition unchanged (fingerprint 9bf98a28-5e9bdc39).

**The ensemble's stab is a dark poly stab, and deep minimal's chords carry more effect (v1.468).** By request: "Can you
improve the synth sound on the chords track in the following song, it sounds really corny" -- a deep minimal record
(seed 761754385) whose offbeat Am7 stab was the saw ensemble -- answered with "every saw-ensemble chord", a "dark poly
stab", and "increase the amount of effects (e.g. ping-pong delay) on the synth".

- *The voice*: struck, the ensemble was a supersaw (five oscillators a note, the outer pair 10-15 cents out, a pitch
  sag, a resonant snap to 1.35-1.85 x the cutoff, a +/-0.7 fan, a noise breath; centroid 2.1 kHz on the record's
  chord). `chordPolyStab` replaces it for stabs and plucks: two oscillators a note, a dark 24 dB lowpass with a little
  emphasis and a quick snap, a narrow image (centroid 0.72 kHz; the attack 4 dB punchier, the body shorter, the drive
  cleaner, -31.4 dB against -29.1). Held, the ensemble is unchanged. 31 of the 38 styles that list the ensemble play
  it struck; the 7 that only hold it do not change.
- *The level*: `POLY_STAB_LVL` and `POLY_STAB_TRIM` put each waveform at the plan's -20.0 LK (the level lab).
- *The effects*: deep minimal's profile declares `chdFx:{dly:1.8, rev:1.35, ring:1.4}`, carried as `voice.chd.fx` and
  applied after the producer's pull (`musicApplyProducerDNA`) and in `chordEchoRing`; on the reported record the echo
  send .43 -> .78 and the hall .48 -> .64, and on its stab bars the echo and room went from 15.4 dB under the stab to
  11.4. The style rules panel shows it ("chord effects").
- *Tests*: `tests/cf-poly-stab.js` (24 checks, 10 fail on v1.467); `bi-chord-pad-voices` and `bm-chord-motion-heard`
  revised for the held ensemble and the longer ring at rest. Fingerprint 1462656e-a4327829: the 8 deep minimal records
  of 424 differ in their chord voicing, the rules and the palette fingerprint, no other record or field.
- *Listening*: `chord-audition/` holds the record before and after (dry hits, the chord lane alone, the mix).

**Two records at once, shown (v1.469).** By request: "when the system mixes between two songs, show the arrangement of
both songs ... including something for the grid? Maybe fade one pattern out, the other in, and the arrangement shows
temporary two lanes?" -- then "yes" to the design.

- *The source*: each deck's fader, cut, three isolator bands, the hands' three band gestures and its two DJ filters keep
  a log of what is scheduled on them (`uiTrack`), evaluated with Web Audio's rules (`uiAt`); `deckMixAt` and
  `laneShare` turn it into a lane's heard share. No owner of those params reports anything: the views read the schedule.
- *The moment*: `blendView` -- both decks playing, the incoming the deck loaded last (`loadSeq`), the overlap from
  `state.mixWin` (`mixWinStart` at a blend's start and a double drop's), the progress, the move (`TRANS_FX_LABEL`) and
  its trade marks.
- *The arrangement*: `drawArrangementDual` -- two compact strips (`arrBuild` with a row height, `arrLanes`), the panel
  at most 1.7x as tall, each lane at its share, the overlap tinted and joined, the line between them; `arrFoldStart`
  dissolves them into the single view after the handover.
- *The grid*: `gridDualSync`/`gridDualPaint` -- two layers per cell (fill for the outgoing, outline and fill for the
  incoming) at each row's share; `gridCellOf` is the one reading of a cell.
- *Tests*: `tests/cg-blend-view.js` (20 checks: the log's rules; a plain blend, a bass swap, a wizard cut and a double
  drop through the scheduler; no blend view for one record or on the bench). Composition unchanged.

**The house window by default, and the tape's wow a pitch (v1.470).** By request: "in the current default state ('what
plays next') the DJ-set moves too fast out of the danceable music selection. Make 'house' the default for the tempo
slot", and, on a downtempo record (seed 1332212240), "the wobbling of the pitch in the chords track is a bit too much".

- *The tempo window* starts at 118-128 (`TEMPO_WIN_DEFAULT`; the fields and the preset menu show it): 31 of 53 styles
  qualify, and the walk keeps to them. A resumed night keeps its own window (`resumeTempoWin`), full range included.
- *The wobble* was the deck's tape stage, not the felt piano: the flutter's swing bent the pitch by 2π × rate × swing
  at a rate each deck drew at build (0.9-2.3 Hz), 21-54 cents on the reported record. Now the rate is the record's
  (0.45-1 Hz) and the swing is solved from it: 2π × 0.8 × flutter on either deck, the reported record ±18.9 cents at
  0.65 Hz, measured on a tone through a real deck (`tools/lib/wow.js`). The deck's LFO is on its audio object now
  (`fltLfo`). Composition and the contracts' flutter checks are unchanged.
- *Tests*: `tests/ch-tempo-and-wow.js` (13 checks) and, in the sound tier, `tests/sound/sg-tape-wow.js`.

**The second scan's findings fixed (v1.471).** By request ("fix them all"), after the v1.470 scan for places where
what you hear is not what is meant (`scan-v1.470.md`: 48 findings, S1-S48, and one DSP suspicion, C2, which real
Chrome then confirmed). Every one is fixed and measured before and after; sections 1-9 describe each change where it
now lives. Seven new suites -- `ci-scan471-phrase` (19 checks), `cj-scan471-composer` (18), `ck-scan471-bass-kick`
(25), `cl-scan471-mix` (25), `cm-scan471-dj` (22), `cn-scan471-transitions` (29), `co-scan471-instruments` (21) -- and
two in the sound tier, `sh-scan471-bass-kick` (4) and `sj-scan471-instruments` (6); every section fails on v1.470.

- *v1.470's own regression (S1)*: the house window clamped requests too -- drum & bass at 128 BPM, downtempo at 118 --
  and a theme steered to members it shut out. A request the window does not admit plays in its own band and the walk
  comes back after it (0 of 22 -> 22 of 22 in their own band; after one, 24 of 24 walk records back in 118-128); a
  steer passes `walkOk` when taken, the theme picker steers among the members the walk admits and counts those
  outside; an interlude is planned only where its style and the window admit the tempo it keeps, never for a request
  (after a d&b request it had been IDM at 174 BPM).
- *Phrases count from their section (S3)*: `phraseAt`, `phraseStarts` and `hookStep` for every phrase device, the
  blend's trades included (`blendTrades`). Two records in three have a section off the bar-0 grid: mid-phrase fills
  2,579 of 4,547 -> 0 of 4,974, turnarounds 901 of 1,255 -> 0, every festival drop opens on its riff (it came eight
  bars late), no withhold crosses a section (177 of 213 had, 125 a drop), and a blend's trades land on both records'
  phrases 393 times in 400 (a 24-bar blend had traded its lows 12 bars in, mid-phrase on both).
- *The fills (S4, S9, S17, S43, S44)*: the borrowed two-bar fill fired every second bar (chillwave seed 801: 5.8
  snares on its odd bars, none on its even) and cancelled the boundary's fill (0 of 217 kept): `ensFillBar`, and the
  boundary fill stands (217 of 217). CONTRAST stood down for fills that never played (before 31% of drops into a peak
  neither was heard): `fillB` asks for one that sounds. The jam rides played 48 of 451 and claimed the bar anyway:
  they stand down only for the motif, and only a ride that plays claims it (132 of 460). The chord strikes once a step
  (`chStruck`).
- *The bass (S2, S8, S24)*: 26-83% of the groove styles' slides came from a pitch the line no longer played, the sub
  swept from the wrong octave (G2 to G1, 83 -> 49 Hz where both sit at 49), and moog, motif and reese were listed as
  gliding with fixed oscillators. Sources are read again after the last pitch pass and played from the pitch the bass
  last played (`d.bassLast`: slides from another pitch 389 of 632 -> 0 of 511); the three glide over 70 ms, the psy
  pluck leaves `BASS_GLIDE`, and every writer asks it. The 303 passes the bass highpass (`bassOutFor`). `voiceDrive`
  takes the moog's and reese's clipper out: a deep minimal moog at +3.7 dBFS into its curve, 83,385 samples past its
  end in 8 bars -> -2.4 dBFS, none.
- *The kick (S13, S14, S25, S27)*: the knock 3.8 dB back under the log drum (`KICK_KNOCK_LVL`: -14.2 -> -18.0 LK a
  hit; amapiano seed 303's kick lane -16.4 -> -20.2); the gear change retunes the kick (`kickShifted`), the low tom
  and the modular (`modularMidi`), which had stayed in the old key through 23-32% of those records' bars; the click
  filter held under a fifth of the rate (it ran away at 24 kHz and below, up to 11 dB light); kicks rendered where the
  closer, CLOSE, codes, favourites and replays are queued, not inside the scheduler; booms to 2.5 s (cut at 1.4, at -23 dB); register B a
  fifth through the scale (33 of 88 phrygian notes a natural 2nd -> 0).
- *Sketches and the auto-gain (S11, S12)*: a sketch leaned a developed palette twice -- KASKO's click +15% meant, +35%
  heard; VELDT's -18%, -32%; deep minimal's echo x1.76, x2.04 -- and all 144 alternatives of 48 commissions played
  their base's trim; a developed palette now says so and carries no trim. The note-counting trim widened the
  first-peak spread it exists to close (1.49 LU without the trims, 1.80 with); `autoGainLoudness`/`autoGainTrim`,
  fitted on 113 rendered first peaks (`tools/gain-lab.js`), bring 28 records of 14 styles from 1.68 LU without the
  trims to 1.16 with them (range 7.7 -> 5.5). A bridge's trim never lifts it.
- *The composer's smaller ones (S23, S26, S28, S29)*: a stab cycle brings its chord mode and stabs into the blend it
  leads (89 of 800 dub-techno-led blends had borrowed them); the pad's ninth leaves the bottom of the bed (a second
  there on 82 of 121 pads); the archetypes' spread and top-late chords are the touch (`musicArchetypeTouch`); the
  corpus kick keeps breakbeat electro's "no kick on 2 and 4" (20 of 337 records -> 0); the anthem reads A-A-B-C and
  the lift cue "the chords turn over".
- *The kit and the voices (S5, S30-S35)*: on the plan's meter a sampled clap had sat 13-16 dB over the synth clap,
  perc 3-11, the hats 3-7, the snare 0-5, and "layer" put a clap 8 dB over: `kitLoud`/`kitGain` and five kit lanes
  (316 files, each within 0.2 dB), `KIT_LAYER_DB` -7. The Firefox choke's 11 dB step is gone (`envAt`); the pad's
  sub-octave swells with the pad instead of thumping 24 dB over it (155 of 155 strikes keep it); a chop's gate closes
  with its syllable (a click on 16 of 16 short ones); the pad lane is measured as it plays, -18.4 LK, every engine
  within 0.02 dB; strings play out their release (cut 27-34 dB under the peak); the air pad sings toward "ah".
- *The mix (C2, S7, S20, S21, S22, S36, S45, S48)*: Chrome 155 delays an oversampled shaper 128 frames at 2x and 192
  at 4x, so the drive's empty dry leg combed every throw, ride, build and burnout 2.9 ms apart (notches at 172, 517,
  862 and 1207 Hz, 40-55 dB deep): `dwsDryOs`, and a census of 715 driven voice shapers, the deck and the master finds
  no other shaper beside its bypass. A snap completes as its beat reaches the isolator (`BAND_SNAP`: the drop's first
  kick -2.2 to -2.9 dB, a 55 Hz test kick -4.3 -> 0.0); every open lowpass parks flat at 20 kHz (the hats had been
  +3.0 / +5.0 / +5.6 dB at 14 / 16 / 17 kHz; every lane now within 0.3 dB to 17 kHz); the arc's crush rides a wet
  amount on the clock (it swapped curves 0.14-2.4 s early); SATURATE holds +2.4 dB at every setting (it moved the set
  +1.6 -> +6.2); MASTER sits after the finisher's colour (it drove the transformer, -22.1 -> -19.8 dB of products at
  +1.9 dB); the arp echoes at its own feedback, the needle drop is heard on a shut fader, vinyl night glides its wow.
- *The handovers (S6, S10, S15, S16, S37, S42)*: `blendShare` and the mix-in window -- under VELDT the bridge comes in
  over 16, holds the floor 24 and hands on through its own 16 (it was in on 48, alone 1 bar, out on 7); records alone
  for less than a third of themselves 33 of 41 -> 0 of 24. The takeover bar checks for the commission, a blend waits
  for a free deck, the bridge's ID and siren count from the bar it went live (5 of 5 IDs alone; sirens again), FORCE
  blends from the next bar, hyperpop's and jersey club's final peaks keep their last four bars (lost on 40 of 40). The
  rewind and the slam's spin-down are a tape slowing to a stop (`tapeStop`: the rewind had held -9.7 semitones at one
  speed, 0.3 s came back at full level and the drop came 18 sixteenths late; MIRA and VELDT never rewound). A slam's
  first step has the new tempo's length (its downbeat 38 ms late or 32 early); a finished record's 303, drone and bed
  stop at its end (890 ms early in a double drop); LOOP leaves a ringing pad alone (five deep).
- *The DJ (S18, S19, S38-S41, S46, S47)*: the slice family on its own stream (133 of 240 replays had chopped other
  slices, now 0); the walk on the key a record plays (`camPlayed`: one handover in six two or three steps off as
  heard, now none but the designed lifts); `CROWD_FLAT` 56 (flat under 44 never happened; two or three asks a night);
  a night that starts at 0 leaves the doors; CLOSE during a blend plans from the record coming in; `rideAhead` (a 20
  BPM ride ate half the blend); a guest's sketches and replays are the guest's (27 of 40 had been UNIT MIRA's); no
  acapella under hypnotic techno's or rominimal's contract.
- *Left, with the reason*: phrase counting from bar 0 where moving it would rewrite every record's harmony (the
  progression and its fast tail) or is a design of its own (the mantra, the vocoder halves, FOCUS's four-bar blocks,
  the echo-throw phase); the 2.9 ms that lanes through a 2x shaper still lag the others in Chrome (a robust fix needs
  a measured latency and would delay every other lane), as do the sub's driven harmonic against its dry sine and the
  resampled loop's bake; the motif's wavefolder clamping on two-saw peaks; `duckRumble`'s Firefox fallback;
  section-change vox shots on the vocal-averse contracts; the samples outside the auto-gain's estimate (the ears
  correct them live).
- *Tools, tests, fingerprint*: `tools/gain-lab.js`, `tools/lib/spin.js` and `tools/lib/voices.js` are new, and
  `tools/lib/levels.js` measures the knock, the kit and the pad as it plays; eight suites were updated, each saying
  why (`ae-lane-resting`, `bw-harmony-every-section`, `ca-scan-fixes`, `cc-scan-fixes-scheduler-dj`,
  `ce-openkick-kick`, `cg-blend-view`, `d-closing-plan`, `se-level-plan`); 94 suites and the sound tier's 9 pass.
  Fingerprint re-baselined (ce6e541a-1fdcbe49), field by field over 424 records: every `gainTrim`; 302 theme plans,
  180 `theme.estBar` and the 49 interruption records' window and bar; 210 `music.performance`; 72 `bass`, 68 `bassB`;
  55 `voxChop.offs`; the 16 hypnotic techno and rominimal records' rules; 10 amapiano and afro house kicks; one
  amapiano record's theme events. Nothing else moves.

**Segment motion: several tracks at once, and a MOTION knob (v1.472).** By request: "The segment motion aspect could in general be 'more'. The effects could have more impact, work on more tracks" — asked how, "several tracks at once" and "a MOTION knob, default higher". At v1.471, over 300 records, 0.83 tracks were moving in an average bar (0.99 in the sections that move), 59% of bars had a move under way, and a record touched a median 4 of its 9 tracks.
- *Group moves* (`MOTION_GROUPS`): the music's filter, the music's space, the drums' level and tone — one gesture, one ramp, one move per member, each inside its bounds; the arp has a filter move of its own (`arpFilter`).
- *The MOTION knob* (0–200%, 150% by default): the plan holds every move the knob can reach, ranked; the knob plays the first so many of each section and scales each value's distance from home; playback only, so the plan, the record and its code do not depend on it.
- *At 150%*: 2.10 tracks moving in an average bar (2.65 where a section moves; 3.3 at 200%), 70% of bars with a move under way, a median 6 of 9 tracks touched, 17 moves a record (7.4).
- *Ramps straight in the log*; *one story per section* (`motionCohere`); *the chord lane's headroom worked out for what plays* (over 24 first peaks the chord guard took more than a decibel on 1 bar at 150% and 200%, 2 at 100%; v1.471 on the same 12 it measured, 15).
- *Tests*: `cp-motion-groups` (22 checks); `bf-`, `bl-`, `bm-`, `bo-` and the sound tier's `sc-` read the plan the knob plays (the last three place their chord moves by hand); `br-` and `bq-` close two v1.471 misses (the tape stop's and the crusher's writers; the crusher on a crushing record). The fingerprint moves in `music.motion` only.

**Keep it danceable: the rhythm option (v1.473).** By request: "Not all styles are danceable ... After 15 minutes it can be that the system has deviated to a song which has the correct tempo, but is not really danceable (the 4 on the floor). Could you suggest and add an option to keep the set danceable?" The house window admits 31 styles and 12 are not four-on-the-floor; over 40 simulated nights of the walk 37% of the picks were one of them, on every night, the first at a median 33 minutes, and a 120-minute night through the scheduler played 20 of its 46 records off the floor (the first at 32 minutes, braindance), 8 blends into one and an interlude.
- *The option*: `state.danceOnly`, the *rhythm* select (`#danceSel`), four on the floor by default; `danceOk` inside `themeOk`, so in `walkOk` and everything it decides; `tempoNearest` prefers the floor; no beatless interlude while it is on. A request still plays, and says so.
- *Switching* steers out of a record off the floor (`setDanceOnly`); the snapshot keeps it; the theme picker counts the members that wait.
- *The floor's asks* come from what the walk admits (they had asked for UK garage off tech house, 8 of 29, and gone unanswered).
- *The closer* needs no gate (the closers that reach the house window are all four-on-the-floor).
- *Measured*: the walk 0 of 960 picks off the floor; 160 low-arc commissions, none off it, no blend partner off it (0 of 88), no interlude, every kick on the beat (159 on all four, 1 with its fourth moved); the same 120-minute night, 43 records, none off the floor. With any rhythm the walk is v1.472's but for the floor's asks; the records are unchanged (the fingerprint holds as it was).
- *Tests*: `cq-dance-floor` (18 checks, every section failing on v1.472); `aq-v1405-fixes` asks the interlude's bookkeeping with any rhythm, `bx-curation-runs` walks the whole graph. 96 suites and the sound tier's 9 pass.

**The interlude on a four-on-the-floor night (v1.474).** By request: "Allow beatless interludes when 'four on the floor' is on." v1.473 held the night's one interlude back while the rhythm was kept; it comes again at its old odds (once a night, on a low arc, p = .12 a commission from the sixth record on, where its style and the window admit the tempo it keeps), in the style the walk chose, so four-on-the-floor: 16 bars of chords, 24 with percussion and bass, both kickless, a 12-bar re-entry with the kick and hats (pop ambient, the one beatless style, is off the floor). 160 low-arc commissions planned 12, all four-on-the-floor, kickless, the kick back at the re-entry; three simulated two-hour four-on-the-floor nights played one in two of them, and no record off the floor.
- *Found, not changed*: robot pop has no neighbour the walk admits on a four-on-the-floor night (its own are detroit electro, electro breaks and raster), so a jump that lands there holds until the next chapter jump — 8 to 13 records running on those three nights; over 40 walk-only nights the longest run of one style is a median 6 records, 4 with any rhythm. EBM and festival EDM have one admitted neighbour each.
- *Tests*: `cq-dance-floor`'s interlude check turned round (it fails on v1.473); `aq-v1405-fixes` as it was in v1.472; `cn-scan471-transitions`' VELDT nights walk the whole graph (kept to the floor, the house-window night drew one bridge where its checks need three). 96 suites and the sound tier's 9 pass.

**A dead end is left after a record or two (v1.475).** By request ("Do 2": keep robot pop on a four-on-the-floor night, but leave it after a record or two). Robot pop qualifies for the floor — its profile and contract are four-on-the-floor, every record's kick on all four beats but for an 8-bar middle 8 — but none of its neighbours (detroit electro, electro breaks, chillwave, hyperpop, raster) does, so the walk reached it only by a chapter jump (29 arrivals in 40 walk-only nights, 22 of them the first jump, at 33 minutes) and then stayed until the next one: six records every time on a walk-only night, 8 to 13 on three simulated scheduler nights.
- *The rule*, generic: a style with no neighbour the walk admits settles in for a second record at most, at the usual odds, and otherwise the walk moves to the nearest admitted styles on the graph, the hour's first, near the arc; a theme of one stays. With any rhythm the house window has no dead end, so that walk is v1.474's (40 of 40 walk-only nights identical); a four-on-the-floor theme can make one (EBM under peak), and so can a theme with any rhythm (bass pop under sunrise).
- *Measured*: from robot pop, 200 starts with no jump due: 105 stints of one record, 95 of two, none longer, every exit two steps away on the graph; 40 walk-only nights: robot pop at most two in a row (six), the longest run of any style a median 4 records (6; 4 with any rhythm); the three scheduler nights: one or two robot pop records after the bridge into it, then on, none off the floor.
- *Tests*: `cq-dance-floor` section 7 (six checks, three failing on v1.474). 96 suites and the sound tier's 9 pass.

**The settings say when they leave one style, or none (v1.476).** By request ("Yes, add that line"), after asking where the walk has nowhere else to go: the style graph is connected, so only where the window, the theme and the rhythm together admit a single style — with the presets eight combinations, all themed (rave on a four-on-the-floor night in the house window: acid; doors in the techno window: micro house; sunrise in the fast window with any rhythm: night bus …), or a narrow window of your own (106–112 on the floor: robot pop). `walkRoomNote` says it once each time what is left changes; for none (the downtempo window on the floor) it names what the walk falls back to.
- *Made true*: with one style admitted, the chapter jump's last fallback, the nearest tempo bands, read the empty list as "the window admits nothing" and stepped outside the settings for a record at each jump (acid's night: progressive rave, hypnotic techno, rominimal, big room techno from outside the window; 4 of 24 records), and where the nearest band was the record's own it logged a jump from robot pop to robot pop, with a bridge and a crowd pulse. The nearest bands now answer only when nothing is admitted, and with nowhere to go there is no jump.
- *Tests*: `cq-dance-floor` section 8 (six checks, all failing on v1.475). 96 suites and the sound tier's 9 pass.

**HORIZON, the chords' far field, with shimmer (v1.477).** By request: "Can you propose an audio effect for the chords track that makes it sound more immersive, spacey, wide, landscapey, eternal" — proposed, then "yes, with shimmer". A send of the chords' own into a far, long, dark, wide feedback-delay-network tail (section 6), an octave-up shimmer in its loop, a bloom on the dry chords, and breakdowns that hold their chord in the air; per style in the registry. Measured on the emulator: a chord into an ambient techno deck dies away with a T60 of 16.9 s (the style's 15), left against right −0.05, nothing under 120 Hz (−47 dB re 200–500 Hz); a 330 Hz sine at the full shimmer returns at 663 and 1329 Hz within a dB of itself, and the tail still falls 17 dB in 5 s; frozen it holds within 2.2 dB over 8 s and, let go, falls 16 dB in 4.5 s. Whole records against v1.476 (ambient techno, deep minimal, progressive house): side against mid between 300 Hz and 8 kHz up 2.4–3.2 dB, the low end the same (under 120 Hz the renders correlate .9999–1.0000), loudness within 0.15 dB, the chord guard untouched; the far field from about −2 dB under the dry chords to −9 in the vast tier (−15 under dub techno's echo-heavy lane), −5 to −16 in the wide, −19 to −25 in the light. About 68 nodes per deck. Before and after renders are in `horizon-listening/`.
- *Tests*: `cr-horizon` (28 checks) and the sound tier's `sk-horizon` (14), on `tools/lib/horizon.js`; `z-how-it-works` checks the new paragraph; the fingerprint re-baselined (voice.chd.hz on 116 of its 200 records, the rules' hashes with it, the music unchanged). 97 suites and the sound tier's 10 pass.

**HORIZON rebuilt without feedback (v1.478).** By report: "in practice it immediately becomes an feedback mess". In Chrome — v1.477's own far-field code on an OfflineAudioContext in Jeroen's browser, a chord every second into it — the tail grew 40–50 dB a second until its numbers ran out (non-finite after about twenty seconds), at 44.1 and at 48 kHz, with the shimmer at .45 (the vast tier's is .55); with no shimmer, or with the shimmer over lines that did not drift, it held. The emulator v1.477 was tuned on kept it decaying, so every test had passed. Now nothing loops: the tail is a convolution with one of three impulse responses made for it (3.5, 5.5 or 8 s, dark and wide), the shimmer feeds it from in front (an octave, and two), and the breakdown's freeze — four minutes of held feedback — became a swell of the return, +4 dB toward the drop; the facet's `freeze` is `swell`, at the same odds. The new code in Chrome, the same way: steady under a chord a second, rising with the swell, falling at the end as fast as its tail allows (the 8 s one 7–8 dB a second), nothing non-finite — every tail with the vast tier's shimmer, and the long one at the full shimmer, at 44.1 and 48 kHz. Measured on the emulator: a chord into an ambient techno deck dies away with a T60 of 7.6 s (its 8 s tail), left against right −0.05, nothing under 120 Hz (−78 dB re 200–500 Hz); a 330 Hz sine at the full shimmer returns at 663 Hz −4 dB and 1329 Hz −12 dB re itself, the tail falling 36 dB from 1.5 to 6 s; the swell holds the tail 4 dB up and lets it settle; ECO's tail is 3.5 s. A whole record (ambient techno seed 11, bars 64–95) with the far field and without: side against mid between 300 Hz and 8 kHz +2.9 dB, under 120 Hz within 0.3 dB, loudness within 0.03 dB, the chord guard idle. Over 32 bars the far field sits 4.8 (ambient techno), 8.7 (deep minimal) and 12.1 dB (progressive house) under the dry chords, 9.7 (micro house) and 20.4 (lo-fi house) in the wide tier, 21.8 (tech house) in the light — 2.5–5 dB under where v1.477's sat on the emulator. The three tails are made once, as the decks are built (made sample by sample at a load, the long one had taken 53 ms of Chrome's main thread). `horizon-listening/`'s after-renders are v1.478's.
- *Tests*: `cr-horizon` rewritten (28 checks, the loop check failing on v1.477 and the tails' check on a build that makes them at a load), the sound tier's `sk-horizon` (14: the tail against its length, the shimmer's two octaves, the swell, ECO's short tail, a whole record), `tools/lib/horizon.js` with a swell; the fingerprint re-baselined (the facet's renamed field moves the rules' hashes; the music unchanged). 97 suites and the sound tier's 10 pass.

**The rewind is a backspin; the slam brakes on its last beat (v1.479).** Reported: "Every now and then there are some timing problems. The engine slows down or stops, a few seconds later it starts again. It sounds like some CPU problem, or a processing priority problem from the browser"; asked what the sound did: "pitch drops, then silence" (on built-in or wired output). Measured first: the engine run in Jeroen's Chrome (muted, the page from his files, without the sample library) through eight minutes with two commissions, two 32-bar blends and their loads — no step late, the scheduler's worst tick 37 ms, no long frame over 120 ms after the START press (339 ms) — and the largest files of his sample library decoded there while it played (a 673 s ambience bed: 1.1 s off the thread and about 150 ms on it, the seam's crossfade 92 ms; a 56-minute speech: 3.5 s and 170 ms) without a late step. The pitch dropping into silence was the DJ: the rewind's tape stop (two beats slowing to nothing, silence to the next bar, the drop again) and the slam's spin-down (1.6 bars, then the rest of the record silent), which is what a turntable losing its power, and a machine that cannot keep up, sound like. Asked, Jeroen chose to make them sound like a DJ: the rewind is a backspin — caught in 35 ms, thrown back to 3.6× in reverse, slowing to 1.2× over 0.55 s, 1.2 s of the record heard backwards, the spin faded on the tape's output (`mdIn`), the platter turning backwards, and the drop on the pulse half a bar after the catch; the slam plays out under its cymbal at its own speed and brakes over its last beat, ending as the record ends, the next one dropping on the downbeat (section 6). Measured on the emulator through a real deck (a 440 Hz tone, `tools/lib/spin.js`, now read after `mdIn`): ×0.22 30 ms after the catch, ×3.52 at the fastest, ×3.20 falling to ×1.52 by 0.49 s, −180 dB until the drop, the drop 8 sixteenths after the catch at −0.1 dB and ×1.00; the slam at ×1 and full level for 3.3 s, then 0.75, 0.50, 0.25 across its last beat and −57 dB after the stop. How it works says what the two moves are.
- *Tests*: new `cs-backspin` (14 checks: the backspin and the slam through a real deck on the emulator; at nine tempos from 60 to 200 BPM the tape inside its two seconds, the record played backwards, the drop on a beat with a breath before it; through the scheduler nothing new while the record is caught, `mdIn` back to full on the drop and on a park), 11 of them failing on v1.478; `cn-scan471-transitions` keeps its rewind timing check and hands the sound to it; `br-one-owner` counts `backspin` among the spin-downs. Playback only: the fingerprint does not move. 98 suites and the sound tier's 10 pass.

**deep minimal's pad: darker, more minimal, and it moves (v1.480).** Reported, of seed 296443335 (deep minimal, 124 BPM): "what is the synth sound in the intro", then "how can we improve it" — "the string pad"; "darker, more minimal", "let the intro evolve", "I'm missing a filter movement in the segment motion on the pad". The intro's synth was the strings on the pad lane (three saws ±7 cents, the bow's lowpass at 3.4 kHz, one section vibrato, the ensemble), two-bar chords an octave under the rhodes stabs, a close triad with the ninth; it came from the producer's sound family (`padSibling.rhodes`), not the style. Three things kept it still: the intro is a frame (budget 0); the pad's filter moves rode only the lane's lowpass, which sits above the voice's own (on this record, at the build's height, −17.9 dB of the pad's energy above 2 kHz with the move at ×3.2, −19.2 with it held at 1); and half the pad's moves were drawn in peaks, where it does not play (274 of 551 over 300 records). Now (section 3, the pad lane, and segment motion): the style's pad facet (`STYLE_PAD_DATA`) chooses the voice — deep minimal the warm voice alone, every one of 162 pads — and has the last word on its filter (×0.8 after the producer and the family); the pad's filter move plays the voice and glides across each chord (`toneTo`); the pad's moves are drawn only where it plays (0 of 278); deep minimal's intro opens the pad, or the chords where there is no pad, from ×0.45 (×0.30 at the knob's default) to home over its last 16 bars; and deep minimal draws the pad's filter third among its moves (82 of 115 pads move it after the intro, 72 without). Measured on the reported record (the emulator, after the lane's lowpass): at rest the voice's lowpass 1.52 kHz under a 2.58 kHz lane (was the strings at 3.47 under 3.22), its energy above 1 kHz −13 → −27 dB of the whole, its loudness −28.2 → −29.0 LK; the intro's energy above 1 kHz −39.7 → −27.0 dB from its first four bars to its last four (v1.479 −12.4 → −12.8), above 2 kHz −61.6 → −42.6; at the build's height +13.8 dB above 2 kHz with the move against held, loudness unchanged, the pad guard idle. Elsewhere, the same A/B: +8.1 dB on a warm pad (dub techno), +5.2 on the saw ensemble (amapiano), +4.7 on the strings (filter house), each within 0.1 LK; the air voice, its formants fixed, barely moves (left as it is). And the CHORDS meter stopped reading the pad: `playChord` tapped every voice into it, the pad's too, while the pad lane meters its bus at its input — the reported intro read −29.6 dB rms on the chord meter with the pad, −34.7 with it muted; now −34.7 either way.
- *Tests*: new `ct-pad-motion` (24 checks — the facet and the two wings' pools; every deep minimal pad warm, the rhodes-derived ones too; the filter factor last and once; the sibling where there is no facet; the warm, strings and ensemble voices opening with the move, the warm gliding; through the real scheduler the pad struck where the planner says and at the move's value, opening chord by chord through the intro; the reveal, its size, MOTION 0 and the view's sentence; every deep minimal intro, no other style's frame; no pad move where the pad rests; the chord meter), 19 failing on v1.479; new sound suite `sl-pad-reveal` (6 checks), 3 failing on v1.479; `bf-motion-on-musical-lanes`'s peak check now asks that a peak's moves are on tracks it plays; the fingerprint re-baselined. 99 suites and the sound tier's 11 pass.

**Work nobody hears is not done (v1.481).** Reported: "It sounds fantastic now, but I have a feeling that it [is] very CPU intensive. Could you do a good scan if perhaps there are bugs causing this?" The audio graph and the paint loop were scanned for work that outlives its purpose and measured in Chrome on the reporter's machine (an M2 at 44.1 kHz), in offline renders of the engine. No runaway; a finished deck that never fell silent, a guard processor doing twenty times its work, a cache holding a speech nobody would hear again, and a paint loop redrawing still pictures.
- *A finished deck sleeps* (`deckSleep`, `deckWake`, `loopRest`, `loopWake`, `persist`, a deck-owned source's remembered stop in `trackAudioContext`): probed on a deck cut two seconds into a phrase, v1.480 still carried its chord echo through the lane, the pump and the filters 36 s later (−197 dB, falling 4 dB a second), its guards never stopped, and the fourteen oscillators of the pad chord the cut left went on into the hall and HORIZON; v1.481's deck is silent at every node 10 s after its record, and the 30 s after it cost 180 ms of render a second against 273 (the cost of two empty decks and the master). With one record playing and the other just finished, the whole render did about 9% less work over eight interleaved renders, four each way (679 against 748 ms a second; single renders vary by 15%). Lanes a record does not use stay asleep; both decks sleep until their first record; the slam's reverse cymbal, which goes to the master, is not the deck's to stop.
- *The guard's processor*: in V8, 65 → 3.0 µs a block with music, 58 → 0.4 on silence, 76 → 2.7 after 2^31 samples; bit-identical (`cu-cpu` keeps the v1.480 processor as its oracle).
- *What a record leaves behind*: the speech leaves the cache with its record (the longest address is 590 MB decoded), unless the other deck is speaking it; the riser's reversed performance (`_musicDerived`) goes with `_rs`.
- *The paint loop*: meters to a quarter of a percent and to zero under 0.27% (82 s of repaints after a channel went quiet → 41 frames); the paused spectrum drawn until it reaches zero; the arrangement only when its bitmap, canvas or playhead moved; the timing readout's percentiles sorted natively; the bed's loop crossfade copied in one block.
- *Left as they are*: the clock worker's no-op ticks while paused; the boot self-check (0.9 s once, in 8 ms slices). *Left for a decision, the sound would change*: HORIZON's 8 s tail (taking HORIZON out took 31% off a playing deck's render, its 3.5 s tail half of that); the 44.1 kHz alignment delays (529.2 and 264.6 samples, interpolated: −1.4 dB at 10 kHz behind `fastDl`, −2.3 dB on the drums); the pad echo solved from the previous record's delay at the load (corrected in v1.482: the bar re-solves it, so only until the record's first bar); the drum compressor at 1:1 on 96% of records. All four done in v1.482.
- *Tests*: new `cu-cpu` (34 checks); `ao-meter-writes` and `br-one-owner-per-setting` updated. 100 suites and the sound tier's 11 pass.

**The four found and left, done (v1.482).** By request, of the four things v1.481 found and left because the sound would change: "fix all of them"; asked how to cap HORIZON (the vast styles would have had a shorter tail than the wide ones), "cap all at 3.5 s".
- *No HORIZON tail longer than 3.5 s* (`HZ_TAIL_MAX`, in `horizonIR`): the vast styles' 8 s and the wide styles' 5.5 s are the light styles' 3.5 s; the tiers keep their send, shimmer, bloom, darkness and swell. In Chrome, a playing deck's render (8 bars, one record): −13% on a vast record (deep minimal), −7% on a wide one (micro house), two renders each way (2,871 → 2,507 and 3,137 → 2,918 ms a second in a throttled window). The sound tier's ambient techno chord now dies away with a T60 of 3.3 s (7.6).
- *The lanes meet in whole samples* (`laneFrames`; `fastDl`, `drumAl`, `drumBy`): measured in Chrome, the compressor's pre-delay is 264 samples at 44.1 kHz, 288 at 48, 529 at 88.2 and 576 at 96, the guard's lookahead 265, 288, 530, 576, and a line of N/sr gives one tap; the old 12 ms line gave 0.8 and 0.2 at 44.1 kHz (0.6 and 0.4 at 88.2). Every alignment line is one impulse in, one sample out; at 44.1 kHz the drums gain back 2.3 dB at 10 kHz (5.8 at 15) and the fast lanes 1.4, and every lane arrives on the chords' sample. Nothing changes at 48 kHz.
- *The drum glue is plugged in where a record asks for it*: measured in Chrome against a line of its latency, a 1:1 compressor is the same to 1.4e-5 once settled (±1.4% on overs above full scale) but starts 6 dB down for half a second; one compressor fewer per playing deck on 96% of records.
- *The pad echo from its own record* (`sizeHarmonicDelays`): solved from the record's tempo, not from the line's value, which the load read before `sizeTempoDelays` had set it. v1.481's note that the first pad record on a deck rang half as long was wrong: `barMotion` re-solves the feedback from the transport every bar, so the wrong value lasted until the record's first bar.
- *Tests*: `cu-cpu` section 7 (11 checks); `sk-horizon` re-timed for the 3.5 s tail. 100 suites and the sound tier's 11 pass.

**The rewind, switched off for now (v1.483).** By request: "ok, for now, disable the rewind". `DJ_MOVES.rewind` (false) gates the call in `barPrimary`; the draw is still made where it always was and spends the record's one chance (`d.didRewind`), so the bar's stream gives every later decision of the night what it gave before, and only the backspin is not played. `doRewind`, `backspin` and `rewindRelease` are untouched, and `true` puts it back. *Tests*: `cs-backspin` section 5 (the switch ships off; the draw spent at the same bar either way; no catch, no hold, the record plays on; switched on, a rewind at that bar), its section 4 and `cn-scan471-transitions` section 3 switch it on to schedule it. 100 suites and the sound tier's 11 pass.

**The shots the arrangement shows are the shots that play (v1.484).** Reported, of a deep minimal record with a spoken vocal (seed 1892558520): "the following song has shots in the intro, but I don't hear them". The SHOTS lane marked the chances — a section's first bar (p .69) and bar 4 of every 8 (p .14) — and the intro's two, bars 4 and 12, had not come up. Nor could the lane have shown which would: the draw came from the bar's stream after the gestures and the effects had drawn from it, so the same record shot on bars 16, 28 and 36 played from its start and on 28 and 36 through a blend. `voxShotAt(tr, bar)` and `voxHypeAt(tr, bar)` decide from a stream of the record's own per bar (`voxShotRng`); `barMotion` and `barGestures` still draw the bar's stream as before, so every other decision of the night is unchanged (a simulated four-record night logs the same, line for line); `voxShotBars(tr)` replays the bar's order (the hype on a drop, a section's or the eighth bar's shot, the prelude's two) with the shot's own 4.2 s window, and the lane marks those bars. Only another voice speaking at the time (a speech, an acapella throw, the station ID, the other deck's shot) can still hold a marked shot off, and a quiet prelude cut short for want of a bed loses its own. The reported record: shots on bars 16, 36, 52, 76 and 108, none in its intro, played from its start and through a blend alike. *Tests*: new `cw-shots-shown-are-played` (6 checks). 101 suites and the sound tier's 11 pass.

**An intro gives the voice room (v1.485).** By request, of the same record: "for intros (especially this rather empty intro) a higher chance on shot would be better. And also maybe increase the chance on spoken word in intros. But not to 100%"; asked, the spoken word meant the long speeches. *Shots*: the fourth bar of every eight fires at .4 in an intro and .6 in a sparse one (`SHOT_INTRO`; `introSparse(sec, tr)`: at most one of the chords, the bass and the pad plays there — the reported intro has a kick, a hat and the chords), .14 in the body as before. Only the threshold in `voxShotAt` moved, against the same draw, so every shot outside an intro is where it was and `voxShotBars` still marks what plays. A 16-bar intro has two such bars: a sparse one speaks at least once 84% of the time, any other 64%. The reported record now shoots on bar 12 of its intro, then 16, 36, 52, 76 and 108. *Speech*: the composer's second speech section is the intro when its one draw falls under `SPEECH_INTRO` (.6), and the groove, the second peak or the outro in equal thirds of the rest (it was one of four), so nothing drawn after it moves. `onBar` now starts a speech on the record's first bar where its first section is one of the speech's (an intro has no entry to catch, and spoke only when the late entry in `startSpeech` found the file arriving after the record had begun; the late entry now waits for `d.step > 0`, so the two never both fire). The reported record has no speech, so this part does not change it. *Tests*: `cw-shots-shown-are-played` check 1 expects the intro's shot; new section 4 (over 400 records: 59% of 365 sparse-intro bars, 43% of 269 other intro bars, 14% of 4,226 body bars; 72 of 236 sparse intros still have no shot of their own, most of them 8 bars long with one chance: about 40% of those stay silent, 18% of the 16-bar ones) and section 5 (90 of 150 speech records speak in the intro; an intro's speech starts at bar 0, once); `ax-stream-fingerprint` re-baselined (field by field over 424 records: `speech` differs on 25 of the 50 speech records, 16 → 32 in the intro, and nothing else). 101 suites and the sound tier's 11 pass.

**More kick, still the style's (v1.486).** By request: "I'd like to increase the variance of the kicksound, but is must keep making sense within the style"; asked, clearly more, from flavours per family and neighbouring families. Two records of one style differed by a median 4.8 dB in spectrum, 4.3 in envelope and 4.8 in attack (`tools/kick-variety.js`), each record inside one family's ranges with every control drawn on its own, and 34 of the engine's 89 controls were never touched (`tools/kick-range.js`). `KICK_FLAVOUR_DATA` gives every family three to five flavours beside its classic (78), coherent variants that move a few controls together, some of them ones nothing used (the filter envelope, a soft or held attack, a sweep hold, EQ cuts, saw and triangle, the shell's membrane mode and tone, the signal chain, the LPF slope); `kick.near` on 42 styles names the families their records sometimes play (19% of records). Both draw where nothing else draws — the flavour from its own stream, the neighbour from the top of the family draw — so a classic record on its own family is the v1.485 patch to the bit, and the laws hold over both: the drive law after the flavour (no drive flavour drawn under a no-drive contract; a driven style's neighbour from 30%), the tuning (a flavour's droop tuned out like the boom's), the tempo and the producer's lean acting on the flavoured patch. Measured over 2,120 records: within a style 6.1 / 6.3 / 5.9 dB, about a quarter more in tone and attack and half as much again in length, x1.0–1.7 by style; across styles as before. The deck panel and the log name the flavour and the neighbour, the style rules list them, How it works says it. *Tests*: new `cx-kick-flavours` (13 checks); `ax-stream-fingerprint` re-baselined (voice.kick on all 424 records, the patch on the 331 flavoured or neighbour ones; the rules on all; on neighbour records the auto-gain trim, 14, and the low-end highpass, 9; nothing else). Listening: `kick-gallery/` and `kick-gallery/before/`, eight records a style. 102 suites and the sound tier's 11 pass.

**Deeper segment motion (v1.487).** By request: "The effect segment motions can be increased"; asked, every kind, deeper moves and a higher MOTION default, clearly more (about half as far again), not more moves. At v1.486's default half or more of most kinds' moves ended on their bound (`tools/motion-depth.js`, new: every move as it plays, over 424 records): the chord and bass filters 58–60%, the groove filter 72%, the pad and vocal space 50–60%, the drums 49–58%, the drum lowpass 100%. The knob runs to 300% and sits at 200%; `motionCountAt` plays at 200% what 150% played and at 300% what 200% did, and `motionDepthExp` takes a move 2.25 times its planned distance from home at 200% (1.5 at 150%), 3.5 at 300%; a night saved before reads on the new scale. `MOTION_KINDS` gives each kind the bounds it plays to (`play`): the chord and pad filters ×0.10–5.0, the bass ×0.12–4.5, the groove filter to ×0.06, the arp filter to ×0.05, the spaces ×0.16–0.26 to ×3.6–5.0, the chord, pad and arp levels to −18 dB, the hat and percussion levels to −8.4 and −11 dB, the arp to +6 dB, the hats' filter to ×0.42 and their decay ×0.32–3.2, the percussion's tone to ×0.52, the drum lowpass to ×0.08; the hats' thinning, the percussion's brightening, the hat and percussion levels' rises, the chord and pad levels' ceiling and the chord lane's headroom stay. The plan keeps `lim` (v1.486's): drawn in the wider bounds, small moves near the new tops played as nothing at the knob's depth (15% of the chord filter's, 8% before) and `by-motion-pronounced` failed. The kick's tone, which the knob does not scale, has its plan widened instead (×0.45–1.9, up ×1.50–1.80, down ×0.50–0.62, min ×1.6), and `kickSteps` renders its steps there. A ramp runs between its played ends (`motionRaw`). Playback: the hats 3.5–14 kHz, their decay to .26 s and the open hat's to .95 s; the drum lowpass's floor 1.6 kHz; the groove filter's resonance at a full close 8.5 dB on the drums, 6.5 on the arp and modular, 3 on the chord bus; the chords' tone ×0.22–3.4; the arp's level held to its `play` bounds. On a keyboard the thinning highpass of an opening stops at ×3.2 (330 Hz; it reached 470 Hz at ×5, and a rhodes, piano or felt is at its brightest by ×2 — a deep minimal rhodes lost 1–4 dB of body through its peak) and an open filter is charged the chord lane's headroom no further (`motionChargeCF`; a saw stab pays for all of it), so the dub return's rise under an open filter is +3.2 dB as at v1.486 (it had dropped to +2.0). A sub's harmonic layer follows the bass filter to ×0.12–4.5 (held to ×0.3–2.8 before): no louder at the top, up to 3.4 dB further towards the sine at the bottom. Measured over 424 records against v1.486: the same moves (26 a record, 2.21 tracks moving in an average bar) and the same share that plays as nothing, kind by kind; the chord, pad, bass and arp filters ×1.29–1.44 in median, ×1.41–1.49 at the 90th percentile; the groove filter ×1.22 (to its 900 Hz floor on the drums); the pad, vocal and percussion spaces ×1.45–1.50; the hat decay ×1.40; the drum lowpass ×1.38; the arp level ×1.28 / ×1.60; the kick's tone ×1.29; where a rise is held (the chord and pad levels, the chord space, the hats' filter, the hat and percussion levels) the median stays and the falls go ×1.18–1.50 deeper; the dub return and the percussion's tone are unchanged. The chord guard over 22 first peaks: one acts, as at v1.486 (a dub techno peak under its chord space, carried at ×3.2). *Tests*: `cp-motion-groups`, `ct-pad-motion`, `af-segment-motion`, `bm-chord-motion-heard` (a keyboard at ×5) and `bf-motion-on-musical-lanes` (the sub) updated; `ax-stream-fingerprint` re-baselined (music.motion on 410 of 424 records: the kick-tone moves, and on 24 a later rank's lane; nothing else). Listening: `motion-ab/`, one deep minimal record as v1.486 and v1.487 play it. 102 suites and the sound tier's 11 pass.

**The chord echo's own guard (v1.488).** By report, of v1.487's own finding ("yes fix that"): on a dub techno record (seed 147927302) the chord space move, carried at ×3.2 from the build, put the chord guard 4–12 dB to work in every bar of the first peak. Probed bar by bar, the echo return was what peaked the chord bus — +4.6 dBFS where it sat at −7.9 with the move held: the space move grows the echo's send ×2.6 and its return ×1.6, about 12.5 dB, and the shared headroom counts the space as √m (+4.2 dB), which is what the lane hears only when the echo sits well under the stabs. Over 106 windows with a space or return move at ×1.8 or more, two a style, the lane guard took more than 1 dB in 5 (dub techno, and the ensemble stabs of trance, psytrance, chillwave and progressive rave; no rhodes, piano, felt or organ), the echo the bus's peak in every one. The echo now meets a guard of its own in front of the stabs (`cEchoGuard`, section 6), at the lane's ceiling less a margin to 1.5 dB — tried at 3, the lane guard idle everywhere but the echo guard took 1–4 dB off space moves that had never troubled it; at 0, a stab on a held echo still put the lane guard 1–3 dB to work — and with no lookahead: at the guard's 6 ms the echo arrived late and summed with the stabs on other phases (a deep minimal record whose echo it never touched moved 0.5 dB in its mid band, bar to bar); at none the same record renders the same to one least-significant bit in 119 of 11 million samples. On the reported record the lane guard does nothing through the peak, the echo guard takes 6–17 dB off the echo, the chord bus sits 9 dB over the move held (14.6 at v1.487, most of it into the guard), and in the dub gap bar with the move held the echo guard takes 2.8 dB where the lane guard took 2.7. Over the 106 windows: the lane guard past a decibel in 2 (chillwave's held saw chords, which meet it at rest too, 2.3 dB; one bar of psytrance, 1.5), its deepest 2.3 dB (5.1); the echo guard past a decibel in 11, its deepest 2.2 dB in the median window and 5.7 at worst; the output peaks unchanged. *Tests*: `sc-chord-space-heard` (the reported peak: the lane guard a backstop, the echo's guard doing the work, the move still heard), `cu-cpu` (the guard with no lookahead holds nothing back and still keeps its ceiling; the third guard sleeps and wakes with its lane), `v-pad-headroom` (three guards a deck), `bq-only-heard-is-processed` (its fallback counted with the deck's own stages); `tools/lib/song.js` names a named guard in a render's report. The composition is unchanged: `ax-stream-fingerprint` holds its v1.487 baseline. Listening: `echo-guard-ab/`, the reported record's build and peak as v1.487 and v1.488 play it. 102 suites and the sound tier's 11 pass.

**The first ten of the review (v1.489).** By request: "fix the first 10" — the ten at the top of `review-v1.488.md`. Each is written into the section it touches (§3, §4, §6, §7, §9); in short: *the bass filter move* rides after each model's ceiling, on all of them (`bassMove`; ≥ +5.3 / ≤ −3.9 dB on every model); *the DJ's mixer* — fader, isolators, trim — comes after the record's chain and mastering (the fader at −6 dB gives −6.02 where it gave −4.75 here, a low kill moves the rest −0.03 dB above 600 Hz, the trim is exact), the trim is the target less an estimate re-fitted on 84 first peaks (`tools/gain-fit.js`, 1.06 LU), and the ears read only the record's full bars; *the house open hat* is the off-beat (none on 4/12); *a broken kick* stays off its own snare (dubstep 58% of bars → 0); *JAM and LOOP* wait for a handover to land (up to 93 s of silence → 0); *the 303* is one oscillator and a held moog keeps its fundamental (the 303's low band 18 → 3.6 dB note to note); *dub techno's chord* has no tritone (87 of 119 → 0); *each record draws its own section lengths* on the 8-bar grid and the house wing's breakdowns let the kick go (off the grid 422 of 636 → 24); *the outro comes home* (the kick tone away at its end 81% → 2%); *the producer leans* the style's tilt, saturation, sends and hats (the tilt spread between styles 1.1 → 5.7 dB). *Tests*: new `cy-open-hat-off-beat`, `cz-kick-off-the-snare`, `da-dub-chord`, `db-handover-buttons`, `dc-outro-home`, `dd-producer-lean`, `de-arrangement-variety`, `dg-ears`, and in the sound tier `sm-bass-low-end-holds`, `sn-bass-move-heard`, `so-mixer-after-chain` (each fails on v1.488); ten suites updated for the new plans and the deck's order, and `bv-errors-are-seen` asks its unseeded nights for one handover rather than three records; `ax-stream-fingerprint` re-baselined (every record moves, for these reasons, field by field; the names on 17 of 424). Listening: `fixes-v1.489-ab/`. 110 suites and the sound tier's 14 pass.

**The rest of the review, in one iteration (v1.490).** By request: "Can you do the rest in one iteration?" — everything of `review-v1.488.md` below its ten; asked, the sound changes on, each behind a switch, and deep house as a 54th style. Nine packages in two waves, merged three-way, each with suites that fail on the build before it. *Motion and playback*: level moves move the sends and the pad's whole lane (`PAD_AT_HEAD`); a swelling breakdown's chord-space homecoming moves to the next section; the jam wah from the bus's cutoff; ghosts, fills and rolls at the level moves; ECO keeps HORIZON's tail; `deckEntry` sets a record's first bar before anything glides; the echo guard glides with the chord level; homecomings that do nothing are not played; labels from the played values. *Styles*: `FILL_W` (fills by kind, the 909 roll only with a snare, snare-roll builds), `stabCorpus` (no EDM chord rhythm in the ambient, minimal and dub styles), `swingLanes` (one swing grid), big room's own form and sound (`STYLE_REVISIONS`), `STYLE_HARM_DATA` (harmony per style), `BASS_CELL` (the groove rule's cells), `psyCell` (psytrance walks), and deep house (54 styles, 43 contracts, 104 archetypes on 44 styles, 17 arrangement grammars). *The night*: JAM holds its section; user cuts on the phrase; key distance for pasted codes; the night's last four seconds; resuming where it stood (`ver:2`); `DJ_HABITS` (bridges from a 6 BPM gap, sparser throws); composing clicks deferred. *Code and tests*: MIDI note-offs; one failure register with a FAULTS badge; `onBarPart`; tests that can fail; `CURATION_UPGRADES`; renders without localStorage; an own-key lookup; a strict harness mock; dead code removed. *Instruments* (`INSTRUMENT_FIXES`): kick tones prepared after a gear change; the kit's kick layer, crash and 808 on the level plan; held vocal notes looped clean; mid-note clicks; the arp level by filter type; the drone's floor; one Leslie and tremolo per deck; driven kicks at 2x. *Mix and master*: `BUS_CLEAN` (deck shapers 6 dB gentler, the transformer at half drive, `masterGuard`, a true-peak limiter); `BASS_UNDER_KICK` (seven deep and tech styles, 2–3 dB at the deck); `AUTO_GAIN.out490` with punch and glue terms, fitted at the trim (`AUTO_GAIN_REFIT`); `STEREO_FIELD`; one latency for every mastering chain, ECO's oversampling only in silence. *Voices*: `VOICE_UPGRADES` (one hit shape, metal hats, piano, clap, perc 1, ensemble LFOs, the eased moog and psy drive) and `ACID_FILTER` (the 303 through a zero-delay-feedback diode ladder in an AudioWorklet, the biquads as fallback). At integration the moog was re-centred on the level plan (+0.8 dB; `AUTO_GAIN.bassModel.moog` −1.8). *Tests*: 27 new suites and 9 in the sound tier; the fingerprint re-baselined. Listening: `fixes-v1.490-ab/`. 137 suites and the sound tier's 23 pass.

**Every style's intro reveals the record (v1.491).** By request: "why are there no segment motions in track intros?" — an intro is a frame, and a frame took no moves so the DJ can mix over a record that holds still; only deep minimal declared a reveal (v1.480), and 10 of 540 records moved anything in their intro — then "yes, for every style". `STYLE_INTRO_DATA` gives the other 53 styles a reveal in four families (the drum-led, the keys-led, the ambient and downtempo wing, dub techno; the segment motion paragraph above has the kinds and starts), read through `styleMotionFacet` in `resolveMusicRules` so the switch `INTRO_REVEAL.all` is live; the recipe's `motion.intro` gains `fromBy`, a kind's own start, so a stand-in groove filter starts the hats where the drum-led styles do (3.35 kHz) rather than at 1.9 kHz. The reveal is v1.480's rule unchanged: 520 of 540 records open with one; nothing else in any plan moves (216 of 216 records the same after the intro, to the bit); the view says it ("the whole groove opens: ×3.84 as the record arrives, over bars 0–16 of the intro"), and the style contract's motion summary names what the intro opens. Heard, each record against itself with the reveal held: a tech house intro's hats 11.9 dB darker above 6 kHz at its start, a jazz electronic intro's keys 28.6 dB above 1 kHz, a dub techno intro's echo 18.9 dB under the stab, each home by the groove and none of them a level change. *Tests*: `em-intro-reveals` and the sound tier's `sy-intro-reveal-heard` new; `ct-pad-motion` and `by-motion-pronounced` updated; `se-level-plan` runs alone (`@serial`: its 6000-record levels job had starved two suites run beside it); the fingerprint re-baselined (21e95e6e-aec32495: 416 of 424 records move, only in `rules`, `music.rules` and `music.motion`). Listening: `fixes-v1.491-ab/`. 138 suites and the sound tier's 24 pass.

**The modular lane's families (v1.492).** By request: "The sounds that the modular tracks uses, are much too similar for each track. Could you add more variation in the sounds used?" — asked, the sound and how it plays, clearly different and still in style. Every record with the lane (116 of 750 records of the fifteen styles that grow one) played one patch shape: the blip, at sixteenths, from one pool of fifths, into one echo (feedback .5, send .5, a 3 kHz loop), the same ranges in every style. Now a record draws a family from its style's palette and a way of playing of its own (section 4, the modular paragraph). Nothing else moves: over 424 records only the 19 with a modular lane, and only in `modular`; over 40 records × 32 bars the bar stream draws what it drew. *Measured*: over 300 records all ten families drawn (zap 55, pluck 44, blip 42, bits 34, noise 28, bongo 24, clank 22, ping 20, drone 16, modal 15), two records of a style sharing a family 20% of the time (v1.491: always), 10 register lengths, 4 clocks, 2 rhythms, 7 pools, 3 octaves, 3 pans, 6 echo divisions (v1.491: 3, 1, 1, 1, 1, 1, 2); heard (180 records, the dry lane over two bars), the families' centres 3.67 standard deviations apart (the closest, ping and modal, 0.73), the records of a style ×1.47 further apart (hard techno ×1.15 … dub techno ×1.94) and the styles' centres 0.96 → 2.94; the lane 0.7 dB under the blip of before, the families from −6.1 dB (noise, held to its peaks) to +3.1 (the resonator), the loudest strikes at most +4.4 dB; soloed through the chain over 90 records, a median −0.9 dB against v1.491's lane on the same record (p10 −5.4, p90 +4.3). *Tests*: `en-modular-variety`, the sound tier's `sz-modular-heard` (the lab, `tools/lib/modular.js`, as `render({kind:'modular'})`), `ck-scan471-bass-kick` check 6. Listening: `fixes-v1.492-ab/`.

**Segment motion as long as its section (v1.493).** By request, of a rominimal record (seed 617601908): "there are large sections that have no segment motions. E.g. the 'build' section stays static most of the time ... make the segment motion longer, when the section is longer". Every move was 8 or 16 bars against an edge, whatever the section's length: the record's 64-bar build moved over its last 16 bars only, 48 bars with no move under way; its 64-bar groove 32, its 80-bar peak 56. `motionSpan` gives each move as much of its section as its place allows (the segment motion paragraph above), and `motionCurve` runs a move of 24 bars or more straight in the log — eased, the build's 64-bar groove filter opening had gone 16% of its way by bar 16, and rendered nothing above 1 kHz moved until bar 17. The kinds, sizes, ranks and order are v1.492's (the old 8-or-16 draw and the ease's draw are still made); over 424 records 379 move, only in `music.motion`. *Measured*: the reported record's groove, build, peak and second peak move in every bar; rendered, its build's energy above 1 kHz by 8-bar phrase −37.8 −37.9 −38.2 −38.2 −38.2 −38.1 −36.8 −29.4 dB at v1.492 and −37.8 −37.3 −36.8 −34.7 −32.2 −30.2 −29.0 −28.7 now; over 324 records at the MOTION default the bars with no move under way, in sections that move, 4.3% → 0.3% (builds 13.4% → 1.6%), sections still for 16 bars or more 12 → 0 of 1,418. The frames hold still as before: an intro but for its reveal, a strip, an outro after its homecoming. `MOTION_SPANS.long` (on) switches both; off, v1.492 to the bit (145c4070-dac56094). *Tests*: `eo-motion-spans` new; `bf-motion-on-musical-lanes` (a ramp is whole phrases); the fingerprint re-baselined (5e0d6e44-d9250d42). `tools/lib/song.js` gains `setup`, run before the record is composed. Listening: `fixes-v1.493-ab/`. 140 suites and the sound tier's 25 pass.

**The quiet opening, set in front of the record (v1.494).** By report, of a night's first record (deep minimal, seed 1850537049): "there is a segment motion in the intro on the chords track, while the chord track doesn't play in the intro. Why is that?" About seven nights in ten open on sixteen bars of the ambient bed (and the voice) before the first kick: `startNight` put a `prelude` section (all masks 0, e 1, f .4) in front of the record after it was composed, and moved only the sections, the length and the bounds. Everything else the record had planned by the bar stayed put and played sixteen bars early: `music.motion`'s section starts (the reported intro's reveal of the chords ran under the prelude, where the chords do not play, and the groove's filter close ran in the intro), `music.sections` (the music layer's purposes and protected windows), `consequential` (the edits), `harm.shiftBar` (the gear change), the harmony's `swing`/`prog`/`loop4` cycle, the theme's windows (`phraseAt`'s `w` counted the prelude's two), the build's roll (drawn by boundary index, the prelude's boundary now the first) and `isBreakdown`'s energy average (the prelude's e 1 pulled it down). `graftPrelude(tr,n)` now does the graft: the section is marked `graft`, `tr.pre` = n, every bar-numbered plan moves by n (the motion plan's `index` by one, `MOTION_EFF` dropped), `harm.off` = n for the cycle, `phraseAt` subtracts a grafted section's windows, `isBreakdown` averages the record's own sections, and `motionRaw`, reading a bar before the plan's first section as that section's start, holds the reveal's start through the prelude. The record's own first bar is also where its loops and draws count from: `recBar(tr,bar)` and `recStep(tr,step)` (identity without a prelude; `posMod` keeps a negative step in range) feed the bar's stream (`barMutations`), the step's (`scheduleDeckStep`, both paths) and the music layer's event ids, the planner (`PLAN.drums`, `lead`, `arp`, the export's `gs`), the odd cycle and the percussion lengths, the phasing, the modular's register, hit stream and per-bar stream, the mantra's 16-bar blocks, the fills, the shots' stream, the build's roll (its boundary index without the grafted one), the throws and the DJ's jam rides and gestures (none in the record's own first 8 bars). *Measured*: the reported reveal over bars 16-32 (0-16 before), the chords' tone x0.17 through the prelude and x0.98 by the intro's end; over 108 records every motion value, music frame, harmony, theme, edit and phrase window at bar b+16 what it is at bar b without a prelude (the old graft: all 108 out of step, 12,479 of 13,664 bars off in motion); six records through the scheduler, every event of their first 64 bars the same (14,684; the old graft 1,980 steps off). Every record without a prelude plays as before (`ax-stream-fingerprint` holds 5e0d6e44-d9250d42). *Tests*: `ep-quiet-opening` (new; its control, the old graft, fails it). Listening: `fixes-v1.494-ab/`. 141 suites and the sound tier's 25 pass.

**The five left (v1.495).** By request: "fix the bugs 1-5" — the five things `review-v1.488.md` had found while doing it and left. Bug fixes, without switches; the composition is unchanged (fingerprint 5e0d6e44-d9250d42). *The arp level reaches the arp's room*: an arp note (and a steel pan's, on the arp's bus) took its hall send from its own gain, in front of `aBus`, which the arp level move rides — rendered, the arp at x0.25 came down 12.0 dB and its hall not at all; the sends now go in through `aRvLvl` (`ARP_HALL`, beside the chords' `CHD_HALL`), moved with `aBus` every bar and set with it at a record's entry, and the hall comes down with the lane. *A slam's sends are its own on the drop*: `deckEntry` sets the pad's hall and echo and the percussion's room and slap at the entry bar's space moves (`padSendLevels`, `percSendLevels`, the formulas `padSends` and `percSends` use), where they had glided from the load's rest (a slam into spaces at x1.8: the pad's hall 0.36 against 0.65 at the drop, 0.55 a second later). *A blend counted back from the end starts on a phrase* (`blendLenFor`): where the rounded length lands inside one of the outgoing's phrases, the blend starts on that phrase's first bar if the bounds allow the longer blend, else on the next phrase if four bars are left — the interlude's blend-out from its re-entry (bar 40, 12 bars; it began at 44, four bars into the re-entry's phrase); 108 of 108 records of every style blend from a phrase start (106 before). *CLOSE releases a jam* (`jamRelease`, the JAM button's release in one place): the jam had taken the close's cut off at the next bar, and the closer waited. *A code cued once the close is armed plays before the closer*: it had taken the queued closer's place, leaving the closer "queued" in the crate; now that closer is shelved and said to be, the close stays armed, and a closer is written for the code's record as it nears its end (a closer being written when the code comes is shelved instead of taking the code's place; CLOSE pressed while a code is still being composed takes the slot and says the code is shelved). Left, found here: a code cued while the closer itself plays is said to be next, blends in over the closer's last bars and is cut off by the night's fade. `tests/eq-the-five-left.js`; the arp's hall rendered in `tests/sound/sp-level-moves-heard.js`.

**The emulator refuses what Chrome refuses (v1.496).** By request: "fix 9. Safari works" — the last thing `review-v1.488.md` had left of its own work, "`tools/wa2.js` is not as strict as the harness's mock", and N11's open question, which Jeroen answered in Safari: the guard worklet loads from its `blob:` URL. The Web Audio emulator the sound tier and the tools render on had taken every call — a NaN or a negative time, a ramp to 0, a source started twice, a connection to nothing, an Array for a curve — and differed from Chrome where Chrome does not throw: an unknown oscillator type went silent instead of keeping the last, a second connection with the same termini summed twice, a curve changed after it was set was heard. It now refuses each call the harness's mock refuses, with Chrome's error and words, and the ones beside them the mock does not model (an index that is not there, a node of another context, a disconnect from what is not connected, a convolver buffer of three channels or another rate, startRendering twice, a worklet processor never registered, a channel count or a splitter's outputs outside 1–32); it ignores an enumerated value a property does not have and a duplicate connection, copies a curve when it is set, and gives every node its context. Each refusal is counted under its kind and the app frame that made it (`EMU.refused`, `EMU.where`; a render's `r.refused`); `EMU.strict=false` is the emulator before. Measured: the engine makes none of these calls — 0 in the 157 jobs of the sound tier and in 72 more renders of every style with the samples — and the renders are the same sample for sample as before. `tests/er-the-emulator-refuses.js` holds the emulator to the mock call by call; `tests/sound/si-chrome-plays-it.js` renders a record of every style and asks for no refusal, and `sa-renders-clean` asks it of each of its renders. The engine is unchanged.

**The trim heard at the first peak, the modular at one level, the drums through a reopening (v1.497).** By request: "help me fix the other issues", the three left on the list after v1.496. *The trim* (`AUTO_GAIN_MEASURE`): the estimate (`autoGainLoudness`) missed the first peaks it is fitted on by 1.1 LU rms, and S3 of `review-v1.488.md` had left the exact trim as a design decision. Now a record is measured once it is queued: a copy of the engine in a hidden page of its own (`musicWorkerRequest`, as the Music Lab renders) renders its first peak (`autoGainSection`, up to 16 bars) offline at the estimate's trim, with the engine's own mix, its samples and the MOTION and PUMP knobs as they stand, and returns only its loudness (`musicRenderJob` with `loudness`, `audio:false`; `lufsIntegrated`, the page's BS.1770, the same filter as `tools/lib/loudness.js`). The trim sits after the record's chain, but the master's compressor, glue and limiter give back only 0.3–0.9 LU of output per dB of trim, steeper as the limiter lets go — a trance peak trimmed 3 dB down came out 1.17 LU quieter while its deck's output fell 3.00 dB — so a record more than 0.15 LU off is heard again at the trim the master's typical slope (0.5) asks for, a third time if that has not crossed the target, and the trim is solved between the two hearings either side of the target, or the last two (`autoGainSolveDb`). On eight records of eight styles the estimate was 1.16 LU rms off and the measured trims 0.013 (at most 0.021) on the seven the trim can reach; the eighth, a drum & bass peak that needed +9 dB, stops at +3, −2.58 → −1.57 LU (`tests/sound/ta-trim-measured.js`). One at a time, two seconds after the commission (six after a load, for a record that arrives unmeasured), the scheduler's window wide (`state.heavyTask`) while a copy boots and schedules and narrow once it renders (`music-rendering`); the trim is set before the load, or glides (1.5 s) on the deck while the record is four bars or more short of its first peak and the ears have not trimmed it, and otherwise the estimate plays it out. A whole-set render waits for each at its next hop. Not measured: bridges, the bench, a phone or a touch device (LITE, a coarse pointer), a machine in ECO, an old code's record, a page where the copy cannot boot (the harness: every suite's trims are the estimate), a record whose samples the copy could not load or whose render stumbled there, and the rest of a night after three records in a row the copy never answered for. A measured trim carries none of the ears' learned bias (`state.gainBias`, the estimate's calibration) and teaches it nothing; the ears still trim a record that runs hot or soft against the set. The copy's render yields every 16 steps on a message channel and hands back one pass's numbers, and a whole-set render hears its first record before a note of it is rendered. `tests/es-trim-measured.js` tests everything around the copy with a stand-in for it. *The modular* (`MODULAR_LEVEL`): a family's level was one number while a strike's energy moved with the record's patch — a short dark pluck an octave down far under a long bright one — so each record's strike is brought to the blip's, from a model of its K-weighted energy at the notes its register plays (fitted on 3,000 strikes rendered alone, `modularStrikeLab` in `tools/lib/modular.js`; for the blip and the noise a model of the strike itself), the bongo, the noise and the bits a little under for their peaks: the lane's spread from record to record 3.9 → 1.8 dB on 449 records, the quietest record −14.5 → −8.7 dB (`tests/eu-modular-level.js`, `tests/sound/sz-modular-heard.js`). *The drums* (`GROOVE_DRUMS`): the whole-groove filter's share of the drums' lowpass stopped at 900 Hz a sixth of the way up from its deepest; below twice that floor it now bends to meet the floor at the groove filter's own, so the drums move on every bar of a reopening (`tests/et-groove-drums-reach.js`). Each behind a switch, on; the composition is unchanged (the fingerprint is v1.496's).

**The grit lane (v1.498).** By request, of *Smelterij* (a music engine built partly from this one): "propose a way we can use the sounds (and corresponding events) for one (or more) new audio track(s), which would add some potential grunge to selected music"; of the proposal (GRIT, a bed under the music; SCRAP, percussive debris; Wear, damage events), "yes do that" — GRIT first, on the core styles and the interlude. *The voices* (`GRIT_PROCESSOR`, registered as `endless-grit-np-1498`, `-noise-`, `-dust-`, `-gendy-`, `-fm-`; one module a context, `gritContext`, an offline render waiting for it and for every lane that asked before it arrived): Smelterij's **Noise Plethora** voice — twenty programs (`GRIT_NP_NAMES`: radioOhNo, the two cross-modulated ring pairs, CrossModRing, resonoise, grainGlitch, clusterSaw, pwCluster, PrimeCluster, FibonacciCluster, BasuraTotal, Atari, S&H, CombNoise, IceRain, DroneBody, LogisticNoise, HenonDust, GlitchLoop, MetallicNoise), each normalised to −12 dB RMS (its `NP_NORM`), the X/Y drift, a state-variable filter with a saturating integrator (low, band or high), a low-pass gate, a crossfade between programs — and its four noisescaper processors: white-to-brown **noise** with a sample-and-hold requantising crush, **GENDYN** (eight breakpoints random-walking on a Cauchy distribution between reflecting walls), **feedback FM** (Tomisawa: a sine to noise as its feedback rises, the right channel 0.7% sharp) and Poisson **dust**. A processor ends itself on 'dispose' (silent from its next block), resets a non-finite block, and runs nearly free at level 0 (measured in Chrome, offline at 48 kHz: playing, 0.6–2.1% of the audio thread a voice — GENDYN 0.6, FM 0.9, dust 1.3, noise 2.1, the Plethora 1.2–2.1 and its Fibonacci cluster 4.4 — silent 0.26%). *The plan* (`gritDraw` on `mulberry32(seed ^ 0x47524954)`, attached by `gritAttach` at `composeTrack`'s two exits and to each candidate of `musicCandidateGroup`; `tr.grit` only on a record that grows one; `delete br.grit` in `composeBridge`; `graftPrelude` moves it): the odds (`GRIT_STYLE_DATA`: hard techno .55, rubber techno .5, EBM .6, dark electro .6, raster .5, IDM .5, braindance .45, drill n bass .45; `GRIT_INTERLUDE`: an interlude .6, of a core style .85); per section (`gritKind`: intro and prelude INTRO; groove, verse, jam, bridge, re-entry GROOVE; build BUILD; peak* and chorus DROP; breakdown and middle8 BREAK; dub DUB; outro OUTRO; interlude ABSTRACT) a rest at `GRIT_REST` (.1; raster .45), else one source (INTRO, BUILD, DROP) or two (65%) by the style's weights with BREAK taking no dust or Plethora, BUILD no FM, Plethora or dust, DROP half the dust; each pick `{s, a, b, l, prog}` — from bar 0 or a phrase in (16 bars and over: 0, 0, 4 or 8) to the end or a phrase before (0, 0 or 4), at `GRIT_LV` (INTRO .6, GROOVE .8, DROP .65, DUB .8, BREAK .75, OUTRO .75, BUILD .7) × 0.8–1.2, × `GRIT_PAIR` (.8) when two; the Plethora's program from the style's set (`np`), the pitched ones (`GRIT_NP_PITCH`, X from the record's root at 110–220 Hz, MetallicNoise 150–300) with a drift of .06. The walk: its band (log-uniform in the style's `bp`), Q 1.2, its loop's lowpass (1.8–4 kHz), its delay (.75, 1.5, 1.25 or .625 beats; a comb on `comb` of records: one period of the root at 55–110 Hz), its feedback's bounds (an echo .22–.55, a comb .4–.68), its build surge (.86, .74), its pan's depth (.3–.7) and period (8 or 16 bars). An interlude's ABSTRACT sections: a scene (`GRIT_SCENES` abyss, tectonic, machine, static; `GRIT_SCENE_NEXT`), its span, the macros weight .5–.8, grit .15–.5, dark .45–.72, motion .4–.8, density .25–.6, four breathing phases, a Plethora drift (two programs of `GRIT_INTERLUDE.np`, X, Y, filter, the cut's end 1.5–6 kHz, resonance, drift) and the walk's level (.25–.5). `src` is the sources it plays. *The buses* (`deckGrit`, a deck's own, returned by `mkDeckAudio`): the bed `gtBus → gtHp (40 Hz) → gtLp (grooveLps' arp formula, set at a record's entry and on each bar's first step of a grit deck) → gtMu (the GRIT fader) → fastIn`, with `gtHall` from `gtMu` to `cRvIn` at the style's `hall`; the walk `mdSum ⇢ wGate ⇢ wHp (180 Hz) → wBp → wSum → wDl → wCap (CAP25, 0.25·tanh(x/0.25)) → wLp → wFb → wSum`, and `wCap → wOut → wPan → wDk → wMu → g`; `pump._gritDk` is `wDk`, which `duckForTrack` ducks with the pump while a walk plays (`_gritOn`). `deckLoopFbs` carries `gwk` (the walk's feedback): rested at a sleep, and at a load whose record has no walk. *The playing* (`startGrit` in `loadDeckBody` and `musicRenderJob`, after the drone; `barGrit` as an `onBar` part after the textures; `stopGrit` in `endTrack` and the bench's disposal): a voice a source but the walk (`gritChain`: the noise through two lowpasses (Q .7) and SAT19, tanh(1.9x)/tanh(1.9); GENDYN through a lowpass (Q .6); the dust ×`GRIT_DUST_DRIVE` (300) into a band-pass (Q 12) and SAT19; the FM through a lowpass (Q .6); the Plethora through a panner; then a swell gain (`evt`) and its calibration (`cal`, `GRIT_CAL` × `GRIT_LEVEL.bed`) into `gtBus`), the voice's level carrying Smelterij's own scaling (`GRIT_PRE`: noise .17, GENDYN .11, dust 1.3, FM .1, Plethora .9) and, for the Plethora, its program's calibration (`GRIT_NP_CAL`). Each bar (`gritSecAt`: a record cut short plays its outro early, as `sectionAt`) sets each source's level to its pick's inside its span (`GRIT_TC`: in over 1.5–3 s, out over 1–1.5) and its sound from the bar's own stream (`gritR(tr, salt, section, step)`): GENDYN's breakpoint range and lowpass, amplitude and duration steps every two bars, the noise's colour and crush at its span's start and its cut every two bars, the FM's pitch, feedback and lowpass every four, the dust's rate and band at its start, the Plethora's program, X/Y, filter, drift and pan; the walk's level, its feedback wandering between its bounds on a slow value-noise (`gritNoiseAt`, knots every two bars), surging ×1.6 in a build's last two bars, and its pan. In a scene (`gritScene`, every half bar): Smelterij's scape formulas — the crossing over the first 62%, `gritDriftAt` (a cosine-interpolated knot every 16 s, about its Ornstein–Uhlenbeck walk), the breathing periods (`GRIT_BR`: 37, 53, 71, 89 s), swells at .08 a second on the swell gains, the Plethora's program changing halfway and its cut rising, everything at `GRIT_LEVEL.sparse` (.5) in a section with no pad and no bass, and down over the two bars before the re-entry (time constant .8 s). Voices built late (`gritVoices`, waiting on the module) play the bar they missed at once. *The levels* (`tools/lib/grit.js`, the sources alone on the emulator at level 1, calibrated to −24 LK: noise −26.2, GENDYN −26.2, FM −22.8, dust −20.3 with its drive — −70 without it, Smelterij's — and the programs −12.7 to −27.1). In the mix (the render with the lane less the one without, K-weighted, six records in `grit-listening/`): a groove 11–15.5 dB under the record, a build 13–16, a peak 15–27, a breakdown with two sources 8.7; an interlude scene 2.6 dB over the quiet chords of its first section and 11 under its second, gone 26 dB by the bar before the re-entry. *The desk*: `MIX.grit` (.8), its row and VU, enforced live with the drone's; the DJ log's "grit lane: …" (`gritDescribe`), the song card's row, the arrangement's GRIT row (`gritBarLevel`). *The emulator* (`tools/wa2.js`): a worklet with no input is a source, started when it is made and never resting while alive. `GRIT.on` (on): off, no record draws a plan and every record composes and plays as v1.497, to the sample; `GRIT.interlude` (on) for the interlude's. Tests: `tests/ev-grit-lane.js`, `tests/sound/tb-grit-heard.js`; the fingerprint moved on its 16 records with a lane, in that field only (9169e0a0-e07e5d4b; off, v1.497's 5e0d6e44-d9250d42).

**What is next, on its deck (v1.499).** By request: "when a new track is line up I'd like to see it's style". The free deck said "DECK B · idle" until the record arrived on it; the crate said QUEUED and the countdown, in the last bars, gave its name, but its style was nowhere on the desk. Now the deck it will play on shows it from the moment it is queued -- NEXT, its name, key, style (a hybrid with its partner, on the live deck too), tempo, arrangement and how it comes in -- redrawn by the paint loop when what is lined up or which deck is free changes (`deckNext`, `deckStyle`, `deckHow`, `deckProg`, `nextSync`; section 9, after the desk). On screen only, without a switch: the fingerprint is v1.498's (9169e0a0-e07e5d4b). Checked in Chrome with the master at 0: a commission over the opener on deck A was on deck B when it had composed, drawn by the paint loop alone. Tests: `tests/ew-up-next.js` (a night through the real scheduler, a slam, a bridge, CLOSE, a hybrid, a paused frame, the escaping; fails on v1.498), `z-how-it-works` names it.

**The review's work package (v1.500).** By request: "Yes do that, include 2 and 3", after `review-v1.499.md` — the one-line fixes, two guards, and the review's #2 and #3. *The one-line fixes.* `thDev` was missing from `stepLeadAndFills`'s destructuring (v1.464 had added a call to it in the sung anthem's note): every sung note of an uplifting trance record threw, 19–22% of its breakdown and peak steps lost their percussion, bass, chords and pad to the scheduler's catch, for 36 versions. A record cued inside a slam's brake was mixed in under it (the blend branch of `barCommission` did not check `state.slamPending`) and the slam dropped a record later; CLOSE in the brake cut the braking record and not the slam's, which then played out whole; JAM in the brake set the tempo target to the slam record's tempo and the braking record sped up (+13 BPM in a bar). A null among the stored favourites stopped the page's script at load (`FAVS` now keeps the entries that have a code). `integrityCheck`'s theme loop counts presentations and returns. *The guards.* `tools/undeclared-names.js` (the names the script uses and no scope declares; Node's own parser through `node --expose-internals`) with `ey-no-undeclared-names`; `ex-samples-on-the-deck` (a deck dressed as the loaders leave it, every style stepped through its sections: nothing throws, and each branch a sample unlocks is shown to have run). *A track code cannot run script* (review 3.1, 3.2): the door, the palette, the sinks and the policy tag of section 9's track-codes paragraph; `tools/html-sinks.js`, `fa-track-code-safe`, `fb-names-are-escaped`; reproduced in Chrome before, inert after. *The output limiter's release* (review 1.2, section 6's master-chain paragraph; `BUS_CLEAN_SET.masterRelease`, on) and the cap on the trim's lift (`AUTO_GAIN.trimCap`, built, off); `fc-limiter-release` (v1.499's processor embedded as the oracle; the emulator's `TruePeakGuard` agrees with the page on 2.7 million samples; the real AudioWorklet in Chrome hashed the same as Node on ten signals). The fingerprint is v1.499's (9169e0a0-e07e5d4b). *Not done:* the four records that still stop 0.5–0.7 LU short of the target at +3 dB (rominimal, acid, amapiano, drill n bass) taking their missing loudness in their own chain; the limiter is measured, not listened to. Backup of v1.499: `_backup/v1.499/`. 154 suites, 0 failed; the sound tier, 28 suites, 0 failed.

**The sub's layers in time (v1.511).** By request. `SUB_ALIGN={on:true}`: in `bassSub` the harmonic layer's soft saturation (`makeSatCurve(1+C.drive*2.2)`, the characters with `drive>0`: round, plucked, driven) takes `oversample="none"` instead of `OS("2x")`. An oversampled WaveShaper delays what it shapes (Chrome: 128 frames at 2x, 192 at 4x), the sine layer beside it (`o` into the note's envelope) is not delayed, and the two are on the same note by design (v1.435), so in a browser they summed out of phase by an angle that grew with the pitch; the emulator (`tools/wa2.js`) ignores oversampling, so the tools never saw it. Nothing else reads the switch: `voiceDrive` (the ladder basses and the 303) still oversamples 2x, in front of the note's envelope and beside the sine sub, and measures 0.4-2.5 dB lower in Chrome than on the emulator for the same reason. Test: `fs-sub-layers-meet` (the graph, as `ee-oversample-latency` reads the buses).

**After the dispatch (v1.510).** By request ("Do the Chrome run and the export check next"). Every record has `tr.music`, so `scheduleDeckStep` runs it inside a music frame and every voice call goes through `musicInstallDispatch`'s wrapper: `musicalAllow` may refuse it, `musicTouch` touches its level and length, and the event it becomes is what `MUSIC_FRAME.trace` collects -- live, and for the export (`musicExportPerformance` -> `musicWorkerRequest` -> `musicRenderJob` planOnly -> `musicMidi`). Three things were added so the sub's tie (v1.506) survives it. `stepBass` sets `vB.tieTo` (the successor's step in the line) on a tie's first note, and `musicTouch`'s bass clip leaves that step out of the line it measures the gap on, so a `finger` bass (`min(dur*1.06, gap*sd*.98)`) is held through the note it was tied into. `bassArtic` asks `musicalAllow` about the successor's step (`Object.assign({},plan,{step:at})`) and makes no tie into a note the phrase will not play. A tied-in step adds "bass" to the frame's `emittedLanes`, which the frame's pickup on a phrase's last bar reads. And `hatGhostOff(tr)`: true when the record has a hat performance, the switch is on and `HAT_FEEL.styles[tr.genre].ghost===false` (ambient techno); `stepDrums` then plays neither the bar's ghost hat nor the cue's second ghost (their draws are still taken). Test: `fr-performance-carries-it`, which reads the performed events with each switch on and off.

**The lead's voices (v1.509).** By request (the lead item of `Endless_Set_Musical_Review.md`). `LEAD_VOICES={on:true, pulse:.4, breath:.7, level:{pulse:.19, breath:.145}}`; `leadVoiceOf(tr)` hashes `tr.seed` (two multiply-xorshift rounds) to a unit interval and returns "glass" below `pulse`, "pulse" below `breath`, else "breath" ("glass" when off); the scheduler's lead call passes it as `playLead`'s seventh argument. "glass" is the old body of `playLead`, untouched. `playLeadWave(A,t,midi,dur,v,ld,voice)` builds the other two: `leadWave(kind)` (a cached PeriodicWave per context: the pulse of duty .28 as a Fourier series, or seven falling partials), two oscillators (the second detuned +5 / -6 cents), a vibrato that fades in, a lowpass (the pulse closes from 1.2x to .55x of the glow over 60% of the note; the breath opens from .5x to 1.5x over 85% of a note longer than .45 s), the envelope (the pulse: 18 ms attack, 8 ms when connected, a 70 ms release; the breath: 60 ms attack, a long release), a bandpassed noise burst for the breath (not in ECO), and `leadSends` (the voices' dub echo, the hall). A pulse note is CONNECTED when `A._leadLast` (the last lead note's end and pitch) shows it starting no more than .15 s before that note ends and no more than a sixteenth and a half after it, at a different pitch within an octave; it then glides both oscillators from the last pitch over 60 ms. Without `createPeriodicWave` or `setPeriodicWave` the pulse is a square and the breath a sine. Test: `fq-lead-voices`.

**The return's changed ending (v1.508).** By request (the style-returns item of `Endless_Set_Musical_Review.md`). `RETURN_END={on:true, bassStep:7}` and `returnEndBar(tr,bar,sec,motif)`: true on the last bar of a theme window whose state (`themeAt`) is "return", when the theme's motif is `motif` -- the last bar by `phraseAt(tr,bar,win).last` on a music-layer record, by `(bar+1)%win===0` on a legacy one. `stepBass` adds `bassStep` semitones to the planned pitch of the bar's last bass note (`endNote`: no slide, no lifted note, not a bar where the bass only answers another lead) and tells `bassArtic` not to tie into it; `stepHarmony` sets `evC="inv"` on the bar's last stab (`c0` the chord pattern's last entry), the move that puts the lowest note of the voicing an octave up. The composer is untouched; the performed events, and so the export, carry the changed note (corrected v1.510: this said the export was unchanged). It is performed only where the music layer leaves the phrase's last bar alone -- a `loop` ending; a `stop` ending drops the motif's last attack and an incomplete statement withholds the motif there -- which is 24 of 540 records. Tests: `fp-return-ending`, `fr-performance-carries-it`.

**The dub echo's tone arc (v1.507).** By request (the dub techno item of `Endless_Set_Musical_Review.md`). `DUB_TONE={on:true, styles:["dub techno"], openHz:2400, darkHz:1500, tailHz:2200, satMax:.35, satTail:.14}`; `dubToneOn(tr)` (the switch, the style `tr.genre`, a `dubPlan`), `dubToneAt(rel)` (the arc over the plan's 16 bars, bar 17 = bar 1), `dubToneExposeGap(tr,rel)` (bars 13-14 on a stab cycle, bar 14 otherwise, only where `dubPlan.gaps` has none in 13-16; read by `stepHarmony`'s `dpGap`, so the plan's lift and the stab rest follow) and `dubTone(d,tr,rel,when)` (called at step 0 of a bar when the record has a plan or the deck still carries a tone: `cpp.dark.frequency` and `cdSat.gain` glide with a 0.6 s constant; a record that is not dub techno takes both back to 2400 Hz and 0 and then stops calling). `deckChordDelay` builds the branch `cpp.out` -> highpass 180 Hz -> gain .25 -> waveshaper (`makeSatCurve(3)`, not oversampled: beside the clean return an oversampled shaper would comb, `cl-scan471-mix`) -> `cdSat` -> `cwet`, silent at rest (the gain into the shaper is .25), and returns it; the bar's return level (`d._cwetBar`) is divided by `1+0.75*d._dubSat` so the added copy does not raise the level, and the exposed gap lifts it by the square root of `dubPlan.lift` (`cdSat` is on the deck's audio and in `mkDeckAudio`'s return list). The feedback gain, `chordEchoRing` and every limit are untouched. Test: `fo-dub-tone`.

**The sub's playing instructions (v1.506).** By request (the bass item of `Endless_Set_Musical_Review.md`). `BASS_ART={on:true, ghostLevel:.62}` and `bassArtic(tr,bl,b,sB,bP,barNo,oct,PHR,M)`, which `stepBass` asks for a sub note (not 303, not any other model) after the pitch and duration are known and before `playBass`: it returns `{ghost, tieLen}` from the written line alone -- no draw, no field on the record. A ghost is `b.l===1`, unaccented, unslid, on an odd step, with a note before it ending at most one step earlier; `stepBass` then passes `vB.art="ghost"` and `b.v*ghostLevel`, which `bassSub` reads (gate x0.6 and release x0.75 of the character's, attack at least 12 ms, harmonic layer x0.45, its lowpass x0.7). A tie is `b.l>=2` with a successor exactly at `s+l` on the same planned pitch (`PLAN.bass` on both), unaccented and unslid, not on a lifted note (`oct`), not on an odd-length line, not when `PHR.lead` or the answer part is the bass: the first note's duration becomes `(l+successor.l)*stepDur*.92*gate` and `d.bassTie={tr,at:d.step+l}` makes the successor's step skip the strike (it still sets `d.bassLast`). Neither is on a record's stream. Both are in the performed events, which is what every record exports (`musicRenderJob` planOnly): the tie as one long note, the ghost at its level (corrected v1.510: this said the export was unchanged). Tests: `fn-bass-articulation`, `fr-performance-carries-it`.

**Hat performances (v1.505).** By request ("go", to the first experiment in `Endless_Set_Musical_Review.md`). `HAT_FEEL={on:true, styles:{...}}` holds, for "deep minimal" and "ambient techno", a two-bar hat: per bar a list of `[step, velocity]` (zero-based steps; deep minimal 2,6,10,14 at .92, bar two adding 13 at .4; ambient techno 2 and 10 at .5, bar two only 2) and `oh` (the open-hat steps, empty). `hatFeelOf(g)` returns the cached `{bars, vel, oh}` for those two styles only, and null when the switch is off. `composeTrackRaw` takes `hatFeel=hatFeelOf(tGenre)` and, when present, uses `bars[0]` as `chPat` instead of `ensBar0("ch")||wvP("ch")||chEu` (no draw is added or skipped), sets `ohSteps=hatFeel.oh` after the open-hat draw and its pairing rules, and returns `hatFeel` on the record. `PLAN.drums` reads `hat` from `hatFeel.bars[bar%n][s]` and `oh` from `ohSteps` (not the corpus pattern); `completeDrumEvents` treats the hat and open-hat lanes as performed (no phrase repeat) and gives the hat the written velocity (`hatFeel.vel`), skipping the wave-family velocity. The open hat is emptied because it wins over a closed hat on the same step (v1.465) and both styles' offbeats are its steps. Off: v1.504's stream. Test: `fm-hat-feel`; fingerprint 249a8c00-a39d3462.

**WIDE as the default (v1.504).** The `viewMode` menu's `selected` option is WIDE, so the restore logic's `restored` value is "wide" on a first visit; the phone check accepts "full" or "wide" as that default and the last fallback is "wide". A stored choice, or a value the browser restored, still wins.

**The WIDE view (v1.503).** By request. `setViewMode` accepts "wide" (menu entry after COMPACT; body class `vm-wide`); `VIEW.lean` is true for COMPACT and WIDE and replaces the draw loop's `VIEW.mode!=="compact"` guards; the grid, spectrum, arrangement, song definition and floor flags are off in both. CSS: `body.vm-wide` hides `data-vw="f"` and `"q"` blocks and `.hint` like COMPACT, hides `#styleRulesPanel` (untagged: every other view shows it), makes `.grid` an `auto-fit` grid of `minmax(min(300px,100%),1fr)` with no width limit, dissolves its three column divs (`display:contents`) and puts `.decks` across row 1. Test `fl-wide-view`.

**The review's loose ends (v1.502).** By request: "Fix 1, 2, 2.3, 2.5, 10", of `review-v1.499.md`. *REQUEST after FORCE, FORCE.* When the REQUEST handler shelves a cued record and the playing one ends within eight bars, `d.cutBar` is cleared and `phraseCut(d.track,bar+24)` sets the new cut (`phraseCut` never goes past the cut that stands); the cut is restored if that is not later. *The prelude skip.* `preludeSkip(d)`: with another deck playing it sets `d.skipAtBarEnd`, which the step function reads at the end of a bar's last step (step % 16 === 15) before `d.step++`, jumping to step 256; alone it jumps at once. `loadDeckBody` clears it. *Speech records.* `SPEECH_VOCAL_FREE={on:true,yields:[...]}`: after the last vocal lane is drawn in `composeTrackRaw`, a speech record sets `voxChop`, `vocode`, `mantra`, `voxHook` and `ghost` to null; if the record has an anthem or its style is in `yields` (progressive rave, hyperpop, jersey club, EBM, uk garage, footwork, robot pop, night bus, emotive breaks, uplifting trance) the speech is dropped instead. No draw is skipped, so the stream after it is v1.501's except where an archetype read a dropped lane. *The four short records (1.2).* Measured in their own chain (mastering amount and drive, the kick's level, a soft clipper in front of the trim) and at a higher trim; none reaches the target without clipping hard or a limiter working all the time, so nothing was changed (CHANGELOG v1.502, `review-v1.499.md` 1.2).

**The review's items 6 to 10 (v1.501).** By request: "Fix 6 to 10", of `review-v1.499.md`. *The piano.* `PIANO` (cap 32, 16 in LITE) is a true LRU: `pianoBuffer` calls `pianoTouch(key)` on a hit. `pianoPlan(tr)` lists the MIDI notes the record's chords make (`PLAN.chord` on `harmFor(tr,bar,step,"chords")` for every bar, steps 0/4/8/12, both rootless forms) when the chord or pad engine is the piano; `pianoPrepare(tr)`, called from `loadDeckBody` after `kickPrepare`, renders them one per task, soft layer first, at most the cache's size (offline: inline). *The phone.* `.pgrid` is `52px repeat(16,minmax(0,1fr))` (34 px and a 2 px gap under 480 px); the view restore opens COMPACT when nothing is stored, the menu is at its default and `screen.width` is under 480. *Filters.* `fcap(f)=min(f,.45*AC.sampleRate)` wraps `padLpTarget` and the hoover's start; `HOOVER_SWEEP={cap:true,max:18000}` bounds the hoover's cutoff before its 1.3 start and .45 end; `Biquad._coef` in `tools/wa2.js` returns 1 (lowpass) or 0 (highpass) at `f0>=sr/2`. *The clock.* `tickWhileHidden()` (visibility event, and `AC.onstatechange` to running) ticks when `document.hidden`; `clockRescue` sets `nextT` to the present when `state.lastTick` is 0. *The page.* `--dim` #8793a3; every `font-size` is 11 px or more (hint and composer log 12); `aria-label` on each control in the markup (at the end of the tag), `role="img"` + label on the canvases, `role="main"` on `.grid`, `role="navigation"` on the second header group; `shortName` and `nameControls` (a MutationObserver, 400 ms debounce) name script-built controls from their title's first clause; `button, select, input...{min-height:24px}`, `.mbtn` 24x24, `.geq` sliders 24 px wide; `REDUCED_MOTION` (`matchMedia`) and `calmFrame(k)` gate the spectrum, floor, big VU, arrangement, arc and meter strip to one frame in eight.
