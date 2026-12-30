# THE ENDLESS SET
## Architectural Design Document & Technical Reference

**Version v1.470 -- generative club system -- single-file Web Audio application**
**Conceived by Jeroen van Zutphen**

> **On the numbers in this document.** Counts of styles, voices, engines and contracts are
> stated here as prose, and prose goes stale: this file was last brought up to date at v1.387
> and by v1.459 it still said "a 25 ms setInterval", "TC1" codes and "36 bars before the end".
> The engine is the register. `tests/z-how-it-works.js` reads the live counts and the HOW IT
> WORKS panel derives them at load; if a number here disagrees with that panel, the panel is
> right. At v1.470 the engine reports: 53 styles, 42 style contracts, 101 record archetypes on
> 43 styles, 5 producers, 3 resident DJs, 7 night themes, 20 kick families, 12 bass models, 10 chord
> engines (plus 2 pad-only voices), 16 arrangement grammars, 7 scales, 48 voice generators, 19
> segment motion kinds, a 25-channel mixer. The file is ~23,700 lines and ~645 functions; the test
> suite is 87 suites plus a 7-suite sound tier. Section 14 lists what changed since v1.387.
> Every claim below was checked against the engine at v1.461-v1.462, by reading the code and
> by measuring composed records, and brought to v1.464-v1.470 where those versions changed it. Where
> the engine does not do what its own design intends, the text says what it does; section 15
> lists those gaps and what v1.463 did about them, section 16 the logic and DSP errors the
> v1.463 scan found and what v1.464 did about them.

---

# 1. Design thesis

The Endless Set is an autonomous club night in a single HTML file. Three actors share one process:

- a **Composer** that writes complete records -- notes, patterns, grooves, synth-parameter automation, a plan of production moves -- in the *symbolic domain*;
- a fixed **Renderer** that turns those symbols into sound through a hand-built Web Audio instrument collection;
- a **DJ** that plans an energy arc, commissions each next record to fit key, tempo and energy, and beat-matches, blends, slams and rides forever.

Four architectural decisions define everything downstream.

**1. Symbolic, never audio-analytical.** The system never inspects rendered audio to make musical decisions. Because the DJ *writes the brief* for every record it will later mix, all DJ-relevant facts -- BPM, key, phrase boundaries, section map, energy contour, cue regions -- are known *by construction*. There is no beat detection, no key detection, no cue scanning. The analysis that exists is utilitarian: autocorrelation pitch detection to re-tune sampled 808s and ambience slices, onset detection and pitched-slice finding on breaks and vocals (`analyzeSample`), loudness metering for gain control, and the Music Lab's level matching. None of it chooses music.

**2. Determinism as identity.** Every record grows from one 32-bit seed through mulberry32 (a fresh draw is 31-bit; sketches and curation candidates derive theirs as `(base ^ imul(i, 0x9E3779B1)) >>> 0`), but a seed alone no longer names a record: what does is the **recipe** -- seed, style (and blend partner), key, tempo, energy, producer, persona, the room's sample libraries and the sample picks, the corpus stamp, and which sketch won -- serialised in a **TC8** track code. The rules a record composes under are resolved from the registry into a frozen `ResolvedTrackRecipe` (`tr.rules`); a code does not carry that snapshot, so a replay resolves it again on the build it runs on. The same recipe on the same build always yields the same record. Draws are split into **forked streams** so that one subsystem's draw count cannot move another's (section 3). Runtime variation is seeded too: every deck step re-seeds the global `RND` from the record and the step, so per-bar mutations, gestures and jams are repeatable in a render.

**3. A fixed sound world.** The Renderer is one studio -- one kit family, twelve bass models, ten chord engines and two pad voices, a shared hall per deck, five producer mastering topologies -- and every record is a different session in the same room. Variation comes from seeded, bounded parameter draws and from the **producer's DNA** (section 8.1), not from new instruments. Since v1.456 the room also has a **level plan**: every instrument is calibrated to the level its lane expects, so the instrument a record draws does not decide how loud its lane is.

**4. One engine, one clock.** Every musical clock read goes through `NOW()`: `AudioContext.currentTime` live, a hand-advanced clock in an offline render. The identical scheduler, commissioning logic, transition planner and watchdog run in both. Since v1.459 the rule is also enforced in the other direction: what the scheduler writes for a step is timed at that step's audio time, never at `NOW()` (section 2.2), and work that must happen later on the music's clock uses `atTime(t,fn)` rather than a wall-clock timer. The wall clock is left to what has no musical time: MIDI clock out (`performance.now()`, section 9.1) and work that only has to happen soon -- a commission's composing steps, the resample and piano renders -- which `setTimeout` defers. An offline render is not a simulation of the system; it *is* the system, run faster than real time.

---

# 2. Application architecture

## 2.1 Layering

The application is one HTML file (~22,900 lines): CSS, the markup of the booth and its panels, and one script in one global scope. Keeping it a single file and a single scope is a decision -- it is how the app is opened, shared and archived -- and v1.459 left it so deliberately. The script still layers cleanly:

```
+--------------------------------------------------------------+
|  UI layer: booth panels, canvases (pattern grid, arrangement |
|  with the motion rows, timeline, VUs, spectrum, floor),      |
|  logs, MIDI-learn, persistence, the bench (?test=1)          |
+--------------------------------------------------------------+
|  DJ layer: energy arc, crowd model, night phases, themes,    |
|  style walk, Camelot and tempo planning, commissioning and   |
|  curation, transition planner, gestures and jams, the ears,  |
|  watchdog, closer                                            |
+--------------------------------------------------------------+
|  Music layer: developRecord -- strategy, segment motion,     |
|  mastering plan, producer DNA, derived sound family, chord / |
|  pad separation, sketches and their scoring                  |
+--------------------------------------------------------------+
|  Composer: composeTrack -> composeTrackCore -> composeTrack- |
|  Raw; corpora (WaivOps tables, FOLKMEL, FOLKRUN); harmony    |
|  planner; arrangement grammars; floors; validator            |
+--------------------------------------------------------------+
|  Registry: MUSIC_KNOWLEDGE -- styles {profile, contract,     |
|  composition, motion, appetite, archetypes}, hybrids,        |
|  producers, DJs -- frozen                                    |
|  per record as a ResolvedTrackRecipe                         |
+--------------------------------------------------------------+
|  Scheduler/transport: Worker clock, lookahead, the step and  |
|  its lanes, the bar and its parts, per-bar mutation cache    |
+--------------------------------------------------------------+
|  Renderer: instrument functions (node graphs per note, swept |
|  when they end), deck graphs built once and parked, the      |
|  master chain and the fixed IMC finisher                     |
+--------------------------------------------------------------+
|  Web Audio (+ AudioWorklets) / Web MIDI / localStorage /     |
|  File System Access                                          |
+--------------------------------------------------------------+
```

**The registry.** Style definitions live in `STYLE_PROFILE_DATA` and its sibling tables (contracts, composition rows, motion preferences, appetites), from which `MUSIC_KNOWLEDGE` is built once at load: `styles[name] = {name, profile, contract, composition, motion, appetite}`, plus `producers` and `djs`. `STYLES` and `PRODUCTION_DNA` are Proxy facades over it for the older readers. A record's rules are resolved once by `createResolvedTrackRecipe()` into a frozen snapshot (`tr.rules`, fingerprinted in `tr.music.rules`), and the composer and renderer read the record's rules rather than a live table -- with one exception, the vocal player, which reads `STYLES[genre].warble` when it plays. A change to what a style *is* is made in the registry. The archetypes and hybrids joined it in v1.463 (`styles[name].archetypes`, `MUSIC_KNOWLEDGE.hybrids`, folded from `ARCHETYPES` and `HYBRIDS` as the producers are from theirs). Some style knowledge still sits beside it: `BASS_CHAR` and `BASS_SKEL`, the mastering scales per style (`MUSIC_MASTERING_STYLE_SCALES`), the ambience and kit preferences (`AMB_PREF`, `kitAffinity`), the DJ's phase pools, themes and closing styles, and a few composer branches that test a style's name (the drum-table family chain among them, section 5.3).

**Code organisation.** v1.459 split five of the six functions over 300 lines into named parts called in the order they always ran, each verified bit-for-bit against the whole: `playChord` (one function per engine), `bassModels` (seven of the twelve models in functions of their own -- sub, wub, latex, bassgtr, glide, m1, log; moog, motif, psy, reese and the 303 still inline), `scheduleDeckStepBody` (seven lanes: `stepDrums`, `stepBreaks`, `stepLeadAndFills`, `stepPercussion`, `stepBass`, `stepHarmony`, `stepExtras`, handed the step it worked out), `onBar` (`barFilters`, `barTextures`, `barGestures`, `barMotion`, `barAcapella`, `barPrimary`, `barCommission`) and `mkDeckAudio` (thirteen builders). `composeTrackRaw` (~3,000 lines) is left whole on purpose: its sections share some 215 names, 23 of them reassigned later and read by helpers defined earlier, and splitting it needs a composer state object as a step of its own.

Data flows downward only at scheduling time. The DJ touches the audio only through deck-level handles and their **owners** (section 2.4); the Composer never touches audio at all -- it emits a plain-object record.

## 2.2 The transport and the scheduler

One transport serves both decks -- beatmatching is a property of the room, not of a deck.

- **The clock.** A blob **Worker** posts every 25 ms; the main thread schedules every sixteenth up to the **lookahead** ahead on the sample-accurate audio clock: 0.14 s normally, 0.9 s while the composer or another heavy task runs, 2.4 s while the tab is hidden. If the Worker fails, cannot be created under a strict CSP, or `clockRescue` sees it never tick (900 ms) or go silent (over 4 s), a `setInterval` takes over. All audible timing is `AudioParam` and `start(t)` timing; the timer only has to wake often enough.
- **The beatmatch.** `transport.bpm` approaches `transport.targetBpm` by 2% of the gap per scheduled sixteenth (4.5% during a transition whose blend is under 24 bars). A tempo wander of +/-0.15 BPM (`0.1 sin(t/47) + 0.05 sin(t/13.7)`) removes the last machine-grid feel.
- **One clock for the music (v1.459).** Measured over a simulated 20-minute night with the tab hidden (`tools/timing-census.js`): none of ~40,000 writes the scheduler makes to a sounding deck or the master is timed `NOW()` ahead of its step; the ~1,100 that are timed `NOW()` all set up the deck being loaded, before its first step. Two events that ran on other clocks were moved onto the music's: a speech section that catches up with its section enters on the deck's next downbeat (`deckNextBar`), and the closer's last four seconds are counted on the audio clock (`atTime`). `tests/bu-one-clock.js` holds the census and the speech entry, `tests/aq-v1405-fixes.js` the closer.
- **Robustness.** Tempo is clamped 60-200 with NaN guards; a scheduling burst is capped at 400 steps; a step that throws advances the step pointer, so a composition bug costs a sixteenth, never the transport; a stall guard parks the bands after a long stall; the incoming deck is scheduled first in a two-pass tick during a blend; a commission stuck for 10 s is cleared; `PERF` records how late each tick was and how long it held the main thread. **Auto-ECO** trips on two stalls of over 0.5 s within a minute, and -- checked every 400 ticks -- on sustained lateness: the 95th-percentile tick late by more than 60% of the window, or three ticks past it. A once-a-second **watchdog** (inside `tick()`) rescues total silence by dropping the queued record cold or forcing an emergency commission.

**The step and the bar.** `scheduleDeckStepBody` works out what one sixteenth is -- the section, its mask and purpose, the bar's mutations (`barMutations`, cached per bar and re-seeded from `seed XOR bar*2654435761`), the segment-motion values, the theme and phrase states, the exposure -- into one object, and hands it to the seven lanes in turn. `onBar` runs its parts once per bar on each deck, inside the deck's step. `barPrimary` holds the primary deck's own hands -- the rewind, the mid-track gestures, the pre-match -- and JAM, which returns true so that nothing is commissioned; `barCommission` opens the commission window (section 8.4) and the transitions it leads to (the blend, the slam, the double drop, the closer).

## 2.3 Offline rendering

`NOW()` is the only clock read. In render mode (`?render=N`, 1-60 minutes) the page reloads itself on an `OfflineAudioContext` at 44.1 kHz:

1. `start()` builds the identical engine against the offline context.
2. The render advances in 10-second hops: `RENDER.clock` moves, `tick()` schedules everything the lookahead would have scheduled across the hop, and each hop waits (up to 8 s) for the fetches and decodes in flight (`trackMedia`), so a sample lands in a render exactly where it would live.
3. `startRendering()` produces the buffer; it is encoded as 24-bit WAV in 30-second chunks. The render buffer and the parts are held at once (about 37 MB a minute), so a render over 30 minutes asks first.

A render is a genuine new set -- commissioning, blending, gestures and the watchdog all run inside `tick()` -- unless `&seed=<n>` is given: the render prints its seed and `&seed=` seeds `RND` with it, so a render can be repeated exactly. The **radio edit** (`?edit=<code>`, optionally `&full=1`, `&post=1`) reuses this for one record: the arrangement is compressed to a 112-bar single (8/24/8/24/8/24/16, sections borrowed from the record's own form), commissioning and the watchdog are off, and the length comes from the record's BPM. `?batch=N` composes and renders 1-100 solo records into a folder with a manifest.

Two mechanisms keep nested and whole-song renders honest. `offlineBuild(ctx,fn)` is the one place that swaps the context for a nested build (the resampled chord performance, section 7.4) and puts back exactly what was there, so a build inside a build leaves the outer one's modes alone. `musicRenderJob` is the whole-record offline path, and takes options (`maxBars`, `meters`, `onAudio`) instead of being patched: the whole-song renderer of the test tier (`tools/lib/song.js`) plays records through it on a Web Audio emulator for Node (`tools/wa2.js`).

## 2.4 The deck

Each deck is a mixer channel built **once** and parked between records (`parkDeck`), not rebuilt per record; a record's sound is written into it at load (`applyMfx`, `setLowEnd`, the mastering topology, the delays sized to its tempo). The graph, measured on the harness:

```
voices by lane
 hats, percussion, clap, snare, the orchestra --> percBus --> percLp ---------> dry
 kick, breaks, crash, 808 ----------------------------------------------------> dry
 chords --> cBus --> cLp --> cCmp --> cTrue --> cMk --> cGuard(.9) --> tGate --> pump
             ^ the chords' dub delay: cdIn --> ping-pong --> cwet --> cwetThrow
 pad --> padIn --> padHp --> padCmp --> padTrue --> padMk --> padGuard(.95)
         --> padLp --> bloom / widener --> padDry --> pump   (ECO: padLp --> padEcoBy)
 every lane with no lookahead stage --> fastIn --> fastDl (12 ms) --> pump:
   bass --> bassHP ; arp --> aBus --> aLp ; modular --> mIn --> delay --> mBus --> mLp ;
   the lead, the vocals, the bed, the drone, the flip ; the rumble's rOut ;
   the voices' dub echo: vdIn --> ping-pong --> vwet --> vLp --> vRet ;
   the hall: ~17 senders --> cRvIn --> cRv --> cRvWet --> cRvLp --> cRvOut
 percussion room and slap: pIn --> room / ping-pong (gated) --> dry
 vinyl bed and needle --> f
                                                      pump (the duck) --> f
dry --> drumComp --> drumTrue --> drumMk --> drumAl (6 ms) ----------------> f
f --> fB --> hpf --> hpfB --> g (fader) --> gCut --> isolator (LR4 200 Hz / 2.5 kHz:
   gLow, gMid, gHigh, each x its gesture layer) --> trim --> mxComp --> mxTrue
   --> mxSatIn --> mxSat --> mxSatOut --> mxCrush --> drive (dws, gated) --> mxTilt
   --> mxFlt (+ tape lurch and spin) --> mdIn --> one of five mastering topologies
   (gated) --> mdSum --> master chain
```

Every lane reaches `f` 12 ms after it was scheduled (v1.464): a compressor's pre-delay and a lane guard's lookahead
are 6 ms each, the chords and the pad pass two of them, the drums one and then `drumAl`, every other lane none and
then `fastDl`. Before, the bass led the kick by 6 ms and the chords trailed it by 6. The duck is written 6 ms ahead of
the kick as it is heard, as it always was ahead of the bass.

- **The DJ filter** is two cascaded biquads each way (`f`/`fB` lowpass, `hpf`/`hpfB` highpass): 24 dB/oct, because a 12 dB/oct sweep is too gentle for filter mixing. Parked, the highpass is a flat fourth-order Butterworth pair at 20 Hz (`hpPark`, Q -5.33 and +2.32 dB, v1.464); the resets used to park it through the sweeps' Q pair, +3 dB on 27 Hz.
- **The pump** carries the bass, chords, pad, hall, arp, modular and rumble and is ducked by the kick. Its floor is `max(.0008, 1-(1-voice.pump)*min(1,pumpAmt)*lowEnd.duckAmount)`, reached in 15 ms; its recovery is `lowEnd.recoverySeconds*(1-.15*(1-amt))`. Both come from the record's **low-end class**, measured from its written bass against its kick rather than from its style: *sustained* (duck x1.08, slow recovery), *shared* (x.85), *offbeat* (x.5), *logdrum* (x.28, under 0.08 s). The class also decides whether the bass takes a highpass placed against the kick's fundamental; a sub or a log drum takes none unless its low end is split (`bassSplit`, which amapiano's log-drum archetype sets), and about three records in four carry none (662 of 870 measured).
- **The chord lane** has a gentle compressor (2.2:1 at -15 dB) whose browser make-up is cancelled (`trueUp`) and replaced by a computed one (`laneMakeup`, matched to the v1.279 stage at -20 dBFS); then its **guard**, a sample-peak lookahead limiter in an AudioWorklet (6 ms, no oversampling) (`cleanBusGuard`, ceiling .9; the pad's .95), with a compressor as the fallback that is unplugged once the worklet runs; then the trance gate. A guard is a backstop: on the first peaks of 53 records it does no decibel of work.
- **The sends.** The chord dub delay is a ping-pong at 1.5 beats through a 2.4 kHz loop, its feedback solved per record from a ring time (`chordEchoRing`, .06-.55, to .72 under a space move); its return comes back into the chord lane in front of the guard, and its line follows the transport every bar (v1.464). The eight voices that are not chords (the lead, the stab lead, the siren, the speech, the vocal melody, the acapella throw, the shots, the cavern bass) echo in a line of their own -- the same dub line, the same dark loop, the chord echo's ring at rest -- returning through `vLp`/`vRet` to the deck, not through the chord channel (v1.464). Every darkened loop is a flat lowpass (-3.01 dB): at the default Q its +1.96 dB peak near 1.9 kHz rang longer than the solver allowed. One hall per deck (a 4.5 s IR; ECO uses the 1.6 s room) takes some seventeen senders -- the fourteen named at v1.391 plus the chord lane, the arp and the steel pans -- and returns past every lane bus through its own fixed lowpass. A per-record chord-bus lowpass sweeps +/-0.9-1.6 octaves over 12.5-33 s, at 30% depth while a planned chord move ramps. The percussion room (1.6 s) and a tempo-synced slap carry the hats and percussion with per-hit accent gains; the rumble (a dark convolved boom, capped per style) is ducked by the kick so it lives between hits.
- **One owner per setting (v1.456).** A long-lived parameter has one writer; anything else that moves it does so through a layer of its own that the browser combines with the owner's -- a gain in series (the isolator's gesture layers, the echo throw, the rewind's cut), a filter's detune (the wah), a constant source summed into the parameter (`sumLayer`: the tape lurch and spin on the flutter delay's time, the jam's tilt bend, the echo rides, the wah's resonance). The owners are named functions (`chordBusFilter`, `padSends`, `percSends`, `deckTrim`, `chordEchoRing`, `bandGesture`, ...), and `layerReset` puts every layer back to rest when the deck is parked for its next record (`parkDeck`, from `loadDeckBody`). `tests/br-one-owner-per-setting.js` censuses every write of a 30-minute night.
- **A stage nobody hears is not processed (v1.456).** The browser processes every fed node whatever the gain after it says, so each optional stage hangs off a gate on its input (`stageGate`): plugged in while it can be heard, unplugged once its level has settled at zero -- the four mastering topologies a record does not use, the drive while parked, the drum parallel compressor, the percussion room. A guard unplugs its own fallback once its worklet runs, and the master reverb is fed only while its slider is up. A deck feeds five or six of its twelve compressors (seven or eight while the guards' fallbacks stand in), sample for sample the same sound.
- **The deck's master FX** is per record: a character compressor (threshold -8 to -11 dB, 2.1-2.8:1; slower and softer on records with a bass and a pad), a saturator scaled by the producer's `satBias`, an optional bit-crush (10.8-7.5 bits), the drive stage (tanh 2.6, 2x oversampled, parked dry and gated, the source of every drive throw, ride, burnout and build), a +/-4 dB tilt at 3.2 kHz, and flutter on a 6 ms delay whose tape-spin layer stretches to 0.49 s for a slam's spin-down (v1.470: the wow's rate is the record's own, 0.45-1 Hz from its seed, and its swing is solved from that rate, so the pitch bends by 2 pi x 0.8 x the record's flutter on either deck -- a warble record 10-19 cents, where a rate each deck drew at random, up to 2.3 Hz, had bent it by as much as 54). Then the record's **mastering topology** -- clean, glue, punch, dense or airy, chosen by the producer's mastering philosophy -- of which only the chosen one is fed; each is trued at the settings the record gives it, and the deck's level into the master is written once (`MASTERING_STAGE`, -8.8 dB, v1.463).

## 2.5 The master chain

```
decks --> fx.in --> dry || reverb (3.2 s IR, fed only while its slider is up;
                    BEFORE the filters so sweeps shape the tail)
      --> master HP --> master LP                       (live-FX sweeps)
      --> stutter gate (1/2/4 per beat)  ;  dotted-eighth echo send --> sat.in
      --> saturator (user "glue", drive .8-2.4, compensated)
      --> character compressor (user, -8..-30 dB, 1.5-8:1; hidden make-up
          cancelled, its own written)
      --> master gain --> masterFade (the closer's, after the volume)
      --> 9-band graphic EQ (60 Hz-12 kHz, +/-9 dB)   [last user-touchable stage]
      --> FIXED IMC-style finisher (no parameters):
          +0.7 dB low shelf @ 90 Hz, +1.2 dB high shelf @ 12 kHz,
          VCA glue 2:1 @ -14 dB, knee 6, 30/150 ms (hidden make-up cancelled),
          +1.2 dB make-up, STAGE_MK +9.3 dB (the one written output make-up),
          DC-corrected asymmetric transformer (2x oversampled, even harmonics),
          5 Hz DC blocker, 4x-oversampled soft clip over a +/-4 domain
          (+12 dB of headroom to be soft in, knee .75), out .97
      --> destination
analysers, the spectrum and every recording tap sit post-IMC; the 25 per-channel
meters tap the voices instead (section 10)
```

The finisher is modelled on portable instant-mastering boxes: always on, loudness without raised peaks. Its numbers were retuned after listening (v1.161: the sub shelf 1.5 -> 0.7 dB, the clip to unity drive, the make-up 1.22 -> 1.15), its staging rebuilt in v1.278 (`STAGE_MK`, the +/-4 clip domain) and its transformer trimmed in v1.283; the one written output make-up exists because every compressor in the chain has had its browser make-up cancelled, so the level the plan wants is stated once, at the end. On iOS-family devices the output feeds a hidden media element *instead of* the destination, so the audio survives the screen turning off.

## 2.6 Where state lives

1. **The registry** (`MUSIC_KNOWLEDGE`): what every style, producer and DJ is. Built once, read through a record's frozen recipe.
2. **The record** (`tr`): the composed music, plus its recipe (`tr.music.recipe`, serialised by TC8) and its rules fingerprints. A record also collects runtime fields as it plays (`status`, `_earBias`, `_rs` -- the resampled performances).
3. **The deck** (`decks[i]`): step pointer, the graph and its layers, the sample buffers bound to the record, `cutBar`, the resting readout. Reset at `loadDeckBody`; the graph itself is parked, not rebuilt. The band leases (`BAND_LEASE`) are a module-level pair beside the decks and are never reset: a lease expires.
4. **The night** (`state`): arc, crowd, phase, theme, walk, queue and transition flags, history, personas and producers, learned gain bias, tempo window, VARIANCE, FOREGROUND switches.
5. **Persistent** (localStorage): favourites, the MIDI map, the resume snapshot (every 10 s), the set history (its own key since v1.406), the view mode and folds, music preferences.
6. **The registers** the engine keeps about itself: `PERF` (scheduling), the sweeper's census (`audioReport`), the guards (`guardReport`), the caught failures (`hush` for the expected, by reason; `swallowed` for the rest, by place; `errorReport`), and the modes in force (`MODES`: ECO, LITE, RENDER, NESTED, BENCH; `modeReport`). A click on the SCHEDULER row (in the HOW IT SOUNDS panel) prints them all to the DJ log.

---

# 3. Determinism and the identity system

## 3.1 Seeds, streams and draws

All composition randomness flows from `mulberry32(seed)`, and draw *order* is part of a record's identity: a new draw in the composer moves every later decision for the same seed. So the composer runs **forked streams**, each seeded from the record's seed by a constant of its own, wherever a subsystem's number of draws can vary with what it finds:

- the **corpus** stream (`seed^0x57415601`) takes every pattern drawn from the sampled-loop tables, so a deployment without them composes a closely related record rather than a different one (below);
- the **bass writer** (`seed^0x42415353`), which places notes in the holes the kick leaves and dodges it as it goes;
- the **couplings** (`seed^0x434F5550`): the groove contract, the low tom, the stab answer, the per-stab velocities;
- the **kick** (`seed^0x4B49434B`, v1.466): every draw of the record's OpenKick patch -- its family, its ranges, the tuning's fifth, the producer's sweep lean, the kit layer's level -- while the main stream still spends the four draws the v1.465 kick took there, so a kick table can change without moving the rest of the record;
- perc 2's per-record colour (`seed^0x50524332`), the arp's colour (`seed^0x41525002`), the keyboards' per-record character -- the rhodes tremolo, the organ's registration (`seed^0x4B455953`) --, the sketches, the live-jam roll (`seed^0x11FE`), the harmonic floor (`seed^0x4A11C0DE`), and the music layer's named streams (`musicRng(t,'segment-motion')`, `'sound-family'`, `'musical-concept'`, ...).

Measured over 1,200 seeds composed with and without the corpus tables when the forks went in: before them the voice patch, the groove, the harmony plan and the credit differed on 29-35% of records, after them on none. That no longer holds exactly, partly by design (the bass is gated off the kick, the stabs dodge the bass): over 130 seeds at v1.461 the voice differs on 21, the credit on 3, the groove and the harmony plan on 2 each, and 20 of 60 records also differ in bass line, stab steps or chord sends -- a deployment without the tables composes a related record, not the same one with other drums (`tests/j-corpus-determinism.js` says so). `tests/ax-stream-fingerprint.js` digests every field of 200 composed records and holds a baseline; when the composer is changed on purpose it goes red, the baseline moves, and its LOG says why (one line per version that moved it, since v1.411).

**Runtime variation is seeded as well.** Per-bar mutations come from `mulberry32(seed XOR bar*2654435761)`, cached per bar; the ensemble cue of each 8-bar window from a stream keyed on the window. And the global `RND` -- which the DJ's own chance (gestures, transition moves, crowd asks, jams) draws from -- is re-seeded from the record and the step on every deck step, and `onBar` and `planCommission` run inside the step. Two nights started from the same first record therefore play the same first record identically, gestures and all; they diverge at the first commission, because a live commission composes in a timer and takes its seed from an unseeded draw. A render given `&seed=` is repeatable end to end.

## 3.2 Track codes

A record composed by this engine writes a **TC8** code: `TC8:` + base64url(JSON `{v:1, recipe:{spec, room, comparison, baseOptions, options}, sources, corpus}`). It carries the whole recipe: the spec (seed, style by name, key, tempo, energy, producer and persona indices, a blend partner and weight, the interlude/quote/speech flags and the quoted motif), the room (which sample libraries were present), the sketch comparison that picks the winning take on replay, the music options, the sample picks by file name, and the corpus stamp. A bare composition in an empty room codes in about 330 characters, a live commission in about 540, and with the sample libraries bound 600-1,100 (median about 900). Replaying a TC8 code on the same build recomposes the record exactly, with the same samples. What the night adds around a record is not in it: the quiet prelude a set may open with, and the closer's long outro.

A record without a music recipe (replayed from an older code) writes **TC7**, thirteen fields: `seed36.style#.camelot.bpm.energy.persona#.mixB#.mixW.flags.corpus.motif.producer#.sketch`. TC1-TC6 still parse; a TC1-TC4 code, from before a deliberate re-roll (TC5's archetype-first, v1.323), is named as an earlier take rather than silently replayed into something else (TC5 and TC6 replay without a notice).

Because a code carries the corpus stamp, replaying it against different tables says so on every path that can do it -- the code box, favourites, set-history replay, a resumed night and an offline render.

## 3.3 Where determinism ends

The *material* is fixed by the recipe. What is not part of it: the DJ's choice of what to commission next (seeded from an unseeded draw live, from `&seed=` in a render), the user's controls, which sample library files exist on this machine (an empty library is a silent layer, never a stand-in), and the FOREGROUND switches -- the same code composes identically with them on or off and sounds different depending on them.

---

# 4. Track vs non-track attributes

Everything musical is either **part of the record** (in the recipe, replayed exactly by its code) or **part of the night** (never serialised into a record).

## 4.1 The record

| Group | Attributes |
|---|---|
| Identity | the recipe: seed, style (+ blend partner and weight), key (+ `camelotOut` after a gear change), BPM, energy, producer, persona, the room and the sample picks, the corpus stamp; the generated credit and title; the frozen rules (`rules`, the `ResolvedTrackRecipe`) and their fingerprint (`music.rules`) |
| Concept | the archetype (drawn first), the style contract in force, the section **purposes**, the **theme** (its motif, plan and develop move), the **phrase** across parts, the music layer's strategy and ending |
| Patterns | kick (+ the broken cut), hats, open hats, clap, snare, handclap, perc 1-3, the low tom, the 909 ride; the bassline (+ its bar-B answer, its rule, its character `bassChar`, accents and slides); chord stabs and voicings; the pad; arp, lead, modular, music box, vocal lanes, drop riff, anthem; triplet grids, odd cycles; the published **field** |
| Harmony | the plan (static, swing, breakdown shift, loop4, prog; lift, pedal), the gear-change bar, the scale, the chord quality, rootless voicing, the harmonic language |
| Sound | per-voice patch draws (the kick's family and OpenKick patch, tuned to the key, hats, the bass compositor and the sub's character `subChar`, chord engine/mode/type and its per-record parameters, pad engine and register, perc modes), send levels, the deck's master-FX profile, the mastering topology, the low-end class (`lowEnd`), the producer DNA as applied |
| Arrangement | sections with masks, energies, filter openness and purposes; bounds; the interlude flag (the prelude and the closer's outro are added by the night: `start()` gives the first record its prelude about 70% of the time, and a closer gets sixteen bars more after it is composed); the floors' marks (`harmFloor`, `harmSecs`) |
| Motion | the segment-motion plan (`music.motion`): per section the moves, their sizes, spans and curves, and the homecomings |
| Enablers | every drawn per-record feature: riff, jam, live jam, wobble map, acid ride, filter ride, sub dive, drive build, skank, folk hooks, speech, modular patch, kit and kit mode, mfx ride, dub plan, consequential edits, gesture, and the rest |

## 4.2 The night and the deck

| Scope | Attributes | Lifetime |
|---|---|---|
| Deck runtime | step pointer, crossfade gain, the filter/isolator/trim states and every gesture layer, the drive stage, the sample buffers bound to the record, `cutBar`, leases, the resting readout, the cue of the current window | per record on the deck |
| Transition | queued record, `inTransition`, blend length, transition move, slam / ride-down / double-drop flags, pre-match state, kick discipline | per handover |
| Night | energy arc (auto or pinned), crowd and its peak, night phase, theme, style walk, chapter-jump timer, Camelot journey, persona and producer rotation and guest, the night's motif and its quote clock, interlude-spent flag, learned gain bias, floor requests, history, JAM, LOOP, VINYL, ECO, tempo window, VARIANCE, FOREGROUND | per night (most of it in the resume snapshot, section 8.7) |
| Persistent | favourites (codes), MIDI map, resume snapshot, set history, view and folds, preferences | across nights |
| User surface | mixer faders, mutes and solo, master FX, GEQ, PUMP, JAM RATE, LIVE TRIM, master volume | until changed |

Replaying a code in a different night produces the same *record* under different *treatment* -- different deck states, a different transition into it, a different crowd -- which is how a record behaves.

---

# 5. The Composer

## 5.1 Pipeline

```
commission spec {style, camelot, bpm, energy, mix?, flags}
  -> composeTrack: replays a TC8 recipe, or developRecord(composeTrackCore(spec))
  -> composeTrackCore -> composeTrackRaw:
       the seed and the forked streams -> the recipe (registry -> ResolvedTrackRecipe,
       frozen; the blend; the contract laid over a pure or dominated commission,
       >= .68) -> ARCHETYPE (first) -> enablers -> drums (ensemble phrase,
       corpus, Euclid) -> bass (model first, then the line) -> chords, pad,
       harmony plan, arp, lead, modular -> voice / patch draws -> low-end class
       -> arrangement grammar -> gear change -> section purposes -> box melody,
       drop riff, anthem, mantra -> voice budget -> auto-gain -> vox hook ->
       the hold, accent and slide passes, no third on the downbeat -> theme,
       phrase, filter plan, consequential edits, dub plan -> drone, breath,
       granular -> HARMONIC FLOORS (the record, then every section)
  -> applySketchPalette -> validateTrack (repairs, by shape)
  -> developRecord (the music layer): strategy, ending, motif, producer DNA,
     derived sound family, chord/pad separation, mastering plan, SEGMENT MOTION
  -> the record
```

The invariant repairs run straight after the writers they constrain (the four-floor kick, the bassline's floor), not in a validator pass at the end; `validateTrack` finds every note lane by shape rather than from a list, strips non-finite events, clamps fields and records every repair on the record.

## 5.2 Curation

A commission is composed as **sketches**: four takes on one pinned palette, of which `composeSketched` keeps the best by the music layer's own score (identity, development, groove, ending, space, source, contrast, touch). With **RISK** on -- the default -- two more full compositions follow, and the strongest **groove contract** wins (answers + 2 x locks + .5 x fills + the push); on a tie the **judge** decides (`judgeTrack`: valid .35, realises the commission .3, belongs here .2, the arrangement .15, each in the style's own terms -- section 8.4). At VARIANCE above 100% the DJ sometimes keeps the candidate most *different* from what just played. (Until v1.460 the comparison crashed on 9 commissions in 12 when the first extra candidate lost, and the record shipped uncurated; `tests/bx-curation-runs.js`.)

## 5.3 Rhythm

Order everywhere: **an ensemble phrase -> the corpus -> Euclid.** On about half of the records that use the corpus (never the precise styles) the whole kit is drawn as one real multi-bar phrase (4, 2 or 1 bars) from the ensemble tables, kick-grammar filtered. Otherwise each lane draws from its family's tables:

- **The WaivOps tables** (an offline pipeline over CC BY 4.0 loop datasets; section 12): six families -- tech, house, tr9, tr8, groove (Groove MIDI: ride, fills) and nrg (chord-stab rhythms) -- with per-step onset probabilities, top patterns with counts, ensemble phrases that keep their bar count, per-lane timing offsets and per-step velocity contours. A draw is a genuine top pattern 65% of the time and otherwise a real pattern with one or two steps moved (one added where onsets are likely, one removed where they are not), which reaches the long tail (about 1,700 distinct hat patterns rather than 32) while matching the corpus's hits per bar to within a per cent. Clap, snare and perc draws that land on the kick grid are rejected and repaired, because those stems were extracted with the kick bleeding into them. The family preference is a chain in the composer (`wvPref`), not a style declaration: tr8 first for electro breaks, IDM, detroit electro, dubstep 140, drum & bass and footwork; tr9 for acid, hard techno, rave hardcore, minimal 909, wizard techno and psytrance; house for uk garage, amapiano, afro house, chillwave, deep reggaeton and every style with "house" in its name (tech house too); tech otherwise (dark electro, EBM and robot pop among them). The groove family supplies the ride and the fills.
- **Euclid**, always the fallback: E(k,16) by Bjorklund, k = 5-9 (+2 above energy 6, + the style's hat density, capped at 12), rotated; the record notes which lanes really came from the corpus.
- **The kick** comes from the style's templates -- on a broken style a drawn ensemble phrase brings its own kick, and a broken tr8 style takes an 808 corpus kick grid on about two records in three; the **broken cut** displaces only the fourth beat (with a straight bar A on alternate bars just over half the time). It is drawn on sixteen styles, but fifteen of them hold a strict four-floor under their contract, so on a pure commission only afro house takes it; the others take it on the blends where their contract relaxes -- the contract's law wins, by design. **Odd cycles** (14 or 10 steps) loop the rhythm section against the 16-step bar on drill n bass (always under its contract), IDM and braindance; **triplets** fire on gqom, jersey club, footwork and others; **free timing** (night bus) places hits at fixed per-record offsets; the **lurch** delays one or two kicks a bar 20-35 ms; the three percussion lanes run independent loop lengths (8-16) so they drift against the bar.

## 5.4 The conversations

The parts are written knowing about each other through one published structure, **the field**: the kick, a bass lane carrying velocity, perc 2, the chords, and a derived accent lane, as long as the bar. Percussion 2 is rewritten after the bass as its partner (the **groove contract**: ANSWER, FILL, LOCK, PUSH), and the bass answers back (notes that lock with it hit harder); on 60% of records a stab that collides with a bass onset steps aside by one or two sixteenths, seven times in ten (never the riff, the skank, a precise style, wizard techno or an odd cycle); the hats keep their pattern and move only their accents against the bass. Odd-cycle records sit these out.

## 5.5 The bass

- **The writer.** A first-order Markov walk over the scale pitches every default line -- every degree reachable, the fifth included (v1.464: no transition led to the 2nd or the 5th, and 0 of 1,624 root, octave and answering lines held a fifth); its kick-gated rhythm is used only for 303 lines and odd cycles. Every other default line takes its rhythm from a **rhythm skeleton** -- authored for five minimal and techno styles, derived from the style's declared density and character for the other 48 -- with survive and add odds. Nine **rules** replace the line on the styles that declare one (psylock, trance, dembow, roller, groove, motif, analord, ebm, log), and two are also drawn by odds: the analord on acid (.58), the EBM hammer on hard techno (.2) -- but a contract's hard bass law outranks the odds (v1.464: dark electro's declared motif rule lost to its .42 hammer on 23 of 50 records). The analord is written inside an odd cycle's loop, and the archetype pass that clears the line around a vocal or a chord never moves a note onto a kick, nor past the loop (v1.464). The persona's motif quote, which once opened about half of all lines, had not fired since the skeletons covered every style (v1.428) and was retired in v1.463, its draw kept: a skeleton outranks it by design, and the producer's cell still leads the motif lead.
- **The character.** Every style declares what its bass does (`BASS_CHAR`): root, monotone, root-fifth, octave, walking, rolling or answering (`rootPedal` is reserved, declared by no style). One table, read by every pass that shapes the line, so they cannot contradict each other: the **anchor licence** (a root on the downbeat, which the kick-gated candidates would otherwise forbid, drawn by every character at its own odds, .12-.9, the root-centred ones highest), the calm weighting (moved to the offbeat eighths, renormalised, capped near four notes a bar -- on the gate's lines and, since v1.463, on what a skeleton adds), the pitch pass, the sub's character pool, the hold pass (each note's length as a fraction of the gap to the next), the accents and the slides. A line never ships with fewer than three notes a bar (two for the sparse styles, scaled for odd cycles, and never more than a skeleton writes: two for dub techno, one for ambient techno), and a step-0 note a third above the root is moved to the root.
- **Articulation.** About a quarter of a default line's onsets carry an accent (rule lines and 303s skip the pass, so about 14% of all bass onsets), which changes the timbre as well as the level (filter, envelope); slides (`BASS_GLIDE`) go only to the ten models that can glide, preferring the octave and the accented note. The 303 is an instrument: one mono voice per deck, accents that charge the next note, slides that retrigger nothing.
- **The sub** reads one of four characters per record (deep, round, plucked, driven) weighted by the declared character -- a holding character never draws the plucked envelope -- and its sine sits at the lowest octave of the note at or above 40 Hz, never coloured; drive and brightness act on its harmonic layer, which stays on the written note.

## 5.6 Harmony

One harmonic plan feeds the bass, the chords, the pad and every melodic lane. Seven scales across the styles, 22 of the 53 styles dorian, so chord pools are built from each style's own scale: a degree qualifies only if its triad is in the mode. The plain minor chord is voiced 9-b3-5 with the root left to the bass, read through the mode (the phrygian styles get their flat ninth) and where the chord stands: dub and ambient techno voice their chords on the fifth (`chReg` -5, a rule a blend takes from one side, never a lerp between), so their ninth is the mode's second above the fifth (v1.464; before, 55% of dub techno's stabs and half its pads carried a natural sixth of the key). Where the bass owns the root, 55% of eligible records voice the chords rootless -- the mode's own ninth above the chord's root at the bottom (v1.464: it was a natural ninth in every mode) -- rooted again in any section where the bass rests. Seventeen styles play major chords: five always -- filter house and chillwave by declaration, and downtempo, braindance and psytrance because their mode's third is major (mixolydian, mixolydian, phrygian dominant; psytrance and braindance keep a minor key name) -- and twelve by their own odds.

The plan is one chord by default (about 58% of records, 90% on the atmospheric wing) or exactly one device -- a two-chord swing, a breakdown shift (recognised by the section's role, not its name), the epic four-chord loop, a voice-led progression (jazz electronic always, braindance sometimes) -- with an optional phrase-end lift and a tonic pedal; on a progression the voicings are a voice-led chain. Every chord the plan moves to is the record's own voicing moved along the scale, degree for degree (`PLAN.shape`, v1.464: the 7ths and 9ths had been carried as fixed semitones, 11.5% of records playing a note outside the scale on the moving bars), and the bass's strong notes take that chord's root (on plain minor they took the ninth). A swing cycles in fours, home on every phrase downbeat (a three-slot cycle put a third of them on the borrowed chord), the dorian four-chord loop is i-III-i-VII-i-iv, and the lift is the key's IV, played only over the tonic. A style may declare its chord quality (deep minimal: minor only -- no borrowed major chord in the plan, v1.438, and no phrase-end lift, the lone major IV beside it, v1.462), or that its chord never changes (dub techno, `chordChanges:false`, v1.465: the plan held on the home chord, no lift, one voicing all record). The **gear change** lifts everything a semitone at the last peak (.07 x the style's appetite) and rewrites `camelotOut`; a style that asks for it gets it whatever its form (v1.463: filter house, which asks as strongly as any style, had been kept out by the rolling-form rule and now draws one on about one record in twelve; the rolling styles that do not ask never do).

**The harmonic floors.** A record with no melodic or harmonic part besides the bass gets its chord lane, in its style's own stab rhythm (v1.438). And since v1.460 every **section** of the body -- all but the intro, outro, prelude and interlude -- has a part in front of the pad: the chord lane or what rides its mask (arp, music box), the modular, a 303 or the lead-bass, the drop riff in a peak; a section with none of them plays its chord lane, and a record with no chord lane gets one from the same generator (`floorChords`). The pad does not count -- it is the bed. Measured over 312 records, body bars with a part in front went from 84.0% to 98.9%; what still rests is short and deliberate (CONTRAST's bare bar, the theme's withhold, a dub gap), and an exposure thins the harmony but never silences it.

**Chord and pad are never one layer.** They may not share an engine or an engine family, and the pad is checked in register against what the renderer plays on every chord the plan can reach (`padApart`, re-run for a record the floor gave chords late) and dropped an octave if it would double two stab notes.

## 5.7 Melody models and licensed wrongness

FOLKMEL (an order-2 Markov table over two octaves of scale degrees, 156 contexts, trained offline on ~13,000 notes of Nottingham folk tunes, its cadence distribution measured: 80% tonic) feeds the lead hooks on 14 styles (.12 to .4) and the uplifting-trance anthem, whose form is A-A-B-C, the last phrase new and cadencing home, sung by slices of the record's own vocal. FOLKRUN (the reels, 94 contexts) gives about 35% of arps a running line. The music box carries the only licensed wrong notes: about 9% chromatic neighbours that resolve home by semitone within two steps, on braindance and at lower odds on IDM, drill n bass and hyperpop, with per-note error, and on the sour records (braindance's) a per-record sour offset as well.

## 5.8 Arrangement

**Sixteen grammars** decide the section plan and the lane masks: standard, rolling, punchy, epic, drop, strip, tool, song, trance, festival, progressive, raveprog, ambient, hyper, jersey, reggaeton. Some are deliberately flat (a minimal 909 strip record that rose to a drop would have failed at being itself), so the judge reads them on whether the lanes move. Every section has a **purpose** (frame, establish, expose, develop, strip, build, echo, return, addVoice) derived from the grammar's own masks, and the controls read it: the theme, the cue, the exposure, the motion. The **theme** is presented, developed, withheld and brought back in audible windows; the **phrase** writes a call and answer across three parts on some archetypes, as long as the strategy's phrase (four bars only on a dialogue record, otherwise eight or sixteen; a record without one gets two-part phrases); up to two **consequential edits** are drawn on pace-16 archetype records, and the strategy then keeps them (dialogue, delayed answer, incomplete statement), clears them (persistent, suspension) or replaces them with one planned interruption -- so the hypnotic wing, whose strategies are those three, gets none or one. The interruption goes in an audible window with the motif heard before it (twice where the record allows) and back after it, or nowhere: a window after the motif's last appearance interrupted nothing (v1.464). A theme develops only with a move its lane plays (the break's 'filter', the anthem's 'filter' and the pad's 'open' had no reader; the pad's 'open' and the anthem's 'distant' now have one). The music layer's budget rations the **variations** that take something away (a skipped stab bar, a dropped hat bar, the edits, the bass's octave jump); the arrangement's **markers** -- the fill into a rising boundary, the eighth-bar fill, the turnaround, the jam, the ghosts -- play wherever drawn unless the drums are the motif (v1.464: on a non-generic bar the layer nulled them all, and 13.5% of the fills into rising boundaries survived). A voice is struck once a step: a pattern hit and the gesture own their step, and the fills, rolls, ghosts and edits take the steps that are left. Per 8-bar window from the sixteenth bar of a groove, verse, jam or peak section the band answers one **ensemble cue** (lift, drive, turn, strip, open, float, or rest), drawn from the pool of the section's purpose -- the old section and chord evolution lanes folded into it. **FOREGROUND** inverts the engine's manners: FOCUS (off by default) drops the harmony on alternate four-bar blocks, RISK keeps the stronger groove contract, CONTRAST puts two beats of silence before drops and a bare first bar into grooves. About a dozen gates can rest a lane the record has written, and the line under the pattern grid names whichever is resting one right now, in its own words.

## 5.9 Segment motion

A record also carries a plan of production moves (`musicBuildSectionMotion`): one move at 8-11 bars, two at 12-23, three at 24 and over, none in a frame or a strip. A move is one trajectory on one lane, from **nineteen kinds**: the whole-groove filter (everything above the floor filtered together, closing in a groove down to about 1 kHz and singing, opening through the build into the drop), the chord, pad and bass filters (on a keyboard the move is its tone; on a sub, its harmonic layer), the chords' space (a distance move: the echo, its ring and its return, the hall, and the stab stepping back), the pad's space, the chord, pad, arp, hat and percussion levels, the hats' filter and decay, the percussion's tone and space, the kick's click, the drum lowpass, the vocal's space and the dub return.

The rules: the musical lanes first (a section's first move goes to chords, pad, arp, bass or vocal where it can, later ones four times in five); a producer's preference order within each group, the style's on top; a peak or a build only rises, and a 16-bar peak gets at least two moves; no two moves in a section share a lane, and a presenting section leaves the idea's own lane alone (a presenting peak frees it for its second move); every move is a phrase of 8 or 16 bars against an edge of its section (a build's moves end at its last bar); a returning section brings every moved part home over 8 bars, and a drifted value the draw sends home lands on 1, marked as those are (v1.464: the reach carried 25 of 1,052 past home). A record whose kit replaces the synth hats and percussion gets no hat-filter, hat-decay or perc-tone moves, which the samples do not read (v1.464). **Since v1.460 the moves are much larger** -- the filters at least an octave, from x0.20 (the bass x0.24) to x3.2, the spaces at least x1.75-x1.9 (the chords' up to x3.2, the pad's and the vocal's x2.6, the percussion's x2.4), the groove filter at least x2.6 and closing to a tenth, a level down to -14 dB, the drums half as far again inside bounds that keep a hat a hat (4.5-14 kHz) -- and **a move goes where it can**: from its ceiling down, from its floor up (the groove filter, whose home is its ceiling, had moved by its minimum in 53% of its moves). A level's way up stops at +4.7 dB (x1.72); the chord lane's level, its dub return and the echo part of its space share one headroom, a product of x2.05 (`HEAD_CH`, about +6.2 dB; `ceilOf`), so moves carried between sections cannot stack into the guard. Medians over 300 records: the groove filter 0.68 -> 3.0 octaves, the filters 1.3 -> 1.6, the spaces 0.9-1.3 -> 1.1-1.5. The plan is written at composition, so a replay and a render make the same moves; the arrangement view draws it, one row per kind.

**Two records at once** (v1.469). While both decks sound -- a blend, a double drop's ride-out -- the arrangement splits into two strips (the outgoing above, the incoming below, each its own timeline and playhead, the overlap tinted on both and joined, a line naming the move, its length, its progress and its trade points) and the pattern grid carries both patterns (the outgoing's hits filled, the incoming's outlined from the first bar), every lane at the share of it that is heard. The views read that share from the decks' own schedules: each deck's fader, cut, isolator bands, the hands' band gestures and its two DJ filters keep a short log of what is scheduled on them, evaluated with Web Audio's rules (`uiTrack`, `uiAt`, `deckMixAt`, `laneShare`, `blendView`), so the picture follows every owner of those params without any of them reporting. After the handover the strips fold into one.

## 5.10 Validation, gain, credits

Repairs are recorded on the record and surfaced in the log; four-floor kicks are 0/4/8/12 unless the broken cut licenses the fourth beat; a default bass line stays off the downbeat unless its character's anchor licence puts a root there (a written rule -- dembow, roller, ebm and the rest -- may anchor on the one); open hats stay two steps apart. **Auto-gain** estimates loudness from note density and layers (computed before the floors add chords) and writes a trim (.75-1.15), which the ears correct live (section 9.4). **Credits** are generated per seed in six alias formats, so the crate reads like a label roster and a code reproduces its credit.

---

# 6. The style atlas

Fifty-three profiles sit on a bidirectional adjacency graph (a profile lists its outgoing edges; the reverse ones are added). A style is four things in the registry: a **profile** (the variation space: tempo band, swing window, kick templates, densities, pools of bass models and chord engines, a scale, per-lane odds, an arrangement grammar, its neighbours, and the named mechanisms it owns -- the enablers); a **contract** on 42 of them (a label, MUST and AVOID rules, and `contract.hard`, values laid over the profile on a pure commission or a blend the style dominates at .68 or more; the eleven without one -- IDM, ambient techno, afro house, rave hardcore, hypnagogic, wizard, gqom, rubber techno, downtempo, bass pop, electronica -- are honestly weaker and drift further from themselves); a **composition** row (the strategies, phrase length, touch and break mode the music layer may use); and **motion** and **appetite** rows (which production moves it reaches for first, and how much it wants the broken kick, the interlude, the low tom, the pad, the modular, the FX depth, the gear change, the turnaround). 101 **archetypes** on 43 styles say what shape a record takes and are drawn first. The bass character (`BASS_CHAR`) is declared per style too.

About half of all commissions sit **between** two adjacent styles: numeric fields lerp; the chord type, mode, engine and stab pools are picked whole from either parent; the kick, the four-floor flag, the bass pool, the scale, the energy cap and the grammar follow the dominant side. After composition the **producer's DNA** pulls a record's drum envelopes, chord filter, sends, saturation and tilt about 80% of the way toward the producer (the bass about half), so the sound figures below are starting points. The system reference carries a table of all 53 profiles generated from the engine; what follows is each style's basis and the mechanisms that make it itself. "Notes" is what it does to composition, "Sound" the renderer and mix, "DJ" what it imposes on the set.

## 6.1 The techno core

- **dub techno** (Basic Channel / Rhythm & Sound) -- 118-124, 4/4, aeolian. Notes: chords voiced -5 semitones; **one chord all record** (`chordChanges:false`, v1.465: no swing, shift, loop, progression or lift, one voicing) with a tonic pedal; **one dub stab every two bars** (`stabEvery:2`, v1.465: a one-hit template on the second bar of every two, its echo carrying the bar between -- the skank, the offbeat-eighth chop on every beat, went with the request "too much reggae on the afterbeat", and so did the corpus stab rhythms and the chord cloud); the **sub alone** under it (v1.465: the resonant moog ladder was the acid sound the style is not); a **dub plan** on every record (throws into the delay on the stab bars, gaps that rest a stab while the return carries the bar); dub stabs as the chord source under its contract. Sound: vinyl 95%, deep sends (FX weight 2.2), throws .65; the motion leads with the dub return. Its rolling form softens the record's own boundary FX (the riser and the impact at .45).
- **deep minimal** (Klockworks / Dettmann lineage) -- 121-125, 4/4, dorian. Notes: restrained optional voices, **minor chords only** (its plan never borrows a major chord, v1.438, and it takes no phrase-end lift, v1.462), throws .12; the motion leads with the groove filter. Sound: dark tilt, modest sends. The set's default opener.
- **tech house** (contemporary tool house) -- 124-129. Notes: phrase edits and the bounce contour always, percussion density 2. DJ: loop roll .25. Twelve neighbours (IDM has the most, seventeen).
- **minimal 909** (Hawtin / Plastikman, Concept 1) -- 128-133. Notes: the **strip** form (one element enters or leaves per 8-bar phrase; a kick-pulled "dub" phrase 70% of the time), voice budget 4, the 909 ride always, click percussion, **echo throws** (.4: a clap, rim or snare thrown into a fresh long-feedback ping-pong every 8 or 16 bars -- the drama that replaces breakdowns); no 303 under its contract (sub, sub, moog). Since v1.460 every phrase of its body carries the chord stab (minimal 909 and raster are the styles the sections' floor changes most).
- **wizard techno** (Jeff Mills, The Wizard) -- 132-140. Notes: **THE RIFF** (a 4-7 hit stab loop never skipped by any mutation), cluster voicings, the **909 jam** (per-bar hand-played hat mutations). Sound: strings, driven kick, rumble cap 5%. DJ: blends capped at 8 bars whenever it is on either deck, its own transition table (the **WIZARD CUT** .40), rewind odds x3, gesture odds x2 -- the style rewires the DJ, not just the record.
- **hypnotic techno** (Donato Dozzy / Rrose) -- 128-132. Notes: **REICH PHASING** (a second percussion copy, panned opposite, drifting a sixteenth every 4 bars: 40-56-bar cycles on about two thirds of records), a drone bed (always under its contract), chord cloud 20%; a pace of 16 bars and at most one consequential edit (its strategies clear them or plan a single interruption).
- **hypnagogic techno** (Jon Hopkins) -- 118-124. Notes: the motif lead-bass with its bar-B answer; sus2/sus4 voicings. Sound: **mfxRide** (drive, bit depth and squash follow the section curve), the lurch, the root drone, breath swells, felt piano.
- **ambient techno** (B12 / ART) -- 118-122, eCap 6. Notes: no 909 guests, chord cloud 35%, breath 50%. Sound: the atmospheric wing (below). DJ: one of the seven closing styles (`closingPlan` picks the one whose band sits nearest the set's tempo).
- **hard techno** (contemporary warehouse) -- 144-150. Notes: the riff borrowed 25%, the EBM hammer 20%, the ride and mfxRide always and the tool form under its contract. Sound: rumble cap 6.5%, driven kick. DJ: drive build 20% (four bars of overdrive instead of a riser, snapped clean on the drop).
- **rubber techno** (Blawan) -- 130-138. Notes: **rubber FM toms** carry the groove where the bassline would be; bass density .6. Sound: driven kick, throws .3, mfxRide 15%.
- **big room techno** (Carl Cox) -- 130-136. Notes: the **third deck** (an 8-bar shaker/timbale tool faded over peak grooves), phrase edits .35 (kept only on dialogue records, about one in six), a rare major pivot (.05). The latin percussion, hype vocals and loop roll it once had are gone. Sound: rumble cap 5.5%.
- **acid** (Phuture / Hardfloor) -- 126-132. Notes: **always a 303**, bass density 1.6 and the melodic **analord** rule .58 under its contract; the contract's chord odds are .28, but the floors give most records a chord lane. Sound: **ACID RIDE** (resonance and cutoff climb through every section and reset); the motion leads with the bass filter.
- **raster** (Alva Noto / raster-noton) -- 108-120. Notes: **PRECISION** as identity (swing, push, jitter, ghosts and fills all zero), the microsound kit (exact-frequency sine bleeps, flat noise bursts), budget 4. Sound: near-zero reverb, vinyl 2%. The sections' floor gives it a sparse felt stab (its contract's engine) in most phrases.

## 6.2 The machine wing

- **detroit electro** (Drexciya) -- 122-130, broken. Notes: octave bass, the **sour** detune always (the haunted chorus), vocoder .28, folk hook .2. Precise timing.
- **robot pop** (Kraftwerk) -- 112-120. Notes: the **VOCODER** (an 8-band channel vocoder in native nodes singing a 4-6 note melody in alternating 8-bar windows), radio vox .35, arp .38; precise timing (swing zero).
- **EBM** (Nitzer Ebb / DAF) -- 118-126. Notes: the **accent-sequenced bass** (one root hammered in sixteenths, the velocity pattern IS the composition), vocals forced in under its contract. Sound: metal and click percussion, driven kick, tight snare, mfxRide .3. Precise timing.
- **dark electro** (Gesaffelstein) -- 106-118. Notes: the motif lead-bass with portamento, orchestral string stabs, cluster voicings, the hammer .42, folk hook .12. Sound: driven kick, mfxRide always.
- **electro breaks** (Chemical Brothers / Fatboy Slim) -- 124-132, broken. Notes: the breaks crate played nearly straight, edits .55; **never a 303**. DJ: loop roll .2.
- **IDM** (Autechre / early Warp) -- 128-135, poly .8, phrygian. Notes: micro-chopped breaks, melt 25%, the wrong-note music box 20%, odd cycles 15%, folk hook 25%. Sound: crush 80%. The most connected style on the graph.
- **braindance** (Aphex Twin) -- 100-126, mixolydian. Notes: licensed **wrongness** (the music box's chromatic neighbours resolving home by semitone; a per-record sour offset to +/-22 cents), the **MELT** chop (break slices repitched per bar), the analord 303 rule, a voice-led progression at times (the "Flim" chords), odd cycles .28 and the punchy form under its contract.
- **drill n bass** (Squarepusher) -- 164-176. Notes: **ODD CYCLES** always under its contract (kick, snare and bass on a shared 14- or 10-step loop over 4/4), drill-chopped breaks with retrigger stutters, a bass guitar and the reese in the pool, wrong notes .28.
- **the modular lane** (Colin Benders -- an enabler, not a style): 15% x each style's modular appetite on fifteen styles (IDM about 24%, the dub, ambient and dnb end about 9%; never robot pop, EBM, dark electro, braindance or drill n bass). A generated west-coast patch -- an inharmonic core struck through a low-pass gate, sequenced by a **Turing-machine register** that flips one bit or re-pitches one step -- at most once a bar, at a per-record chance of .12-.37, in sections whose percussion plays --, often with a second, cross-clocked register. JAM mode (the infinity button) is its set-level twin: commissioning stops and the arrangement dissolves into a live mask random-walking every 8 bars.

## 6.3 The house wing

- **filter house** (Daft Punk / French touch) -- 120-126. Notes: a major home (with chillwave, the two styles that are major by declaration; downtempo, braindance and psytrance are major by their modes, twelve more by their own odds), dusty-loop and organ stabs, the **FLIP** .55 (a slice of the record's own ambience as a melodic loop); resampled chords on every record, and the disco gear change at the last peak on about one record in twelve (v1.463). Sound: the **FILTER RIDE** always (the deck lowpass walks an 8-bar arc to about 1.9 kHz and back), pump .24. DJ: loop roll .22.
- **micro house** (Traumer) -- 126-129. Notes: the **groove** bass rule (a rolling whispered line with legato glides), micro ghosts, vocal micro-cuts, the bounce, 4-bar phrasing with the answering bar B, and phrase edits on the records whose strategy keeps them (about 71%). eCap 7.
- **rominimal** (Villalobos / [a:rpia:r]) -- 124-128. Notes: **length as a parameter** (every record 2.5x long, 320 bars), the **percussion orchestra** (two or three extra polymetric voices on 9/11/13/15-step loops), micro house's ghosts, bounce and edits, throws .3.
- **soul house** (Moodymann / KDJ) -- 115-122. Notes: the **dusty-loop** engine (one wow per chord, a coarse word length, the record's hiss and an abrupt loop-cut tail), **MPC lazy swing** (snares and claps 10-22 ms late), the flip always, vocal chops on about three records in four.
- **lo-fi house** (the degraded-machine school) -- 118-124. Notes/Sound: **DEGRADE** -- crush .5-.75, hiss, seasick flutter, a dark tilt and a wider chord detune (both pulled toward the producer afterwards: the tilt ends near -0.7 dB on average), sour .2.
- **jazz electronic** (Floating Points) -- 108-120. Notes: **always a voice-led progression** (3-4 chords per 4-bar phrase, 9ths and 11ths), the groove rule on bass guitar, swing 14-24 ms, arp .28, folk hook .28.
- **afro house** (Black Coffee lineage) -- 118-124. Notes: featured hand percussion, the log drum in the pool, the mantra (about half of records, its chant-led archetype forcing it), drone 25%, triplets 20%.
- **amapiano** (SA school) -- 110-116. Notes: **the log drum IS the low end** (melodic bursts), m9/m11 voicings, the lazy drag .65, percussion density 3 under its contract. Rolling form.
- **uk garage** (Todd Edwards / MJ Cole) -- 128-134, broken, swing 18-28 ms. Notes: the record's own vocal chopped into a pitched riff (always under its contract), shuffle-chopped breaks, drag .38, bounce .5.
- **bassline** (DJ Q / Niche) -- 138-142, 4/4. Notes: the **WUB** (a saw layer through two vowel formants morphing in opposition at beat divisions over a sub), the wobble map and the bounce always. DJ: loop roll .25.
- **jersey club** (UNIIQU3) -- 136-142. Notes: the five-kick cell, bed-squeak vocal chops always, its own triplet grid, hype .65.
- **footwork** (DJ Rashad / RP Boo) -- 158-164. Notes: chopped-vocal pressure, triplet rolls always, percussion density 3 (and no toms: its tom appetite is zero).
- **gqom** (DJ Lag) -- 124-128. Notes: **TRIPLETS** (12-slot patterns as beat/3 offsets under a duple kick anchor), cavernous emptiness (chords .25, bass density .5), chant chops 70%, mantra 20%, dark drone 30%.
- **deep reggaeton** (DJ Python) -- 94-104, eCap 6. Notes: the **DEMBOW** cell (the snare on one of three displaced-tresillo patterns) over a broken kick (0/8, 0/7/10 or 0/8/13 -- never four-floor), dreamy pads, glide bass, vocal debris, folk hook .15.

## 6.4 The epic / rave wing

- **trance** (the darker mid-90s school) -- 134-140. Notes: its own 176-bar trance form, the trance gate .55, folk hook 20%, no 303 (moog x3, sub). Explicitly not the anthem style.
- **uplifting trance** (Tiesto, around ISOS) -- 136-140, pump .16. Notes: **THE ANTHEM** (a 16-bar A-A-B-C melody from the folk model, sung by slices of the record's own vocal -- the supersaw is gone), the **EDM BUILD** (a 7.5-bar riser, an accelerating snare roll, a progressive highpass, then **THE GAP**: one beat of silence before the drop), breakdown piano.
- **progressive house** (Eric Prydz) -- 122-128. Notes: the **TRANCE GATE** (a 16-step gate pumping the whole chord group to a .08-.2 floor), the long form .25, clean (crush .04); its own progressive grammar (160-400 bars).
- **progressive rave** (Underworld) -- 126-132. Notes: the **VOCAL MANTRA** (a spoken slice looping as an instrument in alternating 16-bar windows), 90s arps .68, breath 28%, folk hook .2; the raveprog form.
- **festival EDM** (Martin Garrix) -- 126-130, pump .2. Notes: the **UNISON DROP RIFF** (kick and a dry five-saw stab lead hammer one 2-bar pattern at the drop while the bassline stands down; peaks breathe in 8-bar riff and melodic halves; the build teaches the riff on tuned toms), hype vocals always; the festival form.
- **rave hardcore** (92 hardcore / early Prodigy) -- 138-146. Notes: breaks rolled under a four-floor kick, the alpha-Juno **HOOVER** and M1 piano stabs, pitched-up chops, the unison riff borrowed 30%.
- **psytrance** (Goa / psy) -- 142-148, phrygian dominant. Notes: the **psylock** gallop (a pluck on every off-beat sixteenth), zap and burst percussion, arp .58, phasing .15; precise timing.
- **dubstep 140** (DMZ / Mala) -- 138-142, halftime. Notes: reese and wub, the **WOBBLE MAP** always (a seeded per-bar LFO-rate pattern: the bass talks in sentences), a lone snare on 8.
- **drum & bass** (the roller tradition) -- 170-175, halftime. Notes: the roller bass rule (two long reese notes a bar), a cracky snare with ghosts, real sliced breaks, the **SUB DIVE** .72 under its contract (an octave-falling sine under every drop); the drop form.

## 6.5 The home-listening wing

- **chillwave** (Tycho) -- 96-104, lydian, major by declaration. Notes: a fingered bass guitar on the groove rule, the **plucked string** engine (chords strummed 35 ms apart), maj7/add9 voicings, the organic kit, folk hook 40%, the song form and vinyl always under its contract. Sound: tape flutter always.
- **downtempo** (Boards of Canada) -- 86-94, boom-bap grid. Notes: **TAPE WARBLE** as aesthetic, radio vox (a 1.2 kHz band), sour .4 -- BoC IS detune -- major odds .6 over mixolydian, flip 40%, folk hook 35%.
- **electronica** (Moderat) -- 118-124. Notes: **SONG FORM** (verse/chorus x3/middle 8; the vocal hook only in choruses, which land like peaks), strings and felt, breath 30%, folk hook 35%.
- **organic beats** (Bonobo) -- 102-112. Notes: **THE FLIP** (a tonal slice of the record's own ambience, pitch-detected, tuned to the key and looped as an ostinato), brushed kit, hand percussion, triplets 15%, folk hook 32%.
- **emotive breaks** (Bicep) -- 128-132. Notes: the **VOX HOOK SEQUENCER** (one vocal slice repitched into a recurring 4-6 note topline), wide detuned pads over breaks, the trance gate .45 under its contract (the "Glue" pads), breath 40%, folk hook 35%.
- **night bus** (Burial) -- 134-140, 2-step, eCap 5. Notes: **FREE TIMING** (hits placed at fixed per-record offsets -- the same limp every bar), **ghost vocals** (pitched wordless slices as the melody, drowned in the hall), crackle promoted to an instrument, dark drone .42.
- **pop ambient** (GAS / Wolfgang Voigt) -- 96-116, eCap 4, **beatless**. Notes: the **CHORD CLOUD** (pad-mode swells about 2.4 bars long every 4 bars, each ending before the next, harmony as fog), no snares, no claps, the deepest percussion space (FX weight 2.4); the ambient form; its re-entry after an interlude arrives on percussion, bass and chords, never a kick.
- **hyperpop** (SOPHIE) -- 135-152. Notes: **LATEX** percussion (a sine pop falling from 900 to 320 Hz in 35 ms and bouncing back) and the latex bass (a squelching portamento square through a resonant lowpass), chops always (forced under its contract), major odds .65, wrong notes .18; the hyper form (48 bars).
- **bass pop** (Jamie xx) -- 120-126. Notes: the **steel pan** takes the arp (90%), party chops 70%, island bounce 40% plus lazy 25%, folk hook 35%.

## 6.6 Declarations that cut across the atlas

- **The atmospheric wing** (dub techno, ambient techno, pop ambient) holds its harmony static about 90% of the time with a tonic pedal -- dub techno always (`chordChanges:false`, v1.465) -- and declares its bass: the ladder colour only (`bassColor`), the saw wave only (`bassWave`), and the filter ride at 40% of its usual depth (`bassRide`), so a held note drifts rather than wahs (v1.441-v1.442); dub techno plays the sub alone since v1.465.
- **Stab cycles**: a style may declare that its stab sounds once every N bars (`stabEvery`; dub techno 2, on the second bar of every two, v1.465). The record carries the cycle (`stabEvery`, `stabPhase`) and every reader of the chord lane honours it -- the stab lane, its resampled performance, the MIDI export, the music layer's pickup, the dub plan's gaps, the exposure, the auto-gain.
- **Bass characters**: monotone (dub, deep minimal, ambient, minimal 909, hypnotic, rominimal, rubber, raster); root (acid, hard, wizard, big room, night bus, gqom, pop ambient, EBM, festival); walking (downtempo, jazz, soul house, organic beats); octave (electro breaks, detroit, dubstep, dnb, footwork, rave hardcore, dark electro, drill, hyperpop, bassline, jersey, bass pop); answering (uk garage); rolling (trance, psytrance, uplifting); root-fifth for the other sixteen.
- **Percussion modes** each style asks of perc 2 and perc 3 all exist in those voices (v1.457: psytrance, jersey club and hyperpop had asked perc 3 for perc 2's modes and played its wood).
- **Precise timing** (no swing, push, jitter, ghosts or fills) on raster, detroit electro, robot pop, EBM and psytrance.
- **The kick**: every style names a **kick family** in its profile (`kick:{family, draw, set, tune, kit}`; twenty families in `KICK_FAMILY_DATA`, read through the recipe), seven contracts that name their kick force it (`kickFamily`: hard techno and big room techno driven, minimal 909 the 909, footwork the 808 boom, chillwave, organic beats and jazz electronic the played kick), `kickDrive` sets a saturation amount rather than switching a shaper, and the kick is tuned to the tonic or the fifth (v1.466; section 7.2).
- **The chords' effects** (`chdFx`, v1.468): deep minimal declares factors on its chords' sends -- the dotted-quarter ping-pong x1.8, the hall x1.35, applied after the producer's pull so his character survives -- and an echo that rings x1.4 longer; carried on the record as `voice.chd.fx`.
- **The rumble as the low end** (`rumBody`, v1.466): hard techno and big room techno declare that their rumble is their low end, so a sustained bass no longer caps it at .25 (11-12 dB under what their contracts ask).
- **Motion preferences** on seventeen styles lead their records' segment motion (dub techno the dub return, acid the bass filter, the minimal and house wing the groove filter, raster the chord filter), with a depth of their own (raster .72 ... acid 1.2); the others follow the producer. Since v1.466 the kick-led styles (hard techno, big room techno, psytrance, minimal 909, tech house, rubber techno, gqom) list the kick's tone move, which then draws with the musical lanes, and every producer reaches for it earlier: it lands on about a fifth of all records and four in five of theirs (it was 6%).

---

# 7. The Renderer: from symbols to sound

## 7.1 The rendering model

There is no sequencer object and no per-record audio pipeline. For every scheduled sixteenth the lanes call instrument functions (`playKick`, `playBass`, `playChord`, ...) that build a small node graph -- oscillators, envelopes, a filter or two, a panner -- schedule its `AudioParam`s, start and stop it, and leave it. A kick is two nodes since v1.466 -- a buffer source and its gain, the hit rendered offline per record (section 7.2) -- a hat four or five, an ensemble stab about seventeen per chord note plus about fifteen shared. Long-lived graph elements are the deck lanes, the sends, the deck's master FX and the master chain, and two voices that run for a whole record: the 303's mono voice and the drone.

- **Sample-accurate timing for free**: every event is scheduled on the audio clock ahead of time; JavaScript jitter never reaches the ear.
- **All musical automation is AudioParam automation** -- filter rides, drive builds, kick discipline, blends, the segment motion -- which is why the system survives offline rendering unchanged. (A gear change is not automation: each note takes the offset when it is spawned; only the drone, which plays through it, follows by automation.)
- **Curves cannot be automated; gains can.** Every saturator is a fixed curve with gains around it, and a parked stage (the drive) is reached by gains and plugged in by a gate only while it can be heard.
- **The graph is swept by hand** (v1.370). When a source ends the browser cuts only the source; its envelope, filter and panner stay in the bus, pulled every render quantum, until the garbage collector takes them -- which a running set never gives it reason to do. The sweeper takes every chain out of the graph when its last source has ended and puts it back if a later hit connects into it.
- **Metering and the mixer.** Each voice's output passes a named tap (`tap(g,"hat")`) that feeds its channel's meter; the mixer's level (`lvl()`, which applies the mutes and the solo) is read when a note is spawned, so a fader moves future notes and never clicks. The level plan's calibration multiplies after the voice (`calNode` on the percussion, after the model on the bass), so how hard a note is struck still shapes its tone.

## 7.2 The instruments (a fixed world)

- **Drums.** The **kick is an OpenKick patch** (v1.466): a clean-room model of the Open Kick 1.0.2 plugin's synth, embedded as delivered inside a named factory (`OPENKICK_FACTORY`; `openkick/` holds the file, its ENGINE.md and its self-test, which `ce-openkick-kick` replays on the page's copy) -- a pitch-swept sine body with texture (saw warp, fold, square, triangle, self-FM, sync, bits), a second oscillator, a knock (an FM burst), a filtered click and a noise tail, three shell resonators, an EQ with a filter envelope, saturation. The record's patch is drawn from its style's family and tuned to its key (the note it sounds 300 ms in, so a drifting 808 boom starts sharp by what it falls); it is rendered ahead of time (`kickPrepare`, at the commission and at load) in a worker built from the factory's own source -- without one on the main thread, one hit per task with the scheduler's window widened; all at once in an offline render --, cached per sample rate and patch (128 hits, never one a deck plays or the DJ has queued), and played as one buffer source per hit (a variant still being rendered plays the nearest ready one); a new hit fades the one still ringing on its bus over the patch's choke, in time order. Every patch is brought to the level plan's kick level (the v1.465 kick's, measured) or held at a peak of 1.35 at velocity 1; velocity scales the level exactly and colours the tone where the family says so (`vel_noise`, `vel_decay`, `vel_depth`, `velDrive`). Measured over 848 records (`tools/kick-lab.js`): two records' kicks differ by a median 8.9 dB in spectral shape and 11.0 dB in envelope, as two samples of a kick library do (10.2, 10.9; the v1.465 kick: 2.4, 3.1); the ring runs 210-850 ms over the middle 80% of records (it was 260-280); the tail follows the key. The **rumble** (a deeper copy of each kick through a dark convolution IR, distorted, band-limited to 30-120 Hz and ducked by the dry kick so it swells between hits; capped at 4.5% of full scale, wizard 5%, big room 5.5%, hard techno 6.5%); noise hats with a true 909 choke (a closed hat that sounds holds a ringing open hat where it is and closes it, `cancelHold`; v1.464 -- it had restored the hit's level until the choke; and where a closed and an open hat are written on one step the open hat plays and chokes the one ringing itself, v1.465) and four stereo seats, every burst drawn from a bank of eight noise buffers; a three-burst clap; the 909 snare (twin detuned shells and snappy noise, six characters -- classic, crack, tight, fat, noisy, brush -- four of them drawn at random, the others style-declared); the 909 handclap (which steps off the kick); a low tom tuned to the record's root and placed where the field is emptiest; a 909 ride; the sampled kit (section 7.4).
- **Percussion.** Perc 1 is percussive rather than tonal (per hit its pitch knocks down a few per cent, its bandpass and decay move, a short noise stick sits above the body). Perc 2 has six modes, played rather than repeated -- a 909-style rimshot, an 808 cowbell tuned to the root or fifth, a shaker with a second grain on the back-swing, click, bleep, latex -- and perc 3 six more (conga, wood, timbale, rubber, burst, zap). The three played perc 2 voices (shaker, rim, metal -- the metal is the cowbell) vary a little per hit in pitch, tone, length and level, reproducibly; the click, bleep and latex, and perc 3, are exact by design. Every mode a style asks for exists in its voice (`tests/bs-every-asked-mode-exists.js`).
- **Twelve bass models**, drawn from a pool that is a hard style rule: **sub** (four characters, its sine never coloured), moog (a ladder over detuned saws), **303** (one mono voice per deck), reese (three wide saws churning in a 24 dB ladder, wobbling at beat divisions), psy (the 100 ms blip), log (the amapiano log drum), m1 (house organ bass), wub (a saw through two vowel formants morphing in opposition), glide (a mono line whose notes slide over ~70 ms), bassgtr (fingered, with thump and slides), motif (a folded lead-bass whose fold depth drifts over minutes), latex (a portamento square into a resonant lowpass). The ladder family passes the **patch compositor** (seeded waveform, drive, ladder or bandpass colour, sub blend), so two acid records never share one 303. Ten write their envelope as a fraction of the note, so they follow tempo and note length; the log and the psy blip are absolute on purpose. Moog, motif, reese and wub carry a sine an octave under, floored at 40 Hz (`subUnder`), shaped by the body's envelope (`subEnvelope`, v1.464: it had a fixed gain and was stopped at full level, a click at every note's end); glide and latex carry an unfloored one, the 303 and psy none. The ladder's bandpass colour reads the ladder's resonance as a ratio, through 10^(Q/20) (v1.464: the 303's bp ran at Q up to 17).
- **Ten chord engines**: an analog ensemble -- struck, a dark poly stab since v1.468 (per note the record's waveform and one partner a couple of cents off, a saw beside a square or a triangle, a slow shared drift, a 24 dB lowpass with a little emphasis that snaps open and shuts within a tenth of a second, a narrow image; it was a supersaw: five oscillators a note, a resonant snap to 4-5 kHz, a fanned stack, the trance stab); held, a centre voice the ear locks onto, detuned saws around it, onset jitter and drift; FM rhodes (struck and decaying at a rate its pitch sets, barking on the loud hits only, a free-running stereo tremolo drawn per record); a tonewheel organ (a drawbar registration per record, percussion, a Leslie that keeps turning, a tube drive after which its level is set); a rendered piano (each note computed once: two strings a cent apart, stretched overtones, a hammer); the alpha-Juno hoover; a felt piano (six partials, each decaying from its own attack: v1.464, partials 4-6 had risen and held); strings with the ensemble chorus and a bow that brightens as it bites; the Karplus-Strong plucked string (rendered per note); the dusty loop (one wow for the whole chord, a coarse word length, the sample's hiss); the dub stab whose filter talks. And two **pad-only** voices: **warm** (an analog bed) and **air** (a wordless choir through a drifting vowel). Four playing modes -- stab, pluck, pad, and the skank (played as a flagged pluck; no style declares it since v1.465) -- with the holds in one named table (`CHD_HOLD`, read through `chdHold`); a struck instrument in the pad mode is held like a keyboard chord, not swelled; under a playing bass the chords drop their sub-octave (the organ its 16'); the strike brightens the tone as well as raising the level; a tone move opens or closes the tone (x.3-2.8) but never drives the engine harder. Every engine is at one loudness, measured (section 7.5).
- **Melodic voices**: a glass FM lead (two operators: a tine, not a synth lead); the arp (one or two oscillators, a lowpass, bandpass or highpass, a rest mask, accents, ratchets, an octave lift; steel-pan barrel partials on bass pop); the music box; the 8-band vocoder; tuned toms; the festival stab lead; the modular voice (section 6.2). The supersaw was deleted in v1.295, when the anthem had become a sung one.
- **Vocal lanes** (sample-based): chops, the melodic hook, the mantra, ghost wisps, the vocoder's modulator, the sung anthem, micro-cuts, and the speech sections.

## 7.3 Routing

The kick, the breaks, the crash and the 808 go straight to the deck's dry bus, and so do rominimal's percussion orchestra and the festival build's tuned toms; every other drum -- open hats included -- passes the percussion bus and its lowpass, which is what the whole-groove filter rides (the jam's substituted open hat rides the pump instead). Bass, chords, pad, the hall return, arp, modular and rumble ride the pump; chords, pad, arp and modular reach it through lane buses of their own. Sends are per record (the chord delay and hall, the pad's ping-pong and hall feed, the percussion room and slap), so the same instruments sit in a different room every record.

## 7.4 Samples

Six optional libraries -- `samples/ambience/`, `vox/`, `spoken/`, `speech/`, `breaks/`, `kits/` -- load lazily (the manifest at start, then one file fetched and decoded per pick) into caches with byte caps, in-flight de-duplication and least-recently-used eviction, smaller under LITE. **Empty folders mean silent layers**; never a synthesis stand-in. Every ambience bed has its loop seam baked away at decode; a layer waits on its library rather than a clock (`libWhen`: each library settles once, `libDone`, and tells whoever is waiting). The night deals the samples (v1.463): a live commission takes the next file of each pool -- the vocal library and its key-matched files, the style's ambience tags, the kits by affinity, the breaks, the speech -- from a keyed shuffled deck (`dealSources`), pins it into the spec it composes, and the deck gives a card up only when the winning record uses it (`dealCommit`), so a night covers a library before it repeats. The record's seed is drawn before the deal, so the library is the one its seeded binding would choose (v1.464: commissions arrived without one and every live vocal came from VOX), and a library is one deck, the key's neighbourhood a filter on it (the overlapping +/-1 pools had been independent shuffles, about three repeats a night). The record names its picks in its code (`musicBindSources` binds what is pinned and draws the rest from the seed), so a replay plays the same samples. `analyzeSample` finds onsets and pitched slices on breaks and vocals; breaks are folded to the record's tempo and play whole bars or transient-aligned fragments, each running only as far as the bar's chop map continues, so the map's holes, rolls and stutters and the melt's pitched slices are heard (v1.463); kit one-shots are peak-normalised into per-role loudness targets (the sub 808 excepted) and choked per role -- the hat and open hat in one slot; the crash, the sub 808 and the layered kick left to ring; sampled 808s are tuned by autocorrelation.

**The resampled chord performance.** Some archetypes render the chord part through its chain -- two bars of it, one performance per transposition the record needs (up to four), or once and repitched by playback rate on the archetypes that ask for that -- and play it as a sample, which is what a record does (about 7% of records with a chord lane: dub techno, filter, lo-fi and soul house, organic beats, chillwave and pop ambient). It loops in sync or is sliced per stab; a slice is choked by the next stab, as on a sampler. A loop opens a window every bar the lane plays, from that bar's place in the performance (a gate on its second bar used to miss it), and while the transport's tempo disagrees with the record's -- a ride, a blend -- it plays as slices, each stab on its own step (v1.464). v1.461 fixed two defects that ran these lanes 5-11 dB over the same records played live and into their guard: the render's drive took no 1/3 trim in front of its +/-3-domain curve (three times the drive it named, +14 dB at small signals), and playback applied the stab's velocity again over a performance rendered at its velocities. It is calibrated like any engine now (`RS_CAL`). A derived reverse riser before a peak reads the same performance backwards.

## 7.5 The level plan

`LEVEL_PLAN` states the level each lane's voices deliver -- measured as momentary loudness where the voice leaves its own chain, before the lane's dynamics and its fader, at the reference velocity .7 (the pad at .5), within 1.5 dB: the kick -17.3 LK (v1.466: the v1.465 kick's own, so the mix kept its balance; every OpenKick patch is rendered to it, the short families -- tight, blip, glitch, played -- 1-3 dB under by their own `lvl`), the chord lane -20.0 LK (its reference the saw ensemble's stab, the poly stab since v1.468; the hoover and the plucked string half a decibel and a decibel under, on purpose), the pad -19.9 (the warm pad), the bass -13.0 (the sub; the log drum and the psy blip exempt), and the three percussion voices at the closed hat (-35.8 LK, measured), so the faders as voiced set the balance (perc 2 a little under the voice it answers, all of them under the hats). `LEVEL_CAL` holds one number per variant that brings it there, applied after the voice so velocity still shapes the tone -- the bass's bandpass colour a variant of its own (`LEVEL_CAL.bassBp`, v1.464: a bp 303 sat 8 dB under the plan), reese and motif re-measured over 40 records; `RS_CAL` is the number for the resampled performance. `tests/sound/se-level-plan.js` measures every variant the records draw with the level lab (`tools/lib/levels.js`) and reads the targets from the engine, so the plan cannot drift from the instruments without a test saying so; it also holds that no voice peaks over full scale at the reference velocity, that a tone move never drives an engine harder, and that a lane guard is a backstop. Every compressor is honest under the plan: the browser's hidden make-up is cancelled (`trueUp`) at the settings each compressor has -- since v1.463 the mastering topologies are re-trued when a record's mastering sets them, and the drum glue and its parallel squash are trued with their make-up written (`drumMk`, `DRUM_PAR_MK`) -- and the gain each stage needs is written. A saturator is honest too (v1.464): `makeSatCurveHR` normalises at full scale, so a curve's small-signal gain is q/tanh(q), and every shaper in the mastering topologies takes it back right behind it (`mdGlueMk`, `mdPunchMk`, `mdDenseMk` -- glue had added 2.6-3.2 dB, dense 5.4-6.3, punch 6.8-7.9); the distortion arc (mfxRide) rides the drive into one fixed curve (`MFX_QMAX`) with a gain after it holding the small-signal level (`mfxRideDrive`), both on the audio clock, where it had swapped curves per bar as a +2.0 to +10.4 dB level ride. The filters written as flat are flat: Q is dB on a lowpass or highpass, and .7 had been written as 'Butterworth' on the master highpass, the DJ highpass, the bass split, the rumble's band, the lead and the resampled lowpass -- they are -3.01 dB (`BUTTERWORTH_DB`).

---

# 8. The DJ

## 8.1 Who plays, and who made the record

A **persona** is the DJ in the booth: a hands profile `{blend, gest, jam, rewind}` and a habit. Three residents rotate every 3-5 records -- UNIT MIRA (balanced: 1, 1, 1, 1), KASKO (cuts short and works the mixer: .6, 1.7, 1.5, 1.8), VELDT (long patient blends, barely touches: 1.5, .55, .8, .4) -- and 15% of handovers bring a one-night guest with a generated name and a random hands vector (blend .6-1.6, gestures .5-1.9, jams .6-1.8, rewinds .4-2.0).

A **producer** made the record, and since v1.323 that is a cause, not a credit: the producer index is in the code. Five producers -- MIRA, KASKO, VELDT, ORRIN, TESSA -- rotate on their own every 6-10 records and carry the sound: the kit and the kick's lean (since v1.466 `kickF` leans the sweep, half of 12*log2(kickF/154) semitones, and the DNA's decay and click scale the style's own values by the square root of their ratio to the producers' mean -- KASKO's kicks 6% shorter and 16% clickier, VELDT's 9% longer and 17% softer -- where v1.465 pulled every record 80% of the way to one value), a motif bank, saturation and tilt, a chord-engine leaning, drum envelopes, low-end behaviour, keyboard filtering and space, stereo habits, small percussion timing offsets, repetition and editing preferences (how readily the idea is withheld, what is exposed, the recurring treatment), a mastering philosophy and an order of production moves. After composition the producer's DNA pulls the record's sound most of the way toward the producer.

## 8.2 How a set is generated

Four processes multiply into the programme; none locks the others.

1. **The energy arc**: `round(5.5 + 2.4 sin(min/4.5) + 1.2 sin(min/1.7+2) + phase lean)`, with variance scaling its amplitude and speed, clamped 3-9 -- or the user's pin. The phase lean is doors -1, building 0, peak +1.2, afterhours -0.7, sunrise -1.8. The crowd's +/-1 applies after the clamp.
2. **The crowd**: a simulated floor of 15 to 99 drifting 5% a bar toward `40 + 5 x section energy` (+6 at a peak, -4 in a breakdown), spiked by events (a drop +4, a rewind +8, a slam +7, a double drop +10, a chapter jump +5, an acapella +4, an energy lift +3, a journey's arrival +2), the pulses halving each bar. Under 42 it eases the arc down one, over 88 it pushes one up; at least ten minutes apart, a flat floor (under 44) asks for something harder and an ecstatic one (over 86) for more of the same, and the DJ honours it at 60% at each commission while the ask stands (900 s), so nearly every ask is met.
3. **The night**: five phases -- doors (0-40 min), building (40-90), peak (90-150), afterhours (150-210), sunrise (210-240) -- that long nights walk in 200-minute cycles; they lean the walk 3:1 toward the hour's pool, steer out the styles the hour left behind and aim chapter jumps into it. Seven **themes** confine a night to a subgraph: warehouse (9 styles), rave (13), and the phase pools doors (17), building (20), peak (24), afterhours (18), sunrise (16). Requests beat everything.
4. **The style walk**, per commission: the request queue; a pending steer; a floor request (60%); a chapter jump to a non-adjacent style about every 30 minutes (bridge-worthy); stay (50% inside the hour's pool, 30% outside it); an in-phase neighbour (75%); a steer into the phase pool (45%); otherwise a neighbour within +/-1.8 of the arc's energy. `walkOk` keeps the theme, stands a style down for 20 minutes after three failures to compose, and keeps vocal-led styles out of a room with no vocal library.

## 8.3 Key and tempo

Keys move one Camelot step at a time (+1 half the time, -1 a quarter, the same key a quarter), with a 15% +2 lift at energy 7 or more, and with p=.10 per commission after four records a **journey** -- a planned 3-4 hop route in one direction, announced, walked one hop per commission. A gear change rotates the wheel +7 from inside a record. Tempo moves toward the incoming style's band by at most 3 BPM per handover (6 across a chapter jump), with a +/-2 BPM drift inside it, within 84-176; where the band is another world (126 into drum and bass), the DJ commissions inside the band and lets a slam carry the jump; and where it is 3-14 BPM away -- out of the crawl's reach -- the record is commissioned inside its band, a BPM or two in from the near edge, and the hop gets its bridge (v1.464: 12% of a simulated night's records sat 3-11 BPM outside their own band). A user tempo window intersects every style band and the walk; a night starts in the house window, 118-128 (v1.470), and a resumed night keeps the window it had.

## 8.4 Commissioning

The DJ commissions when the playing record has the longest blend it could draw plus eight bars left -- `remaining <= blendCapFor(outgoing) + 8`, which is 40 bars under MIRA's hands, 27 under KASKO's, 56 under VELDT's and 16 out of wizard techno -- provided nothing is queued or composing, no transition is running, and the deck is not a radio edit or the bench. `planCommission` returns a spec, so a failed composition is retried as the same commission -- three attempts in all -- and a request that still fails is dropped, out loud (how the walk stands a failing style down is in section 8.2). The record is composed as sketches and curated (section 5.2); the judge's three questions are each asked in the style's own terms: is it **valid** (the style's own rules, the energy cap, the band, nothing repaired), does it **realise** the commission (energy, key and tempo, and the identity mechanisms weighted by the odds the profile declares them at), does it **belong** here (Camelot distance, tempo gap, how many of six voices repeat the last record, adjacency, energy against the hour) -- and a fourth reads the arrangement at section level. Requests act at once: the first shelves any planned successor and cuts the playing record to its bar plus 40; the CODE box queues a code through the same doors; `deskLive()` keeps all three from acting on a night that is over.

## 8.5 Playing the material

Every record arrives with its section map, so the DJ treats it as a vinyl DJ treats a known record.

- **Phrase alignment**: blends start on 8-bar boundaries; the incoming starts at its top (its intro is part of the blend), except where a move dictates otherwise (a double drop enters at its first peak bar, a slam at its first section with kick and bass).
- **Mid-track hands**, at phrase downbeats (`bar % 8 == 0`) with p=.09 (wizard .18) x1.9 on static sections x1.6 under an active cue x the persona's gesture factor: an echo throw, a filter dip (180 Hz, Q 4), a hat choke, a low cut, a mid scoop, an isolator stab, a drive throw, a scratch on a record with a vocal. The isolator moves share one writer (`bandGesture`): each takes its bands' **lease** for its length or does not fire, so two gestures never own a band at once; `bandWatch` rescues a band left down for 12 s. A **pre-drop bass cut** takes the lows for the last four bars before 35% of drops.
- **The rewind** (p .05, wizard .15, x the persona's factor) fires at bar 18 of a fresh record and spins back to bar 16; the **acapella throw** (p .4) lands two bars into a breakdown with a different, key-matched vocal, never on a speech record or after the gear change; the **beatless interlude** comes once a night when the arc sits at 5 or under after six records (p .12), and is spent when it is heard; the night's own **motif** is quoted by a commission every 45 minutes; about one record in eight carries a **live jam** (eight rides -- filter grab, chord wah, tilt bend, resonance scream, echo ride, pump ride, pitch lurch, drive ride -- scaled 0-200% by the JAM RATE dial).

## 8.6 The transitions

**The tempo gate.** A gap of 14 BPM or less is blended. Nothing is commissioned while a slam spins down (v1.464: the spin-down empties the queue, and the next bar commissioned again for the record being thrown out), and the slam and the double drop open their fader on the downbeat, not 20 ms into the first kick. Wider upward, or more than 24 downward, is a **slam**: a tape spin-down on its own layer (to 0.49 s over 1.6 bars) with a reversed cymbal, a cold tempo jump, the incoming at its first section with kick and bass. A gap of 15-24 downward is **ridden down**: the pre-match walks the outgoing tempo down a BPM a bar and lands a normal blend at the new tempo. The **pre-match** starts `min(endBars-8, blendCapFor + ceil(min(30,|gap|)))` bars before the end for gaps of 1-30, so most blends begin already matched.

**The blend length** is `32 - round(2.5 x |gap|)`, clamped 12-32, scaled by the persona (8-48), floored to a multiple of 8, capped by the bars left and, out of a bridge or an interlude, by the outgoing piece's mix-out floor, and capped at 8 whenever wizard techno is on either deck; under 24 bars the beatmatch ramps faster.

**The cascade** at a commission's completion: (1) the tempo gate; (2) a chapter jump, a gap of 3 or more, or a four-floor/broken change -> a **bespoke bridge**, a 56-bar drums-only record composed in the incoming key and style at the midpoint tempo, sculpted 16/8/16/16 with a station ID at bar 4, its music layer planned for the bridge it is -- no moves, no theme, no drums-out bar carried from the record it was composed from, and no pad, grain pad, cloud or drone (v1.464) (skipped for user requests: the floor asked *now*); (3) both decks at 138 BPM or more, p .18 -> a **double drop** (the incoming at its first peak bar, the last 8 bars together); (4) otherwise **the blend**: an equal-power crossfade plus one **move** -- bass swap .20, highs early/lows late .10, highpass bleed-out to about 6 kHz .12, lowpass unfold .12, radio-thin entry from 2.4 kHz .10, burnout (the outgoing overheats, drive wet up to .55) .06, plain .30. Wizard techno has its own table (the CUT .40, bass swap .20, hi trade .15, plain .25), and records that drew the loop roll another (the roll .30, bass swap .20, hi trade .15, plain .35).

**Kick discipline**, armed under every move but the wizard cut (the lowpass unfold and the radio-thin entry since v1.463, the unfold now opening from 300 Hz): the incoming's low band is held at zero through the first half of the blend and the decks trade low ends in about a beat at the midpoint (forced back by three quarters at the latest), so two kicks never share the sub. A double drop gives the incoming the bottom at once, and the outgoing rides out its last eight bars above 200 Hz on a leased low band (v1.463). The wizard cut is a hard cut: the incoming is held silent until the midpoint phrase and the decks trade in 20 ms. A record's end is the deck's, not the composition's: `d.cutBar` (set by FORCE, a request, a code or CLOSE THE NIGHT; a second FORCE cuts further) and `endBars(tr)` decide where a record stops.

## 8.7 Closing and safety

**CLOSE THE NIGHT** is one plan (`closingPlan`): close in the key the outgoing record mixes *out* of, inside the tempo window, never above where the set already is, and -- among the seven closing styles -- relax the style rather than the tempo if none can come down that far. The closer has energy 2 and sixteen more bars on its last section; `masterFade` (after the volume) fades the last six bars, and the transport stops four seconds of audio after the end (`atTime`, then `stopClock` and `AC.suspend`), live as in a render; the night review is filed and the resume snapshot cleared. **JAM** freezes the set into one endless evolving record. The **watchdog** and **auto-ECO** are in section 2.2. **Resume the night**: a snapshot every 10 s holds the clock, the playing code, style, persona and producer rotation, the learned bias, crowd, arc, variance, tempo window, pump, theme, trim, jam, vinyl, FOREGROUND, the motif and the interlude flag (not the crowd's peak, the chapter-jump timer, a Camelot journey, a guest, the quote clock, floor requests, LOOP or ECO, which start afresh); the set history (its last 400) is restored from its own key; a night resumes within 24 hours, its interrupted record from its code at its top.

## 8.8 What a night leaves behind

The **set history** with exact-replay codes; a **.cue sheet** aligned to a recording started at the set's open; the **setlist JSON**; the **night review** (markdown: statistics and house-journalist prose); a **MIDI export** of any record -- for a record with a music recipe, its performed events (PPQ 480: bass on channel 2, chords 3, pad 4, vocal 5, lead 6, arp 7, music box 8, drop riff 9, drums 10, modular 11; the older layout -- PPQ 96: bass, chords, lead and arp on 1-4, pad 5, anthem 6, vocal melody 7, music box and drop riff 8, modular 9, drums 10 -- only for records without one); and the **radio edit** of any code (section 2.3).

---

# 9. Set-level services and I/O

## 9.1 MIDI clock out

Web MIDI has no clock primitive, and a naive timer at the tick rate drifts. `midiClockPump` keeps an **absolute** schedule: `next` accumulates exact intervals from the moment it was enabled, every tick that is due is sent when the pump wakes (at most 24 at once), and it wakes both on its own timeout and on the Worker's tick -- so a throttled timer costs jitter, never drift. The BPM is re-read every tick, so hardware follows pre-matches, ride-downs, slams and the tempo wander; START (0xFA) on enable, STOP (0xFC) on disable, never during a render.

## 9.2 MIDI in

One LEARN mode: touch an on-screen control, move a hardware control, and it is bound -- a CC to a range input (through synthesised `input` events), a note to a button (`click`). What can be learned is every range input and every button with an id (or a `data-ch`/`data-b`); the mixer's M and S buttons and the dropdowns cannot. Because hardware drives the same DOM events as the mouse, there is no second control API.

## 9.3 Recording

The recorder taps the output after the finisher through an **AudioWorklet** (`RECORD_TAP_PROCESSOR`, 4096-frame blocks), off the main thread, so a busy page drops animation frames rather than audio; a ScriptProcessor is the fallback where the worklet cannot load. Three modes: a quick in-memory 24-bit WAV; a long lossless 24-bit WAV streamed to a folder in hourly parts (~950 MB a part at 44.1 kHz); and Opus at 192 kbps in 10-second chunks (WebM, falling back to MP4/AAC). Stopping drains: the tap is detached, every queued write finished, the header patched.

## 9.4 The meter

The ≈LUFS readout follows BS.1770: the two-stage K-weighting pre-filter, a per-channel mean-square sum (not the analyser's mono downmix, which under-reads by 3 dB on centred material and nearly 6 on wide), momentary and short-term windows taken on the audio clock: nine 46 ms analyser reads at least 95 ms apart make the "400 ms" block (it spans about 0.9 s) and thirty blocks the "3 s" window (about 3.7 s) -- an approximation, because an analyser cannot be read contiguously, but the same on any display; absolute (-70) and relative (-10) gating; it runs from `tick()` while the tab is hidden.

## 9.5 The ears

While one deck plays alone, the short-term loudness is attributed to it; after twelve readings the record's mean is compared with the set's running average (an exponential average, .85/.15) and the deck trim corrected once, at most 3 dB, over two seconds (a correction under 0.7 dB is skipped). The correction feeds a **learned bias** (.7/.3) applied to every later record's starting trim, and `deckTrim` keeps the bias a record was measured with and the ears' own factor (`tr._earMul`), so an ECO toggle, by hand or automatic, leaves the correction in place (v1.463). Because K-weighting under-hears the sub octave, a low-band term from the spectrum (up to +5 dB perceived) is added first, so sub-heavy records are trimmed *down*.

## 9.6 Vinyl night

A re-skin of the whole set as records: a wow floor (flutter at least .0011), a surface-noise floor (the bed at least .05) over a generated 8-second stereo surface -- about 42 candidate dust ticks a second breathing at 0.55 Hz, three pops a loop, a little air -- and a **needle drop** on every fresh load, on its own layer, before the deck fades in.

## 9.7 A tuning post-mortem: the low end (v1.161)

The one significant listening correction of the early system: bass read as dominant and the mix as faintly saturated. The causes were structural, not of taste -- low-end stacking (bass sub layers, chord sub-octave roots, the rumble, a +1.5 dB finisher shelf), the K-weighted ears pushing sub-heavy records *hotter*, and an always-on saturation floor. The fixes (the shelf to 0.7 dB, the clip to unity drive, a lower saturation floor, the ears' low-band term) stand; the bass fader default is 63% now. The lesson is architectural: **closed-loop gain systems inherit the blind spots of their weighting curve.** Later versions applied it twice more: the level plan (v1.456) measures the instruments of its six lanes (chords, pad, bass, the three percussion voices) with the same meter the ears use, and the chord lane's guard is held to a backstop by a sound test rather than by assumption (v1.461).

---

# 10. The UI and visualization layer

## 10.1 One frame loop, budgeted

All visuals run off one `requestAnimationFrame` loop (`uiLoop`) with a frame counter, and every display owns a cadence:

| Cadence | Work |
|---|---|
| every frame | playhead blits (pattern grid, arrangement), the big VU, the spectrum, the floor, the per-channel meters (ECO: meters every 3rd frame, the rest every 2nd) |
| self-gated | the LUFS sample (every 95 ms or more of audio time; its readout every 5th sample), the arc panel (4 Hz) |
| frame %6 | the bed, drone and speech levels re-asserted |
| %10, %15, %30, %45, %60 | the floor readout; the like lights; the persona block and the scheduling readout; the set timeline; the night phase -- each on its own offset, no two on one frame (v1.463) |
| timers | `bandWatch` (1 s), the resume snapshot (10 s); the watchdog runs in `tick()` |

Per-frame work looks an element up once and writes only on a change (v1.399-v1.400; the deck readouts and the crossfader knob since v1.463); a folded panel's meters are skipped while it is closed.

## 10.2 How each visual gets its data

- **Spectrum**: two analysers after the finisher (fftSize 2048, smoothing .8) -- what is drawn is what leaves the box; analysers are dead ends, so metering never touches the sound.
- **Big VU**: the sample peak with a .86 fall and a peak hold, 32 segments over -48..0 dB.
- **Per-channel meters**: one analyser per mixer channel (25, fftSize 512, peak-reading), fed by the voices' taps -- composition activity per voice, not bus levels.
- **Pattern grid**: the record's patterns under a bar with every lane playing (so not a claim about this instant); the playhead from stamps the scheduler pushes as it schedules. The line under it names whichever gate is resting a lane right now, in that gate's own words (`laneResting`).
- **Arrangement**: the playing record as a DAW overview -- one lane per voice the record owns, from its section masks (the gates that rest a lane are not drawn; perc 2, perc 3 and the rumble have no row) -- and under it the **segment-motion plan**, one row per kind of move, its value against a home line, each move's span shaded with its size, a hover saying what it does, by how much, over which bars. Rendered once per record to an offscreen canvas; only the playhead is drawn per frame.
- **Timeline**: one block per played record (height = energy), the phase bands behind, a line through the played energies. (The set-arc panel draws `arcTargetAt`, the target the DJ commissions at, with VARIANCE and the hour's lean, v1.463.)
- **Logs**: the composer log and the DJ log; the **hands strip** (at most five pills, so the layout never moves); the scheduling, audio-graph, caught-failure and mode reports, printed in full to the DJ log by a click on the SCHEDULER row of the HOW IT SOUNDS panel.

## 10.3 How the UI drives the core

1. **Continuous controls -> owners.** Faders write the `MIX` table, read by `lvl()` when a note spawns; FX, GEQ and filters write through their owners with `setTargetAtTime`. No control writes composition state.
2. **Buttons -> flags read at musical boundaries.** LOOP holds a bar (it rewinds the step pointer and re-derives the bar's mutations, so the hits repeat; only the per-hit humanisation keyed to the schedule time varies, v1.463); FORCE sets the deck's `cutBar` (a second press cuts further) and lets the transition machinery act; JAM, VINYL, CLK and ECO toggle modes; REQUEST and CODE act at once through the commission's doors. Lit buttons are painted from state every frame (FORCE also clears after 240 s or when its record leaves).
3. **Core -> UI is fire-and-forget**: log lines, pills, canvas invalidations.

**The mixer**: 25 channels -- the FX row since v1.458 -- each with a meter, M (double-click: solo) and S; MUTE ALL is a toggle; folded by default, with a strip of every channel's meter visible either way. **Muted is silent**: every voice that plays a note reads its level through `lvl()`, the risers, impacts, reverse cymbals, breath and siren included (`tests/bt-muted-is-silent.js`). Three view modes (full, compact, quiet) choose how much of the desk is shown; compact also stops the work behind what it hides (the 25 meter reads, the arc, the persona card; v1.463). Custom dropdowns keep a hidden native select and implement the ARIA combobox pattern.

---

# 11. The hard laws

1. Rumble never exceeds 4.5% of full scale (wizard techno 5%, big room techno 5.5%, hard techno 6.5%).
2. Harmony is minor-led: the plain minor chord voiced 9-b3-5 with the root left to the bass, rootless where the bass owns the root; major where a style declares it (filter house, chillwave), where its mode's third is major (downtempo, braindance, psytrance), or by a style's own odds (twelve more); a style may declare minor only (deep minimal).
3. Acid always runs a 303; electro breaks never does; bass models come only from the style's pool.
4. Empty sample folders mean silent layers. No synthesis stand-ins.
5. Harmony is a plan, not a progression: one chord by default, at most one device (with an optional phrase-end lift or tonic pedal); only the gear change leaves the key, and it rewrites the record so the DJ mixes out of the *shifted* key.
6. The lead never plays during a vocal or spoken sample -- a shot, a throw, a speech passage or a vocal lane (chops, hook, mantra, ghost vox, vocoder; `vocalLaneBar`, v1.463); vocal and spoken never overlap (a 4.2 s exclusion the station ID keeps too); speech records own the voice slot.
7. The synthesized kick and sub own the low end: breaks highpassed at 110 Hz, sampled kicks layer but never replace, the outgoing deck surrenders its lows in every blend, and a double drop rides out above them (v1.463).
8. Four-floor styles get exactly 0/4/8/12, repaired if violated, unless the broken cut licenses the fourth beat; a default bass line stays off the downbeat unless its character's anchor licence puts a root there (a written rule may anchor on the one); open hats stay two steps apart.
9. Tempo travels 84-176 BPM at no more than 3 BPM per handover (6 on jumps); a gap wider than 14 upward or 24 downward is slammed, 15-24 downward is ridden down and then blended; nothing wider is ever blended.
10. Keys move +/-1 Camelot (or the planned journey, or the +2 lift); acapella throws are key-matched too. Replaying a code, a favourite or a history entry ignores key distance -- the listener asked for that record.
11. User requests beat everything: the walk, themes, phases, in-flight commissions.
12. The same recipe always yields the same record.
13. Every section of a record's body has a melodic or harmonic part in front of the pad (v1.460).

And the engineering laws the recent versions wrote down, each held by a suite: **one owner per setting**; **a stage nobody hears is not processed**; **the instrument does not decide its lane's level** (the level plan); **a guard is a backstop**; **a voice saturates with the strike, never with a tone move**; **muted is silent**; **one clock** (a step's writes are timed at the step); **no catch is silent**; **every mode a style asks for exists**; **tests ask the engine, not its source**.

---

# 12. Corpus pipelines and extension points

## 12.1 Offline training pipelines

Everything the composer learned is trained offline and shipped as compact tables. The one model the browser trains is the Music Lab's: an opt-in pairwise preference model kept in localStorage, which `musicScore` applies and the sketches' scoring reads live.

| Model | Source | Ships as | Feeds |
|---|---|---|---|
| WaivOps drum tables | CC BY 4.0 audio loop datasets, band-split onset detection (low band the kick; mid the clap, snare and percussion gated by each loop's instrument inventory; high the hats, a sustain ratio separating open from closed), quantised per file tempo | `waivops-tables.js`: families tech, house, tr9, tr8, groove (Groove MIDI: ride, fills), nrg; the ensemble phrases and per-lane timing | drum patterns, velocity contours, ensemble phrases, timing |
| NRG-CP stab rhythms | EDM chord-progression MIDI files, parsed for where chords strike | the nrg family | chord stab timing (60%, weighted by fit to the record's kick and hats) |
| FOLKMEL | ~13,000 notes of Nottingham folk tunes (ABC) | ~5 KB, embedded | lead hooks, the anthem |
| FOLKRUN | the reels alone | ~2.5 KB, embedded | running arp lines |

The ABC pipeline (parse, strip chords and ornaments, transpose to the tonic, scale degrees over two octaves with chromatic notes breaking chains, an order-2 Markov table pruned to 90-95% of its mass, opening pairs and the cadence histogram) is described here so it can be rebuilt; its sources and tables live with the working files, not in the app's folder, and the training ran as one-off scripts that were not kept. The drum pipeline (`waivops_audio_patterns.py`) and its source datasets are in the project's `waivops/` folder.

## 12.2 Extending the system

- **A style is a registry entry**: a profile in `STYLE_PROFILE_DATA`, and where it has one a contract, a composition row, motion and appetite rows, archetypes, a bass character -- plus its edges. TC8 names a style by name; TC7 indexes the list, so the list stays append-only for old codes.
- **An enabler accepts `true` or a probability**, and neighbours may borrow it at their own odds.
- **A new kick** is a family in `KICK_FAMILY_DATA` (OpenKick parameters fixed and drawn, a tuning rule, a tempo exponent, a kit range, a level offset) or a style's own `kick` ranges over one; `tools/kick-gallery.js` renders every style's kick to WAV for listening, `tools/kick-lab.js` measures the whole range, `ce-openkick-kick` holds the parameters to the engine's own ranges.
- **A new voice** gets a variant row in the level plan: measured by the level lab, calibrated in `LEVEL_CAL`, held by `se-level-plan`. A new mode a style can ask for must exist in its voice.
- **A new corpus model** follows the FOLKMEL recipe: train offline, embed a pruned table, walk it with the record's own seeded stream, map degrees through the style's scale at the last moment.
- **The fork surface**: everything below the Composer -- scheduler, decks, transitions, mastering, UI -- reads style names in a handful of places: wizard techno's blend cap, transition table, gesture and rewind odds; dub techno's siren throw; the mastering scales per style; the ambience and kit preferences; the DJ's phase pools, themes and closing styles.

---

# 13. Verification

- **The harness** (`tests/lib/harness.js`, v1.455): every suite evaluates the app's own script, held in memory and read where a browser's HTML parser ends it (`tools/lib/page-script.js`, v1.467: a closing script tag or a comment opener inside the script is an error naming its line -- v1.466 shipped a page whose script the browser cut short in a comment, and every suite, reading up to the last closing tag, passed), with the corpus loaded and the music layer's dispatch installed as the page installs it (`tools/lib/dispatch.js`, v1.464 -- before, the suites measured the engine with that wrap missing), against a mock audio graph that records every connection and node kind (and, in `ended` mode, every source's start and stop, so the sweeper runs), a mock page that knows exactly the page's ids, and an offline context that renders. Suites can run in parallel.
- **The runner** (`tests/run-all.js`): 87 suites, one worker per CPU but one (three on four cores), the ones that time themselves (`@serial`) alone afterwards, behind two pre-flights: a backtick inside an eval'd template, and a page script the browser would cut short (v1.467). `a-start-button` (v1.467) is the page as a browser has it: run as a classic script, START pressed through its own handler, a minute of the clock, the kick's worker on a real thread. `--sound` adds the sound tier.
- **The sound tier** (`tests/sound/`, 7 suites; the tape's wow on a tone through a real deck since v1.470): renders stretches of real records through the real engine (`musicRenderJob`) on a Web Audio emulator for Node (`tools/wa2.js`) and measures the audio: a render is clean and repeatable sample for sample, the rhodes barks without fuzz, the chord space and the organ's tone move are heard, the level plan holds, a resampled lane sits at the plan with its guard idle.
- **The tools**: `tools/render-song.js` (with `report.js` and `diff.js`: per section, every waveshaper's drive and distortion, every compressor's and guard's work), `timing-census.js` (which writes land before their music), `param-census.js` (who writes what), `lane-balance.js` (where each lane sits in the mix), `chord-lab.js`, `kick-lab.js` (what the kick plays on every record and how far two records' kicks differ, against the kit samples; see `kick-drum-engine.md`), `kick-gallery.js` (every style's kick as a WAV, in `kick-gallery/`), and the libraries under `tools/lib/` (song, chord, levels, loudness, balance, page).
- **The fingerprint** (`tests/ax-stream-fingerprint.js`): every field of 200 composed records, digested; a deliberate change to the composer moves its baseline and adds a line to its LOG.
- **The conventions**: a suite asks the engine what it does, not its source what it says; a census carries a control where it can -- the timing census and `bu-one-clock` plant a defect they must see -- so a passing census is known to be able to fail; changes are measured before and after, at the scale of the claim; the script stays pure ASCII.

---

# 14. What changed since v1.387

- **v1.388-v1.400 -- what plays and what is heard.** A readout naming why a written lane is silent, and FOCUS off by default; segment motion moved onto the lanes that can be heard; the chord and pad lanes made two instruments (the "wash" removed); the shared hall per deck; guards that report what they catch; perc 2's per-record colour; sampled kit roles choked; framing sections no longer taken for breakdowns; heavy work off the scheduler's tick; the paint loop's costs.
- **v1.401-v1.410 -- an external review, and determinism.** The boot order and the radio edit; `deskLive`; the interlude spent when heard; media tracked from request to decode; the four sample caches; the music layer folded into the engine; band leases; the recorder's AudioWorklet tap; the cut belonging to the deck (`d.cutBar`); every step's chance re-seeded for legacy records too (`RND`, v1.409; the render residual a review had measured could not be reproduced); the bass measured through the planner.
- **v1.411-v1.437 -- the bass.** The anchor licence, the calm line, the sub's characters, who owns the bottom (the low-end classes, measured), the bassline floor, note length from the gap, per-style rhythm skeletons (authored and derived), accents and slides, no third on the downbeat, the sub's sine at 40 Hz or above, a lifted bass keeping its sub; the fingerprint widened to the whole record; and the **MUSIC_KNOWLEDGE registry** (v1.433), which left the music unchanged.
- **v1.438-v1.454 -- harmony and motion.** The harmonic floor and the declared chord quality; pads that sustain, and two new pad voices; struck instruments held like a keyboard; no chord sub-octave under a playing bass; every chord engine rebuilt and set to one loudness; the hit brightening the tone. Segment motion made audible: the musical lanes first, peaks and builds rising, the whole-groove filter ride, ramps as phrases at section edges, homecomings, the plan drawn in the arrangement view, chord moves reaching the instrument, the rhodes bark, the space move as a distance move, the organ's drawbars.
- **v1.455-v1.459 -- the engine's own discipline.** The tests rebuilt on one harness, asking behaviour, with a sound tier; one owner per setting; only what is heard is processed; the level plan, and the percussion in it at the hats; the transition FX on a mixer channel, and muted made silent; one clock for the music; no silent catch, and one register of modes; five of the six largest functions in parts.
- **v1.460-v1.461 -- by listening.** Harmony in every section of the body; segment motion much more pronounced (a direction bug that held the groove filter to its minimum fixed, every move larger, the chord lane's headroom shared); the curation that had silently stopped running repaired; the isolator gestures given one writer; the resampled chord performance's drive and velocity fixed and calibrated, so its lane no longer runs into its guard.
- **v1.462 -- found by checking these documents.** Deep minimal's phrase-end lift, a lone major IV, honours the style's minor-only declaration.
- **v1.470 -- the house window by default, and the tape's wow a pitch, by request**: the walk starts on the 31 styles that touch 118-128; the wow is the record's (rate and depth), the same on either deck, a warble record at most 19 cents.
- **v1.469 -- two records at once, shown, by request**: during a blend the arrangement is two strips and the grid two patterns, every lane at its heard share, read from the decks' own schedules.
- **v1.468 -- the ensemble's stab is a dark poly stab, by request** ("it sounds really corny"): struck, the ensemble is a Juno / SH poly stab in every style that plays it so (31 of the 38 that list it); held, it is still the ensemble; deep minimal's chords carry more echo and hall (`chdFx`).
- **v1.467 -- START works again**: v1.466's page ran nothing in a browser -- the OpenKick header's closing script tag, kept as delivered, ended the page's script mid-comment; the tag escaped, the suites read the script where the browser does, and a suite presses START on the page run as a browser runs it.
- **v1.466 -- the kick is OpenKick, by request**: the three-layer Web Audio kick replaced by the delivered OpenKick engine, rendered ahead of time per record in a worker; twenty kick families in the registry and a kick profile on every style; tuned to the key, following the tempo, the producer leaning, the drive an amount, velocity colouring the tone, the choke in time order, the level plan holding it; KICK TONE on a fifth of records; the rumble of hard techno and big room techno is their low end.
- **v1.465 -- dub techno less full, by request**: one chord all record, one dub stab every two bars (no skank, no corpus rhythm, no chord cloud), the sub alone; and the open hat takes its step from a closed hat written on it.
- **v1.464 -- the music as it was meant** (section 16): a scan for logic and DSP errors found 47 and suspected 30 more; every confirmed one, and the suspected ones that were defects, fixed -- the harmony in the key and on its chords, the rhythm inside its loop, the instruments' envelopes, honest shapers and flat filters, the lanes in time, one strike of a voice a step, the DJ's slams, JAM and bridges, the music layer's markers, deal, interruption and moves -- and the suites now hear the browser's dispatch.
- **v1.463 -- the gaps closed** (section 15): kick discipline on every blend and the double drop, the lead under the vocal lanes, the station ID's window, ECO and the ears, honest mastering and drum compressors, the grain pad on the chord, the skank's breath on the dub stab, the chop maps and the melt heard, filter house's gear change, archetypes and hybrids in the registry, calm adds, the night dealing its samples, and the night's small things.

---

# 15. Known gaps, and what became of them

The check that brought this document to v1.462 found nineteen places where the engine did not do what its own design, its comments or its HOW IT WORKS panel said. One was fixed at once because it broke an explicit request (deep minimal's major lift, v1.462). The rest were taken in v1.463, by request; `tests/bz-gaps-closed.js` asks each of them of the engine, and v1.462 fails it.

**Closed in v1.463**

- **(1) Two kicks shared the sub** under the lowpass unfold and the radio-thin entry (about one ordinary blend in five) and through a double drop's last eight bars. Both moves are disciplined now (the unfold opens from 300 Hz), and a double drop's outgoing rides out above 200 Hz on a leased low band.
- **(2) The lead played over vocal chops** (11 of 45 lead records): it asked only the shot window. It now yields, per bar, to every vocal lane where that lane would play (`vocalLaneBar`).
- **(3) The station ID ignored the voice window.** It checks and claims it.
- **(4) ECO dropped the ears' correction.** The trim is a load-time write, and the ears keep their factor on the record.
- **(5) Two compressor stages were not honest.** The mastering topologies are trued at their own settings (they sat 5.4-10.8 dB under unity, unevenly), with the deck's level into the master written once (`MASTERING_STAGE`, -8.8 dB, the old median); the drum glue and the squash are trued with their make-up written. Rendered: the average level moved +0.1 LU, clean and airy came up about 0.8, dense went down 0.8; the glue records are unchanged.
- **(6) The granular pad could ring a flat third** on a major record. It rings on the bar's chord.
- **(7) The skank's breath never reached the dub stab.** A keyboard engine takes it as tone.
- **(8) The chop maps and the melt never sounded** on developed records. A fragment runs only as far as the map continues and plays its pitch; an untouched preserved bar is unchanged.
- **(10) The persona's motif quote had not fired since v1.428.** Retired (its draw kept); How it works corrected.
- **(11) Filter house never drew the gear change it asks for.** An opt-in style gets it whatever its form (about one filter house record in twelve).
- **(12) A hybrid named a style that does not exist.** It is deep minimal x soul house, and the archetypes and hybrids are read through the registry.
- **(13) The calm weighting had stopped reaching any line.** It shapes what a skeleton adds.
- **(14) The shuffle bags did not pick.** The night deals each commission's samples from keyed decks and the code still names them.
- **(15) JAM RATE resumed at 50%.** It resumes at its default.
- **(16) PUMP did nothing above 100%.** It ducks deeper, toward silence between kicks at 150%.
- **(17) The set-arc panel drew the bare sinusoid.** It draws `arcTargetAt`, the target the DJ commissions at.
- **(18) LOOP was not bit-identical, and COMPACT ran the work it hides.** A held bar re-derives its mutations (its hits repeat; only the per-hit humanisation keyed to the schedule time varies), and COMPACT skips the meters, the arc and the persona card. The frame loop's periodic jobs no longer share a frame, and its deck readouts are looked up once.
- **(19) Comments that said something else** -- the radio edit's bar count, the corpus draw, the house family, the step re-seed, the wizard cut -- now say what the code does. The five empty promise catches report through `hush`.

**By design after all**

- **(9) The broken cut on the strict four-floor styles.** A contract's `strictFourFloor` keeps it off a pure commission on purpose -- the contract is the style's law -- and BRK_W still acts wherever the contract relaxes, on a blend the style holds under .68 (about 1-3% of those styles' records).

---

# 16. The scan's findings, and what became of them (v1.464)

At v1.463 the engine was scanned for logic and DSP errors that make the music differ from what was meant: records
played through the scheduler with every voice intercepted, voices rendered one event at a time, whole songs rendered,
the planners asked on thousands of composed records. Five reports confirmed 47 findings and suspected 30 more. v1.464
fixed every confirmed one and the suspected ones that turned out to be defects; `tests/ca-scan-fixes.js`,
`cb-scan-fixes-voices-mix.js` and `cc-scan-fixes-scheduler-dj.js` ask each fix of the engine (70 checks, every one
failing on v1.463).

**The tests first.** The music layer's final dispatch wraps the voices on `window`; the suites evaluated the script
inside a function, where the wrap found nothing, so they measured a performance the browser never plays (event counts
differed on 45 of 104 records). `tools/lib/dispatch.js` installs it as the page does, for the harness and the renderer.
The renderer's source duration is buffer time.

**The composer (A).** The chord register is one side's, never a lerp; the ninth, the pad's ninth and the lift are
read where the chord stands; plan chords are the voicing moved through the scale (`PLAN.shape`), the bass's strong
notes take their root; the rootless ninth is the mode's; the motif lead's cells, the night's quote, the vocoder and the
drop riff read the mode; the walk reaches the fifth; the minor swing and the dorian loop cycle in fours; the fill run
steps through the scale; the pad plays in the breakdowns not called that; dark electro plays its contract's bass law;
the odd cycle's acid line, the archetype moves and the polymetric perc 2 stay inside their loops; the groove contract
answers the accents; soul house's sus voicings, the anthem's export and the folk run read the key; the auto-gain reads
the record that ships; the dembow dodge stacks nothing; a blend past w .5 speaks the dominant side's harmonic language.

**The instruments (B).** The 909 choke holds; the subs follow the note; the felt's partials decay from their own
attack; the flip's slice length is buffer time; the bp colour reads its resonance as the ladder does and has a level of
its own; the click reads its decay; a kit hit's cap fades and its choke holds; the arp's hall is a .5 send.

**The mix (C).** The chord dub line follows the transport; the voices echo in a return of their own; the dark loops
are flat and the echo throw's tail fades; the mastering shapers and the distortion arc are level-matched below the
knee; the lanes arrive together (`LANE_ALIGN`, 12 ms) and the duck lands on the heard kick, knowing where the last one
is without cancelAndHold; the bed's and the drone's faders are gains of their own; ECO keeps the pad's level and LITE
applies it; the Butterworth corners are -3.01 dB and the deck's highpass rests flat (`hpPark`); the stutter opens on
the beat; the closer's fade reaches zero before the context stops.

**The scheduler (D).** No commission under a slam; the slam's and the double drop's fader open on the downbeat; JAM
plays at its record's tempo and a release cuts back what it grew; the percussion orchestra is on the percussion bus;
a pad motif keeps its level in an exposure; a chord played note by note is one chord (`chordN`, one sub-octave, its
velocity); one strike of a voice a step (the scan's three doubled lanes and the five more its test found); the ghost
hat obeys the hat gates; the filter dip leases the filter; no pickup in a silence; the resampled loop opens a window a
bar and plays as slices off its tempo; the touch clips a note against its bar's own line.

**The music layer and the DJ (E).** The markers are not generic edits; the deal draws the seed first and keeps one
deck per library; a bridge is planned as the drums it is; the interruption has the motif before and after it, or does
not happen; a theme develops with a move its lane plays; a sketch reads its own low end; a commission out of the
crawl's reach is made inside its band; a homecoming lands home; a replacing kit gets no hat or perc moves; a withheld
hook silences only the hook.

**Left as they are.** Dub and ambient techno's pads start at 49-92 Hz (median 69), and on about 58% of their records
the whole voicing sits under 110 Hz, in the bass's octave, over the pad's own 55 Hz highpass: a register decision, not
a logic error, put to the listener. The chord compressor never engages (its comment says
so). The duck still fires under a muted kick; the producer DNA pulls every bass toward a drive; RISK's extra can
replace the sketched winner; the crowd pulls two ways around 42-44; LOOP passes to the incoming in a blend; a festival
theme's return can fall in a riff half; `dembow`/`latin` flags are inert. The voices' lowpass resonances read as dB
(4.5-7.7 dB on the 303's ride) await a listening decision. A closed and an open hat on one step both sound -- two
states of one hi-hat at once -- and which should win is the listener's call.

*End of document.*
