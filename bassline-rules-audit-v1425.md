# The bassline research, audited against the engine

**Build v1.425, measured 2026-09-21.** This is the table section 0 of `bassline-rules-handoff.md`
asks for before anything is rewritten: for each of its eighteen rules, does the code satisfy it,
violate it, or have no concept of it. Everything below is measured over 1,500 to 4,200 composed
records, not read off the source.

Two things to say before the table.

**First: the document's central diagnosis is correct, and it is still correct after v1.411-v1.424.**
Its section 1 argues that a per-style label selecting only *pitch* behaviour cannot make styles sound
different, and it names our characters almost exactly. It was written against roughly v1.378, when
`BASS_CHAR` really was pitch-only. It no longer is -- four passes read that one table now: the
downbeat licence (its R5), the rhythm weighting, the note count, and the hold fraction (its R6). So
we have moved onto three of its six axes by a different route. But its **axis B, the rhythm
skeleton, is untouched**, and that is the one that matters most. I ran its own T12 regression test:

    52 styles, 1,326 pairs:  1,103 pass (83.2%),  223 FAIL (16.8%)

A failing pair is one where the 16-bin onset histograms differ by an L1 distance under 0.5 *and*
fewer than three of eleven scalar features differ by more than a pooled standard deviation. The
worst pairs sit at L1 = 0.08-0.12 with **zero of eleven features differing**.

**Second: this is not just "neighbours are meant to be similar".** Only 13.6% of all style pairs are
declared neighbours on the graph, and the failures include plain non-neighbours:

| pair | declared as | measured |
|---|---|---|
| `footwork` / `electro breaks` | 158-164 vs 124-132 BPM, `wub` vs `m1` pools | L1 0.12, 0 features differ |
| `rominimal` / `bassline` | 124-128 vs 138-142 BPM, `glide` vs `wub` | L1 0.08, 0 features differ |
| `progressive rave` / `robot pop` | 126-132 vs 112-120 BPM, `moog` vs `m1` | L1 0.10, 0 features differ |
| `tech house` / `lo-fi house` | different pools, different tempo | L1 0.11, 0 features differ |

Styles declaring different models, tempos and densities are producing statistically identical lines.
The cause is structural and simple: **for every style without a written `bassRule` -- 942 of 1,500
records, and 3,000 of ~4,000 notes -- there is exactly one rhythm generator**, a per-step gate over
the non-kick steps. The nine written rules are the only real skeletons in the engine, and they cover
a third of the catalogue.

## The rule-by-rule table

| Rule | State | Evidence |
|---|---|---|
| R1 representation, order | **partial** | We have 16-step bars, onset/hold via `l`, per-onset degree, velocity, gate, slide, accent. We do NOT generate in the document's order: there is no separate rhythm stage to condition on the drums, and no `rest` state distinct from "no onset". |
| R2 kick relation | **one of four, and classified after the fact** | The candidate list is `steps minus kickSet`, universally, so the default rule is structurally always *interlock*. Measured: 16.2% of onsets land on a kick step, all of them from the v1.411 anchor or a written rule. We have no *generative* choice of weave/stack, and no `fused` mode at all. But see the convergence note below -- we already classify the relation descriptively. |
| R3 skeleton then mutation | **no concept** | There are no skeletons. One Bernoulli gate per step, weighted by position. No Euclid for bass (we use Euclid for the log rule only), no `followKick` derivation. **This is the gap that produces the T12 failures.** |
| R4 syncopation by anticipation | **no concept** | Syncopation is emergent from the gate, not created by moving onsets earlier. No LHL measure anywhere. Measured LHL across styles: 0 (`EBM`) to 11 (`psytrance`), which is a real spread -- but it is a by-product, not a target, and nothing rejects a bar for being outside a band. |
| R5 downbeat policy | **satisfied, and by the same mechanism** | The v1.411 anchor licence is exactly `anchored` vs `never`, drawn per record from the character, with low-energy records anchoring less. `withheld` (A bars empty, B bar lands it) does not exist. |
| R6 gate and rests | **satisfied** | v1.420's hold pass takes length from the gap to the successor, scaled per character -- a different mechanism from the document's weighted `gate` list, arguably a better one. `minRestRun` is not enforced, but measured rest runs are 0-7.5 steps and vary sensibly by style. Dead notes: no concept. |
| R7 accents and velocity | **largely absent** | Only **3.4% of onsets** carry an accent, and only **2.9% of records** have any at all -- and they are nearly all `analord` (44.8% of its onsets). The default rule accents **1.6%**. No velocity-to-cutoff mapping. No `softAfterKick`. This is a cheap, high-value gap. |
| R8 swing and timing | **partial** | Bass gets `swing*0.5` where hats get the full value, deliberately; the document says share the value. Free-timing per-16th offsets exist (the "night bus" mechanism). No per-note humanisation of velocity/gate as a family parameter. |
| R9 register | **half-compliant** | Root fundamental spans **33-73 Hz**; only **49.9%** of records sit in the document's 40-55 Hz window. No octave-selection rule. The 9-semitone sub cap is not enforced. |
| R10 harmonic mode | **partial** | `follow` and `pedal` both effectively occur (via `harmFor` and the motif/pedal characters) but are not a declared, selectable mode. `imply` -- bass chooses the root path and chords harmonise to it -- does not exist. |
| R11 degree by position | **partial** | Position weighting exists for *rhythm* (the v1.417 shape) but degrees come from a Markov table `T`, not per-position weights. `maxPitchClasses` is not capped -- though measured pitch classes are 1.0-6.3 per style, so we are mostly inside its caps anyway. "Never a third on step 0": violated in **24 of 2,339** records. |
| R12 non-chord tones | **partial** | `harmNote` guarantees scale membership, not chord membership, and nothing restricts non-chord tones to weak steps or to one step of length. Approach notes before a chord change: no concept. |
| R13 octave jumps, slides | **partial** | Octave jumps exist (`S.bassOct`, and the `octave` character). Slides exist but are concentrated in written rules: **15.6% of onsets overall**, and only **1.2% in the default rule** against 58.2% in `groove` and 34.8% in `dembow`. `slideIntoOctave`: no concept. |
| R14 form A A A B | **partial** | `bassB` (an answering bar, 2- or 4-bar alternation) exists on **39.3%** of records. It is not the document's A A A B / A A A B2 phrase shape, and nothing guarantees A bars are identical within a section. |
| R15 hook mode | **partial** | `musicMotif(t) === 'bass'` marks the bass as the record's idea on **42.4%** of records and the theme grammar develops/withholds it. None of the document's hook *limits* (2 bars, 4 pitch classes, one signature gesture, 75% literal repetition) are enforced. |
| R16 layers | **exists, barely fires** | `voice.bass.split` gives a clean sine sub under a high-passed mid bass, which is the document's structure. It occurs on **1% of records**. No call-and-response placement between the two. |
| R17 what evolves | **satisfied** | Segment motion already moves the bass filter over a section, chosen from 17 motion kinds and weighted by producer. Timbre-vs-notes is not declared per family, but the mechanism is there. |
| R18 energy | **satisfied in spirit** | `density = (.28 + energy*.05) * bassDensity * ...`, so energy raises note count; v1.420 gates lengthen with the grid. The document's "energy must not change the skeleton" is vacuous for us -- there is no skeleton to protect. |

## The one convergence worth noticing

The document's R2 asks for the kick relation to be **chosen before writing**. We already compute
almost exactly its four-way classification -- `musicLowEnd` labels every record `offbeat`, `shared`,
`sustained` or `logdrum` from measured occupancy and kick overlap -- but we compute it **after**
writing, and use it only to set ducking, recovery time and the highpass. Its four names map onto
ours: interlock/offbeat, weave/sustained, stack/(our anchor + written rules), fused/(nothing).

So the cheapest structural change available is to **invert that classifier**: declare the relation
per style, generate the rhythm to satisfy it, and let `musicLowEnd` verify rather than discover. That
is one mechanism we already own, turned around.

## What I would take, in order

1. **LHL as a measured feature, and T12 as a suite.** No engine change, immediate value: it turns
   "the basslines sound the same" into a number that moves. 16.8% is the baseline to beat.
2. **Skeletons for the default rule** (its R3), which is the actual cause of the T12 failures.
   Even 3-4 skeletons per family, selected by kick relation and mutated, would break the 223 pairs.
3. **Accents and velocity-to-cutoff** (its R7). 3.4% of onsets accented is close to nothing, and
   accents are the cheapest way to make two identical rhythms sound different.
4. **The `fused` low end** (its `techno_rumble`): no note line at all, the sub being processed kick
   tail. We have a rumble already; we always write a bassline under it. This is one new mode.
5. Register discipline (R9) and the third-on-step-0 violation: small, exact, 24 records.

## What I would not take, and why

- **Its family presets as data.** Section 5.3 leaves **unmapped**: amapiano, afro house, hardstyle,
  electro, footwork, trap/future bass, downtempo, and the walking-bass jazz-electronic styles. That
  is roughly twenty of our fifty-three. Its own section 10.1 says every number labelled `synthesis`
  is an unmeasured starting value, and `dub_techno` rests on the researcher's ear alone. Taking the
  presets wholesale would trade fifty-three tuned profiles for thirteen families, twenty holes and a
  pile of unmeasured constants.
- **Replacing the bass path**, which its precedence rule 2 invites. Our nine written `bassRule`
  branches already *are* style-specific skeletons and they measurably work: they are the only styles
  that pass T12 cleanly. The gap is the default rule, not the whole path.
- **Its R6 gate list**, which would replace v1.420's gap-relative hold with a weighted draw. Ours is
  measured and better founded.

## Honest limits of this audit

Twelve of its eighteen rules are "partial", and partial is doing a lot of work in that column: it
covers both "we have the mechanism and it fires rarely" (R16, 1%) and "we have something adjacent
that is not the same idea" (R11's Markov table vs per-position weights). Where a rule is marked
satisfied I have named the measurement; where it is marked partial the reader should check the
evidence column rather than trust the label.

The T12 thresholds are the document's own, and it says so: "Thresholds are synthesis; tighten them
once real numbers exist." 16.8% is therefore a number against an arbitrary bar. What is *not*
arbitrary is L1 = 0.08 with zero of eleven features differing between styles 30 BPM apart.
