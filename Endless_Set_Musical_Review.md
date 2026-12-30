# The Endless Set · Musical style and sound design review

**First experiment** — Play deep minimal and ambient techno with the same seed. Mute everything except drums and bass. Can you tell which is which? Across 20 matched pairs, the written kick and closed-hat patterns matched every time, and 16 pairs also chose the same bass model. Start by giving these two styles different ways of leaving space.

## What the composer generated

I ran the JavaScript composer from `index(3).html` in Node with browser interfaces stubbed and `waivops-tables(1).js` loaded explicitly. I called `composeTrack({style, seed:100+i, producerIdx:i%5})` for i from 0 to 19 across all 54 styles. Each of the five producers appears 216 times. Matching seeds help isolate differences in the rules. They also favor shared decisions when two styles follow the same code path.

These are **1,080 symbolic compositions**. I inspected the synthesis and scheduling code, without rendering audio or auditioning the optional sample packs. Counts describe written parts and selected engines. Section mutes, performance edits, patch parameters and effects can make two similar plans sound quite different. This balanced test does not estimate the frequency of sounds in a live DJ set.

| Measurement | Result | Interpretation |
|---|---:|---|
| Bass model | 449 sub, 175 Moog, 119 glide | Three models cover 68.8% of selections. Articulation choices here have wide reach. |
| Chord engine when chord events exist | 377 ensemble, 214 Rhodes out of 996 | Two engines cover 59.3%. Ensemble includes distinct stab and pad paths. |
| Harmonic plan | 641 static, 299 swing, 83 breakShift, 31 loop4, 26 prog | Static harmony is valuable in several styles. The code calls a two-position harmonic movement “swing”, separate from rhythmic swing. |
| Lead object present | 202 of 1,080 | The regular lead uses one FM architecture. Start with bass and chords for wider impact. |

### Matched pairs

Each cell counts exact matches out of 20 for that property. The drum comparison uses `kick` and `chPat`, before multi-bar ensemble playback, velocity, microtiming or fills.

| Styles | Kick | Closed hat | Bass model | Chord engine | Harmonic plan name |
|---|---:|---:|---:|---:|---:|
| Deep minimal / ambient techno | 20 | 20 | 16 | 9 | 16 |
| Electro breaks / Detroit electro | 7 | 13 | 9 | 11 | 8 |
| Soul house / lo-fi house | 20 | 8 | 4 | 12 | 12 |
| Trance / uplifting trance | 20 | 8 | 14 | 10 | 7 |

A common four-on-the-floor kick is intentional. The useful question is which other part carries the identity when the kick stays the same. For trance, test the melody across the breakdown and return. For electro, listen to how the bass answers the snare.

## 1. Make the intended sounds available

The HTML at line 1200 requests `waivops-tables.js`. The supplied file has `(1)` in its name. If deployed as supplied, rename it to **waivops-tables.js** beside the HTML or update the script reference. Check `wvStamp()` and each track’s `wvGot` before comparing builds. A missing table can switch hats to the Euclidean fallback and remove joint drum phrases. If the deployed copy already has the expected name, no change is needed.

The JavaScript file contains patterns and performance data. Its families are tech, house, tr9, tr8, nrg and groove. The tr8 and tr9 tables lack separate clap, snare and percussion entries, so the preference chain matters. The nrg family supplies stabs. The HTML also looks for separate manifests under `samples/` for ambience, breaks, kits, vox, spoken and speech. None accompanied this review.

Show a small status panel listing loaded families, available sample counts and substitutions. For a sample-dependent style, audition both states. If a vocal chop is missing, give its rhythm to a short pitched sound shaped with two formant filters. If a break is missing, render a two-bar drum performance through a short room, resample it and slice that buffer. Preserve the seed and record which source was used.

## 2. Give rhythm a style-specific performance

In `composeTrackRaw` around lines 4598–4772, several styles share a corpus preference chain. The closed hat takes the ensemble’s first bar, a corpus draw or a Euclidean pattern. The playback code around line 10935 already follows later ensemble bars. Preserve those relationships.

Add a scoring pass over a few complete candidate phrases. Measure offbeat emphasis, repeated sixteenths, the longest rest, coincidence with bass attacks and variation between bars. Choose among the best few with a dedicated seeded stream. Where the bass has yet to be written, save the drum gaps and let the bass writer respond to them. Keep one coherent performance’s velocity and timing where possible.

**A two-bar trial at a shared tempo** — Keep kick, key and loudness fixed. Steps below are one-based sixteenths.

| Part | Deep minimal | Ambient techno |
|---|---|---|
| Closed hat | Accents on 3, 7, 11, 15. Add one soft pickup on 14 in bar two. | Soft ticks on 3 and 11. Leave the second half of bar two empty. |
| Bass | Short note on 4, longer answer on 10. Omit the answer every fourth bar. | One gently swelling note after the first kick. Release before the next phrase. |
| Upper voice | A dry, pitched rim answers the missing bass note. | A filtered noise tail blooms into the gap, then recedes before the next attack. |

Use this as a listening fixture. Once the difference works, encode the accent and rest preferences so the generator can invent other patterns.

## 3. Make the instruments play differently

### Bass

The bass renderer already links accents and velocity to timbre. Extend the **connection between notes** in `bassModels` near line 16047. Give each note a playing instruction such as detached, tied, ghost or slide. For a tie, preserve oscillator phase and avoid restarting the filter envelope. For a ghost, shorten the gate and soften the transient. Keep slides under the existing style rules.

Build three sub variants and choose one for the record. A clean sustained fundamental suits dub. A short rounded pitch drop gives minimal grooves a front edge. A quiet, velocity-sensitive second harmonic helps a garage bass phrase carry on smaller speakers. Compare at matched levels and check the kick and bass together in mono. Tune the release against the next kick before increasing sidechain depth.

### Chords and leads

`chordRhodes` already has note-dependent decay, velocity bark and tremolo. `chordEnsemble` separates stabs from pads. Exploit that work by binding **voicing, performance and recording treatment** together.

- **Soul house** — Play a rootless ninth, spread the strike across roughly 12–25 ms, then let one upper note answer the singer. Keep tremolo continuous through the rests.
- **Lo-fi house** — Print the same performance once, trim the start slightly late and repeat the printed imperfections. Apply slow pitch drift to the whole loop so the notes move together.
- **Detroit electro** — Try a narrow pulse with a short resonant envelope and a dry octave reply. Let the metallic percussion finish the phrase.
- **Lead** — Keep the two-operator glass sound in `playLead` around line 14456. Add a legato pulse lead and a breathy wavetable voice. Give the first portamento only on connected notes and the second a slow brightness swell on long notes. Choose a voice once per record.

### Dub techno as a test of restraint

Preserve the existing one-chord rule, sub-only bass and target of one stab every two bars. The scheduler around line 21544 already lifts the return in gaps and changes feedback. Make the **repeat tone** tell the story. Try three related delay treatments on the same dry performance.

1. For bars 1–8, let each repeat lose a little more top end.
2. For bars 9–12, increase saturation on the return while reducing its input to keep the level stable.
3. For bars 13–16, withhold one dry attack and expose the previous tail. Return to the opening tone on bar 17.

Check that feedback decays after the source stops. Keep the existing feedback limits. Avoid placing additional low end in the return.

## 4. Give each style a memorable change

The six strategies in `MUSIC_STRATEGIES` already support repetition, suspension and dialogue. Add a decision to each style profile about **what the listener should recognize on the return**. Store the original two-bar performance, change one feature in the middle, then recall it. A useful 32-bar test is eight bars of statement, eight of response, eight with the identifying part withheld and eight of return with one changed ending. Keep the existing long forms where they suit the music.

For deep house, try Dm9 to Gm9 over D and G bass. Play F–A–C–E above D, then F–A–B♭–D above G. The first two upper notes stay fixed while the others descend. Compare that with moving every voice in parallel. In `hBuild` and the voicing code near lines 5933–6045, score candidate inversions by common tones, distance travelled and clearance above the bass. Apply this selectively. Parallel movement can be exactly right for sampled stabs.

## 5. Implementation order and listening checks

| Priority | Change | Test before expanding |
|---|---|---|
| 1 | Verify corpus and sample availability. Save a reference render for each matched pair. | Repeating a seed with the same assets produces the same event plan. |
| 2 | Add phrase scoring for deep minimal and ambient techno. | Blind-test eight bars of drums and bass, then the full mix. Compare identification with the original build. |
| 3 | Add bass articulation and two Rhodes performance treatments. | Swap performances while holding notes fixed. Check level, mono compatibility and whether the distinction survives a small speaker. |
| 4 | Add style-specific returns and lead voices. | Compare 32-bar excerpts and a continuous set. Record which ideas listeners remember and where they lose interest. |

Keep new settings in `MUSIC_KNOWLEDGE` with producer preferences limited to compatible choices. Use separate seeded streams for new decisions. Version the recipe if old track codes must replay unchanged. Extend `styleContractScore` with checks on the performed phrase and use a separate listening score for preference. A listener can identify a style accurately and still dislike the track.

## Appendix · One experiment for each style

The middle columns give the most frequent assigned models in the 20 tests per style, including ties. Counts include inactive assignments, so a listed bass for a beatless arrangement does not establish that it plays.

| Style | Bass / 20 | Chord engine / 20 | First experiment |
|---|---|---|---|
| dub techno | sub (20) | dubstab (20) | Let a missing stab expose the filtered repeats. |
| deep minimal | sub (18) | ensemble (13) | Give a rim the space left by a missing bass answer. |
| tech house | moog (12) | ensemble (11) | Make the bass finish a short vocal rhythm, then drop the vocal. |
| electro breaks | m1 (9) | ensemble (12) | Slice a room-rendered break and preserve its ghost hits across edits. |
| acid | 303 (20) | ensemble (20) | Repeat one pitch pattern while rotating accents and tied slides separately. |
| IDM | moog (10), sub (10) | rhodes (12) | Carry one recognizable accent sequence through different subdivisions. |
| ambient techno | sub (16) | ensemble (9) | Stretch the time between high-frequency attacks as the pad opens. |
| filter house | sub (8) | dusty (9), rhodes (9) | Print a two-bar performance and automate the filter across its seam. |
| trance | moog (16) | ensemble (20) | Introduce the hook as an incomplete arp before the full statement. |
| hard techno | sub (15) | hoover (9) | Shorten rumble before a syncopated kick so the next attack stays clear. |
| detroit electro | m1 (9) | ensemble (11) | Pair clipped octave bass with a dry pulse reply. |
| uk garage | sub (8) | piano (9) | Delay selected ghost snares and let the bass anticipate the next downbeat. |
| dubstep 140 | reese (13) | ensemble (13) | Alternate two vowel shapes over the same sub rhythm. |
| drum & bass | reese (10), sub (10) | ensemble (10), rhodes (10) | Keep a ghost-snare pickup intact when rearranging break slices. |
| amapiano | log (20) | piano (8) | Give the log drum a two-bar melodic answer after the keys leave space. |
| afro house | sub (12) | organ (10) | Interlock two percussion parts and rotate only one at the phrase boundary. |
| psytrance | psy (20) | ensemble (20) | Tune the last bass gate of each beat against the next kick transient. |
| footwork | sub (20) | rhodes (20) | Cut a single pitched syllable into a repeating three-against-four figure. |
| rave hardcore | sub (15) | hoover (15) | Alternate a pitched kick tail with an unpitched attack under the riff. |
| minimal 909 | sub (17) | ensemble (20) | Change hat openness gradually while the accent positions stay fixed. |
| hypnagogic techno | motif (20) | felt (12) | Let a detuned copy of the motif emerge only on the last repeat. |
| wizard techno | sub (13) | ensemble (14) | Pass a repeated pitch between a resonator and a short FM strike. |
| micro house | glide (20) | rhodes (12) | Build the backbeat from tiny edits of one recorded object. |
| big room techno | sub (13) | ensemble (16) | Carry a filtered fragment of the drop through the breakdown. |
| chillwave | bassgtr (20) | pluckstr (11) | Print the guitar and pad to one slowly drifting stereo loop. |
| night bus | sub (14) | ensemble (8) | Echo a distant chord into the empty half of a broken beat. |
| hypnotic techno | sub (18) | dubstab (8) | Phase a quiet five-step accent against a fixed pulse over several bars. |
| emotive breaks | reese (14) | ensemble (9), piano (9) | Use the final note of the piano phrase as the first pitch of the bass reply. |
| downtempo | glide (11) | rhodes (9) | Let a brushed transient lead the beat while the bass settles behind it. |
| dark electro | glide (11) | strings (20) | Answer a low minor-second figure with a narrow metallic octave. |
| drill n bass | reese (13) | rhodes (13) | Retain one fixed snare landmark through the fastest edits. |
| jazz electronic | glide (14) | piano (9) | Keep guide tones connected and give the bass one approach note per change. |
| soul house | sub (13) | rhodes (10), dusty (10) | Leave the vocal register free during the electric piano response. |
| progressive rave | moog (12) | ensemble (20) | Reveal the mantra a syllable at a time over a long filter rise. |
| rominimal | glide (13) | rhodes (11) | Let a quiet percussion loop drift across a stable two-bar bass figure. |
| lo-fi house | sub (11) | rhodes (10), dusty (10) | Resample the entire keys phrase and repeat its timing imperfections. |
| gqom | sub (14) | ensemble (11) | Use negative space between asymmetrical low drum calls. |
| hyperpop | latex (20) | ensemble (10) | Alternate a dry close vocal with one extreme pitched response. |
| bassline | wub (20) | piano (10), organ (10) | Switch between two bass articulations at the end of each question. |
| pop ambient | sub (20) | ensemble (9) | Let a fading upper partial connect two overlapping swells. |
| rubber techno | sub (14) | ensemble (20) | Tie the filter rebound time to the length of the preceding bass note. |
| jersey club | m1 (15) | organ (12) | Answer the kick cell with a vocal cut that ends before its next attack. |
| robot pop | m1 (11) | ensemble (11) | Double only the ends of vocoder lines with a rigid pulse synth. |
| progressive house | sub (12) | piano (10), ensemble (10) | Withhold the highest melody note until the final return. |
| bass pop | sub (7), m1 (7) | piano (11) | Let the hook rhythm migrate from voice to bass for one phrase. |
| EBM | latex (11) | ensemble (12) | Keep the sequencer hard-edged and shorten gates beneath shouted accents. |
| deep reggaeton | sub (10), glide (10) | rhodes (8) | Let a muted guitar answer leave the dembow snare exposed. |
| uplifting trance | moog (16) | piano (10), ensemble (10) | Preview the anthem quietly in a lower register before the octave lift. |
| festival EDM | moog (10), sub (10) | ensemble (10), piano (10) | Make one pre-drop silence recall the exact rhythm of the hook. |
| electronica | moog (9) | ensemble (9) | Move a recurring three-note contour between acoustic and synthetic attacks. |
| organic beats | bassgtr (10), glide (10) | pluckstr (8), felt (8) | Keep the drummer’s timing intact and fit the bass releases around it. |
| raster | sub (20) | felt (20) | Use exact silence and sharply contrasting click lengths as the phrase ending. |
| braindance | sub (13) | ensemble (10) | Carry one melodic fragment through unrelated drum edits. |
| deep house | glide (8) | rhodes (8) | Use common-tone ninth voicings over the two-chord vamp. |
