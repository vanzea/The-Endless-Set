# Dance bassline rules: research hand-off for the Endless DJ bass generator

Version 1 - 2026-09-21

Origin: literature research on how dance basslines are built (production press,
academic work on EDM rhythm and generative basslines, groove psychology).
Written without reference to the engine's code or its existing bass rules.
The whole file is ASCII on purpose, so the JSON and code can be pasted into a
single-file HTML app without encoding damage.

## 0. How to use this document

Audience: the Claude instance working on the Endless DJ / Endless Set engine
(single-file HTML app with a Composer, a Web Audio Renderer and a DJ planner).

Goal: replace the musical logic of bass generation with rules that reflect how
real basslines differ between substyles. The author's complaint about the
current state: the bass rules are weak and basslines sound too similar across
styles.

Precedence when things conflict:

1. The engine's architecture, scheduling, rendering, guards and validation
   stay. Adapt the names and interfaces in this spec to the code, never the
   reverse.
2. On musical content, this spec wins over the existing bass rules. Do not try
   to reconcile the two.
3. Every number has a confidence label. "sourced" = backed by the evidence
   register (section 8); change it only with a reason. "synthesis" and
   "example" = starting values from the researcher; tune freely by ear or by
   measurement.

Engine terms used below (style profiles, Style Contracts with MUST/AVOID tests,
per-style bass character, Node symbolic test harness) reflect roughly build
v1.378 and may be stale. Check them against the code.

Suggested work order:

1. Read the current bass path in the Composer. For each rule in section 4,
   note whether the code satisfies it, violates it, or has no concept of it.
   Give the author that table before rewriting anything.
2. Add the family parameters (section 5) as data. Map every style profile to a
   family, or mark it "unmapped" (section 5.3).
3. Implement the pipeline (section 3), rhythm first.
4. Add the contracts (section 6) and the symbolic tests (section 7) to the
   harness and run them over many seeds per style.
5. Add the cross-style distinctness test (T12). It is the regression test for
   "all basslines sound the same".
6. Hand the author the listening checklist (section 10.3). The by-ear pass is
   his.

## 1. The finding that should drive the redesign

Across every style examined, bass pitch content is tiny: 1 to 5 pitch classes,
dominated by the root. Styles do not differ much in which notes they use. They
differ on six other axes:

- A. Kick relation: does the bass avoid the kick, sit on it, or is it the
  kick's tail (interlock / weave / stack / fused, rule R2).
- B. Rhythm skeleton and density: offbeat, rolling 16ths, tresillo cells,
  octave 8ths, kick-follow, one long note.
- C. Note length and rests: staccato versus legato, and where the gaps are.
- D. Swing, accents and velocity shape.
- E. What evolves over a section: the notes (disco, house, garage) or the
  timbre (acid cutoff, dubstep LFO rate, rumble filter and drive, tech house
  velocity-to-cutoff).
- F. Layering: one line, or a simple sub plus a busier mid layer.

Consequence: a per-style label that only selects pitch behaviour (root /
root-fifth / octave / walking / rolling / answering) cannot make styles sound
different on its own, because A-F stay the same underneath it. Keep pitch
behaviour as one input of the pitch stage, and add A-F per family.

A useful check: set every bass note to the root. The style should still be
recognisable from the bass rhythm, note lengths and timbre movement alone.

## 2. Data model

- Grid: 16 steps per bar, step index 0..15. EDM practically never leaves the
  16th grid [E23]. Patterns are 16 or 32 steps. Phrases are 8 bars [E22].
- Step state: onset, hold or rest.
- Onset fields: degree (semitones above the current root; 12 = octave),
  velocity 0..1, accent (bool), slide (bool, glide into the next onset),
  gate (steps), layer ("sub" or "mid").
- One voice per layer. A new onset ends the previous note.
- Position classes: STRONG = step 0 and any step where the chord changes;
  MEDIUM = steps 2, 4, 6, 8, 10, 12, 14; WEAK = odd steps.
- Skeleton strings: x onset, o soft onset (velocity x 0.8), X onset one octave
  up, - hold, . rest. 16 characters = one bar.

## 3. Generation pipeline

Order matters: rhythm, then pitch, then articulation, then form. This is how
the one documented corpus-based EDM bass generator did it (onsets first,
conditioned on the drums, pitches overlaid afterwards) [E23], and how DnB
producers describe their own practice [E19].

```
function generateBassPhrase(style, kickPattern, chordPlan, key, energy, rng):
  fam = familyFor(style)
  if fam.kickRelation == "fused":
    return rumbleSettings(fam, energy)            // no sub note line, see R2

  // 1. rhythm
  skel = pickSkeleton(fam, kickPattern, rng)      // fixed | euclid | followKick (R3)
  bar  = mutate(skel, fam.survive, lerp(fam.add[0], fam.add[1], energy))
  bar  = anticipate(bar, fam.anticipate)          // R4
  bar  = applyKickRelation(bar, kickPattern, fam.kickRelation)   // R2
  bar  = applyDownbeatPolicy(bar, fam.downbeat)   // R5
  bar  = assignGates(bar, fam.gate, fam.minRestRun)              // R6
  if !densityInRange(bar, fam) or !lhlInBand(bar, fam): retry    // R4, T3, T10

  // 2. pitch
  set = reducePitchSet(fam.degrees, fam.maxPitchClasses)         // R11, keeps root
  for onset in bar: onset.degree = chooseDegree(onset, set, mode, chordPlan)
  addApproachNotes(bar, fam.approach)             // R12
  addOctaveJumps(bar, fam.octaveJump)             // R13

  // 3. articulation
  assignAccents(bar, fam.accents)                 // R7
  assignSlides(bar, fam.slide)                    // R13
  if fam.softAfterKick: softenFirstOnsetAfterKick(bar)

  // 4. form
  phrase = [A, A, A, B, A, A, A, B2]              // R14, B = A with a new tail
  if hookMode: enforceHookLimits(phrase)          // R15

  // 5. layers
  return splitLayers(phrase, fam)                 // R16
```

Energy changes parameters before generation and timbre parameters at render
time (R18). It never changes the skeleton or the pitch set.

## 4. Rules

Evidence IDs in square brackets refer to section 8. "synthesis" marks the
researcher's own numbers.

R1. Representation and order. Use the data model of section 2 and the order of
section 3. [E19 E22 E23 E24]

R2. Kick relation. Read the kick pattern the engine actually generated for
this track; do not assume 4x4. Then apply the family's relation:
- interlock: no onsets on kick steps; every note ends before the next kick.
- weave: no onsets on kick steps; notes may sustain through a kick and are
  ducked by it.
- stack: onsets on kick steps allowed; bass ducked 1-2 steps by the kick.
- fused: there is no note line in the sub; the low end is the processed kick
  tail (family techno_rumble).
[E1 E2 E3 E13 E18; "weave" as a separate class = synthesis]

R3. Skeleton, then mutation. Start from one of the family's skeletons. Each
skeleton onset survives with probability `survive`. Each empty allowed step
gains an onset with probability lerp(add[0], add[1], energy). In 4x4 families
further skeletons may come from Euclid(k,16), rotated until they satisfy R2:
maximally even patterns such as 3+3+2 are the native rhythm of 4x4 genres.
In breakbeat families (`followKick`) derive the skeleton from the kick
pattern instead: onsets on kick steps, held until shortly before the next
one. [E18 E29 E30]

R4. Syncopation. Create it by anticipation: move an onset one step earlier
with probability `anticipate`. Do not sprinkle random offbeats. Score every bar
with the LHL measure (section 7.2) on the bass alone and reject bars outside
the family's `lhl` band. Medium syncopation is what makes people want to move;
flat and chaotic both lose. [E12 E30 E31; band values = synthesis]

R5. Downbeat policy, chosen per phrase from the family's `downbeat` list:
anchored (onset on step 0 in every bar), withheld (the A bars have no onset on
step 0 and the B bar lands it, which makes the landing hit harder), never
(offbeat and rolling lines). [E12]

R6. Gate and rests. Draw note lengths from `gate` ([steps, weight] pairs).
After gating, every bar keeps at least one rest run of `minRestRun` steps;
shorten notes to make room. In interlock, clip every note at the next kick.
In house, disco and garage add, with probability 0.2, a one-step low-velocity
dead note directly before or after a long note. [E3 E9 E12; 0.2 = synthesis]

R7. Accents and velocity. Accent accents[0]..accents[1] onsets per bar, about
65% of them on weak steps. Map velocity to filter cutoff so that accents
change timbre and not only level. With `softAfterKick`, the first onset after
each kick plays at about 0.8 velocity, otherwise the ear takes it for the
beat. Accent positions belong to the pattern: keep them fixed across A bars.
[E5 E7 E14; 65% = synthesis]

R8. Swing and timing. Swing delays the odd steps (0-based): 50 = straight,
66 = triplet. Use the family's range and the same value as the hats. Keep bass
onset jitter within a few milliseconds and put human variation into velocity
and gate: timing errors are easier to hear in low voices.
[E33; the jitter advice is an inference from E32]

R9. Register. Choose the tonic so that its fundamental is 40-55 Hz (MIDI
28-33, E1-A1). For other keys take the octave whose fundamental is at least
36 Hz and closest to 48 Hz. The sub layer stays within 9 semitones above the
tonic; anything higher (octave jumps, riffs) goes to a mid layer.
[E26; octave-selection rule = synthesis]

R10. Harmonic mode, from the family's `harmonicMode` list (first = default):
- follow: root = root of the current chord; the rhythm cell repeats unchanged
  under each chord.
- pedal: root = tonic, whatever the chords do.
- imply: the bass chooses its own root path (for example scale degrees
  1-3-5-4) and the chord and pad lanes harmonise to the bass.
[E2 E26 E27 E28]

R11. Degree choice by position. The first onset at or after a chord change is
the root with probability >= 0.9. On MEDIUM steps draw from the family's
`degrees` weights. On WEAK steps draw from the same weights plus passing tones
under R12. Before generating, reduce the weighted set to at most
`maxPitchClasses` classes for the whole phrase and always keep the root.
Never put a third (degree 3 or 4) on step 0.
[E15 E22 E25; weights = synthesis]

R12. Non-chord tones. Only on WEAK steps, at most one step long, and the next
note lies within two semitones. Before a chord change insert, with probability
`approach`, a note one semitone or one scale step from the next root on the
last weak step. Families with `dark: true` may use b2 (degree 1) and b6
(degree 8) at weight <= 0.05, never as a long sub note. [E9 E12 E25 E28]

R13. Octave jumps and slides. With probability `octaveJump`, raise an onset on
step 2, 6, 10 or 14 by 12 and return to the low root on the next beat. To
widen the range over a section use the stacks 1-5-8, 1-5-9, 1-b7-8 and
1-b3-b7. Slides connect adjacent onsets only; prefer a slide into an accented
or octave-shifted note (`slideIntoOctave`). [E12 E14]

R14. Form. Bars A A A B, then A A A B2. B and B2 equal A except for their last
2-6 steps (and step 0 under the withheld policy). Tail choices: chord-tone
16ths, an octave jump, a chromatic or triplet run back to the root. Keep A
unchanged for the whole section and change it only at section boundaries.
[E12 E22 E27]

R15. Hook mode (when the song plan names the bass as the hook): at most 2
bars, at most 4 pitch classes, exactly one signature gesture (a leap of a
fifth or more, a slide, a b2 inflection, or a conspicuous rest), at least 75%
literal repetition, the other melodic lanes thinned, and development through
timbre (cutoff, accent depth, LFO rate) rather than new notes. The rhythm
should be recognisable when played on one pitch. Listeners rate melodic
structure as the first reason for liking a bassline, so spend the variation
budget on the contour of the cell, not on more notes.
[E11 E24 E27 E34; limits = synthesis]

R16. Layers. Where the family has a companion layer, keep the sub simple (root
only, offbeat or kick-follow) and let the mid layer carry the riff. Place the
two in each other's gaps as call and response. High-pass the mid layer
(100-150 Hz) whenever a sub or a rumble exists. [E4 E13 E35]

R17. What evolves. Each family lists what changes over a section in `evolve`.
In acid, psytrance, techno, tech house and dubstep the notes stay and the
timbre moves (cutoff over 8-16 bars, LFO rate, drive, velocity-to-cutoff). In
disco, house and garage the notes themselves vary at phrase ends.
[E7 E13 E14 E20]

R18. Energy. Rising energy raises `add`, the accent count, `octaveJump`, gate
length (up to +30%) and cutoff. It does not change the skeleton, the pitch set
or the LHL band, so the line stays recognisable. Give sections a note-length
theme (for example long -> plucky -> longest). [E12; mapping = synthesis]

## 5. Bass families

### 5.1 Presets

```json
{
  "schema": 1,
  "legend": "x onset, o soft onset (velocity x0.8), X onset +12, - hold, . rest; 16 chars = 1 bar",
  "positionClasses": { "strong": [0], "medium": [2,4,6,8,10,12,14], "weak": [1,3,5,7,9,11,13,15] },
  "lhlWeights": [0,-4,-3,-4,-2,-4,-3,-4,-1,-4,-3,-4,-2,-4,-3,-4],
  "global": {
    "tonicMidiPreferred": [28,33], "tonicHzPreferred": [40,55], "tonicHzMin": 36,
    "subRangeSemitones": 9, "rootAfterChordChange": 0.9, "repetitionMin": 0.75,
    "form": "A A A B A A A B2", "tailSteps": [2,6], "passingMaxSteps": 1,
    "accentWeakShare": 0.65, "deadNoteProb": 0.2
  },
  "families": {
    "disco_french": {
      "label": "Disco, nu-disco, French house", "confidence": "mixed", "bpm": [110,125],
      "kick": "x...x...x...x...", "kickRelation": "stack", "followKick": false,
      "skeletons": ["x.X.x.X.x.X.x.X.", "x..xx..xx..xx..x"],
      "density": [6,12], "survive": 0.95, "add": [0.05,0.15], "anticipate": 0.15,
      "downbeat": ["anchored"], "swing": [50,56],
      "gate": [[0.5,0.15],[1,0.45],[2,0.4]], "minRestRun": 0,
      "accents": [2,4], "softAfterKick": false,
      "harmonicMode": ["follow","imply"],
      "degrees": {"0":0.5,"12":0.2,"7":0.12,"10":0.08,"9":0.05,"5":0.05},
      "rootShareMin": 0.4, "dark": false, "maxPitchClasses": 5,
      "octaveJump": 0.3, "slide": 0.05, "approach": 0.4,
      "evolve": ["notes","density","gate"], "lhl": [0,5]
    },
    "italo_hinrg": {
      "label": "Italo disco, hi-NRG, Moroder-style sequenced bass", "confidence": "mixed", "bpm": [120,135],
      "kick": "x...x...x...x...", "kickRelation": "stack", "followKick": false,
      "skeletons": ["xxXxxxXxxxXxxxXx", "x.x.x.x.x.x.x.x."],
      "echo": {"skeletonIndex": 1, "steps": 1, "velocity": 0.6},
      "density": [8,16], "survive": 1.0, "add": [0,0.05], "anticipate": 0,
      "downbeat": ["anchored"], "swing": [50,50],
      "gate": [[0.5,0.8],[1,0.2]], "minRestRun": 0,
      "accents": [0,4], "softAfterKick": false,
      "harmonicMode": ["follow"],
      "degrees": {"0":0.6,"12":0.25,"7":0.1,"10":0.05},
      "rootShareMin": 0.6, "dark": false, "maxPitchClasses": 3,
      "octaveJump": 0.25, "slide": 0, "approach": 0.1,
      "evolve": ["cutoff","transpose with chords"], "lhl": [0,3]
    },
    "house_deep": {
      "label": "Classic, vocal and deep house", "confidence": "mixed", "bpm": [118,125],
      "kick": "x...x...x...x...", "kickRelation": "stack", "followKick": false,
      "skeletons": ["...x..x....x..x.", "x..x..x.x..x..x.", "x..x..x..x..x..."],
      "density": [4,9], "survive": 0.9, "add": [0.05,0.15], "anticipate": 0.3,
      "downbeat": ["withheld","anchored"], "swing": [54,58],
      "gate": [[0.5,0.35],[1,0.4],[2,0.2],[3,0.05]], "minRestRun": 2,
      "accents": [2,4], "softAfterKick": false,
      "harmonicMode": ["follow","imply"],
      "degrees": {"0":0.55,"12":0.13,"7":0.12,"10":0.12,"3":0.08},
      "rootShareMin": 0.45, "dark": false, "maxPitchClasses": 5,
      "octaveJump": 0.15, "slide": 0.05, "approach": 0.3,
      "evolve": ["notes","gate","cutoff"], "lhl": [3,11]
    },
    "tech_house_offbeat": {
      "label": "Tech house and minimal, offbeat sub stabs", "confidence": "sourced", "bpm": [122,128],
      "kick": "x...x...x...x...", "kickRelation": "interlock", "followKick": false,
      "skeletons": ["..x...x...x...x."],
      "density": [4,8], "survive": 0.95, "add": [0.05,0.2], "anticipate": 0.1,
      "downbeat": ["never"], "swing": [52,58],
      "gate": [[0.5,0.5],[1,0.4],[2,0.1]], "minRestRun": 2,
      "accents": [1,3], "softAfterKick": false,
      "harmonicMode": ["pedal","follow"],
      "degrees": {"0":0.75,"10":0.1,"3":0.08,"12":0.07},
      "rootShareMin": 0.6, "dark": false, "maxPitchClasses": 3,
      "octaveJump": 0.05, "slide": 0.15, "approach": 0.1,
      "evolve": ["velocityToCutoff","cutoff","gate"], "lhl": [4,10]
    },
    "tech_house_rolling": {
      "label": "Tech house, rolling three-note 16ths", "confidence": "sourced", "bpm": [122,128],
      "kick": "x...x...x...x...", "kickRelation": "interlock", "followKick": false,
      "skeletons": [".xxx.xxx.xxx.xxx"],
      "density": [9,12], "survive": 0.92, "add": [0,0], "anticipate": 0,
      "downbeat": ["never"], "swing": [50,56],
      "gate": [[0.5,0.7],[0.75,0.3]], "minRestRun": 1,
      "accents": [2,5], "softAfterKick": false,
      "humanize": {"velocity": 0.15, "gate": 0.2, "timingMs": 5},
      "harmonicMode": ["pedal","follow"],
      "degrees": {"0":0.6,"10":0.15,"3":0.1,"7":0.1,"12":0.05},
      "rootShareMin": 0.5, "dark": false, "maxPitchClasses": 3,
      "octaveJump": 0.05, "slide": 0, "approach": 0.05,
      "evolve": ["velocityToCutoff","gate","cutoff"], "lhl": [8,13]
    },
    "techno_rumble": {
      "label": "Techno and hard techno, rumble low end", "confidence": "sourced", "bpm": [128,145],
      "kick": "x...x...x...x...", "kickRelation": "fused", "followKick": false,
      "skeletons": [],
      "rumble": {
        "chain": ["kick send", "delay and/or reverb 100% wet (reverb 3-5 s)", "distortion",
                  "lowpass 100-250 Hz", "highpass 30 Hz", "duck by kick", "mono"],
        "character": "more delay = more rhythmic, more reverb = darker; level peaks on steps 1-3 after each kick"
      },
      "companion": {
        "role": "mid", "skeletons": [".xxx.xxx.xxx.xxx"], "degrees": {"0":0.95,"1":0.025,"10":0.025},
        "highpassHz": 150, "note": "single-note 16ths, or use the acid family as the mid line"
      },
      "harmonicMode": ["pedal"], "dark": true,
      "evolve": ["cutoff","drive","reverbMix","delayMix"]
    },
    "dub_techno": {
      "label": "Dub techno", "confidence": "synthesis", "bpm": [115,130],
      "kick": "x...x...x...x...", "kickRelation": "weave", "followKick": false,
      "skeletons": ["..x---....x---..", "......x-----...."],
      "density": [1,4], "survive": 1.0, "add": [0,0.08], "anticipate": 0.1,
      "downbeat": ["never"], "swing": [50,54],
      "gate": [[3,0.4],[4,0.4],[6,0.2]], "minRestRun": 4,
      "accents": [0,1], "softAfterKick": false,
      "harmonicMode": ["pedal"],
      "degrees": {"0":0.7,"7":0.15,"10":0.15},
      "rootShareMin": 0.6, "dark": false, "maxPitchClasses": 3,
      "octaveJump": 0, "slide": 0, "approach": 0,
      "evolve": ["cutoff","delaySend"], "lhl": [2,8]
    },
    "acid": {
      "label": "Acid house and acid techno (303 line)", "confidence": "mixed", "bpm": [120,140],
      "kick": "x...x...x...x...", "kickRelation": "stack", "followKick": false,
      "skeletons": [],
      "skeletonSource": {"type": "bernoulli", "onsetProb": [0.6,0.85], "tieProb": 0.15},
      "density": [8,14], "survive": 1.0, "add": [0,0], "anticipate": 0,
      "downbeat": ["anchored","never"], "swing": [50,54],
      "gate": [[0.5,0.6],[1,0.25],[2,0.15]], "minRestRun": 1,
      "accents": [3,6], "softAfterKick": false,
      "harmonicMode": ["pedal"],
      "degrees": {"0":0.45,"10":0.15,"3":0.12,"5":0.1,"8":0.08,"12":0.05,"1":0.05},
      "rootShareMin": 0.35, "dark": true, "maxPitchClasses": 5,
      "octaveJump": 0.2, "slide": 0.2, "slideIntoOctave": 0.6, "approach": 0,
      "highpassHz": 150, "patternHoldBars": 16,
      "evolve": ["cutoff over 8-16 bars","resonance","envMod","accentDepth"], "lhl": [2,10]
    },
    "trance": {
      "label": "Trance and hard house (layered)", "confidence": "sourced", "bpm": [128,140],
      "kick": "x...x...x...x...", "kickRelation": "interlock", "followKick": false,
      "skeletons": [".xxx.xxx.xxx.xxx", "..xx..xx..xx..xx"],
      "density": [8,12], "survive": 1.0, "add": [0,0], "anticipate": 0,
      "downbeat": ["never"], "swing": [50,50],
      "gate": [[0.5,0.8],[0.75,0.2]], "minRestRun": 1,
      "accents": [0,4], "softAfterKick": false,
      "harmonicMode": ["follow"],
      "degrees": {"0":0.6,"12":0.3,"7":0.1},
      "rootShareMin": 0.8, "dark": false, "maxPitchClasses": 2,
      "octaveJump": 0.3, "slide": 0, "approach": 0.1,
      "companion": {
        "role": "sub", "skeletons": ["..x...x...x...x."], "degrees": {"0":1.0},
        "gate": [[1,0.7],[1.5,0.3]], "note": "chord root only; the note ends before the next kick"
      },
      "evolve": ["cutoff","layers in and out"], "lhl": [8,13]
    },
    "psytrance": {
      "label": "Psytrance (KBBB)", "confidence": "sourced", "bpm": [138,150],
      "kick": "x...x...x...x...", "kickRelation": "interlock", "followKick": false,
      "skeletons": [".oxx.oxx.oxx.oxx"],
      "density": [12,12], "survive": 1.0, "add": [0,0], "anticipate": 0,
      "downbeat": ["never"], "swing": [50,50],
      "gate": [[0.5,1.0]], "minRestRun": 1,
      "accents": [0,0], "softAfterKick": true,
      "harmonicMode": ["pedal"],
      "degrees": {"0":1.0}, "fillDegrees": [12,1,10],
      "rootShareMin": 0.9, "dark": true, "maxPitchClasses": 1,
      "octaveJump": 0, "slide": 0, "approach": 0,
      "evolve": ["cutoff","envDecay","gate"], "lhl": [9,13]
    },
    "ukg_2step": {
      "label": "UK garage, 2-step (variant: 4x4 garage, speed garage, bassline)", "confidence": "mixed",
      "skeletonsAreExamples": true, "bpm": [130,142],
      "kick": "x.........x.....", "snare": [4,12], "kickRelation": "stack", "followKick": false,
      "variant4x4": "kick x...x...x...x..., kickRelation weave, same pitch and swing values",
      "skeletons": ["..x-..x...x-.x..", "...x-.x-....x.x."],
      "density": [3,7], "survive": 0.85, "add": [0.05,0.15], "anticipate": 0.35,
      "downbeat": ["withheld","anchored"], "swing": [58,66],
      "gate": [[0.5,0.3],[1,0.3],[2,0.3],[3,0.1]], "minRestRun": 3,
      "accents": [1,3], "softAfterKick": false,
      "harmonicMode": ["follow","imply"],
      "degrees": {"0":0.55,"12":0.13,"10":0.12,"3":0.1,"7":0.1},
      "rootShareMin": 0.45, "dark": false, "maxPitchClasses": 4,
      "octaveJump": 0.15, "slide": 0.2, "approach": 0.2, "hookBias": 0.6,
      "evolve": ["pitch envelope","cutoff","notes"], "lhl": [4,11]
    },
    "dnb": {
      "label": "Drum and bass, jungle", "confidence": "mixed", "bpm": [165,178],
      "kick": "x.........x.....", "snare": [4,12], "kickRelation": "stack", "followKick": true,
      "skeletons": ["x--------.x---..", "x-----x---x---..", "x--------.x--.x-"],
      "density": [2,6], "survive": 0.95, "add": [0,0.1], "anticipate": 0.15,
      "downbeat": ["anchored"], "swing": [50,54],
      "gate": [[3,0.3],[5,0.4],[8,0.3]], "minRestRun": 1,
      "accents": [0,2], "softAfterKick": false,
      "harmonicMode": ["pedal","follow"],
      "degrees": {"0":0.6,"10":0.12,"3":0.1,"7":0.1,"5":0.08},
      "rootShareMin": 0.5, "dark": false, "maxPitchClasses": 4,
      "octaveJump": 0.05, "slide": 0.2, "approach": 0.15, "phraseBars": [2,4],
      "companion": {
        "role": "mid", "placement": "gaps", "density": [2,5], "highpassHz": 100,
        "note": "reese or stab riff; onsets only where kick, snare and sub have none; answers the sub in 2- or 4-bar call and response"
      },
      "evolve": ["mid filter","mid LFO","notes"], "lhl": [0,5]
    },
    "dubstep": {
      "label": "Dubstep (140, half-time)", "confidence": "mixed", "bpm": [138,142],
      "kick": "x...............", "snare": [8], "kickRelation": "stack", "followKick": false,
      "skeletons": ["x---------------", "x-------x-------", "x-----x-x-------"],
      "density": [1,4], "survive": 1.0, "add": [0,0.08], "anticipate": 0.1,
      "downbeat": ["anchored"], "swing": [50,58],
      "gate": [[6,0.3],[8,0.4],[16,0.3]], "minRestRun": 0,
      "accents": [0,1], "softAfterKick": false,
      "harmonicMode": ["pedal"],
      "degrees": {"0":0.6,"3":0.15,"7":0.15,"1":0.1},
      "rootShareMin": 0.5, "dark": true, "maxPitchClasses": 4,
      "octaveJump": 0.1, "slide": 0.15, "approach": 0,
      "lfo": {"rates": ["1/4","1/8","1/8T","1/16","1/32"], "perBeat": true,
              "form": "A A A B on the rate sequence", "targets": ["cutoff","fm","wavetable position"]},
      "evolve": ["lfoRate","lfoDepth","cutoff"], "lhl": [0,4]
    }
  }
}
```

### 5.2 Field reference

| Field | Meaning |
|---|---|
| confidence | sourced, mixed or synthesis; applies to the family as a whole |
| kick, snare | assumed drum pattern; the engine's real pattern overrides it |
| kickRelation | interlock, weave, stack or fused (R2) |
| followKick | derive the skeleton from the kick pattern (R3) |
| skeletons | starting patterns; with skeletonsAreExamples they are illustrations, not canon |
| skeletonSource | generator used when there is no fixed skeleton (acid: per-step onset probability, ties) |
| density | onsets per bar of the lead layer, after mutation |
| survive, add, anticipate | mutation probabilities (R3, R4); add = [at energy 0, at energy 1] |
| downbeat | allowed downbeat policies, first = default (R5) |
| swing | percent range, 50 = straight, 66 = triplet (R8) |
| gate | [length in steps, weight] pairs (R6); hold marks in a skeleton override it |
| minRestRun | each bar keeps a rest run of at least this many steps (R6) |
| accents, softAfterKick | R7 |
| harmonicMode | allowed modes, first = default (R10) |
| degrees | weights for MEDIUM and WEAK steps, semitones above the current root (R11) |
| fillDegrees | degrees allowed only in the tail of a B bar |
| rootShareMin | minimum share of onsets whose degree mod 12 is 0 (T6) |
| dark | b2 and b6 allowed at weight <= 0.05 (R12) |
| maxPitchClasses | cap for the whole phrase, passing and fill notes excluded (R11) |
| octaveJump, slide, slideIntoOctave, approach | R12, R13 |
| companion | second layer (R16); role sub or mid; placement gaps = only where nothing else in the low end has an onset |
| evolve | what changes over a section (R17) |
| lhl | accepted bass-alone syncopation band (R4, section 7.2) |

### 5.3 Mapping the style profiles to families

Do not create one bass preset per style profile. Point each profile at a
family and override a few fields where needed. Decide with these questions:

1. Kick pattern: 4x4, 2-step or breakbeat, half-time, or none?
2. Harmony: chords that move at bar level (follow) or a static tonal centre
   (pedal)?
3. Is the low end carried by notes, or by the kick tail (fused)?
4. Tempo band.
5. Is the bass normally the hook in this style (garage and bassline house,
   French house, acid, bass-led tech house)? Then raise the hook bias.

Guidance (synthesis): progressive house and melodic techno -> trance family
with harmonicMode pedal allowed and a thinner mid layer; minimal and micro
house -> tech_house_offbeat; hard and industrial techno -> techno_rumble with
an acid companion; Detroit-leaning and dub techno -> dub_techno; liquid DnB ->
dnb with harmonicMode follow; jump-up and rollers -> dnb with pedal.

Not covered by this research, so mark them "unmapped" and keep the engine's
current behaviour until they are researched: amapiano and afro house (log-drum
bass), hardstyle and hard dance kick-bass, electro, footwork, trap and future
bass 808 lines, downtempo and organic styles, and the walking-bass side of
jazz-electronic styles. Forcing these into a family would be a guess.

## 6. Style contracts (MUST / AVOID)

Global, all families:
- MUST keep one voice per layer.
- MUST place the tonic fundamental per R9.
- MUST make the first onset at or after a chord change the root (>= 90%).
- MUST respect the family's pitch-class cap and kick relation.
- MUST keep A bars identical inside a section (R14).
- AVOID non-chord tones on STRONG or MEDIUM steps, and any non-chord tone
  longer than one step.
- AVOID a third on step 0.

disco_french
- MUST have onsets on kick steps, octave alternation or 16th pickups, and
  approach notes into chord changes.
- AVOID empty downbeats, b2, staccato-only lines.

italo_hinrg
- MUST run continuous 8ths with a one-step echo, or 16ths with the octave on
  the off-8th; straight timing; the cell transposes with the chords.
- AVOID rests longer than one step, swing, slides.

house_deep
- MUST contain at least one anticipated (weak-step) onset and one rest run of
  2+ steps per bar; swing 54-58 shared with the hats.
- AVOID constant 8ths or 16ths without gaps; more than 5 pitch classes.

tech_house_offbeat
- MUST stay at 3 pitch classes or fewer, keep a rest run of 2+ steps, end every
  note before the next kick, and route velocity to cutoff.
- AVOID walking or chord-following melodic lines; more than 8 onsets per bar.

tech_house_rolling
- MUST play 9-12 onsets per bar on a three-note set, never on kick steps, with
  per-note variation in velocity and gate; no glide.
- AVOID uniform velocity; octave leaps on beats.

techno_rumble
- MUST derive the sub from the kick (send -> delay/reverb -> distortion ->
  lowpass -> duck -> mono) with no independent sub note rhythm.
- AVOID a melodic sub line under a rumble; stereo content below ~120 Hz; a mid
  line that is not high-passed.

dub_techno (synthesis)
- MUST use 4 onsets or fewer per bar, long gates, a rest run of 4+ steps.
- AVOID 16th runs, octave jumps, accents.

acid
- MUST use a 16-step pattern with rests and ties, 3+ accents per bar mostly on
  weak steps, at least one slide per bar, slides preferably into octave-shifted
  notes, and cutoff movement spanning 8-16 bars.
- AVOID rewriting the note pattern inside a section; legato everywhere; sub
  weight from the 303 line when a separate sub or rumble exists.

trance
- MUST put the chord root on the offbeats in the sub layer, ending before the
  next kick; the mid layer fills the 16ths after each kick; identical rhythm
  under every chord.
- AVOID sub onsets on kick steps, anticipations, swing, long legato subs.

psytrance
- MUST play the three 16ths after every kick and nothing on the kick; one
  pitch class for >= 90% of onsets; first note after the kick softer; every
  note ends before the next kick.
- AVOID swing, slides, moving accents, chord-following.

ukg_2step
- MUST swing 58-66, keep a rest run of 3+ steps, leave step 0 empty in roughly
  half of the phrases, and use pitch bends or glides.
- AVOID straight 16ths; a note on every kick.

dnb
- MUST start sub notes on kick steps and hold them; keep 4 pitch classes or
  fewer; put mid-layer stabs only in the gaps; phrase in 2 or 4 bars as call
  and response.
- AVOID busy 16th sub lines; new sub onsets on the snare (synthesis).

dubstep
- MUST stay half-time (snare on step 8), use 1-4 sustained sub onsets per bar,
  take its rhythm from the per-beat LFO-rate sequence, and apply A A A B to
  that sequence.
- AVOID note-dense lines; more than 4 pitch classes.

## 7. Symbolic tests

### 7.1 Tests

All tests work on note-event arrays, no audio needed. Run each over many seeds
per family (100+).

- T1 mono: no overlapping notes within a layer.
- T2 kick relation: interlock and weave have no onsets on kick steps;
  interlock notes end at or before the next kick.
- T3 density: lead-layer onsets per bar inside `density`.
- T4 pitch-class cap: distinct degree-mod-12 values per 8-bar phrase, passing,
  approach and fill notes excluded, <= `maxPitchClasses`.
- T5 root after chord change: >= 90% of chord changes.
- T6 root share: share of onsets with degree mod 12 == 0 >= `rootShareMin`.
- T7 non-chord tones: only on WEAK steps, gate <= 1 step, next note within two
  semitones.
- T8 repetition: in each 4-bar group, bars 1-3 have identical step states,
  degrees (relative to the current root) and accent positions; bar 4 differs
  from bar 1 only within its last 6 steps, plus step 0 under the withheld
  policy.
- T9 rest run: every bar, after gating, has a rest run >= `minRestRun`.
- T10 syncopation: LHL of every bar inside `lhl`.
- T11 register: sub-layer notes inside [tonic, tonic + 9]; tonic per R9.
- T12 cross-style distinctness: generate 50 phrases per family with the same
  keys, chord plans and seeds. Per phrase compute: onsets per bar, 16-bin
  onset histogram, mean gate, longest rest run, share of onsets on kick steps,
  LHL, swing, pitch-class count, root share, octave-jump rate, slide rate,
  accent rate, companion layer present. For every pair of families: L1
  distance between the normalised histograms > 0.5, or at least three scalar
  features differ by more than one pooled standard deviation. Known near
  neighbours share a skeleton (psytrance, trance mid layer,
  tech_house_rolling) and must still differ on gate, velocity shape,
  pitch-class count, harmonic mode and layering. Thresholds are synthesis;
  tighten them once real numbers exist.
- T13 hook limits when hook mode is on (R15).
- T14 acid: >= 60% of accents on weak steps; >= 40% of slides lead into an
  octave-shifted note.
- T15 KBBB: the first onset after each kick has lower velocity than the two
  that follow.
- T16 root-only check (manual or scripted): set all degrees to 0 and confirm
  that T12 still separates the families. If it does not, the differentiation
  is coming from pitch only, which is the failure this document exists to fix.

### 7.2 LHL syncopation (Longuet-Higgins and Lee), bass alone

```
W = [0,-4,-3,-4,-2,-4,-3,-4,-1,-4,-3,-4,-2,-4,-3,-4]

function lhl(onsets):            // onsets: bool[16], the bar loops; holds count as no onset
  idx = indices i where onsets[i]
  if idx.length == 0: return 0
  s = 0
  for k in 0 .. idx.length-1:
    i = idx[k]
    j = idx[(k+1) % idx.length]
    span = (j - i + 16) % 16
    if span == 0: span = 16
    m = -Infinity
    for d in 1 .. span-1: m = max(m, W[(i+d) % 16])
    if m > W[i]: s += m - W[i]
  return s
```

Compute it on the bass alone. On the combined kick-plus-bass pattern the score
collapses to 0 for every 4x4 interlock line (each syncopated bass note is
"resolved" by the next kick), so it carries no information there.

### 7.3 Reference scores for the skeletons

| Skeleton | LHL |
|---|---|
| `x.X.x.X.x.X.x.X.` octave 8ths | 0 |
| `x..xx..xx..xx..x` pickups | 0 |
| `xxXxxxXxxxXxxxXx` 16ths | 0 |
| `x..x..x.x..x..x.` tresillo twice | 4 |
| `x..x..x..x..x...` Euclid(5,16) | 5 |
| `...x..x....x..x.` tresillo minus kick steps | 9 |
| `..x...x...x...x.` offbeat | 7 |
| `..xx..xx..xx..xx` double offbeat | 11 |
| `.xxx.xxx.xxx.xxx` rolling / KBBB | 11 |
| `..x---....x---..` dub techno | 5 |
| `..x-..x...x-.x..` garage example | 8 |
| `x--------.x---..` DnB kick-follow | 1 |
| `x---------------` dubstep | 0 |

Interlock lines score high by construction, which is why the bands are per
family. The bands in 5.1 are the skeleton score plus or minus about 3.

## 8. Evidence register

Strength: corpus = measured on transcribed tracks; peer = peer-reviewed study;
documented = documented history or device behaviour; practitioner = production
press or tutorial; forum = forum consensus; analysis = published analysis of
one track.

| ID | Claim | Source | Strength |
|---|---|---|---|
| E1 | Root on every kick is the Daft Punk-style line; shifted onto the offbeats it is the classic trance bass | S1 | practitioner |
| E2 | "Children": chord root on every offbeat to stay clear of the kick; most lines otherwise move with the kick | S2 | practitioner |
| E3 | Offbeat bass needs a kick that has died within about two 16ths and a bass note cut before the next kick; double-offbeat variant on steps 3-4, 7-8 (1-based) | S3 | practitioner |
| E4 | Trance stacks 2-3 bass layers: simple offbeat or gallop sub, mid bass over two octaves, high layer | S4 | practitioner |
| E5 | Psytrance: three 16ths after every kick, first one softer (about 80 vs 100), mono, mostly one note | S5 S6 S7 | forum |
| E6 | Tech house: minor keys, often one or two notes, pitch bends on some notes | S8 | practitioner |
| E7 | Tech house offbeat bass around E-G with velocity routed to cutoff for shifting accents | S9 | practitioner |
| E8 | Rolling tech house: near-continuous 16ths, three-note set, mono, no glide, tight ducking, variation in velocity, length and timing | S10 | practitioner |
| E9 | Octave playing typical of funk and disco; half-step passing note into the next root; staccato vs legato changes the feel | S11 | practitioner |
| E11 | "I Feel Love": bassline written before the melody; every note doubled by a delay; variety by key shifts | S12 S13 | documented |
| E12 | House worked example: roots on off-beats, withheld downbeat then release, chord-tone 16th fills, stacks 1-5-8 / 1-5-9 / 1-7-8 / 1-3-7, dead notes, note-length themes per section, triplet chromatic turnaround | S14 | practitioner |
| E13 | Rumble = delay and reverb on the kick, low-passed (start near 250 Hz), more delay rhythmic, more reverb dark; ducked so it pumps on the offbeat; chain detail and the split between rumble sub and a 100-400 Hz mid line; acid line high-passed near 150 Hz; cutoff automation over 8-16 bars | S15 S16 S17 | practitioner |
| E14 | TB-303: pitch and timing entered separately; accent = louder plus deeper filter envelope; slide into an octave-shifted note = signature bend | S18 | documented |
| E15 | "Da Funk" 303 riff uses 1, b3, 4, b6, b7 and omits 5 and 2 | S19 | analysis |
| E16 | Reese bass: Saunderson 1988, sampled in "Terrorist" 1994, spread through jungle, hardcore, speed garage | S20 | documented |
| E17 | DnB drums: kick 1, snare 2, kick on the and-of-3, snare 4; 160-180 BPM | S21 S22 | documented |
| E18 | DnB bass follows the kick, from note-for-note to weaving around it; gaps between kicks let the bass act almost as a lead; a long note can be punched by the kick via ducking | S23 | practitioner |
| E19 | Place bass notes rhythmically first, choose pitches second; three notes are enough | S24 | forum |
| E20 | Dubstep: half-time feel, wobble bass; few degrees (1, b3, 5, b2), space, synced LFO rates 1/4 to 1/32 | S25 S28 | practitioner |
| E21 | 2-step removed kicks 2 and 4 and syncopated basslines fill the space; speed garage used warped basslines; bassline house 135-142 BPM, 4x4, heavy bass | S26 S27 | documented |
| E22 | Breaks corpus: first 16th always has an onset, nearly always the root, almost never the fifth; nearly all tracks in 8-bar phrases; bass generated from an onset x pitch-class probability matrix | S28 | corpus |
| E23 | GESMI bass generation: onsets first (onset / held / rest) conditioned on the drums, then pitches via transition matrices; EDM stays on the 16th grid | S29 | peer |
| E24 | Haki and Jorda: 2-bar, 32-step note / sustain / silence representation; listeners named melodic structure (78%), danceability (70%) and drum-bass consistency (65%) as reasons for liking a bassline; public dataset of 50 house and 50 soca loops | S30 | peer |
| E25 | Fifth and octave are the safe movers, a third in the bass can sound sour; in the sub register roots and fifths work best, avoid minor seconds and tritones | S31 S32 | practitioner |
| E26 | Minimal techno may only play the tonic; usable sub range about 30-60 Hz with E1, F1, G1 in the 40-50 Hz sweet spot; bass-heavy music clusters in F, F# and G minor | S33 S34 | forum, practitioner |
| E27 | "Around the World": no chords, the bassline implies a 1-3-5-4 progression; stair shape repeated three times plus a new idea (A A A B); "Under Mi Sleng Teng" has the same design | S35 | analysis |
| E28 | "Au Seve": bass takes a b2 (Phrygian) under an F#m7 figure, darker colour, contrary motion against the melody | S36 | analysis |
| E29 | Butler: house-type genres favour "diatonic" patterns (3+3+2), asymmetrical but maximally even; funk and breakbeat-derived grooves use syncopated patterns | S37 | peer |
| E30 | Tresillo = X..X..X. repeated, works against a straight 4/4 kick (UK funky); syncopation in pop practice = shifting notes early by half their duration | S38 | documented |
| E31 | Medium syncopation gives the most desire to move (inverted U); stimuli were funk drum breaks, not basslines | S39 | peer |
| E32 | Timing perception is better at low pitch; adding 8-37 Hz content at a live electronic concert raised dancing by about 12% | S40 | peer |
| E33 | Swing delays the even 16ths (1-based): 50 straight, 66 triplet; classic machine steps 54 / 58 / 62 / 66 / 71 | S41 | documented |
| E34 | Korg M1 "Organ 2" is the bass of "Show Me Love" and many 90s anthems; Chic's "Good Times" line underpinned "Rapper's Delight" | S42 | documented |
| E35 | Sub placed in the gaps of the main bass pattern gives a call-and-response low end | S43 | practitioner |

(E10 is unused.)

## 9. Sources

- S1 MusicRadar, Program the perfect bassline: https://www.musicradar.com/how-to/songwriting-tips-you-can-use-program-the-perfect-bassline-in-your-daw
- S2 Point Blank, bassline and kick rhythm: https://www.pointblankmusicschool.com/blog/?p=23028
- S3 The Producer School, 5 essential bass patterns (hard house, trance): https://theproducerschool.com/blogs/featured-blogs/5-essential-bass-patterns-that-define-hard-house-and-trance-music
- S4 FeelYourSound, Trance Explosion tutorial notes: https://feelyoursound.com/packages/trance-explosion/
- S5 NI community, psytrance kick and bass: https://community.native-instruments.com/discussion/28700/psytrance-style-kick-and-bass/p10
- S6 Elektronauts, psytrance kick bass parameters: https://www.elektronauts.com/t/psytrance-kick-bass-parameters/253875
- S7 Gearspace, psytrance basslines: https://gearspace.com/threads/303-psytrance-style-basslines.980708/
- S8 MusicRadar, tech house groove: https://www.musicradar.com/how-to/tech-house-groove
- S9 The Producer School, modern tech house bass lines: https://theproducerschool.com/blogs/featured-blogs/master-modern-tech-house-bass-lines-complete-tutorial-guide
- S10 The Producer School, rolling bassline: https://theproducerschool.com/blogs/featured-blogs/building-a-rolling-bassline-like-chris-stussy-the-3-note-pattern-that-defines-modern-tech-house
- S11 Sound House, bassline basics: https://www.soundhouse.co.jp/en/contents//index?post=4486
- S12 Wikipedia, I Feel Love: https://en.wikipedia.org/wiki/I_Feel_Love
- S13 DJ Mag, Game changers: I Feel Love: https://djmag.com/content/game-changers-giorgio-moroders-i-feel-love
- S14 Attack Magazine, 5 tips to improve your synth basslines: https://www.attackmagazine.com/technique/passing-notes/5-tips-to-improve-your-synth-basslines/
- S15 Bonedo, Bass drum rumble and rattle for techno: https://www.bonedo.de/artikel/bass-drum-rumble-rattle-for-techno
- S16 MusicRadar, rumbling techno kick: https://musicradar.com/how-to/rumbling-techno-kick
- S17 Futureproof Music School, making hard techno: https://futureproofmusicschool.com/blog/making-hard-techno-a-path-to-unique-sound-design
- S18 MusicRadar, producer's guide to the TB-303 and clones: https://www.musicradar.com/news/producers-guide-to-the-roland-tb-303-and-clones
- S19 Attack Magazine, Daft Punk basslines guide: https://attackmagazine.com/?p=93749
- S20 Attack Magazine, Reese bass redux: https://www.attackmagazine.com/technique/tutorials/reese-bass-redux/
- S21 Reason Studios, how to make a drum n bass track: https://reasonstudios.com/news/post/how-to-make-a-drum-n-bass-track-in-reason
- S22 EDMProd, liquid drum and bass: https://www.edmprod.com/how-to-make-liquid-drum-and-bass/
- S23 MusicRadar, get your kick and bass working together: https://www.musicradar.com/how-to/beat-programming-drums-bass-rhythm-section
- S24 Dogs On Acid forum: https://www.dogsonacid.com/threads/writing-basslines.797961/ and https://www.dogsonacid.com/threads/struggling-to-write-basslines-help-needed.767113/
- S25 Dubspot, analyzing dubstep basslines: https://blog.dubspot.com/electronic-music-theory-analyzing-dubstep-basslines-datsiks-3-fist-style
- S26 Wikipedia, UK garage: https://en.wikipedia.org/wiki/UK_garage
- S27 Orphiq, What is UK garage: https://orphiq.com/resources/what-is-uk-garage
- S28 Eigenfeldt, Towards a generative electronica (eContact 14.4): https://econtact.ca/14_4/eigenfeldt_generativeelectronica.html
- S29 Calopa Piedra, Drums and bass interlocking (UPF MSc thesis 2016), summarising Eigenfeldt and Pasquier's GESMI: http://mtg.upf.edu/system/files/publications/Pere-Calopa-Master-thesis-2016.pdf
- S30 Haki and Jorda, A bassline generation system based on sequence-to-sequence learning (NIME 2019): https://www.nime.org/proceedings/2019/nime2019_paper040.pdf - dataset: https://github.com/behzadhaki/drum_bassline_dataset
- S31 Mastering.com, how to write a bassline: https://mastering.com/how-to-write-a-bassline/
- S32 Beat Kitchen, bass design and the low end: https://beatkitchen.io/guides/electronic-music/04-bass-design/
- S33 DJ TechTools forum, choosing a key: https://forum.djtechtools.com/t/how-crucial-is-choosing-a-key-for-your-tracks-do-you-even-bother-music-theory-q/62830
- S34 EDMProd, sub bass: https://edmprod.com/sub-bass
- S35 Ableton Learning Music: https://learningmusic.ableton.com/make-basslines/around-the-world.html and https://learningmusic.ableton.com/make-basslines/sleng-teng.html
- S36 Attack Magazine, The breakdown: Julio Bashmore, Au Seve: https://attackmagazine.com/technique/the-breakdown/julio-bashmore-au-seve/2
- S37 Butterfield, The power of anacrusis (cites Butler 2006, Unlocking the Groove, pp. 81-89): https://www.mtosmt.org/issues/mto.06.12.4/mto.06.12.4.butterfield.pdf
- S38 Dublab, 3-3-2: https://www.dublab.com/archive/danny-goliger-backwards-looking-forwards-3-3-2-10-28-22 - The Fader, tresillo in club music: https://www.thefader.com/2015/06/10/tresillo-club-music - Open Music Theory, rhythm and meter in pop music: https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_(Gotham_et_al.)/07%3A_Popular_Music/7.01%3A_Rhythm_and_Meter_in_Pop_Music
- S39 Witek et al. 2014, PLoS ONE: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3989225/
- S40 Hove et al. 2014, PNAS: https://trainorlab.mcmaster.ca/publications/HoveEtAl2014 - Cameron et al. 2022, Current Biology: https://doi.org/10.1016/j.cub.2022.09.035
- S41 Attack Magazine, DAW and drum machine swing: https://attackmagazine.com/technique/passing-notes/daw-drum-machine-swing/2
- S42 MusicRadar, Korg M1-style organ bass: https://www.musicradar.com/tuition/tech/how-to-create-a-korg-m1-style-organ-bass-sound-642650 - Moises, famous bass lines: https://moises.ai/blog/inspiration/famous-bass-lines
- S43 SoundBridge, how to make a bassline that stands out: https://soundbridge.io/how-to-make-a-bassline-that-stands-out

## 10. Caveats, gaps, calibration

### 10.1 Caveats

- Almost all evidence is practitioner heuristics. Hard data is thin: a
  100-track hand-transcribed corpus across Breaks, DnB, Dubstep and House
  (not public, only summary statements are available), one public set of 50
  house and 50 soca two-bar loops, and groove studies run on drum breaks
  rather than basslines.
- Every probability, weight, band and threshold labelled synthesis is a
  starting value. None of them was measured.
- The dub_techno family rests on the researcher's own listening, not on a
  source. The garage skeletons are illustrations.
- In rumble techno, dubstep and Reese-driven DnB, sound design and ducking
  account for most of what is heard. Correct notes through a wrong voice will
  still sound wrong; check the Renderer's bass voices and ducking per family.
- Several styles are not covered (section 5.3).

### 10.2 Calibration procedure

1. Per family, take 10-20 reference lines the author likes and write each as a
   one-bar skeleton string plus degrees (by ear is fine).
2. Compute the T12 features on them: density, onset histogram, mean gate, rest
   runs, kick coincidence, LHL, pitch-class count, root share.
3. Replace the family's ranges, weights and LHL band with the measured ones
   and move its confidence label to "measured".
4. The Haki and Jorda dataset (S30) is already in a 32-step note / sustain /
   silence format with the first pitch transposed to C: usable directly for
   house onset histograms and interval statistics.
5. If the engine already carries a loop corpus that includes bass parts,
   measure the same features on it per style. Use it for calibration, not as
   a rule source.

### 10.3 Listening checklist for the author

Per family, kick and bass soloed:

1. Can you name the family within two bars?
2. With every note forced to the root, is it still recognisably that style?
3. Does the bass ever blur the kick transient? (interlock families: never)
4. Over 32 bars, is the right thing changing: timbre in acid, psytrance,
   techno, tech house and dubstep; notes in disco, house and garage?
5. Do two different families ever sound like the same line at a different
   tempo? If yes, note which pair: that is a T12 threshold to tighten.
6. In hook mode, can you tap or hum the line after one 8-bar phrase?
