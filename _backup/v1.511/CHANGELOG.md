# The Endless Set — Changelog

Version scheme: `v1.<request-count>`, introduced mid-project at **v1.131** (the number was seeded
as an estimate of ~131 change-requests since the first prototype). Entries before the counter
existed are summarized as eras; entries between v1.133–v1.152 predate detailed logging and are
reconstructed — attributions marked (~) are approximate in number, not in content. From v1.153
onward every entry is exact.

## Before the counter (the first ~130 requests, in eras)

- **The prototype**: symbolic Composer / fixed Renderer / autonomous DJ in one HTML file;
  seeded tracks, two decks, one transport, beatmatched crossfades, energy arc.
- **The style graph**: growth from a handful of profiles to **53 styles** on an adjacency graph,
  most modelled on named artists (Hawtin, Mills, Traumer, Hopkins, Cox, Tycho, Burial, Dozzy,
  Villalobos, Moodymann, Actress, SOPHIE, Kraftwerk, Prydz, Aphex, BoC, Bicep, Gesaffelstein,
  Squarepusher, Floating Points, Underworld, Jamie xx, Nitzer Ebb, DJ Python, DJ Lag, UNIIQU3,
  DJ Q, GAS, Blawan, Tiesto, Garrix, Moderat, Bonobo, Alva Noto, Colin Benders …), each with
  signature mechanisms (the RIFF, the ANTHEM, the FLIP, free timing, triplets, odd cycles,
  vocoder, dembow, wub, latex, phasing, dusty loop, degrade, …).
- **The DJ layer**: commissioning briefs, Camelot rule, pre-match pitch riding, slams for wide
  tempo gaps, bespoke bridges, double drops, wizard cut, rewinds, acapella throws, gestures,
  beatless interlude, night narrative phases, themes, crowd model, watchdog, auto-ECO.
- **Sound & I/O**: 13 bass voices, 8 chord engines, patch compositor, sample layers
  (ambience/vox/spoken/speech/breaks/kits) with the silence-when-empty law, IMC-style mastering,
  9-band GEQ, ~LUFS meter, recording (quick/segments/Opus), offline render, MIDI file export,
  track codes, set history + cue sheets, mixer with per-voice VU/mutes, JAM mode, requests.
- **Robustness era**: tempo clamps + NaN guards, 400-step burst cap, stall guard, per-deck
  try/catch that advances past poisoned steps (the anthem-NaN post-mortem), watchdog rescue.

## The counted era

- **v1.131** — version counter added to the header.
- **v1.132** — chord wash fix: delay/reverb sends density-compensated, feedback tamed — stabs
  stay stabs, never a continuous pad.
- **v1.133–v1.142 (~)** — in order, numbers approximate: dark custom dropdowns (native selects
  replaced); full style analysis pass with per-style improvements; density pass + all vocal
  layers +15%; MIDI LEARN (CC→slider, note→button, persisted); Escape closes the how-it-works;
  ambient bed +10%; extreme DJ filter model (cascaded 24 dB/oct, wider range); DJ mid-track
  gestures inventory + isolator tricks + the HANDS strip (moved below the decks, fixed-height);
  big stereo VU panel; four new LIVE JAM rides (resonance scream, echo feedback ride, pump ride,
  pitch lurch).
- **v1.143** — key bug: everything sounded +2 semitones sharp (rootMidi base 26→24); all 12
  Camelot keys verified against the printed key.
- **v1.144** — jam rides made properly audible (deep filter grabs, two full wah cycles, +5.5 dB
  tilt); wah yields the per-bar chord sweep.
- **v1.145–v1.149 (~)** — JAM RATE slider (0–200%, scales ride frequency); LOOP button
  (bit-identical bar hold); LIKE buttons + persistent FAVORITES list (click = re-commission);
  set intensity timeline panel (per-track blocks, phase bands, energy line); hands-strip layout
  jitter fixed (fixed 28 px, pill cap).
- **v1.150** — FORCE TRANSITION made decisive: cuts to the blend window (or bar+24), releases
  LOOP, logs FORCED.
- **v1.151 (~)** — thumbs-up buttons restyled subdued (grayscale).
- **v1.152** — header controls unified to 28 px chips.

## This log's exact era

- **v1.153** — FORCE TRANSITION stays lit until the handover lands (cleared by blend/slam/
  double-drop/safety paths).
- **v1.154** — CLOSE THE NIGHT lit until the set actually closes.
- **v1.155** — shared `.litBtn` style (amber text/border/glow) for LOOP/FORCE/CLOSE.
- **v1.156** — boot fix: favorites rendered before their store existed (TDZ) and killed all
  handler wiring — "the knobs don't respond".
- **v1.157** — B2B hands (per-persona DJ habit vectors: blend/gesture/jam/rewind; guests roll
  wildcards); Camelot JOURNEY planner (3–4 hop announced routes); MIDI CLOCK OUT (24 ppqn,
  drift-corrected, follows live tempo); VINYL NIGHT toggle (wow floor, surface bed, needle drops).
- **v1.158** — tagged ambience: manifest tags (dark/nature/urban/weird) + per-wing preferences
  through per-tag shuffle bags.
- **v1.159** — style pass 2: ACID RIDE (section-arc squelch), WOBBLE MAP (per-bar reese/wub LFO
  rates), SKANK (dub techno offbeat-8th chords with a 16-bar breath), FILTER RIDE (filter house
  8-bar LP arc), SUB DIVE (dnb drop dive) + ~45 in-character expansions; nine enablers now accept
  probabilities.
- **v1.160** — FOLKMEL: order-2 Markov melody model trained offline on ~13,000 notes of
  Nottingham folk tunes; corpus-driven question/answer lead hooks in the melodic styles.
- **v1.161** — low-end & saturation budget: IMC sub shelf 1.5→0.7 dB, unity clip drive, makeup
  1.22→1.15, per-track sat floor 0.9→0.55, bass fader 55%, ears gain a low-band term
  (K-weighting's bass blind spot compensated).
- **v1.162** — the trance ANTHEM's phrases drawn from FOLKMEL (form/lift/cadences hand-held);
  +1 octave, 4 ms attack, hotter.
- **v1.163** — favorites EXPORT/IMPORT (JSON, merge by code).
- **v1.164** — KICK DISCIPLINE: in long blends the low band swaps fast at the midpoint; two
  kicks never share the sub.
- **v1.165** — hat & perc space: hats join the perc FX bus, style-weighted wetness (fxW),
  ACCENT ECHO (sends scale per hit), AUTO-PAN drift on perc voices; dry bypasses repaired.
- **v1.166** — the uplifting-trance supersaw lead removed; the anthem is SUNG by chopped
  vocals (one seeded slice, repitched per note, folded ≤ +15 st).
- **v1.167** — how-it-works readability: split into ~60 short paragraphs.
- **v1.168** — overdrive as drama: parked per-deck DRIVE STAGE (schedulable wet/dry hot shaper);
  drive throw (gesture), drive ride (jam), BURNOUT transition (6%), drive build (hard wing,
  riser replaced by heat); mfxRide diffuses to hard techno/EBM/dark electro/rubber.
- **v1.169** — SECTION EVOLUTION: past bar 16, 8-bar windows draw subtle moves (shaker, doubled
  ghosts, half hats, bass octave; rest-heavy); DJ works aging sections 1.6x harder.
- **v1.170** — CHORD EVOLUTION: parallel lane (inversion, displacement, thinning, pluck,
  brightness, echo double); wizard RIFF and dub SKANK exempt.
- **v1.171** — RADIO EDIT (SINGLE button: any track code as a ~3.5-min standalone WAV); bass
  answer-phrases diffused graph-wide (~28%); FLOOR REQUESTS (the crowd asks, the DJ usually
  listens); FOLKRUN (reels-only corpus table; ~35% of arps become melodic runs).
- **v1.172** — the NIGHT REVIEW: closing the set files a markdown review (stats + house-journalist
  prose).
- **v1.173** — RESUME THE NIGHT: 10-second localStorage snapshots; the start screen offers to
  pick up clock, history, persona, walk and the interrupted track.
- **v1.174** — ambience decode race: parallel decoding, bed starts on the first landed file,
  honest prelude safety (superseded by v1.176's lazy loading).
- **v1.175** — vinyl surface v2 (Poisson dust ticks breathing at 0.55 Hz = one revolution at
  33 rpm, pops with low thumps, near-zero hiss) + the VINYL mixer channel (fader/mute/VU) —
  the one voice the mixer couldn't touch.
- **v1.176** — LITE MODE for iOS (the silent refresh was the OOM jetsam kill): ambience lazy on
  all platforms, bounded LRU caches everywhere, ECO default on constrained devices.
- **v1.177** — short ambience beds loop through a baked equal-power crossfade (seam removed at
  decode).
- **v1.178** — the loop-seam bake extended to every bed (X = dur/4, capped 4 s).
- **v1.179** — start screen opens with the personal introduction (conservatory → rules → AI;
  "royalty-free background dance").
- **v1.180** — start-text trim (sample-libraries sentence removed).
- **v1.181/v1.182** — RESUME button spacing, then moved to its own line.
- **v1.183** — Google tag (gtag.js) added, charset kept in the first KB, build tooling unaffected.
- **v1.184** — iPhone screen-off playback: master piped through a hidden media element on
  iOS (media playback survives lock), Media Session lock-screen card following the live deck,
  audioSession "playback", scheduler lookahead widens to 2.4 s while hidden, clean wake handler.
- **v1.185** — external AI code-review fixes, all verified first: recording tap leak
  (imcOut vs master disconnect), Opus final-chunk loss (short recordings were empty), favorites
  stored-XSS escaped, per-frame canvas reallocation stopped (sizeCv), MIDI clock became a
  due-tick pump driven by the worker tick (background-proof), resume snapshot moved to a real
  timer, segment duration math (x6), section colors completed + fallback, Safari recording
  honesty (.m4a/AAC), REC blocked during renders, dead 16-bit encoder removed.
  *(This patch was overwritten minutes later by a deploy race and re-applied in v1.186.)*
- **v1.186** — v1.185 re-applied + iOS pause fix: pausing the media element now suspends the
  context (iOS glitch-looped the last buffered chunk); lock screen, element and PAUSE button
  all converge.
- **v1.187** — header regrouped: transport | set-level actions | utilities.
- **v1.188** — mobile tap fix: viewport meta (width=1280) + `touch-action: manipulation` on all
  controls (toggles wouldn't switch off — double-tap-zoom arbitration ate the second tap).
- **v1.189** — transport group made visually primary (teal panel, bold PAUSE).
- **v1.190** — BATCH MODE (`?batch=N`, ≤100): N fresh solo tracks (natural arrangements, no DJ),
  rendered via hidden iframes into a user-picked folder with a semicolon manifest of track codes.
- **v1.191** — WAV metadata on every render: RIFF LIST/INFO + embedded ID3v2.3 (title, artist,
  album, genre, BPM, key, track code in COMM, composer in TCOM).
- **v1.192** — composer credit wording: "The Endless Set by Jeroen van Zutphen".
- **v1.193** — batch diagnostics: children announce themselves and forward every error to the
  DJ log; 15-second fail-fast with the file:// explanation.
- **v1.194** — batch children skip the visual loop; zero-size canvas guards (hidden iframes threw
  on drawImage and aborted otherwise-healthy renders).
- **v1.195** — render boot deferred one task: starting mid-script-evaluation hit the MIDI
  constant's temporal dead zone inside tick() and silently killed renders (also affected the
  SINGLE button since v1.185).
- **v1.196** — background-tab render speed: the inter-chunk yield moved from setTimeout(0)
  (throttled to 1/min after 5 hidden minutes — the "9-minute track") to a MessageChannel task,
  which browsers never throttle.
- **v1.197** — pause honored on window return: the focus handler resumed a deliberately
  paused context (ghost ambience/vinyl at last gains, VU frozen hot); now only system
  suspensions auto-resume, and stale meter holds flush on return. *(First shipped, then lost
  to a workspace reset; re-applied here.)*
- **v1.198** — the VARIANCE dial (Intensity panel, 0–200%): STYLE MEMORY (recently played
  styles cool down in every walk/jump pick, warming back over 20 min), scaled dwell odds,
  chapter-jump cadence (30 → ~12 min at 200%), blend odds/depth, +2 lifts and key journeys,
  persona rotation and guest odds, wider/quicker energy arc, and NOVELTY-SEEKING CURATION
  (the two-candidate pick sometimes keeps the most-different track instead of the best-scoring
  one). Set-level only: track codes replay identically at any setting; persists through RESUME.
  Measured: same-style repeat rate 44% → 18% at 200%. Below 100% everything inverts — the
  tunnel mode.
- **v1.199** — one hands grid: LIVE JAM rides moved off their off-phrase every-4-bars trigger
  onto the gesture pool's grid (odds doubled to preserve density), plus a collision guard so a
  ride and a gesture never automate the same filter in one bar.
- **v1.200** — hands moved to the PHRASE DOWNBEAT (bar ≡ 0 mod 8) for both gestures and rides:
  moves now begin where the music begins. Bars that open a section are skipped, so a gesture can
  never land on a drop, impact or re-entry.
- **v1.201** — section-opening exclusion dropped: hand moves may start on the first bar of a new
  section as well, so every phrase downbeat is an opportunity.
- **v1.202** — TEMPO WINDOW (Requests panel: two BPM fields + presets). Works on style
  ELIGIBILITY like a night theme — a style qualifies only when its tempo band overlaps the
  window — so a slow window yields genuinely slow music, not fast styles played slowly; the
  commissioned BPM is then clamped to window ∩ style band. Impossible windows fall back to the
  nearest bands (logged) instead of stranding the walk; requests still win; narrowing mid-set
  steers out on the next commission; saved with RESUME. Verified: 84–110 admits 9 styles
  (no dnb), 300 walk picks stayed inside, 60–70 falls back to downtempo.
- **v1.203** — BASS CHAR macro removed (markup, handler, CSS, state field and the renderer's
  override lookup): bass voices come solely from each style's declared pool and the patch
  compositor, as the hard rules intended.
- **v1.204** — THE GROOVE CONTRACT: percussion voice 2 is rewritten as the bass player's partner
  instead of an independent Euclid — ANSWER (reply 2–3 sixteenths after a bass accent), FILL
  (the holes bass and kick leave), LOCK (1–2 hits landing with the bass), PUSH (anticipation
  before a kick anchor); locked bass notes hit ~18% harder. Per-style odds (groove wings .7–.85,
  raster/pop ambient never), overrides a polymetric draw, survives the voice budget, protected
  from the bass-rest edit, seeded and replay-exact. Measured: 78% of groove-wing tracks contract,
  ~3 answers / 1.5 locks / 2.6 fills each, ~80% of responder hits in the bass's holes.
- **v1.205** — FOREGROUND panel (experimental, separate UI block): FOCUS (alternate phrases in a
  groove section drop chords and arp so the contract plays naked), RISK (curation keeps the
  candidate with the stronger contract instead of the tidier one), CONTRAST (one engineered beat
  of silence before every drop; groove sections open on a bare bar), plus a master toggle.
  Playback and selection only — verified that the same track code composes identically with the
  mode on and off.
- **v1.206** — THE GHOST KICK: a second, body-only kick lane (highpassed 90–130 Hz, 20–34% level,
  own KICK 2 mixer channel) giving four-floor styles the low-end syncopation hard law 8 forbids
  the anchor — a push on the sixteenth before a beat, or a hole the groove contract's responder
  didn't claim. Per-style odds (amapiano .6 … zero for raster, wizard techno, ambient and every
  already-broken grid). Verified: 48% of four-floor tracks, 2 hits/bar, 82% carry the push, never
  on an anchor, never on a bass note. Plus FOREGROUND made to bite: FOCUS now strips harmony from
  half of every track's body (47% of eligible bars, was a rare corner case) and pushes the
  responder up 30%; CONTRAST gives two full beats of silence before drops and guts the first half
  of every breakdown (drums out entirely); RISK composes four candidates instead of two and keeps
  the strongest groove.
- **v1.207** — ghost kick voiced louder and lower by ear: level .34–.52 (was .20–.34), highpass
  62–88 Hz (was 90–130), pitch envelope landing near the main kick, slightly longer decay.
- **v1.208** — BUG (mine, v1.205/206): the FOREGROUND gate variables were declared below the drum
  section but read by the hats, so every hat step hit a temporal dead zone; the per-deck catch
  swallowed the throw and skipped everything scheduled after it — hats, percussion, bass, chords
  and arp all silent, whether or not foreground was on. The gates are now computed once at the
  top of `scheduleDeckStep`. Verified by counting scheduled voices: 8 voices sounding with the
  mode off and on.
- **v1.209** — PUMP control (Master bus panel, 0–150%, default 80%): scales how much of each
  style's sidechain depth is actually applied, keeping the per-style character but taming the
  effect (a .32 house duck now floors at .46, the festival gasp at .34); 100% reproduces the old
  behaviour exactly, 0% removes ducking. Shallower settings also recover slightly faster.
  Persisted with RESUME.
- **v1.210** — DJ-hands drive dialled back: the stage shaper drops from tanh(5) to tanh(2.6) and
  every move keeps far more dry signal — drive throw wet .8/dry .3 → .45/.7, drive ride .7/.45 →
  .38/.8, drive build .8/.35 → .5/.65, burnout peak .9/.25 → .55/.55. Measured mid-level gain
  through the blend falls from ~1.9x to ~1.5x: still an audible push into the red, no longer a
  fuzz pedal.
- **v1.211** — THE PHRASE TURNAROUND: the last bar of every 16 (8 in the punchy/drop wings) may
  break the pulse — pull (beat four missing), double (extra kick a sixteenth either side),
  stutter (descending 16th roll across beat four), hold (the bar's kick drops out). Seeded per
  bar, per-style odds (tech house/garage/jersey/footwork .5, hard techno .45 … wizard/psy .12,
  dub techno/hypnotic/ambient/raster none), stands down when the track's own fill or riser marks
  that boundary, and applies to broken grids too (where it reads as a fill). Verified across 7
  styles: fires only at phrase ends, never on a fill boundary, silent in the pulse-sacred styles,
  deterministic per track code.
- **v1.212** — THE BROKEN CUT: a licensed exception to hard law 8. Roughly one track in ten in
  tech house / micro house / rominimal / lo-fi house (4–7% in the harder and hypnotic corners,
  never in trance, psytrance, festival, dub techno or ambient) is written with a syncopating kick
  instead of 0/4/8/12 — same style, same sound world. The validator honours the licence, the
  ghost kick stands down (the track already syncopates), the turnaround switches to broken-grid
  kinds, and the bridge decision now reads the grid from the TRACK rather than the style table,
  so a broken cut after a four-floor one earns its drums-only bridge. Verified rates and replay.
- **v1.213** — defaults changed by request: FOREGROUND and all three sub-switches (FOCUS, RISK,
  CONTRAST) start enabled, and VARIANCE defaults to 200%. State and UI agree from the first bar;
  the master button still toggles everything off from the new default.
- **v1.214** — hover hints on every control: all 21 mixer faders (what each voice actually is,
  including the ghost kick, the vinyl bed and percussion 2's role as the bass's partner), the
  master volume, arc/trim/jam/variance, the whole Live FX and Master bus rack, the nine EQ bands
  and the mute buttons. 34 controls, no range input left unexplained.
- **v1.215** — hover hints completed for buttons and dropdowns (pause, force, close the night,
  rec, how it works, start, request queue, code box, stutter rates), and the three header GROUP
  titles removed: a child without its own tooltip was inheriting them, which is why CLOSE THE
  NIGHT read "set-level actions" and HOW IT WORKS read "utilities" on hover. Audited: every
  interactive control in the markup now carries its own text.
- **v1.217** — two more couplings, extending the groove contract beyond the bass/percussion
  triangle. CHORDS ANSWER THE BASS: a stab colliding with a bass onset steps aside to the nearest
  free sixteenth (60% of eligible tracks, 70% of colliding stabs) — measured, stabs landing on a
  bass note fall from 36% to 17%. THE HATS LEAN: the hat pattern is untouched, but accents follow
  the low end — ×1.2 in a bass hole, ×0.82 on top of a bass note (65% of tracks, verified exactly
  against each bassline). Exempt: the wizard RIFF, the dub SKANK and raster, whose patterns are
  identities rather than conversations.
- **v1.218** — broken cut reined in after listening: only the FOURTH kick may move now. Beats
  one, two and three stay nailed (the old pool could produce [0,5,10], which reads as another
  genre rather than a variation of deep minimal); beat four lands late, early, doubled or is
  dropped. 54% alternate — bar A straight, bar B displaced — so the figure reads across two
  measures. Since the pulse still lands on the floor these tracks report as four-floor and blend
  normally (no drums-only bridge), and the ghost kick keeps half its odds instead of standing
  down. Verified over 230 broken cuts: beats 1–3 anchored in every one.
- **v1.219** — "On the decks": the hardcoded groove row (which also printed wrong ghost numbers,
  30–45 where the engine uses 24–36) is now live per playing track — swing, push, real ghost
  range, and the limp when present (lurch / MPC drag / free timing), refreshed twice a second.
  Song definition gained the mechanisms it predated: harmony plan (+ pedal, phrase lift, gear
  change bar), kick grid incl. BROKEN CUT and its every-2nd-bar figure, ghost kick steps and
  level, the groove contract's answer/lock/fill counts, chord-and-hat couplings, turnaround odds,
  live jam, bass rides (acid ride / wobble map / sub dive), deck rides (filter ride / drive build
  / mfx ride), the anthem, folk-corpus leads, and a signatures row listing riff, skank, flip,
  ghost vox, vox hook, mantra, vocoder, steel pan, music box, Reich phasing, odd cycles, triplet
  grid, trance gate, chord cloud and unison drop riff.
- **v1.220** — chords rebuilt after listening feedback. (1) THE DUB STAB, a ninth engine and the
  one the palette was missing: per note, two widely detuned saws plus a square driving a resonant
  lowpass (Q 3.2–6.6) that snaps open in 8 ms and shuts inside ~0.2 s, with a downward pitch sag
  at the attack; own filter, envelope and component tolerance per note, and 70%/50% heavier dub
  delay and hall sends — the tail is the instrument. Owns dub techno (3 of 5 pool slots),
  borrowed by deep minimal, tech house, hypnotic techno and minimal 909. (2) The ENSEMBLE stops
  being one static filter over a summed chord — the main reason stabs read as "cheap VST". Each
  note now has its own resonant filter pair with a real filter ENVELOPE (fast open, fast close),
  its own amp envelope, its own drive and its own tolerances, and the level law changed from
  1.8/(4·voices) to 1.15/√voices so the drive stays engaged on big chords instead of thinning
  out. Node cost verified: 70 for a 3-note stab, 112 for a 5-note pad (ECO halves it).
- **v1.221** — THE PAD LANE: harmony is now two voices. A second lane draws the sustaining
  engines only (ensemble, felt, rhodes, strings, plucked string, dusty), notes measured in bars,
  slow attack, low dry level, with its own long dark ping-pong (dotted, 62% feedback) and a wet
  hall feed plus a slow filter drift — the tail is the instrument. Notes come from the same
  harmony plan as the stabs (so it cannot clash), voiced wide or full and usually an octave
  lower. Full level in intros/breakdowns/outros/interludes, half under a groove, absent at peaks.
  Per-style: pop ambient .95, ambient techno .9, dub techno .85 … zero across the hard and broken
  wings. Own PAD mixer channel and song-definition row; FOREGROUND focus deliberately leaves it
  playing when the stabs step aside.
- **v1.222** — two ordering bugs found while testing the pad, one mine and one old: the pad bus
  referenced the chord hall before it existed (would have broken deck creation), and — predating
  today — `barNo` was declared inside the bass block but read by the SKANK chord line, so every
  dub-techno skank track threw once per stab and silenced everything scheduled after the chords
  (arp, lead, vocoder, mantra, perc orchestra, the flip) since v1.159. Both fixed; `barNo` now
  sits beside `bar` at the top of the step.
- **v1.223** — pad length compensation: playChord stretches every note x1.25 and pad mode
  stretches again x1.9, so a 2-bar pad chord was ringing 4.6 bars and three chords overlapped
  permanently — the continuous-wash failure of v1.132 rebuilt by accident. Pads now ring 1.15x
  their spacing (a legato overlap) instead of 2.28x.
- **v1.224** — pad wash build-up fixed (reported as "chords and pad feeding back"). Graph traced
  with a connection-recording mock: no illegal cycle exists — the only loops are the intended
  ping-pongs — so it was ACCUMULATION, not feedback. The pad's sends had been tuned as if it
  fired stabs, but it sustains: a delay at 62% regeneration fed continuously settles at 2.6x its
  input, and 0.9 into a 4.5 s convolution hall (whose return feeds the chord bus, already busy
  with the stabs' own sends) compounds it. Now: ping-pong feedback .62 -> .34, delay wet .85 ->
  .42 (2.24x -> 0.64x of source through the wet path), hall send .90 -> .32, plus a 6:1
  compressor at -22 dB across the whole pad lane as a hard backstop.
- **v1.225** — the drone got its own DRONE mixer channel (fader, mute/solo, VU) and a song-
  definition row; it had been riding the AMBIENT fader and metering into the ambience channel
  despite being a bass-register voice. Now independent of the ambience bed and of the pad lane.
- **v1.226** — the ghost kick became a **LOW TOM**. Same lane, same placement (1–3 hits per bar
  read off the groove contract, the push before an anchor, holes the responder did not claim,
  same per-style odds, still halved on broken cuts) — but a pitched voice instead of a second
  kick: the track's own root folded into the 82–164 Hz floor-tom register (±1.5% detune), a sine
  fundamental with a quiet fifth above it for skin, both struck 22% sharp, settling in 75 ms and
  sagging a whole tone across a 460 ms decay, plus a bandpass noise mallet. Ringing above the sub
  and carrying the root, it answers the kick rather than doubling it. Channel `kick2` renamed
  `tom`, mixer row KICK 2 → LOW TOM (default 80%), song definition and composer log report the
  tuning in Hz. Verified: 622 toms across 12 styles, all tuned to the track root, all in register.
- **v1.227** — **THE FIELD and THE CUE**, taken from a study of a different generative system
  (Bacara Studio, whose sequencers couple by reading each other's published output rather than by
  one style writing all three).
  *The field*: every voice now publishes its result into one structure — kick, bass (with
  velocity), percussion, chord, plus a derived ACCENT lane — and all five couplings read it
  instead of privately rebuilding sets from `bass`/`kick`/`prc2Pat`. Behaviour-preserving by
  design: 640 tracks checked, 0 inconsistencies, coupling rates unchanged (contract 72%, tom 42%,
  hat lean 62%, chords answer 23%). The point is the next coupling costs what the second did.
  *The cue*: section evolution and chord evolution were two lanes on two different clocks, each
  privately rolling dice — four unrelated things could land in one bar by coincidence, and the
  one thing a band actually does (everybody answering the same moment) could not happen at all.
  Now ONE cue is drawn per 8-bar window and every lane answers it in its own idiom: LIFT, DRIVE,
  TURN, STRIP, OPEN, FLOAT, and REST three times in ten. All ten original moves survive; what
  changed is that they have a shared cause. Verified behaviourally over 40 windows: strip/open/
  float silence the low tom AND thin the hats AND rest the stabs together; lift/drive raise perc
  density from 7.0 to 15.6 events per bar while the bass jumps an octave.
  Also adopted from the same study: **cross-version seed stability is no longer a design
  constraint**. Track codes still replay exactly within a build, but changes are now written the
  way the music wants them rather than in a way that preserves the old `r()` draw order.
- **v1.228** — arrangement panel completeness (reported: "a song started with chords although the
  arrangement grid gave no chord activity at the start"). The grid was not wrong about the CHORD
  track -- it had no lane for the **PAD**, which does not follow the chord mask and is loudest
  exactly where the stabs are silent (full level in intros, breakdowns and outros, .55 under a
  groove). 37% of tracks carry a pad; every one of them opens on an intro or prelude where it
  plays at full level, and 11% of them have no stabs at all, so no chord lane was drawn
  whatsoever. Added a PAD lane running opposite to CHORDS, and a LOW TOM lane (rides the kick
  mask). Verified headless by recording the canvas draw calls: tech house, intro, chord mask 0 at
  bar 0 -- CHORDS dark, PAD lit.
- **v1.229** — the pad made **kamerbreed**. Every chord engine places its notes from a fixed pan
  table; in pad mode those tables are now stretched 1.9x, so a four-note pad sits at roughly
  +/-0.6 to +/-0.95 instead of +/-0.3, and the widening reaches all seven pad engines rather than
  only the ensemble (which additionally gives each NOTE its own place in the room, lowest voice
  centred). On top of that the pad's dry path runs a mid/side widener: side lifted 1.75x and
  breathed by a 48-second LFO between about 1.4x and 2.1x, with the side signal highpassed at
  220 Hz so the octave-down root stays mono-centred -- a pad that collapses on a phone speaker is
  not wide, it is broken. Dry level compensated .34 -> .40 for the decode headroom. Measured pan
  spread (standard deviation) stab vs pad: rhodes .381 -> .723, strings .335 -> .637, ensemble
  .536 -> .671, felt/dusty .224 -> .425. No new graph cycles.
- **v1.230** — the thumbs-up stays lit (reported). A like was fire-and-forget: the button looked
  the same before and after, so nothing on screen told you whether the playing track was already
  in the crate. The buttons now read their state from the favorites list itself rather than from
  the click, so the light follows each deck through track changes, comes back on when a favorite
  is replayed, and survives a reload. A lit button un-likes (and clears the history star).
  Verified headless with a class-recording DOM mock across seven states.
- **v1.231** — the pad lane still missing on some tracks (reported). v1.228 was an incomplete fix:
  two MORE sustained-harmony voices ignore the chord mask and had no lane of their own. **GRAIN**
  (the granular pad built from the ambience buffer -- 18% of tracks, up to 70% of hypnotic techno,
  60% of pop ambient, 55% of dub techno; room sections only) and **CLOUD** (the pop-ambient chord
  fog: a 3.5-bar swell re-fired every second bar, in every section, no mask at all). 9% of all
  tracks were playing a sustained pad voice with no pad lane drawn anywhere -- typically a
  minimal-909-style track that draws a grain pad but no pad. Both now have lanes. Verified by
  recording the canvas draw calls: a minimal 909 intro with no PAD lane now shows GRAIN lit at
  bar 0 while CHORDS sits dark. Still lane-less, for a later pass: the vocal layers.
- **v1.232** — arrangement completeness, third pass: the vocal layers. The engine uses a voice in
  eight ways and the panel drew two of them. Added **VOX** (the melodic layers: ghost vocals, the
  hook, the anthem sung by chops, the mantra, the vocoder -- one lane, since they are largely
  alternatives to each other and the question the panel answers is "is a voice sounding here")
  and **SHOTS** (the one-shots: lit on section entries, dim every 8th bar -- probabilistic, so the
  lane marks opportunities). Micro-house vocal DEBRIS folded into CHOP, which is what it is.
  Because the vocal sample loads asynchronously these lanes depend on the deck, so
  `buildArrangement` now takes it and the arrangement cache carries whether a sample is attached
  -- otherwise the panel would have been drawn before the voice arrived and never redrawn.
  Verified across all six routines plus the late-attach case.
- **v1.233** — bridges: two documentation gaps and one real bug. "How it works" now states that a
  bridge answers AWKWARDNESS and never distance (above a 14 BPM gap the slam or the ride-down
  pre-empts it), and that a bridge is deliberately kept out of the set history, the setlist export
  and the .cue sheet -- it is a transition, not a record. The bug: the bridge's dub siren (bar 10,
  55%) drew from `Math.random()` instead of the seeded per-bar source, making it the only event in
  a bridge that would not reproduce on an offline render. Now seeded like everything else.
- **v1.234** — the modular RATCHET seeded, closing the last event-level use of `Math.random()` in
  the audio path. The 2-3x retrigger burst and its length now draw from the per-bar seeded source,
  so a modular track renders exactly as it played. Verified: 96 bars of a psytrance modular track
  built an identical 20,045 audio nodes across two passes. The remaining `Math.random()` calls are
  texture (noise buffers, vinyl crackle, per-hit pan jitter, LFO phases, sample picks) -- they vary
  the grain, not the events, which is the intended analog tolerance.
- **v1.235** — the pad's "wide" voicing given a THIRD (requested). It was root + fifth + octave:
  no third, so no major and no minor -- half of all pads carried no tonality and floated under the
  track instead of belonging to it. Now a close triad, root + third + fifth, with the third
  following the track's own quality (major on the styles that pivot to the relative major, so it
  can never fight the stabs), plus the ninth (root+2) as colour on minor tracks, drawn at 45%.
  Measured over 1,477 pad tracks: 51% triad, of which 47% [0,3,7], 40% [0,2,3,7] minor add9 and
  13% [0,4,7]; every track's third matches its quality and no bare 1-5-8 survives anywhere.
- **v1.236** — ROOTLESS VOICINGS (requested). The bass already states the root, so the chord does
  not have to: on 44% of tracks with stabs the root is dropped and the NINTH takes its place as
  the lowest note, turning a plain m7 into the rootless m9 house and jazz players actually voice.
  Conditional, because it is only free when something else holds the root: the track must have a
  bass, and in any section where the bass RESTS the chord reverts to its rooted form. Modal
  identities are exempt (sus2/sus4, the phrygian b2, the gqom tritone) and so is the RIFF -- a
  hook states its root. The pad follows on its full-chord voicing and keeps its root on the close
  triad. Measured: with the bass playing, 92% of chords put the 9th at the bottom (rootless m9 32%,
  [2,3,7,12] 19%, [2,3,7] 17%, rootless maj9 6%); with the bass resting, 0%.
- **v1.237** — chord/pad overload on chillwave (reported: an intermittent sharp, feedback-like
  sound on both channels). Three instances of the same mistake -- machinery sized for stabs being
  fed a sustained source. Chillwave and hypnagogic techno declare `chdMode:"pad"`, so their STABS
  ring 2.4x their written length and overlap continuously. (1) The group filter's resonance
  breathes up to Q 2.0 with the per-track sweep; a stab excites that peak and leaves, a sustained
  chord sits in it -- hence an edge that came and went on the sweep's ~20 s cycle. Sustained chord
  voices now take half the resonance. (2) The reverb send was never halved for pad mode the way
  the delay send already was, so sustained voices drove the 4.5 s hall at full stab level. Now
  matched. (3) The chord group had no compressor at all, though the pad lane got one in v1.224 for
  exactly this exposure; added at -20 dB, 5:1. Plus the chord CLOUD, which fired a 3.5-bar swell
  every 2 bars and so was always two deep: on styles whose stabs already sustain it now comes
  every 4 bars, shorter and quieter. Worst-case overlapping sustained voices on the chord bus fell
  from 7 to 4 over a 40-track chillwave sweep; no new graph cycles.
- **v1.238** — sampled hi-hats never had a choke group (reported on deep minimal with the "Analog
  Percussion" kit: one continuous, overdriven, too-loud hat). A kit loads ONE file per role, so
  every hat hit is the same one-shot retriggered; that kit's hat files run up to 0.74 s, and on
  sixteenths at 126 BPM (0.119 s) six identical copies overlapped permanently -- the same waveform
  summing with itself, which is both a continuous tone and about six times the level. The synth
  hat pair has had a 909 choke since the beginning, but its handle is set inside the synth
  callback, which "replace" mode skips, so the sampled pair was never choked. A sampled hat now
  kills whatever hat is ringing (8 ms release, stopped 60 ms later) and the hard cap for hats came
  down from 2 s to 1 s. Measured on a full sixteenth pattern with the 0.74 s hat: simultaneous
  copies 6 -> 2.
- **v1.239** — clicking a saved favorite appeared to do nothing (reported). Two causes. The
  design: an explicit pick truncated the playing track to bar+40, so up to 76 seconds passed
  before anything was audible. A pick is a request, so favorites and pasted codes now bring the
  handover forward to bar+16 (~30 s) and the DJ log states the wait in bars and seconds. The
  defect: the handler had `if(spec){...}` with no else, so a favorite whose code this build cannot
  read failed in complete silence -- no log, no pill. It now says so and flashes the row red,
  while a successful click flashes it in the accent colour, acknowledging the click at the row
  rather than only in a panel that may not be on screen. Codes round-trip cleanly over 1,500
  freshly composed tracks, so unreadable entries can only come from older saved data.
- **v1.240** — **THE BOOTH**: the controls that steer the set were scattered across four places
  (the header, the commission panel on the left, and five separate right-column panels), so
  setting up a night meant crossing the page. The right column is now one booth in four groups,
  ordered by the time-scale you operate on: WHAT PLAYS NEXT (theme, tempo window, request, set
  arc, variance, track code), HOW IT PLAYS (force transition, jam, loop, close the night, the four
  live-FX sweeps and the stutter gate, live trim, jam rate, foreground), HOW IT SOUNDS (vinyl,
  pump, saturate, compress, EQ) and a folded SESSION block (record, render, MIDI, clock, eco). The
  24-fader channel mixer folds away too; both folds remember their state. The header is now a
  status bar: pause, master level, the set clock, HOW IT WORKS. Purely a move -- every block
  relocated verbatim, ids diffed against the previous build: 124 before, 124 after, none missing,
  none added, all 24 faders and 23 VU meters intact.
- **v1.241** — compact meter strip in the mixer's summary line: 23 hairline bars, one per channel,
  visible whether the mixer is open or folded. Driven from the same per-channel peak the full VU
  meters use, so no second analyser and no extra cost; each bar names its channel on hover.
- **v1.242** — the DJ HANDS strip moved into the booth (reported missing). It had always lived in
  the middle column under the decks, which was fine while the buttons that fire it lived in the
  header; after v1.240 put force transition, jam, loop and close the night in the booth, the cause
  sat three panels away from the effect. It now sits in HOW IT PLAYS directly under those buttons.
  Pills are now inserted newest-first, since a narrow box with hidden overflow clips the far end
  and the newest action is the one that matters, and the trim drops the oldest rather than the
  leftmost. The how-it-works line claiming the strip sits "under the transport" was already
  inaccurate and is now correct.
- **v1.243** — the chord/pad feedback again (reported still happening after v1.237). That fix tamed
  the slow per-bar filter sweep and left the HAND gestures alone -- and those are the intermittent
  ones. The live jam was setting a fixed chord-bus Q of 4.5 for the WAH, Q 7 for the RESONANCE
  SCREAM and delay regeneration of 0.92 for the ECHO RIDE, all sized for a track that fires stabs.
  Fed a continuously sounding source, 0.92 regeneration settles at 12.5x its input -- that is not
  a dub tail, it is a howl -- and a high-Q peak swept across a sustained chord rings instead of
  pinging. New `sustainLoad(tr)` scores how much continuously sounding harmonic material a track
  carries (stabs in pad mode, pad lane, chord cloud, grain pad, drone) and every resonance and
  regeneration ride is scaled by it. Chillwave: wah Q 4.5 -> 2.9, echo regeneration 0.92 -> 0.69
  (tail 12.5x -> 3.3x), scream Q 7.0 -> 4.0. Pop ambient goes further still. Stab styles -- raster,
  psytrance, hard techno, rave hardcore, jersey club -- are untouched at Q 4.4-4.5 and 0.91.
- **v1.244** — the turntables stand still when the set is paused (requested). The `.spin` class was
  added when a deck took a track and never removed, so the discs turned through a pause, through a
  suspended context and through the silent hold of a rewind spinback. A disc now turns only while
  its deck is actually sounding. The marker freezes WHERE IT IS (the animation is paused, not
  removed, so it does not snap back to twelve o'clock), and the update runs above uiLoop's paused
  guard -- putting it below, in the deck loop, meant it never ran in the one state it was for.
  Also fired from the pause button and the media-element pause, so the lock screen stops them too.
- **v1.245** — handover countdown on the decks (requested): the waiting deck now shows the incoming
  track's name and how long until it opens up, in bars and in mm:ss. Three doors resolved
  separately -- a normal blend starts when the outgoing has blendLenFor() bars left, a DOUBLE DROP
  8 bars from the end, a SLAM at the end on the spin-down -- with the last two labelled, since
  zero means something different for each. Hidden when nothing is queued, during the transition,
  and on a deck that is already playing.
- **v1.246** — documentation correction found while measuring the hand rate: "roughly half of all
  blends get a treatment beyond the crossfade" is wrong; sampling the actual roll over 4,000 pairs
  gives 69.7%. Text corrected, and the full measured rates recorded in the system reference.
- **v1.247** — a late ambience bed fades in over one second (requested). The bed loads lazily, so on
  the first track of a set it lands after the music has started; its level was only written on the
  next bar boundary and then with a 0.8 s time constant, so it could sit silent for a full bar and
  then creep up over another two. It now ramps in linearly over exactly one second from the moment
  the buffer arrives, when the deck is already running. If the buffer lands before playback starts,
  nothing changes -- the bed still comes up with the music.
- **v1.248** — DJ HANDS strip moved back under the decks (requested), reverting the v1.242 move into
  the booth. The moves it reports happen to the decks, and that is where the eye already is.
  Original geometry restored; the newest-first pill order introduced in v1.242 is kept.
- **v1.249** — the opening ambience bed also fades in over one second (requested). v1.247 handled a
  bed landing mid-track; a bed that arrives before playback was still left to the 0.8 s time
  constant, a ~2.4 s creep. Every later bed can afford that because it arrives under a crossfade,
  but the first one is what the night opens on. The first bed of a set now gets the same defined
  one-second ramp; later beds are unchanged, and a bed that already faded in on arrival is not
  re-faded from zero on the next bar.
- **v1.250** — third pass at the chord/pad "feedback". This time the hall was instrumented rather
  than reasoned about: every gain node feeding `cRvIn` recorded with its peak value across six
  sustain-heavy styles. Every voice reaches the shared 4.5 s hall through a send of .25-.6 -- except
  the GRAIN PAD, wired straight in at UNITY, and not as one voice but as seven overlapping grains
  per bar at bandpass Q 14, sustained through a whole room section, on 55-70% of ambient, dub and
  hypnotic tracks. Narrow-band energy accumulating in a long hall is exactly what reads as a sharp
  ring. Now sent at .25 like everything else, Q lowered to 9.
- **v1.251** — the 909 handclap no longer lands on the kick (reported). Its generator cleared the
  resident clap's backbeat but never looked at the kick, and since the pattern is fixed for the
  whole track a collision repeated in every bar for four minutes -- two voices welded into one
  thickened drum. Measured over 4,000 tracks: 32% of handclap tracks had at least one hit on a
  kick. Colliding hits now step aside to the nearest free sixteenth, the same move the stabs make
  around the bass; 0 of 1,447 hits collide now and no handclap tracks were lost. The resident clap
  is untouched: it never doubled a kick beyond the backbeat, which is the genre.
- **v1.252** — percussion 1 made percussive (reported: "loops the same sound, sounds like a synth").
  It was a square oscillator at one fixed pitch through a fixed bandpass with a fixed decay and no
  transient -- two identical pitches per track alternating by step parity on a polymetric loop,
  which is a one-note synth ostinato, and Q up to 9 made it a tone rather than a knock. Pitch,
  filter centre, resonance and decay are now drawn per HIT, the body knocks down 6% over 45 ms as
  a struck object does, and a short band-limited noise STICK sits above it so the ear hears
  something being hit. Seeded from the schedule time, so renders still match the set.
- **v1.253** — MUTE ALL button beside UNMUTE ALL (requested): mutes every channel at once and clears
  any solo. Both buttons now stop their click from also toggling the mixer fold, which they have
  been doing since v1.240 put them inside the summary line. And energy readouts are rounded:
  energy is continuous (the arc meanders, the live trim adds to it), so it was reaching the screen
  as 3.7800000000000002 and 6.390000000000001. Now two decimals everywhere it is displayed --
  song definition, deck section line, commission panel, both logs and the night review.
- **v1.254** — the fill snare roll varies (reported as always the same corny snare). The character was
  already drawn fresh per fill, but the voice had no per-HIT variation, so every hit in a roll was
  bit-identical. Added: tune, decay, snap and noise-colour jitter per hit, seeded from the schedule
  time (pitch spread 4.9%, highpass 11.7% across eight hits that were previously identical -- this
  improves the ordinary 909 snare as well); and a roll CONTOUR, pitch rising and ring shortening as
  it accelerates, with the closing flam tightest of all. Fill mode pool gained "crack".
- **v1.255** — MUTE ALL was pushing the mixer's summary line out of its panel (reported). The row
  held the title, the 23-bar meter strip and two buttons in a 280 px column with no wrapping. The
  strip now takes its own full-width line under the title and buttons, and its bars went from 3 px
  to 2 px; `margin-left:auto` applies only to the first button, so the pair sits together.
- **v1.256** — per-channel SOLO button in the mixer (reported missing). Solo existed but only as a
  double-click on the row's M button -- a control nobody finds. Every fader row now has an M and an
  S, sharing the same state as the pattern-grid labels, with the non-soloed rows dimmed. The
  double-click still works. Row geometry tightened so the second button fits the 280 px column.
- **v1.257** — fourth pass at the chord/pad feedback, this time from a measurement. Every cycle in
  the live graph was enumerated with its loop gain AND its round-trip time, then ranked by how long
  it RINGS. Loop gain alone is meaningless: the Karplus-Strong string runs at 0.93 and dies in
  milliseconds because its loop is 1/f0 long. Ranked properly, the chord dub delay stood out --
  round trip 180/BPM, so at 100 BPM its 0.46 feedback rings for SIXTEEN SECONDS, the pad's for
  nine and a half. That is the dub haze it was designed as when fed stabs, and a pile-up when fed a
  sustained voice: everything from the last sixteen seconds is still circulating, so the harmony
  you have left behind sums into the harmony that replaced it. Both harmonic delays are now solved
  backwards from a target ring time scaled by the track's sustain load: hard techno and psytrance
  keep 14.8 s, tech house 11.9, chillwave 6.7, pop ambient 4.7. Dub throws untouched.
- **v1.258** — MUTE ALL toggles (requested): clicking it on a silent desk brings everything back, and
  the button relabels to ALL BACK and lights while the desk is muted. A partial mute completes
  rather than undoes, and an active solo counts as not-all-off. UNMUTE ALL stays as the
  unconditional clear.
- **v1.259** — the FLOOR is on screen again: a small crowd readout in the header, value plus a bar
  across the model's real 15-99 range. It goes grey under 44 and pink over 86, the two thresholds
  at which the floor starts making requests, and the tooltip carries the night's peak. The crowd
  model has driven the arc, the floor requests and the night review all along without ever being
  visible.
- **v1.260** — the dance floor is back: a stylised animated crowd under the hands strip. The number
  of dancers follows the crowd model (5 in an empty room, 32 in a full one), how hard they move
  follows the section's energy -- including hands going up once it is working -- and they move ON
  THE BEAT, pulsed from the live deck's step stream rather than a wall clock so they stay locked
  through tempo ramps. About one dancer in four is on the offbeat. Each dancer's position, size and
  character is seeded, so the room is stable rather than reshuffling every frame.
- **v1.261** — the floor moved to the left column, under Active commission: the DJ's plan, then the
  room's reaction to it. Narrower canvas, same headcount, so the dancers stand closer together.
- **v1.262** — the floor got three gaits (requested). Below energy 5 people WALK: a fixed direction
  and pace per dancer, an alternating stride, the bounce damped to a quarter -- a quiet section
  reads as people crossing the room. Above 7.2 they JUMP, launching on their own beat and landing
  by the next, feet and arms following, with participation ramping from none at energy 7 to 19 of
  24 at full. The offbeat quarter of the room jumps on the offbeat, so it never pulses as one block.
- **v1.263** — twice as many people on the floor (requested): 10 in an empty room rising to 64 at a
  roaring one, from 5 and 32. In the 290 px column that is ~4.5 px per person at full, so they
  overlap; the depth variation carries the legibility.
- **v1.264** — VIEW MODES (requested): FULL (everything, the default), QUIET (the working view: no
  logs, no dance floor, none of the eleven explanatory paragraphs -- 20 blocks) and COMPACT (the
  phone view: decks, what is next, level and live controls -- 4 blocks, one column, capped at
  640 px). One ordinal attribute per block rather than three mode lists, chosen mode persisted.
  Hiding also stops the drawing: the spectrum, pattern grid, arrangement, song definition and floor
  are skipped rather than painted into a hidden box, so compact costs the meters alone per frame.
  Switching drops the arrangement and grid caches, which are keyed partly on canvas width.
- **v1.265** — compact swaps the master VU for HOW IT SOUNDS (requested): on a phone the meter is
  something you look at, while master level, pump, drive, compression and the EQ are things you
  reach for. Compact is now decks, Active commission, How it plays, How it sounds.
- **v1.266** — requests reach the compact view. What plays next now survives into compact but carries
  only its REQUEST row -- theme, tempo window, set arc, variance and the code box are tagged out,
  since the view tag works on rows as well as panels. Requested commissions comes with it, because a
  request row with no queue beside it is requesting blind. Compact is now six blocks.
- **v1.267** — the dance floor moved below Requested commissions, so On the decks / Active commission
  / Requested commissions sit together in every view; they describe one thing (playing, commissioned,
  queued) and the floor was splitting them. And What plays next now carries all six of its controls
  in compact too, not just the request row.
- **v1.268** — ECO moved from the folded Session block to HOW IT SOUNDS. Session is quiet-and-full
  only, so ECO was absent from the compact view -- the phone view, where halving the voice cost is
  most likely to be needed. It is also not a session utility like REC and RENDER: those are
  deliberate one-off actions, ECO answers a machine that is struggling.
- **v1.269** — the dance floor stopped teleporting (reported). Walking was computed from absolute
  time, `bx + NOW()*speed`, which only holds while the speed is constant -- and the speed scales
  with the energy, so every section boundary multiplied a several-hundred-second clock by a new
  number and relocated the whole room. Position is now integrated per frame, so dancers stop where
  they are and resume from there; positions are held as fractions of the width, so a resize or a
  view switch does not move them either. Displacement at an energy boundary: 1.9 px across four
  dancers, all of it sway rather than position.
- **v1.270** — ECO now lights the same way VINYL does (reported as unclear and inconsistent). It was
  setting an inline text colour from the click handler only, so it read as a faint tint next to
  VINYL's full lit treatment; AUTO-ECO had to repeat the line by hand, and LITE mode on mobile --
  which enables ECO at boot -- never lit it at all, so an active mode looked off. The class is set
  inside `setEco`, so every route through the flag shows the same thing.
- **v1.271** — eco actually stops the convolution (reported: an iPad 6 struggling). Measurement first:
  eco was saving only 4-25% of per-bar node creation, and the standing graph is 295 nodes before a
  note plays -- seven of them ConvolverNodes. Eco had been MUTING the chord hall (4.5 s stereo, per
  deck) and the percussion room (1.6 s, per deck), which does not stop a convolver from convolving.
  Their inputs are now disconnected: audibly identical, since both were already at zero, and the
  work stops. The master hall is unhooked whenever the REVERB slider is at zero. Five of seven
  convolvers go quiet; the two rumble tails stay because eco does not mute them. Also in eco: the
  pad's mid/side widener is bypassed, the per-note chord drive drops its 2x oversampling, and the
  23 channel meters read at a third of the frame rate.
- **v1.272** — the chord dub delay was never tempo-synced, which is why v1.257 only half-worked. It is
  built once inside `mkDeck` from the tempo of that moment and never moved again, so a deck built
  during a 92 BPM opener kept a 1.96 s round trip all night. v1.257 then solved the feedback from an
  ASSUMED round trip of 2*(60/bpm*1.5) -- right only at the deck's birth tempo. At 140 BPM it assumed
  1.29 s, set a feedback for an 11 s ring and got 17 s, so the faster the night ran relative to its
  opening the further the correction drifted. The delay now glides to each incoming track's own tempo
  and the feedback is solved from the delay time that is actually in the node.
- **v1.273** — ECO needed two clicks on iPad (reported). LITE mode turns eco on while the page is
  still evaluating, setting the flag directly rather than through `setEco` -- so v1.271's fix, which
  put the lighting inside `setEco`, never ran for that route. The iPad booted with eco ON and the
  button dark, so the first press turned eco OFF and looked like nothing, and the second turned it
  back on and lit it. The button is now reconciled with the flag once the document is up.
  Reproduced and verified with a spoofed iPad user agent.
- **v1.274** — iPad refreshed into FULL while the menu showed COMPACT. Two things remember the view
  and they disagreed: our localStorage entry and Safari's own form-control restoration. With storage
  unavailable (strict privacy settings, or a file:// page) we fell back to full while Safari
  independently put the select back to compact. Now: `autocomplete="off"` so the browser does not
  guess, the boot reads the control BEFORE overwriting it and resolves stored value -> restored
  control -> full, and a `pageshow` handler re-asserts our mode after a bfcache restore. A
  storage-blocked device now still honours the last view you chose.
- **v1.275** — a watchdog on the chord and pad meters, because six rounds of reasoning about the graph
  have each fixed something real without ending the report. When either meter sits pinned for a
  quarter of a second it writes one line to the DJ log -- both peaks, style, tempo, section, bar,
  sustain load, both delay round trips with feedback and ring time, chord engine and mode, pad
  engine, cloud/grain presence, the active cue, and the TRACK CODE. One line per 20 s, silent at
  normal levels. Paste the line back and the exact track can be recomposed and taken apart here.
- **v1.276** — phase 1 of the external code review. (1) The 3-band isolator used single 2nd-order
  crossovers, which cancel at their corner: every deck had a permanent notch at 200 Hz and 2.5 kHz.
  Now 4th-order Linkwitz-Riley, which sums flat. (2) `fx.fb` was an orphan gain, never reassigned to
  the ping-pong's feedback, so the echo ride -- and the sustain taming added to it in v1.243 -- was
  automating a node connected to nothing. (3) B-to-A handovers started the incoming deck a sixteenth
  late (117 ms at 128 BPM) for the whole blend, on half of all transitions; tick() now runs a second
  pass for decks that start mid-step. (4) The WaivOps clap, snare and perc tables are 89/92/97%
  patterns on the kick grid -- a kick layer captured into those stems -- so draws landing on three of
  the four anchors are now rejected: clap 11% -> 0%, snare 10% -> 0%, perc 25% -> 5%. (5) The "house"
  corpus family never existed, so every house genre fell through to the 909 tables and lost clap,
  snare and perc entirely; families now fall back per ROLE. (6) A constant velocity column reads as
  missing. (7) Karplus-Strong cannot play in tune inside a feedback cycle (delayTime clamps to one
  render quantum) -- disabled and substituted. (8) tick() was overwriting the chord delay's tempo
  sync forty times a second, which is why v1.257 and v1.272 kept half-holding. (9) Clock worker
  onerror + liveness fallback, and try/finally on the closer commission: two silent-death paths.
  (10) The custom dropdown's label sync is exposed, finishing the v1.274 fix.

- **v1.277** — phase 2 of the external code review: the composer's harmony, corrected in three
  moves. (1) `SCALE` was bound before the relative-major pivot was decided, so on a pivoted track
  every scale-driven writer -- Markov bass, folkrun arp, lead, boxMel, anthem -- kept walking the
  MINOR offsets under a major tonic. `SCALE` is now derived after `isMaj`, and a style's own
  `voicings` pool is reconciled with it: whatever third the mode carries, the chord takes. That was
  audible in four named places -- soul house played minor chords on a relative-major root and
  printed "C maj"; downtempo printed "A min" over A-major chords, a three-position Camelot error
  for anyone matching keys off the manifest; braindance drew the default minor pool against a
  mixolydian scale, a cross-relation on every bass third; filter house inherited `qual:'major'`
  onto a dorian scale through a blend. The printed key is now derived from what is played rather
  than from the flag, and the track carries `pivot` separately so the mixer still knows. Voicings
  with no third at all -- sus, the phrygian b2, the gqom tritone -- are identities and are left
  exactly as they were. Measured over 6,000 tracks: chord-vs-scale disagreement 0%, printed-key
  disagreement 0%. (2) Harmony plans are now built ON the style's scale instead of from fixed
  aeolian pools. Twenty-three of the fifty-three styles are dorian, whose natural sixth makes the
  old pools' bVI major a note that is not in the mode; a degree is now a candidate only if its
  root, third and fifth are all in `SCALE`, and its quality is whatever that stacking gives. Empty
  pools fall back to one chord. The minor-cadence raised V stays licensed. The phrase-end lift only
  appears where the mode really gives a major IV. And the bass is RE-QUANTISED under each plan
  chord rather than shifted in parallel: 12.3% of transposed notes were landing outside the key --
  the Markov walk's minor third on top of a major III, VI or VII -- and now none do, while the
  tonic-chord bars, which are most bars, are bit-identical. (3) The genre invariants (four-floor
  kick grid, bass off the one, open-hat spacing) ran at the very END of composition, so the
  hand-clap avoidance, `kickSet`, the FIELD, the groove contract, the low tom, the stab answer and
  the hat lean had all been derived from a kick that was then straightened out from under them --
  and the field exported on the track described a grid that no longer played. The kick and open-hat
  laws now run the moment their writers finish, the bass law the moment the bass writer finishes,
  both before anything reads them. `blendStyles` also takes `kicks` and `fourFloor` from the same
  side (they are one decision) and the bass MODEL pool from the dominant side, which is what hard
  rule 3 requires. Verified: exported field matches the played kick on 6,000 tracks and on 800
  two-style blends, 0 grid violations, 0 non-diatonic plan degrees.
- **v1.278** — phase 3 of the external code review: the mix window, then the gain staging.
  (1) **The blend did not fit inside the record it was mixing out of.** Commissioning began at a
  fixed 36 bars remaining while `blendLenFor` could ask for up to 48, and composing a track takes
  about two seconds of wall clock, so by the time the successor existed there were fewer bars left
  than the crossfade wanted. Measured over a simulated 150,000-tick set per persona: **18 of 20,
  17 of 21 and 20 of 23 blends** were ending through the emergency "outgoing ran out" path rather
  than the fade — on every persona, not just the patient one. The commission window is now sized
  from `blendCapFor(tr)+8`, the blend length is clamped to what is actually left, and the same
  maths drives `handoverBar`. Now **0 of 21, 0 of 22 and 0 of 22**. The two short pieces also get
  their manifests honoured: the 56-bar drums-only bridge declares mixOut [24,56] and had been
  handed over as early as bar 12, never holding the floor alone; the 52-bar beatless interlude now
  declares a floor at its re-entry section (bar 40) and had been getting the next record's kick at
  bar 19, through the middle of the silence that is the whole point of it. Both are now exact.
  `blendStyles` unchanged here; the emergency path itself also parks the tape delay, which used to
  leave a deck smeared for the rest of the record if a bassSwap or spin-down was caught mid-move.
  (2) **The gain staging is written down instead of tuned by patch.** A Web Audio
  DynamicsCompressor silently applies `pow(1/fullRangeGain, 0.6)` of make-up; nothing in the API
  mentions it and nothing can turn it off. Three of them sit in series (per-deck SP-303 glue,
  master character, IMC finisher), adding **16.6 dB at the defaults that no line of this file asks
  for** — and because each fed the next, three gentle stages behaved as one 2.4:1 limiter across
  the entire dynamic range. 40 dB of input arrived as 16.6 dB of output; quiet passages were
  lifted by up to 18 dB, so every intro, breakdown, interlude and closing fade was pushed back
  toward the peaks. The peaks, above 0 dBFS by then, met an output clip whose curve was written
  over [-1,+1] and reaches only 0.9404 — a WaveShaper clamps anything outside its domain, so they
  were not soft-clipped but flat-topped, with 4x oversampling paying for it. Fixed as one model:
  each compressor's hidden make-up cancelled by a computed post-gain (`compMakeup`/`trueUp`), one
  written auto make-up on the character compressor (the reduction it takes at the nominal
  -14 dBFS operating level plus a deliberate 2 dB "denser reads louder" tilt, which makes the
  COMPRESSION slider near loudness-neutral end to end instead of a hidden 9 dB boost at 50%), one
  written +9.3 dB output make-up before the transformer, and a clip curve written over a ±4 domain
  so the guard has 12 dB of headroom to be soft in. Loud material is unchanged within ~1 dB at
  every COMPRESSION setting; quiet material sits 3–5 dB lower, which is the dynamic range the
  arrangements were already writing; the chain's effective ratio falls from 2.41:1 to 1.76:1.
  (3) **The ≈LUFS meter was reading the mono downmix.** An AnalyserNode gives 0.5*(L+R); BS.1770
  wants the per-channel mean-square sum — a 3 dB under-read on centred material and close to 6 dB
  on wide material, so the auto-trim "ears" heard the kamerbreed pad, the ping-pong delays and the
  widened chord ensemble as QUIET and pushed those tracks hotter than narrow ones. It now splits
  L/R, sums mean-squares over the full window (the old line read every second sample), gates in
  400 ms blocks with the standard 75% overlap, and takes sample peak from the louder channel.
- **v1.279** — phase 4 of the external code review: determinism, ECO, and one bug the review's
  acid example led to. (1) **Replay-by-code is now exact.** Every corpus draw consumed a variable
  number of calls from the track's main PRNG — one for the branch, then up to six rejection
  retries — so a deployment where `waivops-tables.js` failed to load, or where the tables were
  re-extracted, produced a *different track from the same code*: from the hat pattern onward every
  later draw read a shifted position in the stream. The corpus now draws from a forked stream
  (`seed ^ 0x57415601`). Codes are **TC2** and carry two flags the composer branches on but the
  code never held — the beatless interlude (which therefore could not be replayed at all) and the
  night quote — plus a short hash of the corpus tables that were loaded; pasting a code written
  against different tables now says so rather than quietly playing something else. The blend
  weight is quantised to hundredths *at the moment the DJ decides it*, because the code stores
  `round(w*100)` and `blendStyles` runs first, so a replayed 0.304 flipped picks and the whole
  track diverged from there. The title's number comes from the seed instead of the running
  counter, so a favourite replays under its own name. TC1 codes still parse. Verified: 4,000
  round-trips including 1,333 two-style blends and 800 interludes, **zero differences**; 800
  same-seed pairs, zero. NOTE: because the corpus stream moved, codes and favourites saved before
  v1.279 replay as *different* tracks. This was unavoidable — the old behaviour was the bug.
  (2) **`w = 0.5` handed the blend to the wrong style.** `dom = w<.5?A:B` gave the dominant side —
  and with it every un-blended enabler *and every hard rule* — to the SECONDARY style at exactly
  0.5. Not a rare boundary: the DJ draws `min(.5, …)`, so the clamp lands on 0.5 exactly, and at
  high VARIANCE that is ~40% of all two-style commissions. Measured: **308 of 20,000 acid
  commissions came out without a 303**, all at w=0.5, violating hard rule 3 — and the same flip
  was silently swapping `fourFloor`, the kick pool, the voicings and the snare mode onto a style
  the commission never named. Ties now go to the style that was commissioned. Now 0 of 20,000.
  (3) **The energy cap is a cap.** `E` was clamped to the style's `eCap` once and the grammar then
  wrote `e:E+2` at both peaks, so the cap held everywhere except the two moments where it matters
  (ambient techno's `eCap:6` became 8 at the drop); `e:E-1`/`E-2` were unclamped below, so a
  replayed code with `energy:1` wrote `e:0`, which the renderer reads as `sec.e||5` — a zero
  section playing back as a five. One clamp pass after every grammar rewrite. 0 of 29,365 sections
  out of range. (4) **ECO reaches the rest of the oversampling.** It was lightening two shapers by
  name and leaving seven at 2x/4x — the master transformer and clip guard, the per-deck dub-wash
  and rumble drive, and three per-NOTE drives. All routed through one `OS()` helper.
  `makeSatCurve` is memoised (it built a fresh 4 KB Float32Array per call, four callers are
  per-note; five tables now cover the file). And `setEco(false)` stopped overwriting the track:
  it slammed the chord hall to a flat .28 over raster's deliberate .05, never restored the
  percussion room at all, and dereferenced `d.audio` without the guard the loop above it already
  had. It now asks `applyMfx` for the numbers the track actually wants.
- **v1.280** — "the pads and chords sound anemic, and sometimes overdriven". Reported by Jeroen;
  five causes, four of them mine or the emergency-fix era's, none of them taste.
  (1) **Phase 3 missed two compressors, and they were the worst two.** `padCmp` (6:1 at −22 dB)
  and `cCmp` (5:1 at −20 dB) each carried the Web Audio hidden make-up as well — **+11.0 dB and
  +9.6 dB**, the largest uncompensated stages in the file, sitting on exactly the two lanes in the
  complaint. Twelve dB of input arrived as two dB of output: from −18 to −6 dBFS the pad moved
  2 dB. A pad *physically could not swell*, which is what "anemic" is. Both were installed in
  v1.224/v1.237 as emergency backstops against a runaway whose actual causes were found later (the
  orphan `fx.fb` and the chord delay's double writer in v1.276, the unsolved ring times in v1.277,
  the make-up stack in v1.278). The backstop moved to `laneGuard()` — a soft-clip shaper, which is
  what a ceiling should be: no make-up, no attack, no release, cannot pump, cannot be exceeded.
  The compressors became glue: 2.5:1 / 60 ms on the pad, 2.2:1 / 35 ms on chords, each with a
  make-up *derived* (not guessed) as the level the old stage delivered at −20 dBFS. Result:
  sustained pads and chords come out exactly where they did, quiet ones within 2 dB, **loud ones
  +4 to +6 dB, and a 20 dB swell arrives as 18.5 dB instead of 13.3**.
  (2) **On every iPad, pads and chords had no reverb at all.** ECO unhooked `cRvIn → cRv` — the
  biggest single saving it made, and also the entire space of the pad *and* the whole chord group.
  LITE turns ECO on before the page finishes loading, so this was the default on the machine the
  report came from. ECO now swaps the 4.5 s hall for the 1.6 s room instead of removing it —
  roughly a third of the work, and the pad still has somewhere to be.
  (3) **ECO was the crunchy mode.** The per-note drive normalised by the *actual* voice count, and
  ECO halves it, so every voice hit its own tanh shaper **3 dB harder in ECO**. The summed level
  came out right, which is why it was never caught; the distortion did not. Drive input is now
  normalised against the full count either way and the level made up after the shaper.
  (4) **A pad was being driven like a stab.** `tanh(1.45)` is a stab's curve — its grit is gone in
  200 ms. A two-bar pad through the same curve is distortion you cannot escape from. Pad mode now
  uses `tanh(1.15)`.
  (5) **`padDry` was double-attenuated.** v1.229 rescaled the node to .40 so that .40 × .82 through
  the mid/side decode equalled the old .34 — but the per-bar writer kept writing .34, so the
  rescale never took effect and the pad played 1.7 dB under its own spec (6.9 dB under it outside
  intros and breakdowns).
  Then, on request: pad reverb send .32 → .45, delay send .42 → .50, the lane lowpass 2600 → 4200 Hz
  (2600 reads as dull on the one section where the pad is the entire track), and the sub-octave
  under a pad .12 → .19 — stabs keep theirs, because a stab's weight is its transient and the kick
  owns that region.
- **v1.281** — the last two items on the review list, both structural.
  (1) **The sidechain clicked whenever kicks arrived faster than its recovery.** `duck()` and
  `duckRumble()` opened with `cancelScheduledValues(t)`, which removes every event at or after t —
  including the *end* of the recovery ramp that is currently in progress. The parameter's scheduled
  value then reverts to the bottom of the duck while the audio thread has already rendered most of
  the way back up, and the next line jumped it to 1: **two discontinuities per kick**, in a gain
  that multiplies sustained bass, chords and pads. Inaudible at 124 BPM where the 240 ms recovery
  finishes between hits; audible on everything that does not — drum & bass eighths above 170 BPM,
  the sixteenth-note stutter turnaround, the phrase-turnaround double kicks, the low tom's pushes.
  `cancelAndHoldAtTime` is the correct call (with a `cancelValuesAndHoldAtTime` fallback for old
  Safari): it keeps the value the ramp actually reached, and the new duck starts from there — which
  is also what a real sidechain does when retriggered early. The rumble rides down over 4 ms
  instead of stepping, because that one is sub-bass. Measured across four kick rates, 8 kicks each:
  **7 cancel-and-snap events per run before, 0 now.**
  (2) **The ensemble pad cost 29% more nodes than it needed to.** Every detuned oscillator carried
  its own drift LFO *and* its own gain — 24 nodes of nothing but detune on a three-note chord, a
  third of the whole chord, and paid two and three times over because a four-bar pad at 125 BPM
  overlaps the next one. The ear cannot follow twelve independent drift rates; what it hears is
  neighbouring voices moving apart. Three pooled LFOs, handed out so that no two voices of the same
  note share one, give the same beating for six nodes. **91 nodes per 4-note chord → 65; 182 live
  during an overlapping pad → 130.** A pad's drive shaper also stops being oversampled: `tanh(1.15)`
  on a source that soft adds almost nothing to alias, and the polyphase resampler was being paid
  per note on the one voice that overlaps itself.
- **v1.282** — the remaining `waivops-tables.js` findings from section 6 of the review, after an
  audit of all seven. Two were already fixed (the per-role family fallback in v1.276, which is the
  review's own suggested `['house','tech','tr9']` shape; and `wvVel` treating a constant velocity
  column as absent, so the flat 0.728 stab table no longer flattens chord dynamics). One was
  already solved and I had not noticed (`percPat`/`prc2Pat` drawing the same pattern is caught and
  redrawn). Determinism and the version stamp were v1.279. That left four.
  (1) **A third of every corpus draw was not a corpus pattern.** The 35% branch sampled each of the
  sixteen steps independently from the per-step onset probability — step independence being
  precisely the structure a drum pattern does not have. Measured over 20,000 draws: the hat branch
  produced 9.4 hits a bar, and **only 0.7% of what it generated was a pattern occurring anywhere in
  the 29,810 real bars it was supposedly drawn from** (tr9 1.1%, perc 8.5%, clap 9.2%). But the
  reason it existed is real — the top-32 lists cover only 26–43% of the bars for hats, claps and
  perc, so drawing from them alone plays a quarter of the corpus forever. It is now a **mutation**:
  take a real pattern, move one or two steps, adding where the corpus says onsets are likely and
  removing where it says they are not. Grounded in the idiom because it starts inside it, and it
  reaches the long tail: **1,693 distinct hat patterns instead of 32**, with hits per bar (10.11 vs
  the corpus's 10.19) and stray-hit rate (0.49 vs 0.52) matching the real data to within 1%. The
  snare's `<=6` rejection collapsed from 5.3% to 0.2%, so corpus snares reach the track 39.6% of
  the time instead of 32.7%.
  (2) **The corpus stamp now covers the draw algorithm, not just the data.** A code written before
  this change replays a different pattern from identical tables, which is exactly what the stamp
  exists to announce. Stamp `nrav` → `46by`; older codes are flagged on paste rather than silently
  differing.
  (3) **Corpus hat velocities exceeded 1.0.** `vel = .45 + cv*.7 + jitter` with `cv` up to 0.836
  reaches 1.155 and `playHat` multiplied it in unclamped — so the offbeat hat ran up to 15% hotter
  than anything the fallback could produce, on exactly the step the corpus accents hardest, with
  `hatLean`'s ×1.2 able to push further. Clamped to 1.
  (4) **A missing corpus is now audible in the console.** Without the tables every kick, hat, clap,
  snare and stab quietly reverts to Euclid — a different record collection — and nothing said so.
  (5) Found while verifying: **`blendStyles` was lerping `eCap`.** That does two wrong things at
  once. It produces a *fractional* ceiling (a raster × hypnagogic blend capped at 5.84, so the
  v1.279 energy clamp rounded a section to 6 and then clamped it back to 5.84 — a non-integer
  energy the renderer was never written for; 293 of 25,920 sections), and it lets a blend **raise**
  the ceiling of the style that was commissioned — night bus caps at 6 because night bus is not a
  loud record, and a half-and-half blend was licensing energy 8. `eCap` comes from the dominant
  side now, like `fourFloor`, `kicks` and the bass pool. 0 of 25,878.
- **v1.283** — the review, properly. A full re-audit against the source found that "phases 1–4"
  had closed 26 of 88 findings, not all of them: the audible and composer items were done, section 5
  (UI, export, recorder, offline render, MIDI) was barely touched, and **two HIGH findings were
  still open**. This version closes the remaining 62.

  **The two HIGHs.** `id="grooveView"` was on two elements, so both writers hit the first: the
  pattern-grid readout never updated and the song-definition row flip-flopped between two unrelated
  strings. And `renderSet` ran a bare `tick()` inside the suspend callback with `AC.resume()` as the
  last statement — one throw anywhere in the engine left the context suspended for ever, with
  `startRendering()` never settling, nothing logged and a batch parent waiting on a message that was
  never coming. Now `try/catch/finally`, one reported error per chunk, and the render carries on;
  pending decodes are counted and waited for instead of being hopped straight past.

  **Renderer.** `echoThrow` disconnected only its input and output, leaving the ping-pong's
  `L→R→f→L` cycle wired and alive — one leaked feedback loop per throw, for the rest of the night
  (measured: 40 throws added 45 reachable cycles; now 0). All five wall-clock `setTimeout` teardowns
  moved to the audio clock via a zero-length source's `onended`, because `setTimeout` is throttled
  to a minute on a hidden tab, runs hundreds of times too slow in an offline render, and keeps
  counting while the transport is paused. Break slices stepped to full level at `when` — a click on
  every 16th, for the whole break; now a 1.5 ms ramp. The four **bus** shapers got curves written
  over a ±3 domain with a matching trim, so they stop being hard clippers above 0 dBFS (the
  per-note drives already had pre-attenuators sized for exactly this). Every noise burst read the
  same buffer from offset 0, so consecutive hits were bit-identical and a dense hat line read as
  faintly metallic — now an eight-buffer bank drawn per hit. `Math.random` throughout the renderer
  and the DJ planner became one `RND`, seeded during any render: a `?edit=` render now reproduces
  exactly, and `?render=30&seed=N` repeats a whole set (the seed is printed when you don't supply
  one). Plus: muted channels stop building voices, three functions that could throw inside `tick()`
  got their defaults, `parseKeyCam` no longer reads `club_x.wav` as key B, `makeCrushCurve` sizes
  its table from the bit depth it was asked for (a 1024-point table resolves 9 bits, which was the
  entire useful range), drone and ambience fade over 120 ms instead of stopping dead, and `LITE`
  split into `IOS` (the MediaStream pipe) and `LOWMEM` (cache sizes) so a low-RAM Android tablet
  stops getting an iOS workaround.

  **Decks and DJ.** `endTrack` anchored every fade, gain snap and filter park at `NOW()` while the
  triggering step was at `when` — up to 2.4 s away on a hidden tab, so the outgoing deck faded two
  seconds early and the slam's tape stop began before the record it was stopping. Blends are now
  actually phrase-aligned (a multiple of 8 bars, so the midpoint bass swap lands on a phrase
  boundary rather than five bars into one). The pre-match judges on `targetBpm` instead of the
  lagging `transport.bpm`, so riding the pitch fader finally earns the full-length blend it was
  designed to. A reused deck parks its filters, Qs, isolator bands, pump, tape delay and flip at
  load — the next record used to start through whatever the last one left behind. Kick discipline
  pre-arms on **every** blend, not just the two isolator moves, so the incoming's first downbeat
  no longer shares the sub. The slam derives its drop bar from the arrangement like the double drop
  does, instead of a hard-coded 16. The closer stopped contradicting itself (it floored the tempo
  at 116, so closing a 100 BPM set *raised* it, and keyed off `camelot` rather than `camelotOut`).
  `fgContrast` stands down over the fill and turnaround it was silencing. A stall re-anchors the
  automations it skipped over. `state.catalog` and `playedBars` are bounded (an 83-minute set now
  ends with 31 tracks held, not several hundred). A failed compose no longer eats the user's
  request — it stays queued until a track actually exists, and is dropped out loud after three
  tries. The master echo delay was rewritten 80 times a second; now only when the tempo moves.

  **Composer.** The persona motif pushed four `v:.9` bass notes with no reference to `kickSet`,
  welding the loudest bass in the track onto the kick on any non-four-floor grid. Odd-cycle tracks
  were forced through the 16-step FIELD couplings, which then reset `prc2Len` to 16 and cancelled
  the odd cycle that *is* the style. `breakShift` matched the literal name "breakdown", so on the
  `song` and `strip` grammars — which call it `middle8`, `dub` or nothing — the plan was drawn,
  logged, displayed and never sounded; it now tests behaviour. The spec is cleaned before the
  writers run rather than repaired after, and `validateTrack` no longer repairs `rootMidi` to 26
  (D) in a system whose root has been C-based for many versions. The voice budget counted eight
  lanes out of fourteen, so `budget:4` could still ship a pad, a tom and chords. Plus the shared
  `stabs` array is copied, the field is republished after the two mutations that used to leave it
  stale, `splice` came out of a `forEach`, and the corpus/Euclid draws are symmetric so the main
  PRNG no longer depends on whether the tables loaded.

  **Markup, CSS, UI, export.** Two viewport tags (the later one silently won); duplicated
  `header .stat` rules falsifying their own "one font size" comment; `nth-of-type` counting the
  `.dot` div and hiding the opposite of what its comment said; a duplicate `title` attribute; a
  head comment claiming the only external assets are sample libraries while a Google Analytics tag
  loads. `MIX.bass` was `.55` while the fader shipped at 60 and `MIX` was only written on input —
  all 26 faders now seed `MIX` at boot. The Opus recorder disconnected `master` from a node it had
  connected to `imcOut`, leaking a `MediaStreamDestination` per recording. A malformed `?edit=`
  threw `URIError` at top level and killed every handler defined after it. `drawArrangement`
  reallocated its canvas 30–60 times a second. The segmented recorder's pump re-read a `rec` that
  the stop had already nulled and logged a bogus "recording error"; it now holds its own reference
  and the stop waits for it. REC start is awaited and guarded against a double click during the
  folder picker. The MIDI export ignored the harmony plan entirely — a track written on a four-chord
  loop exported as four minutes of one chord. The MIDI map was trusted as a raw CSS selector from
  localStorage. `renderHistory` injected restored strings unescaped while `renderFavs` escaped
  them. Batch IPC accepted a WAV from any window at any origin on nothing but a seed match.
  Progress segments were matched by section name, and "groove" appears twelve times in the strip
  grammar. `?render=` discarded every other URL parameter and `?render=0` rendered silence.
  Download anchors were left in the DOM and their object URLs revoked after 5 s, which raced a slow
  Save dialog.

  Verified: 4,000 tracks composed with 0 throws and 0 code round-trip differences, 200,000 ticks
  (~83 minutes of set) with 0 throws and 0 emergency handovers, 40 echo throws adding 0 leaked
  feedback cycles against 45 before, and the section-6 corpus statistics unchanged.
- **v1.284** — the arrangement matrix filled up with solid bands across every lane. My regression
  from v1.283: finding 528 was "drawArrangement reassigns `cv.width` every frame, reallocating and
  clearing the canvas backing store 30-60x/s", so I guarded the reassignment — without noticing
  that the **clear** half of that side effect was load-bearing. The cached arrangement bitmap has
  transparent gaps between the lanes, so `drawImage` does not paint over what was there before, and
  the only other thing drawn is the playhead: one 2px teal vertical, sixty times a second, at
  sixty slightly different positions, accumulating into filled blocks spanning the full height.
  An explicit `clearRect` restores exactly what the reallocation used to do, without the
  reallocation. `drawFloor`, `drawSpectrum`, `drawBigVU`, `drawArc` and `drawSetTimeline` all clear
  explicitly already and were never affected.
- **v1.285** — "in deep minimal, when the chords shift the bass can play notes that don't fit the
  chord". Reported by Jeroen, and correct. v1.277 stopped the bass being shifted in PARALLEL under
  a plan chord and re-quantised it into `SCALE` instead, which fixed the cross-relations it was
  aimed at — the Markov walk's minor third landing on a major III. But in the key is not the same
  as on the chord: being diatonic only says a note is not foreign to the track, and says nothing
  about the triad sounding underneath it. Measured on deep minimal over 243,000 bass notes under a
  SHIFTED chord: **35% were not chord tones, and 13% sat a semitone or a tritone from one.** In the
  bass register, under a sustained stab, that is not colour.
  `harmNote` now applies the rule a bass player uses. A note on a beat, a note held two steps or
  more, or an accented note is STRONG and takes the nearest chord tone; the notes between them may
  pass through the scale, but never a semitone or tritone from something the chord is sounding —
  those step to the nearest degree that is not. Semitone/tritone clashes **13.0% → 0%**, strong
  notes off the chord **35% → 0%**, remaining non-chord tones 2.2% and all of them weak passing
  notes, which is what they should be. The line keeps its shape rather than collapsing onto the
  chord root: 3.46 distinct pitches per shifted bar against 3.58 on a home bar, mean step 5.4
  semitones. Bars on the home chord — most bars of most tracks — return unchanged, so nothing that
  sounded right before has moved. The MIDI export uses the same rule.
- **v1.286** — "after some time tracks that play (e.g. bass) don't sound". My regression from
  v1.283, and a bad one. Review finding 276 was a real first-downbeat sub leak, so I pre-armed kick
  discipline — killing the incoming deck's low band at LOAD — for **every** transition instead of
  only the two isolator moves. But three of the moves (`lpIn`, `hpIn`, the wizard `cut`) never touch
  `gLow` in `applyXfade` at all: they shape the incoming through their own filters, so nothing put
  the band back until the blend finished, and a superseded blend never finished. Built an AudioParam
  automation simulator to find it, then measured a 100-minute set: **the low band sat below 2% for
  up to 109 seconds on a deck that was plainly playing**. Bass and kick body gone, and no meter
  shows it because the meters tap upstream of the isolator.
  Three fixes. The pre-arm now skips the moves that shape the incoming themselves. Past the
  three-quarter mark the incoming gets its lows back whatever the move, so the discipline has one
  owner instead of six. And a **band watchdog**: once a second, a deck that is playing, is not in a
  transition, and has had a band below 5% for more than twelve seconds has it opened back up, with a
  line in the log saying so. Twelve seconds is comfortably longer than the longest deliberate move —
  a four-bar DJ Hands gesture is about eight at 124 BPM — so nothing intentional is cut short.
  Verified as a unit: a band killed outside a transition is rescued at twelve seconds and returns to
  full; an eight-second gesture is left completely alone and restores itself; during a transition the
  watchdog stands down entirely and rescues twelve seconds after it ends.
- **v1.287** — "sometimes the chords and pad tracks play the same part with the same sound".
  Reported by Jeroen. The pad drew its engine from its own pool and the chords drew theirs from the
  style's, with nothing between them. Measured over 2,695 tracks carrying both: **16.7% had the same
  engine, 8.1% the same engine AND the same notes** (the pad plays the full stab voicing half the
  time), and **3.1% the same engine, the same notes and the same octave**. At that point they are
  not two layers; they are one layer played twice. And it is wider than the exact-match number:
  **53.6% of these tracks run their stabs in pad mode**, so both parts sustain, and two sustained
  voices an octave apart on similar engines still read as one thick block rather than as a chord
  and a bed.
  The two voices now see each other, reconciled after both exist. The engines must differ — and
  where the stabs are themselves sustained, they must differ by FAMILY, because a saw ensemble and a
  saw string section are the same sound under two names (`pluckstr` counts as `felt`, since that is
  what playChord substitutes for it). Where the stabs sustain, the pad takes the role that is left:
  the low bed, an octave down, on a close triad under the wider chord above it. Resolved by rotating
  through the pool rather than drawing again, so it consumes no PRNG calls and shifts nothing
  downstream. All three collision rates are now 0%, all 1,502 sustained-stab tracks correctly
  differentiated, and the pad is still spread across six engines rather than collapsing onto one.
- **v1.288** — HOW THIS WORKS rewritten. The page had become half explanation and half repair log:
  paragraphs opening with a correct statement and then spending 3,000 characters on what used to be
  wrong with it, one section at 7,000 characters, a sentence left broken mid-splice by a v1.281
  append, and the entire pad description duplicated verbatim inside the chord-engine entry. Several
  claims were also stale — "minor-only voicings" (contradicted three sentences later in its own
  paragraph), the slam dropping "at bar 16" (it derives the bar from the arrangement since v1.283),
  the pad "voiced wide (root/fifth/octave)" (it has had a third since v1.235), and the transition
  odds, which no longer matched the code.
  Now **two levels**: every section opens with a plain-language paragraph saying what the thing is
  and why, with the detail underneath for anyone who wants it. Fifteen sections, twelve of those
  leads. The version-tagged "this used to be a bug" narratives are gone — that history is what this
  file is for — and what replaced them describes the system as it stands: the corpus mutation draw,
  the chord built on the style's own scale, the bass fitted to the chord, the two harmony lanes kept
  apart, the noise bank, the written gain staging, the watchdogs, reproducible renders. The
  style-enabler catalogue and the reference sections were kept as they were; they were already
  content rather than commentary. Verified: HTML balanced (no unclosed tags across the whole modal),
  125 paragraphs, ASCII-only, and the script still parses.
- **v1.289** — "an amapiano track didn't have any melodic, bass or harmonic instruments, so it
  sounded empty". Reported by Jeroen, and the diagnosis took two passes: my first measurement said
  3 of 60 amapiano tracks played *zero* chords, which was a bug in my own test harness
  (`scheduleDeckStep` advances `d.step` itself, and the harness advanced it again, so every odd
  step — and therefore every odd stab position — was never visited). With that fixed, 0 of 60.
  Nothing is silent. What is real is the density.
  Amapiano declares `chdMode:["pad","pad","pluck"]` because amapiano is a log drum UNDER lush jazzy
  keys, and it carries m9/m11 voicings and a rhodes to play them. But it was never listed in the
  pad-weight table, so it fell to the .35 default — and on the third of tracks that draw the
  *plucked* chord mode, with no pad, no lead and no arp, **17% of amapiano tracks had nothing
  sustaining in them at all**. Since its bass is a log drum, i.e. pitched percussion, what is left
  is percussion and a short stab. That is the empty track.
  Two changes. Amapiano, afro house and uk garage get explicit pad weights (.6/.5/.4) instead of
  falling through to a default nobody chose for them. And a floor: where a style's OWN chord pool
  declares "pad" but this track ended up with nothing held — no pad, no sustaining stabs, no drone,
  no lead, no arp — the pad comes on. The style profile already said what it wanted; the composer
  just never checked that the dice had delivered it. Styles that are meant to be dry never enter
  the rule, because their pools never say "pad": **tech house stays at 74% / deep minimal at 39%**
  stab-only, unchanged, because that is what those styles are. Amapiano goes from 17% to **0%**
  with nothing sustaining and no melodic voice; afro house 33% to 27%, uk garage 47% to 43% from
  the pad weights alone.
- **v1.290** — "after a forced transition the button stays highlighted, and clicking again ignores
  the request". Both symptoms, one cause. The FORCE light was event-driven: switched on by the
  click and off by four separate call sites — the slam, the double drop, the completed crossfade
  and the emergency handover. Those are not all the ways a forced handover can end. The one they
  miss is the commonest: FORCE shortens the playing track, the next commission does not land before
  the shortened end, the deck simply runs out, and `endTrack` takes neither the slam branch nor the
  in-transition branch. The watchdog rescues playback so the set carries on — and nothing ever
  turns the light off. The click handler then refused every later press, so the button was stuck ON
  and dead.
  The light is now DERIVED from one flag (`state.forcePending`), painted from it every frame, so it
  cannot drift from the state it is supposed to show. The flag is cleared at the exact event — the
  record a force was aimed at has finished, whatever route it took — plus two backstops: the forced
  track is on no deck any more, or it has been pending for over four minutes.
  Two related fixes while in there. The refusal said "already in transition" for three different
  situations, two of which were not that; it now says what is actually true ("already in transition
  — the handover is running" / "nothing is playing to cut short"). And a second press while lit
  ESCALATES instead of being ignored: the first brings the handover within 24 bars, pressing again
  cuts the outgoing to the next phrase it can actually reach (2 bars if a track is already cued,
  8 if the next one is still being written, and it says which). Unit-tested across six paths
  including the one that used to stick.
- **v1.291** — "with a variance of 200% it seems to traverse the styles always in the same order.
  Why?" Answered by measurement, and it turned out to be half a misreading and half a real design
  gap. It is NOT the same order: over 40 simulated nights every sequence was distinct, and any two
  nights agreed on only ~13% of positions. What IS the same is the NEIGHBOURHOOD, which is what the
  ear notices.
  Three filters compose on every step of the walk: the next style must be ADJACENT (7.2 candidates
  on average across the 53 profiles), in the hour's PHASE POOL (4.7 left), and within &#177;1.8 of
  the ARC's energy target (**2.35 left**). At 200% that leaves two or fewer candidates on **38%** of
  decisions and exactly one on **14%**. Meanwhile VARIANCE controlled only three things — how often
  a chapter jump comes due, how much the walk dwells, and how hard recently played styles cool down
  — and all three are about how OFTEN the DJ moves. None of them widened WHERE it may move to. So
  turning the dial to 200% made it churn faster through the same two or three styles, which is
  heard as the set going round a small loop rather than as variety.
  Above 100% the two soft filters now open with the dial: the energy window widens from &#177;1.8 to
  &#177;2.8 and the phase lean loosens from .75 to .53 (the chapter jump's own window widens too).
  Below 100% they tighten, which is what tunnelling should mean. A 40-track night at 200% now visits
  **19.4 distinct styles against 17.3**, with positional agreement between nights down from 12.8% to
  10.0%. At 100% the numbers are unchanged (14.1 vs 14.3), which is the point of a neutral position.
  The phase pools themselves (16&#8211;24 styles each) remain the largest constraint; loosening those
  at high variance would widen it further and is deliberately left alone for now.
- **v1.292** — inconsistency scan #2: the TR-808 kick corpus had never run. `wvFam` is the filtered
  ARRAY of corpus families; the branch tested `wvFam==="tr8"`, which can never be true. So "broken-grid
  styles can sample a REAL 808 kick pattern from the TR-8 corpus" has been a comment describing
  nothing since the day it was written, and electro breaks, IDM, detroit electro and footwork have
  only ever played the three or four templates in their own profile.
  Three things were needed, not one. **The comparison**: `wvFam[0]==="tr8"` — the style's own
  first-choice family, which also degrades correctly on a deployment without the tr8 tables since the
  array is already filtered by what loaded. **`!oddL`**: the branch sits AFTER the odd-cycle writer,
  so a 16-step corpus pattern would overwrite a 14- or 10-step kick and silently cancel the odd cycle,
  which is IDM's identity on 15% of its tracks. **A guard against the grid**: the tr8 set is 808 *and*
  electro loops, and **37% of the draws that pass the 2–6 hit filter are literally [0,4,8,12]**, 84%
  sitting on three of the four anchors — handing those to a style whose whole identity is a broken
  kick is the opposite of the feature. Same shape as the v1.276 clap/snare guard but not the same
  guard, because that one also rejects anything holding both 0 and 8, and `[0,8]` is one of the best
  808 kicks there is.
  Six draws, first broken one wins. Measured over 1,200 tracks per style: **53–66% now take a corpus
  grid and the rest keep their own templates**, so it is a mix rather than a replacement, and the four
  styles go from 3–4 distinct kicks to **117–120**, at 3.3 hits a bar. Four-floor kicks: 0%. IDM's odd
  cycles survive at 13% (profile says .15). Halftime styles and every four-floor style are untouched,
  as are the corpus statistics for hats, claps, snares and perc.
  The corpus stamp moves to algorithm 3, so codes written before this replay as a *different* track
  for those four styles and say so on paste rather than doing it quietly.
- **v1.293** — inconsistency scan #1, and the one that was actually audible. The relative-major pivot
  rotates the scale down three semitones, which is right when the profile declares a MINOR-tonic mode
  (aeolian becomes ionian, dorian becomes lydian) and all eleven such styles were clean. Three styles
  declare a scale that is **already major-tonic** and also ask for the pivot — filter house says
  ionian, chillwave lydian, downtempo mixolydian — and for those the rotation had nowhere to go. It
  produced the same pitch set re-expressed around a tonic that is not in it:

  | style | scale the writers actually used | had a flat 2 | had no perfect 4th or 5th | bass/arp notes on the flat 2 |
  | --- | --- | --- | --- | --- |
  | filter house | `[1,2,4,6,8,9,11]` | 100% | 100% | **31.6%** |
  | chillwave | `[1,3,4,6,8,9,11]` | 100% | 100% | **31.6%** |
  | downtempo | mixolydian rotated | 60% | 0% | **20.1%** |

  It hid well. The chords were always fine, because v1.277 reconciles them to whatever third the set
  carries; the printed key was fine too. It surfaced only in the writers that read `SCALE` directly —
  the Markov bass, the folkrun arp, the lead, `boxMel`, the anthem — where roughly a third of every
  note landed a semitone above the tonic, under a major triad, on the HOME chord, which is precisely
  where v1.285's chord-fitting deliberately does not intervene.
  Fixed in the composer rather than the data: a profile that declares a major-tonic mode has declared
  what it wants to PLAY, not where it starts from, so the pivot moves its root and leaves its mode
  alone. Filter house now gets C ionian, chillwave C lydian, downtempo C mixolydian — each exactly
  the mode its own profile names — with the Camelot number unchanged, and the eleven minor-declaring
  styles untouched. Flat 2s: **0% everywhere**. Notes outside the scale across all 53 styles fall
  from 2.02% to 1.17% (the rest is the licensed braindance wrongness and the persona motif).
  Psytrance's phrygian dominant is deliberate and does not pivot, so it is unaffected.
  Codes for those three styles replay as different tracks; the other 50 are unchanged.

- **v1.294** — inconsistency scan #3 and #4, both mixer wiring, and #34 falls out with them.
  **The DRONE fader controlled nothing and the AMBIENT fader moved the drone.** The drone and the
  ambience bed run for bars at a time, so `uiLoop` re-asserts the current fader/mute state on them a
  few times a second rather than waiting for the next note; that enforcement read `lvl("amb")` for
  both, and since it runs every sixth frame it overwrote the `lvl("drn")` the voice had applied at
  its start. The DRONE fader, its M and its S were dead, and pulling AMBIENT down took the drone with
  it. It now enforces `lvl("drn")` on the drone. Measured on a playing deck, drone at base 0.5:
  DRONE muted 0.525 -> **0.000**, AMBIENT muted 0.525 -> **0.450** (untouched, as it should be),
  nothing muted 0.525 -> 0.450 (the DRONE fader's own 90%, which is what it was always supposed to be).
  **The OPEN HAT is now a real channel.** The pattern grid has shown CH and OH as separate lanes since
  the beginning and the sampled kit has carried `oh` as its own role since v1.238, but `ROWMIX` mapped
  both grid rows to the single `hat` channel: clicking the OH label muted closed hats too, and
  double-clicking it soloed a row nobody had clicked. Rather than relabel the grid to match the mixer,
  the mixer now matches the grid -- `MIX.oh`, an `OP HAT` fader (the M and S build themselves from the
  fader row), its own meter tap, its own VU and strip hairline, and `lvl(open?"oh":"hat")` in
  `playHat` and in the sampled path. HATS is renamed **CL HAT**. The 909 choke group is synthesis and
  not mixing, so it is untouched: a closed hat still kills a ringing open hat at any fader setting.
  The 909 ride and the crash stay on CL HAT deliberately -- they are the closed-hat pulse, not the
  open one. Measured: CL HAT muted silences closed hats only, OP HAT muted silences open hats only,
  solo OP HAT passes open hats only, and neither builds a node graph it then multiplies by zero.
  The mixer is now genuinely the **24 faders** the documentation has been claiming (scan #34), and the
  compact meter strip 24 hairlines. Verified: 4,000 tracks 0 throws / 0 code round-trip differences,
  20,000 ticks at 174 BPM 0 throws, 200,000 ticks (~83 min of set) 0 throws / 27 blends / 0 emergency
  handovers.

- **v1.295** — inconsistency scan #5 through #9: the whole of tier 2, the things that silently did
  nothing. Four of the five are deletions; the first is a promise the code was not keeping.
  **The stand-down is real now (#5).** A style that threw three times running was announced in the DJ
  log as "standing it down for this stretch of the night". The stand-down was
  `styleSeen[style]=NOW()` plus a `state.badStyle` that nothing ever read — and `styleSeen` only
  feeds `styleCooled()`, which short-circuits to 1 whenever variance is at or below 100%. So at the
  default setting the failing style was not cooled at all: the walk could pick it again on the very
  next bar, throw again, and the message repeated. It is now a timed exclusion — `standDown()` writes
  `state.badStyles[style] = NOW() + 1200`, and `nextStyle()` and the blend pool filter on `walkOk`
  (`themeOk && !stoodDown`) rather than `themeOk`. It cannot strand the walk: if the block would
  leave nothing reachable the whole list is dropped, which is verified by standing down all 53
  styles at once. Measured over 4,000 walks per setting, picks of the failing style fall from 54 to
  **0** at 0% variance, 46 to **0** at 100% and 36 to **0** at 200%, with 0 stranded walks. Requests
  are untouched — they bypass the walk and are still dropped out loud after three attempts.
  **The supersaw lead is gone for real (#6).** 44 lines of weighted unison, pluck filter envelope,
  delayed vibrato and sub-octave saw, uncalled since v1.166, when the trance anthem became SUNG:
  chopped slices of the track's own vocal, repitched per melody note. The changelog and a short
  comment where it stood are the record that it existed.
  **The unreachable chord gain (#7).** `playChord` rewrites the `pluckstr` engine to `felt` on entry
  (v1.276 — a DelayNode inside a feedback cycle is clamped to one render quantum, so the
  Karplus-Strong loop never played in tune above ~344 Hz), which made the `pluckstr` arm of the gain
  ladder ten lines below unreachable. Removed. A `pluckstr` chord and a `felt` chord still build the
  same 45-edge voice.
  **`VIEW.strip` (#8).** Every other flag on `VIEW` gates a draw call in `uiLoop`; this one gated
  nothing, the section strip living inside the arrangement canvas that `VIEW.arrangement` already
  hides. Gone from the literal and from `setViewMode`.
  **The dead "rendering" status (#9).** All twelve callers set a real status before pushing a track
  into the catalog, so nothing there is ever `"rendering"` — the `.st.rendering` crate CSS and the
  `cuedTrack()` clause that read it were both unreachable. Both removed; the transient value stays,
  documented where it is written.
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 28 blends / 0 emergency handovers.

- **v1.296** — inconsistency scan #10 through #15: the whole of tier 3, state and UI that could drift
  apart from each other. With tiers 1 and 2 already closed, the scan's three substantive tiers are
  done.
  **The last field still reading the old tie-break (#10).** v1.279 fixed `blendStyles` so that a
  two-style commission at exactly `w = 0.5` takes its identity from the style that was actually
  commissioned (`dom = w<=.5?A:B`), and the fix reached `fourFloor`, the kick pool, the voicings, the
  bass model, the snare mode and `eCap` — but the very last field in the returned object still read
  `arr:(w<.5?A:B).arr`. So on the ~40% of two-style commissions that land on a tie, the ARRANGEMENT
  GRAMMAR came from the secondary style while everything else came from the primary: a deep minimal
  commission could be built on the dnb drop form. Now `arr:dom.arr`. Measured across all 2,756 tied
  style pairs: arrangement from the secondary style in **0**.
  **One painter for every lit button (#11).** CLOSE, LOOP and VINYL were painted by their own click
  handlers — the same bug FORCE had before v1.290 — so any path that changed the flag without going
  through the handler left the light lying. CLOSE had the worst version of it: its handler
  early-returns on `state.closing`, so a close that was armed and never landed left the button lit
  AND permanently dead. All of them are now painted by `syncBtns()`, once a frame, from the flag
  alone (JAM joined them, making four), and the handlers only set the flag. A close that has not
  landed in four minutes stands down out loud rather than staying stuck, and a loop is released at a
  handover — it holds the PRIMARY deck's bar, so left on it would have held the incoming record for
  ever. Verified: each light follows its flag both ways, the stuck close clears at 241 s, the loop
  releases.
  **The resume snapshot tells the truth (#12, #13).** `arcManual`/`arcValue` were restored into state
  and never written back to the three ARC controls, so a resumed night could show AUTO while the
  engine was pinned to MANUAL. And `saveNight()` never wrote six controls at all: the THEME, the live
  trim, the jam rate, the jam toggle, vinyl night and the three FOREGROUND switches. The theme was
  the serious one — `themeOk()` gates the entire style walk on it, so a themed night silently became
  an open one on resume. All of them are in the snapshot now (the theme by NAME, `themeSet` being an
  expanded array) and all of them are written back to their controls. Round-tripped: **12 of 12**
  carried, and a full `start()` on that snapshot comes up with the theme selected, JAM and VINYL lit,
  the trim at -2, the jam rate at 31%, the arc reading MANUAL 9, and 0 throws over 4,000 ticks.
  **One path to a favourite (#14).** The star in the history panel flipped `history[i].fav` and
  re-rendered the list. It never touched `FAVS`, never called `favSave()` and never called
  `refreshLikes()` — so the deck hearts disagreed with it instantly, and closing the night deletes
  `endless-night`, which took the star with it. Both the hearts and the star now go through one
  `favToggle()`: the favourite lives in `FAVS` under its own storage key, the history row is only a
  view of it, and a resumed night re-derives every row's star from `FAVS`.
  **The transport readout (#15).** It hard-coded "BLENDING - 32 BEAT" while `blendLenFor()` returns
  12-32 BARS (3 on a slam) and `applyXfade` divides the incoming deck's bar counter by exactly that.
  It reads the live position now -- `BLENDING - BAR 8/24`, `BAR 1/3` on a slam, `LIVE` otherwise. The
  DJ log had a milder version of the same unit slip, printing `blendLen*2` as "beats" for a length
  measured in bars; it says bars now too.
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 28 blends / 0 emergency handovers.

- **v1.297** — inconsistency scan tier 4 (the defects) and the whole of tier 5. Four tier-4 entries
  are left open deliberately: #16, #17, #21 and #22 each mean inventing per-style numbers or making
  a taste call about how a style should sound, which is a composition decision rather than a bug fix.
  **The weight tables read the dominant side of a blend (#20).** Thirteen tables in `composeTrackRaw`
  are keyed by style NAME -- break odds, interlock, low tom, pad, perc FX, modular, gear change, the
  corpus family and the three harmony wings -- and every one was looked up with the A-side name. But
  `mix.w` reaches .95 and `blendStyles` has taken its identity from the DOMINANT side since v1.279,
  so a 5/95 blend played B's profile, B's kicks, B's bass and B's arrangement while drawing its break
  odds, its pad odds and its harmony wing from a style contributing five percent. `tGenre` is the
  same tie-break `blendStyles` uses; `genre` stays the commissioned name shown in the code, the crate
  and the history, and `tGenre` is derivable from style + mix, so codes replay exactly as before.
  Measured over 2,943 blends across the whole graph: the tables read the non-dominant side in **0**.
  The same slip in `validateTrack` went with it -- "acid without a 303" was warned on every high-w
  acid blend, which is 95% another style and takes its bass pool from that style. Now 0.
  **The ambient bed preference is a table, not five regexes (#19).** It matched names that are not
  styles here -- "grime", "bonobo" and "gas", three dead tokens -- and names it did not mean: /rave/
  claimed *progressive rave* on its way to *rave hardcore*, and /electro/ claimed *dark electro* for
  the weird wing before the hard rule could see it. It is one line per style now, written out from
  what the regexes actually produced so every style keeps the bed it had: 0 keys that are not styles,
  0 styles without a line, 43 preferring a bed and 10 drawing unfiltered -- which is a real answer,
  not an oversight.
  **percDense is a count on all three perc lanes (#23).** Perc 1 read it as one; perc 2 and 3 coerced
  it to a boolean, so afro house (3) and tech house (1) came out identically dense on two lanes. The
  partner lanes take it at half weight, rounded: 1 and 2 unchanged, and only the two styles declaring
  3 gain the hit their profile asked for.
  **Two profile corrections (#18, #24).** Rubber techno was the one style whose PAD odds (the generic
  .35 default) beat its own `chdProb` of .3 -- it got pads more often than it got chords at all; it
  declares .3 now, and lands at 26.8% measured. And drum & bass, the only `useBreaks` style with no
  `brkLvl`, declares the .5 it was falling back to, so "dnb rides it loud" is written down rather
  than implied.
  **All twenty-three documentation mismatches (#25-#33, #35-#48).** Every number was re-derived from
  the code before being rewritten rather than taken from the scan on trust, and two came out
  differently from the scan: there are **eight** arrangement forms, not seven (`song`, for
  electronica, was missing from the list as well as from the count), and the rootless-voicing claim
  of "~44%" turned out to be within a point of the measured 45.5% rather than matching no constant.
  The rest: the chapter jump is ~12 minutes at the shipped 200% variance and 30 at neutral; the
  commission window is 40 bars for a standard mix and 56 behind the most patient resident, not a
  fixed 36; gestures land on bar =0 mod 8, not =4; the blend reaches 48 bars, floors at 8 and is
  always a multiple of 8, so "down to 12" was unreachable and "the full 64-beat overlap" was half the
  real 128; filter house is not the only major family (chillwave declares it too and twelve more
  carry majorOdds); there are ten chord engines and twelve bass models; hypnotic techno's turnaround
  is .08 rather than none; acapella throws are p=.4; speech tracks are 11.5% and 40% for the opener;
  chillwave's band is 96-104 and the set's real tempo floor is 86; FOCUS alternates every four bars
  in every section but breakdown/intro/prelude/outro; the residents rotate every 2-3 tracks at the
  shipped variance; curation composes four candidates, not two, whenever FOREGROUND RISK is on --
  which is the default; QUIET leaves sixteen panels; minimal 909 brings five enablers; and the themes
  confine a night to 25 of 53 styles, not nineteen.
  Two of the twenty-three were fixed the other way round. **#47** claimed "a hidden panel costs
  nothing per frame" while `drawBigVU` and `drawSetTimeline` drew unguarded into panels COMPACT
  hides -- the phone view was rasterising a master VU and a set timeline nobody could see. Both draw
  calls are gated on `VIEW.mode` now, so the claim is true rather than softened. **#46** said QUIET
  "drops the floor": the dance-floor PANEL does go, and the FLOOR readout in the header stays, so the
  text now says which.
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 27 blends / 0 emergency handovers, and the tier-3 harnesses
  still green.

- **v1.298** — inconsistency scan tier 6, the hygiene tier, all eight. Nothing here changes a note;
  most of it is about the file being able to tell the truth about itself. With this the scan is
  closed at **52 of 56**, the four left open being taste calls rather than defects.
  **One missing element no longer kills the bindings after it (#49).** Fifty-four top-level handler
  assignments read `$("#id").onX = ...` with no guard, and they sit in one flat run at the end of the
  file. `querySelector` returns null for an id that has been renamed, so the assignment throws at
  load and every binding BELOW the broken one is silently never made -- half the desk dead, with one
  console line naming only the first casualty. They read `EL("#id")` now, which returns the element
  or an inert stand-in that swallows the assignment, warns once and is remembered in `MISSING_EL`.
  `$()` itself is untouched and still returns null, so the many places that legitimately test for
  absence behave exactly as before.
  **One register of channels (#50, #51).** The channel list was written out verbatim in four places
  and had already drifted: the rumble channel is `rumble` in `MIX` and was `rum` in all three copies,
  so its fader and its meter were two names for one voice. `MIX` is the register now and the meters,
  the VUs and the strip all read `Object.keys(MIX)`; adding a channel is one MIX key and one fader
  row. The at-a-glance bar strip was twenty-four hand-written spans in an order that had drifted from
  the fader rows below them -- rumble and the low tom swapped, vinyl at the end instead of fourth,
  the drone ahead of the lead -- so the Nth bar was not the Nth fader. It is generated FROM the rows
  now, in their order, with each row's own label as its tooltip.
  **Timing bases (#52).** The closer's two wall-clock timers follow the rule `commissionNext` already
  used: under a render the closer composes synchronously, and its four-second tail is armed on the
  audio clock and read by `tick()` rather than by a `setTimeout` that means nothing offline and is
  throttled in a hidden tab. The four sample-library retries are bounded at 40 tries and reset when a
  deck takes a new record -- before, a manifest that never arrived left four timers per deck
  re-firing every 250-400 ms for the rest of the night. `midiClockPump` is wall-clock by nature and
  no longer runs during a render at all.
  **Guard asymmetries (#53).** The second scheduler pass reports what it swallows, like the first;
  `playVoxMelNote` gained the finite guard its sibling always had, and `playVocodeNote` uses the
  file's `isFin` rather than global `isFinite`; `bandWatch`'s corrective writes are wrapped, a
  watchdog that throws being worse than the fault it watches; the EDM-gap path goes through the same
  capped `pushUiStep()` helper as the ordinary path; and the live fader writes `MIX[ch]` behind the
  same `!=null` check its boot-time twin has.
  **Off-by-one and stale comments (#54).** `retryN>=3` drops a failing request on the THIRD attempt,
  which is what every message around it says; the MIDI catch-up cap is 24 pulses -- one beat at
  24 ppqn -- rather than the 96 it allowed while claiming one beat; the odd `revokeObjectURL` waits
  60 s like its six siblings, and it holds the largest blob of them all; and `bandWatch` tests `>=12`
  with a reset after correcting, so a band that does not come back within a second is corrected again
  instead of walking past the single value the guard tested for.
  **Dead CSS (#55).** `.hgroup` folded into one rule (its `border-left` was overridden two lines
  later), the dead `width` dropped from the base `.vu` rule (every `.vu` is inside a `.mixrow`, which
  wins on specificity), the two `*` rules folded into one, the two `@media(max-width:1100px)` blocks
  folded into one, and `.hgroup .glbl`, which matched nothing, deleted.
  **State hygiene (#56).** `xBarStart` was referenced nowhere; `state.fg` was written by `fgSync` and
  read by nothing; the VARIANCE default is one `VAR_DEFAULT` constant instead of a `2` in the
  initialiser and two `?? 1` fallbacks disagreeing with it; and `pendingReq` -- an internal one-shot
  steer out of a theme or a tempo window -- is now `steerTo`, so it is no longer one transposition
  away from `reqPending`, the user request currently being honoured.
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 24 blends / 0 emergency handovers, 40 echo throws 0 leaked
  cycles, and every harness from v1.294 to v1.297 still green.

- **v1.299** — inconsistency scan #17 and #22, the two of the four "open by choice" that turned out
  to be answerable from the profiles rather than by invention. Both are the same idea: a value that
  belongs to a style should be stated on that style, once.
  **The density table is gone (#22, and review finding 460).** A block of 43 entries `Object.assign`ed
  `arp`/`snare`/`hclap` over the profiles AFTER they were declared, so wherever a profile also stated
  one of those three -- all 75 pairs did -- the inline number was dead text and the table won
  silently. Two sources for one value, and the profile read as though it were the source. The values
  are written into the profiles now and the table is deleted: 74 shadowed numbers corrected in place,
  0 fields needed inserting, and **0 styles changed their effective density**, captured across all
  53 x 3 before and compared after. The two entries labelled "bumps" while REDUCING what the profile
  asked for (detroit electro arp .3 -> .28, psytrance arp .5 -> .45) are now simply the value, with
  no claim attached to it -- and the comment naming eight sparse-by-design styles as deliberately
  absent, when ten were (hypnotic techno and rubber techno had gone unnoticed), describes a
  distinction that no longer exists.
  **The harmony wing is a declared field (#17).** `hDark`, `hEpic` and `hAtmos` were three
  hand-maintained lists inside `composeTrackRaw`, and they had fallen behind the style graph: hEpic
  named three styles while eight now ask for the four-chord loop, and hDark predated the entire hard
  wing. Each profile declares `hWing` next to everything else it declares; a blend takes it from the
  dominant side like every other profile field; a 54th style is one field rather than an edit in the
  composer that nobody remembers to make. Deriving it from `arr:"epic"` was the obvious shortcut and
  is WRONG -- filter house is `arr:"standard"` and belongs to the epic HARMONY, the four-chord disco
  loop being its identity. The arrangement arc and the chord plan are different questions, which is
  the argument for a field rather than a derivation.
  Measured over 400 seeded tracks per style with identical seeds on both sides, 11 of 53 styles move.
  **Epic, 3 -> 8**: emotive breaks, progressive rave, progressive house, uplifting trance and
  festival EDM now draw the four-chord loop on 7.3-10.5% of their tracks, where they drew it on 0%.
  **Dark, 6 -> 12**: wizard techno, dark electro, drill n bass, gqom, rubber techno and EBM keep the
  same PLANS but their two-chord swing loses the bVI/bVII lift, its alternate collapsing from the
  full minor pool to iv and v. That is what "dark" has meant here since the beginning -- hard techno,
  IDM, acid, psytrance, dubstep and drum & bass have behaved this way all along -- but it does take
  those six from four or five alternates down to one or two, so it is the half worth listening to. If
  it reads as monotonous over a long set the answer is to widen the dark pool for all twelve, not to
  shorten the list again.
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 28 blends / 0 emergency handovers, 40 echo throws 0 leaked
  cycles, and every harness from v1.294 onward still green.

- **v1.300** — inconsistency scan #16, the last of the four that had been left open as taste calls.
  It turned out to be answerable from the adjacency graph rather than by invention, and the finding
  itself needed one correction first.
  **Three of the eight tables are not gaps at all.** `brkWT`, `modW` and `gearW` all default to ZERO,
  and zero is a statement: a style absent from brkWT has said it never takes the broken exception,
  one absent from modW has no modular lane, one absent from gearW never takes the gear change -- only
  six styles do, and the comment says why ("SOPHIE earns the lift"). Filling those would have ADDED
  features to styles that were never meant to have them. They are left alone, with a note in the
  source saying that absence there is a decision.
  **The five tables with a real default are now complete for all 53 styles.** `ilWT` (18 missing,
  default .45), `fxWT` (32, default 1), `TURN_W` (19, default .35), `tomWT` (21, default
  `fourFloor ? .3 : 0`) and `padWT` (8, default .35). These were written when the graph held about
  thirty styles and never revisited, so the twenty-odd added since fell through -- not because anyone
  had decided the default suited them, but because nobody had looked.
  **How the numbers were arrived at**, so they are auditable rather than asserted: each missing style
  took the MEDIAN of its own adjacency-graph neighbours that already had an entry -- the adjacency
  list is authored data, so this borrows rather than invents -- and was then hand-corrected wherever
  a single neighbour dominated the median or the style's identity plainly disagreed. Two examples of
  why the hand pass was needed: robot pop's only neighbour carrying an `fxWT` is raster at 0, which
  would have made a pop style bone dry; and chillwave's ambient neighbours put its groove contract at
  .7, when chillwave is pad-led rather than percussion-led. The defaults stay as the fallback for a
  fifty-fourth style; they are simply no longer reached by omission.
  **What moved.** Measured over 300 seeded tracks per style with identical seeds on both sides, 26 of
  53 styles changed. The larger ones read the way the style names read: IDM, drum & bass and dubstep
  140 draw pads on about a third fewer tracks (46 -> 34%, 51 -> 32%, 49 -> 29%); the low tom reaches
  the broken hand-percussion styles the four-floor rule had been denying it to (emotive breaks, jazz
  electronic and bass pop 0 -> 32-35%, chillwave and downtempo 0 -> 30%) and leaves the machine styles
  that same rule had been handing it to (robot pop 26 -> 8%, hypnagogic techno 31 -> 15%). Bass pop,
  which was falling through on seven tables at once, moved most: groove contract 44 -> 66%, low tom
  0 -> 32%, pad 39 -> 63%. Every value is a one-line change if any of it sounds wrong.
  With this the scan stands at **55 of 56**. The one left is #21, reconciling THEMES with
  PHASE_POOLS, which asks what "sunrise" ought to mean rather than pointing at a defect.
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 32 blends / 0 emergency handovers, 40 echo throws 0 leaked
  cycles, and every harness from v1.294 onward still green.

- **v1.301** — inconsistency scan #21, the last one. **The scan is closed at 56 of 56.**
  **"Sunrise" meant two different things.** It named a `PHASE_POOL` of sixteen styles and a `THEME` of
  ten, and the two disagreed in both directions: the pool carried downtempo, night bus, jazz
  electronic, soul house, pop ambient, deep reggaeton, bass pop and organic beats that the theme did
  not, and the theme carried deep minimal and uk garage that the pool did not. The hour called
  sunrise and the theme called sunrise played different music. The theme reads the pool now -- sliced,
  so a theme cannot be mutated into its phase pool while an edit to a pool still moves both -- and
  the two are identical by construction rather than by anyone remembering to keep them so.
  **The coverage half answered itself once the first half was solved.** The three themes named 25 of
  53 styles between them, so setting ANY theme put the other 28 out of reach for the whole night --
  not as a decision, but because the themes were written when the graph was smaller. The answer was
  already in the file: the five phase pools are five curated night identities and their UNION is all
  53 styles, an authored complete partition of the graph. Offering the other four as themes costs
  nothing and is data rather than invention, so `doors`, `building`, `peak` and `afterhours` join
  `sunrise`. `warehouse` and `rave` stay as they were, because they cut ACROSS the night rather than
  describing an hour of it, which is a different and still useful idea. Seven themes, **53 of 53
  styles reachable**, and a night can now be held in one hour of itself all night long.
  Measured over 2,000 walks per theme: every theme reaches every one of its own styles, and 0 walks
  land outside the theme.
  **The selector is built from THEMES**, not from four hand-written `<option>` tags -- that markup was
  one more place to remember when a theme is added, and exactly how the two would have drifted apart
  again. Each option carries its own style count.
  A note worth keeping. Four findings sat parked as "taste calls" on the grounds that fixing them
  meant deciding how a style ought to sound: #16, #17, #21 and #22. Every one turned out to be
  answerable from data already in the file rather than by invention -- the profiles for #17 and #22,
  the adjacency graph for #16, the phase pools for #21. Three times out of four, "this needs a taste
  call" really meant "I have not yet found where this is already written down."
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 28 blends / 0 emergency handovers, 40 echo throws 0 leaked
  cycles, and every harness from v1.294 onward still green.

- **v1.302** — reported: the chords and the pad still sometimes play the same notes with the same
  sound, and the delay on those two lanes makes the doubling dominant. Three separate causes, all
  measured over 261 tracks carrying both voices.
  **The family test only ran against a sustained chord lane.** The v1.276 guard compared engine
  FAMILIES when the chord voice was itself a pad, and compared engine NAMES against a stab or a
  pluck -- so rhodes-against-pluckstr, strings-against-ensemble and ensemble-against-strings all
  passed as "different" while being the same two oscillators with a different envelope. A pluck is
  not a rhythm the ear separates by; it is the same instrument playing shorter. The family test now
  runs always: same family **11.1% -> 0%**.
  **The pad could be the literally identical array of notes.** `oct` is drawn from [-12,-12,0] and
  `triad` from a coin, so one pad in six sat at oct 0 carrying the FULL stab voicing -- the same MIDI
  numbers, played by a second synth, at the same moment. The pad's note set is now built at compose
  time exactly as `playPadChord` will build it, compared against the voicing it will sound against,
  and dropped an octave when the two come out identical: **2.7% -> 0%**.
  **The chord cloud hard-coded its own engine.** The pop-ambient/ambient-techno swell played an
  ensemble saw whatever the track's chord voice was, so the composer's guard could not see it: on
  those styles a sustained ensemble swell ran against a strings pad every other bar, two saw beds on
  the same harmony. It sustains the track's own chord voice now, which puts it inside the guard.
  **And the two wet paths compounded, which is what made it dominant.** The pad's reverb send feeds
  the CHORD hall -- the same convolver the stabs use -- and the pad runs its own ping-pong on top.
  Both gains were set once when the deck's graph was built (.50 and .45) and never moved, so a pad
  doubling a sustained chord lane went into its own delay AND the shared hall at full strength
  whatever else was playing. Two sustained voices on the same harmony into one tail do not read as
  two instruments; they read as one loud one. The sends are per track now: against a sustained chord
  lane .45x and .50x (so .225 / .225), against stabs .75x and .80x (.375 / .360), and a track with no
  pad leaves the defaults alone.
  While fixing that: `padDlWet` and `padRvWet` were never exported on the deck's audio object, so the
  first version of the per-track scaling was a silent no-op -- caught by the test, not by reading.
  `padCmp` was listed twice in that same return.
  What remains, deliberately: 8.4% of tracks with both voices share PITCH CLASSES on a coincident
  hit. That is the design -- the pad and the chords play the same harmony, an octave apart, in
  different timbres. A bed under a chord, which is what a pad is for.
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 26 blends / 0 emergency handovers.

- **v1.303** — reported: the ensemble saw sounds much too thin. It does, and the reason is structural
  rather than a matter of taste.
  **The stack had no centre.** Four voices per note, detuned -1.3 / -0.45 / +0.45 / +1.3 x spread and
  panned -0.7 / -0.25 / +0.25 / +0.7. Not one of them sat at the true pitch, and not one of them sat
  in the middle. A saw stack gets its solidity from an UNDETUNED centre voice: it is what the ear
  locks onto as "the note", and the detuned pair either side is the shimmer around it. Without one
  the chord is all shimmer -- wide, busy, and with nothing holding the middle, which is heard as
  thin. There is a centre voice now, dead on the pitch and dead centre in the image, carrying 1.4x
  the level of one outer voice: **26% of the stack's energy now sits at the true pitch, where 0% did**.
  **Nothing is louder or dirtier.** The stack is renormalised so the SUM arriving at the tanh is
  exactly what it was with four voices -- verified identical to four decimal places for 3-, 4- and
  5-note chords, in eco and out of it. Normalising by `sqrt(VW)`, which is the obvious way to write
  it, would have fed the drive 16% hotter: a tone change dressed up as a level fix, and the same
  mistake v1.280 had to undo. The change is purely where the energy sits.
  **And the anchor breathes** (asked for): its own slow LFO at 0.14-0.36 Hz and 1.8 cents, against
  the outer voices' 0.4-1.6 Hz and 2.5 cents, plus half their pitch sag (-2 cents instead of -4).
  Alive enough not to read as a preset, still steady enough to anchor. That LFO is POOLED per chord
  rather than per note, following v1.281's rule -- the centre voices moving together reads as the
  whole chord breathing, which is what it should do; it is the outer voices that need to drift
  against each other. Cost: 4 nodes per note and 2 per chord, so a 3-note chord goes from 16 to 20
  oscillators.
  Not done, and still on the table if it is still thin: the body highpass is fixed at 130 Hz while
  the median ensemble chord root is 185 Hz, so 97% of chords have their own fundamental inside its
  skirt; an octave-down saw layer; and narrowing the unison pan spread for stabs.
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 24 blends / 0 emergency handovers.

- **v1.304** — asked for: more variation in the arp, tone-wise and sequence-wise. It was one
  oscillator through one lowpass with a fixed 5 ms attack, playing every step of its rate at one
  fixed level -- deliberately plain, on the argument that the interest comes from the settings and
  the delay. Across a long set that reads as the same instrument playing the same mechanical run, and
  it is on a quarter of all tracks.
  **Every new draw comes from a FORKED PRNG** (`seed ^ 0x41525002`), the same discipline the corpus
  draws have used since v1.279, so the main sequence is untouched: verified over 1,500 tracks that
  every non-arp field, and every track CODE, replays byte-identical to v1.303. Only the arp is new,
  and only on tracks that already had one.
  **Tone.** A second oscillator on 45% of arps, with its own waveform and an interval drawn from
  sub-octave (most often), octave up, a fifth, or a detuned unison for width. The filter is no longer
  always a lowpass: 66% lowpass, 23% bandpass, 11% highpass -- a bandpass arp is thin and nasal, a
  highpass one is glassy and sits above the track instead of in it, and the per-song sweep drives
  whichever it is (inverted on a highpass, since closing a highpass means rising). Attack is drawn
  3-48 ms instead of fixed at 5, so an arp can blip or swell. A gentle tanh on 37%, using the
  memoised curves, so it costs one node and no allocation.
  **Sequence.** Four new shapes on 40% of arps, applied over the existing four directions:
  **converge** (outside-in), **diverge** (middle-out), **pinky** (every note answered by the top of
  the chord -- the thumb-and-pinky move), and **octJump** (every note answered by itself an octave
  up). A **rest mask** on 44%, 4, 8 or 16 steps at 55-95% density -- this is the single biggest one,
  because it turns a run into a rhythm. An **accent contour** on 50% so that rhythm has a shape.
  **Ratchets** on 24%, a quieter retrigger inside the step. And an **octave lift** on 30%, the whole
  line jumping up every 2 or 4 cycles, so it has somewhere to go.
  Measured over 1,971 arps: distinct patch-and-shape combinations go from **12** (3 waveforms x 4
  directions) to **2,273**. Node cost per note is 3 for the plainest and 6 for the fullest, against 3
  flat before. The composer log prints the whole patch, like the modular lane's:
  `arp patch: square + sawtooth-12 - bandpass 2100Hz +drive - updown/pinky 20 steps - mask 11010110 - accents - octave every 4`.
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 24 blends / 0 emergency handovers.

- **v1.305** — FORCE TRANSITION moved from HOW IT PLAYS to WHAT PLAYS NEXT, sitting directly under
  the REQUEST row, so that panel now reads theme -> tempo window -> request -> force -> set arc ->
  variance -> track code. The v1.240 grouping put it with the live gestures because pressing it is a
  performance move; the question it actually answers is "what plays next, and when", which is this
  panel's question. HOW IT PLAYS keeps jam, loop and close the night.
  Purely a move: the button, its id, its title and its handler are unchanged, and it is still painted
  from `state.forcePending` by `syncBtns` (v1.290). The HOW THIS WORKS description of the booth and
  the system reference were updated with it, since both name the controls group by group.

- **v1.306** — the five stage-1 defects from the external application review, each with the
  regression test the review asked for. All five reproduced against the source before being fixed.
  **A. Stopping a recording discarded queued audio, and reported success.** `segPump`'s loop ran
  `while(queue.length && writable && !R.closing)`, and Stop set `closing=true` -- so pressing Stop did
  not finish the queue, it abandoned it. The header was then patched to the bytes that HAD landed and
  the log said "recording finished". Reproduced exactly as the review described: three chunks queued,
  Stop pressed during the first write, one chunk written, two lost. `closing` now means only "stop
  ACCEPTING chunks"; it is checked by the producer and never by the drain. Stopping is a phase --
  detach the tap, drain every queued write, patch the header, close, report. The queue is bounded at
  64 MB (~3.5 min) and refusals are counted and announced, because losing audio is bad and losing it
  silently is worse. A rejected write is no longer swallowed when the recorder happens to be closing.
  `segNewPart`/`segClosePart` take the recorder explicitly rather than reading the global, which was
  a latent crash the moment a rotation happened during a drain. Tests: stop-during-backlog 3/3
  written, stop-during-rotation 4/4 plus a clean new part, a rejected write recorded and reported,
  and the bounded queue refusing past the cap.
  **B. MIDI export cut repeated notes short.** v1.283 handled a pitch retriggered inside its own tail
  by pushing an EXTRA note-off before the new onset -- and left the original off in the list at its
  old time, so the stale event arrived during the second note. There is one off per sounding note
  now: the event is kept by reference and MOVED. Note-offs are also ordered before note-ons at a
  shared tick, with an explicit rank so the tempo meta still leads the file (`0xFF & 0xF0` is `0xF0`,
  which would have sorted it last). Measured on one exported track: **955 orphaned note-offs before,
  0 after**, with every note-on closed exactly once and nothing under the 3-tick floor.
  **C. Track codes now carry their context -- TC3.** TC2 described what the composer was GIVEN, not
  what it read from the room. The night's MOTIF was a mutable global: save a code, let the motif
  change, replay -- **399 of 400** motif-quoting tracks came back different. And the opener's
  `speechBoost` was absent from the format although it gates a probability branch and therefore
  shifts every draw after it; composing with and without the flag differs on **31.5%** of openers
  (63 of 200). TC3 adds the motif as a trailing field and speechBoost as flag bit 4: both now **0**.
  TC2 and TC1 still parse, and a legacy code that quotes a motif it cannot name is flagged
  `motifMissing` rather than silently replayed against whatever is in the room. `wvStamp` fingerprints
  the DATA (WV_ALGO 4) -- probabilities, velocities, every top pattern and its count -- not just the
  corpus's shape: changing one probability, one velocity or one step of one pattern now moves the
  stamp, where none of the three did before.
  **D. One closing plan.** Closing was implemented twice and had diverged. The button composed inline
  with `camelot: cur.camelot` and `bpm: Math.max(116, (cur.bpm||124)-3)`, ignoring the tempo window,
  ignoring the exit key, and letting a `Math.max()` decide musical policy: at 100 BPM with a 90-110
  window it queued 116 BPM in the original key. The helper had been half-fixed in v1.283 but still
  floored on ambient techno's own band, which tops out at 122. `closingPlan()` states the rules once
  -- close in the key the outgoing record mixes OUT of, stay inside the window, never lift a set that
  asked to slow down, and if no closing style reaches that tempo say so and bend the STYLE, because
  the tempo is the promise and the style is the taste. The review's case now closes on chillwave at
  97 BPM in the exit key. Across eight sets: 0 lifted, 0 outside the window, 0 wrong keys.
  **E. The dropdowns are operable from the keyboard.** Hidden native selects redrawn as clickable
  `div`s had thrown away arrow keys, type-ahead, Home/End, Escape, the listbox/option roles and the
  selected state. Rebuilt with full ARIA combobox semantics rather than reverted, because the styled
  control is part of the instrument -- but a control only a mouse can reach is a picture of a control.
  The review's failing case (open the view picker, ArrowDown, Enter) now selects. With it: every
  fader has an accessible name taken from its row label, the M and S buttons carry `aria-pressed`
  kept in step by `refreshGridLabels`, the help modal is a real dialog that takes focus and gives it
  back, and there is a visible focus ring.
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 29 blends / 0 emergency handovers, plus five new regression
  suites (tRA-tRE) covering every reproduced defect.

- **v1.307** — the re-review of v1.305. Its two regressions, its harmony findings, and the second
  tier. Every claim was verified against the source before being fixed; the arithmetic on the
  isolator was re-derived rather than taken on trust, and it was exactly right.
  **The ECO toggle severed the pad's dry path, permanently.** Three `disconnect` calls shared one
  `try`, and the third of them -- `padLp -> padDry` -- is an edge the normal graph never makes.
  `AudioNode.disconnect(destination)` throws `InvalidAccessError` when there is no such connection,
  so the FIRST ever toggle threw there, skipped both reconnections, and the outer catch swallowed it.
  The two edges above had already been cut, so the pad lost its dry signal and kept only its delay
  and hall; the second toggle then threw on the first disconnect instead, so it never came back. One
  press -- or auto-ECO, which fires after two stalls in a minute without anyone touching anything --
  and the pad is thin for the session. Each edge is cut and made on its own now.
  **The isolator's Q was in the wrong unit, and it was the loudest thing in the file.** The Web Audio
  spec computes lowpass and highpass from `alpha = sin(w0) / (2 * 10^(Q/20))`, so Q on those two
  types is a dB figure. `1/sqrt(2)` therefore asked for linear Q **1.0848** instead of Butterworth's
  0.7071: each section +0.71 dB at its corner, 1.1768 for the two cascaded per branch, and an LR4's
  two branches sum IN PHASE at the corner -- **2 x 1.1768 = +7.43 dB**. So v1.276's fix for the
  crossover NOTCH replaced a -23 dB hole with a +7.4 dB hump, an octave wide, at 200 Hz and again at
  2.5 kHz, on every deck, whenever the bands sat at unity. Measured across the band, old vs new:
  +7.44 dB at 200 Hz, +7.44 at 2.5 kHz, +3.97 at 120, +2.07 even at 1 kHz where the two humps
  overlap. `BQ` is `20*log10(1/sqrt(2))` = -3.0103 now and the sum is flat to **0.07 dB**.
  **Read this before listening:** the broadband level drops about **3.5 dB**, and the ears are
  RELATIVE -- they balance tracks against a drifting set average, so they will not put it back.
  Everything since v1.276 was tuned over the top of that hump. Nothing has been added to compensate,
  deliberately: a make-up gain here would preserve the wrong tuning. Turn the master up and listen to
  the balance.
  The same unit bug is in the BS.1770 meter's stage-2 high-pass (Q 0.5 asked for linear 1.059) and is
  fixed. The "+5 dB for sub-dominated program" term the ears add on top is deliberately NOT touched
  in the same version: it compensates for K-weighting's bass blind spot and was tuned while both the
  meter and the isolator over-read the low end. Correcting the meter and removing its compensation at
  once is two changes pulling opposite ways.
  **The voicing remap assumed an ionian seventh.** It swapped 3<->4, 10<->11 and 15<->16, which is
  right only for ionian and aeolian -- and thirteen styles are neither. Psytrance is phrygian
  DOMINANT, so its third is 4 and the minor pool's b7 was rewritten to 11, which is not in the scale,
  while the bass, arp, lead and boxMel all walk 10: a maj7 over a b7, on the home chord, every bar.
  The six phrygian styles kept the natural 9 that no branch touched. One rule replaces the three
  substitutions: map each voicing member to the nearest pitch class in SCALE, ties downward, root and
  fifth pinned, third-less identity voicings untouched. Chord tones outside the track's own scale
  fall from **1.55% to 0.35%**, tracks affected from 5.6% to 1.0%, styles clean from 40 to **51** --
  the two that remain are wizard techno's and dark electro's deliberate tritone clusters.
  **And a finding the review did not have.** dub techno and ambient techno set `chReg = -5` -- a
  FOURTH, not an octave -- so their chords are built a fourth below the tonic. That is a real dub
  sound and is left alone, but the voicing was being reconciled against the scale as though it sat on
  the tonic, so the reconciliation was done for a root the chord does not have: the natural 9 landed
  on a pitch class the mode lacks. Reconciling at the offset keeps the character and loses the note.
  **The pad's third comes from the bar now, not the track.** `playPadChord` received notes already
  voiced for the bar and then, whenever `P.triad` was set, threw them away and rebuilt root/third/fifth
  from `tr.isMaj`. Measured over the tracks that carry both a close-triad pad and a moving plan, the
  pad sounded a different third from the stab at the same instant on 4.7%; now 3.1%. (The review
  expected "most" -- that was inferred statically; the pad only lands every 2 or 4 bars, so the
  windows rarely coincide. The residue is the phrase-end IV lift, which is a licensed passing major.)
  The ninth also follows the mode instead of a hard +2.
  **Second tier.** The pre-match lead asked `blendLenFor()` how long the blend would be in order to
  decide how early to ride the pitch -- but that is evaluated with `preMatch` still false, so it
  returned the length already docked by the very gap the ride was about to close. Every 8-30 BPM move
  earned a beat-matched EIGHT-bar blend: the ride succeeded and bought nothing, making the v1.283 work
  inert in exactly its own case. It measures against `blendCapFor` now. The 8-bar phrase floor was
  applied after the remaining-bars clamp, so `rem=4` came out as 8 and the outgoing died through the
  "ran out" path FORCE TRANSITION can reach; below a phrase there is no phrase to align to. The
  deck-reuse reset wrote `Q.value` under a scheduled `setTargetAtTime`, where the spec says the
  automation wins, so the resonance reset was ignored and a new record inherited the last one's Q; it
  schedules now, on the same clock as the rest of that reset. And `commissionNext` has the try/catch
  `commissionCloser` has had since v1.283, in both places it can fail -- the planning body and each
  dispatched step -- so a throw can no longer leave `commissioning` raised with the 10-second
  watchdog as the only rescue.
  **tests/g-isolator-sum.js** is the gain-staging self-test the review asked for: it models the
  spec's own biquad coefficients, reads the app's actual filter values out of `index.html`, and
  asserts the three bands sum flat. It is the test that would have caught the v1.276 regression on
  the day it was written. With f-eco-pad-path.js the suite is now seven files; `node tests/run-all.js`
  reports **7 suites, 0 failed**.
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 25 blends / 0 emergency handovers.

- **v1.308** — group A of `open-items.md`: the whole sound and signal path, items A1 through A10.
  **A1. The kick-grid guard was starving the corpus tables.** The clap, snare and perc stems were
  extracted with the kick bleeding into them, so the corpus puts most of its mass ON the anchors --
  and the guard exists precisely to keep percussion off the kick. Both statements are right; they
  were being resolved by REJECTION. A top pattern was drawn from the full weighted list, tested,
  thrown away and retried six times, and the mutation made it worse, because the ADD move is weighted
  by `e.p`, which is highest at the anchors, so it put a hit straight back on 0/8. Measured on the
  tech tables: **50% of clap draws and 83% of perc draws** came back null and fell through to Euclid,
  while the modal and the composer log both went on calling the percussion corpus-driven. Three
  changes, all keeping the draw grounded in a real bar: draw from the SURVIVING mass with the weights
  renormalised over it; when nothing in the list is legal, REPAIR a real pattern by moving its anchor
  hits to the nearest step the corpus likes rather than abandoning it; and under `avoid`, stop the
  mutation working against itself -- ADD never targets an anchor, REMOVE prefers one. Clap **50% ->
  0%**, perc **83% -> 0%**, with 238 distinct clap patterns and 140 perc across 4,000 draws, 68-69%
  of them verbatim from the top list and the rest within two moved steps. And the honesty half: the
  track records which lanes really came from the records (`wvGot`) and the composer log prints it,
  so a lane on Euclid says so.
  **A2. The compressor make-up model was a sketch of the curve, not the curve.** `compCurveDb` put a
  quadratic knee CENTRED on the threshold; the shared Chromium/WebKit/Gecko kernel uses an
  exponential knee over [threshold, threshold+knee], above the threshold only, with the knee constant
  solved so the slope reaches 1/ratio exactly at the far end. Both differences push the same way, so
  every `trueUp` over-cancelled and every stage came out quieter than written. The kernel is ported
  (including its own fifteen-step bisection for k) and reproduces the review's measured figures
  exactly: master comp at COMPRESSION 50 **7.13 dB** real against 9.00 modelled, glue 3.35/4.20, deck
  mxComp 1.96/3.36, padCmp 3.99/5.76, cCmp 3.27/4.91. Deck-to-master that is about **4 dB** of
  make-up the chain was cancelling and never applying. `mfxRide` also moves the deck compressor's
  threshold as far as -15 dB and left `mxTrue` parked on the make-up for -6, handing back ~3 dB of
  unwritten gain exactly where the section is already loudest; the trim follows the threshold now.
  **A3. The per-note drives had no headroom.** v1.283 gave the four BUS shapers a curve over a +/-3
  domain with a matching 1/3 trim; the per-NOTE drives were left on the +/-1 table on the argument
  that their input is normalised -- and it is, to `2.3/sqrt(n)`, which is 1.63 for a two-note chord,
  1.33 for three and 1.15 for four. Detuned saws align periodically, so the top of every beat cycle
  was shearing flat. The ensemble, dubstab, hoover and bass-ladder drives take the HR curve behind a
  trim now: identical below 0 dBFS to the bit, still curving above it.
  **A4. The duck click was back on browsers without `cancelAndHoldAtTime`.** The fallback did
  `cancelScheduledValues(t)` then `setValueAtTime(prm.value,t)` -- and `prm.value` is the value NOW,
  a lookahead earlier than `t`. Cancelling removed the in-progress recovery ramp, so the parameter
  sat at the duck FLOOR for the whole window and then STEPPED at `t`, which is the exact artefact
  `cancelAndHoldAtTime` exists to prevent. `duck()` and `duckRumble()` leave their ramp shape on the
  parameter and the fallback re-computes what it would have reached at `t`.
  **A5. `setEco` was re-parking both decks mid-transition.** It re-runs `applyMfx` to pick up its
  wet-path changes, and `applyMfx` also parks the isolator bands, the drive stage and the gate --
  right at a load, wrong here. Auto-ECO fires from the stall guard, i.e. DURING a blend: kick
  discipline kills the incoming's low band at load and only trades it at the midpoint, and the stall
  guard itself preserves the non-primary deck's band value -- and this undid both, so two kicks
  shared the sub for the rest of the blend and any burnout's drive climb was cancelled. `applyMfx`
  takes a `wetsOnly` flag and `setEco` passes it.
  **A6-A9.** `playChord` takes the channel it is playing on, so the PAD fader no longer carries a
  hidden extra x0.68 and muting CHORDS no longer silences the pad. Six voices -- kick, 909 handclap,
  perc 2, perc 3, bass and `playChord` itself (about twenty oscillators) -- return before building
  anything when their channel is muted. The PHAT sub-octave connects past the 130 Hz body highpass
  and on a dub voicing landed at 24-46 Hz, under the speaker and in the kick's way; below 40 Hz it
  plays the octave up. And the master saturator's oversampling goes through `OS()` like the other
  nine shapers instead of being hard-coded to 4x past ECO.
  **A10. Measured, and the answer was the opposite of the recommendation.** The review advised
  dropping the ears' "+5 dB for sub-dominated program" term along with the K-filter fix, reasoning
  that the meter had been over-reading the sub. It had -- but by far less than the correction takes
  away: against the old filter the corrected one passes **6.5 dB less at 38 Hz, 5.6 less at 50, 3.4
  less at 70**. The wrong Q was an accidental bass lift doing part of the compensation's job;
  removing it widens K-weighting's blind spot, so the deliberate term is MORE justified, not less.
  The isolator fix points the same way: its old hump sat in the term's MID band (+2.97 dB average)
  and only clipped the edge of its LO band (+1.45), so flattening it moves the lo-minus-mid the term
  reads **+1.56 dB toward lo** -- the hump had been masking the very imbalance the term exists to
  find. The term stays, and if anything now slightly under-compensates.
  **A note on level.** A2 gives back about 4 dB deck-to-master that v1.307's isolator fix had just
  taken away as -3.5 dB broadband. The two nearly cancel in loudness, for entirely different reasons,
  and the tone is now right in both places. Still worth a listening pass rather than trust.
  Two new suites, `tests/h-lane-gating.js` and `tests/i-corpus-draw.js`; `node tests/run-all.js`
  reports **9 suites, 0 failed**. Verified: 4,000 tracks 0 throws / 0 code round-trip differences,
  20,000 ticks at 174 BPM 0 throws, 200,000 ticks (~83 min) 0 throws / 32 blends / 0 emergency
  handovers.

- **v1.309** — group B of `open-items.md`: harmony and composition, items 11 through 16. One of them
  turned out to be a correction to my own v1.307 work.
  **B11, and a flaw in the v1.307 rule it exposed.** v1.277 substituted 3<->4, 10<->11 and 15<->16,
  which is right only for ionian and aeolian. v1.307 replaced that with "map each voicing member to
  the NEAREST pitch class in SCALE" -- better, and still wrong, because proximity is not function.
  Pitch class 3 sits one semitone from both 2 and 4, so on a tie the rule took the lower and turned
  the chord's THIRD into a second: soul house's m11 `[0,3,7,10,17]` under a lydian pivot came out
  `[0,2,7,9,16]` -- every note in the scale, no wrong notes, and no longer the chord it was drawn as.
  The general statement both attempts were reaching for is that a chord degree should be the mode's
  version of THAT degree. A voicing is a stack of diatonic degrees, so each member is mapped to its
  degree and the degree read out of SCALE. That subsumes all three old substitutions, reaches the
  second, fourth and sixth which none of them touched, and handles the extensions above the octave by
  construction. The same m11 now comes out `[0,4,7,11,18]` -- Cmaj7#11, which is what lydian's
  eleventh IS; phrygian dominant's minor pool comes out `[0,4,7,10]`, a dominant seventh. Measured:
  chord tones outside the scale **0.22%**, and across soul house, jazz electronic, organic beats and
  chillwave **100% of chords keep a third**, reading as m9, m11, maj7 and maj9 rather than as
  whatever was nearest.
  **B12. The tonic pedal was being undone by the note fitting.** `hB` holds the bass root at home when
  a track takes a pedal -- and then handed `M.h` to `harmNote` anyway, which builds its chord tones
  from the ALTERNATE chord and pulls every beat, every held note and every accent onto it. The pedal
  kept the root still while the fitting moved everything around it, so the promise survived only on
  the weak notes nobody fits. It is on for the whole atmos wing and about a quarter of the rest.
  Under a pedal there is no chord to fit to, so `harmNote` is passed null.
  **B13. Two draws that made the corpus change the composition.** The prc2 re-draw spent two `r()`
  calls only when two corpus draws happened to collide, and the stab fallback velocity one call only
  when `wvVel` returned null -- so the stream after them moved depending on whether the TABLES were
  loaded, which is the one thing a seed is supposed to guarantee. Both are drawn unconditionally and
  discarded now, as the hats, open hats, clap and snare arms have done since v1.283.
  **Measured, and only partly solved:** composing 1,200 seeds with and without the corpus, the
  non-pattern content diverged on **534** tracks before and **488** after. The two named sites are
  genuinely fixed; the residue is structural and larger than the finding. Downstream writers read the
  PATTERNS -- the low tom searches `FIELD.free()`, the groove contract answers the bass, `chdAns` and
  `hatLean` count onsets -- so a different drum pattern legitimately spends a different number of
  draws. Making the whole composition corpus-independent means drawing every pattern from the forked
  stream and making those writers pattern-shape-independent, which is a different and much larger
  change. Logged as its own item rather than left implied by a half-green tick.
  **B14. The v1.297 tGenre sweep finished.** `cplW`, the perc-FX delay division, `driveBuild`,
  `granPad` and `use808` still keyed off the commissioned name, so a 5/95 blend got the 5% side's
  behaviour -- the exact defect v1.297 documents fixing everywhere else. All five read `tGenre`.
  **B15.** Both pad blocks gate the ninth on `majQ`, the quality the track came out PLAYING, rather
  than one on `majQ` and the other on `isMaj`, the quality the pivot was asked for. They differ on
  braindance and downtempo, where the old flag could hand a "minor tracks only" ninth to a major
  track.
  **B16.** `triadAt` took the major third whenever both thirds were diatonic -- which happens in
  phrygian dominant at degrees 1 and 4 -- with no rule behind it, so a plan chord in a dark minor mode
  could arrive major purely because the scale contained the note. The tie now goes to the quality the
  track is in.
  **B17** stays open by choice: wizard techno's `[0,6,13]` and dark electro's `[0,6,12]` are the last
  out-of-scale chord tones in the file and they are deliberate modal identities.
  While here, the semicolon that sat inside a trailing comment (item 34) is moved -- correct today
  via ASI, and swallowed by any reformat that joins those two lines.
  Two new suites, `tests/j-corpus-determinism.js` and `tests/k-voicing-degrees.js`;
  `node tests/run-all.js` reports **11 suites, 0 failed**. Verified: 4,000 tracks 0 throws / 0 code
  round-trip differences, 20,000 ticks at 174 BPM 0 throws, 200,000 ticks (~83 min) 0 throws /
  21 blends / 0 emergency handovers.

- **v1.310** — group E of `open-items.md`: data, docs and hygiene. Small items, but two of them were
  the app telling the user something untrue.
  **E31. The corpus mismatch is announced on every path that replays a code, not one of five.**
  `parseTrackCode` detected it and exactly one caller said so -- the CODE box. Favourites, the history
  replay button, the resumed night and `?edit=` all parsed the same field and stayed silent, and
  favourites are precisely the codes that outlive a corpus change. One `warnCorpus()` now serves all
  five. The compare is case-insensitive too, since the regex that reads the stamp is `/i` and the
  compare was not.
  The wording is also honest about the blast radius. It used to say the drums may differ; in fact the
  writers downstream of the patterns read them -- the groove contract answers the bass, `chdAns` and
  `hatLean` count onsets -- and spend a different number of draws when the pattern differs, so the
  composition after them moves too. Measured over 1,200 seeds, some part of the track beyond the
  drums differs on about 40% when the corpus is absent. **This is the agreed mitigation for
  open-items #51**, which is scheduled to land with the shared performance planner (#49) because any
  fix for it re-rolls every existing track code exactly once, and that cost should be spent once.
  Until then the guarantee is not "your codes are corpus-proof" but "you are told", on every path.
  **E32. The corpus documentation claimed a dataset that is not in the file.** The modal and the
  script comment both listed EDM-HSE, 8,000 house loops. There is no house family in the tables:
  four ship, and only one of them carries a clap, a snare or a perc table. The modal now says exactly
  what is there -- tech (35,340 kick bars, 29,810 hat, 14,648 perc, 4,155 snare, 3,592 clap), tr9 and
  tr8 (kick, hats, open hats each), and the symbolic nrg stab set -- and says that the styles asking
  for a house family fall through to tech. The composer's own `wvPref` list, which is where the claim
  came from, keeps its `"house"` entries as a forward hook and now says so: `wvFam` filters them out
  today, and they are the right preference the day a house table is extracted. (The second half of
  this finding -- the log claiming corpus for every track -- was fixed in v1.308 with `wvGot`.)
  **E33. Both index counts are checked, and where it can be seen.** Track codes carry a style INDEX
  and a persona INDEX, so inserting or reordering either list silently repoints every code ever
  written. Only the style count was checked, only into the console, and `PERSONA_COUNT_AT_V1283` was
  declared and never read. Both are checked now through one `idxWarn()` that also reaches the DJ log,
  because a mismatch means saved favourites are suspect and the console is the one place nobody is
  looking. The persona check sits with `PERSONAS` rather than beside the constant: `PERSONAS` is a
  `const` declared 166 lines later, and `typeof` on a binding in its temporal dead zone THROWS --
  inside that `try` it would have silently taken the style check down with it.
  **E34** was already done in v1.309, with the `tGenre` sweep that touched the same line.
  One new suite, `tests/l-corpus-mismatch-paths.js`; `node tests/run-all.js` reports **12 suites,
  0 failed**. Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at
  174 BPM 0 throws, 200,000 ticks (~83 min) 0 throws / 30 blends / 0 emergency handovers.
- **v1.311** — groups **C** and **D** of `open-items.md`: transport/DJ/state, then export, render and
  UI. Thirteen findings, all from the v1.305 re-review.
  **C18. A resumed style that this build does not have.** `state.curStyle` came back off
  localStorage unvalidated, so a night saved by an older build (or a hand-edited snapshot) could
  resume into a style name with no profile behind it. It now falls back to `deep minimal` and says so
  in the DJ log rather than failing on the first commission. `commissionNext`'s prelude, which the
  v1.307 pass left outside the `try/finally` that guards the body, is inside it.
  **C19. `state.retryN` resets on every success path.** Confirmed by reading rather than assumed:
  three isolated failures spread over a night can no longer accumulate into a style being stood down.
  **C20. The last two `NOW()`-for-`when` uses.** The double-drop fader snap and `sizeHarmonicDelays`
  both automated against the current time instead of the time the event was scheduled for --
  which on a hidden tab, where the lookahead runs a full buffer ahead, is wrong by up to 2.4
  seconds. Both take the scheduled `when`.
  **C21. One scheduler helper for both passes.** The second pass omitted the `state.loopOn` bar
  decrement, so a LOOP engaged on exactly the step a deck was late for would have run 16 bars
  instead of looping. Unreachable in practice; the two passes are now the same function, which is
  the real fix.
  **D22. The offline render waits for its samples, and the seeded stream is its own.** A render
  raced the ambience/vox/break decodes and wrote whatever had landed, so the same seed gave
  different files depending on the network. Outstanding media is now tracked and awaited (capped at
  8 s so a dead fetch cannot hang a render). Separately, three draws that consumed the seeded `RND`
  stream from fetch-timing-dependent code -- the sample bags, the crash pan, the speech position --
  now use `keyRnd()`, an FNV-1a of the seed and a name, so their values no longer depend on the
  ORDER in which files finished arriving.
  **D23. The batch/edit child reports its failures.** Two unguarded throw points and no
  `unhandledrejection` handler meant a child that died left the parent waiting on its 15 s boot
  timer with nothing to say. `postErr()`, `window.onerror` and the rejection handler are installed
  BEFORE the probe runs, and the deferred `renderSet()` is wrapped both ways.
  **D24. `renderSongDef` escapes what it did not write.** Ambience, vox, break and kit names come
  from the sample manifests -- files on disk, not the composer -- and a quote in a filename closed
  the `title` attribute. The only security-adjacent finding in any of the four documents.
  **D25. The opus recorder constructs before it connects**, so a `MediaRecorder` constructor throw
  no longer leaks a connected `MediaStreamDestination` that nothing will ever disconnect; and the
  button label follows the STATE rather than the attempt, so dismissing the folder picker -- a
  cancel, not an error -- stops leaving `REC ...` on screen forever.
  **D26. The clock worker's liveness check, in two parts.** The one-shot at 900 ms treated a stale
  `lastTick` as a dead worker, but worker messages are delivered on the MAIN thread's queue and the
  first second of a set is the busiest it ever gets -- so a healthy worker could be terminated for
  being queued behind the opening commission. It now asks only whether the worker has EVER ticked.
  And it is no longer only a one-shot: a 2 s watch rescues a worker that dies later, which the
  watchdog inside `tick()` could never do, because it lives inside the thing that stopped running.
  **D27. The LUFS meter runs on the audio clock.** It fired every 6th animation frame and called
  that 100 ms, which is true only at 60 Hz: on a 120 Hz display the "400 ms" gating block was
  200 ms, the short-term window 1.5 s, the 1-hour integrated history 30 minutes, and the ears'
  auto-trim decided after 3 seconds of a track instead of 6. The frame now only wakes the check;
  a 95 ms audio-clock gate decides. It is also called from `tick()` while the tab is hidden, since
  `requestAnimationFrame` stops there and the integrated reading used to cover only the part of the
  night the user was watching.
  **D28. A render page has no live desk.** `?render=` and `?edit=` draw the full interface, but
  PAUSE called `AC.suspend()` on an `OfflineAudioContext` and CLOSE / JAM / REQUEST / FORCE mutated
  the set being written to the file. The controls are shown, dimmed and inert -- CSS for the
  pointer, a capture-phase guard for everything else. The DJ log stays readable.
  **D29. The sample layers wait on the load, not on a clock.** v1.298 capped the retry polling at
  forty tries, which stopped the runaway but put a DEADLINE on the network: 40 x 250 ms is ten
  seconds for the ambience manifest, so on a slow connection the opener's sixteen bars of quiet
  never got their bed and nothing tried again until the next record. Polling was the wrong shape.
  Each library settles once and tells whoever is waiting (`libWhen` / `libDone`); stale waiters are
  harmless because every callback re-checks that the deck still holds the record it was asked about.
  **D30. A batch child is not a pageview.** Every child frame loaded the Google tag, so a 20-track
  batch read as 21 visitors. The tag is gated on the absence of `?post=1`.
  One new suite, `tests/m-render-and-libraries.js` (22 checks across D25-D30, including a
  measurement of the LUFS sample rate at 30 / 60 / 120 Hz and both branches of the analytics gate);
  `node tests/run-all.js` reports **13 suites, 0 failed**. Verified: 4,000 tracks 0 throws / 0 code
  round-trip differences, 20,000 ticks at 174 BPM 0 throws, 200,000 ticks (~83 min) 0 throws /
  25 blends / 0 emergency handovers, a full resume with every control set 0 throws.
- **v1.312** — group **F** of `open-items.md`, the structural half of the 88-item code review.
  **F35. The seven per-style appetite tables are data.** `brkWT`, `ilWT`, `tomWT`, `padWT`, `modW`,
  `fxWT` and `gearW` were function-local literals inside `composeTrack` — rebuilt on every
  composition and, more to the point, invisible from anywhere else, so adding a fifty-fourth style
  meant editing seven places inside one 1,400-line function and nothing could check them. They live
  at module level as `BRK_W`, `IL_W`, `TOM_W`, `PAD_W`, `MOD_W`, `FX_W`, `GEAR_W`, beside `TURN_W`,
  which always did. And now that they can be seen they are checked: `styleCoverage()` reports any
  style missing from the four tables that have a non-trivial default, once, to the console and the
  DJ log. The three OPT-IN registers are deliberately not checked — a style absent from `BRK_W`,
  `MOD_W` or `GEAR_W` has declined the broken kick, the modular lane or the gear change, which is a
  decision, not a gap.
  **F40. The validator finds its note lanes instead of listing them.** Seven were named by hand, so
  every melodic lane written since — the ghost line, the vox hook, the vocoder line — was
  unvalidated with nothing saying so. `noteLanes()` walks the composed track and finds them by
  SHAPE. Measured over 3,000 tracks: it finds the same seven, plus **three that nothing had been
  checking**, and strips nothing valid (0 repairs across 3,000 tracks).
  **F36. `dur` means seconds.** `playChord` multiplied it by 1.25, then pad mode multiplied it again
  by 1.9, and the one caller that cared about real length undid both by hand with
  `(1.15/(1.25*1.9))`. The stretch is a property of the playing mode, so it is a named table
  (`CHD_HOLD`) the callers apply where they can see it; the pad now asks for the 2.3 bars it means.
  Verified identical to the bit: 4.4160 s either way.
  **F38. A failed commission is retried, not re-planned.** Everything from the persona rotation to
  the finished spec was inline at the top of `commissionNext`, so a compose failure — which clears
  `commissioning` and lets the watchdog call it again a bar later — made a NEW commission: the
  persona rotation advanced twice, a key-journey hop was spent, the tempo and blend partner were
  redrawn. Planning is `planCommission()` now, and a failed spec is kept on `state.retrySpec` and
  handed straight back. Three attempts at the SAME commission, which is what the message beside it
  has always said.
  **F39. The field is as long as the bar.** `FIELD` was a hard sixteen with every write folded
  through `%16` — right for 51 styles and a fiction for the two drawn on a 14- or 10-step cycle,
  where steps 0 and 14 collided in the published field. Measured: 51 odd-cycle tracks in 4,000, all
  now carrying a field their own length; the 16-step styles are untouched.
  **F41 moved to v1.313** (it re-rolls track codes) and **F37 was measured and declined** — see below.
  **F37. One WaveShaper per chord instead of one per note: measured, and NOT done.** A waveshaper is
  not linear, so distorting each voice and summing is a different signal from summing and distorting
  once. On the app's own curve, level-matched: sharing raises non-harmonic energy from −16.6 dB to
  −7.9 dB on a minor triad (−13.8 → −8.5 on a five-note m11) and the null-test residual is −8.5 dB,
  so a third of the signal is different, at 2–4 dB less level. What it would buy is 4 nodes per
  chord — **1.8%** of the nodes a chord builds, and zero on seven of the nine chord engines.
  A different instrument to save 1.8% of the cheapest nodes in the graph. The measurement is in
  `tools/f37-shared-shaper.js` and its result is written into the source beside the drive.
  Two new suites, `tests/n-tables-and-lanes.js` and `tests/o-hold-spec-field.js`.
- **v1.313** — group **G** of `open-items.md`, the application review's stages 2–4, minus the four
  UI items (42–45), which are deferred by choice — see `open-items.md`.
  **G46. Selection is three questions, not one number.** `scoreTrack` was five lines that added up
  bass-off-the-kick, a percussion count near eighteen, "has chords", "has a lead" and the length of
  the bassline — the same exam for every style, when eighteen onsets is a busy dub techno record and
  a thin drum & bass one. It is `validScore` (does the track obey the rules of its own style),
  `intentScore` (does it realise THIS commission — energy, key, tempo, and the identity mechanisms
  its style exists for, weighted by the odds the profile declares) and `fitScore` (does it belong
  after this record, at this hour), each 0–1 and each able to say why. Measured over 2,000
  commissions: **valid 1.000** — the composer holds its own rules — with intent at 0.83 and fit at
  0.75, so the other two are not free marks. The curation tiebreak now passes the spec, the
  outgoing record and the night phase, and prints the four sub-scores and the top fault.
  **G47. The performed arrangement is judged at section level.** `arrangeScore` reads the section
  plan and the lane masks rather than the patterns: how many sections, whether the energy moves and
  comes back down, whether the peak is prepared, whether the lane masks actually CHANGE, whether the
  sections are whole phrases. A track whose eight sections all carry one mask — a loop with names on
  it — used to score exactly as well as one that opens, builds, drops and leaves; it now scores 0.46
  against 1.00 with identical patterns. It is style-relative too: `strip`, `tool` and `rolling` are
  grammars whose whole idea is that nothing announces itself, and they were scoring 0.60 for keeping
  their promise until that exception was written.
  **G48. A fixed-seed listening benchmark.** `tests/benchmark.js` — twenty fixed commissions
  spanning the graph (four-floor and broken, 92 to 174 BPM, every harmony wing, the styles with a
  signature mechanism and the ones whose identity is having none), each composed from a fixed seed
  and summarised the same way every time. `--save` records them, `--diff` prints only what moved.
  It is deliberately not in `run-all.js`: these numbers are supposed to change.
  **G49. One performance planner.** The MIDI export re-derived what playback does, and by v1.312 the
  two had drifted in four places, each a feature the export silently did not have: the ROOTLESS
  voicing, the voice-leading FOLD on a `prog` plan, the v1.309 TONIC PEDAL exemption, and the arp's
  rest mask, accent contour and octave lift (v1.304) together with the lead's gear change. `PLAN`
  states each pitched lane once and playback, the export and the pad all read it. Verified across
  1,200 tracks — 419 rootless, 366 with a pedal, 290 with an arp — 0 disagreements.
  **Item 51. Composition is corpus-INDEPENDENT.** v1.279 forked the corpus DRAWS so a missing table
  could not shift the main stream; that was half of it. The bass writer writes into the holes the
  kick leaves, the stab velocities are drawn per stab, and three couplings read the drawn patterns —
  so the NUMBER of `r()` calls still depended on the corpus, and everything drawn afterwards came
  out different. Measured over 1,200 seeds, with the tables and without: the voice patch differed on
  **424** tracks, the groove on **410**, the harmony plan on **346**, the title and artist on ~**390**.
  All four are now **0**. The bass writer draws from `rb`, the couplings and the stab velocities
  from `rc`; instrumented at six checkpoints through composition, the two runs are now call-for-call
  identical (0 of 200 seeds diverge). What still differs is the drum patterns and the four things
  computed FROM them — the auto-gain, the stab steps, the chord send level and the couplings —
  which is the corpus doing its job.
  **Track codes are TC4.** Same eleven fields in the same order; what changed is that item 51
  re-rolls every seed exactly once. A TC1/TC2/TC3 code still parses and still composes a good track
  with the same style, key, tempo, energy, persona and blend — it is simply a different take, and
  the app says so on every replay path rather than quietly playing something else.
  **Code review 401. The voice budget counts every lane.** `percX` — two or three extra polymetric
  percussion voices — was written below the budget block and invisible to it, so a style declaring
  `budget:4` could ship four lanes plus three more on top. The budget and the auto-gain that reads
  what survived it now happen once every lane exists. Verified: 0 of 151 budgeted tracks over.
  **G50. The module split is a deliberate non-change, and the threading half has numbers.** Being
  one file is a property of the thing: it opens from `file://` with no server and no build step, it
  is one attachment to send someone, and the file that runs is the file you edit. ES modules cost
  all three. What the review is really pointing at — a 13,000-line file is hard to navigate — is
  answered where it can be, by continuing to lift data out of functions into named tables and to
  split big procedures into named ones. And the measurement it asks for first now exists and stays
  switched on: `PERF` records scheduling lateness and main-thread task length, `perfReport()` prints
  the percentiles, and the SESSION panel shows the short version. Over 200,000 ticks (~83 minutes of
  set) in the harness: tick p50 under 0.001 ms, p95 0.019 ms, p99 0.035 ms, worst 4.4 ms, nothing
  over 140 ms. The one expensive thing is composition, which already runs in its own `setTimeout`
  with the lookahead widened to 0.9 s around it.
  Three new suites, `tests/p-judging.js`, `tests/q-scheduling-health.js` and
  `tests/r-planner-and-streams.js`; `node tests/run-all.js` reports **18 suites, 0 failed**.
  Verified: 4,000 tracks 0 throws / 0 code round-trip differences, 20,000 ticks at 174 BPM 0 throws,
  200,000 ticks (~83 min) 0 throws / 27 blends / 0 emergency handovers, a full resume 0 throws.
- **v1.314** — application review **44**: the opening screen leads with one line.
  It opened with 195 words before the button: a personal note about music theory and the
  conservatory, then the Composer / Renderer / DJ architecture. Neither is wasted — but both answer
  "what IS this", which is a question people ask *after* they have heard it, and until then they are
  195 words standing between someone and the thing they came for. The screen is now the title, one
  sentence — *"Dance music composed, played and mixed live in your browser — nothing here is a
  recording, nothing repeats, and it does not end"* — the START button, RESUME where it always was,
  and an **About** disclosure holding both paragraphs verbatim. 26 words before the button instead of
  195; 192 words one click away instead of gone. `<details>`/`<summary>`, so it is keyboard- and
  screen-reader-reachable with no ARIA of its own, and `#overlay` scrolls now in case About outgrows
  a short window. One new suite, `tests/s-opening-screen.js`, which checks the lede is short, the
  button comes before About, both paragraphs survive intact and both handlers still find their
  buttons; `node tests/run-all.js` reports **19 suites, 0 failed**.
  **42, 43 and 45 remain open by choice** — they move panels and change what the app decides at
  startup, and they want a written proposal first.
- **v1.315** — the second half of application review **49**, which v1.313 left undone and the
  changelog entry for it overstated.
  v1.313 put the four PITCHED lanes behind `PLAN` and stopped there. The MIDI export still read the
  track itself for all nine drum lanes, and the pattern GRID read it a third time — three
  implementations of the same question, which is how they drift. They had:
  **The odd cycle was missing from two of the three.** Playback folds the rhythm section through
  `tr.oddL` (`d.step % oddL`); the export had no mention of `oddL` anywhere and the grid had none
  either, so on a 14- or 10-step track both wrote a kick and a snare that never rotate against the
  bar the way the set does. The fold now happens once, inside `PLAN.drums`.
  **And the export was dropping lanes the composer writes.** Measured over 600 tracks, the file now
  carries what it used to leave out: the **pad** (42.8% of tracks — never exported at all), the low
  **tom** (21.0%), the three vocal melody lanes — ghost, hook, mantra (9.0%), the **modular**
  register (5.2%), the **triplet** grid (5.0%), the 909 **ride** (2.7%), the **music box** (2.5%),
  the **drop riff** (2.2%), the percussion **orchestra** (1.8%) and the **anthem** (1.3%) — which on
  uplifting trance is the track's entire melody. New channels: 4 pad, 5 anthem, 6 vox melody,
  7 music box and drop riff, 8 modular; tom, ride, percX and the triplet grid join the GM drum
  channel (41, 51, 82/64, 36/50).
  Two honest limits are written into the source rather than papered over. The modular lane is a
  Turing machine whose register mutates as it plays, per deck, so there is no single symbolic answer
  — the file carries the register as COMPOSED, which is where every performance of it starts. And
  the three vox lanes carry a repitch OFFSET, not a note, so they are written as the contour in the
  track's own register.
  Playback reads `PLAN.drums` for its composed onsets too, so the three readings are now one. The
  performance layer is untouched and stays where it belongs: the turnaround kill, the cue answers,
  the fills, the phrase edits, the kit substitution, the foreground gut and the jam's open hat are
  not written into the track and have no business in a planner.
  New suite `tests/t-planner-drums.js`, whose interesting half is DIFFERENTIAL: it runs the real
  scheduler over 5,120 steps with every performance layer switched off, records which voices
  actually fire, and checks the planner never claims a lane playback leaves silent — 0 mismatches.
  `node tests/run-all.js` reports **20 suites, 0 failed**; the benchmark reports 0 of 20 commissions
  moved, which is the point: this changes what the export WRITES, not what the composer composes.
- **v1.316** — four reports from listening, three of them one bug.
  **THE SET COULD STOP DEAD WHILE THE TAB STILL SHOWED AUDIO PLAYING.** `mxFlt`, the master
  tape-delay line, is created in `mkDeck`, wired into the master chain and driven by the flutter
  LFO — and was **never returned on the deck's audio object**, so all thirteen `A.mxFlt` reads in
  the file were `undefined.delayTime`. Every one of them threw. The v1.311 scheduler guard then
  caught the throw and skipped the rest of that step, so: the REWIND spinback never spun, the tape
  delay never parked after a slam or a handover, the jam's pitch-lurch ride did nothing — and, worst,
  `endTrack` died two thirds of the way through. Everything below the throw never ran: the finished
  record's **ambience and drone were never stopped**, its deck gain was never faded, `d.track` was
  never cleared, the played counter never advanced, and closing the night never reached the line
  that stops the transport. Measured over 250 minutes of set: **70 swallowed exceptions, 50 of them
  inside `endTrack`** — one every three and a half minutes. That is the total stop, and it is also
  a large part of the glitching, because each one is a scheduling step that never finished.
  Now 0. One word, twenty months late. `tests/u-deck-audio-exports.js` checks every name the source
  reads off a deck against what `mkDeck` actually returns — 44 names, 196 reads, all present.
  **THE PAD WAS DISTORTING**, for two reasons, both measured.
  First, `laneGuard`'s knee was a flat 0.7 of its ceiling — it starts bending 3.1 dB *below* the
  number it exists to enforce. On a transient lane that is character; on the pad it is the whole
  section. Measured: the median pad reached 0.583 with one chord and 0.770 with the 15% legato
  overlap, against a knee at 0.595 — so the pad lane's **safety device was soft clipping
  continuously, every bar**. The knee is now an argument: the pad asks for 0.92 of a 0.95 ceiling,
  the stabs keep 0.7 because a stab *is* a transient.
  Second, the ensemble's output level depended on how many notes the chord had. `nrm` normalises
  what each note puts *into* the drive, which is right — but the n notes then sum, and nothing
  normalised that, so a two-note chord arrived at 0.524 and a five-note one at 0.668: a **5.2 dB
  spread** decided by nothing more musical than whether the pad drew a triad or a full voicing. That
  is why the distortion came and went. Scaled by `sqrt(3/n)`, so a three-note chord is unchanged and
  the spread closes to 1.2 dB. The median pad is now clean at every note count; only the loudest pad
  in the catalogue with a five-note voicing and two chords overlapping grazes the knee, by 0.18 dB.
  The stabs have the same property and are deliberately left alone — a transient sits well under its
  guard, and moving its level would be a tone change nobody asked for.
  **A PLAIN MINOR CHORD NOW CARRIES ITS NINTH**, voiced at the bottom with the root left to the
  bassline. In C minor: **D – Eb – G**. It was the most ordinary sound in the file and a third of
  every chord drawn — `[0,3,7]` on 16.3% of tracks and `[0,3,7,12]`, the same chord with the root
  doubled on top, on another 15.9%. Written as interval 2 and read through the mode, so the six
  phrygian styles get their b9 (Db – Eb – G) rather than a note their scale does not have. Four
  styles carrying a bare minor triad in their own pool — hypnagogic techno, emotive breaks,
  electronica, raster — get the same treatment; their sus voicings are untouched.
  Two consumers assumed the lowest note was the root and are corrected with it: `rootlessVoice`,
  which would otherwise "remove" a root that is not there and leave a b3 and a natural 3 sounding
  together, and the pad's close triad, which would have built itself on the ninth — 190 of 1,228
  pads, a chord a whole tone sharp of the stabs. And the ninth is applied *after* the rootless
  predicates rather than in the voicing pools, because `&&` short-circuits: a phrygian triad reading
  `[1,3,7]` made `!vh9(1)` fail, which stopped an `r()` draw happening at all and moved every draw
  after it. Two of the twenty benchmark commissions changed their swing and their length for no
  musical reason whatsoever. Done this way the benchmark reports **0 of 20 moved**: the same tracks,
  one chord voiced differently, and every TC4 code still replays what it names.
  **AND THE SET REACTS TO PRESSURE BEFORE IT BREAKS.** Auto-ECO existed, but its trigger was two
  scheduler *stalls* in a minute — half a second of the main thread simply gone, twice. By then the
  set has audibly glitched twice, and a machine that is merely struggling never trips it at all.
  It now also trips on p95 lateness over the last ~10 s crossing 60% of the live lookahead window,
  which is pressure with the glitch still ahead of it. Once, and it says so.
  Investigated and cleared: the audio graph does **not** leak. Live edges appear to grow 800% over
  83 minutes, but 817,583 of 817,608 are downstream of a finished oscillator or buffer, which a
  browser releases; **25** are not, and those are the fixed infrastructure. Node build rate is flat
  too: p50 9 nodes per 16th, p99 94, worst 261 in 47,599 steps.
  Three new suites — `tests/u-deck-audio-exports.js`, `tests/v-pad-headroom.js`,
  `tests/w-minor-ninth.js`; `node tests/run-all.js` reports **23 suites, 0 failed**.
- **v1.317** — the pad and the chord lane playing the same part, reported again after v1.316.
  The TIMBRE half was already right and stays right: over 2,311 tracks carrying both lanes, **0%**
  share an engine and **0%** share an engine family. The REGISTER half was not. The v1.302 guard
  fired only when the two note arrays were **equal element for element** — and what is actually
  heard is not equality, it is a **subset**: a close triad at oct 0 whose three notes are three of
  the stabs' four, in the same octave, held under them. Robot pop with a pad on `[48,51,55]` against
  stabs on `[48,51,55,58]`; deep minimal with a pad on `[51,53,55,58]` against `[51,55,58,62]`.
  Equality caught none of them. Measured on the real playback path through `PLAN` rather than on the
  composer's approximation of it: **8.8% of tracks with both lanes shared at least one exact MIDI
  note**, and every example was this shape. `oct` is drawn from `[-12,-12,0]` and `triad` from a
  coin, so one pad in six sat in the stabs' own octave; the sustained-stabs rule already forced the
  other half down, which is why it was 8.8% and not 16%.
  Two notes in common in the same octave is not two layers, so that is where the line is now. After:
  **0 tracks** share two or more exact notes, pads left in the stabs' octave fall from ~16% to
  **1 of 2,311**, and the pad's centre sits a median **13.7 semitones** below the stabs' with a 10th
  percentile of 12.0 — the low bed, which is what the lane is for. 3.5% still share a single exact
  note; those are all the pad's top note meeting the stabs' bottom note, which is two voicings
  touching at the boundary rather than one part played twice.
  **And the guard was reading the wrong note.** It built its comparison triad from `base[0]`, the
  lowest note of the stab voicing — correct until v1.316 voiced the plain minor triad 9-b3-5, at
  which point `base[0]` became the **ninth** and the guard was comparing against a pad chord the
  renderer would never play. It uses `cr`, the root, which is what `PLAN.pad` uses.
  The two lanes still share pitch CLASSES on 99.4% of tracks, and should: they take their notes from
  the same harmony plan so they can never disagree. Sharing a pitch class an octave apart is two
  instruments playing one chord; sharing the same MIDI number is one instrument played twice.
  No `r()` calls move, so every TC4 code still replays the track it names — the pad simply sits an
  octave lower on the tracks where it was doubling. New suite `tests/x-pad-chord-separation.js`;
  `node tests/run-all.js` reports **24 suites, 0 failed**.
- **v1.318** — the composition bench, `?test=1`. Stage 1.
  Pick a style, press GENERATE, listen, press it again. The engine is the live one: `composeTrack`
  writes the track, `mkDeck` builds the voices, `loadDeck` loads it, the same scheduler plays it and
  the same panels draw it. What it does **not** do is start a night — no commission, no transitions,
  no watchdog, no crowd, no arc.
  **It is a child page, not a fourth mode**, and that is the whole design. A mode would mean every
  future change had to be correct in four worlds (live, render, batch child, bench), and a fair
  share of the bugs fixed since v1.306 were gates somebody missed — the render page's live desk,
  `setEco` severing the pad's dry path, the LUFS meter stopping when hidden. The render page needed
  31 `RENDER.on` gates. **The bench needs two**, and it borrows both: the two places that already
  ask "is this one song with nothing following", which is what a radio edit is.
  Nothing is rebuilt either. The panels it wants already exist and already know how to draw
  themselves — the arrangement canvas, the song-definition panel (every engine, patch, coupling and
  signature the composer chose, plus the v1.312 judgement), the 24-channel VU strip and both logs.
  They are marked `data-bench` and everything else is hidden with `display:none`, which is genuinely
  inert rather than merely dimmed. The bench itself is a style picker, an energy slider, three
  buttons and a boot path.
  Two things it does that the live page does not: it draws the arrangement **before** you press play
  (the paint loop only draws it while the transport runs, and looking at a track before deciding to
  hear it is the point), and it forces FULL view, because COMPACT sets `VIEW.arrangement` false and
  an arrangement bench that does not draw the arrangement is not a bench.
  `?test=1` is undocumented, not protected — this is a client-side page and anyone can find the
  parameter. Nothing there is sensitive; it simply has no reason to be in the way on a normal visit.
  New suite `tests/y-bench.js`, whose real work is proving the DJ stays asleep: 120,000 ticks with a
  bench track playing — 0 commissions, 0 watchdog rescues, 0 handovers, and the track simply ends.
  `node tests/run-all.js` reports **25 suites, 0 failed**; the benchmark reports 0 of 20 moved and
  the full-night, resume and 4,000-track harnesses are unchanged, which is what "the live path was
  not touched" has to mean.
  **Stage 2** (fast-forward to a section, which needs the park-and-re-arm treatment a mid-flight
  seek requires) and **stage 3** (A/B two seeds, MIDI of what you are hearing) are not built.
- **v1.319** — the bench gets its fast-forward. Stage 2.
  **SECTION ⏮ / ⏭** jump to the start of the previous or next section, with the section name, the
  bar and the energy shown live beside them. Back from the middle of a section goes to the top of
  that section first, which is what you want when you have just heard the transition into it.
  Moving the playhead is not "set `d.step`". Three things are true the instant you move it and none
  of them fix themselves:
  1. **Every long automation queued against the old timeline is still queued** — the filter arc, the
     drive build, the kick-discipline low-band trade, the mfx ride, all written with absolute times
     four bars out. Left alone they fire against a bar that is never coming, which is exactly what
     the stall guard exists to undo. `loadDeck` has had the cure since v1.283 ("a deck is a piece of
     hardware and it remembers"), so it is now a function, `parkDeck`, and the seek calls the same
     one. Two copies of that reset drifting apart is a thing I would have had to fix later.
  2. **Whatever is sounding keeps sounding.** There is no way to reach inside a note already
     scheduled. So the deck fades out, the jump happens in the gap, and it fades back in on the new
     bar — which is also what makes the jump read as a deliberate edit rather than a glitch. The gap
     is one beat, clamped to a quarter-second either way: long enough for a stab and a clap to
     decay, short enough not to feel like a stop.
  3. **The scheduler is mid-lookahead.** `transport.nextT` still points at the old timeline, so it is
     re-anchored past the gap; steps before it are simply never scheduled.
  Tails longer than the gap — a two-bar pad, a 4.5 s hall — are still heard fading under the new
  section. That is honest rather than hidden: this is a seek, not a re-render, and removing them
  would mean rebuilding the deck's entire voice graph on every press.
  Verified rather than assumed: the suite queues three long automations of the kind a filter arc
  leaves behind, seeks, and checks all three were cancelled and re-parked; that the playhead lands
  exactly on a section boundary; that walking forward to the last section and back to the top does
  not run off either end; and, the part that actually matters, that after two seeks the deck is
  still playing, still making sound in the new section (61 kicks in 30 s), with nothing thrown and
  the gain back up.
  Also fixed while here: the scheduling-health readout added in v1.312 was never actually wired into
  the paint loop — the `#perfView` element existed and its click handler existed (twice), but
  nothing wrote to it. It updates twice a second now, and the duplicate handler is gone.
  `node tests/run-all.js` reports **25 suites, 0 failed**; the benchmark reports 0 of 20 moved and
  the full-night, resume and 4,000-track harnesses are unchanged.
  **Stage 3** — A/B two seeds side by side, MIDI of what you are hearing — is not built.
- **v1.320** — a **STYLE RULES** panel on the bench: what the engine says the selected style is.
  Every line is READ, at render time, from the objects the composer reads — the style profile and
  the module-level genre-keyed tables. Nothing is a written-out description, because a description
  kept next to the rules is a description that goes stale, which is the entire content of scan #16,
  of E32, and of half of `review-status.md`.
  Grouped as IDENTITY (harmony wing, arrangement grammar, tempo band, swing range, energy cap,
  graph neighbours), THE GRID, HARMONY, THE LOW END, LANES, COLOUR, THE VOICE, SIGNATURES, and then
  the **APPETITE TABLES** — which live outside the profile, and where a style's *absence* is itself
  a rule: `BRK_W`, `MOD_W` and `GEAR_W` are opt-in registers, so "never — absent by choice" is what
  that means, while the four with a real default report the default they fall through to. Two of the
  eight are weights rather than odds, and print as `1.2×` rather than a percentage, because calling
  a weight of 0.9 "90%" would be a lie about what the number does.
  Things the panel says out loud that were previously only findable by reading the source: a bass
  pool of length one is **A HARD RULE** (acid is always a 303); the scale is named as well as listed
  (aeolian, dorian, phrygian…); a style with no `hWing`, no `arr` or no `eCap` is told what it
  therefore takes.
  **It cannot silently omit anything.** The grouping is presentation only — any field the panel has
  not been taught about still appears, raw, under "not yet grouped", so a style that gains a knob
  cannot quietly stop being described. The suite walks all 53 styles and asserts every one of their
  106 distinct fields reaches the panel: today all 106 are grouped and labelled and the raw bucket is
  empty, and a synthetic unknown field is checked to still show up.
  One bug found by looking at the output: `RULE_GROUP.grid.forEach(put)` hands `put()` the array
  INDEX as its second argument, which is the note slot — so every flag printed "always  2",
  "[0 8] [0 4 8 12] [0 10]  6". Now checked for.
  `node tests/run-all.js` reports **25 suites, 0 failed**; the benchmark reports 0 of 20 moved and
  the live harnesses are unchanged.
- **v1.368** — a repair pass over v1.367: the pad doubling, the test suite, and the wrappers.
  **THE PAD WAS DOUBLING THE CHORDS AGAIN**, and for the third time the cause was a guard that
  re-derived what it was guarding. v1.367 gave `PLAN.pad` an open bed — `[root, +7, +12+third]` —
  which reaches an octave above the pad's root and straight into the stabs' register, while the
  composer-side anti-doubling guard went on building the close triad of two versions ago. Measured:
  **the guard and `PLAN.pad` disagreed on 100% of tracks**, 84.9% of tracks with both lanes shared
  at least one exact MIDI note (2.6% after v1.317), **562 shared two or more** (0 after v1.317), and
  the median register gap fell from 13.7 semitones to 10.1.
  The guard now calls the planner. Both sides of the comparison come from it — comparing the pad
  against `chords[0].n` compares it against the notes as WRITTEN, and on a rootless track the
  renderer plays something else, which left amapiano with a pad whose top two notes were the stabs'
  bottom two. And it is judged against **every chord the plan can reach**, not just the home one:
  the octave is decided once at compose time but the harmony moves both lanes through two to four
  chords, and on a `prog` plan the stabs are folded into a fixed register while the pad keys off the
  shifted root — so they can clear each other on the tonic and collide on the fourth. Judged on the
  home chord alone, jazz electronic kept 34 such tracks.
  After: **0 tracks** share two or more exact notes; the lowest pad note sits a median 14 semitones
  below the lowest stab. 70.4% still share ONE exact note, up from 3.5% — that is the open bed's top
  meeting the stabs' bottom, a consequence of the v1.367 voicing rather than a defect, and it is
  reported rather than asserted away.
  **THE SUITE WAS DEAD: 23 of 25 failing, and nobody had run it.** It is 25 of 25 passing now, and
  the split is worth recording. Four causes were the harness, not the app: the DOM mock returned a
  live element for every id where a browser returns `null`, so guard clauses of the form
  `const e=byId(x); if(!e) return;` never took their early exit (the ids are read out of index.html
  now, so harness and page cannot disagree); the mock's audio nodes were not EventTargets, though
  real ones are; `document.head` did not exist; and three suites asserted formats that have properly
  moved on — `TC4` when the code is now TC7 with TC8 recipes, the old `prog` fold that v1.321
  replaced with real voice leading, `laneGuard` where `cleanBusGuard` now sits. Several assertions
  were also testing the *mechanism* rather than the property, which is what made them brittle; those
  were rewritten to test the property.
  **And one was a real bug the dead suite would have caught on the day.** `musicMidi` wrote its
  track chunk as `77,84,114,114` — **"MTrr"**, not "MTrk" — so every performed MIDI file it produced
  carried a corrupt chunk identifier and no DAW would open it. `exportMidi` routes to that writer
  for any track carrying a music recipe, which is all of them, so this was the export people
  actually got. Fixed, and the suite now checks both writers: the symbolic one and the performed one.
  **`installStability` is gone.** It replaced eight core functions with wrappers at load —
  `initAudio`, `mkDeck`, `loadDeck`, `scheduleDeckStep`, `benchShow` and three Music Lab calls —
  unconditionally, in the offline render and the batch child as well as live, and on
  `scheduleDeckStep`, which is the hot path. The function a reader found was not the function that
  ran. Each now does its own work at its own site: the resource tracking in `mkDeck`, `loadDeck` and
  `scheduleDeckStep`, the context registration in `initAudio`, the four UI refreshes at the end of
  the calls that make them necessary. What is left is DOM wiring and three counters, which is what
  an install step is for, so it is called `installBenchWiring` now.
  Also: `CHD_FAM`, the table of which chord engines are the same sound, moved to module level so the
  suite can read the engine's own answer instead of keeping a second copy that had already gone
  stale on `pluckstr`; the dead `laneGuard` was removed with its measurements kept as a note; and
  the one non-ASCII character that had crept in is gone.
  `node tests/run-all.js` reports **25 suites, 0 failed**. The benchmark was re-baselined at v1.368:
  20 of 20 had moved against the v1.316 baseline, which is expected across the TC5 and TC7 re-rolls,
  and a baseline nobody can compare against is not a baseline.

- **v1.369** — **HOW IT WORKS rewritten.** The panel had drifted into a summary of a much smaller
  program: 13,994 characters, 27 paragraphs, and no mention at all of the seeding, the forked
  streams, Camelot, the 909 architecture, the Markov bass, the Euclidean/Bjorklund patterns or the
  IMC chain — every one of which is in the engine and several of which are the reason a set sounds
  the way it does. It is now 32,031 characters in 70 paragraphs under fourteen headings: how one
  number becomes a record; how a style becomes a particular record; the drums; the conversations
  between the parts; harmony; the instruments; the idea and what happens to it; the optional samples
  and the silence-when-empty law; the mix; the DJ; judging; the bench; codes, snapshots and exports;
  and the honest limits. It states what the engine does not do as plainly as what it does.
  **The numbers are no longer typed into the prose.** Ten of them — styles, contracts, producers,
  personas, archetypes, themes, bass models, chord engines, arrangement grammars, scales — are read
  off the engine at load and written into named spans, so the panel cannot claim 8 chord engines
  when there are 10 (which is what it did). The one count that cannot be derived at run time is the
  49 voice generators, since they are function declarations; it is checked in the suite instead.
  **`tests/z-how-it-works.js`** (26th suite) is the reason this stays true: it verifies every span
  has a value the engine supplies, counts the `play*` declarations in the source and compares them
  with the stated 49, and asserts that all **33 named mechanisms** — `mulberry32`, the three stream
  forks, THE FIELD, the groove contract's four operators, the minor-ninth law, `PLAN.progVoicing`,
  the pad separation guard, the contracts, archetypes, producers, the theme grammar, the six cues,
  the appetite tables, the lane backstop, the ears, auto-ECO, the Camelot journey, the closing plan,
  the watchdog, the four judgements, the bench, the MIDI and offline exports, batch, the resume
  snapshot, the corpus fingerprint, the shuffle bag, the silence law, resampled chords, scheduling
  health — still exist under the names the panel gives them. A description kept beside the thing it
  describes goes stale; this is what stops it.
  `node tests/run-all.js` reports **26 suites, 0 failed**.

- **v1.370** — **The dropouts that grew over minutes and ended in silence.** Reported: after a
  few minutes the audio begins to drop out and later stops, the page and the tab's audio indicator
  carry on as if playing, and pause/resume brings it back. The scheduler was cleared first (its
  stall guard would have logged), then the clock worker, the worklet guards (two per deck,
  permanent), per-event feedback delays (none), and JavaScript holding onto old notes: a
  retention probe that holds every mock node only through a `WeakRef` and forces a real collection
  each simulated minute (`tests/_gc.js`, kept) found nothing older than thirty seconds surviving.
  What remains is the browser's own rule for a node's life. A note is five or six nodes; when its
  source ends Chrome cuts only the source, and the envelope, filter and panner behind it stay in
  the bus's input list, pulled every render quantum, until the garbage collector takes their
  wrappers. A running set never gives it a reason to: the wrappers are tiny and the allocation
  rate never drops, so a full collection can be minutes apart while some ten thousand dead chains
  a minute pile up under the buses. That is a load that grows, glitches, then fails, with the main
  thread and the UI untouched -- and it is why a pause cured it: with the transport stopped the
  thread went idle, V8's memory reducer ran the collection the set had been denying it, and the
  graph came back clean on resume.
  **The sweeper.** Every node made while a deck is playing records what it connects to (the
  permanent graph is made before that, so it is never touched). When a source ends, each node
  downstream of it that no other live source feeds is disconnected, and the cascade continues
  below. Connections are remembered: if anything later connects into a swept node -- a shared
  per-bar gain the next hit will use -- they are put back first. Sources are never swept, a node
  fed by anything permanent is never swept, and a feedback loop keeps itself, as it does in the
  browser, until whatever built it takes it apart. In a browser the wrapper is installed once on
  `AudioNode.prototype`, so it costs nothing per node; the harness has no prototype and wires its
  nodes one by one. Over three simulated minutes the fan-in into the permanent graph stays under
  fifty edges where it was tens of thousands, and nothing under a sounding source is ever swept.
  **The audio census.** The session panel's scheduling button now also prints the graph: nodes
  made and still held (bounded by the collector, not by us), chains swept and restored, and where
  the browser exposes `AudioContext.renderCapacity` the render load and the count of seconds with
  underruns. That is the line to read if the dropouts ever return.
  **And the pitch that drifted for the first seconds of a set.** Every tempo-synced delay -- the
  arp echo, the modular ping-pong, the pad's dotted repeat, the perc slap, the chord dub line -- was
  steered only from onBar with a half-second time constant. Right during a beatmatch; but nothing
  else ever sized them, so the first bar of a night started them from their construction defaults
  (the pad ping-pong is built at .75 s; a 124 BPM dotted eighth is .36 s), the first record fades
  in 300 ms after it is loaded, and a delay line whose time is moving pitch-bends everything in
  it. `sizeTempoDelays` now sets them at load, at the record's own tempo, when the deck is silent
  and a jump is free; the bar glide finds nothing left to do.
  **Harness.** The mock's `disconnect` scanned every edge ever made -- harmless while nothing
  disconnected per note, quadratic once the sweeper did -- so edges are indexed now; and the
  q suite's mock never fired `ended`, which held every chain for an 83-minute run until the heap
  died at 1.9 GB. It fires now. `run-all` accepts multi-letter prefixes.
  Two suites added: `tests/ab-sweeper.js` and `tests/ac-delays-at-load.js`.
  `node tests/run-all.js` reports **28 suites, 0 failed**.

## Reconstructed entries: v1.371-v1.386

These sixteen requests were made in another session and left no changelog entries; v1.375 left no
trace in the file at all. They are reconstructed here from the version-marked comments in the
source and from measurements taken while inspecting the build at v1.387, so each entry is as exact
as the code allows and no entry claims a rationale the code does not carry.

- **v1.371** — **the chord filter moved off the bus and onto the hit.** Segment motion's chord
  filter had been steering the bus lowpass; a lowpass sitting above a voice's partials cannot be
  heard opening, so the move is applied per hit in the stab lane, where the stabs' own cutoff
  lives, and the bus filter returns to rest. The sweep styles keep it on the bus, inside their
  sweep. Also: the bench's A/B keeps the whole music layer and only sets `motionOff`.
- **v1.372** — **and then per engine.** v1.371 had taken the bus lowpass away from the keyboards --
  rhodes, felt, piano, organ, dusty, dubstab, plucked string -- which are sine and sample recipes
  that ignore a per-hit cutoff, so their filter motion vanished entirely. Saw engines take the
  move on their own cutoff; keyboards take a closing move on the bus (below their spectrum, so it
  is heard) and an opening move as *thinning*, the per-hit body highpass rising so the stabs lose
  their bottom and get it back. The chord level move also moved to after the chord compressor.
  **This change shipped with a defect that silenced the chord lane; see v1.387.**
- **v1.373** — **segment motion on every lane.** The trajectories were tonal only -- chord and pad
  filters, pad and arp gain, one bass filter -- which is where a record moves least audibly. Most
  of what a producer does across a section is on the drums: hats brighten or darken and their
  decay opens, percussion steps forward or back and its room opens, a lowpass rolls over
  everything but the kick into a return, the kick's click and tail change. Every lane has kinds
  now, each with its own bounds.
- **v1.374** — **musical bounds for those moves.** v1.373 let the hats' highpass fall to 1.8 kHz,
  and since an open hat's filter sits 1.7 kHz below the closed one's it became a full-band noise
  burst; level, decay and space moves also stacked on the same drums until nothing but noise was
  left. A hat is a hat between 4.5 and 12 kHz; its decay may double, not sextuple; a level move on
  a constant element is +/-3 dB, not +/-8; the percussion lowpass never closes below 2.5 kHz. One
  move at a time, no paired second move, and a drifted parameter comes home.
- **v1.375** — no trace in the source. Either a question answered without a change, or a change
  that was reverted; nothing in the file carries the marker.
- **v1.376** — **the bass-chord relationship.** Measured over 636 records the written lines were
  all different (534 distinct) but 22% were a single pitch class and 63% sat on one chord, 43% on
  the sine sub: the same bass to the ear. A style now declares what its bass *does* against the
  harmony -- `root`, `root-fifth`, `octave`, `walking`, `rolling`, `answering` -- and a pass
  applies it, touching only pitches, never the steps, never the downbeat, and only where a rule
  did not write the line on purpose. Trance rolls on a pluck; the style's bass now survives the
  producer (inheriting at ~.5 rather than ~.8).
- **v1.377** — **the pad must never outlast the harmony under it.** A pad note rings for
  `tr.pad.bars` on its own clock, built from the chord that was current when it started, while the
  chord track re-reads the harmony on every hit. Wherever the harmony's period is shorter than the
  pad's cycle, one pad note spans more than one chord and sounds the old chord under a chord track
  playing the new one. The pad is restruck on a harmony change, on the export path too.
- **v1.378** — **richer chord pools for the jazz and modal wing.** m9/m11, M11, 13sus4 and 7/13
  voicings (`[0,4,7,11,14,17]`, `[0,5,7,10,14,21]`, `[0,4,7,11,21]`) across the jazz, amapiano,
  soulful and mixolydian families; one style that had no pool of its own was given the same jazzy
  family. Two consequences neither noticed nor logged at the time: the share of minor records
  taking the ninth-led substitution fell (a m9 is not a plain minor triad, so it correctly does
  not qualify) and these voicings can state a note five semitones below their own root, which is
  what the pad's fifth then collided with -- see v1.387.
- **v1.379** — **a narration line was drawing from `Math.random()` with an undefined `r()`** in the
  commissioning display, before the real track is composed. Fixed; the line is display narration
  only and now says so.
- **v1.380** — **narration must not be given the recovery power of a failure.** `guard()` gave all
  six dispatched commissioning steps the full "the commission failed" recovery -- clearing
  `state.commissioning`, warning in the DJ log, touching the retry counter -- but five of the six
  are `clog()` narration printed before composition runs. A throw in one of them (v1.379's was one)
  cleared the flag and warned about a commission that had not yet been attempted.
- **v1.381** — **a minimum-audible floor** for `supportGain` and the dynamics modes, which could
  reduce a lane below the point where it contributes anything, and the arrangement view's chord row
  now reads the chord's own velocity instead of drawing every hit full-bright.
- **v1.382** — **the third still answers to the bar.** A fixed shape freezes its intervals on
  purpose -- a sample cannot restructure itself -- but the pad reads this bar's actual quality for
  its own third, so a fixed-language record visiting a diatonic degree of the other quality (a
  minor vi inside an otherwise-major loop) kept the wrong third. The second-review finding "a
  major chord in the chords with a minor chord in the pad", revisited.
- **v1.383** — **monotone (by request).** The restrained wing -- deep minimal, minimal 909,
  rominimal, hypnotic techno, dub techno, ambient techno, raster, rubber techno -- shared the
  `root` bass pass with acid, EBM and techno, which only pulls a line home past three pitch
  classes and then only 35% of the time. Measured on deep minimal, most drawn lines already sit at
  two to four classes, so the pass rarely fired: restless by the standard this wing sets, where
  the chords and drums already hold one idea for a section.
- **v1.384** — **the sub layer, trimmed for the driving tech cluster (by request).** Every bass
  model reinforces its pitch with a sine an octave down, which is the point for the
  ambient/minimal wing. tech house, hard techno, big room techno, rubber techno, detroit electro,
  dark electro and EBM want the bass felt as drive and presence rather than as another layer of
  sub, so those styles trade depth for presence via `subTrim`.
- **v1.385** — **the tonic returns (by request: "too many major chord stabs in a minor song").** A
  straight i/alt alternation gave a minor track its tonic exactly half the time, which reads as
  restless rather than as a record that has a key. Minor tracks now spend about two thirds of a
  swing cycle on the tonic (i-alt-i); the minor `loop4` pool is interleaved with the tonic
  (i-bVI-i-bVII-i-iv) so the ear is never more than one chord from the key. Major tracks are left
  at 50/50 -- their borrowed chord is the legitimately minor vi, and that was never the complaint.
  The same version fixed a hard-coded 2 in the `swing` plan's indexing, which had silently shown
  only the first two chords of any longer cycle.
- **v1.386** — **copy the track code (by request).** It had to be selected out of a title
  attribute, which is awkward on a long TC8 string and impossible on a touch screen. One button,
  a clipboard fallback for insecure origins and older browsers, and a brief confirmation.

- **v1.387** — **the chord lane was crashing, and the pad was doubling the stabs' root.** An
  inspection of the v1.386 build, prompted by nothing more than "give me your opinion".
  **The crash.** v1.372's per-engine filter block read `vch` four lines above the `let` that
  declares it -- a temporal dead zone, so the read threw `ReferenceError` every time it ran. It
  sits in the stab lane unconditionally, so *every step on which a chord would sound threw*. The
  scheduler's per-step catch swallowed it, logged one line per set (`_schedWarned`) and skipped
  the step: 299 steps thrown away in 128-step runs across the 27 styles that have a chord lane.
  What still came out of the chord bus was the phrase-end lift, the v1.342 fill run and any baked
  resample -- sibling blocks that survive -- and not the record's chords. And because the throw
  abandoned the rest of `scheduleDeckStepBody`, that step also lost the pad restrike, the
  vocoder, the modular blips and the arp, all of which are scheduled below it. The block now runs
  under the declaration it reads.
  **`tests/ad-no-thrown-steps.js`** is the suite that should have existed the day the catch was
  written: every style, two passes, both decks, 10,176 steps, and it asserts that the catch never
  fired. Verified against a deliberately reintroduced defect (516 steps thrown). The catch is a
  mercy for one bad note and it must stay, which is exactly why something other than a listener
  has to ask whether it fired.
  **The pad's top voice.** `PLAN.pad` builds on `base = root - 12` and then reaches back up an
  octave plus an interval, so its top voice landed on `root+2` or `root+3` -- and since v1.315 a
  plain minor stab is voiced 9-b3-5, i.e. `root+2, root+3, root+7`. The pad's top note and the
  stabs' bottom note were the same MIDI note on **70% of the 2143 records that have both lanes**,
  against 1-6% at v1.320 (measured against the v1.320 copy in `_backup/`). In every sampled
  collision it was this same seam, and the composer's octave-drop guard never saw it because that
  guard fires at *two* shared notes and this was always exactly one. Sharing a pitch class an
  octave apart is two instruments playing one chord; sharing a MIDI note is one instrument played
  twice, and the note it doubled was the one the ear uses to hear the key.
  Every pad voice now steps down by octaves until it clears the stabs' lowest note by a whole
  tone, keeping its colour an octave lower. Every voice and not only the top one, because
  v1.378's jazz voicings can state a note five semitones below their own root, and then it is the
  pad's *fifth* that collides. It is decided per chord and per transposition inside `PLAN.pad`, so
  the three jazz-electronic records whose later chords slipped past the guard are covered by the
  same arithmetic -- **exact-note sharing is now 0 of 2143**, and the suite asserts the invariant
  (`pad top <= stab floor - 2`) rather than a percentage, since it was a percentage under a
  threshold that eroded from 8.8% to 70% without a single test going red.
  **Three stale tests, re-baselined honestly.** `w-minor-ninth` required >800 ninth-led records
  and got 797: v1.378's richer pools mean fewer plain triads qualify, which is correct, so the
  check is now "more than a third of minor records" with the reason written down. Its second
  assertion asked whether the pad's *lowest* note is the root, which the new seam rule makes
  false by design; it now asks whether the root's pitch class is present, which is what "not
  built on the ninth" actually means. And `q-scheduling-health` asserted that not one tick in
  200,000 exceeded 140 ms, which failed at random on this harness's own garbage collector -- and
  had been getting *easier* to pass while v1.372 was broken, since a step that throws does less
  work than a step that plays a chord. It now asserts p99 inside the window and prints the worst
  tick for the record.
  `node tests/run-all.js` reports **29 suites, 0 failed**.

- **v1.388** — **"the chords track stays silent, although in the arrange grid it is present."** The
  reported track code (deep minimal, seed 725863759) reproduced headless: the chord lane schedules
  one stab per bar on the last sixteenth of beat 2 -- four notes, the ninth-led A minor voicing,
  0.27 s hold, velocity 0.60, cutoff sweeping 1.7-13.7 kHz, healthy envelopes, and the chord bus
  reaching the master in 69 hops. Nothing in the symbolic or parameter layer was silencing it.
  What silenced it was **FOCUS**, which played 112 of 128 bars with the switch on and 125 with it
  off. It does exactly what its tooltip says -- "every other FOUR-BAR block drops the chords and
  arp" -- and it has been on by default since v1.213, which was a change made by request, six
  requests after v1.206 widened it from a rare corner case to "half of every track's body (47% of
  eligible bars)". Nobody chose that combination; it accumulated. Ruled out on the way: the
  v1.372 crash (fixed at v1.387, 0 throws in 10,176 steps), routing, all 24 faders (explicit
  values matching the MIX literal), mutes and solo, the per-hit cutoff, the velocity, the hold,
  and a `chan` argument mix-up in `playChord`.
  **FOCUS now starts off**, by request. RISK and CONTRAST are untouched, and the FOREGROUND
  master still turns all three on together. Its button and the master's lost their hard-coded
  `active` class, and `fgSync()` now runs in the UI loop beside `syncBtns()` -- those three
  switches were painted only by their markup, so state and UI could disagree from the first bar,
  which is the same class of defect v1.290 and v1.296 fixed for every other lit button.
  **And the second half of the report -- "other tracks are sometimes also silent" -- was the
  views, not the engine.** Neither one draws what the engine applies. The pattern grid paints a
  synthetic bar with every lane mask forced to 1 and energy 5, deliberately ("it shows the first
  bar with every lane playing"), so it can never be read as a claim about now. Worse, the
  arrangement panel's CHORDS row is `m.ch` -- the section mask, which is the *first of about a
  dozen gates*: FOCUS, CONTRAST, the theme's withholding, `stabSkip`, dub gaps, exposure
  thinning, the hook's answer, the phrase's stop. A lane could be lit in both views and
  legitimately silent.
  **So the gates report themselves.** `laneResting(d,lane,why)` is a mailbox filled at each gate
  site, out of that site's own locals, for the stabs, the arp and the bass; `laneRestingNow`
  returns whatever was posted within the last eight beats; `paintResting` dims the row and prints
  the reason under the grid. The reader knows nothing about FOCUS or themes and works out nothing
  of its own -- a new gate reports itself the day it is written, and this is deliberately not the
  second copy of the rules that has now rotted three times on the pad. The HOW IT WORKS panel
  gained a paragraph on the three switches (it had mentioned foreground once, in lowercase, in the
  middle of a list) and on why a written lane can be silent, including the fact that none of the
  three is part of a track code -- the same code sounds different depending on those buttons,
  which is worth knowing when a code is sent to someone else to reproduce a problem.
  `tests/ae-lane-resting.js` holds the default, the 124-of-128 bars, the staleness window, and
  that the reason the readout prints is the gate's own words. `node tests/run-all.js` reports
  **30 suites, 0 failed**.

- **v1.389** — **"I don't hear them."** Segment motion, investigated after the question about what
  happens in sections longer than eight bars. The moves were not missing: every record carries a
  plan, all seventeen kinds are read by the renderer, and the values reach the voices -- measured
  at **+2.5 dB of percussion across a twenty-bar dub techno section**, taken from the arguments
  the engine handed `playPerc2` rather than from a re-derivation of its arithmetic. They were
  concentrated on the lanes that cannot be loud.
  **Two rules did that.** The first move of any section with drums was filtered to the hat, perc
  and kick lanes (`if(m===0&&drumsHere)`), and a section of 8-11 bars has a budget of exactly one,
  so most sections got one drum move and nothing else. And the draw only ever saw the **first three
  entries** of the preference list (`pool[Math.floor(r()*Math.min(pool.length,3))]`), which for
  four of the five producers are drum kinds -- so the other fourteen were unreachable in practice.
  Measured over 400 records: **83% of 2,021 moves landed on the drums**, and the four kinds with
  real travel -- `chordFilter`, `padFilter`, `bassFilter`, `drumLow` -- shared **13%** between
  them. Those drum kinds are also the ones v1.374 bounded most tightly, and correctly: a hat is a
  hat between 4.5 and 12 kHz, a level move on a constant element is +/-3 dB. So the motion had
  been concentrated exactly where it is not allowed to be heard.
  **The drum-first filter is gone and the draw is front-weighted across the whole pool**
  (`pool.length*Math.pow(r(),1.8)`), so a producer's preference order stays a character rather
  than a hard filter of three. Now: **70% on the drums, 22% on the four with real travel, all
  seventeen kinds drawn** at least once in 400 records, and the first move of a section is on the
  drums 74% of the time rather than always.
  **And the moves travel further.** The ramp stays slow -- a median of six bars, which is what a
  producer's move across a section is, and the choice was to keep it -- so the size has to carry
  it. `MOTION_REACH` (1.45) pushes each move further along the line it was already taking and the
  result is then clamped to that kind's own `lim`, so **v1.374's bounds remain the authority**:
  every one of 2,696 planned moves lands inside its kind's limits, the renderer still holds the
  hat inside 4.5-12 kHz, and the level bounds are untouched. Where a kind has headroom -- the
  chord, pad and bass filters travel to 2.55x -- it is spent; where v1.374 deliberately left none,
  nothing changes and the win comes from those lanes being drawn less often. Median planned travel
  is now 16 semitones-equivalent on the chord, pad and bass filters and 28 on the drum lowpass.
  The HOW IT WORKS panel gained two paragraphs on segment motion, which it had never mentioned:
  the budget by section length, the seventeen kinds, the producer weighting, and why the ramp is
  slow but the size is not.
  `tests/af-segment-motion.js` holds the rebalance, the reachability of every kind, the ramp
  length, the fact that no move escapes its kind's bounds, and one end-to-end measurement that a
  move still arrives at the voice. `node tests/run-all.js` reports **31 suites, 0 failed**.

- **v1.390** — **"a Chords and Pad part that uses the same sounds, and has the same notes (which
  should not be possible)."** It was possible, and the report was exactly right. The reported
  record -- chillwave blended 50/50 with lo-fi house, from a four-way phrase comparison -- is clean
  symbolically: reproduced through the app's own `parseTrackCode`, the chords are `pluckstr` and
  the pad is `ensemble` (string against saw, different families), and `PLAN.chord` and `PLAN.pad`
  share not one note, in the Original and in all three alternatives.
  **The collision was audio, not notes.** `playDerivedWash`, called inside `playPadChord`, took
  the chord lane's own **rendered performance**, played it at `rate: 0.5` -- exactly one octave
  down -- through a lowpass into `padIn`, tapped and metered as the pad, at about a fifth of the
  pad synth's level. Same instrument, same pitch classes, in the pad's own register. Its comment
  claimed "same source, different octave/register; never a literal chord double"; an octave is a
  transposition, not a disguise.
  **And no existing guard could see it.** The engine test, the family test and the note-set seam
  of v1.387 all read the symbolic plan. This was an audio layer, so a record could satisfy every
  one of them and still play its chords through its pad. Measured over 900 records: **77% of
  those carrying both lanes had it** -- above 90% in trance, downtempo, deep reggaeton and
  electronica, 88% in dub techno.
  The forward wash is **removed**, by request. `derived.wash` is now always 0 and the function is
  gone, with a note where it stood. What v1.366 actually wanted -- the pad sharing the record's
  sound family instead of becoming a sustained piano -- was already done properly on the synth
  side by `padSibling` immediately below it. `derived.reverse` stays: despite the shared name it
  is a different mechanism, a one-shot riser into the **dry** bus in the bar before a peak in
  place of a reversed cymbal, tapped as `fx`, never a pad layer.
  **The suite now watches the graph, not just the plan.** `x-pad-chord-separation` plays four pad
  strikes and fails if any chord-derived buffer can *reach* the pad bus. Getting that check to
  work took three tries, and each failure is worth recording: watching for a **direct edge** missed
  it, because the wash routes `src -> highpass -> lowpass -> gain -> padIn`, so it walks the graph
  now; and before that, letting the arrangement strike the pad on its own missed it because the
  pad never came in during the bars under test, so it calls `playPadChord` directly. Worse, the
  harness cannot render an offline chord performance at all, so `musicSourceBuffer` returns null,
  the wash bails at its first line and any detector sees a clean bus however broken the code is --
  the test therefore supplies `_rs` by hand. **Verified against a deliberately reinstated wash: 4
  sources reaching the pad bus, two checks red.** A detector that has never been shown the defect
  it is meant to catch is decoration.
  Also: the `play*` voice-generator count in HOW IT WORKS went 49 -> 48, caught by the suite that
  compares the stated number with the source rather than trusting it.
  `node tests/run-all.js` reports **31 suites, 0 failed**.
  **Follow-up in the same version: could the wash have been muting both channels?** No, and the
  reasoning is worth keeping. The wash only ever *added* a source into `padIn` at a gain of
  0.025-0.13; it never touched a gain, disconnected anything or muted a lane, and a quiet extra
  layer cannot silence the thing it is layered on. What it did cost was real but bounded: it was
  the only caller of `resamplePerformance` on records whose `voice.chd.resample` is false -- the
  reported record was one -- so 77% of records with a pad were kicking off an OfflineAudioContext
  render (about 50 ms of main-thread work, up to four transpositions) from inside a pad strike,
  guarded by `_rsBusy` so it happens once per transposition rather than per strike. Two or three
  landing together could approach the 140 ms scheduling window and trip the stall guard, which
  skips steps and can trip auto-ECO. A contributor to occasional glitches; not a mute.
  **But the question turned up why those two lanes travel together.** The graph says every node
  downstream of the chords is also downstream of the pad: the pad's reverb send runs into the
  CHORD hall (`padRvWet -> cRvIn`) and the wet return comes back through the entire chord chain
  (`cRvWet -> cBus -> cLp -> cCmp -> cTrue -> cMk -> cGuard -> tGate`). So anything that kills the
  chord chain takes the pad's tail with it, and no other lane is affected. On that shared path:
  `tGate`, the trance gate, drops to a floor of 0.08-0.20 on 5-7 of 16 steps -- audible pumping by
  design, never silence, **ruled out**; `cLp` sweeps to 420 Hz, which is darkness rather than
  silence; and `cGuard` -- the AudioWorklet limiter, of which **the chord lane and the pad are the
  only two users in the engine** -- is the one thing there that can produce true silence. If its
  worklet cold-switches to wet (`t<.025`, which is the normal case at page load) and then stops
  producing, `process()` returning false raises no `processorerror`, so nothing crossfades back to
  the fallback compressor and the chain is simply dead.
  So the guards now report themselves. `guardReport()` prints how many exist, which mode each is
  in (`linked lookahead` / `native fallback`), whether one has no worklet node, whether the module
  failed to load, and how many have been **disposed** -- counted explicitly, because `dispose()`
  removes the guard from its context's set and it would otherwise vanish from the report rather
  than appear as a fault. It is appended to the audio line on the scheduling button, so the next
  time a lane goes quiet that is a fact on screen instead of a hypothesis. `v-pad-headroom` holds
  it, including that exactly two lanes carry a guard.

- **v1.391** — **an audit for things shaped like the wash, and the one it found.** Prompted by
  "scan where there are things that should not be there". Four mechanical scanners rather than
  reading and opining, because the wash's lesson is that prose asserts and measurement decides.
  **The finding: `cRvIn` is named the chord hall and fourteen voices send to it** -- the pad, the
  lead, the stab lead, the music box, the grain pad, the dub siren, the flip note, the vocoder,
  the vox chop, the vox shot, the vox melody, the speech section, the acapella throw and the
  station ID -- and its return came back into `cBus`, **upstream of everything the chord channel
  does**. So all fourteen tails were lowpassed by the chord filter (which sweeps, on 100% of
  padded records), compressed by the chord compressor, chopped by the chord's trance gate (5 of 16
  steps at -20 dB, on 7% of padded records), and would fall silent outright if the chord lane's
  clean guard ever stopped producing. That last part is also the structural half of the "both
  channels muted" report: the chords and the pad were not the only pair coupled, only the pair
  that was noticed.
  Sharing one room is a studio decision and it stays -- it is what makes a record sound like one
  session in one place. Returning it through one lane's dynamics was an accident of wiring, and no
  symbolic guard could ever have seen it: it exists only in the audio graph. The return now runs
  `cRvWet -> cRvLp -> cRvOut -> pump`, carrying for itself the two things the chord channel used
  to give it: a **fixed** dark lowpass, set once per record from the chord voice's own `lp` and
  never automated (the wet level of .28 was chosen because "the darker LP keeps it from washing",
  so removing the filter without replacing it would have made every tail brighter and louder), and
  the chord lane's **static make-up**, `cTrue x cMk`, written on the line beside where that make-up
  is computed so the two cannot drift. What the tails no longer inherit: the sweep, the gate, the
  guard, and the stabs ducking everyone else's reverb. The chord channel's meter also stops
  reading the pad's and the vocals' tails, so each fader's VU now shows its own voice.
  `tests/ag-shared-room.js` holds the routing (five named nodes the tail must not pass through,
  plus the guard), the make-up equality, the lowpass being set from the record and written exactly
  twice, and the sender count -- because the next voice to send into the hall must not quietly
  re-establish the coupling.
  **What the other three scans found, which is mostly nothing, and that is the useful part.**
  *Automation into the void* -- the class that hid `mxFlt` for twenty months and `fx.fb` before
  it: across **54,821 nodes** from 40 records, zero writes to a parameter the node type does not
  have, and zero nodes given automation while connected to nothing. That family is gone.
  *Rendered material crossing lanes* -- every buffer tagged by origin and traced by graph
  reachability: the chord performance reaches `cBus` only, across 24 records, so v1.390 holds at
  the graph level. *Dead code* -- two of 416 functions are never referenced: `musicCounterfactual`
  (an unfinished scoring idea that builds a damaged record and never asks anything of it) and
  `voxOnset` (superseded by `voxSpan` at v1.330). *Unread profile fields* -- none; `latin` was the
  last of that class.
  **Latent, not active.** 137 empty catch blocks, 15 around substantial work. The sharpest is
  `validateTrack`'s entire violation-reporting block -- acid without a 303, electro breaks with
  one, and every style-contract failure -- inside `try{...}catch(e){}`, where a throw would
  discard the remaining checks silently. Instrumented over **2,000 records it swallowed nothing
  and reported no violations**, so it is a guard that would fail silently rather than one that is.
  Same shape in `nightReview` (3.4 KB, any error discarded) and `saveNight` (if localStorage
  throws, the resume snapshot stops being written and nothing says so -- while the
  music-preference store in the same file raises a clear error for exactly that case).
  **And two candidates withdrawn on measurement**, recorded because nearly reporting them was the
  risk. All 259 absolute claims in the comments were extracted and the 84 about routing tested.
  "Monotone: every note comes home to the root or its octave, unconditionally" looked false at 169
  tracks until the test was corrected to allow the 12% fifth the same comment permits: it is 31
  notes of 4,675, one per track, all from `if(n.s===0) return` leaving the downbeat alone -- a
  documentation nit. And "the styles meant to be dry never enter here... tech house, deep minimal
  and the whole hard wing keep their stab-only tracks" is **true**: it describes one rescue path
  keyed on `chdMode` containing "pad", and those pools do not. The first test measured whether
  those styles have a pad at all, which arrives by a different mechanism entirely.
  That second one did leave a question for the ear rather than the code: pads reach those styles
  through `PAD_W`, and **deep minimal's pad odds are 0.60, the highest of the styles the source
  describes as stab-only** -- 92 of 160 deep minimal records draw one. Nothing is broken; the
  table and the prose disagree about what deep minimal is.
  `node tests/run-all.js` reports **32 suites, 0 failed**.

- **v1.392** — **the dead weight removed, and the guards made to report their own failure.** The
  two loose ends from the v1.391 audit.
  **`musicCounterfactual` and `voxOnset` are gone**, each leaving a note where it stood. The first
  built a copy of a record with its own motif torn out -- gesture, hook, anthem, bass, stabs, pad,
  break, chops or mantra -- scored both and reported whether the judgement was sensitive to the
  idea the record is supposedly about. That is a good question to ask of a judge and nothing ever
  asked it: defined once, called never. The note says so, because the idea is worth rebuilding
  deliberately rather than rediscovering as dead weight. `voxOnset` was superseded by `voxSpan` at
  v1.330, which returns the same onset plus where the next one starts so a chop cannot run into
  the syllable after it; every caller moved then and this one stayed behind for sixty versions.
  **Six empty catch blocks now report.** Of the 137 in the file most are correct -- a disconnect
  that may already have happened, a manifest that may not exist, a storage API a policy may have
  disabled. Six sat around real work and hid the *check* rather than the error:
  `validateTrack`'s repairs and its entire violation report (acid without a 303, electro breaks
  with one, every style-contract failure), the night review, the resume snapshot, the band
  watchdog, and the appetite-table coverage check. `swallowed(where, error, tellTheUser)` warns to
  the console with the place and the reason, **once per session** -- once, because a failure in a
  per-record path would otherwise flood the log and get muted by the reader instead of by the
  code -- and for the two the listener would actually notice (the night review, the resume
  snapshot) it says so in the DJ log as well. A resume snapshot that cannot be written now
  announces itself instead of quietly ceasing, which is the one a user meets: `RESUME LAST NIGHT`
  simply stops being offered and nothing explains why.
  Twelve empty catches around substantial work remain and are meant to: mediaSession feature
  detection, the sample-manifest fetches that implement the silence-when-empty law, a corrupt
  resume snapshot, two single voices whose lane is already caught by the scheduler, and the bench
  UI.
  **`tests/ah-guards-report.js` breaks each guard on purpose and insists it speaks.** Worth
  recording how the first draft failed: it broke `trackCode` to make the night review throw, and
  the check **passed** -- by matching the review's own success line, because `nightReview` never
  calls `trackCode`. A check that has not been shown failing proves nothing, which is exactly the
  error in v1.367's validation of the wash, committed again here inside the very suite written to
  stop it. It now breaks `URL.createObjectURL`, which the review does use, and additionally
  asserts that the success line does **not** appear when the review has failed.
  **All of them, classified (still v1.392, second pass).** "Fix the empty catches" -- so every one
  of the 133 was classified by what it wraps rather than fixed by hand. **Fourteen were hiding real
  work; ten now report** and four are correct as they stand: three wrap nothing but a
  `console.warn` (a reporter cannot report its own failure) and one is a fade on an optional
  ambient gain. The ten: the STYLES, PERSONAS and PRODUCERS count-drift checks, the sub dive, the
  needle drop, `syncMixFromFaders` (a throw there silently ignores every fader position and leaves
  the MIX literals in place -- the listener is told), the bench judgement, the bench motion label,
  the audio census (a throw made the audio line claim the browser does not expose render load,
  which would have been a wrong diagnosis rather than no diagnosis) and the batch manifest (a
  batch render silently missing its CSV -- the listener is told).
  The remaining 123 empty catches are all one of: an optional teardown (a disconnect or stop that
  may already have happened), feature detection, a storage API a policy may have disabled, a
  sample manifest that may not exist -- which is the silence-when-empty law -- a lone
  `console.warn`, or a body under 90 characters.
  **And the rule is now enforced rather than observed.** `ah-guards-report` classifies every empty
  catch in the file on each run and fails on anything left over, so the next one added around real
  work is caught by a test rather than by an audit a hundred versions later. Verified against a
  decoy: a function with a plausible body and an empty catch, inserted deliberately -- 124 sites,
  one leftover, red.
  Two escaping traps worth recording, both mine, both found by checking that the check fails:
  the first version of this classifier ran inside the eval'd template literal, where the regex
  escapes did not survive, and **reported 0 empty catches in a file containing 123** -- and passed.
  It runs in the prologue in plain Node now. The night-review check had the same shape an hour
  earlier.
  `node tests/run-all.js` reports **33 suites, 0 failed**.

- **v1.393** — **PERC 2: quieter, and a different sound on every record.** Reported by ear -- "a bit
  too loud overall, and its sound is a bit the same over all tracks" -- and both halves measured
  out exactly.
  **The level.** Measuring the peak gain each hit actually schedules, after its channel fader, over
  160 records: perc 2 sat at **+2.4 dB above perc 1**, the voice it is supposed to answer. On a
  contracted track perc 2 *is* the bass player's partner, a responder; a responder louder than the
  thing it responds to is backwards. Its fader default was also the odd one out, drawing velocity
  from .50-.85 where perc 1 draws lower and perc 3 draws .45-.75. `MIX.prc2` goes .62 -> .47 and
  the slider markup with it, because state and markup must agree from the first bar (v1.392's
  lesson). Perc 2 now sits level with perc 1 rather than above it, and the fader is right there if
  you want it further under.
  **The sound.** 37 of the 53 styles declare no `prc2Modes` pool at all, so **94% of records drew
  from the same three** -- shaker, rim, metal. Worse, inside each of those every number that
  decides the timbre was a constant: the shaker's bandpass Q was a fixed 1.8, the rim's highpass a
  fixed 900 Hz, the metal's two squares a hard-coded 1.51 ratio through a fixed 2200 Hz. Only `f`
  and `dec` moved, and **the rim ignored `dec` altogether**, so a third of all records had a perc 2
  that varied in nothing but pitch. Three sounds, +/-25%, for every record in the set.
  Three parameters now open those up per track: `tone` (.78-1.33, a multiplier on whichever
  filter the mode uses), `q` (1.0-2.7, the shaker's resonance) and `ratio` (1.33-1.81, the metal's
  second partial -- the number that decides what kind of metal it is). The rim honours its decay
  at last. Across 400 records: 278, 367 and 275 distinct values respectively.
  **And no track code moved.** The three are drawn from a stream of their own,
  `mulberry32(seed ^ 0x50524332)` -- the same fork the corpus, the bass writer and the couplings
  use -- so the main sequence is untouched and every code written before today still composes the
  record it names. Verified against two codes measured earlier in the session: the deep minimal
  record still comes out as the same name, the same single chord event at step 7 with the same
  four notes, the same 128 bars and no pad; the chillwave/lo-fi-house blend still comes out with
  the same name and the same pluckstr-against-ensemble pairing.
  `tests/ai-perc2.js` holds the level against perc 1, the fader/markup agreement, the spread of all
  three new parameters, the fact that the VOICE consumes them rather than the record merely
  carrying them, and the two unchanged track codes.
  `node tests/run-all.js` reports **34 suites, 0 failed**.

- **v1.394** — **VARIANCE ships at 100% again, by request.** v1.213 opened it to 200% alongside the
  three FOREGROUND switches; FOCUS came back off at v1.388 and this is the other half of that
  default. `VAR_DEFAULT` 2 -> 1, with the slider markup and the number printed beside it, because
  nothing reads that slider at boot the way `syncMixFromFaders` reads the mixer -- `VAR_DEFAULT`
  is the only answer until the dial is moved, so the two must agree from the first bar.
  What changes at 100%: the walk dwells normally rather than at half the dwell, recently played
  styles stop cooling down, chapter jumps come about every 30 minutes instead of every 12, the
  energy window narrows from +/-2.8 back to +/-1.8, two-style commissions get less likely, and
  curation stops preferring the different track over the better one. The dial still reaches 200%
  and every behaviour above and below 100% is unchanged -- it is simply no longer where the night
  starts.
  Checked in `ae-lane-resting` beside the FOREGROUND defaults, as the same class of thing: a
  shipped default that must agree with the markup that paints it, plus the assertion that `VARX()`
  falls back to the same single constant rather than a second one (the v1.298 defect, when the
  default lived in the initialiser as 2 and in two `?? 1` fallbacks).
  `node tests/run-all.js` reports **34 suites, 0 failed**.

- **v1.395** — **"the PERC track sounds weird."** The record (deep minimal, seed 877579046) drew
  `Noise_Analog_RW_3.wav` for its kit's PERC role: **1.703 seconds**, against a median perc
  one-shot of **0.125 s** in the same pack. At 124 BPM a bar is 1.935 s and that track's perc
  pattern has three hits in it, so every hit ran for most of a bar and landed on top of the two
  before it -- three copies of a noise wash sounding continuously, in `replace` mode, where the
  synth perc is swapped out entirely.
  **v1.238 had already diagnosed this exact failure, for hats**, and its comment is still there:
  *"every hat hit is the same one-shot retriggered -- and some hat files run to 0.7 s. Fired on
  sixteenths that stacks six identical copies on top of each other, which reads as one continuous,
  phasing, overdriven hat rather than as a hat pattern."* It choked the hats and stopped. perc,
  snare, clap and kick were left open, and the reasoning applies to all of them.
  Nor is it one bad file. Across the four kits in this library: **20 of Trap Type's 54 perc files
  run past half a second, to 5.06 s**; FLF's perc reaches 3.98 s; 28 of Trap Type's 46 open hats
  are over half a second; Analog Percussion's snare and kick pools each hold files at the 2 s
  ceiling. A pack decides its own sample lengths and the engine cannot assume they are one-shots --
  which is the same reasoning `kitNorm` already applies to level ("sample packs are mastered at
  wildly different levels").
  **So every per-hit role chokes itself now.** A role is one instrument and one instrument cannot
  sound twice at once: `kick`, `snare`, `clap`, `perc` each get a slot, and `hat`/`oh` share one,
  which is what gives a closed hat its 909 choke over a ringing open one. `crash` and `sub808` are
  deliberately excluded -- a crash is supposed to ring, an 808 is a sustained note, and both have
  their own paths. The choke release is 8 ms for hats, as before, and 12 ms elsewhere so a long
  noise tail does not click when it is cut. On the reported record each perc hit now rings 0.645 s
  and ends where the next begins, instead of 1.703 s and three-deep.
  `tests/aj-kit-choke.js` builds a kit whose every role is a 1.7 s sample -- the shape that caused
  the report -- and asserts each role chokes itself, that hat and oh share exactly one slot, and
  that crash is absent from the table. Verified against the old behaviour restored: four of the six
  roles go red.
  `node tests/run-all.js` reports **35 suites, 0 failed**.

- **v1.396** — **"seems to be playing a major triad, although the song is in minor."** It was, and
  in the two places it does the most damage. The record (deep minimal, seed 2132118796) is in
  **A minor** -- its own vocal file is named `..._Amin.wav` -- and it draws a `breakShift` harmony
  plan whose borrowed chord is `{o:3, mj:true}`: C major, the relative major. Borrowing bIII in a
  minor key is correct and diatonic. **Where** it borrowed was not: bars 0-15, the entire intro,
  played C major, so the ear took C as home and heard the real tonic arriving at bar 16 as the
  departure; and bars 112-127, the outro, played C major again, so the record never resolved.
  `harmAt` applies the shift wherever `isBreakdown()` is true, and `isBreakdown` is a *behavioural*
  test by design (v1.283: "The test is what a breakdown IS -- the section where the energy drops
  and the kick or the drums step back"). That was written to catch breakdowns that are not named
  "breakdown" -- the `song` grammar calls its low section "middle8", `strip` has "dub" -- and it is
  right about those. But an intro, a prelude, an outro and a re-entry all drop the energy and pull
  the drums back *by nature*, so it called them breakdowns too. Across 900 records, 84 draw a
  breakShift plan and **93% of them shifted during the intro, 83% during the outro**.
  A breakdown is a departure from something already stated, and you cannot depart from what has
  not been stated yet. The framing sections now return false before the behavioural test runs.
  The reported record opens on A minor, keeps it through groove, build and peak, borrows C major
  for its actual breakdown, and resolves to A minor in its outro. Across the catalogue: 0% of
  breakShift records now borrow in their framing, 98% still borrow in a real breakdown.
  **The one side effect, measured rather than assumed.** `isBreakdown` has three callers.
  `themeAt` excludes intro, prelude, outro, interlude and re-entry on its own next line, so it is
  untouched. `dpGap` reads `!isBreakdown(...)`, so dub gaps can now fall in framing sections where
  they previously could not: **94 bars of 3,840 across the 30 records carrying a dub plan, 2.45%**.
  A dub gap is the stabs dropping for a bar while the return carries -- a legitimate move in an
  intro, and one the record's own gap list had already asked for.
  `tests/ak-framing-not-breakdown.js` holds the predicate (framing false, named breakdowns true,
  an unnamed section that behaves like one still true), the reported record section by section,
  and the catalogue-wide counts. Verified against the guard removed: 7 checks go red.
  `node tests/run-all.js` reports **36 suites, 0 failed**.

- **v1.397** — **a scan for defects shaped like v1.396's, and the one it found.** The shape:
  a rule keyed on a section's NAME where its ROLE was meant, silently doing nothing on the
  grammars that use a different word. Mechanical scan: every hard-coded section-name test in the
  file, cross-referenced against the section names each of the 16 arrangement grammars actually
  emits over 1,600 composed records.
  **The finding: the lead's window still matched the literal `"breakdown"`** -- which is exactly
  the defect v1.283 fixed for the harmony shift, in a sibling it never reached. Its own comment
  says it: *"the `song` grammar calls its low section 'middle8' and `strip` never emits the word at
  all -- it has 'dub' and 'groove'."* So on those two forms the lead lane was written, costed and
  stored in the record, and could never sound. Worse, all three readers agreed: playback, the
  arrangement panel and the MIDI export use the same test, so nothing looked wrong anywhere.
  Measured over 2,400 records: **43 of 135 song-form records and 12 of 90 strip-form records
  carried a lead that could not play.** All three sites ask `isBreakdown` now -- which knows all
  four names and, since v1.396, does not mistake a record's framing for one. The `peak II` half is
  deliberately left as a name: it means the *second* peak specifically and no predicate for that
  exists. Song-form leads play again, in the middle8.
  **And three records where the form genuinely has nowhere to put one.** A handful of strip-form
  minimal 909 records emit no low section at all -- intro, a run of grooves, outro. The validator
  drops the lead there: it draws nothing, so the seed still names the same record; it simply stops
  claiming a part it cannot play.
  **Filing that correctly took two failing suites.** The first version pushed it onto the
  validator's `bad` list, which becomes `tr.violations`, which `validScore` reads as "nothing
  needed repairing" -- so three perfectly legal minimal 909 records were marked **invalid**, and
  `n-tables-and-lanes` and `p-judging` both went red. A form and a lane disagreeing is not a broken
  record. It is narrated in the composer log now, where composition decisions belong, and the
  suite asserts both halves: that it says so, and that it does not file it as a violation.
  **What the scan cleared.** The anthem and the vocal hook use the same literal-name shape and are
  reachable on every grammar that draws them (0 dead of 2,400). CONTRAST's naked-first-bar move
  never fires on `song`, `hyper` or `reggaeton`, which emit no "groove" section -- a feature
  quietly absent rather than a lane silently written, so it is recorded here and left alone. And
  the `prelude` test looked dead on all 16 grammars until I checked: the prelude is added by
  `start()` after composition, for the first record of a set, so the probe could not see it. A
  false positive caught before it was reported.
  `node tests/run-all.js` reports **37 suites, 0 failed**.

- **v1.398** — **"hiccups in the audio stream when a mix is occurring."** Measured rather than
  guessed: a 50-minute headless set, timing every scheduler tick and recording what ran inside it.
  A transition tick costs 1.5x to 3.2x a steady one simply because both decks schedule every step
  during a blend, which is inherent to mixing. But the *spikes* were not that.
  **`resamplePerformance` was building its render on the scheduler tick that asked for it** -- a
  few hundred AudioNodes plus an `OfflineAudioContext`, **24 of the 99 ticks that cost more than
  5 ms**. Both of its callers are inside a tick: `resampleChords` runs in `loadDeckBody`, which a
  handover invokes from the OUTGOING deck's onBar, so the most expensive main-thread job in the
  engine landed in the same 25 ms tick as the incoming deck's first step; and the stab lane asks
  for a new transposition mid-record whenever the plan reaches one.
  The design always expected the render to arrive late -- its own comment says "the live engine
  plays until a render lands", and every consumer falls back to playing the stab live while `_rs`
  is empty. So the slot is still claimed synchronously, which keeps duplicate requests out, and
  the work goes to the next macrotask. An offline render still builds inline, because `renderSet`
  drives the clock by hand and would never reach a deferred callback.
  Measured again over the same set: **ticks over 5 ms fell from 99 to 41**, `resamplePerformance`
  vanished from the expensive list entirely, and the worst `loadDeck` tick went from **24.3 ms to
  6.5 ms** (median 1.50 to 1.11; nodes built in that one tick, worst 673 to 535). The remaining
  outliers are the harness's own garbage collector -- 19 nodes in 47 ms is not work.
  A breakdown of what else `loadDeck` does found nothing worth moving: over 40 loads only
  `applyMfx` exceeds half a millisecond in total, and the rest of the cost is the node building
  itself, which this harness makes free and a browser does not.
  `tests/am-resample-off-tick.js` asserts the call builds nothing synchronously, that it still
  claims its slot so a second ask is free, that the work does happen once the macrotask runs, and
  that the offline path is exempt. Verified against the old behaviour: 343 nodes on the asking
  tick, four checks red.
  `node tests/run-all.js` reports **38 suites, 0 failed**.

- **v1.399** — **performance with the audio untouched: the paint loop stops searching the DOM.**
  The place to look was not the audio path -- that has been worked over already; the per-note
  drive carries a note recording that a cheaper design was "declined, on the numbers", and
  `makeSatCurveHR` has been memoised since it was written. The paint loop, however, shares a
  thread with the scheduler, so whatever it wastes the scheduler pays for.
  Measured over one minute of set at 60 fps: **4,597 `querySelectorAll` calls and 37,049
  `getElementById` calls -- 10.3 element lookups per frame.** The largest single item was
  `.lbl`, queried 3,600 times a minute by `paintResting`, which is my own v1.388 code, to repaint
  a line that changes a few times per record. Then `syncBtns` and `fgSync` looking up eight
  buttons on every frame, and a `.cell.ph` sweep plus a `.cell[data-s=N]` sweep on every
  sixteenth to move one highlight across a grid of 224 cells that never changes shape.
  Three changes, none of which touches a sample: `buildGrid` now keeps the elements it creates
  (`GRID.labels`, `GRID.cells[step]`), so the playhead moves between two known rows instead of
  searching for them; `byId` memoises the handful of static buttons for the per-frame callers
  only, so nothing that rebuilds its own DOM can be handed a stale node; and `lit`, `fgSync` and
  `paintResting` skip the write when the state has not changed, which is almost every frame.
  Result: **querySelectorAll 4,597 -> 59, getElementById 37,049 -> 1,062**, from 10.3 lookups per
  frame to 0.3. What remains is event-driven.
  **Proved identical, not assumed.** A fingerprint of every scheduled musical event across 40
  records and 96 steps each -- kick, hat, perc, perc 2, perc 3, bass, chord and arp, with their
  times, pitches, velocities and cutoffs -- hashes to `48cddb1a` over 3,668 events, before and
  after. Byte for byte the same performance.
  `tests/an-paint-loop.js` holds the caches, that a rebuild resets the playhead, that the memo
  still lets a real change reach the class, and that `paintResting` early-outs on an unchanged
  signature.
  `node tests/run-all.js` reports **39 suites, 0 failed**.

- **v1.400** — **the meters stop repainting what they already show.** Costing the rest of the paint
  loop, as promised. The per-channel VU loop wrote two inline styles for each of the 24 channels on
  every animation frame: **86,400 writes a minute at 60 fps**, each one a style invalidation on a
  DOM element. A channel the current record does not use -- and a record uses perhaps ten of the
  twenty-four -- sits at exactly 0 for the whole night, so both of its writes said "0%" sixty times
  a second, forever.
  The string written is **unchanged, not rounded**, so what reaches the DOM is identical; it is
  simply not written twice. The bars inside the channel mixer are also skipped while it is folded,
  which it is by default since v1.240 -- but only those. The `mstrip` above them is deliberately
  "visible whether the mixer is open or folded", per its own title, so it is always painted;
  skipping it would have quietly broken a feature. Opening the fold clears the cache, because a
  value skipped while hidden would otherwise stay stale on a channel that never moves again.
  In the harness, where every channel is silent, this is 86,400 writes a minute down to 24. In a
  browser the saving is exactly the share of the mix that is at rest, which is most of it.
  **Two test bugs worth recording, both mine, both caught by insisting the check can fail.** The
  first measured the always-visible strip, whose `mv_*` ids are created at run time by
  `buildMeterStrip` and therefore do not exist in the harness at all -- it read zero writes and
  would have called that a pass. The second drove the level between 0.9 and 0.1 and saw only two
  writes in thirty frames: the bar saturates at 100% (`lvl*135`), so both amplitudes produced the
  string "100%" and the skip was working perfectly. A working optimisation nearly recorded as a
  failure, and a missing element nearly recorded as a success.
  `tests/ao-meter-writes.js` holds both halves: a still level is painted once, a moving level is
  painted on every frame it moves, the string is not rounded, and the always-visible strip is
  never among the skipped.
  `node tests/run-all.js` reports **40 suites, 0 failed**.

- **v1.401-v1.403** — arrived from another Claude instance as a diff pair plus `CHANGES-v1.403.md`;
  verified here rather than re-derived. Twenty-odd fixes, the substantial ones being: the boot
  block parsed `?edit=` before `musicInstall()` had swapped in the TC8-aware `parseTrackCode`, so
  every code this build writes came back null and the radio edit and every batch child did nothing
  at all (the two installs moved above the boot block); the first record now sets the transport
  tempo, which had sat at 125 for resumed nights, edits and batch children alike; per-record
  resample buffers are released when a record is shelved (48 MB after a two-hour night); a pasted
  track code that does not compose is reported instead of thrown; `personaIdx`/`producerIdx` out of
  a pasted code are folded into range; the "(outgoing ran out)" handover message was logged on 14 of
  27 normal handovers because the test was which deck finished rather than whether the blend was
  due; the LUFS history became a ring, ending a `shift()` of 36,000 elements ten times a second and
  two `filter()` passes with a `log10` per element twice a second; `MIX0` was added so an offline
  resample bakes default levels rather than live fader positions; and the v1.403 pair found by
  running the page in real Chromium — an `?edit=` render no longer gets the night's 16-bar quiet
  opening (its render length is computed from the record alone, so the last sixteen bars were being
  cut off), and `transport.nextT` is now timed from the end of `start()` rather than the top, since
  building the graph, the decks and the first record is one 420 ms task in a real browser and the
  first three steps of every night were therefore started in the past.

- **v1.404** — three corrections to the above, two of them found by the suite and one by measurement.
  **The harness could not run at all.** v1.401 left the script block ending in a `//` line comment,
  and all 46 test files concatenate the extracted source with their own code as `eval(js+"...")` —
  so the comment swallowed each test's opening line and the braces went unbalanced. 37 of 40 suites
  died with `SyntaxError: Unexpected token '}'`, which is a syntax error in the *harness*, not in the
  app: `index.html` parses fine. Fixed where it belongs, in the extractor: the written source is now
  newline-terminated. A source file that does not end in a newline is the harness's problem, not the
  app's, and the app is free to end with a comment again.
  **Auto-ECO fired on a healthy machine.** v1.401 rightly observed that a stall once a second never
  reaches a 95th percentile and so added a count of late ticks — but counted every tick more than
  **5 ms** late. Lateness of 5 ms is not a glitch; it is a machine running comfortably inside a
  140 ms window. A set a steady 20 ms late had all 400 of its recent ticks counted and was forced
  into ECO, losing the pad widener and the percussion room for no reason, and `q-scheduling-health`
  said so in two places. The count now uses the **same bar the p95 rule uses** (`win*.6`): what
  differs between the two rules is the statistic, not the threshold. Typically over it, or repeatedly
  over it while the typical tick is fine — either way ECO. The case v1.401 was actually written for
  had no test, so it has one now: one tick in forty 300 ms late and the rest at 2 ms, where p95
  measures 2 ms and only the count can see the problem.
  **`MIX0` was a copy of the wrong thing.** It was taken from the `MIX` literal, but the comment
  above that literal has said since v1.283 that the markup is the single source of truth and the
  literal exists only so the object has its keys — and the two had drifted: the literal said the
  bass channel was `.55`, the markup ships `60%`. Live that was invisible, because
  `syncMixFromFaders()` overwrites the literal at boot, so `.60` is what has always been audible.
  It stopped being invisible when `MIX0` was introduced as "the levels the engine was voiced at":
  the offline chord resample baked a level the engine is not voiced at on every channel where the
  two disagreed. `MIX0` is now filled from `sl.defaultValue` inside `syncMixFromFaders` — the
  `value=` attribute, so it is the markup's default whether or not the user has already dragged that
  fader, which is what "before any fader moves" has to mean — and the literal was corrected to `.6`
  so the no-DOM fallback agrees. **No audio changes**: `.60` was already what played.
  `tests/ap-mixer-defaults.js` checks the claim that had never been checked — that the literal and
  the markup name the same channels and agree on every default — as a text-level check on purpose,
  since the mock harness does not build the mixer markup and a DOM-driven version would pass on an
  empty query and prove nothing.
  `node tests/run-all.js` reports **41 suites, 0 failed**.

- **v1.405** — the verified half of an external review of v1.403 (`endless-set-remaining-issues-v1403.md`,
  by Fable). Every claim was checked against the code before anything was changed; the ones that did not
  survive checking are listed at the end. The other Claude's unreleased v1.404 was discarded by request,
  so this line continues from the v1.404 recorded above.

  **Correctness.**
  *2.9 — a style name out of a pasted code is looked up as an own key.* `STYLES["constructor"]` answers with
  a function, and the sanitiser's truthiness test passed it straight through, so the composer later called
  `.filter` on a function: 12 of 3,000 fuzzed TC8 codes died there. The reported fix patched that one call
  site; the cause is the lookup, so `ownKey()` now guards the sanitiser and all five lookups in
  `archetypeListFor`. Ten specs carrying prototype names now compose.
  *2.11 — the open-hat spacing law moved into the writer.* A corpus bar can place two open hats a sixteenth
  apart. The invariant removed one and filed "open-hat spacing" in `violations`, which becomes
  `tr.violations`, which `validScore` reads as "nothing needed repairing" — so an idiomatic record scored as
  damaged, measured here at 12 of 900. The same law now runs where the lane is read from the corpus, each
  step compared against the last one **kept**, so the surviving steps are identical and no audio moved. The
  invariant stays as a backstop. This is the second instance of the v1.397 class.
  *2.5 — one answer for "the night is over."* CLOSE learned this at v1.401 and nothing else did: a pasted
  code, a history replay, a favourite, FORCE and a request all still composed onto a stopped transport and
  queued a record that could never load, with no message. `deskLive()` guards all four paths; clearing the
  request queue and deleting a favourite still work.
  *2.7 — the night's one interlude is spent when it is heard.* `state.interludeDone` was set while planning,
  so a planned interlude that was shelved took the palate cleanser with it. It is now set in `loadDeckBody`,
  and "one is already pending" is **derived** from the queue and the decks rather than kept as a second flag,
  so nothing has to remember to clear it.
  *2.1 — the download and the decode are one tracked promise.* `fetch()` resolves on the headers, and
  `await res.arrayBuffer()` ran before `trackMedia`, so for the whole body download `pendingMedia()` answered
  "nothing in flight" and an offline render hopped past — the same failure v1.311 fixed, one `await` earlier.
  `DECODES`, which was incremented, decremented and never read, went with it.
  *2.3 — `startSeg` publishes `rec` only once there is a file to write to.* It was published with a live tap
  on the master **before** awaiting the first file; if that threw, the button still read "REC", every later
  call believed a recording was running, and the tap processed the master all night into nothing.
  *2.4 — during a blend the incoming deck is scheduled first.* The order was always `[0,1]`, so which of two
  code paths completed a handover depended on which deck happened to be outgoing — and the two differ in
  whether a held LOOP is released and how the filters are parked. v1.401 made the log line honest about it;
  this makes the behaviour the same either way.
  *2.14 — the closer stops the machinery.* `transport.running=false` only told the scheduler to idle: the
  Worker metronome went on posting every 25 ms and the context went on running for as long as the page stayed
  open. `stopClock()` and `AC.suspend()` now run in the same timeout.
  *Two items from the review's section 0, both verified, whatever the render blocker turns out to be:* the
  nested chord-performance render is tracked media, so an outer render's hop waits for it; and the LUFS ears
  return early under a render, because they are driven from `uiLoop` at wall-clock moments that bear no
  relation to a hopping clock — and a wall-clock measurement is the one thing a deterministic render cannot
  reproduce.

  **The four sample caches (2.2)**, which had three faults in common. Nothing de-duplicated work in flight, so
  two decks asking for the same bed in the same bar both fetched, both decoded, and the name went into `order`
  twice — the count then believed two entries were held where one was. Eviction was first-in-first-out with no
  move-to-back, so the bed under the current record was evicted by age while it was still being read. And the
  cap counted **entries**: a stereo minute of ambience is about 23 MB, so "two beds" was anywhere between 4 MB
  and 200 MB. Now: `once()` caches the promise, `touch()` makes it LRU, and `cacheAdd()` bounds by bytes as
  well as by count — whichever is reached first, so this can only ever hold less than before.

  **Honest narration (2.13, 2.6).** Three commission lines asserted things the record never decided: a Markov
  bassline for every style including the nineteen that replace it with a written rule, a `Math.random()` coin
  flip for the motif quote — outside the seeded stream, so it did not even agree with itself on a replay — and
  a fixed "+9 ms push, ghost notes 30-45" whatever the style's swing band. They report the spec and the style
  now. Separately, `closingPlan` blamed the style band for something the tempo window did: when the window sits
  above the outgoing tempo every closer fails on the window, and the log said "bending dub techno 0 BPM past
  its band" — zero, because the band was never the problem. Behaviour unchanged; it says which it was.

  **Smaller.** Sample filenames are escaped into the DJ log at ten call sites (`clog` and `djLog` both assign
  `innerHTML`). The two per-bar foreground facts are worked out once a bar instead of on all sixteen steps —
  `fgGut` walked the section list every step — while `sec` is deliberately left per-step, because the lines
  below it mutate it. Three of the four places that cut the playing record short now invalidate the
  arrangement bitmap, as FORCE already did. The page has a favicon (an inline data URI — a `<link>` to a path
  would 404 on every load of a single-file build), a description and a theme colour.

  **What did not survive checking.** Of the six symbols reported as dead code, `degs` and `beats` are live
  locals in several functions with no unused declaration — deleting on that list as written would have broken
  the file — and `scoreTrack` is asserted by `tests/p-judging.js`, so it is dead in the app but alive as an
  API contract. `DORIAN`, `mkDeg` and the unused `interlude` binding were real and are gone. The accessibility
  counts were off (97 static controls, not 52, of which 92 carry only a `title`, not 48; 27 font-size rules
  under 10 px, not 42) though every structural point held. The 33 over-long lines are not in the music layer,
  which is at 6272-6700, not 17631. **2.8 is deferred**: the set history stores a snapshot rather than the
  track object and `totalBars` is not in the track code, so the shared-state harm is narrower than reported —
  a stale arrangement bitmap, now fixed, and a wrong bar count on the catalogue entry. The full
  `d.cutBar`/`endBar(d)` change touches about 45 read sites, and a partial conversion can truncate a blend
  silently; it wants its own pass with a harness that counts completed blends.

  `tests/aq-v1405-fixes.js` carries a check per fix. The open-hat measurement was nearly vacuous — the first
  draft read `tr.oh`, which does not exist, and reported 0 records with an open-hat lane while passing. Reading
  `tr.ohSteps` finds 392 of 900, and reverting the writer fix in a copy turns the check red at 12 of 900,
  which is the rate the review measured. That suite also loads the corpus tables deliberately: without them
  the lane is drawn by Euclid, which never produces adjacent hits, and the whole measurement means nothing.
  `node tests/run-all.js` reports **42 suites, 0 failed**.

- **v1.406** — sections 3, 4 and 5.1 of the v1.403 review. The other Claude's parallel build was discarded by
  request; this continues the v1.404/v1.405 line.

  **5.1 — the music layer is no longer installed over the engine.** Seven functions in `musicInstall`, eight in
  `musicInstallAudio` and two in `musicInstallUI` were reassigned at load, each captured in an `old*` closure.
  That arrangement is what killed `?edit=` and every batch child at v1.401: the boot block parsed a track code
  while the un-wrapped `parseTrackCode` was still in place, got null, and skipped itself without a word. The
  wrappers now live in the functions they applied to. Four are genuinely two-stage and became pairs of named,
  hoisted declarations — `composeTrack`/`composeTrackCore`, `composeSketched`/`...Core`,
  `coordinateBarMutations`/`...Core`, `scheduleDeckStep`/`...Core` — and `parseTrackCode` split the same way so
  that the legacy result is stamped `musicVersion:0` from one place. `trackCode`, `sketchScore`, `exportMidi`,
  `playBreakSlice`, `startVox`, `vocalPhraseMapping`, `chordHit`, `resamplePerformance`, `PLAN.progVoicing`,
  `playJamRide`, `playToolLoop` and `playScratch` each gained a preamble. **`benchShow` stays a wrapper on
  purpose**: it closes over a panel element `musicInstallUI` itself creates, which is UI wiring bound to a DOM
  node rather than engine behaviour installed over one — the case an install is actually for.
  One near-miss worth recording: copying the scheduler wrapper out by hand, I reconstructed a truncated line as
  `playBass(d.audio.bBus||d.audio.dry,when,pitch,sd*.8,.6,vc,d)` when the original was
  `playBass(d.audio.pump,when,pitch,sd*.8,.6,1200,vc,null,null)` — a different bus and a different arity, on the
  phrase pickup, which nothing would have caught. Diffing the two copies before deleting the old one caught it.
  `tests/as-music-layer-folded.js` checks the shape (the installs reassign nothing) and the behaviour that
  matters most: compose a musical record, write its TC8, parse it back and recompose — the exact round trip that
  was silently returning null.

  **4.1 — an interlude is not a record of its style.** The beatless palate cleanser borrows a style for its
  harmony and sound world, but a contract says what a RECORD of that style must never stop being, and a 52-bar
  beatless section cannot hold rominimal's "extended form" or hypnotic techno's "long phrase pace". Six styles
  failed 48 of 48 interludes and filter house 21 of 48, and nothing else failed in 10,080 records — the shape of
  a category error rather than a bug. Interludes are exempt; the style profile still applies in full. Separately,
  and regardless of contracts, **pop ambient declares `beatless:true` and its own re-entry brought a kick in at
  bar 40**. A beatless style now re-enters on percussion, bass and chords, which is what it has instead.

  **4.3 — bands are leased.** Every isolator gesture wrote its band's gain directly, so two could own the same
  band at once: a `loCut` immediately before the pre-drop bass cut gave eight bars with no low end, and
  `bandWatch` then reported a fault on a healthy record about a collision it had caused itself.
  `bandLease(d,band,owner,until)` makes ownership explicit and a refused gesture stands down — **not by
  returning**, which in the body of `onBar` would also have skipped the transition planning and the
  commissioning trigger below it. `bandWatch` reads the lease, so it no longer flags a band somebody is
  legitimately holding, while a band killed by a bug holds no lease and still walks the twelve-second counter.

  **3.1 — measured, and declined.** `tests/ar-node-census.js` counts what one record allocates while it plays:
  146 nodes a second, dominated by gain, oscillator, filter and buffer — one envelope and one source per note,
  which is the synthesis itself. Panners are 7.9% of that and only **4% of them sit anywhere near centre**, so
  the proposed skip is 0.32% of node construction. It is also not gain-neutral: a mono source through a
  StereoPanner at pan 0 leaves at 0.707 per channel by spec, while the same source connected straight to a
  stereo bus is up-mixed at unity, so removing the node makes that voice 3 dB louder unless the 0.707 is folded
  into the voice's own gain. And a shared per-lane panner is not sample-exact at all — `setValueAtTime` on a
  shared node re-pans whatever is still ringing through it, dragging a decaying hit across the stereo field when
  the next one starts. The census stays as a tripwire rather than an optimisation.

  **3.2** — canvas widths come from a `ResizeObserver` instead of three `clientWidth` reads a frame, each of
  which forces a synchronous layout right after the paint loop has written text and inline styles. The energy
  arc redraws four times a second, or immediately on a new bar, rather than on every frame: its future curve
  moves by 0.0003 of a minute per frame, which is nothing you can see. **The x2 backing store is deliberately
  kept** — it is a supersample, and the drawing code's fixed pixel sizes are tuned against it, so trading it for
  `devicePixelRatio` is a visual change rather than a free one.
  **3.3** — the set history moved to its own key and is written only when it grows. It was up to 400 entries,
  each with its own track code, through `JSON.stringify` and a synchronous `localStorage` write, six times a
  minute, for a list that changes once every four minutes. A night saved by an earlier build still resumes.
  **3.5** — a render over 30 minutes says what it will cost (about 21 MB a minute of render buffer plus 16 MB a
  minute of WAV parts, so roughly 2.2 GB for the hour) and asks, rather than capping: the ceiling is the
  machine's, not the app's.
  **3.6** — the Music Lab status is mirrored into the DJ log whenever its own panel is not on screen, which is
  every export driven from the live desk, failures included. The export also raises the scheduler's look-ahead
  from 140 ms to 900 ms for its duration, as a commission does, because it boots a second copy of the page in a
  same-thread iframe — heavier than a commission.
  **3.4, the half that can be checked here.** The quick recorder converts each 4096-frame block as it arrives
  instead of converting the whole capture when STOP is pressed — on a twenty-minute take that was one
  synchronous pass over 200 million samples, on the main thread, at the moment a recording can least afford a
  stall; it also holds 24-bit bytes rather than 32-bit floats. And a tap that loses a block no longer loses it
  silently: the gap is measured from `playbackTime`, the audio clock, and reported when the recording stops.
  That makes the ScriptProcessor honest, not reliable — **the AudioWorklet itself is still open**, because it
  cannot be validated against a mock and a silently broken recording is the wrong thing to guess at.
  `tests/at-tap-loss.js` checks the arithmetic: a contiguous stream reports nothing, a third of a block of
  jitter is absorbed, one missed block is one missed block, and a five-block stall is counted in full.

  `node tests/run-all.js` reports **45 suites, 0 failed**.

- **v1.407** — the two items deferred from v1.406, both of which needed a measurement before they could be
  trusted. Chrome could not be reached this session, so the recorder worklet is **built but not yet validated
  in a browser**; it is written so that the failure case is exactly v1.406's behaviour.

  **3.4 — the recorder tap moved to the audio thread.** A ScriptProcessor's callback runs on the main thread:
  if a task overruns its block the block is simply not delivered, the recording comes up short, and the file
  plays slightly fast — the hardest kind of fault to notice and the worst to discover afterwards. v1.406 made
  that loss visible; an `AudioWorkletProcessor` removes it, because nothing the page does can starve the audio
  thread. If the main thread stalls, the posted blocks queue — memory grows for a moment, which is recoverable —
  rather than the audio disappearing, which is not. It buffers to 4096 frames before posting, because the render
  quantum is 128 and posting every quantum would be ~344 messages a second for nothing, and it transfers the
  buffers rather than copying them. **The ScriptProcessor stays as the fallback**, unchanged, for any context
  where the worklet will not load, and a fallback tap says so in the log; both recorders now take their tap from
  `mkTapBest()` and set `onblock`, so which thread delivered a block is the tap's business rather than theirs.

  **2.8 — a cut belongs to the deck, not to the composition.** CLOSE, FORCE, a request and a pasted code all
  brought the handover forward by writing `totalBars` on the composition — an object the catalogue holds, the
  crate draws from and the arrangement bitmap caches — so the cut was permanent: a record cut to 49 bars read as
  a 49-bar record for the rest of the night, in a crate entry describing a piece that was never written that
  way. `d.cutBar` holds the cut and `endBars(tr)` reports the effective end, finding the deck from the record
  (a record sits on at most one deck) so that all eleven read sites keep their existing signatures. Threading an
  extra argument through those eleven was the alternative, and it is exactly how half a conversion gets shipped.
  JAM mode clears a cut rather than fighting it, since a jam is the one thing that does not end.

  **The measurement is most of the story here.** The first harness ran an unattended night, found nine records
  whose `totalBars` had been rewritten, and looked like a clean reproduction — all nine were the drums-only
  bridge replacing its own freshly composed sections, which is construction, not a cut. An unattended night
  never reaches any of 2.8's four sites, because every one of them is a **user action**. So the harness cues a
  code every seven minutes, as a person does. It also turned out not to be repeatable at all: `RND` defaults to
  `Math.random`, so one run gave 33 tracks and the next 36, and no before/after comparison of that means
  anything — it is seeded now. Seeded, with the bridge excluded by name: **2 records of 39 carried a false
  length before, 0 after, across an identical night** (30 tracks, 27 handovers).
  `tests/au-cut-not-composition.js` asserts both halves, and the second is the one that keeps the fix honest: a
  partial conversion — some reads seeing the cut, others still seeing `totalBars` — truncates a blend rather
  than corrupting a record, and a truncated blend completes through `endTrack`'s safety path instead of
  `applyXfade`. That count is 0 of 27 before and after.
  A side observation from the same harness, worth recording: **0 of 27 handovers now log as "outgoing ran out"**,
  which is independent confirmation that the v1.405 tick-order fix (item 2.4) does what it claimed.

  `node tests/run-all.js` reports **46 suites, 0 failed**.

- **v1.408** — driven in a real Chromium 141 over HTTP with the corpus present. Two corrections and one finding
  that reframes the render blocker. Full write-up in `RENDER-DETERMINISM-v1408-NOTES.md`.

  **The v1.406 tap-loss detector was wrong, and the browser said so.** It inferred lost audio from gaps between
  consecutive `playbackTime` values, reasoning that a block the main thread is too busy to take never arrives.
  Measured: with the main thread blocked **solid for three seconds**, the ScriptProcessor tap still delivered
  every block -- 442,368 frames against an audio clock expecting 442,624 -- while the detector announced that
  2.97 seconds had been dropped. It queues; it does not discard. The measure is now frames delivered against
  elapsed audio time, which was verified accurate in the same session; both taps report silence under a load of
  250 ms blocked in every 400. A warning that cries wolf is worse than no warning, because the one time it is
  real nobody believes it.
  This also means **item 3.4's premise does not reproduce**: the recorder worklet is a robustness improvement --
  it does not depend on the main thread, and ScriptProcessor is deprecated -- not a rescue from ongoing data
  loss. The changelog for v1.407 overstated it and this corrects the record.
  Also: `recordTapReady(null)` threw on a null context. Unreachable through the UI, since `toggleRec` guards it,
  but it threw for my own test call, so it is guarded.

  **The render blocker is not Chromium.** Section 0 of the review concluded that two renders of one build issue
  byte-identical instructions and produce different audio, therefore the fault is in what the engine makes of
  those instructions. The inference has a hole: **`node.buffer = someBuffer` is not a scheduling call, not an
  `AudioParam` write, and not a buffer fill**, so it appears in no fingerprint. The review captured the
  *contents* of the noise bank; it did not capture which entry each voice *selected*.
  Reproduced in two seconds instead of ninety -- four identical chord hits into a fresh `OfflineAudioContext`,
  same voice, same per-hit seeded RNG: 1,198 instructions, byte-identical between runs, and 88,094 of 96,000
  samples differing, worst −21.7 dBFS against an RMS of −30.9. Then the same pair with the **global** `RND`
  seeded first: worst difference **−142.6 dBFS**, a collapse of 121 dB, below the 24-bit floor. The graph is
  deterministic; the instruction stream was not.
  The cause is `nb()`, which picks one of eight noise buffers with the global `RND` rather than the record's
  seeded stream, and nine more voice functions that do the same for pan, LFO rates, sample offsets and tuning
  error. Under a render `RND` *is* seeded -- but a seeded stream is only reproducible if it is consumed in the
  same order, and the number of draws before any given note depends on promise continuations, on the resampler's
  `setTimeout(build,0)`, and on when each sample decode lands. One extra draw shifts every noise choice after
  it. That is exactly the residual the review measured: −56 dBFS with the opener alone, −9 dBFS once the second
  deck is in and more voices are drawing. The remaining candidate it named -- an immediate-effect call issued
  while the context is running -- is the right kind of answer, but what is being raced is the random stream, not
  the audio clock.
  **Not fixed here, deliberately.** Both available shapes (per-step reseeding of the global stream, as the music
  layer already does; or threading a per-hit RNG into the ten sites) change which random numbers every voice
  receives, so every existing track code would replay differently -- correctly, and identically to itself twice,
  but not as it sounds today. That is Jeroen's call, not mine.

  **Verified in the field, incidentally:** no page errors; scheduler lateness p50/p95/p99 all 0.0 ms over 4,261
  ticks with `ECO` staying off, which is the v1.404 threshold behaving on a healthy machine; the bus guards
  report "4 linked lookahead", so the worklet limiter is live rather than the fallback compressor; the v1.406
  band lease had taken `gLow` and `gHigh` on deck 0; `audioReport()` showed 9,792 nodes made against 1,885 still
  held and 5,997 chains swept, so the v1.370 sweeper is doing its job; and the resume offer appeared correctly
  from v1.406's separated history key.

  `node tests/run-all.js` reports **46 suites, 0 failed**.

- **v1.409** — one small change, and a correction to v1.408's diagnosis that matters more than the change does.

  **Every step draws from its own seeded stream.** `scheduleDeckStep` now re-seeds the global `RND` from the
  track seed and the step index for records **without** a music recipe, restoring it in a `finally`, which is
  exactly what the music path has done since its frame work. `onBar` runs inside the step, so the DJ's gesture
  and commission draws fall under the same guarantee.

  **And the honest part: this is inert for every record this build composes.** Measured in the page, **24 of 24
  records carry `.music`**, so all of them already took the music path's per-step re-seed. The change closes a
  real gap for legacy `musicVersion:0` records replayed from a TC7-or-earlier code, and nothing else. It is not
  the fix for section 0, and v1.408's note has been corrected in place rather than quietly tidied.

  **Where v1.408 went wrong.** My chord experiment called `chordHit` directly, which is not how a record plays:
  a scheduled note goes through `scheduleDeckStep`, which seeds the stream per step. So the −21.7 dBFS
  difference I measured is a true and useful fact about what unseeded buffer selection *can* do -- and no
  evidence at all that it happens during a render. It is the same error the review made, reasoning from a small
  experiment to a large claim without checking that the small experiment resembles the large case. Recorded
  rather than deleted.

  **What was then probed, and came back clean**, all on v1.409: the graph under identical instructions, −142.6
  dBFS; the resampled chord performance, which runs outside any step in a deferred `setTimeout`, −138.5 dBFS
  with the same nine hits both runs; the sample shuffle bag, keyed by `keyRnd(dir,n,cycle,i)` since v1.311
  rather than drawn sequentially; the vox pick, `mulberry32(seed^0x7C3)` per track. Everything reachable is
  deterministic to within float noise, and **I could not reproduce an audible render residual on this build at
  all**.

  Which leaves something worth stating plainly: the review measured its −56 to −9 dBFS residuals against
  v1.400/v1.403, and several things have changed since -- including one with exactly the right shape, v1.405
  stopping the LUFS ears running under a render. They were driven from `uiLoop` at wall-clock moments while the
  render clock hops, and what they feed is a **gain**; a gain that differs between two runs is a residual across
  everything currently playing, largest when the most is playing. The review did rule this out by experiment,
  but on v1.403, and on that same build `?edit=` was also doing nothing at all (the boot-order bug), the first
  record was not setting the tempo, and a 16-bar prelude was being prepended to edit renders.

  The test that settles it is two `?edit=` renders of one code, byte-compared -- it needs a real download, so it
  is written up in `RENDER-DETERMINISM-v1408-NOTES.md` with the commands rather than guessed at here.

  `node tests/run-all.js` reports **46 suites, 0 failed**.

- **v1.410** — `tests/av-bass-integration.js`, the baseline for the bass work. No engine change: this is the
  measurement that has to exist before the music is touched, so the change can be measured rather than hoped for.

  **And a correction to my own first pass, which is the reason the suite says what it says at the top.** A quick
  measurement compared `b.p` -- the raw scale degree the Markov walk writes -- against the sounding chord, and
  reported 28.3% of bass notes off-chord. That figure was meaningless. The pitch that SOUNDS is
  `PLAN.bass(tr,b,harmFor(...)).p`, and `PLAN.bass` has snapped strong notes to chord tones since v1.285:
  *"strong = on a beat, held two steps or more, or accented. Those take the chord; the rest may pass between
  chord tones."* So the recommendation I had just made -- make the walk chord-aware -- was already built, and I
  had measured the writer's intent rather than the played note. The suite goes through the planner, which is the
  path playback and the MIDI export both use.
  The chord is voiced **rooted** for the comparison even where playback voices it rootless, because the chords
  drop their root precisely when the bass is stating it; measuring against the voiced notes would count every
  one of those as a clash.

  **The baseline, 360 records, all 53 styles, 16,944 notes over 2,848 bars:**

  | | |
  |---|---|
  | bars stating the root **on a downbeat** | **29.4%** |
  | bars stating the root anywhere | 93.2% |
  | notes on a downbeat | 14.0% |
  | notes coinciding with a kick | 9.9% |
  | **strong** notes off-chord | **17.7%** |
  | weak notes off-chord (passing: correct) | 14.0% |
  | mean gap to the chord's lowest note | 20.7 semitones |
  | closer than a fifth | 0.9% |

  Per rule, which is where the diagnosis actually is:

  | rule | notes | anchor bars | on-beat | strong off-chord |
  |---|---|---|---|---|
  | `markov` (34 styles) | 8984 | **16.5%** | 7.5% | 22.4% |
  | `groove` | 3928 | 47.2% | 19.3% | 7.3% |
  | `ebm` | 768 | 89.6% | 25.0% | 18.2% |
  | `motif` | 712 | 50.0% | 24.7% | **34.0%** |
  | `psylock` | 672 | 0.0% | 0.0% | 0.0% |
  | `trance` | 608 | 30.8% | 18.4% | **36.4%** |
  | `analord` | 600 | 75.0% | 28.0% | 10.2% |
  | `log` | 368 | 75.0% | 30.4% | 0.0% |
  | `dembow` | 192 | 89.6% | 58.3% | 5.2% |
  | `roller` | 112 | 89.3% | 57.1% | 7.1% |

  The written rules anchor: `dembow`, `roller` and `ebm` state the root on a beat in about nine bars in ten. The
  **default** rule, which 34 of the 53 styles take, manages 16.5% -- and the cause is one line, `const
  cand=[...keys].filter(s=>!kickSet.has(s))`, which removes every kick step from the candidate pool and on a
  four-floor grid therefore deletes every downbeat. The writer is not reluctant to anchor; it is unable to.
  `psylock` at 0% / 0% / 0% is correct and must stay: the psytrance kick-bass lock is a machine that never plays
  on the beat. Any change must leave it alone, which is what the per-rule table is for.
  Two hand-written rules are the worst on harmony, not the best: `trance` 36.4% and `motif` 34.0% of strong notes
  off-chord, against `markov`'s 22.4%. Worth reading before assuming the default is the only problem.

  **Both metrics carry a control**, because a metric that cannot tell a good line from a bad one is not a metric.
  Shifting every degree by three raises strong-off-chord from 17.5% to 30.8%. Removing every downbeat note drives
  the anchor rate and the on-beat rate to exactly 0.0%. The first control I wrote -- forcing degree 0 onto step 0
  -- moved the anchor rate by only seven points and failed its own threshold, because `PLAN.bass` harmonises the
  degree and degree 0 is the root only when the chord is the tonic. That was a weak mutation, not a blind metric,
  and it is recorded in the suite so nobody re-writes it.

  `node tests/run-all.js` reports **47 suites, 0 failed**.

- **v1.411** — the bass anchor, by Jeroen's decision to widen the licence rather than repeal the law. Plus the
  bug the change surfaced, and two tests it moved.

  **The licence to sit on the one is now explicit.** The law stays: a default-rule note landing on step 0 is
  removed and recorded as `"bass off the one"`. What was wrong is that nothing ever granted an exemption *on
  purpose* -- `analord` and `ebm` escaped only because `analordOdds`/`accentOdds` draw a `bassRule`, and a style
  that draws one is outside the law's `!bassRuleX` condition. The licence now comes from the style's declared
  `BASS_CHAR`, which already says what a style's bass DOES:

  | character | licence |
  |---|---|
  | `rootPedal`, `root`, `monotone` | 0.90 |
  | `root-fifth` | 0.85 |
  | `octave` | 0.75 |
  | `walking` | 0.70 |
  | `rolling`, `answering` | **0.12** |

  scaled to 0.6x at energy <= 3, because a warm-up should not thump. One short note on the downbeat, placed
  before the kick gate so it may coincide with the kick -- kick and root together on the one is the anchor of
  nearly every four-floor idiom, and law L5 is about two sustained low voices, not the downbeat. Velocity sits
  under a kick-free note so it does not fight the kick's tail.

  **Measured, 360 records, all 53 styles:**

  | | before | after |
  |---|---|---|
  | all rules, bars stating the root on a downbeat | 29.4% | **65.3%** |
  | `markov` (34 styles) anchor bars | **16.5%** | **69.8%** |
  | `markov` notes on a downbeat | 7.5% | 18.2% |
  | `markov` strong notes off-chord | 22.4% | 21.2% |
  | `psylock` / `trance` / every written rule | unchanged | **unchanged** |
  | register, mean gap to the chord's lowest note | 20.7 st | 20.8 st |

  `psylock` stays 0.0% / 0.0% / 0.0%, which is correct for the psytrance kick-bass machine, and `trance` stays
  30.8% -- the `rolling` character's 0.12 licence. Exactly the 34 default-rule styles moved. **And the law still
  files nothing**: 0 violations in 600 records, because a licensed anchor is a grant rather than a repair. That
  is law L4, and this engine has filed a legal outcome as damage twice before.
  `BASS_CHAR` and the `bassChar` derivation moved above the writer to make this possible -- they sat *below* it,
  so reading them there would have been a TDZ crash, the v1.372 class. The move was verified behaviour-neutral
  first: identical baseline numbers, 16,944 notes over 2,848 bars, before the licence was added.

  **The bug the change surfaced.** `r-planner-and-streams` went red on one record of 226 exceeding its voice
  budget. Real, and pre-existing: two lanes are deliberately un-strippable -- `minimal 909`'s ride, because its
  contract requires the ride/click micro-variation, and percussion 2 when the groove contract owns it -- but the
  budget arithmetic counted only the entries ON the strip list, so each exemption quietly raised the ceiling by
  one. A `budget:4` minimal 909 record shipped **six** lanes (snare + lead + tom + ride + prc3 + prc2), which is
  the exact thing the v1.283 note above that block set out to stop: *"the declaration has to see everything that
  makes noise."* Exempt lanes now spend a slot instead of adding one. The anchor did not cause this; it moved
  the stream and dealt the hand.

  **Two tests moved, and they were treated differently on purpose.**
  `ak-framing-not-breakdown` pinned seed 2132118796 and asserted it was on a `breakShift` plan. It was, when the
  bug was reported -- and stopped being the moment anything upstream changed how many numbers were drawn. The
  property under test is "wherever a breakShift plan occurs, the breakdown is where it borrows and the framing
  sections are not", which belongs to the plan and not to one seed. It searches for a record on the plan now,
  and says so if it finds none rather than passing on an empty search.
  `al-lead-has-a-home` pins two record names as historical evidence that the lead repair draws nothing. That is
  a pin doing its job: it detected a deliberate stream move. Re-baselined with the reason recorded rather than
  loosened, because its value is catching a move that was **not** deliberate. Recorded alongside it: these pins
  are order-dependent inside the process -- composed standalone, the first record reports a different chord
  count than it does after 135 earlier composes -- which is worth knowing before trusting a name pin as a
  determinism test.

  **Still open on the bass, from the same investigation.** The sound half is untouched: the patch is 27
  independent `r()` draws -- drive, filter colour, resonance, cutoff, detune, decay, sub blend -- none of which
  references the kick's fundamental, the chord engine's register or the style's low-end plan. A kick-relative
  highpass exists but only inside the music layer and only for a split low end. That is the same class as the
  groove contract, which stopped percussion 2 being an independent Euclid; the bass *sound* still is one.
  And the harmony metric in `av-bass-integration.js` is **not yet trustworthy**, for a reason worth stating: the
  engine's `harmNote` only guarantees SCALE membership on the home chord, snapping to chord tones only once the
  harmony has moved. A bass playing C against a C minor chord voiced D-Eb-G is correct -- the 9-b3-5 voicing
  omits the root precisely because the bass states it -- and a naive chord-tone test counts every one of those
  as a clash. The `trance` 36.4% and `motif` 34.0% figures are largely that artefact, and the outlier question
  stays open until the metric tests the chord's identity rather than its voicing.

  `node tests/run-all.js` reports **47 suites, 0 failed**.

- **v1.412** — the calm line, by request: *"for techno related styles the bassline can be much less nervous,
  except of course acid house"*.

  The writer has always had a calm/frantic split, but it was keyed on the **model** -- `is303` -- which is the
  right exemption and the wrong classifier. A 303 was licensed to be restless and everything else got one
  middling setting. Measured over 1,060 records before the change: **hard techno at 8.9 notes a bar, 75% of
  them one sixteenth long, 45% on an odd sixteenth**, against acid's 11.3 / 89% / 51%. A relentless root figure
  was being written almost as busily as an acid line.

  The classifier is the style's declared `BASS_CHAR` now -- the same table the v1.411 anchor licence reads. The
  root-centred characters (`root`, `rootPedal`, `monotone`) state a note and hold it, so they get density x0.68,
  the odd sixteenths dropped from weight 0.7 to 0.42, a lean-home of 0.55 rather than 0.35, and a two-step note
  70% of the time instead of 55%. **`is303` still overrides all of it**, which is what keeps acid nervous --
  acid's own character is `"root"`, so a test on character alone would have calmed the one style that must not
  be calmed. `S.bassDensity` still overrules everything.

  | style | notes/bar | short | odd-16th | pitch classes |
  |---|---|---|---|---|
  | hard techno (calm records) | 8.9 -> **4.8** | 75% -> 61% | 45% -> 23% | 2.4 -> 2.5 |
  | big room techno | 6.8 -> **5.1** | 61% | 42% -> 25% | 3.2 -> 2.9 |
  | dub techno | 6.0 -> **4.5** | 58% -> 60% | 30% -> 18% | 1.4 -> 1.3 |
  | deep minimal | 5.5 -> **4.3** | 61% -> 68% | 28% -> 15% | 1.3 -> 1.2 |
  | hypnotic techno | 4.8 -> **3.4** | 48% | 29% -> 15% | 1.4 -> 1.2 |
  | raster | 4.7 -> **3.5** | 62% | 22% -> **7%** | 1.3 -> 1.1 |
  | **acid** | **11.3 -> 11.3** | **89%** | **51%** | **4.3** |

  Sixteen styles carry a calm character. `EBM` is one of them but its `bassRule` replaces the line wholesale, so
  it is untouched, as are the other eight written rules.

  **Why hard techno still reads as 6.7 overall**, and it is not this change: `accentOdds:.2` means one record in
  five draws the `ebm` rule -- the 16th-note accent bass, 16.0 notes a bar at 100% short. That is enabler
  diffusion working as designed, and it is the remaining nervousness in hard techno. Whether a 16-note accent
  figure belongs in one hard techno record in five is a taste call, not a bug, so it is left alone and recorded
  here.

  `tests/aw-bass-nervousness.js` holds the measurement, and **its control is the point**: acid and big room
  techno both declare `BASS_CHAR "root"` and differ only in the exemption, so if the mechanism works they must
  come out sharply different. Measured: 10.8 against 4.7 notes a bar, 6.1 apart, 4.5 against 2.4 pitch classes.
  A first version of that suite asked for a style called `"techno"` -- **which does not exist in the roster**.
  The sanitiser nulled the name, the composer picked at random, and that bucket measured 53 random styles while
  the control passed for the wrong reason. The suite asserts the style name exists now, which is the
  generalisable half of the mistake.

  **And the record-name pins finally moved to one place.** Three suites pinned individual record names as
  evidence that some fix had not disturbed the seeded stream. They were right to want the tripwire and wrong
  about where to keep it: v1.411 and v1.412 are two deliberate composer changes in two versions, and each
  needed a re-baseline in `al-lead-has-a-home`, `ai-perc2` and `ak-framing-not-breakdown` -- one of them
  flipping back to a value it had been changed away from one version earlier. `tests/ax-stream-fingerprint.js`
  now digests 200 records to one figure against a recorded baseline, and carries the log of which version moved
  it and why. **It is expected to go red when the composer is deliberately changed; that is its job**, and the
  log is the point, because it turns "the output moved" into a history of why. Baseline at v1.412:
  `923a5d5c-136f4e93`. What stayed behind in each suite is the property that was never a pin -- in `ai-perc2`,
  that the same spec composed twice gives percussion 2 the same colour, which is what its forked stream was
  added for.
  One self-inflicted wound worth recording: removing those pins cut a `must(` opener and left its continuation
  dangling, and my parse check said the file was fine -- because it parsed the *file*, while the broken code was
  inside an `eval`'d template the check never looked at. The suite caught it; the check did not.

  **Still open on the bass**, unchanged from v1.411: the sound half. The patch is 27 independent `r()` draws, so
  the incoherent corners of that space come up as often as the designed ones -- a resonance of 8.5 can land with
  no drive, a heavy sub and a long decay. The fix is joint patch states per model rather than independent draws
  (draw the *kind* first, as the archetype does), then the kick-relative highpass, the grid-relative decay and
  the chord-relative cutoff. And the harmony metric still needs to test chord identity rather than voicing.

  `node tests/run-all.js` reports **49 suites, 0 failed**.

- **v1.413** — item A of the bass sound work: the sub gets a character. And the diagnosis that produced item A
  was wrong, which is the more useful half of this entry.

  **What I said, and what was true.** I counted 27 independent `r()` draws in the bass patch and concluded the
  space had incoherent corners -- a resonance of 8.5 landing with no drive, a heavy sub and a long decay. Then I
  measured which fields each generator actually READS:

  | model | share of records | patch fields read |
  |---|---|---|
  | `sub` | **41.8%** | **1** (`subTrim`) |
  | `moog` | 18.0% | 7 |
  | `glide` | 10.0% | 2 |
  | `bassgtr` | 5.4% | **0** |
  | `reese` | 5.0% | 13 |
  | `m1` | 4.3% | **0** |
  | `motif` | 3.0% | 7 |
  | `latex` | 2.7% | **0** |
  | `wub`, `log`, `psy` | 7% | 2, 2, 1 |

  **54.2% of records carried a fixed or near-fixed bass sound**, and only `moog`, `motif` and `reese` -- 26%
  between them -- have a patch space at all. The complaint was never incoherent variety; it was **no variety**.
  `sub` is a sine an octave down plus a triangle at pitch, a 12 ms attack and one envelope, every single time --
  and the techno pools are `["sub","sub","moog"]`, so two techno records in three are that one sound. Measure
  which fields a generator consumes before designing a patch for it.

  **Four characters, as joint states.** Within each row the attack, the envelope shape, the harmonic content and
  the drive move together, because that is what makes a sound nameable rather than a point in a cloud:

  | character | attack | envelope | harmonic layer | drive | lowpass |
  |---|---|---|---|---|---|
  | `deep` | 14 ms | plateau to 88% | triangle x0.85 | none | 144 Hz |
  | `round` | 8 ms | plateau to 72% | triangle | 0.25 | 213 Hz |
  | `plucked` | 3 ms | falls to 38% of peak | triangle x1.3 | 0.15 | 318 Hz |
  | `driven` | 10 ms | plateau to 90% | **sawtooth** x0.72 | 0.6 | 245 Hz |

  Drawn from a pool weighted by the style's declared `BASS_CHAR` -- the same table the v1.411 anchor licence and
  the v1.412 calm line read -- and pulled toward `driven` on styles declaring `kickDrive`. Measured over 443 sub
  records: monotone leans deep 42%, root leans driven 34%, octave leans plucked 47%, root-fifth leans round 48%.
  `latex`, `bassgtr` and `m1` are left fixed on purpose: those are identity sounds, and the note above the
  wizard RIFF applies -- an identity is not a conversation.

  **The law, and it is structural rather than asserted.** Drive and brightness act on the harmonic layer only;
  the sine fundamental is never distorted and never filtered, because that is how a sub chain is built. In the
  graph the sine's only edge is into the envelope gain, while the harmonic layer's own gain is what feeds the
  shaper and the lowpass. `tests/ay-sub-character.js` checks it by walking the edges the call adds.

  **Two bugs of mine, and the test caught the one that mattered.** Rewriting the branch I dropped
  `o2.connect(g2)` -- the harmonic oscillator connected to nothing, so the sub would have shipped **sine-only**
  with the whole drive and brightness chain fed by silence. And in the test I named a local `names`, which
  **shadowed the mock's node-id-to-kind map**, so every graph hop read undefined-to-undefined and two of the
  three law checks passed on an empty set. The third failed, which is the only reason either was noticed. Both
  are recorded in the suite.

  **What is not verified.** Whether the four are audibly different. The mock keeps no sample data, and the local
  server was down when this was written, so the offline claim stops at "the character arrives in the graph as
  distinct values": four distinct lowpass cutoffs (144 / 213 / 318 / 245 Hz) and a harmonic level that moves
  with them. The audible confirmation is one render per character in a real `OfflineAudioContext`, comparing
  RMS, attack time and the harmonic-to-fundamental ratio -- and that is worth doing before trusting this.

  `tests/ax-stream-fingerprint.js` went red, as designed, and is re-baselined to `44d99c98-1497c114` with the
  reason logged. Third deliberate move in three versions, all in one place now.

  `node tests/run-all.js` reports **50 suites, 0 failed**.

- **v1.414** — the audible confirmation v1.413 said to do before trusting it, and the one thing it found.

  One note per character into a 0.9 s `OfflineAudioContext` at 48 kHz, midi 36, `v=.28`, `subTrim 1`, in
  Chromium on the served page. The four ARE audibly different, and the separation is not subtle:

  | character | attack to 90% | above half level until | h2+h3 energy | RMS | peak |
  |---|---|---|---|---|---|
  | `deep` | 55.3 ms | 304 ms | 0.0030 | -17.7 | -8.56 |
  | `round` | 27.2 ms | 273 ms | 0.0092 | -18.0 | -7.15 |
  | `plucked` | 25.9 ms | **90 ms** | 0.0036 | **-24.5** | -5.29 |
  | `driven` | 29.1 ms | 292 ms | **0.0254** | -17.6 | -8.29 |

  `driven` carries **8.6x** `deep`'s upper-partial energy; `plucked` decays in **under a third** of the time.
  So the v1.413 table is real and the note it left open is closed.

  **What the measurement found: `plucked` was 6.9 dB down on RMS with its peak matched, and nothing downstream
  sees that.** The per-track auto-gain is `loud+=bass.length*.05` -- it counts bass NOTES, not which character
  plays them, so it hands a plucked record and a deep one the same makeup trim. The live ears do measure real
  audio, but they correct at most 3 dB, need about six seconds of clean solo readings, feed **one** learned
  bias shared across all four characters, and do not run under a render at all. A record full of plucked subs
  therefore sat quieter and the DJ's level matching never saw it. The compensation belongs at source.

  **And the first fix was the same defect with its sign flipped.** `lvl 1.22 / hold .34` closed the gap to
  4.3 dB by peaking **1.9 dB over** the loudest sibling -- a sub that peaks hotter than every other sub is its
  own problem. So the trade-off was swept rather than guessed, three holds x three levels against the other
  three characters:

  - `lvl` buys RMS **one-for-one against peak**. It is the expensive axis.
  - `hold` buys RMS for **0.23 dB of peak across its whole useful range**, and **saturates near .50**, where
    `rel` takes over the tail: .50 to .56 moved the decay by 1 ms and the RMS by 0.4 dB.

  Take the cheap axis first. Shipped: **`lvl 1.12`, `hold .46`** (`pluck` also .62 -> .52). Re-measured in the
  live page at v1.414: RMS spread **6.9 -> 4.1 dB**, peak spread **3.27 -> 2.61 dB**, and the envelope contrast
  survives -- `plucked` is above half level for 121 ms against the others' 273-304, still **2.26x** shorter than
  the next shortest. Trimmed toward parity, never to it: the envelope is the character, and a short note is
  honestly quieter.

  `tests/ay-sub-character.js` gains the invariants the measurement established, so the offline suite now holds
  the shape of the answer even though it cannot render: every character declares a `lvl`; exactly one is above
  1; none exceeds **1.15** (the peak budget, so a future character earns level from `hold` or not at all);
  `plucked` still has the shortest hold and by at least a third; and its hold stays inside the range where hold
  does anything.

  **Fourth time for the same mistake**, and worth the entry: backticks inside the test's eval'd template
  literal. Writing `lvl` and `hold` in prose closed the template early and the suite died with "missing ) after
  argument list" rather than anything about the change. In these files the quoting of a comment is executable.

  No composer change -- `lvl` and `hold` are read at play time -- and `tests/ax-stream-fingerprint.js` stayed
  green at `44d99c98-1497c114`, which is the check that confirms it.

  `node tests/run-all.js` reports **50 suites, 0 failed**.

- **v1.415** — v1.414 reverted. Jeroen asked "so the volume was ok?", and the answer is yes: I had measured one
  note and made a claim about a record.

  `musicRenderJob` renders a real record through the real chain and reports master-bus RMS, so the question
  v1.414 should have asked is answerable in four calls. Four bars from bar 32, the same record and the same
  baked `gainTrim` in every row, `subChar` forced:

  | record | `deep` | `plucked`, no trim | gap | with the v1.414 trim | gap | the trim bought |
  |---|---|---|---|---|---|---|
  | big room techno | -9.58 | -11.46 | 1.88 dB | -11.01 | 1.43 dB | **0.45 dB** |
  | deep minimal | -9.77 | -11.69 | 1.92 dB | -11.26 | 1.49 dB | **0.43 dB** |
  | tech house | -9.84 | -11.44 | 1.60 dB | -11.16 | 1.32 dB | **0.28 dB** |

  **The 6.9 dB was a solo-note figure.** In a mix with a kick, hats, chords and the master chain the gap is
  1.6 to 1.9 dB, and v1.414's trim moved it by 0.3 to 0.45 dB -- inaudible, and well inside the 3 dB the live
  ears already correct. Against that it cost **1.2 dB of low-end peak headroom**, which is the one thing the
  limiter actually fights, and **0.12 of `hold`**, which is 34% of the decay that makes a pluck a pluck. Paying
  real character for an imperceptible level correction is a bad trade at any price.

  So `lvl` is gone from all four rows and from `playBass`, and `plucked` is back to `hold .34` / `pluck .62` --
  the v1.413 values, whose separation the v1.414 measurement had already confirmed was real (`driven` 8.6x
  `deep`'s upper partials, `plucked` decaying in under a third of the time). **A plucked bass sitting 1.5 dB
  under a sustained one in the mix is not a defect; it is what "different sound" means.**

  `tests/ay-sub-character.js` now guards the *absence*, with the record-level table in the file, so nobody
  re-adds the trim without re-running that measurement. The source probe that asserts `playBass` reads no
  `lvl` was checked in both directions -- red with `C.lvl` restored, green without, plus a control confirming
  it can see `playBass` at all (20,244 chars, finds `C.bright`). A check never shown failing proves nothing.

  **The error, stated plainly, because it is the fourth of its kind in this project.** Reasoning from a small
  experiment to a big claim without checking that the small experiment resembles the big case: the v1.406
  tap-loss detector, the v1.408 render-blocker location, the review's Chromium conclusion, and now this. The
  rule it keeps teaching: **measure at the scale of the claim.** A note said 6.9 dB and a record said 1.7 dB,
  and the easy number was the wrong one. v1.414's measurement of the *characters* stands and was worth doing;
  its measurement of the *problem* did not exist.

  `node tests/run-all.js` reports **50 suites, 0 failed**. No composer change;
  `tests/ax-stream-fingerprint.js` green at `44d99c98-1497c114`.

- **v1.416** — **item B measured and declined.** No engine change; the measurement and the policy are pinned in
  `tests/az-low-end-ownership.js`. Second declined item, after 3.1.

  The plan item read: *generalise the kick-relative highpass -- `Math.max(kickHz*1.6, subHz*.85)` only fires
  for split low ends.* The census over 900 records confirms the premise exactly:

  - **722 records (80.2%) carry no bass highpass at all**, and in **426 (47.3%)** the kick's fundamental sits
    at or above the bass register -- kick and bass sharing the bottom octave with nothing between them.
  - Kick `f1` spans 40-65 Hz, the bass register 26-87 Hz. They overlap almost completely.
  - Every `shared` and every `offbeat` record gets `hp 0`; so does every `sub` or `log` model.

  **What the premise left out was whether separating them is an improvement.** `musicRenderJob`, four bars
  through the full chain, `t.lowEnd.hp` overridden on the track snapshot, master bus, 4th-order 120 Hz band.
  Loudness at matched peak (rms minus peak) is the figure that counts, because the limiter pins the peak:

  | record | Δ loudness @ peak | Δ low-band crest | Δ low-band rms |
  |---|---|---|---|
  | deep minimal — `sub`/shared | **−1.87 dB** | +2.50 | −4.34 |
  | electro breaks — `m1`/shared | −0.37 dB | −0.26 | −0.68 |
  | uk garage — `sub`/shared | **−3.31 dB** | +3.09 | −4.46 |
  | amapiano — `log`/logdrum | −0.98 dB | +0.55 | −2.65 |
  | hard techno — `sub`/sustained, occupancy **1.0**, kick overlap **1.0** (the worst collision the engine composes) | **−1.78 dB** | +1.67 | −2.48 |

  **Five of five are quieter at the same peak, and the reason is the thing the premise called a collision:**
  the bass's sustained low-frequency energy is what fills *between* the kick transients. Remove it and the low
  band is kick alone -- isolated hits with nothing between them, which is a higher crest factor by definition.
  So the highpass does buy transient separation, +1.7 to +3.1 dB of low-band crest, and pays for it in loudness
  at close to 1:1. A gentler 45 Hz cut on the worst record gave −0.82 for +0.92: the same ratio. **There is no
  sweet spot. It is a tilt, not a fix**, and the engine is not leaving anything on the table.

  Which makes the existing policy correct rather than incomplete -- it routes the trade on the right axis, the
  *time* relationship between bass and kick: `split` cuts the bass proper out of a dedicated sub lane's way;
  `sub`/`log` are never cut because the bass **is** the low end; `sustained` is the one case where the two fight
  in time as well as in frequency, so it takes `clamp(kickHz*1.6, 55, 95)`; `shared`/`offbeat` are interleaved
  in time and so need no splitting in frequency.

  The new suite asserts each branch against a bucket **and asserts every bucket is non-empty first**, because a
  rule checked against an empty set passes on nothing -- the failure mode that made the contract scorer
  tautological and once let two of `ay-sub-character`'s law checks pass on an empty node map. Both negative
  controls were run: removing the `sub`/`log` exemption (**exactly the change item B proposed**) turns that
  assertion red, and shifting the sustained cut by 10 Hz turns its own assertion red; the restored file is
  green. One assertion was written as `must(..., true, ...)` and **deleted** -- that is not a check, it is a
  sentence wearing a tick.

  **Left open, and it is Jeroen's call not a test's:** crest factor says the kick stands out *more* with the
  highpass and loudness says the record is quieter for it. Which a listener prefers is a mix decision. What the
  measurement settles is only that it is a trade.

  `node tests/run-all.js` reports **51 suites, 0 failed**.

- **v1.417** — **the bassline has to exist.** From Jeroen, with a TC8 code: *"In the following song I hear no bass
  where the bass should be playing."* A listener report is the strongest evidence there is, so this one was not
  re-derived — only located.

  The record decoded to seed 2079713932 / deep minimal / 124 / camelot 8 / energy 4, and its **entire bassline
  was one note**: `{s:0, p:33, l:2}`. A 0.22 s stab at the top of each bar. `planOnly` over 32 bars: bars 0-15
  are the intro and carry no bass by design; from bar 16 there was **one** bass event per bar against 128
  kicks, 151 hats and 129 percussion hits — and the arrangement had made the bass this record's motif.

  **Two causes, and the first one was mine.** v1.412 implemented the calm line as two flat multipliers —
  density ×0.68, odd sixteenths ×0.42. Right for the case it was built for (hard techno at 8.9 notes a bar),
  wrong for anything already sparse, because a multiplier cannot know how busy the line was to begin with. For
  this record, density `(.28+4*.05)*.72*.65 = 0.2246` over the twelve non-kick steps of a four-floor bar:

  | | expected notes | P(the gate writes nothing) |
  |---|---|---|
  | v1.412's flat multipliers | 1.43 | **20.8%** |
  | without them | 2.61 | 4.9% |

  A **4.2× regression**, and the v1.411 anchor then makes an empty line read as exactly one note. One deep
  minimal record in five. Underneath that sits the second cause: the writer is a gate over independent steps,
  so some fraction of bars come up empty whatever the yield — 4.9% was already too high. Censused at v1.416:
  **5 records of 1,500 with no bass note at all, 43 with one, 105 with two** (10.2%), and **3.5% of all records
  at two or fewer while the bass was the motif**. `monotone` worst at 22.0%.

  **The fix, in two parts, per Jeroen's decision** ("fix the cause + a floor of 3"; "scale it down for sparse
  styles"):

  - **`calm` is a compressor, not an attenuator.** Its weighting now moves weight off the odd sixteenths and
    onto the offbeat eighths, **renormalised to the same total** — the character for free, no notes lost — and
    pulls the count back only if the line would still exceed `CALM_MAX` (4.2) notes a bar.
  - **A floor**, in the spirit of the v1.411 anchor licence. Preferred onto the offbeat eighths, each tier
    shuffled from the record's own stream so floored records are not identifiable by their note positions, and
    never onto step 0, which the anchor owns. Sparse-declared styles keep one note less. Odd cycles get the
    floor scaled to cycle length.

  **Placement was the one real bug in my own fix.** Written directly after the bass writer, the floor did not
  hold: the bass law deletes an unlicensed note on step 0, so a line just filled to three came back out at two.
  Six records showed it. It now sits **after the law and before `pubBass()`** — which is the "repairs before
  readers" structure the surrounding block already describes. A floor is a repair.

  | metric | v1.416 | v1.417 |
  |---|---|---|
  | records with 0 notes | 5 | **0** |
  | records with 1 note | 43 | **0** |
  | two or fewer | 153 (10.2%) | 23 (1.53%) |
  | ... and the bass is the motif | 53 (3.5%) | **0** |
  | mean notes a bar | 5.80 | 6.45 |
  | `monotone` mean / ≤2 | 4.48 / 22.0% | 5.13 / 2.6% |

  The reported record now reads `0@33/l2, 6@33/l2, 14@33/l1` — root on the one plus two offbeat eighths, low-end
  occupancy 0.125 → 0.313. All 23 records still at two are one of exactly three intended cases: an odd cycle,
  or a style declaring `bassDensity <= .45` (pop ambient .25, raster .42 **via its contract** — reading
  raster's base `.5` from the STYLES table is what made six records look unexplained mid-investigation).

  **And v1.412's nervousness fix survived, improved on the metric that mattered:**

  | style | notes/bar | on an odd sixteenth |
  |---|---|---|
  | hard techno | 8.9 → **7.8** | 45% → **34%** |
  | acid | 11.3 → 11.5 | 51% → 51% (acid must stay nervous, and does) |
  | deep minimal | — → 5.0 | — → 17% |

  `tests/ba-bass-line-exists.js` pins the guarantee, the reported seed, and the nervousness profile, with four
  controls: each thin-bucket non-empty, `monotone` present, the floor demonstrably firing (149 records sit
  exactly on it), and **every style name asserted to exist in `STYLES`** — because `"techno"` is *not* a style,
  the sanitiser nulls it and the composer picks at random, which I walked into again during this work (a
  profile row for `"techno"` was really 200 random styles, and was discarded).

  `tests/ax-stream-fingerprint.js` went red as designed and is re-baselined to `4ef9177c-1516dd8a` with the
  reason logged. Fourth deliberate composer move, all in one place. **52 suites, 0 failed.**

- **v1.418** — chords default 10% lower, by request. The fader default goes `68` → `61` and the `MIX` literal
  `.68` → `.61`: −0.94 dB.

  Both were changed, and they have to agree. `MIX0` is filled from the markup's `defaultValue` since v1.404 —
  precisely because the literal and the markup had silently disagreed about the bass (.55 against .60) and the
  offline resampler bakes `MIX0`. An exact 10% would be `.612`, which an integer slider cannot represent, so
  the value is `.61` on both sides rather than mismatched by a third of a percent. `tests/ap-mixer-defaults.js`
  checks all 24 channels agree, and does. **52 suites, 0 failed.**

- **v1.419** — chords another 10% down, by request: fader `61` → `55`, `MIX` literal `.61` → `.55`. **−0.90 dB**
  this step, **−1.84 dB** cumulative from the `68` this started at.

  Both sides again, and `tests/ap-mixer-defaults.js` confirms all 24 channels still agree. Worth noting for
  whoever reads this next: two successive "10% lower" requests land at −1.84 dB, not −2 dB, because they
  compound on amplitude rather than adding in decibels. If the chords still sit too loud, the useful question
  is how many dB down they should be, not how many more 10% steps — a third step would only buy another
  0.9 dB. **52 suites, 0 failed.**

- **v1.420** — **and the notes have to last.** Second listener report on the same record: *"There is a bass
  sound, but it's far too short to be really heard."*

  **The default bass rule had never written a note longer than two sixteenths.** Censused over 7,724 written
  notes: the default rule's max `l` is 2, mean 1.39, and 4,761 of them are a single sixteenth. Only `roller`
  (max 10, mean 5.45) and `dembow` (max 3) ever held anything. So `monotone` — a character whose whole
  description is *"states a note and holds it"* — had no mechanism with which to hold. On the reported record
  that was **242 / 242 / 121 ms inside a 1,935 ms bar**, 31% of the bar sounding, through a `plucked` sub.
  Audibly a click, exactly as described.

  Length now comes from the **gap to the next note**, scaled by the style's declared `BASS_CHAR` — the same
  table the v1.411 anchor licence and the v1.417 calm shape read. `rootPedal` .90, `monotone` .75, `root` and
  `walking` .70, `root-fifth` .55, `answering` .50, `octave` .45, `rolling` .30. `bDur` already multiplies by
  .92, so even a full-gap note leaves a release window. `is303` and all nine written `bassRule` branches are
  untouched — psylock, trance, ebm and analord write `l:1` because a pluck *is* their identity. No `rb()` draw
  is added or removed, so note positions and pitches are bit-identical and only durations move.

  Your record: `0@l5, 6@l6, 14@l2` = **556 / 668 / 223 ms**, sounding 31% → **81%** of the bar.

  **The downstream effect was measured rather than assumed**, because longer notes raise occupancy and kick
  overlap, which reclassifies records from `shared` to `sustained` and so switches the kick-relative highpass
  ON (`sustained` went 27% → 48% of records; 26% now take a cut). Through `musicRenderJob`, 4 bars, master bus,
  loudness at matched peak:

  | record | Δ loudness @ peak | note |
  |---|---|---|
  | the reported record — `sub`, hp stays 0 | **+0.66 dB** | +1.47 dB low band, low end present 24.5% → 28.9% of the time |
  | hard techno / `moog` — hp 0 → 73 Hz | **+0.23 dB** | louder *despite* the new highpass |
  | drum & bass / `reese` — hp 0 → 72 Hz | **+0.86 dB** | same |

  Net positive everywhere measured, which is what v1.416 predicted: sustained low-frequency energy is what
  fills between kick transients, so it pays for the cut it triggers.

  **The one real bug was mine, and it was the v1.417 mistake repeated.** I first put the hold pass next to the
  floor. But the **archetype lane-avoidance pass, 1,700 lines later, moves bass notes by one step** — off a vox
  chop, or onto a chord step — and a length computed against the old positions outlives the new gap. Five
  records of 2,992 default-rule notes shipped a note overlapping its successor. The giveaway was that a single
  record held both values my pass can produce (`l3`, which nothing else in the writer can write) and raw writer
  values (`l1`) side by side. The rule that follows: **a floor is a repair and goes after the writers and the
  law; a length depends on POSITIONS and goes after the last thing that moves one.** It now sits directly after
  the archetype pass, still ahead of `musicLowEnd`.

  **And I nearly hid that bug behind a bad test.** The suite first attributed each line's rule by reading
  `STYLES[genre].bassRule`, which is wrong twice over: `bassRuleX` is also drawn probabilistically from
  `analordOdds`/`accentOdds`, and the resolved spec can inherit a `bassRule` from a producer, persona or
  archetype overlay the base table never shows. That mis-attribution made the five look like written-rule
  records the pass had correctly declined to touch — a tidy story that would have let a real defect ship. The
  track now publishes **`tr.bassRule`** as provenance and the test reads the engine's own judgement. Same class
  of error as reading raster's base `bassDensity` while its contract overrides it, twice in one day.

  The written rules *do* overlap on purpose and always have — `roller` 33.3% of its notes (worst excess 6
  steps), `groove` 15.1%, `dembow` 7.4%, `log` 1.0%, the 303's articulation 3.7% — so the guarantee is
  asserted over the lines the hold pass owns, with that measurement recorded beside it rather than the
  assertion quietly widened.

  `tests/ba-bass-line-exists.js` gains the length section; `tests/ax-stream-fingerprint.js` re-baselined to
  `2ff3c860-160e753b`. **52 suites, 0 failed.**

- **v1.421** — mix, by request: **bass `60` → `63`** (+0.42 dB) and **chords `55` → `50`** (−0.83 dB; an exact
  10% is 49.5, which an integer slider cannot hold). Chords are now **−2.67 dB** cumulative from the 68 they
  started at, and the bass sits **2.01 dB above** the chords where at v1.418 it sat 1.09 dB below. Both sides of
  each value changed together; `tests/ap-mixer-defaults.js` confirms all 24 channels agree. No composer change,
  so the stream fingerprint is untouched. **52 suites, 0 failed.**

  **But the reason given for the request is a better lead than the request itself,** and it should be recorded
  here: *"the type of sound (fast attack, low decay) makes it hard to hear."* That is a precise description of
  the `plucked` sub character, which the reported record drew. Rendered at that record's own longest note
  (668 ms, midi 33, v .78) and measured for how long each character stays above half its peak:

  | character | above half | above a quarter | fraction of the note it uses | RMS |
  |---|---|---|---|---|
  | `deep` | 686 ms | 756 ms | **1.03** | −17.8 |
  | `round` | 612 ms | 685 ms | 0.92 | −18.2 |
  | `driven` | 687 ms | 723 ms | **1.03** | −17.8 |
  | `plucked` | **175 ms** | 356 ms | **0.26** | **−24.8** |

  `plucked` discards **three quarters** of the note and lands 6.6 dB down on RMS. So v1.420 introduced an
  incoherence: the hold pass now gives `monotone` and `rootPedal` long notes (hold fractions .75 and .90),
  while `SUB_POOL` can still hand those same characters a `plucked` envelope that throws the length away —
  1 draw in 7 for `monotone`, which is what this record got. Before v1.420 the notes were short regardless, so
  the pairing was harmless; now it contradicts itself.

  A +0.42 dB fader will not close a 6.6 dB RMS gap on an envelope that is 74% wasted. Flagged, measured, and
  left for a decision rather than changed unasked: the fix is to make `SUB_POOL` agree with the hold fraction
  (drop `plucked` from the characters that hold, keep it for `octave`, `rolling` and `answering`, which do not).

- **v1.422** — **the sub pool now agrees with how long the character holds**, and a tripwire that was not
  watching the thing it claimed to.

  v1.420 gave the root-centred characters long notes and I did not revise `SUB_POOL` to match, so a `monotone`
  record — hold fraction .75 — could still draw the one envelope that discards the length. One draw in seven,
  and the reported record got it. Rendered at that record's own longest note (668 ms, midi 33, v .78), time
  above half the note's own peak: `deep` 686 ms, `round` 612, `driven` 687 — and **`plucked` 175 ms, using
  0.26 of the note at 6.6 dB down on RMS.**

  The rule: **a character whose hold fraction is .65 or more never draws `plucked`.** That is `rootPedal` (.90),
  `monotone` (.75), `root` (.70) and `walking` (.70). Below the line it stays, because there a short envelope is
  the point — `root-fifth` (.55), `answering` (.50), `octave` (.45), `rolling` (.30) — and `octave` still *leans*
  plucked, which is right for garage and drum & bass. Measured over 1,500 records: **0 of 320** holding records
  now carry a plucked sub, against 49.0% for `octave` and 31.7% for `root-fifth`. All four characters remain
  reachable (110 / 263 / 110 / 133). Your record is now `round`.

  **The hold fractions moved out of the writer to module scope as `BASS_HOLD`, next to `SUB_POOL`**, so
  `tests/ay-sub-character.js` can enforce the pairing against the actual numbers rather than a hand-written
  list of names: adding a character or changing a fraction can no longer break it silently. The suite also
  re-checks each pool's identity survived the substitution (monotone still leans deep, rootPedal deepest,
  root still leans driven over deep, every pool still offers three characters).

  **And the fingerprint had a blind spot.** After the pool change, `tests/ax-stream-fingerprint.js` stayed
  **green** — which it should not have. The digest covered `voice.bass.model` but never `subChar`, so the whole
  patch compositor was invisible: `SUB_POOL` is indexed by one draw, so changing which character a pool yields
  alters the record without altering the draw *count*, and nothing downstream shifts. v1.413 *did* turn this
  suite red, but because adding the draw moved the stream — not because the character was ever checked. **A
  tripwire that only notices changes which happen to disturb the RNG is not watching what it claims to.**

  The digest now includes `subChar`, `bassChar` and `bassRule`. Proved by control rather than asserted: with
  the v1.421 pools restored the widened digest reads `4a09ed34-163749c4`, with the v1.422 pools
  `dfbf16f0-1ad2ce90`. Baseline set to the latter — most of that jump is the widening, not the pool.

  **52 suites, 0 failed.**

- **v1.423** — **the fingerprint now watches the whole record, and the backtick trap is the runner's problem
  rather than mine.** No engine change beyond the version number.

  Measured at v1.422: of 129 track fields that vary between records the digest read **twelve**; of sixteen
  voice lanes it read **one**, `bass`. Every drum patch, every lane pattern, the harmony and the arrangement
  plans were unwatched. So what v1.422 called a blind spot was really a boundary nobody had chosen — and I had
  patched the single hole I happened to trip over.

  **The rule is inverted: digest every field, and justify each exclusion by measurement.** The exclusion test
  is to recompose the *same spec* three times and see what moves; anything that differs cannot be a function of
  the spec. Over 140 fields, **exactly one** does: `id`, a monotonic counter (1623 | 1624 | 1625). That is the
  whole exclusion list. Coverage went **12 → 140 fields**, 3.88 MB hashed per run.

  The control is re-run on **every invocation** rather than trusted from a comment, and it is two-sided: every
  drifting field must be excluded, *and* every exclusion must actually drift — an exclusion that does not drift
  is signal being hidden, not noise being removed. Plus a negative control proving the exclusion is
  load-bearing (unexcluded, the record is not reproducible). This is the failure that made the dead-knob census
  report 14 of 14 fields "differing" when `id` was left in.

  Key order is sorted at every level by the serialiser, so reordering an object literal cannot move the
  fingerprint spuriously. Twelve fields that never varied in the sample are digested anyway: a constant that
  starts moving is exactly the news this file exists to deliver.

  **Proved by control, and the first control was wrong.** I perturbed `BASS_HOLD.monotone` .75 → .76 and the
  fingerprint did not move — which I nearly wrote up as a remaining gap. It is not: `round(gap*.75)` and
  `round(gap*.76)` are the same integer for every small gap, so that change is a genuine no-op. Verify the
  probe can see anything, *including when the probe is the control*. At .75 → .40 the fingerprint moves
  `ce559a9b-3a34e744` → `23615a22-79d6e1f7` and returns on restore: a table-indexed change consuming no
  randomness is now caught, which is the exact class that started this.

  **Honest remaining boundary:** this watches the composed *record*. Playback-only constants are not on the
  track and still will not move it — `subChar` (the name) is digested, but `SUB_CHAR.deep.hold` (the envelope
  number) is not. That is correct scope rather than an oversight; the instrument for the audio engine is the
  offline render measurement, not this hash.

  **And `tests/run-all.js` gained a pre-flight lint.** Every suite evals the app inside a template literal, so
  a stray backtick anywhere in that template — including inside a comment — closes it early and the file dies
  with `SyntaxError: missing ) after argument list` and a stack pointing at the eval line, which says nothing
  about the cause. I made that exact mistake **five times in one session** (`lvl`, `hold`, `sustained`, `id`,
  and again here). Five repeats of one mistake is a tooling gap, so the runner now reports any bare backtick
  by file and line before a single test runs. Escaped backticks are legal and deliberately used by
  `u-deck-audio-exports`, so the lint strips escapes first — its own first version flagged those three, and a
  lint that cries wolf is the one people learn to ignore. Both directions controlled: a planted bare backtick
  is caught, a planted escaped one is not and its suite still passes.

  **52 suites, 0 failed.**

- **v1.424** — **item C done (one model), item D declined, and the 'how it works' panel brought up to date.**

  **C, grid-relative decay.** The scheduler computes a note as `b.l*stepDur*.92`, so a model whose envelope is
  a fraction of `dur` tracks tempo and note length for free. Eleven of the twelve already were. Measured in
  Chromium on a 668 ms note, as the fraction of the note each model stays above half its peak:

  | | | | | |
  |---|---|---|---|---|
  | wub 1.22 | glide 1.07 | sub 1.03 | reese .88 | motif .85 |
  | bassgtr .79 | moog .75 | 303 .73 | latex .67 | **m1 .32** |
  | log .11 | psy .05 | | | |

  `m1` used `Math.min(dur*.5,.18)`, `Math.min(dur,.34)` and a hard `o.stop(t+.4)`: about a third of a second
  whatever the grid said, inaudible past 307 ms. Harmless while every note was one or two sixteenths — a direct
  contradiction of the v1.420 hold pass, which hands records half-second notes. 4.7% of the catalogue. Now
  relative but still short: above half at **89 / 152 / 334 ms** for notes of 145 / 290 / 668 ms, so it scales
  while staying under moog. `log` and `psy` stay absolute deliberately — a log drum is a drum and psytrance's
  100 ms blip is the idiom, the same reasoning that leaves `rolling` a pluck.

  **D, chord-register-relative cutoff: declined.** Both halves of the premise fail.
  1. The registers do not collide. Over 669 records with chords, the gap from the bass's top note to the chord
     voicing's lowest is a median of **14 semitones** (p5 7, p25 12). **Zero** records have a chord at or below
     the bass top.
  2. The bass does not reach the chord band anyway. Energy in 150–350 Hz, where chord fundamentals live
     (98–294 Hz, median 185), with the cutoff opened to 7 kHz so each model's own filter decides: `sub` **0.0%**,
     `m1` 0.1%, `wub` 0.5%, `glide` 0.8%, `bassgtr` 1.2%, `motif` 3.3%, `moog` 4.9%, `reese` 8.2%, `latex` 14.7%.
     Catalogue-weighted that is about **2%**, and zero for the sub model — 41.2% of all records. 85–100% of
     every model's energy sits in 30–120 Hz; their own filters already do this job.

  Third item declined on measurement (after 3.1 and B), and for the same reason as B: the collision the premise
  assumed is not in the audio.

  **Harness upgrade worth more than the fix.** The node mock discarded the *time* argument of every AudioParam
  call — `setValueAtTime(v){o.value=v;}` — which is why every envelope question in this project has needed a
  real browser. It records them now, so `tests/bb-bass-envelope-follows-the-grid.js` checks the C guarantee
  offline: it asserts every model's envelope end moves when the note gets longer (×3.3–3.7 on a 4× note), that
  `m1` is now one of them, that it is still shorter than moog, and that `log`/`psy` stay at ×1.0 — with two
  controls first, that the probe sees a scheduled envelope for all twelve and that the times are not the
  default zero.

  **The panel.** The bass section was one paragraph ending "sub and moog lines are written calm, the 303
  restless", which stopped being the whole story at v1.411. It is now four: the twelve models; the eight
  declared characters and the four passes that read that one table (anchor licence, calm shape, note count,
  hold fraction); the two floors and why the note-count floor sits after the bass law; and the four sub
  characters with the rule that a character which holds can never draw a plucked envelope. Nine new entries in
  `tests/z-how-it-works.js`'s mechanism list, so the new paragraphs are checked against the engine rather than
  being nice sentences — including one asserting the pool/hold-fraction pairing directly.

  **A PROBE ON ABSENCE READS THE COMMENTS TOO.** The grid-relative claim first asserted that
  `Math.min(dur,.34)` was gone from the m1 branch, then that `o.stop(t+.4)` was, and failed both times —
  because the comment above that code quotes the old values as the reason it changed. This codebase documents
  its own history in its comments, on purpose, so **a source probe cannot tell code from prose and may only
  assert what is there.** Absence is a behavioural question. Rewritten as presence-only, with a negative control
  confirming it goes red when m1 loses its dur-relative envelope.

  Also fixed in passing: the PERC 2 fader's label read `62%` while its markup default was `47` — the v1.404
  class of defect, caught by reading the row rather than by a test.

  The stream fingerprint correctly did **not** move: `playBass` is playback, not composition, which is the
  boundary v1.423 documented. **53 suites, 0 failed.**

- **v1.425** — the rest of the 'how it works' panel. v1.424 updated the bass section because that is what I was
  working on; Jeroen asked whether the panel had been updated, which is a better question than it sounds,
  because the honest answer was "the part I happened to be in".

  Audited the whole panel against everything since v1.404. Three real gaps, none of them in the bass section:

  - **Who owns the bottom** was not described at all — the single most user-relevant thing in the low end.
    Added: each record is classified by the *time* relationship between bassline and kick (`offbeat`, `shared`,
    `sustained`, `logdrum`) from measured occupancy and kick overlap, and that decides the duck depth, the
    recovery time, and whether the bass takes a kick-relative highpass. The sub and log-drum models never take
    one; four records in five carry no bass highpass at all, deliberately. With the v1.416 numbers stated
    plainly: cutting a shared low end costs 1–3 dB of loudness at matched peak and buys 1.7–3.1 dB of transient
    separation, close to one for one, so it is a trade rather than a repair.
  - **The band lease** (v1.406) was absent. Added: the low cut, mid scoop, isolator stab and hat choke all want
    the same three filters, so each band is held by one gesture at a time with an expiry, and a gesture that
    cannot take the lease does not fire.
  - **The recorder's worklet tap** (v1.407) was absent — the exports paragraph described the outputs but not
    that capture runs off the main thread, so a busy page drops animation frames rather than recording.

  Panel is 38.8k → **40.6k characters, 81 paragraphs, 14 sections**. Three new entries in the mechanism list
  (now **48**), each negative-controlled: renaming `bandLease` and `RECORD_TAP_PROCESSOR` each turn their own
  claim red.

  **And a bug in my own v1.424 edit, found while cleaning up.** Editing that claim list by line index left a
  duplicated comment block *and* silently deleted the `tr.bassRule` claim — the count went 45 → 44 and I had
  read past it. Restored. Editing a list by line offsets after inserting into it is how you lose an entry
  without noticing; the count printed on every run is what caught it.

  Also fixed in passing at v1.424: the PERC 2 fader label read `62%` against a markup default of `47`.

  **53 suites, 0 failed.**

- **v1.426** — **the LHL measure and the T12 distinctness suite**, from Fable's research hand-off
  (`bassline-rules-handoff.md`, sections 7.1 and 7.2). No engine change: this exists to turn "all the
  basslines sound the same" into a number that can move, and to record where it stands *before* any change,
  because afterwards the baseline cannot be reconstructed.

  **The measure is the document's, not an approximation of it.** The hand-off publishes reference LHL scores
  for thirteen skeletons, so the implementation is checkable rather than plausible. **All thirteen match**,
  and that check runs first on every invocation — if it ever fails, the suite refuses to report the rest
  rather than printing confident nonsense. Plus a control that the measure discriminates at all (8 distinct
  scores across the 13 references).

  **The baseline: 52 styles, 1,326 pairs, 223 indistinguishable (16.8%).** Worst pairs at histogram
  L1 = 0.078 with **zero of ten features differing**. And it is not "neighbours should be similar" — only
  13.6% of pairs are declared neighbours, and the failures include `footwork`/`electro breaks` (158–164 vs
  124–132 BPM, `wub` vs `m1`), `rominimal`/`bassline` (124–128 vs 138–142, `glide` vs `wub`) and
  `progressive rave`/`robot pop`. The cause is structural: for every style without a written `bassRule` —
  942 of 1,500 records — there is exactly **one** rhythm generator.

  Syncopation does spread (`EBM` 0.0 to `psytrance` 11.0), but as a by-product of the gate rather than a
  target: nothing chooses it and nothing rejects a bar for being outside a band.

  **The eleventh feature was deleted, and that is the useful part.** My first version also carried
  `holdShare` = total gate / 16 — which is exactly `gate x onsets / 16`, a function of two features already
  in the set. Any pair differing on both got its third "independent" difference for free. It moved the
  measured rate from 16.8% to **12.6%** and changed nothing about the music. I caught it only because the
  suite disagreed with the figure I had already reported. That is the standing gaming risk in T12: a pair
  passes on *three features differing*, so the score always improves if you add features, and derived ones
  are free. The list's rule is now that a feature must not be computable from the others, and adding one is
  a change to the metric needing a log line, exactly like moving the ceiling.

  The assertion is a **ceiling (18%), not a pass mark**, because 16.8% is where we stand rather than a
  standard anyone chose — the hand-off says as much: *"Thresholds are synthesis; tighten them once real
  numbers exist."* It is meant to ratchet down as the default rule gains skeletons. There is also a control
  asserting the test *can* fail, so if it ever reaches zero the right move is to tighten the thresholds
  rather than declare victory.

  Stated in the file: T12 is a proxy. A pair passing on ten numbers can still sound alike, and the
  hand-off's own listening checklist is the real test.

  The full rule-by-rule audit is in `bassline-rules-audit-v1425.md` — twelve of its eighteen rules are
  partial, three have no concept in the engine at all (R3 skeletons, R4 anticipation, the `fused` low end),
  and R5/R6 turn out already satisfied by the v1.411 anchor licence and the v1.420 hold pass.

  **The lint added at v1.423 earned its place**: this file's own comment contained backticks inside the eval
  template — the sixth time in this session — and the runner named the file and line instead of me reading
  another "missing ) after argument list" stack trace.

  **54 suites, 0 failed.**

- **v1.427** — **per-style rhythm skeletons**, item R3 of the research hand-off and the actual cause of the
  T12 failures. Five styles, chosen because they were the mutually indistinguishable cluster: all five declare
  `BASS_CHAR` monotone, all five are four-floor on 0/4/8/12, and four share the identical `sub/sub/sub/moog`
  pool. A ladder in **both** density and syncopation, since a density scalar was the only thing separating
  them:

  | style | onsets | LHL | realised onsets / gate / longest rest |
  |---|---|---|---|
  | ambient techno | 1 | 3 | 2.0 / 6.94 / 10.6 |
  | dub techno | 2 | 5 | 3.0 / 4.41 / 6.8 |
  | deep minimal | 3 | 6 | 4.1 / 3.25 / 5.1 |
  | minimal 909 | 4 | 7 | 5.2 / 2.57 / 3.5 |
  | hypnotic techno | 5 | 9–10 | 6.2 / 2.08 / 3.1 |

  **T12: 16.8% → 15.5%.** The cluster's ten internal pairs went from **10-of-10 indistinguishable to 0-of-10**;
  cluster-vs-other-styles 27 → 13; 25 pairs fixed against 1 broken. Ceiling lowered 18% → 16.5%. Opt-in by
  style on purpose: the other forty-eight keep the shared gate, so the effect is attributable rather than
  being a rewrite whose result cannot be read.

  **Three things had to yield, and each is a precedence decision rather than a tweak.**

  - **The persona motif quote.** It pushes a four-step signature cell on ~55% of tracks, *before* the skeleton.
    First measurement: styles declaring **one** onset realised **4.4**, the intended 1-2-3-4-5 ladder
    compressed to **4.0–6.6**. The quote was simply louder than the declaration — a second rhythm generator,
    which is the exact fault skeletons exist to fix. It now yields to a declared skeleton (the draw still
    happens, so the stream is unchanged for the other styles). That single change took cluster-internal
    failures from 6-of-10 to **0-of-10**.
  - **The note-count floor**, and this one exposed that the floor was measuring the wrong property. v1.417
    asserted no record ships a single note — correct then, because a lone note was 2 sixteenths and sounded
    for 0.13 of the bar, which is exactly the record Jeroen reported. But v1.420 made length a fraction of the
    gap, so the sounding fraction now lands near the character's hold fraction **regardless of count**.
    Measured: every one-note record sounds for **0.75** of its bar, two-note records 0.75, and records with
    three or more, **0.69 median**. A one-note line has *more* bass in the bar than the typical multi-note
    one. So `tests/ba-bass-line-exists.js` is restated around **sounding fraction** — it would still have
    caught the reported record (0.13 against a 0.20 floor) and correctly passes a deliberate one-onset ambient
    techno line. Count is reported but no longer asserted: it forbade a legitimate musical choice while
    guaranteeing nothing about audibility.
  - **`aw-bass-nervousness` went red at 33% of onsets on odd sixteenths — and that was my skeletons being
    wrong, not the test.** The v1.412 calm principle (a monotone line sits off the odd sixteenths) was
    requested and measured, so the skeletons were moved onto the offbeat eighths: 2, 6, 10 and 14 are the only
    even non-kick steps a four-floor bar has, and four of the five now sit entirely there, at 15–16% odd. Five
    onsets cannot be had that way — there are four such steps — so **hypnotic techno is one declared
    exception**, stated in the table with its reason, rather than four accidental ones.

  Also tightened rather than relaxed: the monotone thin-rate assertion. The gate bucket reads 7.1%, and all
  six of those records are `raster`, whose contract declares .42 and whose identity is deliberate silence.
  Excluding the cases already itemised, the rate is **zero**, so the assertion is now zero rather than a
  threshold with known-intended records hidden inside it.

  `tests/bc-bassline-distinctness.js` gains the declared ladder (density strictly rising, internal consistency,
  no onset on a kick step, LHL per string) and the **realised** ladder, which is the part that drifts — density
  rising 2.0→6.2 and note length falling 6.94→2.08 across the five. Fingerprint re-baselined to
  `6a480210-233deedd`. **54 suites, 0 failed.**

- **v1.428** — **a derived skeleton for every style that has not authored one.** T12 **15.5% → 4.4%**, ceiling
  16.5% → 6%. By Jeroen's decision: generate as a floor, hand-author over it style by style.

  The v1.427 failure graph was not clusters but **one connected component of 42 styles with 191 edges**, and
  every one of the sixteen worst offenders had `bassRule` null — i.e. was on the shared gate. So each gate
  style now gets a skeleton derived from **what it already declares**, seeded deterministically from its own
  name: `BASS_CHAR` sets the onset budget and whether odd sixteenths are allowed, `bassDensity` sets the
  count, `fourFloor` sets which steps the kick owns. The authored table overrides it. `BASS_CHAR` was lifted
  to module scope beside `BASS_HOLD`, `BASS_SKEL` and `SUB_POOL` — four tables describing one system, and a
  table three mechanisms read while a fourth could not is an accident waiting.

  **Three wrong versions preceded the right one, each caught by measurement rather than by reading.**

  1. **Ranges from intuition made the house styles sparser than the gate had** — tech house 6.2 notes a bar
     down to 4.3 — and turned `aw-bass-nervousness` red on "a non-calm character is left alone".
  2. **Ranges from the pooled per-character mean over-corrected.** I took `root` = 7.17 notes a bar and raised
     hard techno to 7.0, when hard techno itself had been at 5.4. **A character average is not a style**, and
     pooling one to calibrate the other inflated a style by 30%. The fix was to stop guessing: the gate's own
     expected yield is computable — `sum over the twelve non-kick steps of min(1, density*w)` = **4.0 ×
     bassDensity**, checked against the engine for fourteen styles — so the count is `round(4.0*bassDensity)`
     and `SKEL_ONSETS` is demoted to guard rails that only prevent absurdity.
  3. **Then three styles came out with the literally identical skeleton.** A four-floor bar has exactly four
     even non-kick steps, so an even-first character asking for four onsets had one possible shape: `hard
     techno`, `festival EDM` and `soul house` were the same string. An even-first style now spends its last
     onset on an odd sixteenth chosen by its own name — 25% odd at four onsets, inside the v1.412 calm
     principle, and thirty-two shapes instead of one.

  **And that third one is the important note about T12: all three of those pairs PASSED it.** Its onset
  histogram is pooled over records, and those styles differ on pitch features, so the metric cannot see the
  crudest possible failure — two styles sharing a rhythm outright. So `bc-bassline-distinctness.js` now
  asserts that directly, over every style the engine composes: **53 distinct skeleton sets over 53 styles**,
  5 authored and 48 derived. That check is stricter and cheaper than the whole metric, and it is the reason
  not to read 4.4% as a grade.

  Two assertions in `ba-bass-line-exists.js` had to be restated because v1.428 designed their populations out
  of existence, not because they were wrong:
  - The **"monotone on the shared gate"** note-count mean read `NaN`, since no style is on the gate any more.
    Restated per character on sounding fraction.
  - A flat **0.30 per-record sounding floor** failed records behaving exactly as declared: `rolling` declares
    `BASS_HOLD` .30, because a trance offbeat *is* a pluck. It is now an assertion that the hold pass
    **delivers what each character declares** — monotone .79/.75, walking .79/.70, root .75/.70,
    root-fifth .63/.55, octave .59/.45, answering .56/.50, rolling .47/.30 — which ties two tables together
    and no other test was checking.
  - And its skeleton flag read the authored table directly, so it said "no skeleton" for forty styles.
    **Third time** in this session that re-deriving a fact the engine already knows has cost me: after
    `tr.bassRule` and raster's contract-overridden density. It calls `bassSkelFor` now.

  Fingerprint re-baselined to `71712979-63889182`. **54 suites, 0 failed.**

- **v1.429** — **bass articulation**, item R7 of the hand-off. An accent now changes timbre, not only level.

  **Two dead ends were meeting in the middle.** Only the 303 branch of `playBass` read `vc.acc` — and the
  scheduler only *set* it inside its own 303 branch, so for **eleven of the twelve models an accent could not
  have had an effect even if one had been written**. Nothing anywhere mapped velocity to cutoff. Measured
  before: **3.7%** of all bass onsets carried an accent, **1.6%** in the default rule, and 2.9% of records had
  any at all.

  Three changes, with responsibility split so one property has one owner:
  - **The writer decides which notes are accented** and gives them a louder velocity — level is a note
    property. Weak-step bias by entering weak onsets twice into the draw; step 0 never accented, because the
    anchor is what the ear locates the bar against.
  - **The scheduler passes `acc`/`slide` to every model**, the 303 path left exactly as it was.
  - **`playBass` turns the accent and the velocity into filter movement** on the eight models that have a
    colour filter — timbre is a voice property. `artVel` is centred so a typical written velocity leaves the
    filter where the model put it: quietest darkens to ×0.70, loudest opens to ×1.30, an accent ×1.5. The 303
    keeps its own deeper accent system (Q, envelope end, squelch) and `artF` is forced to 1 for it.

  | | before | after |
  |---|---|---|
  | onsets accented (default/derived) | 1.6% | **22.3%** |
  | records with any accent | 2.9% | **92%** |
  | accents per bar | — | 1.00 |
  | accents on a weak step | — | 60% |

  **The first attempt accented 40.3% of every note**, because the hand-off's "1 to 3 a bar" is written for its
  families at 6–12 onsets and our default lines average **3.3**. At that rate an accent is not an accent, it
  is the texture. The count is a *share* of the line now, per character, and a two-note line gets none —
  there is nothing for an accent to stand out from. That fixed the weak-step share too: 52% → 60%, and the
  residual to the hand-off's 65% is arithmetic rather than bias — weak onsets are 49.8% of the pool, so a 2×
  weighting gives 66% on a single pick but erodes toward the population share as you select more of it. I had
  first blamed dilution from the written rules, which was wrong: they write no accents at all.

  **Three failures on the way, each a real cause and not a threshold:**
  - `latex` showed ×1.00 — its filter ramps *down* to 300 Hz and I had scaled only the peak, so an accent lifted
    the attack and snapped back to the same place. The whole envelope scales now.
  - The velocity check failed for the same reason.
  - **"Step 0 is never accented" failed on 1 record of 400 — and that was my test, not the engine.** It is an
    `acid` record, i.e. a 303, and `accPass` is guarded `!bassRuleX && !is303`. The assertion was testing a
    population wider than the mechanism it was about. Scoped to what `accPass` owns.

  `tests/bb-bass-envelope-follows-the-grid.js` asserts, per model, that flipping the accent flag at identical
  pitch and velocity opens the colour filter (×1.5) and that velocity moves it alone (×1.43) — with two
  controls first, that the probe found a filter for all eight and that the frequencies are not the mock's
  default. Fingerprint re-baselined to `1ec28fb8-786f0f79`. **54 suites, 0 failed.**

- **v1.430** — **slides**, item R13, and the completion of the articulation work. About 1% of onsets on the
  default and derived lines carried one; now **7.0%**, on 23.7% of records.

  **The first thing measured was not the rate but the void.** Eight of the twelve models read `gf`; three
  ignored it entirely — and one of those three is `sub`, **41% of the catalogue** (616 records of 1,500). A
  slide written for a voice that does not implement one is an automation into the void, which is a defect
  class this engine already has a scan for. So `BASS_GLIDE` is now inspectable data beside the other bass
  tables, the writer consults it before marking anything, and **the sub was taught portamento** rather than
  excluded: both layers slide together over 70 ms, so the octave relationship between the fundamental and the
  harmonic layer holds through the bend instead of the two arriving separately.

  The two still excluded are excluded for stated reasons rather than convenience: **`wub`** (2.5%) has an
  LFO-modulated pitch and a glide would fight the wobble that is the point of the voice; **`m1`** (4.7%) is a
  percussive organ stab, and a garage pluck does not bend into its next note.

  The hand-off's rules kept: adjacent onsets only (within four steps), never to the pitch it is already on,
  and a preference for sliding into an accented or octave-shifted note — its `slideIntoOctave`, the signature
  bend of garage and drum & bass, which is why `octave` has the highest odds here at 14.9% of its onsets
  against `monotone`'s 2.1%. `rolling` gets none: a trance offbeat is a pluck.

  Measured: **54%** of slides land on an octave note, 36% on an accented one, and the three invariants are
  exact — **0** slides for a voice that ignores `gf`, **0** spanning more than four steps, **0** to the same
  pitch. The suite asserts all three, plus that the sub now schedules more automation with a slide than
  without (10 events against 6; before v1.430 those were equal, which is what "ignored" looked like).

  Sixth backtick inside an eval template this session, caught by the v1.423 lint by file and line.
  Fingerprint re-baselined to `87391252-511c0375`. **54 suites, 0 failed.**

- **v1.431** — **the dead-knob scan, turned on my own new tables.** No behavioural change: the stream
  fingerprint stayed at `87391252-511c0375`, which is the proof that what was removed was never read.

  I flagged at v1.430 that `walking` showed no slides and said I had not chased it. Chasing it: all four
  walking styles (downtempo, jazz electronic, soul house, organic beats) **declare `bassRule: "groove"`**, and
  the groove rule already slides on **57.7%** of its onsets — so walking lines are the most slid-into lines in
  the engine and nothing was missing. The 0% was an artefact of filtering to the default lines, where no
  walking record exists.

  But that raised a better question: which keys in the six character-keyed tables can ever be read?

  - **`rolling`** — 136 records, and every rolling style (trance, uplifting trance, psytrance) declares a
    bassRule, so the writer passes never see one.
  - **`walking`** — 180 records, all on `groove`, same.
  - **`rootPedal`** — **no style declares it at all.** Its entries in all six tables are reserved, not live.

  **And one of my own assertions had been passing for the wrong reason.** `ba-bass-line-exists.js` compared
  every character's realised sounding fraction against `BASS_HOLD` and reported `rolling` at .47 against a
  declared .30 — inside the tolerance, so green. But the hold pass is guarded `!bassRuleX && !is303` and never
  touches a rolling line: that number came from the trance rule's own note lengths, not from the table the
  assertion names. Now scoped to the population the pass governs.

  **Then the new tripwire failed, and found something better than it was looking for.** Not a style dropping
  its rule — **`BASS_CHAR` carried eight keys naming styles the engine cannot compose**: `deep house`,
  `disco house`, `french house`, `soulful house`, `big beat`, `breaks`, `techno`, `industrial`. The lookup is
  by style name, so all eight were dead.

  **`techno` is the one that mattered.** It looks like a style, it is not one, and twice in this project a
  test asked the composer for `"techno"`, had the name nulled by the sanitiser, and measured fifty-three
  random styles while believing it had measured techno — once passing for the wrong reason as a result. That
  table had been baiting the trap. All eight are removed, and `tests/ay-sub-character.js` now asserts that
  every `BASS_CHAR` key names a real style and that every one of the 53 real styles declares a character
  (none falls back to the default). A plausible non-style in a lookup table is a trap, not documentation.

  **54 suites, 0 failed.**

- **v1.432** — **R11's third on the downbeat, fixed. R9's register rule, declined on arithmetic.**

  **R11.** 24 records of 2,339 put a third — interval 3 or 4 above the root — on step 0. The hand-off forbids
  it and its own evidence says why (E25: a third in the bass can sound sour; in the sub register roots and
  fifths work best), and on the downbeat it is the note the ear takes as the harmony's foundation. The v1.411
  anchor always writes the root, so these arrived from the gate or from the persona motif quote landing on
  step 0.

  Repaired by moving the **pitch** to the root rather than deleting the note — deleting it would re-open the
  "bass off the one" question the anchor licence settled. Pitch only, step 0 only, and it runs for every rule
  and every model: no written rule intends a third there either. Measured after: **0** thirds on step 0, and
  **91.6%** of step-0 notes are the root.

  **R9 is declined, and the arithmetic is the whole reason.** The hand-off asks for the tonic fundamental
  inside 40–55 Hz. That window spans **5.51 semitones**. Twelve chromatic keys span **12**. So **at most 6 of
  12 keys can be inside it whatever the base** — and the engine already has exactly 6, which is the "49.9%
  compliance" the audit had recorded as a shortfall. It was never a shortfall; it is the ceiling.

  Applying its octave rule literally — per key, the octave at least 36 Hz and closest to 48 — moves only C
  and C#, and moves them **up** an octave to 65.4 and 69.3 Hz, making C the highest-rooted key of the twelve.
  Both arrangements span 1.89:1. The only difference is the centre: ours 44.9 Hz against its 50.4, where it
  targets 48. A tie, bought by inverting the chromatic order.

  And the base cannot simply shift a semitone to centre it better: `rootMidi` 24 is pinned by key
  **correctness**, not by register taste. It was 26 until v1.143, when every track was found to sound two
  semitones above its printed key. Fourth item declined on measurement, after 3.1, B and D.

  **A new instance of an old trap.** The R9 assertion used a regex, `/let rootMidi=24\+NOTE_IDX/`, and failed:
  inside an eval'd template literal the backslash is consumed before the regex is built, so `24\+` became "2
  then one or more 4" and matched nothing. Same family as the backticks the runner lints for — in these files
  the escaping of a literal is executable. Rewritten with `indexOf`, which has nothing to escape.

  Fingerprint re-baselined to `9dd2bd58-bdad73df`. **54 suites, 0 failed.**

- **v1.433** — **the MUSIC_KNOWLEDGE refactor.** Not mine; reviewed and its collateral repaired. One registry
  built once, three facets: `styles[name] = {name, profile, contract, composition, motion, appetite}`, plus
  producers and DJs. The seven appetite tables are namespaced under `STYLE_APPETITE_DATA` and folded per style.
  `STYLES` and `PRODUCTION_DNA` survive as Proxy compatibility facades. It brings its own load-time harness:
  *"Resolved recipe regression: 53/53 passed, coverage complete (354 ms, off the critical path)."*

  **The verdict: a good refactor that shipped with the suite red** — 5 of 54, two as hard crashes.

  It fixes a real structural fault rather than moving code about. Fifty-three styles as a flat bag plus seven
  parallel tables keyed by the same names is exactly the shape that lets a style exist in one table and not
  another — `z-how-it-works` carried a coverage check *for that failure mode*. The appetite now sits with the
  style and cannot drift from it.

  **And it closed the v1.405 prototype-pollution hazard structurally.** The `get` trap reads
  `MUSIC_KNOWLEDGE.styles[key]?.profile`, so `STYLES['constructor']` is now `undefined`; `has`, `ownKeys` and
  `getOwnPropertyDescriptor` are all implemented, `in` answers correctly both ways, `Object.keys` gives 53. A
  guard at every call site is weaker than a hazard that cannot be reached. Verified: 53 styles resolve, 0
  non-finite numbers over 300 records, 0 validation violations, every required profile field present (the
  three missing `arr` are pre-existing and default to "standard"). Facade cost measured rather than assumed:
  **65 ns per read**, 7.5x the direct path, against 1.1 ms per composed record. Irrelevant.

  **Two of the five failures were MY tests, not the code.**
  - `aq-v1405-fixes` asserted `!!STYLES['constructor']` — it asserted the hazard *exists*, as a demonstration
    of why `ownKey` was needed. Inverted to assert it is closed, with a control that a real style still
    resolves (or the new assertion would pass on a facade that resolves nothing) and the other four prototype
    names checked too. `ownKey` stays asserted: the call sites still use it.
  - `ah-guards-report`'s empty-catch classifier allows a body starting `console.warn(` but not `djLog(` nor a
    console call selected by a ternary. Both flagged bodies are logs — the exact case the rule's own comment
    calls legitimate, "a console.warn that cannot report its own failure". Widened narrowly.

  **Two were rename collateral**, and they crashed rather than failed, which is what a renamed global does to
  a test that reads it: `BRK_W`..`GEAR_W` now live under `STYLE_APPETITE_DATA`, and `STYLE_CONTRACTS` is
  `STYLE_CONTRACT_DATA`. Repointed, plus two new assertions on the fold itself — that a contracted style
  resolves the same object both ways, and that the registry carries all five facets — because the fold is the
  part that could silently drift.

  **The fingerprint moved, and I could not find out why, so the log says so.** `9dd2bd58-bdad73df` →
  `de626cc2-4be7b34a`. A compatibility facade should not move composer output at all. Every suite is green
  and the measurable bass figures are unchanged, so nothing is visibly broken — but "nothing visibly broken"
  is not "nothing changed", and without a v1.432 copy I cannot diff it. **The baseline is updated with the
  reason recorded as unknown rather than invented**, and it needs one line from whoever wrote the refactor.

  Worth recording a mistake of my own here: I first compared against exact figures from the changelog and
  reported the bass mean down 6.45 to 5.93 and one-note records back from 0 to 5 — then found both were
  **my own v1.427/v1.428 changes**, where the skeletons deliberately made the sparse styles sparser and
  v1.427's own output records "5 one-note record(s), all sounding at least half the bar". Trusting a recorded
  number without checking which version recorded it. **54 suites, 0 failed.**

- **v1.434** — **the sub's sine is in a register a speaker can play.** From a listener report on a deep minimal
  record in A minor (seed 1271408905): *"the bass is almost not sounding, I think because it is in a too low
  register."* It was.

  The `sub` model played its sine **an octave below the written note, unconditionally**. Written roots run
  C1–B1 (32.7–61.7 Hz), so the sine ran **16.4–30.9 Hz**. Measured over 494 sub records: **89%** sounded their
  fundamental below 30 Hz, **99%** below 40. The reported record's A1 at 55 Hz came out as a **27.5 Hz** sine
  under a darkened 55 Hz triangle, through `deep` — no drive, no brightness, the character that leans hardest
  on the sine. Below what laptops, most headphones and many PAs reproduce at all. `sub` is 41% of the
  catalogue.

  Rule now: the sine takes **the lowest octave of the written pitch that is at least 40 Hz** — an octave down
  where that stays audible (octave-jumped notes), the written note otherwise, an octave *up* for C and C#,
  whose written roots are themselves under 40 Hz. The same floor the chord sub-octave has carried since it was
  measured under the speaker. The harmonic layer stays exactly an octave above the sine and its lowpass is now
  relative to its own pitch, so every character keeps its ratio — the v1.413 structure, one octave higher.
  The portamento follows the same octave. Measured after: **0 of 2,407** sub notes below 40 Hz; the record now
  sounds 55 Hz + 110 Hz. The span is 41–78 Hz — still one octave across the twelve keys, because twelve
  semitones is an octave, but all of it audible.

  **This corrects my own v1.432 decision.** Declining the hand-off's register rule, I measured the *written*
  root and concluded 40–55 Hz was unachievable. The written root was never the problem; what the sub model
  made from it was an octave further down, and I did not measure that. The arithmetic about twelve keys in a
  5.5-semitone window stands; the conclusion that nothing needed doing did not.

  `tests/ay-sub-character.js` asserts, at the oscillator, for every written pitch 24–47 and every character:
  sine never below 40 Hz, never at or above 80, harmonic exactly an octave over it, and the reported record's
  A1 at 55 Hz. Playback only, so the stream fingerprint does not move. Not verified by ear or by spectrum —
  the level balance against the kick will have shifted, since the same peak now sits an octave higher. **54
  suites, 0 failed.**

- **v1.435** — **the harmonic layer back on the written note.** Second listener report, deep minimal in A
  (seed 1277581328): *"the bass misses a lot of oomph."*

  Two candidates, both of them my own recent changes. (1) The record classifies `sustained` — the deepest
  sidechain duck the engine has, −7.7 dB on every kick, back in 194 ms — and v1.420's longer notes had pushed
  records into that class from 27% to 48%. (2) v1.434's register fix kept the harmonic layer an octave *above*
  the sine, so when the sine moved up the harmonic moved with it: an A1 record went from 27.5 + 55 Hz to
  55 + **110** Hz, and the body of the bass left the sub region for the low mids.

  Separated with a control already in the app rather than a guess: Jeroen dragged the PUMP slider down and
  heard no difference. I checked first that the slider is wired (it sets `state.pumpAmt`, which is what
  `duckSettings` reads), so "no difference" rules the duck out rather than exposing a broken control. That
  leaves (2).

  So the harmonic layer returns to the written note, where v1.413 designed it, and moves up only when the
  written note is itself under 40 Hz (C and C#). Where the sine also lands on the written note the two are in
  unison — the full weight of the original voice minus only the 27.5 Hz part no ordinary speaker reproduces.
  Octave-jumped notes keep the original layout. The harmonic is never below the sine and its lowpass stays
  relative to its own pitch. The reported record now sounds 55 Hz in both layers.

  **The lesson, recorded because I made the mistake one version ago:** fixing one property of a voice by
  moving the voice moves every other property with it. v1.434 needed the sine to move and nothing else. The
  duck question stays open as a design point — a `sub` is exempt from the highpass because it *is* the low
  end, yet takes the deepest duck — but it is not what this listener heard, so it is not changed here.

  `tests/ay-sub-character.js` now asserts the harmonic sits on the written note (or its first audible octave)
  for every pitch 24–47 and every character, never below the sine, and the reported A1 at 55 Hz in both
  layers. Playback only; fingerprint unchanged. **54 suites, 0 failed.**

- **v1.436** — **a lifted bass keeps its sub.** From a listener report on a deep minimal record (seed
  1824616431): *"the bass part is an octave too high, and therefore doesn't sound like a bass part."*

  The written line was an ordinary bass line — A1 and E2 on a `moog`. But the bass was the record's idea, and
  the theme grammar developed it **by octave**: for bars 48–63 and 96–111, 29% of its bass, every note played
  twelve semitones up. The moog's sawtooth then sat at 110–165 Hz and dominated, its quiet sub layer was all
  that remained at 55 Hz, and for those 32 bars the record effectively had no bass. Common: **22%** of 600
  records develop their bass by octave, lifting about **27%** of their bass bars. And the split low end's own
  sub layer was explicitly switched *off* on a lifted note (`&&!oct`), so even those lost it.

  A real track lifts the figure and keeps the sub where it was. So a lifted note — the theme's octave develop
  or a cue's octave answer — now carries a clean sine at its unlifted pitch underneath: the lift is heard in
  the colour, the bass function stays. Exemptions, stated: `sub`, whose own sine already stays in the
  unlifted register under the v1.434 floor, so a second sine would only double it; and the 303, where an
  octave-lifted acid line is the idiom. `playSubLayer` also takes the v1.434 40 Hz floor.

  `tests/bd-lifted-bass-keeps-its-sub.js` plays the reported record through the **real scheduler**, not a
  source probe: 96 of 96 lifted notes carry a sub at the unlifted pitch, none is added where nothing was
  lifted, the sub is never under 40 Hz, and a sub-model record that lifts gets no second sine. One bound in my
  first draft was wrong — I capped the sub at 80 Hz, and the record's fifth, E2 at 82.4 Hz, is a legitimate
  written bass note. The 303 exemption was not exercised: no lifting 303 record turned up in 400.

  **Noted, not changed:** the `moog`, `motif` and `reese` voices carry their own sub layer an octave below the
  played note unconditionally, so on an unlifted A1 it sits at 27.5 Hz — the same inaudible-register fault
  v1.434 fixed for the `sub` model. It isn't what this listener heard (their saws carry the note), and
  flooring it would add low-end weight to every moog record, which is an audible change nobody has asked for.

  Playback only; fingerprint unchanged. **55 suites, 0 failed.**

- **v1.433, resolved** — **the refactor did not change the music.** Jeroen supplied the morning's file, which
  is v1.430. v1.431 moved nothing and v1.432 made one known composer change, so any other difference is the
  refactor's. Composed the same 120 records in both and compared every field:

  | field | records differing | what it is |
  |---|---|---|
  | `rules` | new in all 120 | a frozen copy of the style's resolved profile — a label |
  | `music.rules` | 120 of 120 | an identifier for the resolved rules, e.g. `rr2-02f9ce79c59e4177` — a label |
  | `bass` | 2 of 120 | a downbeat third moved to the root, 51→47 and 38→35 — **v1.432's own fix** |
  | `theme` | 1 of 120 | the theme quotes the bass notes, so it followed that fix |

  Every other field — kick, patterns, chords, voices, sections, low end, all 140 — is identical in all 120.
  So the fingerprint moved because a whole-record digest counts name tags, and the "reason unknown" I
  recorded against v1.433 is now answered: a pure refactor, as its design claimed, plus labels. The
  fingerprint log is updated to say so. The baseline stands; it was right to move, since the record did
  change.

- **v1.437** — **the boot self-check says what it checks, and checks realistic records.** The second review
  finding.

  It reported *"Resolved recipe regression: 53/53 passed"*, which reads as "nothing changed since last
  time". It cannot say that: none of its 53 cases carries an expected value, so it confirms only that each
  commission composes identically twice. Its own source comment says as much. Now it reports *"Recipe
  determinism: 53/53 compose identically twice, every style, producer and DJ covered (this checks
  consistency, not change: cross-version change is the test suite's fingerprint)"*, and its DJ-log warning
  speaks of determinism cases rather than regression cases.

  And its tempos: the corpus cycles 118/124/130/140/172 regardless of style, so **42 of 53** cases asked for
  a tempo outside their style's own band — acid at 172 against 126–132 — and the composer honours an
  explicit tempo. Each case is now clamped into its style's band inside `musicRegressionSpec`, leaving the
  authored specs as written: **0 of 53** outside, 53 of 53 still pass.

  **Deliberately NOT done: storing expected values in the live app.** It was the obvious way to turn this
  into a real change detector, and it is the wrong place for one. The check runs inside the app and warns
  in the DJ log, so every intended change to the music would put a warning in front of the listener until
  someone updated 53 hashes by hand. Change detection belongs in the test suite, where
  `ax-stream-fingerprint` already does it with a written log — and it has just demonstrated that it works,
  by catching v1.433's two new label fields and nothing else.

  No composer change; fingerprint unchanged. **55 suites, 0 failed.**

- **v1.438** — **three reports: songs without harmony, deep minimal's major chords, and the pause button
  after a Mac output switch.**

  *Every song has a melodic or harmonic part besides the bass.* Measured first: 16.8% of records (109 of
  650 across all styles) had none — no chords, pad, arp, lead, riff, vocal hook, anthem, mantra, boxed
  melody, modular line or drop riff. Mostly jersey club, raster, minimal 909, gqom and EBM. The cause was
  not the voice budget (18 of 109) but the style's own chord roll (`chdProb`) sitting the chords out with
  nothing melodic drawn in their place. The **harmonic floor**, at the end of the composer, gives such a
  record its chord lane in its own style's language: a stab rhythm from the style's stabs table (the skank
  where the style skanks), the record's voicing, register and harmony plan. Its draws come from a side
  stream seeded from the record, so every record that already had harmony is unchanged. A lead counts only
  if the form can host it (the validator drops one it cannot, v1.397) — two raster records exposed that.
  Chords are not on the budget's strip list, so sparse styles stay inside their budget. After: 0 of 650.

  *Deep minimal plays minor chords only.* Declared in the new architecture: `chordQuality:"minor"` in the
  style's profile in `STYLE_PROFILE_DATA`, read by the harmonic planner, which drops every major-quality
  chord from the swing, breakdown-shift, loop and progression pools (and skips the raised-dominant
  licence) for a style that declares it; a pool left empty falls back to the static plan. Before: 1,952 of
  26,112 chord bars major (the Dorian IV and the bIII) on 61 of 204 records. After: 0; 54 records still move,
  between minor chords. Other styles unchanged.

  *The pause button follows the engine.* Its label was written only by its own click, so a Mac output-device
  switch — which suspends or "interrupts" the AudioContext, or sends a pause media key — left it saying
  PAUSE over silence. Now `syncPauseUI()` derives the label, the platters and the lock-screen state from one
  fact (context running and transport running), and is called from the context's `statechange` event, both
  media-key handlers, the click and the return-to-tab path. The click decides from what is audible, so after
  a system stop it resumes, as the label says.

  Tests: new `be-every-song-has-harmony` (all three). `ak-framing-not-breakdown` now searches the styles that
  can still borrow a major chord. Fingerprint re-baselined (`6cb7415e-580e1f37`) with a log line.
  **56 suites, 0 failed.**

- **v1.439** — **segment motion goes to the parts you can hear.** From a listening report: "I'm not hearing
  segment motion." Measured first: it was working — played through the scheduler, all 109 moves across 16
  records reached the graph and travelled as far as planned, with no downstream writer undoing them. But 69%
  of moves landed on the drums, whose bounds v1.374 set tight on purpose (hats stay within 4.5–12 kHz, level
  moves on constant elements ±3 dB), and 45 of 300 records had no move on chords, pad, arp, bass or vocal.
  Now a move goes to a musical lane four times in five when one is available; the producer's preference
  order is kept within each group. After, over 300 records: drums 33% of moves, 290 of 300 records carry a
  musical move; chord filter, bass filter and chord level are the three most drawn kinds. Only the motion
  plan changes (it has its own stream). Fingerprint re-baselined with a log line. New suite
  `bf-motion-on-musical-lanes`. **57 suites, 0 failed.**

- **v1.440** — **a peak builds.** Reported: seed 554389401 (deep minimal) has "a peak section that is boring".
  Its 24-bar peak got one move, the hats 4.4 dB *quieter*. Three causes: an expose section is capped at one
  move; the record's only movable musical lane was the pad, which is its idea and so off limits while being
  presented (no chords, and a sine bass has no filter to move); and hatGain's minimum step (×1.35) is above its
  ceiling (×1.30), so every upward hat-level move was flipped into a cut. Now, in a section named peak: 16+
  bars get at least two moves even on an expose purpose; the second move develops the idea's own lane; moves
  go up (filters open, levels rise), and the drum lowpass, which only closes, is not drawn; a move whose
  minimum step does not fit takes the ceiling instead of turning round. The reported peak: hats +2.3 dB, then
  the pad filter opens an octave. Across 454 peaks: none without a move, none of 16+ bars under two, 5% of
  moves go down (returns from above). Motion plan only; fingerprint re-baselined. **57 suites, 0 failed.**

- **v1.441** — **the atmospheric bass stops being corny.** Reported: seed 655381594 (ambient techno). Its bass was
  the style's one-in-four moog, drawn with the hollow **bandpass** colour (one patch in four), held for 8 steps
  under the moog's slow resonant filter ride — a wah, on a style meant to sit on a floor. And its sine sub sat
  an octave under Ab1, at 26 Hz: the weight was written but below hearing, so the saw layer played alone.
  Two fixes. In the new architecture: `bassColor:["ladder"]` in the `STYLE_PROFILE_DATA` entries for dub
  techno, ambient techno and pop ambient, read by the composer after the colour draw (the draw is unchanged,
  so no other field of any record moves). And every synth model's sine reinforcement — moog, motif, psy, wub —
  goes through `subUnder()`, the v1.434 floor: up an octave at a time to at least 40 Hz, never above the
  written note. The reported record: ladder, sine at 52 Hz. New suite `bg-atmos-bass-colour`; fingerprint
  re-baselined. **58 suites, 0 failed.**

- **v1.442** — **the atmospheric bass, second pass.** Reported: seed 2020922202 (ambient techno 57% / night bus),
  "a very weird bass sound". Again the one-in-four moog, this time on the square (drawn as `pwm`) — three
  detuned squares, odd harmonics only, a reedy clarinet tone — on Db1 (35 Hz) under the moog's filter ride at
  nearly full depth (0.81: the cutoff swinging ×0.3 to ×3.1 over ten seconds, the resonance swelling at the top).
  Two reports in a row are the same voice in the same style, so the atmospheric profiles (dub techno, ambient
  techno, pop ambient) now declare two more things in `STYLE_PROFILE_DATA`: `bassWave:["sawtooth"]` and
  `bassRide:.4` — the synth bass's filter ride at 40% of its drawn depth, and on the moog its resonance
  breathing scaled with it. Blends inherit both from the dominant style, as the reported record does. The
  draws are unchanged, so no other field moves. The reported record: saw, ride ×0.64 to ×1.57. Suite
  `bg-atmos-bass-colour` extended; fingerprint re-baselined. **58 suites, 0 failed.**

- **v1.443** — **perc 2 is played, not repeated.** Reported: "a very specific sound, but not in a good way."
  Measured: perc 2 plays on 528 of 530 records, and 92% of them draw one of three voices — shaker, rim or
  metal — at about five hits a bar, every hit identical. All five suggestions, implemented:
  - *Every hit varies*: pitch ±2.5% (±0.6% on a tuned bell), tone ±10%, length ±15%, level ±1.5 dB. The
    variation is a hash of the hit's own time, not `Math.random`, so a render or replay is identical. The
    click, bleep and latex are exact by design and stay exact.
  - *The rim is a rimshot*: two short resonances (≈470 Hz body, ≈1.7 kHz crack, the 909's layout) and a
    band-limited click. It was one triangle wave at 1.4–2.3 kHz — a sonar ping — and its noise click was wired
    straight to the output, past the pan, the sends and the meter.
  - *The metal is a cowbell*: the 808 recipe — two squares at the record's ratio through a bandpass, a
    two-stage decay — with the pitch snapped to the record's root or fifth (`voice.prc2.root`). It was two
    squares highpassed at 2.2 kHz, thin and at an arbitrary pitch.
  - *The shaker has an onset*: 2–5 ms, its band mapped into 5–8 kHz (was 3.2–10.6), and on about half the
    hits a quieter second grain 18–28 ms later.
  - *Manners*: on the main lane a hit on the beat is ×1.12, an odd sixteenth ×0.86, and it steps back ×0.72
    under the clap or snare and ×0.9 under the hats.
  New suite `bh-perc2-voices`; `ai-perc2` markers moved to the new code; fingerprint re-baselined (the root
  field). **59 suites, 0 failed.**

- **v1.444** — **the chord and pad voices, rebuilt and balanced.** Reported: "not all the sounds available for the
  Chords and Pad tracks are good." All eleven suggestions, implemented, and every level matched by rendering —
  with a small offline Web Audio renderer written for the purpose (the spec's node maths: automation, band-limited
  oscillators, RBJ biquads with the dB-Q low/highpass, shapers, equal-power panning, delays), running the app's
  own `playChord`, old against new, K-weighted (LUFS-style) loudness over the note.
  - *Pads sustain.* Felt was the commonest pad (a third), 78 of 79 of them made by the chord/pad separation
    rule; the pools, the rule and the sound-family sibling map now land on sustaining voices only, including two
    new ones: `warm` (a triangle bed with a quiet saw pair, a lowpass that opens with the swell, ensemble
    chorus) and `air` (a wordless choir: saw pairs through a three-formant vowel that drifts oo→ah, breath through
    the same formants, a sine core). Own families (`CHD_FAM`), so they sit under saw chords without doubling.
  - *A struck instrument held is held like a keyboard.* Rhodes, felt, piano, plucked string and dub stab in the
    pad playing style (22% of chord lanes) got a 0.22–0.72 s swell and a flat hold — a bowed piano, then an organ
    drone. Now struck gently (12 ms), left to decay, damped at the end; holds over 1.6 bars (the chord cloud) are
    re-struck softly each bar with the pedal down.
  - *Strings*: the string machine's three-line ensemble chorus (`ensembleFx`), a bow that brightens as it bites,
    a body EQ, one delayed vibrato for the section (was one per oscillator), and the stabs at their written pitch
    (the octave-up made them shrill).
  - *Ensemble*: a square or triangle is the centre voice, surrounded by saws (59% of ensemble chords were all
    square or all triangle — hollow and reedy, or dull).
  - *Rhodes*: its own pitch-dependent decay (it held flat like an organ), the hit sets the FM depth and the tine,
    a bark on loud hits, and the Suitcase stereo tremolo drawn per record — free-running, so stabs join one
    tremolo instead of each restarting it (`freeRunStart`).
  - *No sub-octave under a playing bass.* Every chord added a triangle an octave down (median 92 Hz on records
    with a bass) past a chord bus with no low cut. The chord lane now passes `noSub` wherever the section's bass
    plays; the organ's 16′ drawbar goes with it; the resampled performance is rendered without it.
  - *Piano*: rendered once per note into a buffer — two strings a cent apart, inharmonic stretch, high partials
    dying first, prompt and after-sound, strike-point comb, a hammer — two hammer layers, cached (32, 16 in lite),
    rendered off the scheduler tick with the old stab playing until a note lands; inline under an offline render.
  - *Organ*: a drawbar registration per record (eight classic settings), played as one PeriodicWave per note,
    percussion (2nd or 3rd harmonic), a free-running Leslie (Doppler delay + horn autopan, slow or fast), a mild
    tube drive. Fallback sines where there is no PeriodicWave.
  - *Dusty*: one wow for the chord (every oscillator had its own — an out-of-tune chorus, not a warped record),
    a flutter, a warmer source, and a sampler chain (saturation with a coarse word length, band limits, hiss).
  - *Felt*: six stretched partials dying faster the higher they are, a harder hit carrying more of them, one tape
    drift for the chord, and the hammer's mid knock over the old thump.
  - *The hit brightens.* The velocity is kept apart from the fader (`velN`, `bright`) and sets filter tops, FM
    depth, the tine, the bow and the hammer layer on every engine.
  Two bugs found while measuring:
  - *The dub stab was counted twice*: its voices make their level (`vv*3.4`) and the group envelope multiplied by
    `vv` again, where the ensemble sets the group to unity — the dry dub stab and both sends sat 25–30 dB under
    every other engine. Fixed.
  - *The ensemble's noise breath ignored the note and the fader*: a fixed .09 since v1.220 made the group gain
    unity; it doubled the stabs' spectral centroid (hiss) and grew relatively louder as the chords were turned
    down. Now proportional to the note (a quarter on a stab, the pad's usual air on a pad).
  *One loudness for every engine.* Measured together, the old multipliers spanned 40 dB against the saw ensemble
  (dusty +9, rhodes +5, square +3.6, hoover −5.6, plucked string −8, dub stab ≈ −30). Every stab now lands within
  about a decibel of −20.3 LK at v .7; the new pads within 0.3 dB of the ensemble pad. Node cost per chord hit,
  weighted by how often each engine is drawn: −3% (the piano 60 → 16, the organ 52 → 40).
  Composition is untouched — 60 of 60 records keep their notes, rhythms, harmony and chord engine; 10 change their
  pad engine. New suite `bi-chord-pad-voices` (36 checks); fingerprint re-baselined. **60 suites, 0 failed.**

- **v1.445** — **segment motion you can hear in long sections; chords 25% down; the theme list sorted.**
  *Segment motion.* Reported: seed 598394244 (deep minimal / soul house), "long sections, there I still don't hear
  the impact of the segment motions". Its only movable musical lane was one rhodes pluck a bar (no pad, no arp; the
  theme was a sub bass, which segment motion excluded; the lead has no motion kinds and plays in two 8-bar windows).
  Its chord-filter moves opened a lowpass above the rhodes's spectrum; its 20-bar groove moved only the hats; its
  build lowered the chords 5 dB; one of its peak's two moves was a bass move of x1.00, already at its ceiling.
  - *A move reaches the instrument*: on the keyboards (rhodes, felt, piano, organ, dusty, dub stab, strings) the
    chord-filter move is now tone — `toneMul` into the FM depth and tine, the hammer and hard piano layer, the organ's
    drive and percussion, the loop's lowpass, the stab's and the bow's filter. Measured on a x2.0 move: before, the
    stab got 1–3 dB thinner and barely brighter; now its brightness rises 28–57% with its level within about a decibel, and a closing
    move darkens it.
  - *A new kind, `chordSpace`*: the chords' delay and hall sends, ridden (x0.35–2.6).
  - *The sub bass moves*: its harmonic layer's lowpass and level follow `bassFilter` (the sine stays clean); sub is
    42% of records, and 114 of 127 sub records now carry a bass move.
  - *A section's first move is musical* wherever a musical lane can move (91% of sections with motion; the rest have
    none); drums 17% of moves.
  - *Builds rise like peaks*; a kind at its ceiling leaves a rising section's draw, and when the idea's own lane is at
    its top another part rises instead. Null moves 44 → 0 of 2,265.
  The reported record now: groove — the stabs' space x2.6; build — the rhodes brightens x2.55; peak — chords +4.7 dB,
  the sub opens x2.54; peak II — brightness, then the bass. Motion plans only; notes unchanged.
  *Chords 25% down* (by request): `MIX.chd` .5 → .375, literal and fader (which now steps by half a percent). Found on
  the way: a resampled chord performance is baked at the default level and was multiplied by the live fader again, so
  at the defaults it sat at the level squared (6 dB under live chords) and would have dropped 44% instead of 25%; it
  now applies the fader relative to the bake.
  *The "tonight" list* is sorted alphabetically (by request), "anything goes" first.
  Suites: `bf-motion-on-musical-lanes` extended (the reported record, catalogue checks); new
  `bj-chord-default-theme-order`. Fingerprint re-baselined. **61 suites, 0 failed.**

- **v1.446** — **the whole-groove filter ride.** Third report on the same record (seed 598394244, deep minimal / soul
  house): "in this song I cannot hear the segment motions". Traced through the scheduler this time, bar by bar: every
  v1.445 move reached playback as planned (the stab's sends .46 → 1.20, its tone 1 → 2.55, the chord bus +4.7 dB, the
  sub 1 → 2.54). They were real changes on the wrong things to be heard: one rhodes pluck a bar, a quiet element after
  the level balancing and the requested chord cut, and a `deep` sub whose harmonic layer sits ~20 dB under its sine.
  The drums carry the record and their moves are bounded on purpose. Asked which remedy; chosen: the whole-groove
  filter ride.
  - *A new kind, `grooveFilter`* (lane `grv`, 1 = open, down to .2): one move filters the top of the groove together —
    the hats and percussion (their bus lowpass, down to ~2.4 kHz), the chords (their bus, their per-hit cutoff, and a
    keyboard's tone), and the pad — while the kick, clap, snare, bass, lead and vocals stay untouched.
  - *The arc*: it closes in a groove and opens again through the next rising section — a build or a peak that begins
    with it closed takes the reopening as its first move, fully open and spread to 97% of the section, into the drop.
    Styles whose own first motion preference is the groove filter close it in a groove four times in five (at most
    twice a record). Filter house, which rides the deck filter itself, never draws it.
  - *Preferences*, in the registry's seed data: `STYLE_MOTION_DATA` gains deep minimal, micro house, rominimal, tech
    house, lo-fi house and soul house with the groove filter first, and it joins minimal 909, hypnotic techno and dub
    techno; every producer's list carries it.
  The reported record now: the groove closes it over bars 17–24 (the hats' lowpass 18 kHz → 2.6 kHz, the rhodes to
  0.39 of its tone) and holds; the build reopens it across all 16 bars as the chords come up 4.7 dB, fully open as the
  peak lands. Across 360 records: 52% carry a close-then-reopen arc (84% in the styles that lead with it); 19% of moves.
  New suite `bk-groove-filter-ride` (plays the record through the scheduler); `bf-motion-on-musical-lanes` counts the
  groove lane as music, as the planner does. Fingerprint re-baselined. **62 suites, 0 failed.**

- **v1.447** — **the groove filter ride, pronounced — and the sampled drums finally under it.** Reported: "still hardly
  noticeable. Could you make it more pronounced?" (seed 598394244). The cause was mostly not the depth: the record
  names a sample kit ("Analog Percussion") and draws `kitMode:"replace"` — as about half of kit records do — and every
  sampled hit went to the dry drum bus. So the hats, open hats, percussion and clap the listener hears never passed the
  percussion bus's lowpass: the groove filter, the drum lowpass and every hat and percussion move skipped them. The
  headless harness has no kit loaded, which is why the v1.446 scheduler test saw the synth path and passed.
  - *Kit hits take the bus their synth voice takes* (`kitBus`): only the kick stays on the dry bus.
  - *The clap, snare (all ten call sites), 909 handclap and ride join the ridden bus*: the groove filter now takes
    everything above the floor; the kick, bass and lead stay untouched.
  - *Deeper*: the groove closes to .1 (was .2) — the top of the groove at about 1 kHz, the rhodes at a quarter of its tone.
  - *It sings*: the percussion lowpass's resonance rises with the closure (0.5 → 5.9 dB), and the chord bus's with it
    (+2.5), so the sweep is heard moving rather than only arriving.
  The reported record, played through the scheduler with a replace-mode kit on the deck: all 1,747 sampled hits on the
  ridden bus, none dry; the lowpass 18 kHz → 1,012 Hz by bar 24 at 5.9 dB resonance, held to the build, reopened to
  17.9 kHz by bar 51. `bk-groove-filter-ride` now loads a kit and checks the routing, the depth and the resonance.
  Fingerprint re-baselined. **62 suites, 0 failed.**

- **v1.448** — **the modular and the arp ride the groove filter.** Reported on the same record: "on that song is also
  a modular track that is not affected, it should be." It was not: the modular blips and their ping-pong return went
  straight into the pump bus, which also carries the bass, so there was nothing a groove move could turn without
  turning the floor. The arp had the same shape (its bus and its echo return into the pump), so it is fixed with it.
  Each now has a lowpass of its own (`mBus` → `mLp`, `aLp`), dry path and echo return both through it, driven every bar
  by the groove filter — 18 kHz → about 1 kHz at the deepest, resonance rising to 4.1 dB — and wide open (18 kHz,
  Q 0.5) otherwise. The steel pans, which play on the arp bus, go with it. The reported record through the scheduler:
  1,522 blips on the modular's bus, its lowpass 18 kHz → 1,012 Hz by the end of the groove and open again as the peak
  lands. Playback only; the fingerprint does not move. `bk-groove-filter-ride` extended. **62 suites, 0 failed.**

- **v1.449** — **the arrangement view shows the segment-motion plan.** By request: "add to the arrangement view some
  way to see the planned actions for the segment motion". Below the lanes, a SEGMENT MOTION section: one row per kind
  of move the record's plan uses, in the order they first move, labelled (CHORD TONE where the chord move is a
  keyboard's tone) and coloured like the lane it acts on (the groove filter its own sky blue). Each row draws the
  value against a home line — above it opening, louder or wider; below it closing, quieter or drier — scaled to the
  largest excursion that row makes in this record, with each move's span shaded and its size written where it ends
  (×2.55, +4.7dB, or "open" / "home" for a move back to where it started, rather than ×10.00). A hover over a move
  gives a sentence: what changes, by how much, over which bars, in which section ("the whole groove closes: ×0.10,
  over bars 17–24 of the groove"). A record with no plan, or with motion switched off by the bench's A/B, says so.
  The plan is fixed per record, so the rows are part of the cached static image; the frame loop is unchanged.
  New: `MOTION_LABEL`, `MOTION_LANE_COLOR`, `MOTION_SAY`, `motionMoveSize`, `motionMoveText`. New suite
  `bl-arrangement-motion-rows`. Found on the way: the tool that writes these patches turns a `\u` escape into the
  character itself, which is how two non-ASCII characters reached the script for one step; they are escapes again,
  and the script is back to pure ASCII. **63 suites, 0 failed.**

- **v1.450** — **segment-motion ramps are phrases, at the edges of their sections.** By request, after seeing the plan in
  the arrangement view: "the ramp-up or ramp-down periods seem to be randomly placed in a section. Place the ramps at the
  beginning or ending of a section, and make them 8 or 16 bars long." They were evenly spaced slots with a jitter, about
  six bars long, so a move could run from bar 3 to bar 9 of a section. Now every move is 8 or 16 bars and sits against
  an edge: the first move starts with its section, the second ends with it, a third starts with it again; a build's
  moves all end at its last bar, arriving at the drop, and the groove filter's reopening takes the whole build. 16 bars
  for the reopening, for a 32-bar section's first move, and for about half the moves in sections of 24 or more; 8
  otherwise. The old placement jitter's draw is kept, unused, so the rest of each plan is unchanged. Across 300 records:
  2,270 of 2,270 moves are 8 or 16 bars against an edge (76% eight, 24% sixteen); every build move arrives at the drop.
  The reported record: the groove closes over its first 8 bars, the build reopens over all 16 while the chords rise over
  its last 8, the peak's space and bass take its first and last 16. `bf-motion-on-musical-lanes` checks the placement.
  Fingerprint re-baselined. **63 suites, 0 failed.**

- **v1.451** — **nothing jumps: homecomings are phrases too.** Reported: "I still see motions that are not 8 or 16
  measures long." Every planned move was — but a section whose job is to return (peak II) or to establish brought
  every moved parameter home by resetting the carry, so at its first bar each one JUMPED back: in the arrangement view,
  vertical drops at the start of peak II on the chord level, chord space and bass filter rows. The homecoming is now a
  move like the others (`home:true`), 8 bars against an edge: at the end of the section before (usually the breakdown,
  which then glides everything home into the return), or, where that section already moves the same parameter or is
  shorter than a phrase, over the returning section's first 8 bars. Within ~6% of home it is simply home.
  Homecomings do not spend the budget. The arrangement view labels them "home" / "0 dB", and "open" only where home is
  fully open (the groove filter, the drum lowpass) and the move goes up — a bass filter coming back down from ×2.09 was
  labelled "open"; it is "home" now, and its hover says "the bass closes down: back to where it started". Across 300
  records: 3,257 moves, all 8 or 16 bars against an edge, 987 of them homecomings (965 at the end of the section
  before); sampled every eighth of a bar, not one parameter jumps anywhere. The reported record's breakdown now glides
  the chords, their space and the bass home over its last 8 bars. `bf-motion-on-musical-lanes` checks continuity.
  Fingerprint re-baselined. **63 suites, 0 failed.**

- **v1.452** — **chord moves you can hear.** Reported: seed 1876013465 (deep minimal), "I don't hear the motion on the
  chord track". The chords are a rhodes, two soft stabs a bar (v ≈ .53). The plan moves them five times — the groove
  filter closes in the groove (bars 16–24) and reopens in the build (36–52), the chords' space goes ×1.89 in the peak
  (52–68) and comes home in the breakdown (80–88), their tone goes ×2.03 in peak II (96–112) — and every move reached
  playback. Three things kept them from being heard:
  - *The chords' own filter sweep was a bigger motion than any planned move*: it swings the bus lowpass by up to 1.6
    octaves either way on a 12–33 s cycle — on this record 300 Hz to 5.7 kHz from one four-bar reading to the next — so
    a planned move was one more wobble inside it. While a planned move on the chords (or the whole groove) is ramping,
    the sweep now runs at 30% of its depth (`musicLaneRampingAt`); once the move has arrived the sweep rides again
    around the new setting. On this record that holds it back for 64 of 128 bars.
  - *The space move only turned up the sends*; the dub delay's ring and its return stayed put, so on sparse, soft stabs
    it added little. `chordSpace` now rides the whole echo every bar: the ring time follows the move (feedback allowed up
    to .72 while it is up, against the resting cap of .55) and the return rises with its square root. On this record's
    peak: sends .49 → .93, return .40 → .55, feedback .41 → .68 — the stabs dissolve into the echo, and come home with
    the homecoming in the breakdown.
  - *A keyboard's tone followed a tone move at ^0.8*; the rhodes and the felt follow it one for one now. This record's
    stab: 320 Hz of brightness at home, 657 Hz at ×2.03.
  Playback only; the fingerprint does not move. New suite `bm-chord-motion-heard`. **64 suites, 0 failed.**

- **v1.453** — **the rhodes barks; it no longer fuzzes.** Reported on the same record as v1.452 (seed 1876013465, deep
  minimal, rhodes stabs): "this song also distorts". Found with a new whole-song offline render
  (`tools/render-song.js`): the real engine — `musicRenderJob` with its 32-bar cap lifted — played on a Web Audio
  emulator for Node (`tools/wa2.js`), with every saturator, compressor, guard and lane meter probed, then each saturator
  made linear in turn so its distortion could be measured against the whole mix.
  - *One stage stood out*: the rhodes bark, from bar 101 to the end, its products at **-16 dB against the entire mix**.
    Every other saturator ran at the same drive as on another record of the same style and producer (against the
    mix: the master transformer about -24 dB, the glue mastering about -28, the deck saturation about -39, the master
    saturation about -44 — the house colour, not this record).
  - *Two faults in the v1.444 bark.* It was fed the raw sum of the chord — about one unit a note — into a curve whose
    knee sits near one unit, so a four-note stab went in three to four times over it: rendered alone, a barking chord
    had its products 8 to 12 dB under the chord, and it barked from v .67, so every accented stab did. And it was keyed
    on the brightness, which a tone move multiplies: peak II's ×2.03 move made 53 of this record's stabs bark (51
    before v1.452 — at ^0.8 the move already reached it; v1.452's one-for-one made it worse).
  - *Now* the bark is keyed on the strike alone (`hit`; the brightness `hard` still follows the move one for one), and
    it hears the chord scaled by its size — `RHODES_BARK/√n`, as the organ, the dusty keys and the hoover already scale
    their drives — with the level put back after the curve, so a barking stab is as loud as one that does not bark
    (within .5 dB). The hardest hit's products now sit about 27 dB under a chord (a single note, 30; v .7, 33). This
    record's stabs are struck at v .53, so none of them barks any more.
  - *Measured and left alone*, for the record: the chord lane's guard takes 6 to 8 dB off the lane's loudest peaks in
    14 of this record's 128 bars — clean lookahead limiting, not distortion; the lane runs hot into its ceiling (its
    make-up is +8 dB after its compressor). The organ's tube drive follows a tone move (^0.7): its products sit 20 dB
    under the chord at rest and 14 dB at ×2 — the organ's character, flagged rather than changed.
  Playback only; the fingerprint does not move. New suite `bn-rhodes-bark` (the record through the real scheduler — 0 of
  its 52 stabs under the move bark — then the bark's own graph: no bark on a soft stab under ×2.03 while its brightness
  follows ×2.03, a bark on a hard hit, unity gain for small signals, and a hard chord's products 25 dB under it where
  v1.452's were 9). `bm-chord-motion-heard` follows the renamed line. New tools: `wa2.js`, `render-song.js`,
  `report.js`, `diff.js`, `chord-lab.js` (usage in each header). **65 suites, 0 failed.**

- **v1.454** — **the space move is a distance move; the organ's tone move pulls drawbars.**
  - *"The chord space still cannot be heard"* (seed 1876013465). Measured with an A/B of whole-song renders, the move
    held at 1 against the move as planned: v1.452's move did reach the echo — its return 10 dB up at the move's
    height, 2 dB over the stabs — but a soft rhodes is nearly all fundamental (the chord bus centres near 320 Hz), so
    its echo is a dark wash that reads as sustain, not as space; and the chords' own hall, whose tail is what says
    "room", sat 22 dB under them with the move and 24 without. (The chords themselves sit about 17 dB under this
    record's mix wherever the full groove plays, and 5 to 7 dB under it in the thinner middle of the peak — which is
    where the move is heard.) Distance is heard as the balance of the direct sound to the room, so a widening move now
    steps the stab itself back — by the square root of the move, 2.8 dB at ×1.9, on the dry output only — while its
    sends, taken before the step-back, do not follow it down; the echo send and the echo's ring and return ride as in
    v1.452; and the hall send grows with the move to the power 2.5, capped at ×6. At the move's height on this record:
    the echo 5 dB over the stab (2 before) and the hall 7 dB under it (18 before). A drying move only dries — the hall
    and the echo fall, the stab is never raised.
  - *The organ, flagged at v1.453.* A tone move pushed the organ's tube drive (its curve 1.3 → 2.1 at ×2): on a
    888000000 organ with percussion the drive's products went from 20 dB under the chord to 14 — grit, not
    brightness. The drive now stays at 1.3, and the move does what an organist does: it pulls out the upper drawbars —
    the 4' and 2' first, then the 2⅔', then the 1' and the mixtures (`ORGAN_PULL`) — four steps on the first of them
    at ×2, or pushes them in for a closing move. Measured with `tools/chord-lab.js`: at ×2 the products sit 18 dB under
    the chord (14 before) and the chord is brighter than the drive ever made it (centroid 855 Hz, 674 at rest; 792
    before).
  - Tools: `render-song.js` gains `NOMOTION` (hold a move at 1), `PROBE` and `RAWNODE` (a deck node's level, or its
    audio), and `MUTE` (a lane's share of the mix); `chord-lab.js` prints the centroid.
  Playback only; the fingerprint does not move. New suites `bo-chord-space-distance` (the record through the real
  scheduler: at the move's height every stab steps back by 1/√x and its hall send grows by x^2.5; a drying move never
  raises the stab; the sends leave before the step-back) and `bp-organ-tone-move` (one drive curve at ×0.5, ×1 and
  ×2.03; the upper drawbars out at ×2, the 8' and 16' untouched, in at ×0.5). **67 suites, 0 failed.**

- **v1.455** — **the tests, rebuilt: one shared setup, behaviour instead of text, and a tier that listens.** By request
  (item 2 of the v1.454 review): "one shared test setup that loads the real pattern tables and uses its own temporary
  file per test; replace the text checks with behaviour checks; add a tier of sound tests built on the whole-song
  renderer."
  - *One setup* (`tests/lib/harness.js`). The suites carried 61 copies of their prologue in eight versions that had
    drifted apart; every one wrote the app's script to the same `os.tmpdir()/es-app.js` and read it back, so two
    suites at once could read each other's half-written file; and 36 of them never loaded the corpus tables, so they
    composed with the Euclid fallback — not the songs the page plays. The harness keeps the script in memory (no
    temporary file at all, which answers the race better than one file each), loads the tables as the page does, and
    builds the mock page and audio graph once. `run-all.js` now runs the suites in parallel (one worker per CPU but
    one); the five that time themselves say `@serial` and run alone, after the rest. `--serial`, `--sound` and name
    prefixes select. **77 s for the 68 suites.**
  - *Behaviour, not text.* Every check that searched the source for a line now asks the running engine: wraps the
    function and watches it, presses the button, plays the stretch and reads the level, walks the graph the deck
    built. Three deliberate source reads remain, each labelled: the voice-generator count on the explanation page
    (a count of declarations cannot be made at run time), the empty-catch lint (a statement about how the code is
    written), and the dropdown suite, which runs that one self-contained block against a small real DOM.
  - *Eight suites could not fail.* `c`, `d`, `f`, `h`, `i`, `j`, `k` and `l` printed their findings and exited 0
    whatever they found, and `e` did the same. They assert now, and what they had been printing:
    - **A real bug since v1.366** (`f-eco-pad-path`): the ensemble bloom feeds the pad's widener through `padBloomDry`
      and two chorus taps, but `setEco` went on cutting and re-making a direct `padLp → padStereo` edge — so the
      first ECO off ADDED it beside the bloom, and the pad centre arrived at 1 + .72 of itself (about +4.7 dB) for the
      rest of the night, auto-ECO included. The suite had printed "pad has a dry path: *** NO ***" at startup, and
      passed. `setEco` now touches only the two edges it owns; the suite compares the whole deck graph after ten
      presses with the graph as built (0 added, 0 lost), and fails against the old code.
    - `l-corpus-mismatch-paths` had compared a track code with itself since codes became TC8 recipes (its "foreign"
      code was made by a regex that no longer matched), and it called `warnCorpus` with five labels rather than
      using the five paths. It now presses the code button, clicks a favourite and a history row, resumes a night and
      loads the page with `?edit=` in a child process: all five warn.
    - `c`: the "a pattern step is detected" check passed on a velocity change left in place by the line before; each
      change is now made alone and undone. `d`: "both callers agree" called `closingPlan` twice and compared it with
      itself; it now presses CLOSE and runs the automatic close and compares the records they queue. `i` asked the
      corpus for role `snr` — the mixer's name for the snare, not the corpus's — and read 100% null for a role no
      lane asks for. `e`: the mock document answered null for every id, so `aria-activedescendant` read false where
      it works.
    - `k` measured chord degrees from the KEY root, while dub techno and ambient techno build their chords on the
      fifth (`chReg` −5): read from the chord's own root, no chord loses its third (it reported 4.4%). `j` asserted a
      premise the engine stopped meeting long ago ("everything but the drum patterns is identical without the
      corpus"; 398 of 1200 were not, partly by design — the bass is gated off the kick). It now asserts what is
      guaranteed — style, tempo, key, mode, arrangement, voice models, pad engine, modular core, speech: 0 of 600
      differ — and bounds the names, which share the main stream: 4 of 600 differ (a rootless-voicing draw is taken
      only when the bass line allows it). Moving the names to a stream of their own would rename every record.
  - *Six suites composed styles that do not exist* — `deep house`, `house`, `minimal`, `techno`. `composeTrack` does
    not refuse an unknown name; it substitutes another style without a word, so those checks were about other music.
    New suite `aa-suite-hygiene` reads the suites themselves: every style they name exists, every suite can fail,
    every suite uses the shared setup, none writes the app to a temporary file.
  - *Perc 2 follows the level of the voice it answers.* Loading the corpus showed perc 2 1.7 dB above the
    percussion voice on the envelope measure `ai-perc2` uses (the corpus plays its percussion softer than the
    fallback: median velocity .51 against .71). Perc 2 now scales with the percussion's level — first per hit, which
    the rewritten `bh-perc2-voices` caught undoing perc 2's own manners (×0.85 under a clap where it asks ×0.72), so
    now with a running mean over the voice's last few hits: −0.3 dB, and ×0.72 exactly. `bh` measures the manners as
    a controlled A/B — the same records with the clap and snare taken out of the plan, hit for hit — because compared
    across bars, the louder sections that carry the clap stood in for them.
  - *The explanation page* said every style names one of eight bass characters; seven are declared, and `rootPedal`
    is reserved in the tables with no style declaring it (noted at v1.431, never on the page). The page says so now.
  - *Smaller:* `g-isolator-sum` reads the corners and Q off the deck's own filters and walks the three paths, instead
    of three regular expressions; `ap-mixer-defaults` builds the faders from the page's markup and asks
    `syncMixFromFaders` and `lvl`; `bj` plays a resampled stretch at two fader positions; `s` presses START and RESUME.
    `benchmark.js` had stopped parsing (`OUT` declared twice) and kept its own harness and temporary file; it uses
    the shared one, and its baseline is re-saved at v1.455 (the v1.368 one is kept in `_backup/`). The 63 scratch
    files that sat in `tests/` moved to `_backup/tests-scratch-v1.455/`.
  - *The sound tier* (`node tests/run-all.js --sound`, 19 s). The renderer is a module now — `tools/lib/page.js`,
    `song.js`, `chord.js`; `render-song.js` and `chord-lab.js` are thin command lines over it, and render bit for bit
    what they did. Each render runs in a process of its own and hands its result back through a temporary file of
    its own, deleted once read; renders leave the sample library out ("no samples means the layer is silent"), so a
    suite measures the engine and gives the same answer on any machine. `ENDLESS_HTML=<file>` renders another build.
    - `sa-renders-clean`: three records at their peaks — every sample a number, under full scale, at a record's
      level, no bar silent, and the same stretch rendered twice is the same audio, sample for sample.
    - `sb-rhodes-no-fuzz`: seed 1876013465 at the top of its ×2.03 tone move, as is and with the chord engine's
      waveshapers made linear — the difference must stay 30 dB under the mix (none: no stab barks); and the bark's own
      law, one chord at a time.
    - `sc-chord-space-heard`: the peak's ×1.89 space move against the move held at 1 — the stab steps back 2.6 dB, the
      echo comes forward 11 dB against it and the hall 15.
    - `sd-organ-tone-move`: an 888000000 organ with percussion — ×2.03 brightens it 27% and costs 2 dB of grit.
    Each was run against a copy of the page with its fix taken out: `sb` fails four checks on a v1.452-style bark,
    `sc` two on the v1.452 space move, `sd` two on the v1.453 organ.
    Two faults in the tools, found by building it: delayed timers were dropped, so a record whose chord voice
    resamples waited for a poll that never came and the process quietly exited 0 (short timers fire now, and a render
    that never finishes fails loudly); and `chord-lab` was not reproducible — the organ's key click picks its noise
    from `RND`, which the page seeds from `Math.random` at load — so both takes of every chord now draw from one seed.
  - *Heard by the sound tier and left for a listening decision:* at the two voices' outputs, perc 2 sits 7 to 9 dB
    over perc 1 on five of six records (3 dB on the sixth). The envelope measure above says −0.3 dB; a noise shaker
    and a bandpassed blip turn the same gain into very different levels. Calibrating the perc 2 modes against the
    voice they answer changes every record's percussion balance, so it waits to be heard.
  Playback: the ECO fix and perc 2's level; the fingerprint does not move. **68 suites, 0 failed; the sound tier, 4
  suites, 0 failed.**

- **v1.456** — **one owner per setting, only what is heard is processed, and a level plan.** By request (items 3, 4
  and 5 of the v1.454 review): "too many places write the same setting … whichever write lands last wins", "parts of
  the sound chain run without being heard", and "no level plan … nothing states what level a lane should deliver".
  - *One owner per setting (item 3).* The review counted the chord filter's cutoff written from 10 places, its
    resonance from 7, the kick duck from 7 and the echo return from 5, with nothing combining them; v1.452's "move
    hidden by the sweep" was one of those collisions. Each contended setting now has one writer, and every other
    influence moves a layer of its own that the owner's value passes through, so nothing is overwritten:
    - a multiplier is a gain in series: the rewind's cut (`gCut`), the band gestures (`gLowFx`, `gMidFx`, `gHighFx`,
      in series with the isolator gains a transition holds), the echo throw on the chord return (`cwetThrow`), the
      tape lurch and spin, the tilt, the needle drop (the vinyl bed's ride no longer pauses for it);
    - a cutoff influence goes through the filter's own detune, in cents: the wah;
    - an additive one is a constant source summed into the parameter (`sumLayer`): the wah's resonance, the echo
      ride and the echo throw on the echo send.
    `chordBusFilter` writes the chord filter once a bar from the sweep × the chord move × the groove filter, clamped
    as before but in one place; `padSends`, `percSends`, `deckTrim` (the record's trim × the learned bias × the ears)
    and `chordEchoRing` (the chord echo's feedback) own theirs, and the closer fades a gain of its own after the master
    (`masterFade`). The lifecycle — `parkDeck`, `endTrack`, the stall guard — puts each layer back through one reset
    (`layerReset`, `duckReset`, `tapeReset`). What changes in the music, each held by the new suite
    `br-one-owner-per-setting`:
    - the sweep goes on under the wah: since v1.144 it stopped writing for five beats;
    - an echo throw multiplies the bar's return (×1.75 on .40) instead of replacing it, and the listener's echo send
      survives a throw;
    - a gesture letting go no longer opens a band a transition is holding;
    - a rewind cuts with its own gain and leaves the fader alone;
    - **the ears kept the learned bias only until their first correction.** Each correction wrote the trim without it,
      so the self-calibration the explanation page describes was thrown away track by track (in the suite's case the
      trim came to 0.866 where it should be 1.090).
    `tools/param-census.js` lists every writer of every long-lived parameter over a simulated night: over 30 minutes
    and 10 records, 110 deck parameters are written, and each has one writer once the lifecycle is set aside.
  - *Only what is heard is processed (item 4).* The browser processes every node that is fed, whatever the gain
    after it says. Each deck fed all five mastering topologies and kept one with a volume switch; the drum parallel
    compressor, the parked drive stage and the percussion room and echo ran behind gains of zero; the lane guards'
    native fallback compressors went on working after the lookahead limiter took over. A stage now hangs off a gate
    on its input (`stageGate`): plugged in while it can be heard, unplugged once its level has settled at zero — the
    topologies a record does not use 0.25 s after the switch (`applyMasteringDNA`), the drum parallel compressor when
    a record has no drum glue (`setLowEnd`), the drive stage once its last move has parked it (`driveSet` follows the
    latest move in time, so overlapping moves keep it in), the percussion sends once they settle (`sendSet`; ECO
    unplugs the room at once), a guard's fallback once the worklet runs (and back in if the processor fails). With a
    record loaded a deck feeds 7 of its 12 compressors (8 when the record has drum glue; two fewer again once the
    lookahead limiter runs) and 3 or 4 of its 7 saturators, depending on the topology; the percussion room is fed only
    while a record sends to it. The sound does not change: with this change alone, renders are the same as v1.455 sample
    for sample. The emulator, which also skips what is not fed, renders 32 bars of the 1876013465 record in 16.9 s
    against 19.1 s (−11%, all of v1.456); the browser's own saving is not measured here. New suite
    `bq-only-heard-is-processed` reads the graph.
  - *A level plan (item 5).* `LEVEL_PLAN` states what a voice delivers, and `LEVEL_CAL` holds every instrument's
    calibration to it in one table (the chord factors were an if-chain in `playChord`; the bass had none). A voice is
    measured where it leaves its own chain — before its lane's bus, compressor and fader — at velocity .7, as the
    momentary loudness maximum (K-weighted, BS.1770, 400 ms) of a reference event: a four-note stab, a two-bar pad
    chord, four off-beat eighths at C2. A lane's reference is its most-drawn variant or the one an earlier version
    calibrated against: chords −20.0 LK (the saw ensemble, v1.444), pad −19.9 (warm), bass −13.0 (sub); tolerance
    ±1.5 dB; the hoover and the plucked string half a decibel and a decibel under (v1.444); the log drum and the psy
    blip exempt (absolute envelopes, v1.424).
    - Chords: inside the plan since v1.444, so nothing moves; 12 variants, −21.4 to −18.7 LK.
    - Pads: ensemble +3.8 dB, dusty +3.1, strings +1.7 (warm and air already sat on the reference); 5 variants, −20.9
      to −19.8.
    - Bass: m1 +5.4 dB, bass guitar +3.7, wub +3.1, latex +2.4, glide +2.2, reese +1.5, moog −2.1; 10 variants, −13.0
      to −11.6. `playBass` is now the calibrating wrapper round `bassModels`: the level moves after the model — its
      output, its send and what its meter reads — so velocity still shapes the tone as each model is written to. On
      the records compared, the whole mix moves +0.2 to +0.9 dB.
    The review's account of the chord lane was half wrong. The +8 dB is real (`laneMakeup`, 7.96 dB, restores the
    level of the stage it replaced at v1.280); the "6–8 dB back on its loudest peaks, 14 of 128 bars" was the
    renderer's (next item): rendered correctly, neither guard takes a decibel in any bar of that record. And the
    saturation rule the rhodes (v1.453) and the organ (v1.454) both broke — a voice saturates with how hard it is
    struck, never with a tone move — holds for all ten chord engines at v .7 and 1. New sound suite `se-level-plan`
    reads the plan from the engine and measures every variant that 400 records draw.
  - *The renderer was clicking* (`tools/wa2.js`). Automation was evaluated per 128-sample block as a straight line
    between the block's two ends, so a step inside a block — an envelope's `setValueAtTime(0,t)` on a gain whose
    default is 1 — was smeared across it and a note's onset went through at up to full gain: clicks up to +8 dBFS at
    the voices' outputs, sized by where in its 2.9 ms block a note fell. Inside a block where an event falls it is now
    evaluated per sample, as a browser does. Withdrawn with it: v1.453's 14 bars of 6–8 dB guard limiting (and so the
    second half of the review's item 5), and the kick and snare peaks over full scale the level lab first reported.
    The emulator also has ConstantSourceNode now, for the summed layers.
  - *Tests and tools.* New: `bq-only-heard-is-processed`, `br-one-owner-per-setting` (serial: it plays a 30-minute
    night), `sound/se-level-plan`, `tools/lib/levels.js` (the level lab) and `tools/param-census.js`; `render-song`'s
    INSPECT prints which stages are plugged in. `aa-suite-hygiene` gains a fourth rule — no suite reads an app
    function's source to judge it: `ay-sub-character` asked `playBass.toString()` whether it read a level trim, and
    the answer changed the day `playBass` became a wrapper, with the voice unchanged. It now plays the same note with
    and without a trim and compares every gain the note writes (its control: more of the harmonic layer does change
    them). The census and `br` kept every note's parameters for the whole night and ran out of memory; they keep the
    long-lived ones only.
  - *Measured and left for a listening decision.* The percussion lanes are not in the plan yet. At the voices'
    outputs, at the reference velocity, perc 1 measures −49.3 LK and perc 2's modes −24.6 (bleep) to −40.9 (shaker);
    in the mix perc 2 sits 7 to 9 dB over perc 1 (v1.455). The perc 3 modes span 27 dB, rubber −25.0 to wood −52.0:
    wood is noise through a Q 14 bandpass. And psytrance and jersey club ask perc 3 for `click`, hyperpop for `metal`
    — perc 2's modes, which perc 3 does not have, so all three play perc 3's wood.
  - *Smaller.* The near pad's drier room, written by `setLowEnd`, was overwritten by the per-bar pad send from the
    next bar on and never heard past a record's first bar; the write is gone and `padSends` owns the room. The
    explanation page has three new paragraphs (one owner per setting, the level plan, what is not processed), and
    the bass body is `bassModels` so the page's count of 48 voice generators stays true.
  Playback: the pad and bass levels (item 5); the sweep under the wah, echo throws, band gestures, rewinds and the
  ears' bias (item 3); item 4 changes no sample. The fingerprint does not move. **70 suites, 0 failed; the sound
  tier, 5 suites, 0 failed.**

- **v1.457** — **the percussion joins the level plan, at the hats.** By request: "yes" to bringing the percussion
  into the plan, starting with the three styles whose perc 3 asked for sounds it does not have; and, of three
  proposals, "at the hats".
  - *Perc 3 played the wood for three styles.* Psytrance and jersey club asked perc 3 for `click`, hyperpop for
    `metal` — perc 2's modes. A voice plays its last branch for a name it does not know, so all three got perc 3's
    wood. Each now names the perc 3 mode nearest to the perc 2 sound it meant, by measurement: perc 2's click (2.4 ms,
    centroid 11.9 kHz, noisy) is nearest perc 3's burst (22 ms, 10.4 kHz, noisy); its metal (34 ms, 776 Hz, tonal)
    nearest the zap (25 ms, 1.6 kHz, tonal). Psytrance `zap zap burst`, jersey club `zap burst rubber`, hyperpop
    `zap zap rubber`, changed in the style profiles (the registry). The composer's output, compared field by field
    over 424 records against v1.456: 24 differ, all of those three styles, in the profile snapshot each record carries
    and its fingerprints, and 10 of them in `voice.prc3.mode` (with the palette fingerprint) — nothing else moved.
    `ax-stream-fingerprint` re-baselined with that line.
  - *New suite `bs-every-asked-mode-exists`.* Every mode the profiles and archetypes name, and every mode 636 composed
    records drew (the fallback lists and the percussion orchestra included), is played on its voice — perc 2, perc 3,
    the snare — and the graph it builds is compared with the graph of a name no voice has; only the voice's own last
    branch may match it. Fails on v1.456: click and metal, asked by psytrance, jersey club and hyperpop.
  - *Measured first.* Each lane's meter input against the whole output, as gated integrated loudness, over the first
    peak of twelve records (the new `tools/lane-balance.js`): **perc 1 sat 40.3 LU under the mix — inaudible** — with
    the hats at −21.8 and the clap at −30.1; perc 2 8.8 LU over perc 1, the voice it was meant to sit under (v1.393);
    perc 3 anywhere from −41.2 (the wood) to −17.5 (the conga), by the mode it drew. Per hit, at velocity .7 before the
    fader, as the mean over up to 24 records that draw a mode: the closed hat −35.8 LK; perc 1 −48.1 over both of its
    pitches (9 dB from record to record, with where its bandpass falls against its square); perc 2 from −24.0 (bleep) to −41.1 (shaker);
    perc 3 from −25.5 (rubber) to −49.2 (wood, noise through a Q 14 bandpass).
  - *The plan.* `LEVEL_PLAN` gains `perc`, `prc2` and `prc3`, each at the closed hat (`sameAs:"hat"`), and every mode
    is calibrated onto it in `LEVEL_CAL`: perc 1 +12.4 dB; perc 2 bleep −11.8, click +4.2, latex −7.3, metal −3.8,
    rim −4.6, shaker +5.3; perc 3 burst −8.3, conga −7.1, rubber −10.3, timbale −4.3, wood +13.4, zap +3.2. The faders
    stay as the engine was voiced (perc .65, perc 2 .47, perc 3 .72, hats .9) and set the balance between them.
    - **Behind the envelope, not into the velocity** (`calNode`). The percussion envelopes ramp exponentially to an
      absolute floor, so a hit started louder also decays faster: scaled through the velocity, perc 1 came out 1 dB
      short of its target and the rubber 1 dB long. One gain behind the envelope moves the level and nothing else,
      and the pan, the meter and the sends take it from there. Measured after: every percussion variant −35.78 to
      −35.80 LK, the closed hat −35.79.
    - In the mix, the same twelve records: perc 1 −28.0 (from −40.3), perc 2 −32.8 (3.6 LU under perc 1), perc 3
      −27.0 (−28.2 to −22.8 whatever it drew, where it spanned 24 LU); the hats −21.9, and the whole mix moves by at
      most 0.03 LU. Everything that plays through these voices moves with them: perc 1's fills, gestures and phasing
      copy; perc 2's micro ghosts and the cue's quiet shaker; the percussion orchestra.
  - *The timbale's crack* was wired straight to the output, past the pan, the sends and the meter — the defect v1.443
    took out of perc 2's rim. Both parts now leave through one panned, sent, metered gain.
  - *Tests and tools.* `se-level-plan` holds the three lanes — every mode, as the mean over up to 24 records, against
    the closed hat as measured, and the stated −35.8 against it — and, new section 5, the claim at its own scale: over
    the first peak of eight records perc 2 sits under perc 1 (−3.8 LU), the three lanes under the hats, and perc 1
    within 10 LU of them (8.3). Against v1.456 it fails two checks (+7.7 LU, 20.7 LU). `ai-perc2`'s level section is
    relabelled for what it measures, the gain each hit asks for. New: `tools/lib/loudness.js` (BS.1770 momentary and
    gated integrated), `tools/lib/balance.js` and its command line `tools/lane-balance.js`; `tools/lib/levels.js`
    measures a variant over several records (`perVariant`), perc 1 on both pitches, and the percussion orchestra;
    `tools/lib/song.js` returns what a lane's meter hears (`rawnode:['lane:<ch>']`).
  - *Found on the way, not changed:* a solo cannot measure a lane, because five voices have no mixer row and never
    ask it — the riser, the impact, the reverse cymbal, the dub siren and the breath do not call `lvl()`, so a solo
    leaves them playing (which is why the lane balance reads each lane's own meter instead).
  Playback: the percussion levels and the three styles' perc 3; the fingerprint moves for those three styles only.
  **71 suites, 0 failed; the sound tier, 5 suites, 0 failed.**

- **v1.458** — **the transition FX are a channel; muted is silent.** By request ("yes" to the five effects with no
  mixer row following mute and solo). Every voice on the page reads its level through `lvl()`, which applies the
  mixer's mutes and its solo — except the riser, the impact, the reverse cymbal, the breath and the dub siren, and a
  sixth found on the way, the record's own reversed performance that stands in for the reverse cymbal before a peak.
  None had a row, so a mute, a solo or MUTE ALL left them playing (and the reversed performance metered on an `fx`
  channel that did not exist, so its meter call did nothing).
  - *A 25th row, FX,* at 100%: MIX is the register (v1.298), so the meter, the VU, the strip, the M and S buttons and
    MUTE ALL follow from the one key and the one fader. Each FX event leaves through one gain at the fader (`fxOut`),
    metered on its own row; muted or soloed away it builds nothing — and the reversed performance, chosen and muted,
    is not handed to the reverse cymbal instead. A gain behind the voice rather than a factor into it, for calNode's
    reason: these envelopes ramp to absolute floors. The dub siren is all send (the big delay and the hall), so its
    gain feeds both; it metered on the chord row until now. Its three random draws come first, in the order they
    always did.
  - *The sound at the default fader:* rendered against v1.457 across a riser, a reverse cymbal and an impact on two
    records, identical but for a few hundred samples that differ by one float rounding step (3e-8, −150 dBFS) — the
    order the bus adds its inputs, now that an FX event arrives through one more node.
  - *New suite `bt-muted-is-silent`* (serial): three simulated nights of the real DJ loop, each in a process of its
    own, and every audio source started on the live context attributed to the function that started it. With MUTE
    ALL nothing that plays a note starts a source (only the engine's audio-clock timers do); with the kick soloed the
    FX start nothing; and, as the control, unmuted they do — riser ×23, impact ×18, reverse cymbal ×6 over 20
    minutes. Against v1.457 it fails both: muted, the riser ×23, the impact ×16 and the reverse cymbal ×4 played on.
  - The explanation page's mixer count is read off the engine now (`howMixCount`, 25), like its other numbers.
  **72 suites, 0 failed; the sound tier, 5 suites, 0 failed.**

- **v1.459** — **one clock, errors that are seen, and the big functions in parts.** By request: "do 6, 7 and 8"
  of the v1.454 review, worked from this reading of them (the original text was lost to the session; the user
  confirmed it): 6, a mixed timing model — notes on the audio clock, settings written NOW(), the DJ's timers on the
  wall clock; 7, too much in one place — one file and one global scope, functions of 800+ lines, tools that patch
  the engine's own source; 8, errors and modes — 129 empty catch blocks (there were 134), and modes tested inline.
  - *6, measured first.* `tools/timing-census.js` plays a 20-minute night with the tab hidden (the 2.4 s window) and
    times every write the scheduler makes to a long-lived parameter against the step it belongs to. **None of about
    40,000 writes to a sounding deck or the master is timed NOW() ahead of its step**; the ~1,100 that are all set up
    the deck being loaded, before its first step (applyMfx, setLowEnd, parkDeck, the mastering topology — v1.370's
    "the deck is silent at this instant", by design). The DJ's wall-clock timers are the commission theatre and the
    closer, and each already had its render path. So the timing model is one clock where it matters, and is now held
    there by a suite. Two events were off it and are moved onto it:
    - a speech section that catches up with a deck already inside its section started 150 ms after the file
      arrived, on the network's clock; it enters on the deck's next downbeat (`deckNextBar`) with the whole bars left;
    - the closer stopped the transport after a four-second `setTimeout`, which a busy or hidden tab stretches; it
      stops after four seconds of audio (`atTime`), live as in a render.
    New suite `bu-one-clock` (serial): the night, a planted NOW() write the census must see (it does: ~180 writes up
    to 2.4 s early), and the speech entry. Found on the way: the test mock makes a node's parameters on first touch,
    so a long-lived node whose parameter is first written after the build passed for a note's in the census tools
    (`tools/param-census.js`, `br-one-owner-per-setting`); they make every node's parameters as it is built now.
  - *7.* **No tool patches the engine any more.** `tools/lib/song.js` read `musicRenderJob`'s source, replaced its
    bar cap and its deck-building line, and evaluated the result; the job takes `maxBars`, `meters` and `onAudio`
    instead (the Music Lab keeps its 32 bars). And the long functions are in parts, each part a named function
    called in the order it always ran:
    - `playChord` 756 → 148 lines, plus one function per engine (`chordOrgan`, `chordRhodes`, … `chordEnsemble`);
    - `bassModels` 414 → 186, plus `bassSub`, `bassWub`, `bassLatex`, `bassGuitar`, `bassGlide`, `bassM1`, `bassLog`;
    - `scheduleDeckStepBody` 815 → 191, plus seven lanes (`stepDrums`, `stepBreaks`, `stepLeadAndFills`,
      `stepPercussion`, `stepBass`, `stepHarmony`, `stepExtras`) handed the step it worked out;
    - `onBar` 494 → 19, plus `barFilters`, `barTextures`, `barGestures`, `barMotion`, `barAcapella`, `barPrimary`,
      `barCommission`;
    - `mkDeckAudio` 391 → 65, plus thirteen builders (`deckDrumGroup`, `deckIsolator`, … `deckArpModular`).
    Functions over 300 lines: six → one. Verified at every step: a battery of 377 voice events (every bass model with
    accents and slides, every chord engine and type in each mode, velocity and tone, every pad engine) renders bit for
    bit as before; 53 records, one per style, render bit for bit as before; a seeded 25-minute night (10 records, 76
    DJ log lines) makes the same decisions; and every extracted function was checked to receive every name it reads.
    *Left, and why:* `composeTrackRaw` is 3,066 lines whose sections share 215 names, 23 of them reassigned by later
    sections and read by helpers defined earlier — splitting it needs one state object for the composer, a step of
    its own, with the composer fingerprint as its oracle. And the single file and its single global scope are how the
    app is opened and shared; changing that is a decision, not a refactor. The `benchShow` install stays, as v1.406
    explains (it closes over a panel it creates).
  - *8, errors.* **No catch is empty any more**; 134 were. Each now says which kind it is: an expected failure — an
    edge that is not there, a source already stopped, storage a browser refuses, no sample library — is counted under
    its reason (`hush`, 92 sites); anything else reports (`swallowed`, 60 sites), counted per place, the first of each
    reported once. `errorReport()` reads both; a click on the SCHEDULER row prints it. That made one silent failure
    visible at once: the test mock's offline context could not render, so every resampled chord in the suites had
    failed without a word — the mock renders now (and only an offline context has `startRendering`, which is how the
    page tells a render from a live context).
  - *8, modes.* One register, `MODES` — ECO, LITE, RENDER, NESTED (the resample's offline build), BENCH — says what
    turns each on and what it changes; `modeReport()` names the ones in force (the same click prints it), and
    `offlineBuild()` owns the nested build's context swap and flags and puts back what was there rather than `false`,
    so a build inside a build leaves the outer one's modes alone. New suite `bv-errors-are-seen` (serial) plays a
    night in each mode a listener can be in — live, ECO, LITE — in a process each: no unexpected failure anywhere, and
    the register names the right modes; a failure planted where a record loads is reported by place; and ECO plays
    the same voices as often through fewer nodes (1,961 → 1,750 over four bars of a peak, 89%). RENDER is the sound
    tier's: `sa-renders-clean` now also holds a render to no unexpected failure.
  - *Smaller.* `ah-guards-report`'s lint is stricter (no catch is empty); `aq-v1405-fixes` reads the closer on the
    audio clock; `br` names the step's harmony lane as the owner of the chord return.
  Playback: the speech late entry and the closer's last four seconds; everything else renders bit for bit as v1.458.
  The fingerprint does not move. **74 suites, 0 failed; the sound tier, 5 suites, 0 failed.**
- **v1.460** — **harmony in every section, segment motion much more pronounced, and the curation runs again.** By
  request, from a listening session: "the segment motion could be much more pronounced" and "the following song has
  a lot of sections without any melody or harmony" (a TC8 code: seed 128390777, minimal 909 × hypnotic techno).
  - *Why that record had no harmony.* It had two harmonic lanes and neither was in front: a warm pad, which played in
    every section 17–21 LU under the mix — the bed, which is what the pad lane is for — and one chord stab, written and
    never played: the strip form toggles one element per phrase, and in fifteen phrases its walk never picked the
    chords, so every section had them masked. v1.438's floor asks per RECORD whether anything melodic exists, and the
    pad answered it. Measured over 312 records, played through the scheduler: 16% of all body bars had no melodic or
    harmonic part in front of the pad (7.2% the chords masked by the form — the standard and punchy forms' first
    groove masks them until the build —, 5.5% no chord lane and no melodic lane, 2.5% an arp or a line resting under
    the chords' mask), and 44% of records had a body section mostly without one; minimal 909 78% of its body, raster
    89%, jersey club 65%, afro house 42%. And a strip record whose chords the record floor supplied never played them
    at all: its walk had no chords to toggle.
  - *The rule.* Every section of a record's body — all but the frame: intro, outro, prelude, an interlude — plays a
    part in front of the pad: the chord lane or what rides its mask (the arp, the music box), the modular line, a 303
    or the lead-bass, the drop riff in a peak. A section with none of them plays its chord lane; a record with no chord
    lane gets one from the floor's own generator (`floorChords`, the style's stab rhythm, the record's voicing, the
    same stream — so it is the stab the record floor would have written). It runs after every lane exists and draws
    nothing from the record's stream. A padded record given its chords this late is judged against them in register
    exactly as at compose time: the guard is a function now (`padApart`) and runs again. And an exposure thins the
    harmony around the exposed part without silencing it: a record whose stabs all fall on the beats the thinning
    rests thins by the bar instead, and the arp rests only where there are stabs to carry the harmony. Result, the
    same 312 records: **98.9% of body bars have a part in front (84.0%), and 1% of records a mostly bare body section
    (44%)**; what still rests is short and on purpose — CONTRAST's bare bar, the theme's withhold, a dub gap. The
    reported record plays its stab in all thirteen body sections. New suite `bw-harmony-every-section`.
  - *Motion, measured first.* Over 300 records the median move was 1.3 octaves on the chord, pad and bass filters, 0.9
    to 1.3 on a space, 0.4–0.6 on the drums, +4.7 dB on a level (its ceiling) — and the groove filter, the most-drawn
    kind on the minimal and house records, moved by its MINIMUM, ×0.63, in 53% of its moves. A planner bug: the
    direction was a coin weighted .58 for up whatever the parameter's place, so a kind at its ceiling that drew "up"
    was clamped to no move and the minimum-size rule turned it round to the smallest move down — and the groove
    filter's home IS its ceiling (1 is open). That record's five groove moves were all ×0.63.
  - *Motion, now.* A move goes where it can: from the top down, from the bottom up, the coin between (a level leans
    down outside rising sections, .4: its way down has the room). Every kind has a larger minimum and wider bounds
    (`MOTION_KINDS`): the filters at least an octave, ×0.2–×3.2; the spaces ×1.9 to ×3.2; the groove filter at least
    ×2.6 and closing to a tenth, singing harder (the percussion lowpass's resonance 6 → 7, the modular's and arp's
    4 → 5); a level down to −14 dB; the drums about half as far again, inside bounds that keep a hat a hat (its
    highpass 4.5–14 kHz, was 12) and a level within +3 dB on the hats and +5 on the percussion. Medians now, over the
    same 300 records: the groove filter **3.0 octaves (0.68)**, the chord, pad and bass filters 1.55–1.59 (1.30–1.34),
    the spaces 1.1–1.5 (0.85–1.26), the drums 0.5–1.1 (0.4–0.85); the groove filter is at its minimum in 4% of its
    moves. The reported record's first groove close takes the hats and percussion to 1 kHz (about 10 kHz before). New
    suite `by-motion-pronounced`.
  - *The chord lane's guard stays a backstop, measured.* A level's ceiling stays at +4.7 dB: tried at +6, the guard
    went from working on 1 first peak in 53 to 4, and a backstop that limits a move flattens the very move it should
    let through. The space move's ECHO stops at ×2.6 — the echo returns into the chord lane in front of its guard, and
    grown further on top of a level move it put the guard to work (4 bars of 3 dB on a rubber techno peak) — and past
    it the move is spent on distance: the stab steps further back against the hall, whose send cap rises ×6 → ×10.
    And the three moves that raise what reaches the guard — the level, the dub return, the echo — carry from section
    to section and stacked: a peak whose level rose its full 4.7 dB over a dub return the build had raised ×2.05 had
    the guard 7 dB deep for 12 bars. They share one headroom now (`ceilOf` in `musicBuildSectionMotion`): their product
    stays within ×2.05, the largest of their own ceilings, so any one may still reach its ceiling alone and the later
    of two is held to what the first left (where that is less than its minimum it turns down, or leaves a rising
    section's draw). Over the first peaks of 53 records the guard now works on one, 2.2 dB for one bar; v1.459 had one,
    5.4 dB over 14 bars. *Found, and older than this version:* two of eight records rendered at their loudest chord
    moves — a dense dub-stab lane and a dusty-loop lane — run their chord lane 6–11 dB into the guard at a peak with
    every move held still (v1.459 the same): the lane's computed make-up does not know how dense a record's chords are.
    Not changed here.
  - *The curation runs* (found checking the documents against the engine). With RISK on — the default since v1.213 —
    a commission composes its sketched record and two more and keeps the strongest groove contract or, on a tie, the
    one the judge prefers. The runner-up started as null and an extra candidate that did not beat the first was
    compared with it: `gs9(null)` threw, the commission's catch logged "compose error … will retry", and the record
    shipped with no second candidate and no judgement — 9 commissions in 12 on the harness. Nothing retried and
    nothing was lost but the curation, which is why it went unheard. New suite `bx-curation-runs` (12 commissions: 0
    errors, every one curated, 3 by the judge; v1.459: 11 not curated).
  - *One writer for the isolator gestures.* Since v1.459 split onBar, the pre-drop cut sits in `barGestures` and the
    low cut, mid scoop, isolator stab and hat choke in `barPrimary`, so the bands' gesture layer had two writers;
    `br-one-owner-per-setting` saw it on a night that drew both (this version's curation changes which records a
    night plays). They share `bandGesture` now: the lease, the dip, the return, in one place.
  - *How it works* says all of this, and one thing it had wrong: commissioning does not start "about twenty bars"
    before the end but when the record has the longest blend it could draw plus eight bars left — 40 under average
    hands, 27 KASKO, 56 VELDT, 16 out of wizard techno (`blendCapFor`).
  The fingerprint moves: every record has a new motion plan and the new `harmSecs` label; 153 of 424 had chords
  unmasked in a body section, 43 were given a chord lane (and with it 37 a derived sound family, 24 a re-voiced pad,
  19 a theme plan and 10 a phrase that read it); no note, drum, bass, harmony plan, voice draw or credit moved.
  `af-segment-motion`, `bl-arrangement-motion-rows` and `bo-chord-space-distance` hold the new bounds. Backup of
  v1.459: `_backup/v1.459/index.html`. **77 suites, 0 failed; the sound tier, 5 suites, 0 failed.**
- **v1.461** — **the resampled chords stop overloading their lane.** By request ("fix the bug mentioned"): v1.460
  found that some records with dense dub-stab or dusty-loop chords ran their chord lane 6–11 dB into its guard at a
  peak with every move held still, and had left it alone as older than that version.
  - *Which records, measured.* Every one of them RESAMPLES its chords — plays a two-bar performance rendered through
    the chord's chain instead of striking the engine — which is 7% of records with a chord lane (dub techno 7 of 10,
    filter house 10 of 10, lo-fi house 5, organic beats 6, chillwave 3, pop ambient 3, soul house 2). On nine of them,
    every move held still, the lane sat 5–11 dB over the same record with its chords struck live, and the guard worked
    1.5–8 dB deep on five.
  - *Two defects.* (1) The render's drive used `makeSatCurveHR`, whose curve is written over a ±3 domain and expects
    the 1/3 trim in front of it (v1.283) — every other shaper on it has one; this one was fed straight from the bus:
    three times the drive it names, +14 dB at small signals, the performance clipped flat. It has its trim now, and a
    gain after the curve that takes back its small-signal gain (tanh 1.6 / 1.6), so the drive colours the performance
    and leaves its level to the level plan. (2) Playback applied the stab's velocity again over a performance rendered
    at its velocities — every resampled stab at its velocity squared; it applies only what the bar does to it (a dub
    throw, an answer). And a slice of the performance is now choked by the next stab, as on a sampler: it carries the
    tails and the render's own echo, and overlapping the next slice played them twice (a sliced felt record ran its
    guard 1.4 dB deep at rest with the level otherwise right).
  - *The level plan takes the path.* `RS_CAL` (1.19) is the plan's number for it, measured: over twelve resampled
    records the lane sits from 4.9 dB under to 1.3 dB over the same record played live, 0.7 dB under at the median
    (the largest gap under is a loop of stabs against a live pad), with the guard idle on all twelve. The derived
    reverse riser reads the same performance, quieter now by its lost drive, and takes ×3.
  - *Result.* Over the first peaks of 53 records the chord guard does more than a decibel of work on none (one in
    v1.460 and v1.459); on the eight records whose level moves are the largest, at most 0.7 dB (v1.460: 6.3 and 11 dB
    on the dub-stab and the dusty one). New sound suite `sf-resampled-lane`: three resampled records (a looped dub
    stab, sliced organ and felt) against themselves played live — the guard a backstop, the lane within 4 dB and the
    median within 2 (v1.460: 5–11 dB over, the guard 4–8 dB deep). `bj-chord-default-theme-order` reads the fader
    once times `RS_CAL`. How it works says the resampled chords sit at the plan.
  Playback only: the fingerprint does not move. Backup of v1.460: `_backup/v1.460/index.html`. **77 suites, 0 failed;
  the sound tier, 6 suites, 0 failed.**
- **v1.462** — **deep minimal stops playing a major chord at the end of a phrase.** Found while checking the rewritten
  docs against the engine: v1.438 ("deep minimal should only use minor chords") emptied the harmonic plan's pools of
  major chords, and the census it was measured with counted the plan's bars, where it holds (0 of 18,560 chord bars
  on 150 records). But the *phrase-end lift* is not in the plan: it is a lone IV-major stab that `stepHarmony` plays
  on the last bar of every eight on a record whose `harm.lift` is set, and a dorian style's IV is major. It was set on
  about one deep minimal record in eight (33 of 250 measured), so those records still sounded a major chord every
  eight bars.
  - *The fix.* A style that declares `chordQuality:"minor"` takes no lift. The test sits after the lift's draw, so the
    record's stream is untouched: over 424 records one differs, a deep minimal record, in `harm` alone.
  - *Tests.* `be-every-song-has-harmony` section 2 adds the lift: none on 150 deep minimal records, and the control,
    13 of 80 tech house records keep theirs. Fingerprint re-baselined with the comparison in its log. How it works
    says deep minimal takes no lift, and that 22 of the 53 styles are dorian (it said 23).
  Backup of v1.461: `_backup/v1.461/index.html`.
- **v1.463** — **the gaps the document check found, closed.** By request ("fix the issues found"): section 15 of the
  architecture document listed nineteen places where the engine did not do what its own design, its comments or How
  it works said. Eighteen are fixed; one turned out to be by design.
  - *Two kicks no longer share the sub.* The lowpass unfold and the radio-thin entry (together about one ordinary
    blend in five) were exempt from kick discipline since v1.286, on the grounds that their filters govern the
    incoming's spectrum — but the unfold brought the incoming in through a lowpass from 90 Hz, its sub and kick body
    first, and the thin entry's highpass was down at 66 Hz by the midpoint while the outgoing kept its lows to the end.
    Both are now armed and traded at the midpoint like every other move; the unfold starts from 300 Hz (a muffled
    low-mid preview instead of a sub-murmur). A double drop no longer runs both kicks for the last eight bars: the
    outgoing rides out above 200 Hz, its low band leased so the band watchdog leaves it there.
  - *The lead yields to every vocal lane.* It asked only `shotBusyUntil`, which shots, throws and speech set and the
    vocal lanes never do: 11 of 45 lead records played the lead over their chops in the second peak. `vocalLaneBar`
    asks the chops, the hook, the mantra, the ghost vox and the vocoder where each would play (a vocal in the room,
    its section, the theme not withholding it), per bar; the resting readout says "the lead yields to the vocal".
  - *The station ID keeps the voice window* (checks and claims the 4.2 s window, waiting for a voice still sounding).
  - *ECO keeps the ears.* `applyMfx` re-applied the starting trim above its ECO-only return, so every ECO toggle (and
    auto-ECO, mid-record) threw away the ears' correction of the playing record. The trim is a load-time write now,
    and the ears keep their factor on the record (`tr._earMul`), which `deckTrim` uses when given none.
  - *Every compressor is honest.* The five mastering topologies were trued once, at build, against the browser's
    defaults (−24 dB, 12:1: about 11 dB of hidden make-up), and `applyMasteringDNA` then moved their settings without
    truing them again: below threshold a topology sat 5.4–10.8 dB under unity (median 8.8 over 424 records), clean
    and airy about 2 dB quieter than the median and dense 2 dB louder. Each is now trued at its own settings, and the
    level the deck always delivered to the master is written once, `MASTERING_STAGE` (−8.8 dB), so the finisher sees
    what it was tuned against. Rendered over ten records, two of each topology: clean +0.7 to +0.8, airy +0.7 to +1.0,
    glue 0, punch −0.2 to −0.4, dense −0.8 LU; the mean +0.1, peaks unchanged. The drum glue and the parallel squash
    had never been trued (5.1–7.4 dB and 15.2 dB of hidden make-up); both are, and their make-up is written
    (`drumMk` from the record's settings, `DRUM_PAR_MK`) — the sound kept: three glue records render within 0.001 LU.
  - *The granular pad rings on the chord that plays.* Its tones were fixed minor offsets from the tonic, so on a record
    that pivoted to its relative major +3 and +15 were a flat third outside the key; they now follow the bar's chord
    from the plan (root and third).
  - *The dub stab breathes with the skank.* The skank's 16-bar breath was written only into the per-hit cutoff, which
    the dub stab ignores — and dub techno always plays the dub stab. A keyboard engine now takes the breath as tone
    (`toneMul`), as it takes the chord filter's move; measured on a skank record, the stab's tone runs ×0.37–×1.
  - *The chop map and the melt are heard.* On every developed record the break played preserved bars whole (the map
    nulled), read a reconstructed fragment's map only at its first step and never read the per-slice pitch. So
    garage's shuffle holes, the straight map's stutter, the roller's moves, rave hardcore's roll into the turn and the
    melt were drawn every bar and never sounded. `musicBreakFrag` runs a fragment only as far as the map continues
    (and the pitch stays), so holes, rolls and stutters inside a fragment are played as written; a preserved bar is one
    16-step fragment wherever the map leaves it alone — an untouched bar plays exactly as before — and the melt plays
    its slices at their pitch. The kick check shares the same fragment.
  - *Filter house draws its gear change.* GEAR_W asks for it at 1 and the rolling-form exclusion kept it out; a style
    in the opt-in register now gets it whatever its form (25 of 300 filter house records; dub techno, which does not
    ask, 0), the coin drawn from a side stream so the other draws stay put.
  - *The archetypes and hybrids are in the registry* (`MUSIC_KNOWLEDGE.styles[name].archetypes`,
    `MUSIC_KNOWLEDGE.hybrids`, read through it), and the hybrid keyed "deep house|soul house", which named no style and
    could never match, is "deep minimal|soul house", the keys-led blend of two neighbours.
  - *A calm line adds calmly.* The calm shape and compress lived in the gate branch, which since the skeletons only 303
    lines (never calm) and odd cycles reach. A skeleton's ADDS now take the calm shape and stop at `CALM_MAX`: at energy
    8–9 on the calm-character styles, onsets on the offbeat eighths 47.2% → 53.8%, on the odd sixteenths 27.2% →
    19.2%, one draw per step as before. `bc-bassline-distinctness` holds.
  - *The persona's motif quote is retired.* It had not fired since v1.428 (every style has a skeleton, and a skeleton
    outranks it); it is removed rather than revived, since part of v1.428's distinctness gain was its absence, and its
    draw is kept. How it works no longer says half of all tracks quote it.
  - *The night deals the samples.* How it works promised a shuffle bag that covers a library before repeating; since the
    music layer every pick was a seeded draw with replacement (with 78 beds split by style tags, a 30-record night all
    but surely repeated one). A live commission now takes the next file of each pool — the vocal library the seeded
    binding would choose and its key-matched files, the style's ambience tags, the kits by affinity, the breaks, the
    speech — from a keyed shuffled deck (`dealSources`), pins them into the spec it composes, and the deck gives a card
    up only when the winning record uses it (`dealCommit`). The code still names the picks, so a replay plays the same
    samples; a seeded render deals the same night.
  - *The night's small things.* A resumed night restores JAM RATE at its default (it was saved as 50% when untouched);
    PUMP above 100% now ducks deeper (it was clamped at 1); the set-arc panel draws `arcTargetAt` — the target the DJ
    commissions at, with VARIANCE and the hour's lean — not the bare sinusoid; LOOP re-derives the held bar's
    mutations so its generator starts where the bar began (the hits repeat; only the time-keyed humanisation still
    varies); COMPACT no longer reads the 25 meters or draws the arc and persona card it hides; the timeline and the floor
    readout moved off the frames they shared with the persona card and the bed; the deck readouts and the crossfader
    knob are looked up once and written on a change; the five empty promise catches report through `hush`.
  - *Comments put right:* the radio edit (112 bars, not 88 or 78), the corpus draw (a mutation since v1.282, not a
    Bernoulli draw), the house family (it ships), the step re-seed (not the fix its changelog withdrew), the wizard cut
    (a hard cut).
  - *By design after all:* the broken cut on the strict four-floor styles. The contract's `strictFourFloor` keeps it
    off a pure commission; BRK_W still applies wherever the contract relaxes (a blend the style holds under .68).
  - *Tests.* New suite `bz-gaps-closed` asks each of these of the engine (v1.462 fails it from its first section).
    Fingerprint re-baselined with the field-by-field comparison in its log. How it works: the dealt samples, the
    seventeen hall senders, the skeleton and the retired quote, the sub-octave sine on four models, the stab answer's
    exemptions.
  Backup of v1.462: `_backup/v1.462/index.html`. **78 suites, 0 failed; the sound tier, 6 suites, 0 failed.**
- **v1.464** — **the scan's findings, fixed: the music as it was meant.** By request ("fix all"): the v1.463 scan
  for logic and DSP errors that make the music differ from what was meant (five reports: the composer, the
  instruments, the mix, the scheduler, the music layer and the DJ) confirmed 47 findings and suspected 30 more. Every
  confirmed one is fixed, and the suspected ones that turned out to be defects; the rest are listed at the end with
  why they stay.
  - *First, the tests hear what the page plays.* In the page the app's functions are properties of `window`, and the
    music layer's final dispatch (the withholds, the touch that voices a chord note by note, the producer's timing)
    wraps them there; evaluated inside a function, as every suite and every sound render did, the wrap found nothing
    and the suites measured a performance the browser never plays (event counts differed on 45 of 104 records).
    `tools/lib/dispatch.js` gives the evaluated script the page's semantics at the install, and the harness and the
    renderer both use it. The offline renderer counted a source's duration in output samples; it is buffer time, as
    the spec has it.
  - *The harmony, in the key and on its chords.* A blend takes its chord register from one side (dub and ambient
    techno's chords on the fifth were lerped to 1-4 semitones under the tonic). The ninth, the pad's ninth and the
    phrase-end lift are read where the chord stands (55% of dub techno's stabs and half its pads carried an A natural
    in C aeolian; ambient techno's lift was the tonic major); the lift is the key's IV over the tonic only (1,179 of
    3,417 lift bars sounded over another chord). A plan chord is its voicing moved through the scale, not by
    semitones (11.5% of records had a chord note outside the scale on the moving bars), and the bass's strong notes
    take the chord's root (on plain minor they took the ninth). The rootless voicing's ninth is the mode's own (a
    natural 9 in phrygian). The motif lead's cells, the night's quote, the vocoder and the drop riff sing in the
    record's mode (39% of vocoder records sang b3, 4 or b7 over the lydian pivot, 34% of festival riffs a P4). The
    default walk reaches the fifth (0 of 1,624 lines held one). A minor swing is home on every phrase downbeat (a
    three-bar cycle put a third of them on the borrowed chord) and the dorian loop is i-III-i-VII-i-iv. The fill run
    steps through the scale (23.7% of its notes were outside). The pad plays in the song form's middle8 and the strip
    form's dub phrase (384 of 4,590 padded records went silent there). Dark electro plays its contract's bass law (23
    of 50 played the EBM hammer). Soul house's sus voicings read the mode; the anthem exports in the record's key;
    the folk run walks the key, unshaped.
  - *The rhythm, inside its loop.* Braindance's acid line is written inside its odd cycle (789 of 815 records wrote
    notes that never sounded); the archetype pass never moves a default line onto a kick, and wraps in the odd cycle;
    the groove contract answers the loud third of the line, not every note; a polymetric perc 2 keeps its length;
    the dembow dodge never stacks two notes; the auto-gain reads the record that ships, after the harmonic floor.
  - *The instruments.* The 909 choke holds the open hat where it is (`cancelHold`; it restored the hit's level until
    the choke, 80% of open hats, the lane 9.1 dB hot) and lands with a closed hat that sounds. The sine under moog,
    motif, reese and wub follows the note's envelope (a click at every note's end). The felt's partials decay from
    their own attack (4-6 rose and held). The flip's slice length is buffer time (half its notes were cut short). The
    hollow "bp" colour reads the ladder's resonance as a ratio and is a level variant of its own (a bp 303 sat 8 dB
    under the plan); reese and motif re-measured over 40 records. The click's length reads its decay; a kit hit
    closes over its cap and is choked by a hold; the arp reaches the hall through a .5 send.
  - *The mix.* The chord dub line follows the transport (a ride walked its echo 33 ms a repeat off the grid). The
    eight voices that are not chords echo in a return of their own (theirs rode the chord channel's filter, level
    move, guard and trance gate). Every darkened ping-pong loop is flat (a +1.96 dB peak near 1.9 kHz rang 21.6 s
    where 15.5 was solved) and an echo throw's tail fades before its loop is taken apart. The mastering shapers are
    level-matched below their knee (glue +2.6 to +3.2 dB, dense +5.4 to +6.3, punch +6.8 to +7.9 -- a punch record
    2.3-2.75 LU hot), and the distortion arc rides the drive into a fixed curve with its level held (its curve was a
    +2.0 to +10.4 dB level ride, swapped per bar ahead of the clock). The lanes reach the deck filter together, 12 ms
    late (the bass was 6 ms ahead of the kick, the chords 6 behind); the duck lands on the heard kick, and knows where
    the last duck is without cancelAndHold. The bed and the drone have fader gains of their own (the mute enforcement
    rewrote their levels at NOW()). ECO's line round the pad's widener keeps its level; LITE applies ECO in full. The
    corners written as Butterworth are (-3.01 dB, not .7), and the deck's highpass rests as a flat fourth-order pair
    (`hpPark`: the resets parked it at .5 / .3 dB, +3 dB on 27 Hz under every record). The stutter opens on the beat;
    the closer fades the night to zero before the context stops.
  - *The scheduler.* Nothing is commissioned while a slam spins down (16 of 16 slams commissioned again, 12 got the
    wrong transition). The slam and the double drop open their fader on the downbeat. JAM plays at its record's
    tempo, and a release cuts back what it grew. The percussion orchestra plays on the percussion bus. A pad that is
    the motif keeps its level in an exposure. A chord the keys or strings touch play note by note is still one chord:
    one sub-octave, its velocity, normalised as the whole chord. One strike of a voice a step: the scan found three
    lanes landing on a pattern hit of their own voice, the sweep that tested them five more, all at a phrase's end
    (the bar's fill snare, the boundary's roll, the EDM build's roll, the fill accent and the boundary's perc figure,
    the percRoll edit, JAM's open hat on the pattern's, the turnaround's kicks on an odd cycle's): a pattern hit and
    the gesture own their step, the extras take what is left, draws taken either way. The ghost hat obeys the hat
    gates (470 lone ghost ticks on 130 of 208 records). The filter dip holds the filter for its length (on filter-ride
    records the ride wrote over it). No pickup plays into an engineered silence. The resampled loop opens a window a
    bar, from that bar's place, and plays as slices while the tempi disagree. A bass note is clipped against the line
    that plays on its bar.
  - *The music layer and the DJ.* The arrangement's markers -- the fill into a rising boundary, the eighth-bar fill,
    the turnaround, the jam, the ghosts -- are not generic edits and play wherever they are drawn (13.5% of the fills
    survived); the variations stay on the budget, and persistent no longer protects every section. A dealt record has
    its seed before the deal (every live vocal came from one library), and each library is one deck (about three
    repeats a night). A bridge is planned as the drums-only piece it is (60 of 60 carried the source's motion, 10% a
    drums-out bar). The interruption goes in an audible window with the motif heard before it and after it, or
    nowhere (29 of 150 never withheld). A theme develops with a move its lane plays (the break's and the anthem's
    'filter' and the pad's 'open' had no consumer; the anthem's 'distant' and the pad's 'open' now do). A sketch that
    wins reads its low end off its own line. A record out of the tempo crawl's reach is commissioned inside its band
    (12% sat 3-11 BPM outside it). A homecoming lands on 1, marked as the carried ones are. A replacing kit gets no
    hat or perc moves. A withheld hook silences the hook, not the other vocal events.
  - *Left as they are, with the reason.* The pad's register: dub and ambient techno's pads start at 49-92 Hz (median
    69) and on about 58% of their records the whole voicing sits under 110 Hz, in the bass's octave, over the pad's own
    55 Hz highpass -- a register decision, put to you with a proposal. The chord
    compressor never engages (its comment now says so). The duck still fires under a muted kick, the producer DNA
    pulls every bass toward a drive, RISK's extra can replace the sketched winner, the crowd pulls two ways, LOOP
    passes to the incoming in a blend, a festival theme's return can fall in a riff half, dembow/latin flags are
    inert: intent questions, not logic errors. The voices' resonances read as dB need a listening decision. A closed
    and an open hat on one step both sound (two states of one hi-hat): which wins is a decision.
  - *Tests.* Three new suites ask every fix of the engine -- `ca-scan-fixes` (the composer, 23 checks),
    `cb-scan-fixes-voices-mix` (instruments and mix, 24), `cc-scan-fixes-scheduler-dj` (scheduler and DJ, 23); v1.463
    fails every one of the 70. `br-one-owner-per-setting` knows `hpPark` is the DJ
    filter's. The fingerprint is re-baselined with the field-by-field comparison in its log. How it works, the
    architecture document and the system reference are brought to v1.464.
  Backup of v1.463: `_backup/v1.463/index.html`. **81 suites, 0 failed; the sound tier, 6 suites, 0 failed.**
- **v1.465** — **dub techno less full, and the open hat wins.** By request, after v1.464 ("Leave the pad (for dub the
  pad should be in the low register), open hihat that wins is good. Resonance is good. the dub techno style should be
  less full. It should not have chord changes. The dub stab chord should be like once every 2 measures. A 303 bass
  sound should never happen with this style. It now is too much regae in the chords on the afterbeat"). The pad and
  the resonances are left as they are.
  - *The open hat has its step.* A closed and an open hat on one step both sounded -- one hi-hat in two states, the
    open hat's onset thickened by a closed one (363 such steps over six records that share hat steps). The open hat
    plays and the closed hat stands aside, its draws taken, as JAM's substituted open always did; the ghost hat stays
    off the open hat's step, and the open hat chokes the one still ringing itself, as the closed hat that shared its
    step used to.
  - *Dub techno holds one chord.* The style declares it in the registry (`chordChanges:false`, profile and contract):
    the plan stays on the home chord all record -- no swing (45 of 400 records swung), breakdown shift, loop or
    progression, no phrase-end lift -- with one voicing (no rootless voicing under the bass and rooted where it
    rests), and its resampled performance keeps its upper voice still.
  - *One dub stab every two bars.* `stabEvery:2` in the registry: the record writes one stab from a one-hit template
    and plays it on the second bar of every two, where the dub plan's phrase-end throws land. No skank (the reggae
    afterbeat on every beat: 56% of the style's records), no corpus stab rhythm (four hits a bar was the commonest),
    no chord cloud (a sustained swell of the dub chord every two bars over the stab, on 28%). Nothing else adds a hit
    -- not the phrase's answer or pickup, not the music layer's pickup, not the 'echo' cue, which throws the stab into
    the delay instead -- and the cycle is read by everything that plays the chord lane: the stab lane, its resampled
    performance (one stab, no pickup), the MIDI export, the dub plan (a gap always rests a stab), the exposure (it
    rests every other cycle rather than every stab) and the auto-gain. Measured through the scheduler: one stab in
    every two-bar pair, on its second bar, 0 of 210 pairs with more.
  - *The sub alone.* The bass pool is the sub (profile and contract): the moog -- a resonant saw ladder (Q 5.5-8 dB)
    under a moving cutoff and a drive, the acid sound -- was on a quarter of the style's records. A blend led by dub
    techno takes the same pool.
  - *Tests.* New suite `cd-dub-techno-thinned` (12 checks; v1.464 fails every one). `bz-gaps-closed` asks the skank's
    breath of a dub stab record given the skank, since no style declares one now; `cb-scan-fixes-voices-mix` lets a
    choke land with a hat strike of either state; `r-planner-and-streams` compares the export on the stab bars; the
    sound tier's level plan measures the pad engines as means over 24 records (the ensemble pad spreads -20.1 to
    -18.2 LK over its records, and the lab's first ensemble pad had moved from -20.0 to -18.2 with the mean at -19.1).
    Fingerprint re-baselined: the 8 dub techno records of 424 differ, the other 416 are identical. How it works, the
    architecture document and the system reference are brought to v1.465.
  Backup of v1.464: `_backup/v1.464/index.html`. **82 suites, 0 failed; the sound tier, 6 suites, 0 failed.**
- **v1.466** — **the kick is OpenKick, and the kick-drum-engine.md levers are pulled.** By request: "Replace the
  current kickdrum engine, with the one attached her, and afterwards implement the suggestions you made in the
  kick-drum-engine.md document". The v1.465 kick (described and measured in `kick-drum-engine.md` before this change)
  was three Web Audio layers with a fixed 110 ms glide, a fixed sub layer that set every kick's length (a ring of
  260-280 ms on 80% of records) and a fixed noise click, four drawn numbers, and the producer's DNA pulling two of
  them to one value; two records' kicks differed by a median 2.4 dB in spectral shape and 3.1 dB in envelope, where
  two samples of a kick library differ by 10.2 and 10.9.
  - *The engine.* The delivered OpenKick engine (`openkick/openkick-engine.js`, with its `ENGINE.md` and self-test,
    kept in `openkick/`) is embedded in the page with only its UMD wrapper replaced by one `const` -- in the tools that
    evaluate the script inside a Node module it would have taken over `module.exports` -- and passes its own self-test
    there on all seven presets. A record's kick is an OpenKick patch, rendered offline into AudioBuffers when the
    record is commissioned -- in a worker built from the engine's own source (ENGINE.md: "render ahead of time, or in
    a Worker"), so the scheduler never waits for it; without a worker on the main thread in small tasks with the
    scheduler's window widened; all at once in an offline render -- cached per sample rate and patch (128 hits, never
    a patch a deck is playing or the DJ has queued), and played as one buffer source and one gain per hit: two nodes
    where the old kick built seven (nine driven). A deck that loads a record whose base hit is not ready renders it
    there; a hit whose variant is still with the worker plays the nearest ready one. A new hit fades the one still ringing on its bus over the
    patch's choke (2-8 ms), in time order whatever order the hits were scheduled in -- a triplet kick is scheduled
    before the pattern kicks it falls between.
  - *The level.* `LEVEL_PLAN` has a kick lane: every patch is rendered to the v1.465 kick's own level, measured (-17.3
    LK at v .7, the mean over 60 records), so the mix keeps its balance, unless that would put its peak over 1.35 at
    velocity 1; the short families sit 1-3 dB under by their own `lvl`. Velocity scales the level exactly, as it did,
    and a family may let it colour the tone too (`vel_noise`, `vel_decay`, `vel_depth`, and `velDrive` for the
    saturation): a ghost note of a played kick differs from its accent by 8.9 dB after matching level.
  - *A kick voice for every style (lever A1).* `KICK_FAMILY_DATA` -- twenty families (909, house thump, deep, tight
    minimal, dub, driven techno, industrial, 808, 808 boom, punch, psy, trance, big room, hardcore, played, lo-fi, blip,
    glitch, afro, gqom), each a set of fixed OpenKick settings and drawn ranges, a tuning rule, a tempo exponent, a
    kit range and a level offset -- in the registry, read through the recipe; every style profile names its `kick`
    (a family, or two weighted, with its own ranges over the family's); seven contracts that name their kick force it
    (`kickFamily`: hard techno and big room techno driven, minimal 909 the 909, footwork the 808 boom, chillwave,
    organic beats and jazz electronic the played kick) and their contract checks read it.
  - *The drive is an amount (A2).* `kickDrive` true draws the family's saturation range (36-79% over the driven styles'
    records), a range draws that, and a contract's `false` zeroes the saturation, fold and square.
  - *The rumble that is the low end (A3).* `rumBody` on hard techno and big room techno (profile and contract): the
    composer's sustained class no longer takes .8 of it and `musicLowEnd`'s sustained cap no longer holds it at .25 --
    all 24 hard techno records and 23 of 24 big room records sat at .25, 11-12 dB under what their contracts ask; they
    now keep 1.0-1.7.
  - *The fixed parts are parameters (B).* The glide (5-190 ms over the records), the body's decay and curve, a second
    oscillator, the click's filter, colour and length, a knock, shell resonators, texture, EQ and saturation are all
    the patch's. The kick is **tuned** to the record's tonic or its fifth inside the family's pitch range -- every
    record of the 19 tuned families (805 of 848; the glitch family is untuned), read off the engine's own pitch track
    at 300 ms, where a drifting 808 boom (it starts sharp by what it falls by then) sounds its note -- so the tail
    follows the key: 41-62 Hz over the middle 80% (it was 34-41 whatever the key). Its decays **follow the tempo**, x(126/bpm)^tempoExp within x.72-1.15.
  - *The producer leans (C1-C2).* The DNA's kick decay and click scale the style's own values by the square root of
    their ratio to the producers' mean instead of pulling them 78-86% of the way to one number (VELDT's kicks 16% longer
    and 28% softer than KASKO's on the same seeds; one producer's tech house decays span 56-85 ms, where v1.465 held
    them within +/-4%), with the same two jitter draws, so the rest of the DNA stream is unmoved; `kickF` leans the
    sweep by half of 12*log2(kickF/154) semitones.
  - *KICK TONE more often (C3).* Every producer's motion list moves `kickTone` up (KASKO first), the kick-led styles
    (hard techno, big room techno, psytrance, minimal 909, tech house, rubber techno, gqom) list it, and the planner
    draws it with the musical lanes where the style lists it: it lands on 21% of records (6.3% at v1.465) and on four
    in five of the kick-led styles'. A move is rendered as a variant of the record's patch (click x m, decay x sqrt m).
  - *The smaller items (D).* The triplet kicks (gqom, jersey club, footwork) play the bar's `kickV`, KICK TONE and all;
    the kit kick plays at a level drawn per record from the style's or the family's range (.19-.68; .5 everywhere at
    v1.465).
  - *What it touched.* The bass and pad highpasses follow the tuned kick, as the low end's rule says (`lowEnd` on 102
    of 424 records, a split crossover on 3): on the sustained records the bass highpass moved from 65-75 Hz (median
    71) to 70-95 (median 83), 13 of 99 at its 95 Hz ceiling in the high keys, where the kick now plays the tonic's
    fundamental. The kick draws from its own stream (`seed^0x4B49434B`) and the main stream still spends the four
    draws the old kick took, so the rest of the record stays put: compared field by field over 424 records, what
    differs is the kick, the rules (the recipe carries the families), the palette fingerprint and the new `rumBody` on all, the motion plan on 171,
    `lowEnd` on 102, the rumble on 16, the bass on 3 -- no hat, percussion, chord, pad, bass line, arrangement or
    harmony. The deck panel and the log describe the kick (`kickDescribe`), the style rules panel its profile, the
    bench the producer's sweep lean; How it works counts the families.
  - *Measured* (`tools/kick-lab.js`, rewritten for the patches, 848 records): two records' kicks now differ by a median
    8.9 dB in spectral shape and 11.0 dB in envelope -- a sample library's 10.2 and 10.9 -- and two of one style by 4.9
    and 4.3; the ring (to -40 dB) runs 210-850 ms over the middle 80% of records. `tools/kick-gallery.js` writes every
    style's kick to `kick-gallery/` (three records, a ghost note and a KICK TONE move each) for listening.
  - *Found in review* (an independent check of the change): the 808 boom's droop left its tail a median 1.5 semitones
    flat of its note (tuned now to the note it sounds 300 ms in, the droop 1-3 st instead of 2-5); the variants rendered on
    the main thread under the normal 140 ms window (the worker, and the widened window without one); a second cut of
    one hit could reopen its gain where a second `stop()` throws (old WebKit: the cut now clears what an earlier cut
    scheduled); a commission could evict a queued record's kick (pinned now, and the cap raised to 128); the
    producer's lean could take the sweep to 49.4 semitones (held at the engine's 48).
  - *Tests.* New suite `ce-openkick-kick` (33 checks: the engine and its self-test, the registry, the patch -- tuned as
    it sounds --, the voice, the render worker's message path and the main thread without one, the choke, the
    scheduler, the rumble; sections 2-7 fail on v1.465); `z-how-it-works` counts the kick families;
    `se-level-plan` holds every family to the plan (`tools/lib/levels.js` measures the kick by family). Fingerprint
    re-baselined with the field-by-field comparison in its log. The architecture document, the system reference and
    `kick-drum-engine.md` (rewritten for the new engine) are brought to v1.466.
  Backup of v1.465: `_backup/v1.465/index.html`. **83 suites, 0 failed; the sound tier, 6 suites, 0 failed.**

- **v1.467** — **START works again: the browser was given half a script.** By request: "Clicking 'Start the set'
  doesnt do anything". v1.466 embedded the OpenKick engine with its header comment as delivered, and the header's
  usage line holds a closing script tag. A browser's HTML parser ends a script at the first closing script tag it
  meets -- inside a JavaScript comment as well -- so the page's script ended at line 10688, in the middle of that
  comment: a syntax error, and none of the app ran. START had no handler and the opening screen stayed.
  - *The fix*: the header's closing tag is written with a backslash. The header sits outside the engine's factory,
    so inside it the engine is still the delivered file, byte for byte.
  - *Why every suite passed*: each read the script out of the file up to the LAST closing tag in it, and evaluated it
    inside a function -- never where, or as, the browser runs it. `tools/lib/page-script.js` now reads the script
    where an HTML parser ends it, for the harness, `tools/lib/page.js` and a new pre-flight in `run-all`: a closing
    script tag, or a comment opener, inside the script is an error that names its line, before any suite runs.
  - *New suite `a-start-button`* (14 checks): the page as a browser has it. The script, read where the parser ends
    it, is the whole script and compiles; run as a classic script (vm: its declarations in the global scope, where a
    script element puts them) it runs to its end and wires START; pressed through the button's own handler, START
    hides the opening screen and starts the clock, and a minute of the clock plays the record and its kicks with no
    step thrown and no failure swallowed; with a browser's Worker emulated on a real thread (messages cloned, the
    samples transferred), the kick's render worker starts, answers every job, and no kick is rendered inside the
    scheduler. It fails on v1.466, and so do two new checks in `ce-openkick-kick` (35 checks): the delivered header
    would end a page script early; the page's copy does not.
  - Composition unchanged: the fingerprint holds (9bf98a28-5e9bdc39). No browser could be driven from here, so the
    page was checked as a browser parses it and run as a browser runs a script; the first real check is yours.
  **84 suites, 0 failed; the sound tier, 6 suites, 0 failed.**

- **v1.468** — **the ensemble's stab is a dark poly stab, and deep minimal's chords carry more effect.** By request:
  "Can you improve the synth sound on the chords track in the following song, it sounds really corny" (a deep
  minimal record, seed 761754385, its stabs the saw ensemble: an Am7 on the offbeat, A3-G4), answered with "every
  saw-ensemble chord", a "dark poly stab", and "increase the amount of effects (e.g. ping-pong delay) on the synth".
  - *What was corny.* Struck, the ensemble was a supersaw: five oscillators a note (the outer pair 10-15 cents out),
    three drift LFOs and a pitch sag, a resonant filter (2.1-3.7 dB of emphasis) snapping open to 1.35-1.85 x the
    cutoff, the stack fanned to +/-0.7, and a breath of noise on top -- the trance stab. On the record's chord its
    spectral centroid was 2.1 kHz (the chord lab, magnitude-weighted), where the dub stab sits at 0.87 and the rhodes
    at 0.51.
  - *The poly stab* (`chordPolyStab`): struck -- a stab or a pluck -- the ensemble is now a Juno / SH voice. Per note
    the record's waveform and one partner 1.5-4.5 cents off (0.4 x the drawn detune), a saw beside a square or a
    triangle (the Juno's saw-plus-pulse); one slow drift of a cent for the chord's partners; no sag, no breath. The
    same per-note drive into a 24 dB lowpass: a first stage with 0.5-1.5 dB of emphasis, a flat second stage, its
    corner 300 Hz + 0.36 x the cutoff (about a third of the ensemble's), snapped open to 1.45-1.8 x that in 5 ms and
    shut again in 70-150 ms (a pluck 50-90): the snap is the attack, the body is dark. The section's openness, the
    velocity and the chord filter's moves still reach it through the cutoff. Narrow: the note on its seat, the
    partner within +/-0.22 of it. On the record's chord: the centroid 2.1 kHz -> 0.72; over a hit (power-weighted,
    a mid-open section) 530 Hz in the first 30 ms falling to 330 by 100-250 ms, where the supersaw stayed at 700 ->
    560; the attack 4 dB punchier (6 ms against 20) and the body gone sooner; its drive's distortion -29.1 -> -31.4
    dB. Held -- pad mode, on the chord lane or the pad lane -- the ensemble is unchanged: a pad is the room.
    Of the 38 styles that list the ensemble, 31 play it struck and change (trance, festival EDM, hard techno and
    acid among them); 7 hold it only (chillwave, night bus, gqom, pop ambient, progressive house, deep reggaeton,
    uplifting trance) and do not.
  - *Its level*: `POLY_STAB_LVL` 3.38, `POLY_STAB_TRIM` square .559, triangle .726 -- the level lab puts every
    waveform at the plan's -20.0 LK at v .7 (it is the chord lane's reference voice).
  - *Deep minimal's effects*, in its profile (`chdFx:{dly:1.8, rev:1.35, ring:1.4}`), carried on the record as
    `voice.chd.fx`: factors on the chord's sends applied after the producer's pull (it takes them ~80% of the way to
    his numbers, so a range drawn before it would barely have survived) -- the send into the deck's dotted-quarter
    ping-pong x1.8 (at most .95), the hall x1.35 (at most 1.2) -- and the echo's ring time x1.4 (`chordEchoRing`), so
    it lasts where pads would have shortened it. A dry producer's record is still the drier one. On the reported
    record: the echo send .43 -> .78 (+5.1 dB), the hall .48 -> .64; over 40 deep minimal records the echo send a
    median +5.1 dB; on the bars that carry a stab, the echo and room went from 15.4 dB under the stab to 11.4. The
    chord lane is 2.6 dB louder in all (the echo), the mix's level unchanged, the chord guard idle. Shown in the style
    rules panel (colour: "chord effects").
  - *Listening*: `chord-audition/` holds the record before and after -- four dry hits, the chord lane alone over
    the peak (bars 52-59) with its effects, and the mix.
  - *Tests*: new suite `cf-poly-stab` (24 checks: the poly stab's oscillators, detune, filter, image, breath, pluck
    and level constants, the held ensemble unchanged; deep minimal's factors on 40 records against the same records
    without them, the producers' order, the ring, no other style moving; 10 fail on v1.467). `bi-chord-pad-voices`
    checks the square and triangle blend and the breath on the held ensemble, where they still are, and adds the
    struck voice; `bm-chord-motion-heard` asks the space move's ring against the record's own ring at rest (deep
    minimal's rings longer at rest now). Fingerprint re-baselined (1462656e-a4327829): over 424 records the 8 deep
    minimal ones differ in their chord voicing, the rules and the palette fingerprint; nothing else.
  **85 suites, 0 failed; the sound tier, 6 suites, 0 failed.**

- **v1.469** — **two records at once, shown: the arrangement in two strips, the grid with two patterns.** By request:
  "when the system mixes between two songs, show the arrangement of both songs ... including something for the grid?
  Maybe fade one pattern out, the other in, and the arrangement shows temporary two lanes?", then "yes" to the design.
  - *What the views read* (`uiTrack`, `uiAt`, `deckMixAt`, `laneShare`). Every lane is drawn at the share of it that is
    heard: the deck's fader and cut, the isolator band it falls in (200 Hz and 2.5 kHz) with the hands' gesture on it,
    the two 24 dB DJ filters. Those params have a dozen owners -- the crossfade, kick discipline, the swaps, the parks,
    the watchdog, the gestures, the slams -- so instead of asking each to report, each deck's ten params keep a short
    log of what is scheduled on them, and `uiAt` evaluates it as Web Audio does (a set steps, a ramp interpolates, a
    target approaches, a cancel drops what follows, a write to `.value` is a set now). The views cannot disagree with
    the sound, and the suites see the same as the browser.
  - *The moment* (`blendView`): both decks playing, the incoming the deck loaded last; which bars overlap, from where the
    overlap starts (`state.mixWin`, written by `mixWinStart` where a blend or a double drop begins), how far it has gone,
    the move in words (`TRANS_FX_LABEL`, which the DJ log now reads too) and where its bands trade.
  - *The arrangement*: two strips, the outgoing above, the incoming below, each its own whole timeline and playhead, its
    lanes compact (rows of 22, the single view's 26) in a panel that grows at most 1.7x -- once, smoothly -- each lane
    at its share (a lane out of the mix stays faintly there); the overlap tinted on both and joined by a band through
    the line between them: the move, its length, a progress bar with its trade marks. After the handover the two strips
    fold into the incoming's single view (0.7 s; none in ECO). `arrLanes` and `arrBuild` come out of
    `buildArrangement` for it; the motion rows wait for the single view.
  - *The grid*: each cell carries both patterns -- the outgoing's hits as fills, the incoming's as outlines from the
    first bar of the overlap, filling as its share arrives -- each row at its share on each deck, so the kick and bass
    rows change hands at the swap, the hats follow the crossfade, a hit both records share stays solid. `gridCellOf`
    comes out of `paintGrid`; `gridDualSync` owns the grid while the overlap lasts.
  - *Checked in a browser*: a preview of the page staged at 62% of a highs-early, lows-late blend, screenshotted from
    the file preview -- the outgoing's hats dimmed and its lows still on, the incoming's lows held and its hats bright,
    in both views.
  - *Tests*: new suite `cg-blend-view` (20 checks: the param log against Web Audio's rules; a plain blend through the
    scheduler -- the decks, the bars, discipline at a quarter, the trade past half, both grids, both strips, the fold;
    a bass swap, a wizard cut and a double drop; no blend view for one record or on the bench). Composition unchanged:
    the fingerprint holds (1462656e-a4327829).
  **86 suites, 0 failed; the sound tier, 6 suites, 0 failed.**

- **v1.470** — **the night starts in the house window, and the tape's wow is the record's, and a pitch.** By request:
  "I have the feeling that in the current default state (I'm talking about the 'what plays next' section) the DJ-set
  moves too fast out of the danceable music selection. Make 'house' the default for the tempo slot", and, on a
  downtempo record (seed 1332212240): "the wobbling of the pitch in the chords track is a bit too much".
  - *The tempo window starts at house* (`TEMPO_WIN_DEFAULT`, 118-128): the state, the two fields and the preset menu
    open on it, so the walk keeps to the 31 styles whose band touches it (downtempo, drum & bass, hard techno, psytrance
    and 18 more wait until the window is opened); a night of 400 picks from deep minimal stays inside it. A resumed
    night keeps the window it had, the whole range included (`resumeTempoWin`; a night saved before v1.470 kept null,
    the old default, and resumes as it was).
  - *What wobbled*: not the felt piano (its own drift is 2.4 cents) but the deck's tape stage. A record's
    `mfx.flutter` is how far the deck's 6 ms tape delay swings, and a swinging delay bends the pitch by 2 pi x rate x
    swing -- the rate being the deck's flutter LFO, drawn at random when the deck was built, 0.9-2.3 Hz. So the
    reported record (a warble style: 2.17 ms) bent everything on the deck by 21 to 54 cents depending on which deck
    played it, fast enough to read as a vibrato; the held chords show it first.
  - *Now* (`TAPE_WOW`, `tapeWowSet`, `tapeWowRate`, `tapeWowCents`): the rate is the record's own, a slow tape wow of
    0.45-1 Hz from its seed, and the swing is solved from it so the pitch bends by 2 pi x 0.8 x flutter whatever the
    rate, on either deck: a warble record (downtempo; chillwave by its contract) 10-19 cents, lo-fi house's dying
    machine 8-15, an ordinary record's drift 2-8, vinyl night's floor 9.5. Measured through a real deck on the
    emulator (a 440 Hz tone): the reported record +/-18.9 cents at 0.65 Hz, where the old mapping gave +/-21 at 0.9 Hz
    and +/-54 at 2.3. The deck's LFO had not been exposed on its audio object (`fltLfo`; the first version of this
    change only deepened the swing -- the tone measurement caught it). Composition unchanged: the record's numbers and
    the contracts that read them (chillwave's tape drift, lo-fi house's degraded dynamics) are as they were.
  - *Tests*: new suite `ch-tempo-and-wow` (13 checks: the default window, the walk inside it, the resume; the record's
    rate and swing on two decks, the bounds over 300 records, vinyl night's floor) and, in the sound tier,
    `sg-tape-wow` (a tone through a real deck's tape stage: the reported record before and after, deck A and B, an
    ordinary record, vinyl night; `tools/lib/wow.js`, a `wow` job for the sound tier's child process).
  **87 suites, 0 failed; the sound tier, 7 suites, 0 failed.**
- **v1.471** — **the second scan's findings, fixed.** By request ("fix them all"), after the v1.470 scan for places
  where what you hear is not what is meant (`scan-v1.470.md`: 48 findings and one DSP suspicion, which real Chrome
  then confirmed). Every one is fixed, each measured before and after; what is left, with the reason, is at the end.
  - *First, v1.470's own regression: a request plays at its own tempo.* The house window clamped every commission,
    requests included: drum & bass came out at 128 BPM, hard techno, psytrance, footwork and dubstep 140 at 128,
    downtempo at 118, and a TONIGHT theme steered to members the window shut out (rave keeps 4 of its 13 inside it).
    A request for a style the window does not admit is now composed in its own band, the slam or the ride covers the
    jump, and the walk comes back into the window after it (requests in their own band 0 of 22 -> 22 of 22; after
    one, 24 of 24 walk records back in 118-128); a style the window admits is still clamped into window and band. A
    theme steers only to the styles the walk admits and says how many wait outside the window; the window is never
    opened for you. An interlude keeps the tempo it finds, so it is planned only where its style and the window admit
    that tempo, and never in place of a request (after a d&b request it was IDM at 174 BPM).
  - *A phrase counts from its section* (`phraseAt`). Two records in three have a section off the bar-0 grid (the
    punchy form's 12-bar groove, the rolling form's 20s and 12s, rominimal's 30s and 50s), and every phrase device
    counted from bar 0. On those records 57% of the eighth-bar fills fell four bars into a phrase while the bar before
    the next section had none; festival EDM's drops opened on one kick a bar with the riff eight bars late; every
    epic-form second peak entered on the hook's answer; 177 of 213 withholds ran across a section boundary, 125 of
    them a drop. Now the fill, the turnaround, the phrase-end lift, the hands' grid, the festival riff, the hook, the
    dub plan, the music layer's frame and its theme windows, the interruption, the break's heavy bar, the gesture's
    rest and the third deck's tool all count from the section (a phrase is 8 bars from the section's first, the
    section's last bar ends one, a tail under half a phrase joins the one before). Mid-phrase fills 2,579 of 4,547 ->
    0 of 4,974, turnarounds 901 of 1,255 -> 0; every drop opens on the riff; no withhold crosses a section. A blend
    trades on the incoming's phrase starts, preferring bars where the outgoing starts one too (`blendTrades`: a
    24-bar blend traded its lows 12 bars in, mid-phrase on both records; now 393 of 400 on both grids), and the blend
    view's marks show the real points.
  - *The fills that belong.* A borrowed ensemble fill on a two-bar loop fired every second bar and cancelled every
    fill into a rising boundary (chillwave seed 801: 5.8 snares on its odd bars, 0 on its even; 0 of 217 rising
    boundaries kept their fill): it is the phrase's turnaround now (`ensFillBar`), and no corpus or phrase fill
    cancels the boundary's (217 of 217). CONTRAST's two beats of silence stood down for a fill that never played
    (its kind "none", or no kick in the section): before 31% of drops into a peak neither was heard; now one always is.
    The live jam rides yielded to the variation budget and still claimed the bar (48 of 451 played): they stand down
    only for the motif now, and only a ride that plays claims the bar (132 of 460). One strike of the chord a step:
    the phrase-end lift no longer stacks on a stab at step 14, nor the fill run doubles the pickup's top note.
  - *The bass slides from where it was.* A slide's source was written with the note and never updated by the passes
    after it (26-83% of the groove styles' slides came from a pitch the line no longer played); the sub started both
    its layers from the target's octave (G2 to G1 swept 83 -> 49 Hz where both sit at 49); a lifted window lifted the
    note and not its source; and moog, motif and reese were in `BASS_GLIDE` with fixed oscillators. Now the written
    source is read again after the last pitch pass, the played source is the pitch this deck's bass last played (within
    four steps, this record), each sub layer starts from its own 40 Hz floor, moog, motif and reese glide over 70 ms
    (the psy pluck leaves the set), and every writer asks `BASS_GLIDE` before it writes a slide (the bassline's wub
    wrote them into the void). Played slides from another pitch 389 of 632 -> 0 of 511. The 303 goes through the bass
    highpass its low end sets, as every other bass note (`bassOutFor`; it went straight to the bus under a panel
    saying "highpassed at 70-95 Hz"). The moog's and reese's drives were a clipper -- three saws met a curve
    normalised for one, a deep minimal moog at +3.7 dBFS into it with 83,385 samples past its end in 8 bars --
    and are trimmed into the curve with the level made up after it (`voiceDrive`): -2.4 dBFS, 0 past it; the 303's
    curve is unchanged.
  - *The kick.* The log drum's knock is back where v1.465 kept it, under the log drum (`KICK_KNOCK_LVL` -3.8 dB, in
    the plan's kick offsets: -14.2 -> -18.0 LK a hit; amapiano seed 303's kick lane -16.4 -> -20.2). The gear change
    retunes the kick (a semitone-up variant rendered ahead with the record and pinned with it, used once its hit is in
    the bank: `kickShifted`), the low tom and the modular (`modularMidi`) -- they stayed in the old key through the
    last peak. At 24 kHz and below the tight and blip families' click filter ran away (up to 11 dB light): the click
    and noise filters are held under a fifth of the rate. The closer, CLOSE, typed codes, favourites and history
    replays render their kick when they are queued, not at the load inside the scheduler; a long boom renders to
    2.5 s (it was cut at 1.4, at -23 dB). Register B of the modular moves a fifth through the scale (a fixed +7 put a
    natural 2nd into the phrygian styles: 33 of 88 notes -> 0).
  - *A sketch is developed once, and the auto-gain hears the record.* An alternative sketch copied a developed palette
    and the producer's DNA ran over it again: KASKO's click +15% meant, +35% heard; VELDT's -18%, -32%; deep minimal's
    echo x1.76, x2.04; the pad's lowpass pulled twice; and all 144 alternatives of 48 commissions played their base's
    trim. A developed palette says so and is not leaned again, and every record works out its own trim. The trim itself
    counted notes, and at the first peak it widened the spread it exists to close (1.49 LU without the trims, 1.80
    with them). It is now an estimate of what is loud -- the kick and the bass as they play, through the record's own
    chain and producer's master (`autoGainLoudness`, fitted on 113 rendered first peaks, `tools/gain-lab.js`) --
    solved through the chain's squash (`autoGainTrim`, -6..+3 dB). On 28 records of 14 styles, on the integrated
    build: 1.68 LU without the trims, 1.16 with them (range 7.7 -> 5.5). A bridge is trimmed for the drums it plays,
    never lifted.
  - *The composer's smaller ones.* A dub-techno-led blend borrowed its partner's stabs or a held chord under the
    two-bar cycle (89 of 800): the cycle brings its own chord mode and stab patterns. The pad's ninth made a second at
    the bottom of the bed (82 of 121 pads): it is left out wherever it would sit under the low-interval limit. The
    archetypes' spread and top-late chords were struck together live: their articulation is now the touch (a 24 ms
    roll; the top note 80-93 ms late). Breakbeat electro's corpus kicks ignored "no kick on 2 and 4" (20 of 337
    records -> 0). The anthem is A-A-B-C, in the comments and on the deck panel; the lift cue says the chords turn over.
  - *The kit and the voices.* A sampled hit was its file's peak normalisation times a guessed factor: on the plan's
    meter a clap sat 13-16 dB over the synth clap, perc 3-11, the hats 3-7, the snare 0-5, and "layer", meant to tuck
    them under, put a clap 8 dB over. Each one-shot is now measured as it is decoded and played at the level of the synth
    voice its role replaces (`kitLoud`, `kitGain`, five kit lanes in `LEVEL_PLAN`; 316 files, each within 0.2 dB), a
    layer kit 7 dB under it. Without cancelAndHoldAtTime (Firefox) the 909 choke held the gain's default, an 11 dB
    step: the hat states its envelope and the fallback holds the envelope's own value (`envAt`; identical to the hold
    render). The pad's sub-octave had a stab's envelope, thumping 24 dB over a swelling pad: it swells with the pad,
    and the pad drops it under a playing bass (155 of 155 strikes kept it). A vox chop's gate closes where its syllable
    ends (a click on 16 of 16 short syllables). The pad lane is measured as it plays, its foundation included, at one
    gain behind it (`LEVEL_CAL.padLane`; every engine within 0.02 dB; the plan's pad figure is the warm lane as it
    always played, -18.4 LK, so no pad moved down). Strings play their release out (they were cut 27-34 dB under the
    peak); the air pad always sings toward "ah".
  - *The mix.* An oversampled WaveShaper delays what it shapes -- measured in Chrome 155: 128 frames at 2x, 192 at 4x
    -- and the drive's dry leg had nothing in it, so every throw, ride, build and burnout combed the record with itself
    2.9 ms apart (notches at 172, 517, 862 and 1207 Hz, 40-55 dB deep). The dry leg passes an identity shaper on the
    same oversampling (`dwsDryOs`); a census of the deck, the master and 715 driven voice shapers finds no other place
    a shaper meets its own bypass. The lows came back after the drop's first kick (the gestures were timed to the
    step, the music arrives 12 ms later: the kick -2.2 to -2.9 dB): a snap now completes as its beat reaches the
    isolator (a 55 Hz test kick -4.3 -> 0.0 dB). Every open lowpass parked resonant (the hats +3.0 / +5.0 / +5.6 dB at
    14 / 16 / 17 kHz): they park flat, the deck's pair as a fourth-order Butterworth, and open sits at 20 kHz
    (`lpOpen`; every lane within 0.3 dB to 17 kHz; the level plan does not move). The distortion arc's crush is a wet
    amount on one curve, on the clock (it swapped curves 0.14-2.4 s early). SATURATE takes its curve's gain back (the
    knob moved the set +1.6 -> +6.2 dB; now +2.4 at every setting, the default bit-identical), and MASTER sits after
    the finisher's colour stages, in front of its guard (it drove the transformer: -22.1 -> -19.8 dB of products at
    +1.9 dB). The arp echoes at its record's feedback; the vinyl needle drop is heard on a shut fader; vinyl night
    glides the wow instead of clicking.
  - *The handovers.* A blend's length was the outgoing record's and the DJ's alone. Now it takes at most a third of
    either record, and no more of a bridge or the interlude than its mix-in window (`blendShare`; the log names the
    bound): under VELDT the bridge comes in over 16 bars, holds the floor 24 and hands on through its own 16 (it was
    in on 48, alone 1 bar, out on 7 a bar into a phrase); on the full range 33 of 41 records held the floor alone for
    less than a third of themselves, now 0 of 24; a 48-bar blend no longer outlasts a 44-bar record. The record that
    takes over checks for its commission on its takeover bar, a blend waits for a free deck, the bridge's station ID
    and siren count from the bar it went live (5 of 5 IDs alone; sirens again), and FORCE blends from the next bar.
    Hyperpop's and jersey club's final peak keep their last four bars (the "last 8 bars are the outro" rule took them on
    40 of 40). A rewind is a tape slowing to a stop: the delay grows as the square of time, so the speed falls to zero
    (it held -9.7 semitones at one speed); the cut lands as the tape stops (0.3 s came back at full level), the record
    plays into the stop, the drop comes on the next downbeat at the groove (it was 18 sixteenths), and the trigger
    counts from where the record went live (MIRA and VELDT never rewound). The slam's spin-down is the same stop. A
    slam's first step has the new tempo's length (the drop's downbeat was 38 ms late or 32 early); a finished record's
    303, drone and bed stop at its end (890 ms early in a double drop); LOOP no longer restrikes a pad that still rings
    (five deep).
  - *The DJ.* A replayed code picks its chops from the same slices (`sliceFamily` on its own stream: 133 of 240
    replays differed, now 0). The key walk reads the key a record plays, its label's root under its style's mode
    (`camPlayed`: one handover in six was two or three steps off as heard, G dorian soul house beside C phrygian
    gqom; now none but the designed lifts), and so do the closer, the judge and the vocal matching; a record whose
    pivot lands off the walk's key is written again once (`composeOnKey`). The floor can be flat (the crowd lives at
    50-99 and "flat" was under 44: `CROWD_FLAT` 56, two or three asks a night). A night whose clock starts at 0 leaves
    the doors. CLOSE during a blend plans from the record coming in. A long ride down opens the commission window
    sooner (`rideAhead`: a 20 BPM ride ate half the blend). A guest's sketches and replays are the guest's (27 of 40
    credited to UNIT MIRA). Hypnotic techno and rominimal throw no acapella (`acapella:false` in their contracts).
  - *Left, with the reason.* Phrase counting from bar 0 remains where moving it would rewrite every record's harmony
    (the progression and its fast tail) or is a design of its own (the mantra, the vocoder halves, FOCUS's four-bar
    blocks, the echo-throw phase). Lanes that pass a 2x shaper still arrive 2.9 ms after the others in Chrome (a robust
    fix needs a measured latency and would delay every other lane); the sub's driven harmonic against its dry sine,
    and the resampled loop's bake, carry the same lag. The motif's wavefolder still clamps on two-saw peaks. The
    Firefox fallback of `duckRumble` holds as before. Section-change vox shots still play on the vocal-averse
    contracts. The samples are not in the auto-gain's estimate (the ears correct them live).
  - *Tests.* Seven new suites -- `ci-scan471-phrase` (19 checks), `cj-scan471-composer` (18), `ck-scan471-bass-kick`
    (25), `cl-scan471-mix` (25), `cm-scan471-dj` (22), `cn-scan471-transitions` (29), `co-scan471-instruments` (21)
    -- and two in the sound tier, `sh-scan471-bass-kick` (4) and `sj-scan471-instruments` (6); every section fails on
    v1.470. New tools: `tools/gain-lab.js` (the auto-gain against rendered loudness), `tools/lib/spin.js` (a tone
    through a rewind or a spin-down), `tools/lib/voices.js` (single voices at their edges); `tools/lib/levels.js`
    measures the knock, the kit and the pad as it plays. Updated, each for a reason given in it: `ae-lane-resting`,
    `bw-harmony-every-section`, `ca-scan-fixes`, `cc-scan-fixes-scheduler-dj`, `ce-openkick-kick`, `cg-blend-view`
    (the trade is read at the mark the view shows), `d-closing-plan`, `se-level-plan`. The fingerprint is re-baselined
    with the field-by-field comparison in its log. How it works, the architecture document, the system reference and
    kick-drum-engine.md are brought to v1.471.
  Backup of v1.470: `_backup/v1.470/`. **94 suites, 0 failed; the sound tier, 9 suites, 0 failed.**
- **v1.472** — **segment motion: several tracks at once, and a MOTION knob.** By request: "The segment motion aspect
  could in general be 'more'. The effects could have more impact, work on more tracks" -- and, asked how, "several
  tracks at once" and "a MOTION knob, default higher". Measured over 300 records at v1.471: in an average bar 0.83
  tracks were moving (0.99 in the sections that move at all), 59% of bars had a move under way, and a record touched
  a median 4 of its 9 tracks.
  - *Group moves* (`MOTION_GROUPS`). One gesture on several tracks together: the **music's filter** (the chords, the
    pad, the arp and the modular, and the bass's harmonics -- a sub's sine stays clean), the **music's space** (the
    chords', the pad's and the vocal's echo and hall), the **drums' level** (hats and percussion) and the **drums'
    tone** (the hats' filter and the percussion's). One direction, one size, one ramp, written as one move per member
    (`grp`), each inside its own kind's bounds; a group is drawn half the time one can be (about a third of what
    plays), the musical ones four times in five, and a section's first move stays musical where it can be. The arp
    has a filter move of its own now (`arpFilter`, the arp's and the modular's lowpass, singing as it closes), which
    the music's filter reaches.
  - *The MOTION knob*, in the booth beside JAM RATE: 0-200%, at **150%** by default, and kept with the night. The plan
    holds every move the knob can reach, ranked as drawn; the knob plays the first so many of each section (at 150%
    two, four and five where the plan's own size is one, two and three; at 200% three, five and eight) and scales how
    far each goes -- its distance from home in octaves and decibels, times the amount, inside its kind's bounds. The
    knob is playback: turning it changes the record that is playing from the next bar, and the arrangement view
    redraws with it; the plan, the record and its code do not depend on it (`musicMotionPlan`, `motionDepth`). A move
    the knob's choices would turn round (a rise from a cut the knob left out) is not played, the kick's tone keeps the
    steps rendered for it (every step the plan can reach is rendered ahead), and the moves past the plan's own size
    leave the chord lane's level, dub return and echo alone.
  - *Measured at 150%, the same 300 records*: 2.10 tracks moving in an average bar (2.65 where a section moves; 3.3 at
    200%), 70% of bars with a move under way, a median 6 of 9 tracks touched; 17 moves a record, against 7.4.
  - *The ramps are even in octaves and decibels*: a value is a factor, and a straight line between two factors spent
    its travel at the low end (a filter opened from x0.4 to x3.0 moved its first octave in the first 15% of the ramp).
    Now a sweep is straight in the log, as a hand on a filter or a fader is heard.
  - *One section, one story* (`motionCohere`): where the groove filter closes, the lowpasses it rides (chords, pad, arp,
    percussion) do not open in the same section, and where one of them opens the groove does not close -- with more
    moves a rhodes ended its groove brighter (x0.8) while the groove closed to x0.1.
  - *The chord lane's headroom, as it plays.* The shared headroom of the chord lane's level, return and echo (v1.460)
    is worked out again bar by bar for what sounds, the chords' filter opening counting at ^.3, the level yielding last
    (`motionPart`). Over 24 first peaks the chord guard took more than a decibel on 1 bar at 150% and at 200% (2 at
    100%); v1.471 on the same 12 records it measured, 15 (a dub techno peak 6.2 dB deep, a garage one 2.4).
  - *Tests.* New suite `cp-motion-groups` (22 checks: the groups, the tracks moving, the knob's count and depth, the
    plan's independence from it, no jumps at any setting, the chord headroom, the kick's tone steps, the slider, the
    night and the view). Updated for the plan the knob plays from: `bf-motion-on-musical-lanes` (what plays; the first
    drawn move; 38% on the drums at the plan's own size, 46% at the default), `bl-arrangement-motion-rows`,
    `bm-chord-motion-heard` and `bo-chord-space-distance` and, in the sound tier, `sc-chord-space-heard` (the chord
    moves they listen to are placed by hand on the reported records, since the planner's draws moved). Two v1.471
    misses, random in a simulated night, are closed: `br-one-owner-per-setting` knows the tape stop's and the crusher's
    writers, `bq-only-heard-is-processed` counts the crusher on a crushing record. Fingerprint re-baselined: over 424
    records only `music.motion` moves.
  Backup of v1.471: `_backup/v1.471/`. **95 suites, 0 failed; the sound tier, 9 suites, 0 failed.**
- **v1.473** — **keep it danceable: a rhythm option, four on the floor by default.** By request: "Not all styles
  are danceable ... After 15 minutes it can be that the system has deviated to a song which has the correct tempo, but
  is not really danceable (the 4 on the floor). Could you suggest and add an option to keep the set danceable?"
  Measured at v1.472: the house window (118-128, the default since v1.470) admits 31 styles, and 12 of them are not
  four-on-the-floor -- UK garage's two-step, electro breaks and emotive breaks, detroit electro and dark electro, IDM,
  gqom, bass pop, raster, braindance, electronica, jazz electronic. Over 40 simulated nights of the walk 37% of its picks
  were one of them, on every night, the first at a median 33 minutes; a 120-minute night through the scheduler played
  20 of its 46 records off the floor, the first at 32 minutes (braindance), with 8 blends into one and an interlude.
  - *The option*: **rhythm**, in What plays next under the tempo window -- **four on the floor** (the default) or
    **any rhythm**. Four on the floor admits the styles whose profile is four-on-the-floor (`STYLES[n].fourFloor`, the
    registry's own flag; 19 of the 31 in the house window). It sits in the walk's gate (`danceOk` in `themeOk`, so in
    `walkOk`), so it holds wherever the gate decides: every step of the walk, a chapter jump, the night's phase pools,
    a theme's steers, the blend partner, the floor's asks, and the nearest-band fallback when the window admits nothing
    (`tempoNearest` takes the floor's styles first). No beatless interlude is planned while it is on. Every record of
    those styles keeps its kick on beats one to three, and all but about 2% on the fourth too, which the licensed
    broken exception moves (afro house's, and a blend's whose contract does not hold it).
  - *A request still plays* whatever it asks for; the log says when it is not four-on-the-floor, and the walk comes
    back to the floor after it.
  - *Switching* to four on the floor while a record off the floor plays steers out of it, as the theme picker does;
    any rhythm lets the two-steps, the breaks and the electros back in. The night keeps the setting (a night saved
    before keeps the default). The theme picker says how many of a theme's styles wait while the rhythm is kept
    danceable (under the house window rave keeps 1 of its 13; every theme keeps at least one).
  - *The floor asks for what the walk can give.* A flat floor drew its ask from the record's harder neighbours whether
    or not the walk admitted them -- on tech house electro breaks or UK garage, 8 of 29 asks -- and the walk never gave
    them; it now draws from what the walk admits, the window and the theme included.
  - *The closer needs no gate*: the closers that reach the house window (ambient, dub and hypnagogic techno, 118-124)
    are all four-on-the-floor, and the others top out at 116 BPM, so one of them closes only a record that already
    plays under 118.
  - *Measured*: the same 40 nights, 0 of 960 picks off the floor; 160 commissions on low arcs, none off the floor, no
    blend partner off it (0 of 88), no interlude, every record's kick on the beat (159 on all four, 1 with its fourth
    moved); the same 120-minute night through the scheduler, 43 records, none
    off the floor, no interlude, 5 bridges against 10. With any rhythm the walk is v1.472's, but for the floor asking
    only for what the walk admits. The records themselves are unchanged: the fingerprint holds without a re-baseline.
  - *Tests.* New suite `cq-dance-floor` (18 checks; every section fails on v1.472). Updated: `aq-v1405-fixes` asks the
    interlude's bookkeeping on a night with any rhythm, and `bx-curation-runs` walks the whole graph (kept to the
    floor, the groove contract decided all twelve of its commissions and the judge it checks was never reached). How it
    works, the architecture document and the system reference are brought to v1.473.
  Backup of v1.472: `_backup/v1.472/`. **96 suites, 0 failed; the sound tier, 9 suites, 0 failed.**
- **v1.474** — **the beatless interlude on a four-on-the-floor night.** By request: "Allow beatless interludes when
  'four on the floor' is on." v1.473 held the night's one interlude back while the rhythm was kept four-on-the-floor;
  it comes again at its old odds -- once a night, on a low arc, 12% a commission from the sixth record on, where its
  style and the window admit the tempo it keeps. With the rhythm kept it is in the style the walk chose, which is
  four-on-the-floor: 16 bars of chords alone and 24 with percussion and bass, both kickless, then a 12-bar re-entry
  with the kick and the hats back (the one beatless style, pop ambient, is off the floor). The rhythm select's title
  and How it works say so.
  - *Measured*: 160 low-arc commissions planned 12 interludes, all four-on-the-floor, kickless, the kick back at the
    re-entry; three simulated two-hour four-on-the-floor nights through the scheduler played one in two of them (deep
    minimal at 72 minutes, robot pop at 46), and no record off the floor.
  - *Found, not changed*: on a four-on-the-floor night robot pop has no neighbour the walk admits -- its own are detroit
    electro, electro breaks and raster -- so once a jump lands there the walk stays until the next chapter jump: 8 to
    13 records running, 18 to 29 minutes, on all three nights. Over 40 walk-only nights the longest run of one style is
    a median 6 records, 4 with any rhythm. EBM and festival EDM have one admitted neighbour each.
  - *Tests.* `cq-dance-floor`: the interlude's check is turned round -- it comes, in a four-on-the-floor style, kickless,
    its kick back at the re-entry -- and fails on v1.473. `aq-v1405-fixes` is back as it was in v1.472. The VELDT nights
    of `cn-scan471-transitions` walk the whole graph: kept to the floor a night has fewer bridges (no grid change to
    bridge), and the house-window night drew one where its checks need three.
  Backup of v1.473: `_backup/v1.473/`. **96 suites, 0 failed; the sound tier, 9 suites, 0 failed.**
- **v1.475** — **a dead end is left after a record or two.** By request ("Do 2", of: drop robot pop from the floor, or
  keep it and have the DJ leave it after a record or two). Robot pop qualifies for a four-on-the-floor night -- its
  profile and contract are four-on-the-floor, a "metronomic four-floor pulse", and every record has its kick on all
  four beats but for an 8-bar middle 8 -- but none of its neighbours does (detroit electro, electro breaks, chillwave,
  hyperpop, raster). So the walk reached it only by a chapter jump -- 29 arrivals in 40 walk-only nights, 22 of them
  the night's first jump, at 33 minutes, where it is nearly the only four-on-the-floor style that is not a neighbour
  of the deep-minimal family, in the hour's pool and at its low energy -- and then had nowhere to drift until the
  next jump: six records every time on a walk-only night, 8 to 13 on three simulated scheduler nights.
  - *The rule*, for any style, not for robot pop by name: a **dead end** -- a style with no neighbour the walk admits
    -- settles in for a second record at most, at the walk's usual odds, and otherwise the walk moves to the nearest
    styles on the graph it does admit (robot pop: two steps away, through its own neighbours, nine styles), the hour's
    first, picked near the arc, bridge-worthy as the night's other moves to a non-neighbour are, and the log says so.
    Where the walk admits nothing else -- a theme of one, rave on a four-on-the-floor night keeps only acid -- it
    stays. The walk counts its own runs (`state.styleRun`, kept by `nextStyle` around the walk itself, `walkStep`).
  - *Where it applies*: on a four-on-the-floor night in the house window robot pop is the only dead end. With any
    rhythm the house window has none, so that walk is v1.474's draw for draw (40 of 40 walk-only nights identical). A
    theme can make one: EBM under the peak theme with the floor kept, bass pop under sunrise with any rhythm.
  - *Measured*: from robot pop with no jump due, 200 starts: 105 stints of one record, 95 of two, none longer, every
    exit two steps away on the graph. The 40 walk-only nights: robot pop at most two in a row (it had been six), the
    longest run of any style a median 4 records (6 before; 4 with any rhythm). The three scheduler nights: after the
    bridge into it, one or two robot pop records, then lo-fi house, ambient techno or afro house; none off the floor.
  - *Tests.* `cq-dance-floor` section 7 (six checks: the dead end, a record or two, the nearest styles and the log, 40
    nights, a theme of one, any rhythm as before; three fail on v1.474). How it works, the architecture document and
    the system reference are brought to v1.475.
  Backup of v1.474: `_backup/v1.474/`. **96 suites, 0 failed; the sound tier, 9 suites, 0 failed.**
- **v1.476** — **the settings say when they leave one style, or none.** By request ("Yes, add that line"), after asking
  where the walk has nowhere else to go. The style graph is connected, so only where the tempo window, the theme and
  the rhythm together admit a single style: with the presets eight combinations, all of them themed -- rave on a
  four-on-the-floor night in the house window keeps only acid, doors and sunrise in the techno window micro house,
  building and afterhours in the fast window bassline and wizard techno; with any rhythm, peak in the downtempo window
  dark electro, doors in the techno window micro house, sunrise in the fast window night bus -- or a narrow window of
  one's own (106-112 on the floor: robot pop; 149-151: hard techno). Or none: four on the floor in the downtempo window.
  - *The line* (`walkRoomNote`): "only acid fits tonight's settings (the 118-128 BPM window, the rave theme, four on the
    floor) -- the walk stays on it; widen the window, or change the theme or the rhythm, to give it somewhere to go";
    for none, "no style fits tonight's settings (...) -- the walk falls back to the styles nearest the window", with the
    first of them. Said once each time what is left changes -- after the window, the theme or the rhythm moves, and
    when a night resumes -- and not again until it changes.
  - *Made true.* With one style admitted, the chapter jump's last fallback, the nearest tempo bands, read the empty
    list as "the window admits nothing" and stepped outside the settings for one record at each jump (acid's night: 4
    of 24 records -- progressive rave, hypnotic techno, rominimal, and big room techno, from outside the window), and
    where the nearest band was the record's own it logged a jump from robot pop to robot pop, with a bridge and a crowd
    pulse. The nearest bands now answer only when the settings admit nothing at all, and with nowhere to go there is
    no jump: acid's night is 24 of 24 acid, the downtempo night 24 of 24 robot pop with no jump.
  - *Tests.* `cq-dance-floor` section 8 (six checks, all failing on v1.475). How it works, the architecture document and
    the system reference are brought to v1.476.
  Backup of v1.475: `_backup/v1.475/`. **96 suites, 0 failed; the sound tier, 9 suites, 0 failed.**
- **v1.477** — **HORIZON: a far field for the chords, with shimmer.** By request: "Can you propose an audio effect for
  the chords track that makes it sound more immersive, spacey, wide, landscapey, eternal" -- and, the proposal made,
  "yes, with shimmer". The chords had a room close by: each note at a fixed seat in the stereo field, the
  dotted-quarter dub echo, and a send to the 4.5 s dark hall they share with the pad, the arp and the vocal.
  - *The far field* (`deckHorizon`, one per deck, on a send of its own beside the echo and the hall). The send is
    highpassed twice at 180 Hz (24 dB an octave: the kick and the bass stay dry and centred) and waits a sixteenth of
    the record's tempo before the tail begins, with no early reflections -- the chord sounds, and the landscape answers
    it from far away. The tail is an eight-line feedback delay network (44-121 ms lines, a Householder matrix: every
    line feeds every other and nothing is lost in the mixing), the style's own decay (7-15 s) in its feedback, a flat
    lowpass in every loop at the style's corner so it darkens as it fades, and the lines drifting a millisecond or so on
    two slow sines (14 and 9 s) so it breathes instead of ringing. The send's left feeds the even lines and its right
    the odd ones, and the tail's left is the even lines and its right the odd ones: wide, and the centre untouched. The
    return goes into the pump with the hall, so it ducks under every kick and swells between them, and past the chord
    lane's guard, with the chord channel's static make-up.
  - *The shimmer* (`deckHorizonShimmer`). The tail through a pitch shifter an octave up and back into the network: two
    delay taps falling at one second per second across a 60 ms window, half a window apart, each faded out (sin^2)
    where it jumps back -- the sweeps and the fades are looped buffers, sample-exact, and the window sits 5 ms above
    zero because a delay inside a loop cannot be shorter than one render quantum -- darkened at 6.5 kHz and fed back at
    up to .3 (the style's full amount), where the loop stays under unity: each octave up is fainter than the one below.
  - *The bloom* (`deckHorizonBloom`). The pad's ensemble bloom on the dry chords: two taps of 12.5 and 20.5 ms, each on a
    slow sine of its own, highpassed at 300 Hz (the sub-octave stays centred) and panned wide, into the chord lane's
    compressor beside the chord.
  - *The freeze: the chords hang in the air* (`horizonFreezePlan`, `horizonBar`). In a breakdown that keeps the chord
    the section before it ended on -- never the record's first section, never an intro, an outro, a prelude or a
    re-entry -- the breakdown's chords fill the tail for its first bars (a quarter of it, one to four), then the tail
    is frozen: nothing new goes in, its decay is four minutes, the loop's lowpass still taking the highs first, and its
    return swells 3 dB toward the drop while the chords play on over it in the same harmony; when the next section
    starts it lets go over a bar. Planned per breakdown, at the style's odds, on the record's own stream
    ('horizon-freeze'), so a replayed code freezes where its record did; the log says so ("the chords hang in the
    air"). Every breakdown keeps its chords (the harmonic floor), so freezing at the section's first bar would have held
    the quieter chords before it and kept the breakdown's own out (measured: 7-13 dB under the free tail).
  - *Per style, in the registry* (`STYLE_HORIZON_DATA`, the profile's `horizon` facet, carried by the record as
    voice.chd.hz): send, decay, shimmer, bloom, freeze odds and darkness, in three tiers and what a style changes in
    its tier. Vast (send .5, 14 s, shimmer .55, bloom 1, freeze .6): ambient techno, pop ambient, hypnagogic techno,
    deep minimal, chillwave, downtempo, night bus, progressive house, progressive rave, trance, uplifting trance,
    emotive breaks, and dub techno without the shimmer (its dub echo is what it is). Wide (.36, 11 s, .4, .75, .35):
    hypnotic techno, rominimal, micro house, lo-fi house, soul house, afro house, festival EDM, organic beats, deep
    reggaeton, electronica, jazz electronic, amapiano. Light (.1, 7 s, .25, .45, no freeze): tech house, acid, minimal
    909, filter house, robot pop, bass pop. The other 22 have none: the hard wing, the breaks and the electros, the
    precise styles and the fast broken grids keep their chords where they are.
  - *The voices.* Every voice of the chord lane sends (`horizonSend`, the deck's send found through the hall send the
    voice already holds): a held chord at .8 of the style's amount, the resampled chords at .6, the chord space move
    riding it by its square root (x.7 to x1.4); the pad lane keeps its own space. A record without a far field unplugs
    the send, the shimmer and the bloom, and nothing behind them runs; ECO keeps the tail -- a handful of delays and
    filters -- and unplugs the shimmer and the bloom. Every setting goes through one owner (`hzSet`).
  - *Measured* (the emulator). A chord into an ambient techno deck: T60 16.9 s against the style's 15, left against
    right -0.05, nothing under 120 Hz (-47 dB re 200-500 Hz). A 330 Hz sine at the full shimmer comes back at 663 and
    1329 Hz within a dB of itself, and without it nothing up there (-58 dB); at the full amount the tail still falls
    17 dB in 5 s. Frozen, the tail holds within 2.2 dB over 8 s; let go, it falls 16 dB in 4.5 s. Over 32 bars the far
    field sits from about -2 dB under the dry chords (ambient and hypnagogic techno) to -9 (progressive house) in the
    vast tier -- -15 under dub techno's, whose dub echo is most of its chord lane -- -5 to -16 in the wide, -19 to -25 in
    the light: how loud it is depends on how the record's chords play (held or struck, how low, how many space moves). Whole records against v1.476 (ambient techno, deep minimal,
    progressive house; the same records, the far field the only difference): side against mid between 300 Hz and 8 kHz
    up 2.4 to 3.2 dB, the low end the same (under 120 Hz the two renders correlate .9999-1.0000, its side within 0.9
    dB), the loudness within 0.15 dB, the chord lane's guard untouched. Cost: about 68 nodes per deck (41 the tail, 12
    the shimmer, 15 the bloom) and one gain per chord struck; the emulator rendered the same stretches 12-28% slower.
  - *Listening.* Before and after renders of the three records, 49-56 s each around a breakdown, are in
    `horizon-listening/` (made without the sample library: the engine alone).
  - *Tests.* New `cr-horizon` (28 checks: the registry, the deck, the voices, what runs, the freeze) and, in the sound
    tier, `sk-horizon` (14: the tail, the shimmer, the freeze, ECO, a whole record against itself without the far
    field), on a new lab, `tools/lib/horizon.js` (a sound through a deck's far field, its return alone). Every section
    of both fails on v1.476. `z-how-it-works` checks the panel's new paragraph against the engine. The fingerprint is
    re-baselined: over its 200 records voice.chd.hz is new on the 116 whose style has one, and those records' resolved
    rules carry the facet, so the hashes that label them move with it; nothing else differs -- the far field is
    playback. How it works, the architecture document and the system reference are brought to v1.477.
  Backup of v1.476: `_backup/v1.476/`. **97 suites, 0 failed; the sound tier, 10 suites, 0 failed.**
- **v1.478** — **HORIZON rebuilt without feedback.** By report: "in practice it immediately becomes an feedback mess".
  - *What it was* (measured in Chrome itself: v1.477's far-field code, cut out of the page, on an OfflineAudioContext in
    Jeroen's browser, a chord a second into it). With no shimmer the tail held. With the shimmer at .45 (the vast tier's
    is .55) it grew 40-50 dB a second from the second second on, until its numbers ran out (non-finite after about twenty
    seconds), at 44.1 and at 48 kHz. Taken apart: the shimmer's pitch shifter inside the loop together with the
    network's drifting lines did it -- the same shimmer over lines held still decayed, and so did the drifting lines
    without it. The emulator v1.477 was tuned on (`tools/wa2.js`) kept it decaying in every case, so every test had
    passed while the browser ran away. A loop whose stability rests on how a browser schedules a delay it is modulating
    is not one to keep, so this version has none.
  - *The tail: a convolution* (`deckHorizon`, `horizonIR`). The send keeps its distance (highpassed twice at 180 Hz, a
    sixteenth of the record's tempo before the tail) and goes into a convolver with an impulse response made for it from
    a seed of its own -- the same buffer on every machine and every load: noise independent in each channel, swelling in
    over 120 ms, falling to -60 dB at its end and darkening as it goes (a lowpass closing from 9 kHz to 1.45 kHz across
    it), then a flat lowpass at the style's darkness. Three tails, 3.5, 5.5 and 8 s, the style's decay choosing
    (`horizonKind`: 11.5 s and longer the 8 s, 8 s and longer the 5.5 s). A convolution has no loop to run away and no
    modes to ring, and its two channels hardly agree: wide, the centre untouched. The return goes into the pump, past
    the chord lane's guard, as before.
  - *The shimmer, in front* (`deckHorizonShimmer`). The same two-tap shifters, now on the send: an octave up (x.6 of the
    style's amount, darkened at 7 kHz) and, the second shifter fed by the first, two octaves up (x.32, at 9 kHz), into
    the same convolver beside the send. A held chord's tail carries a halo above itself, and a fainter one above that.
  - *The freeze became a swell* (`horizonSwellPlan`, `horizonBar`). Holding the tail took four minutes of feedback. In the
    breakdowns the freeze would have taken -- the record's own, never its first section, never an intro, an outro, a
    prelude or a re-entry, the section before it with chords, eight bars or more -- the far field now plays the first
    quarter as it is (one to four bars), then its return rises x1.58 (+4 dB) toward the drop and settles back as the next
    section starts; the log says "the far field rises through the breakdown". Planned on the record's own stream
    ('horizon-swell'), at the facet's odds: the field is renamed `freeze` -> `swell`, the numbers unchanged.
  - *ECO* takes the 3.5 s tail and unplugs the shimmer and the bloom (v1.477 kept its tail); ECO off brings the record's
    back. The bloom is v1.477's.
  - *Made once.* The three tails are made as the decks are built, never at a load in the middle of a set: made sample by
    sample, the long one took 53 ms of Chrome's main thread, over a third of the scheduler's 140 ms window. The lowpass's
    coefficient is now worked out every 32 samples and the decay is a running product: all three in about 40 ms at 48
    kHz, once (the tails differ from the sample-by-sample ones by -74 dB and less).
  - *Checked in Chrome* the same way: every tail with the vast tier's shimmer, and the long one at the full shimmer, at
    44.1 and 48 kHz -- steady under a chord a second, rising with the swell, falling at the end as fast as its tail
    allows (the 8 s one 7-8 dB a second), nothing non-finite.
  - *Measured* (the emulator). A chord into an ambient techno deck: T60 7.6 s (its 8 s tail), left against right -0.05,
    nothing under 120 Hz (-78 dB re 200-500 Hz). A 330 Hz sine at the full shimmer comes back at 663 Hz 4 dB under
    itself and at 1329 Hz 12.5 dB under, and without the shimmer nothing up there (-67 dB); at the full amount the tail
    falls 36 dB from 1.5 to 6 s. The swell holds the tail about 4 dB up over 2.5 s and lets it settle. ECO: a 3.5 s
    tail, the octave gone (-65 dB). A whole record (ambient techno seed 11, bars 64-95) with the far field and without:
    side against mid between 300 Hz and 8 kHz -8.8 -> -5.9 dB, under 120 Hz -32.7 -> -32.4 dB, loudness -10.03 -> -10.06
    dBFS, the chord lane's guard idle in both. Over 32 bars the far field sits 4.8 dB under the dry chords on ambient
    techno, 8.7 on deep minimal, 12.1 on progressive house (vast), 9.7 on micro house and 20.4 on lo-fi house (wide),
    21.8 on tech house (light): 2.5-5 dB under where v1.477's sat on the emulator, on the quiet side after a report of
    a mess. `HZ_RET` (1.5) is the one number that raises it.
  - *Cost.* 41 nodes per deck (v1.477: 68): 7 the tail, 19 the shimmer, 15 the bloom. In Chrome's offline renderer the
    8 s tail costs about 1.8 times the 4.5 s chord hall each deck already has (the 5.5 s 1.2 times, the 3.5 s 0.7) and
    the shimmer about a twentieth of one; a record without a far field unplugs its send.
  - *Listening.* The after renders in `horizon-listening/` are re-rendered from v1.478 (the before renders are v1.476's).
  - *Tests.* `cr-horizon` rewritten (28 checks: the registry, the deck -- with no path in it back to its own input, and
    the three tails made with the decks -- the voices, what runs, ECO's short tail, the swell); its loop check fails on
    v1.477, and its tails check on a build that makes them at a load. `sk-horizon` (14): the tail against its length,
    the shimmer's two octaves, the swell, ECO's short tail, a whole record with the far field and without, on
    `tools/lib/horizon.js` (a swell option; it returns the tail's length). `z-how-it-works` checks the rewritten
    paragraph (a convolution, three tails, the swell). The fingerprint is re-baselined: voice.chd.hz differs on the 116
    of its 200 records that carry it (the renamed field), and their resolved rules and the hashes that label them with
    it; nothing else differs -- the far field is playback. How it works, the architecture document and the system
    reference are brought to v1.478.
  Backup of v1.477: `_backup/v1.477/`. **97 suites, 0 failed; the sound tier, 10 suites, 0 failed.**
- **v1.479** — **the rewind is a backspin; the slam brakes on its last beat.** By report: "Every now and then there are
  some timing problems. The engine slows down or stops, a few seconds later it starts again. It sounds like some CPU
  problem, are a processing priority problem from the browser." Asked when: with the window in front and behind it, no
  pattern; asked what the sound did: "pitch drops, then silence", on built-in or wired output.
  - *Measured first, in Jeroen's Chrome.* The page run from his own files (muted, without the sample library) through
    eight minutes with two commissions, two 32-bar blends and their loads: no step late, the scheduler's worst tick 37
    ms, no long frame over 120 ms after the START press (339 ms). The largest files his library holds, decoded there
    while the set played: a 673 s ambience bed took 1.1 s off the main thread and about 150 ms on it, its seam's
    crossfade 92 ms more; a 56-minute speech 3.5 s and 170 ms (a 644 MB buffer) -- and no step went late. In node,
    a commission's heaviest step took 32-119 ms across sixteen styles, inside the 0.9 s window it opens for itself.
  - *What it was.* The pitch dropping into silence is the DJ: the **rewind** (rare, about once in one to two hours:
    p .05 a record times the resident's hands, two bars after a record lands) stopped the record like a turntable
    losing its power -- two beats of tape slowing to nothing, silence to the next bar, the record again from its drop --
    and the **slam** at a tempo jump of more than 14 BPM spun the outgoing record down over 1.6 bars and left the rest
    of its last two bars silent. A machine that cannot keep up sounds just like that. Asked, Jeroen chose to make them
    sound like a DJ.
  - *The rewind is a backspin* (`BACKSPIN`, `backspin`, `doRewind`, `rewindRelease`). A delay that grows faster than
    time reads its own past backwards, so the tape line does it: the record is caught (its speed 1 -> 0 in 35 ms),
    thrown back (0 -> 3.6x in reverse in 60 ms) and slows to 1.2x by 0.55 s -- 1.2 s of the record heard backwards,
    the tape 1.73 s behind at the end, inside its two seconds at every tempo from 60 to 200 BPM. Nothing new goes onto
    the tape once it is caught (the cut from the catch, the steps held silent); the spin fades over its last 40 ms on
    the tape's own output (`mdIn`, the one gain after the tape line -- the cut is in front of it), the tape returns to
    6 ms inside the silence, the platter turns backwards with it (`.deck.rev`), and the record drops again at its
    groove on the pulse half a bar after the catch (0.42 s of breath at 124 BPM; a whole bar above ~180 BPM, where half
    leaves none). `tapeReset` (a deck parked, the stall guard) brings `mdIn` back with the tape, so no deck is left
    silent by a spin cut short.
  - *The slam brakes on its last beat* (`slamSpinDown`). Under its reverse cymbal the outgoing record plays out at its
    own speed and brakes over its last beat -- the v1.471 tape stop, a straight line to zero, one beat long -- ending
    as the record ends, and the next drops cold on the downbeat. The log says so.
  - *Measured* (the emulator, a 440 Hz tone through a real deck; `tools/lib/spin.js` now reads after `mdIn`): x0.22
    30 ms after the catch, x3.52 at the fastest, falling to x1.52 by 0.49 s, -180 dB until the drop, the drop 8
    sixteenths after the catch at -0.1 dB and x1.00 (v1.478: x0.97 at 30 ms, a tape slowing over two beats, the drop
    16 sixteenths on). The slam: x1 and full level for 3.3 s, then 0.75, 0.50 and 0.25 across its last beat, -57 dB
    after the stop (v1.478: slowing from 1.75 bars before its end).
  - *Tests.* New `cs-backspin` (14 checks: the backspin and the slam through a real deck; at nine tempos the tape inside
    its two seconds, the record played backwards, the drop on a beat with a breath before it; through the scheduler
    nothing new while the record is caught, the tape's output back to full on the drop and when a deck is parked
    mid-spin), 11 of them failing on v1.478. `cn-scan471-transitions` keeps its check that each resident rewinds two
    bars after a record goes live and hands the sound to the new suite; `br-one-owner-per-setting` counts `backspin`
    among the spin-downs. How it works says what the two moves are now. Playback only: the fingerprint does not move.
  Backup of v1.478: `_backup/v1.478/`. **98 suites, 0 failed; the sound tier, 10 suites, 0 failed.**
- **v1.480** — **deep minimal's pad: darker, more minimal, and it moves.** By report, of seed 296443335 (deep minimal,
  124 BPM): "what is the synth sound in the intro for this song", then "and how can we improve it". Asked which part:
  "the string pad"; asked how: "darker, more minimal", "let the intro evolve", and "I'm missing a filter movement in the
  segment motion on the pad, that should make this song much more interesting".
  - *What it was.* The pad lane's string machine (three saws a few cents apart through the bow's 3.4 kHz lowpass, one
    section vibrato, its ensemble), two-bar chords an octave under the stabs, a close triad with the ninth, 0.39 s of
    attack, wide, deep into the echo and the hall -- with the rhodes stab and its tremolo on top. It was not the style's
    choice: the producer derives the record's sound family from its chords, and the sibling of a rhodes is the string
    machine. Over 300 deep minimal commissions 69 of 162 pads were the string machine, 18 the choir, the dusty loop or
    the saw ensemble, 75 the warm voice. The intro is a frame, and a frame moves nothing: 16 bars of one sound. And the
    pad's filter moves were not heard: they rode the lane's lowpass, which sits above the voice's own (the string
    machine's 3.4 kHz whatever the record; the warm voice's at about 0.6 of the record's filter) -- on this record, at
    the build's height, the pad's energy above 2 kHz was -17.9 dB with the move at x3.2 and -19.2 with it held at 1 --
    and half of them were drawn in peaks, where the pad does not play (274 of 551 over 300 records).
  - *The style chooses the pad's voice* (`STYLE_PAD_DATA`, the profile's `pad` facet, `padEnginePool`). deep minimal:
    the warm voice alone (a triangle and a quiet detuned saw pair through one gentle lowpass, no vibrato). The lo-fi and
    organic wings' pools moved out of two regular expressions on the style's name, unchanged; the draw a sustaining
    style is given when it rolled no pad reads the same facet (the organic wing's had been drawing the default pool).
  - *The sound family keeps to the style's pool* (`musicDeriveSoundFamily`): a sibling is taken only where the pool lists
    it, as a producer's favourite chord instrument is. Every deep minimal pad is the warm voice (162 of 162).
  - *The style has the last word on the filter* (`musicStylePad`): the facet's `lp` is a factor (deep minimal x0.8) on
    the pad's filter as the producer pulled it (80% of the way to his number) and the sound family lerped it, applied
    once -- a palette copied from a developed record keeps its pad. The warm voice now rests at 1.0-2.3 kHz, median 1.4
    (the warm pads were at a median 1.8 kHz, the string machine at 3.5). The reported record: the warm voice at 1.52 kHz
    under a 2.58 kHz lane (was the string machine at 3.47 under 3.22); its energy above 1 kHz -13 -> -27 dB of the
    whole at rest, its loudness about 1 dB lower (-28.2 -> -29.0 LK after the lane's lowpass).
  - *The filter move reaches the voice* (`playPadChord`; `toneTo` in `playChord`; glides in the warm, string, ensemble,
    air and dusty voices). The pad's filter move plays the voice as the chord filter plays a keyboard: the cutoff the
    warm, the ensemble and the air voices play from, the tone the string machine and the dusty loop read, each chord
    starting where the move is and gliding to where it will be when the chord ends, so a 16-bar opening is a sweep and
    not eight steps; the lane's lowpass still rides it with the groove filter. Measured at a build's height, the move
    against the same bars held at 1: above 2 kHz +8.1 dB on a warm pad (dub techno), +5.2 on the saw ensemble
    (amapiano), +4.7 on the string machine (filter house), +13.8 on the reported record; loudness within 0.1 LK, the pad
    guard idle. The air voice is its formants, which do not move: its filter move stays slight (nothing measurable above
    2 kHz) -- left as it is.
  - *Where the pad plays is one rule* (`PAD_ROOM`, `PAD_GROOVE`, `padRoomAt`, `padPlaysAt`): in full where there is room,
    at about half under a groove, not in a peak. The scheduler, the arrangement view's PAD row and now the planner read
    it (three copies until now, the planner none); the planner draws no pad move where the pad rests -- 0 of 278 over
    300 records -- and a homecoming may still bring it home while it rests, so it re-enters at its own setting. v1.440 let
    a peak's second move develop the idea's own lane; where the idea is the pad, that lane rests in the peak
    (`bf-motion-on-musical-lanes` now checks the peak's moves are on tracks it plays).
  - *The intro reveals the record* (`STYLE_MOTION_DATA` `intro`, `musicBuildSectionMotion`; `recipe.motion.intro`,
    validated). A style may declare an intro: the first of its kinds whose track plays in the record's opening frame
    opens, from `from` to the record's own setting, over that frame's last phrase (16 bars, all of a 16-bar intro; 8 in a
    shorter one), ranked first so the MOTION knob plays it and scales it like any move, the only move in the frame.
    deep minimal declares the pad's filter, or the chords' where there is no pad, from x0.45 -- x0.30 at the default
    150%. Over 150 commissions: 60 intros on the pad, 40 on the chords, one with neither; no other style's frame moves
    (0 in 98). The view says "the pad opens: x3.31 as the record arrives, over bars 0-16 of the intro". The reported
    intro: the pad's energy above 1 kHz -39.7 -> -27.0 dB from its first four bars to its last four, above 2 kHz
    -61.6 -> -42.6 (v1.479: -12.4 -> -12.8).
  - *deep minimal moves its pad* (its motion preferences gain `padFilter`, third): 82 of 115 pads move their filter after
    the intro over 200 records (72 without it). The reported record: the reveal; the groove filter closing it in the
    groove; the build opening it to x3.2 (above 2 kHz -65 -> -27 dB from its first bar to its last); in the breakdown it returns open and closes home
    over its last eight bars.
  - *The chords' meter is the chords'* (`playChord` taps the chord meter on the chord lane only). Every pad voice was
    also tapped into it, while the pad lane meters its whole bus at its input -- the reported intro's CHORDS meter read
    -29.6 dB rms with the pad and -34.7 with it muted; now -34.7 either way. The mixer and every lane measurement since.
  - *Tests.* New `ct-pad-motion` (24 checks: the facet and the wings' pools; every deep minimal pad warm, the rhodes-
    derived ones too; the filter factor last and once; the sibling elsewhere; the warm, string and ensemble voices
    opening with the move and the warm gliding; through the real scheduler the pad struck where the planner says and at
    the move's value, opening chord by chord through the intro; the reveal, its size, at MOTION 0 and in the view; every
    deep minimal intro and no other style's frame; no pad move where the pad rests; the chord meter), 19 of them
    failing on v1.479. New sound suite `sl-pad-reveal` (the intro opening, the build's voice opening with the move as
    tone and not level, the pad guard idle), 3 of 6 failing on v1.479. The fingerprint is re-baselined (its log has the
    field diff: 163 motion plans, the nine facet styles' rules, the 5 deep minimal pads, and `_eAvg`, isBreakdown's
    cached average, now on 134 records because the planner asks where the pad plays). How it works says what the pad
    and the segment motion do now. Listening files: `pad-listening/` (bars 0-52 and 72-92, v1.479 and v1.480).
  Backup of v1.479: `_backup/v1.479/`. **99 suites, 0 failed; the sound tier, 11 suites, 0 failed.**
- **v1.481** — *Work nobody hears is not done* (from a listening report: "It sounds fantastic now, but I have a feeling
  that it [is] very CPU intensive. Could you do a good scan if perhaps there are bugs causing this?"). The audio graph
  and the paint loop were scanned for work that outlives its purpose, and measured in Chrome on the reporter's machine
  (an M2 at 44.1 kHz), in offline renders of the engine itself. No runaway was found; a set of things that went on
  working after their work was done was, and none of the fixes changes what is heard: each is bit-identical (the guard's
  processor, the bed's crossfade, the readout's sort) or acts on a deck whose fader has been closing for 1.5 s (-130 dB).
  - *A deck that has finished sleeps* (`deckSleep`, `deckWake`, `DECK_SLEEP_AFTER` 1.5 s after `endTrack` closes the
    fader). The browser processes whatever is plugged in and not silent, and a finished deck was never silent: its two
    lane guards are worklets, whose output the browser always takes for sound, and its six echo loops (the chord dub
    line, the voices' echo, the pad's, the percussion slap, the arp's, the modular's) go on feeding themselves -- probed
    in Chrome on a deck cut two seconds into a phrase, its chord lane, pump and filters still carried the chord echo 36 s
    later (-197 dB, falling 4 dB a second), and its guards forever. Now the guards are unplugged (`park`, `wake` on the
    guard's gate; a woken guard empties its lookahead, `reset`), the loops' feedback rests at zero (`loopRest`,
    `loopWake`), and every source the deck started for its record is stopped -- never later than it would have stopped
    itself (a deck-owned source remembers the stop it was given, `trackAudioContext`), and never one of the deck's own
    (`persist`: the vinyl bed's loop, the LFOs, the shimmer's sweeps, the layers). A blend cuts a record mid-phrase, and
    what it left playing -- fourteen oscillators of one held pad chord on the probed deck -- went on to its own end into
    the hall and HORIZON's 8 s tail. The probed deck is silent at every node 10 s after its record (v1.480: none of its
    chord lane was), and the render cost of the 30 s after it fell from 273 to 180 ms per second -- the cost of two
    empty decks and the master. With one record playing and the other just finished, the whole render did about 9% less
    work over eight interleaved renders, four each way (679 against 748 ms a second; single renders vary by 15%).
  - *A lane the record does not use is not woken* (`deckWake`): the pad guard and the pad echo on a record without a
    pad, the arp's echo without an arp or steel pans, the modular's without a modular; `sizeHarmonicDelays` no longer
    sets the pad echo of a record that has none. And *a deck sleeps until its first record* (`start`).
  - *The lane guard's processor does a twentieth of the work* (`CLEAN_GUARD_PROCESSOR`). Four run in every set. Each
    sample read its input through an optional chain and took two remainders of a sample count that grew all night (past
    2^30 samples, 6.2 hours at 48 kHz, floating-point ones), and silence cost what music did: in V8, 65 -> 3.0
    microseconds a block with music, 58 -> 0.4 on silence, 76 -> 2.7 after 2^31 samples. The output is v1.480's to the
    bit (14.6 million samples when it was written; `cu-cpu` checks 5.9 million on every run, against the v1.480
    processor kept in the suite verbatim).
  - *The slam's reverse cymbal belongs to the night* (`withDeckAudio(null, ...)`): it goes to the master, past the
    fader, so the sleep of the deck it ends must not stop it.
  - *The speech goes with its record* (`endTrack`): the cache kept the last address until the next speech record, one
    in twenty -- the longest, 28 minutes, is 590 MB decoded. A speech the other deck is still speaking is kept. The
    riser's reversed copy of the performance (`_musicDerived`) is dropped with the performance.
  - *The paint loop rests when the picture does.* A meter is written to a quarter of a percent and to zero under 0.27%:
    a channel that went quiet was repainted every frame for 82 s, until its decay underflowed, and now settles in 41
    frames (`ao-meter-writes`). The paused spectrum is drawn until it has sunk to zero (28 frames from full scale) and
    not again (it was drawn sixty times a second for as long as the set stayed paused). The arrangement is redrawn when
    its bitmap, its canvas or the playhead has moved -- the playhead moves a sixteenth at a time, so about seven frames
    in eight copied the same 1.4 megapixels. The timing readout sorts its window as a typed array, natively (three
    4,096-entry sorts with a comparator, 2.6-2.9 ms each, twice a second).
  - *The bed's loop crossfade* copies its straight part in one block (a JavaScript loop over minutes of samples at
    every bed's load).
  - *Measured and left as they are.* The clock worker's ticks while paused (40 messages a second that return at once,
    about a thousandth of a core: stopping it would put a restart on every resume); the boot self-check (0.9 s of
    composing, once, in 106 slices of about 8 ms).
  - *Found, and left for a decision because the sound would change*: HORIZON's long tail (an 8 s stereo convolver per
    deck: taking HORIZON out took 31% off a playing deck's render, its 3.5 s tail instead of the 8 s one half of that);
    the alignment delays at 44.1 kHz (12 and 6 ms are 529.2 and 264.6 samples, and a fractional delay interpolates:
    -1.4 dB at 10 kHz on every lane behind `fastDl`, -2.3 dB on the drums behind `drumAl`; nothing at 48 kHz); the pad
    echo's feedback, solved from the delay time the previous record left (`sizeHarmonicDelays` runs before
    `sizeTempoDelays`), so the first pad record on each deck rings about half as long as designed (4.1 s for 8.5 --
    corrected at v1.482: `barMotion` re-solves it every bar, so only until the record's first bar); the drum group
    compressor, at 1:1 on the 96% of records without drum glue. (All four done in v1.482.)
  - *Tests.* New `cu-cpu` (34 checks: the guard's output against v1.480's on nine signals, past 2^30 samples, on four
    channels, after a reset, and its cost; through the mock page with a worklet, a finished deck's guards and loops
    asleep and back, its leftover sources stopped -- a 30 s note, one never stopped, one not lengthened, the deck's own
    untouched -- an unused lane left asleep through eight bars, both decks at the start; the speech and the reversed
    performance released; the spectrum and the arrangement resting; the bed's crossfade and the readout's percentiles
    unchanged); on v1.480 the guard's reset and its cost fail and the suite stops at the first deck that should sleep.
    `ao-meter-writes` checks the rounding and the resting meter;
    `br-one-owner-per-setting` counts the sleep and the wake as the lifecycle. How it works says what a finished deck
    does now. Backup of v1.480: `_backup/v1.480/`. **100 suites, 0 failed; the sound tier, 11 suites, 0 failed.**
- **v1.482** — *The four found and left, done* (by request, of the four things v1.481 found and left because the sound
  would change: "fix all of them"; asked how to cap HORIZON, since capping only the 8 s tail would leave the vast styles
  shorter than the wide ones: "cap all at 3.5 s").
  - *No HORIZON tail is longer than 3.5 s* (`HZ_TAIL_MAX`, in `horizonIR`). The vast styles' 8 s tail and the wide
    styles' 5.5 s are the light styles' 3.5 s now; the style's decay still picks its tail (`horizonKind`) and the tiers
    still differ in send, shimmer, bloom, darkness and swell; one number puts them back. A convolver's work grows with
    its tail: in Chrome, a playing deck's render (8 bars of one record, two renders each way, interleaved, in a
    throttled window) went 2,871 -> 2,507 ms a second on a vast record (deep minimal, -13%) and 3,137 -> 2,918 on a
    wide one (micro house, -7%), this and the drum change below together. The tail now falls about 17 dB a second
    (7.5 on the 8 s one): the sound tier's ambient techno chord dies away with a T60 of 3.3 s (7.6).
  - *The lanes meet in whole samples* (`laneFrames`; `fastDl`, `drumAl`, `drumBy`). 12 ms and 6 ms are 529.2 and
    264.6 samples at 44.1 kHz, and a delay line asked for a fraction of a sample blends two: measured in Chrome, an
    impulse through the 12 ms line came out as 0.8 and 0.2 (0.6 and 0.4 at 88.2 kHz) -- -1.4 dB at 10 kHz on every lane
    behind `fastDl` -- and through the 6 ms one as 0.4 and 0.6, -2.3 dB at 10 kHz and -5.8 at 15 on the drums, which
    also arrived 0.4 sample early. The stages are whole samples and not the same ones: the browser's compressor holds
    a signal back its pre-delay cut down (264 samples at 44.1 kHz, 288 at 48, 529 at 88.2, 576 at 96: measured, an
    impulse through a 1:1 compressor), the guard its lookahead rounded up (265, 288, 530, 576). Each line is now that
    many samples, one impulse in and one sample out (measured), and every lane arrives on the chords' sample. Nothing
    changes at 48 kHz.
  - *The drum glue is plugged in where a record asks for it* (`drumCompGate`, `drumByGate`, `setLowEnd`). 96% of
    records ask for none, and their drums passed the group compressor at 1:1. Measured in Chrome against a line of its
    own latency, a 1:1 compressor is the same to 1.4e-5 (-97 dB) once settled, ±1.4% on overs above full scale -- and
    its first half second came out 6 dB down, the first beats of each deck's first record. Those records' drums now
    take that line (`drumBy`), the compressor only a record with glue; one compressor fewer per playing deck.
  - *The pad echo is solved from its own record's tempo* (`sizeHarmonicDelays`), not from the line's value, which the
    load read before `sizeTempoDelays` had set it: the last pad record's, or the build's .75 s. v1.481 said this made
    the first pad record on each deck ring about half as long as designed; it did not: the bar re-solves the feedback
    from the transport (`barMotion`), so the wrong value lasted only until the record's first bar.
  - *Tests.* `cu-cpu` section 7 (11 checks: every tail at most 3.5 s, on a vast record too; the stages in whole samples
    at four rates, the guard's lookahead the same as `laneFrames` says, every alignment line whole and every lane on
    one sample; the pad echo the same on a fresh deck and after a record at another tempo; the glue fed only where a
    record asks, and round it again after); on v1.481 the two tail checks fail and the suite stops at the first
    whole-sample one. The sound tier's `sk-horizon` re-timed for
    the 3.5 s tail (its swell rises from 1.2 s and settles from 2.4; the octave's threshold -12 dB over a window that
    is the end of the shorter tail: -9.5 now, -4.2 on the 8 s tail, and -5.4/-4.4 against -8.7/-6.9 nearer its start).
    How it works says the tail, the whole samples and the glue. Backup of v1.481: `_backup/v1.481/`. **100 suites, 0
    failed; the sound tier, 11 suites, 0 failed.**
- **v1.483** — *The rewind is switched off for now* (by request: "ok, for now, disable the rewind", after asking which
  effects there are like it). `DJ_MOVES.rewind` (false) gates the call in `barPrimary`. The DJ still draws for it where
  it always did and spends the record's one chance (`d.didRewind`), so the bar's random stream gives every later
  decision of the night -- the gestures, the jams -- what it gave before; only the backspin is not played. `doRewind`,
  `backspin` and `rewindRelease` are untouched: `true` puts it back. How it works says it is off.
  - *Tests.* `cs-backspin` section 5 (4 checks: it ships off; with the draw forced, the chance is spent at the same bar
    with the switch off and on; off, nothing is caught -- no backspin, no hold, the kicks play on; on, the same draw is
    a rewind); its section 4 and `cn-scan471-transitions` section 3 switch it on to schedule it. Backup of v1.482:
    `_backup/v1.482/`. **100 suites, 0 failed; the sound tier, 11 suites, 0 failed.**
- **v1.484** — *The shots the arrangement shows are the shots that play* (from a report, of a deep minimal record with a
  spoken vocal, seed 1892558520: "the following song has shots in the intro, but I don't hear them").
  - *What it was.* The arrangement's SHOTS lane marked the CHANCES -- a section's first bar (p .69) and bar 4 of every 8
    (p .14) -- and the reported intro's two chances, bars 4 and 12, had not come up: nothing in its intro was ever going
    to play. Nor could the lane have shown which would: the draw came from the bar's own stream after the gestures and
    the section effects had drawn from it, so the same record shot on bars 16, 28 and 36 played from its start and on
    28 and 36 coming in through a blend.
  - *What it is.* The decision is the record's own, one stream per bar (`voxShotRng`; `voxShotAt` for a section's and
    the eighth bar's shot, `voxHypeAt` for the hype vocal on a drop), so a record shoots on the same bars however it is
    played; `barMotion` and `barGestures` still draw the bar's stream as before, so every other decision is unchanged
    (a simulated four-record night logs the same, line for line, 25 lines). The lane marks exactly the shots
    (`voxShotBars`: the hype on a drop, then a section's or the eighth bar's, then the prelude's two, each holding the
    next off for its 4.2 s, as the deck does). Only another voice speaking at the time -- a speech, an acapella throw,
    the station ID, the other deck's shot -- can still hold one off. The odds are the same; which bars win them is new.
    The reported record shoots on bars 16, 36, 52, 76 and 108, and none in its intro.
  - *Tests.* New `cw-shots-shown-are-played` (6 checks: the reported record, no shot in its intro and the lane's marks
    the shots it plays; the same shots through a blend; over 12 records of six styles with a vocal, among them the hype
    on a drop and a quiet prelude's two, every shot played marked and every marked shot played -- 50 of 50). Backup of
    v1.483: `_backup/v1.483/`. **101 suites, 0 failed; the sound tier, 11 suites, 0 failed.**
- **v1.485** — *An intro gives the voice room* (by request, of the same record: "for intros (especially this rather
  empty intro) a higher chance on shot would be better. And also maybe increase the chance on spoken word in intros.
  But not to 100%"; asked, the spoken word meant the long speeches).
  - *Shots.* The fourth bar of every eight is a chance at 14% in the body; in an intro it is 40% now, and 60% in a
    sparse one (`SHOT_INTRO`; `introSparse`: at most one tonal layer among the chords, the bass and the pad -- the
    reported intro has a kick, a hat and the chords). A 16-bar intro has two such bars, so a sparse one speaks at least
    once 84% of the time (twice 36%), any other 64%: often, not always. Only the threshold moved; the draws are the
    same, so every shot outside an intro is where it was, and the SHOTS lane still marks exactly what plays. The
    reported record shoots on bar 12 of its intro now, then on 16, 36, 52, 76 and 108 as before.
  - *Speech.* A speech record's second speech section (the breakdown is always the first) is the intro 60% of the
    time (`SPEECH_INTRO`), where it was one of four, 25%; the groove, the second peak and the outro share the rest.
    One draw, as the choice was, so nothing after it in the record moves. And an intro's speech starts on the record's
    first bar: a speech began on entry into its section, an intro has no entry, so it spoke only when the file arrived
    after the record had begun (the late entry in `startSpeech`, which now leaves a record not yet begun to `onBar`).
    The reported record has no speech (its draw did not come up), so this part does not change it.
  - *Tests.* `cw-shots-shown-are-played`: check 1 expects the reported intro's shot on bar 12; section 3 now counts 52
    of 52; new section 4 (4 checks, over 400 records: the eighth bar fires on 59% of 365 sparse-intro bars, 43% of 269
    other intro bars and 14% of 4226 body bars; 72 of 236 sparse intros still have no shot of their own) and section 5
    (2 checks: 90 of 150 speech records speak in the intro, not all; an intro's speech starts at bar 0, once).
    `ax-stream-fingerprint` re-baselined: field by field over 424 records, `speech` differs on 25 of the 50 speech
    records (16 spoke in the intro, now 32) and nothing else on any record. Backup of v1.484: `_backup/v1.484/`.
    **101 suites, 0 failed; the sound tier, 11 suites, 0 failed.**
- **v1.486** — *More kick, still the style's* (by request: "I'd like to increase the variance of the kicksound, but is
  must keep making sense within the style"; asked, clearly more -- about half as much again within a style -- from
  flavours per family and neighbouring families).
  - *What it was.* Two records of one style differed by a median 4.8 dB in spectral shape, 4.3 dB in envelope and
    4.8 dB in attack (the first 20 ms; `tools/kick-variety.js`): each record drew inside one family's ranges, every
    control on its own, and 34 of the engine's 89 controls were never touched (`tools/kick-range.js`).
  - *Flavours.* `KICK_FLAVOUR_DATA` gives each of the 20 families three to five flavours beside its classic (78 in
    all): the variants a producer reaches for, a few controls moved together. The 909's long decay, short and tight,
    taped and dull, overdriven; the deep kick's boof (the filter envelope closing a 500-1100 Hz lowpass after the
    attack), soft attack, warm, long and round; the dub kick's boof, felt mallet, warm thud, tighter thud, slow drop;
    driven techno's hard-clipped, wavefolded, held wall, warm tamed top, long and rumbling, short and punchy; the played
    kick's felt beater, open boomy shell, membrane (the shell's higher modes), dry, hard beater; and so on for every
    family. Some use controls nothing used before: the filter envelope, a soft or a held attack, a sweep hold, EQ cuts,
    the saw and triangle shapes, the shell's membrane mode and tone, the order of saturation and EQ, the LPF slope. A
    flavour is drawn from a stream of its own after the family's draws (`kickFlavourPick`, `kickFlavourApply`: its
    settings, ranges, factors and amounts, each key in sorted order, held inside the engine's ranges), before the
    tuning, the producer's lean and the tempo, which act on it as on any patch; the style's drive law holds after it,
    and a flavour that is a drive is never drawn where the contract forbids drive. No flavour moves the pitch or the
    level. A style may weigh a flavour out by name (`kick.flavours`: minimal 909's dry 909 is never overdriven,
    hyperpop's boom never clean).
  - *Neighbours.* 42 styles name families their records sometimes play (`kick.near`, 6-30% of a style's records, 19%
    of all): tech house a 909 or a punch kick, deep minimal a shorter dub kick or a tight one, dubstep an 808 boom, acid
    an 808, trance a 909, robot pop a blip. A neighbour takes the top of the family draw, so a record under it plays
    the family it played; it plays its own family's ranges with its entry's overrides (psytrance's trance kick kept
    short for the bass lock, night bus's punch muffled), driven from 30% up on a driven style. No contract that names
    its kick has a neighbour.
  - *Measured* over 2,120 records: two of one style now differ by 6.1 / 6.3 / 5.9 dB (spectrum / envelope / attack;
    4.8 / 4.3 / 4.8), about a quarter more in tone and attack and half as much again in length; per style x1.0 to x1.7
    (most where a style has neighbours: acid, downtempo, minimal 909; least where the contract names the kick or the
    kick is meant to stay put: hard techno, the played styles, dub techno, amapiano's knock). Two records of any style
    differ as they did (9.2 / 11.6 / 9.0 against 8.9 / 10.8 / 9.0) and the middle 80% of punch, ring, click and
    brightness hardly moves: the variety is inside the styles. 31% of records are their family's classic, bit for bit
    the v1.485 kick. Every flavour stays near its family (punch and ring x0.4-2.2, click within 9 dB, brightness
    x0.45-2.5 of the classic) and at the plan's level, or held by the peak cap at most 1.7 dB under it (tight's
    click-forward flavour, half its records).
  - *Seen.* The deck panel and the log name the flavour and a neighbour; the style rules list the neighbours and the
    flavours a style weighs. How it works says it. `KICK_VARIETY` switches both off -- a way back, and the A/B the tools
    run in one build.
  - *Tests.* New `cx-kick-flavours` (13 checks: the registry; a classic record's patch bit for bit, a flavour moving
    only what it says; the laws over flavours and neighbours -- no drive under a no-drive contract and no drive flavour
    drawn there, a driven style's neighbour from 30%, the tail on the tonic or the fifth, the tempo, the producer's
    lean; every flavour near its family and at the plan; the panel and the rules). `ce-openkick-kick` as it was.
    `ax-stream-fingerprint` re-baselined: field by field over 424 records, voice.kick on all (the new labels; the patch
    differs on the 331 that drew a flavour or a neighbour and is the v1.485 patch on the 93 classic own-family ones),
    the rules, music.rules and palette fingerprint on all (the recipe carries the flavour table and the profiles their
    neighbours), and on neighbour records the auto-gain trim (14, another family's level offset) and the low-end
    highpass (9, another tail pitch); nothing else. Tools: new `kick-range.js` and `kick-variety.js` (`--off` for the
    A/B), `kick-gallery.js --records N --off`. Listening: `kick-gallery/` (eight records a style) and
    `kick-gallery/before/` (the same records as v1.485 played them). Backup of v1.485: `_backup/v1.485/`. **102 suites,
    0 failed; the sound tier, 11 suites, 0 failed.**
- **v1.487** — *Deeper segment motion* (by request: "The effect segment motions can be increased"; asked, every kind,
  deeper moves and a higher MOTION default, clearly more -- about half as far again at the default; not more moves).
  - *What it was.* Measured at the v1.486 default (150%) over 424 records (new `tools/motion-depth.js`, every move as
    it plays: `musicMotionValue` at its first and last bar), half or more of the moves of most kinds ended on their
    kind's bound -- the chord and bass filters 58-60%, the groove filter 72%, the pad and vocal space 50-60%, the drums
    49-58%, the drum lowpass 100%: the bounds were the motion, and the knob could not take a move further.
  - *The knob.* MOTION runs to 300% and sits at 200%. How many moves: as many as before at the same place in its travel
    (`motionCountAt`: 200% plays what 150% played -- two, four and five where the plan's own size is one, two and
    three -- and 300% what 200% did), so the plan holds no more moves than it did. How far: 200% takes a move 2.25 times
    its planned distance from home in octaves and decibels (`motionDepthExp`; 150% took it 1.5 times), 300% 3.5 times.
    Below 100% nothing changed. A night saved before v1.487 says its knob on the old scale and is read on the new one
    (`motionScale`, `motionAmtFromOld`: 150% is 200%, 200% is 300%); the booth's slider says 0-300%.
  - *The bounds it plays to.* Every kind has bounds it plays to (`MOTION_KINDS` `play`), about half as far again from
    home where that stays musical: the chord and pad filters x0.10-5.0 (x0.20-3.2), the bass x0.12-4.5 (x0.24-3.2), the
    groove filter to x0.06 (x0.10), the arp's filter to x0.05 (x0.12), the spaces to x3.6-5.0 and down to x0.16-0.26
    (x2.4-3.2, x0.28-0.40), the chord, pad and arp levels to -18 dB (-14), the hats' and percussion's to -8.4 and -11 dB
    (-6, -8), the arp up to +6 dB (+4.7), the hats' filter down to x0.42 (3.5 kHz at playback, was 4.5), their decay
    x0.32-3.2 (x0.45-2.3), the percussion's tone down to x0.52 (x0.60), the drum lowpass to x0.08 (its floor 1.6 kHz,
    was 2.5). What does not go further: the hats' thinning (x1.75), the percussion's brightening (x1.6) and the hat and
    percussion levels' rises (+2.9 / +4.6 dB) -- tried higher, they put the percussion over the hats in a peak
    (`se-level-plan`) -- the chord and pad levels' ceiling (+4.7 dB) and the chord lane's shared headroom (x2.05).
  - *The plan keeps its own bounds* (`lim`, v1.486's). Drawn in the wider ones, the planner reached the new tops in small
    steps -- a chord filter carried at x3.6 opening to x5.0 -- and the knob put both ends on the bound: 15% of the chord
    filter's moves and 16% of the bass filter's played as nothing (8% and 10% before), and the planned filter moves got
    smaller (`by-motion-pronounced` failed). So the plan is v1.486's and the knob takes it further; at 100% it plays as
    drawn. The exception is the kick's tone, which the knob does not scale (its hits are rendered per step): its plan
    goes further itself, x0.45-1.9 (x0.55-1.65), drawn up x1.50-1.80 (x1.35-1.60) and down x0.50-0.62 (x0.60-0.72), its
    minimum x1.6 (x1.45); the kick-tone steps are rendered for that range.
  - *A ramp runs between its ends as they play* (`motionRaw`). The knob took each point of a planned ramp as far as it
    goes and the bound then clamped it, so a ramp starting near the bound -- the groove filter reopening from x0.07 --
    sat on the bound for half its phrase and then rushed the rest (0.24 octave in an eighth of a bar at 200%). Both ends
    are taken as far as the knob goes and the ramp runs between them, straight in the log, over its whole phrase; where
    neither end meets a bound it is the same ramp as before.
  - *Playback, so the deeper values are heard as moves.* The hats' highpass 3.5-14 kHz (4.5-14) and their decay to .26 s
    and the open hat's to .95 s (.2, .7); the drum lowpass's floor 1.6 kHz; the groove filter's resonance at a full
    close 8.5 dB on the drums (7.5), 6.5 on the arp and the modular (5.5), 3 on the chord bus (2.5); the chords' tone
    x0.22-3.4 (x0.3-2.8); the arp's level held to the bounds it plays to. On a keyboard the chord filter move is tone,
    and the thinning highpass that comes with an opening now stops at the plan's bound (x3.2, 330 Hz): following the
    move to x5 it reached 470 Hz, while a rhodes, a piano or a felt is at its brightest by x2 (the chord lab: the
    rhodes's centroid 628 Hz at x2.03, 634 at x3.4), so the extra depth only took the body away (a deep minimal rhodes
    1-4 dB down through its first peak). For the same reason an open chord filter on a keyboard is charged the chord
    lane's headroom no further than the plan's bound (`motionChargeCF`; a saw stab pays for all of it): charged for x5,
    the dub return yielded more (a rise under an open filter +2.0 dB, +3.2 at v1.486; now +3.2 again). The sub bass's
    harmonic layer follows the bass filter to x0.12-4.5 (it was held to x0.3-2.8, inside even v1.486's bounds: 597 of
    the 624 bass moves on sub records went past it); measured on six subs, a note at x4.5 is the note at x2.8 to the
    decibel -- the layer's level follows only to x1.6 -- so the top stays where it was and the low end gains nothing,
    and a close to x0.12 sinks the layer up to 3.4 dB further towards the round sine.
  - *Measured* at the new default against v1.486 at its default, over the same 424 records: the same moves (26 a
    record, median; 2.21 tracks moving in an average bar, 2.20) and the same share that plays as nothing, kind by kind
    to the percent. Median and 90th percentile, x as far: the chord filter 1.38 / 1.47 (1.68 -> 2.32 octaves), the pad
    filter 1.38 / 1.43, the bass filter 1.29 / 1.49, the arp filter 1.44 / 1.41, the groove filter 1.22 (3.3 -> 4.1
    octaves, to its 900 Hz floor on the drums), the pad space 1.50 / 1.44, the vocal space 1.45, the percussion space
    1.46, the hat decay 1.40, the drum lowpass 1.38, the arp level 1.28 / 1.60, the kick's tone 1.29. Where a rise is
    held -- by the chord lane's headroom (the chord level, the chord space) or by the bounds that keep the drums in
    balance (the hats' filter, the hat and percussion levels) and the pad level's ceiling -- the median stays (x1.00)
    and the falls go deeper (90th percentile x1.18-1.50). Unchanged: the dub return (13 moves; its rises sit at the
    shared headroom) and the percussion's tone (its rises at their bound). The chord guard over 22 first peaks: one
    takes more than a decibel, as at v1.486 (a dub techno peak whose chord space, carried at x3.2 from its build, puts
    the guard 4-12 dB to work in every bar; it does so at v1.486 too); nothing else moves by more than 0.6 dB. How it
    works says it, with the keyboards and the sub.
  - *Tests.* `cp-motion-groups` (the knob's laws: 2.25 and 3.5 times, the counts, the slider 0-300 at 200, the old
    night's scale, the headroom as the engine charges it), `ct-pad-motion` (the intro's reveal from about a sixth of
    the filter), `af-segment-motion` (the hat band 3.5-14 kHz; the plan's and the played bounds), `bm-chord-motion-heard`
    (a keyboard opened to x5: the tone goes on, the thinning stops at x3.2) and `bf-motion-on-musical-lanes` (the sub's
    layer as far down as the bass filter plays) updated; `by-motion-pronounced` as it was (the plan is v1.486's).
    `ax-stream-fingerprint` re-baselined: field by field over 424 records, music.motion on 410 (the kick-tone moves on
    all 410; on 24 the kick lane's new values also change which lane a later rank of a section goes to), nothing else.
    Tools: new `motion-depth.js` (`--amt`, `--per`, `--html` for another build). Listening: `motion-ab/` -- the same deep
    minimal record (seed 922484601), bars 0-64, as v1.486 played it at 150% and as v1.487 plays it at 200%: the groove
    closes from 0:31 (bar 16), held to 1:10, reopening through the build into the drop at 1:41 (bar 52). Backup of
    v1.486: `_backup/v1.486/`. **102 suites, 0 failed; the sound tier, 11 suites, 0 failed.**
- **v1.488** — *The chord echo has a guard of its own* (by report, of what v1.487 found: "yes fix that" -- on a dub
  techno record, seed 147927302, the chord space move carried at x3.2 from the build put the chord lane's guard 4-12 dB
  to work in every bar of the first peak).
  - *Why.* Probed bar by bar, it was the echo that peaked the chord bus: +4.6 dBFS where it sat at -7.9 with the move
    held. The space move rides the whole echo -- its send x2.6, its ring, its return x1.6, about 12.5 dB -- and the
    chord lane's shared headroom counts the space as the square root of the move (+4.2 dB), which is what the lane hears
    when the echo sits well under the stabs, as on a soft rhodes. A dub record's echo (its throws, its long ring) and
    dense or held saw stabs already sit near the stabs, so the echo ended 12-16 dB over the stab the move had stepped
    back, and the guard -- a backstop -- flattened the whole lane, the stabs with it. Over 106 windows with a space or
    return move at x1.8 or more, two a style: the guard took more than a decibel in 5 (dub techno; the ensemble stabs of
    trance, psytrance, chillwave and progressive rave; never a rhodes, a piano, a felt or an organ), and in every one
    the echo was the bus's peak.
  - *The fix.* The echo meets a limiter of its own before it joins the stabs (`cEchoGuard`, in `deckChordGuard`): the
    lane guard's processor, carried there by the lane's own gain from its bus to its guard -- the make-up and the chord
    level move (`cEchoPre`, and `cEchoPost` back again; `chordEchoGuardSet`, every bar) -- so where it acts the echo
    stands just under the lane's ceiling, less a margin as a space or return move grows the echo (to 1.5 dB at 12.5 dB of
    growth; tried at 3, the lane guard was idle everywhere but the echo lost 1-4 dB on space moves that had never
    troubled it; at 0, a stab on a held echo still put the lane guard 1-3 dB to work). It has no lookahead (a new
    `lookahead` option of the guard, 6 ms elsewhere as before) and a pass-through fallback: at 6 ms the echo arrived late
    and summed with the stabs on other phases (0.5 dB up and down, bar to bar, in the mid band of a deep minimal record
    whose echo it never touched); at none that record renders the same, to one least-significant bit in 119 of 11
    million samples. The stabs keep their hit; only the echo yields.
  - *Measured.* On the reported record: the lane guard does nothing through the peak (4-12 dB at v1.487); the echo's
    guard takes 6-17 dB off the echo; the chord bus sits 9 dB over the move held (v1.487: 14.6, most of it into the
    guard), so the space is still heard; with the move held the echo's guard takes 2.8 dB in the dub gap bar where the
    lane guard took 2.7. Over the 106 windows: the lane guard past a decibel in 2 (chillwave's held saw chords, which
    meet it at rest too, 2.3 dB; one bar of psytrance, 1.5), its deepest 2.3 dB (5.1); the echo's guard past a decibel in
    11, 2.2 dB at its deepest in the median window, 5.7 at worst; the output peaks unchanged in every window. How it
    works says it (the chord space move, and *Per lane*).
  - *Tests.* `sc-chord-space-heard` (sound tier) listens to the reported peak: the lane guard a backstop again, the
    echo's own guard doing the work, the space move still heard, and with the move held the echo's guard taking what
    the lane guard took. `cu-cpu`: a guard with no lookahead holds nothing back (its input on the same sample, to the
    bit) and still never passes its ceiling; the echo's guard sleeps and wakes with its lane. `v-pad-headroom`: three
    guards a deck. `bq-only-heard-is-processed`: its fallback counted among the deck's own stages. `tools/lib/song.js`
    names a named guard in a render's report ("ceil 0.9 (chord echo)"); `tools/wa2.js` takes the guard's lookahead
    option. The composition is unchanged: `ax-stream-fingerprint` holds the v1.487 baseline. Listening: `echo-guard-ab/`
    (the reported record's build and first peak, bars 36-68, as v1.487 and v1.488 play it). Backup of v1.487:
    `_backup/v1.487/`. **102 suites, 0 failed; the sound tier, 11 suites, 0 failed.**
- **v1.489** — *The first ten of the review* (by request: "fix the first 10" -- the ten at the top of
  `review-v1.488.md`, done in its order of what is heard most).
  - *1. The bass filter move is heard on every model* (H1). The lane handed each model one cutoff with the moves in
    it; five models never read it (wub, latex, guitar, glide, m1), and the moog, reese, motif and the 303 capped their
    filter where the resting cutoff already sat, so on 58% of records the commonest motion kind did nothing. The
    record's cutoff and its moves now travel apart: the cutoff is what the model's ceiling reads, and `vc.mvF` (the
    segment move, the theme's filter develop, the filter performance and the consequential edit) multiplies the filter
    after it, on every model (`bassMove`). At rest it is 1. Every model now brightens at least 5.3 dB with the move up
    and darkens at least 3.9 dB with it down.
  - *2. The DJ's mixer comes after the record* (H20, H21). The fader, the isolators and the trim sat in front of each
    record's compressor, saturator, tape and mastering: a fader pulled 6 dB moved a tech house record 2.3, a low kill
    lifted the rest 2.6-2.9 dB, and a trim came out at 18-52% of its size. The deck is now hpfB, the gesture's cut
    (still in front of the chain and its tape, so the backspin and the slam's brake work as before), the record's chain,
    its mastering,
    and then the fader, the three isolator bands and the trim into the night's master. Measured at the master's input:
    fader -6 dB gives -6.02 (v1.488 -4.75), a low kill moves the rest above 600 Hz -0.03 dB (v1.488 +0.58), the trim is
    exact. The auto-gain trim is now the target less the estimate, within -6..+3 dB (the slope it was solved through is
    retired), and its constants are re-fitted on 84 first peaks of this engine (`tools/gain-fit.js`: 1.06 LU of error,
    1.22 with a style left out). Over 14 records the trims take the spread of first-peak loudness from 1.84 LU to 1.34.
    And the ears hear the record, not its prelude: they read only bars with the kick and the bass, and start afresh when
    a deck is left alone, so the night's opening bed no longer calls the next records hot (each took -3 dB).
  - *3. House open hats on the off-beat* (H24). The corpus's house loops put the open hat on the clap (its stem carries
    the clap's bleed): 50-70% of the house wing's open hats sat on 4 and 12. On a four-on-the-floor record a hit on the
    backbeat now moves to the nearer free off-beat eighth the corpus likes better, or is dropped (`ohOffTheBackbeat`,
    the ensemble's too, its velocity and timing carried). Nothing is drawn. On 4/12: 0%; on the off-beat: 72% or more.
  - *4. Broken and halftime kicks off their own snare* (H25). A phrase is refused if its kick lands where the style's
    snare or clap plays; the clap and snare drop a hit that would sit on a syncopated kick; dubstep's archetypes declare
    no kick on 2, 3 or 4, drum & bass's the same and one on the and of 3; chillwave's snare moves to the backbeat, UK
    garage's third pattern to a pickup on 15. A kick under the snare: dubstep 58% of bars, UK garage 29%, and the
    reggaeton, night bus and emotive breaks records, all 0.
  - *5. JAM and LOOP wait for a handover* (N1). In a blend or a slam's brake the primary is the record that is leaving:
    JAM grew it by 64 bars (it played on behind a shut fader, or the slam never dropped), LOOP kept a deck whose sound
    was cut. Both now wait for the handover to land and say so; the blend's end cuts a leaving record that was grown;
    the safety path no longer releases the loop; and the watchdog ends a deck left playing at zero beside a stopped live
    one. Silence or a zombie deck: slam + JAM 93 s, blend + JAM 44.6, slam + LOOP 17.3, blend + LOOP 31.6, all 0.
  - *6. The 303 as one oscillator* (H11). Two saws 7 cents apart beat against each other for the whole record, and the
    line's low end swelled and vanished every 2.7-4.5 s. One oscillator at twice the level, which is the pair where it
    was coherent (where the level plan measured it and where the drive sits); the hollow colour re-calibrated
    (`LEVEL_CAL.bassBp["303"]` 1.756 to 1.437). The moog's detuned pair is capped by the note's length (266 / (length x
    pitch) cents), so a held low note keeps its fundamental; notes under about half a second are as before. The 303's
    low band, note to note: a spread of 18 dB, now 3.6; a moog held 1.2 s on A1: 4.3 dB down, now 0.7.
  - *7. Dub techno's chord without the tritone* (H26). The chord stands on the fifth and drew the minor law's pool,
    whose ninth over the fifth is a flat nine: the tritone in 87 of 119 records, the tonic's minor third in none. Its
    own pool now (Em7, Am7/E, Am11/E, A7sus4 over E in A minor), the ninth only where it is a ninth, and the rootless
    roll drawn on every one-chord record with a bass and no riff, whatever the voicing, so the draws after it stay put
    (an arp, which walks the chord's own tones, is drawn afresh on the few records that have one). Tritone: 0; the tonic's
    minor third in 64 of 119.
  - *8. Every record its own plan, on the 8-bar grid* (Y1). 45 of 53 styles played one section plan on every record,
    66% of records had a section off the 8-bar grid, and 19 styles never dropped the kick in a body section. Each record
    now draws its sections' lengths in whole phrases around its form's own, on a stream of its own (`seed ^
    0x4152524E`); the form, its order and its masks are the form's. The epic snaps to the grid. The house wing (filter,
    afro, micro, soul, lo-fi house) declares that its breakdowns let the kick go (`bdKickOut: .7`). Off the grid: 422 of
    636 records, now 24 (jersey club's and hyperpop's 4-bar pop cuts); the commonest plan 28% of records, now 7%; the
    house wing's breakdown drops the kick on about 63%. `ARR_VARIETY.lengths` switches it off.
  - *9. The outro comes home* (H2). A frame takes no moves, so the outro played the last peak's raised state through
    the bars the DJ blends over. It now brings every kind home over its first 8 bars (all of a shorter outro), as a
    return does, and still draws nothing of its own. Away from home at the outro's last bar: the kick tone 81% of
    records, now 2%; the chord filter 61%, now 4%.
  - *10. The producer leans the style's sound* (Y3). `musicApplyProducerDNA` pulled every value 78-86% of the way to
    the producer's own, on top of the lean the tilt had already had: lo-fi house's dark tilt went to -0.6 dB, the spread
    of tilt between styles fell from 5.9 to 1.1 dB, and raster took drum space it declares none of. The tilt, the
    saturation, the sends and the hats' decay now lean: times the square root of the producer's value over the
    producers' mean (`PRODUCTION_DNA_MEAN`), the tilt by half its difference, inside the contract's window. The keys',
    pad's and bass's tone is still pulled to the producer's. Tilt spread 5.7 dB; lo-fi house -3.0, hyperpop +2.7;
    raster's drums dry. This is the change most heard across records: the styles' own saturation and tilt come back
    (a tech house record's saturation 0.91 to 0.69, a dub techno record's tilt -0.7 to -3.0 dB).
  - *Tests.* New: `cy-open-hat-off-beat`, `cz-kick-off-the-snare`, `da-dub-chord`, `db-handover-buttons`,
    `dc-outro-home`, `dd-producer-lean`, `de-arrangement-variety`, `dg-ears`; in the sound tier
    `sm-bass-low-end-holds`, `sn-bass-move-heard`, `so-mixer-after-chain` (each fails on v1.488). Updated for the new
    plans and the deck's order: `bf-motion-on-musical-lanes`, `ci-scan471-phrase` (with the lengths off),
    `cn-scan471-transitions`, `t-planner-drums`, `j-corpus-determinism`, `ck-scan471-bass-kick`, `cj-scan471-composer`
    (the trim solves to the target), `z-how-it-works`, `sc-chord-space-heard`, `sl-pad-reveal`; `bv-errors-are-seen`
    asks for one handover rather than three records (its night is unseeded, and a rominimal epic can fill most of
    twenty minutes). Tools: `voices.js` (the acid and held-moog labs, the move by band, `only`), `song.js` (`set` any
    node's value, `fx.` nodes), `spin.js` (the deck's new order), new `gain-fit.js`. `ax-stream-fingerprint`
    re-baselined (97e400aa-39d62b5a): every record moves, for the reasons above, field by field; the names on 17 of
    424, where the new lengths move the consequential edit's coin. Listening: `fixes-v1.489-ab/` (five records, 16 bars
    each, as v1.488 and v1.489 play them; a README says what to listen for). How it works says all of it. Backup of
    v1.488: `_backup/v1.488/`. **110 suites, 0 failed; the sound tier, 14 suites, 0 failed.**
- **v1.490** — *The rest of the review* (by request: "Can you do the rest in one iteration?" -- everything below the
  ten of `review-v1.488.md` that v1.489 did; asked, the sound changes ON, each behind a switch so it can be put back,
  and deep house as a 54th style rather than a reshaped soul house). Done as nine packages in two waves, each on its
  own copy with suites that fail on the build before it, then merged three-way and run whole.
  - *Motion and playback.* **Level moves move all of it** (H3): the chords' hall and far field follow the chord level,
    and the pad's level, room and exposure act at the head of its lane, so its echo and hall follow too (a chord level
    at x0.25: the hall and far field -12.0 dB with the dry chords, they had not moved; a -14 dB pad move: -14.0, was
    -0.9; the room factor now reaches the pad's sends, so a pad under a groove plays 4 dB quieter -- `PAD_AT_HEAD.room`
    false is v1.489). **The swell rises whole** (H4): in a swelling breakdown the chord space comes home over the next
    section's first 8 bars (37 of 110 swells had been cut 2-2.9 dB; now none). **The JAM wah** sweeps from the bus's own
    cutoff (H5: 260-650 Hz over a closed groove, was 33-650). **Ghost hats, the jam's open hat, fills and rolls** take
    the level moves (H6). **ECO keeps HORIZON's tail** and unplugs the shimmer and bloom after their fades (H7). **A
    record arrives as itself** (H8, `deckEntry`): its filters, levels, echo-guard gains and trim set to its first bar's
    values before anything glides (a slam's chord lowpass at the drop had sat at 1376 Hz against 2963; a legacy code
    kept the last record's chord level at x0.30). **The echo guard glides** with the chord level and counts the bus
    lowpass's peak over its rest (H10; the full peak failed sc-chord-space-heard, `CHORD_BUS_REST_Q`). **The returns'
    comments** say what the code does, 3.27 dB under the lane (H23; the sound kept). **Homecomings that move nothing are
    not played**, and labels show what plays (N11: 10.6% of moves at 200%; 72 of 199 chord-level labels had overstated
    it by more than 1 dB).
  - *The styles.* **Fills belong to the style** (H27, Y5; `FILL_W`, `STYLE_FILLS`): no drum fill in dub techno, ambient
    techno or pop ambient (237 of 399, 250 of 406, 135 of 137 phrase ends), the minimal wing 9-16% (was 55-65); fills of
    their own -- an echo throw for dub, a kick drop or a 32nd hat roll for techno, a clap flam for house; the 909 roll
    only where the style's snare odds are .1 or more (dub techno 38 of 68 rising boundaries, now 0); and an 8- or
    16-bar snare roll before the peak in trance, progressive house, rave hardcore, big room and hard techno. **The EDM
    chord corpus stays out** of the ambient, minimal and dub styles (H28, `stabCorpus: 0`: ambient techno 3.38 -> 1.79
    stabs a bar, pop ambient 1.88 -> 1.00). **One swing grid** (Y6, `swingLanes`, `SWING_GRID`): where a style swings 12
    ms or more the chords swing with the hats and the bass on or just inside the grid (stabs against the hat: UK garage
    -24.2 -> 0.0 ms, soul house -25.1 -> 0, micro house -20.7 -> 0). **Big room techno apart from hard techno** (Y7,
    `STYLE_REVISIONS.bigRoom`): its own form (a 16-bar breakdown without the kick, a build that rolls), the riff on half
    its records as a filtered lead stab, kick drive 20-40%, rumble .8-1.1, more percussion, the tom at .5; its centroid
    2.79 SD from hard techno's (was 1.36; `tools/style-confusion.js` -- the review's 9 of 20 did not reproduce: 19 of 20
    were nearest their own already). **Harmony per style** (Y2, `STYLE_HARM_DATA`, `STYLE_IDIOM.harm`), read against
    the same draw: uplifting trance loops four chords on 63% of records (was 5%), festival EDM 47-57% (7%), jazz
    electronic a chord every 1-2 bars, soul house swings to its iv, deep house vamps i7-iv7; and the contracts hold
    (H29a: filter house 2.5-3.2 chord changes in 64 bars, was 19.5; hypnotic techno's groove never swings, was 22%).
    **The unread flags** (H29b): `strictFourFloor` is read where the broken cut is drawn (only its helper was dead,
    removed); deep reggaeton's `dembow:true` was unread and the dembow is guaranteed by its other fields -- removed.
    **Bass rhythm cells** (Y4, `BASS_CELL`, `STYLE_IDIOM.bassCells`) for the groove rule's styles, moved 1-2 steps per
    record on a stream of their own: their patterns 0.955 apart (was 0.291); jazz electronic's walk 75% on the beat (was
    20%). **Psytrance walks** (Y8, `psyCell`): four degree cells, the b2 or the b7 every other bar with an octave on the
    last pluck (20 records: 4 lines, was 1 note). **Deep house, the 54th style** (Y9): 118-124 BPM, a modest swing,
    organ and rhodes minor 7ths and 9ths, an m1 or sub bass, the i7-iv7 vamp, open hats off the clap, the rolling form,
    breakdowns that may drop the kick; appended last, so saved codes keep their meaning; an entry in every table the
    house styles have; a contract; neighbours soul, lo-fi, micro, filter and afro house and deep minimal.
  - *The night.* **JAM holds the section it was pressed in** (N2), under its own name, so hooks play on; never an
    interlude or a bridge (an interlude under JAM had failed 1,698 steps). **Cuts land on the phrase** (N3: handovers
    after a user cut on the outgoing phrase 14 of 37 -> 35 of 35; at most 7 bars on). **Key distance for pasted codes**
    (N4): 3 or more steps round the wheel get an 8-bar high-pass out or bass swap (blends of up to 32 bars before).
    **The night's last four seconds** ring out (N9: 4.05 s, was 1.65). **A saved night resumes where it stood** (N10:
    the incoming record, the bridge's successor, the close armed; `ver:2`, old snapshots accepted; a hostile snapshot
    plays; a failed start brings the opening screen back). **Clicks that compose** widen the scheduler's window and
    compose 150 ms later (N11: 29-58 ms -> 0.1-0.4 ms). **The DJ's habits** (S8, `DJ_HABITS`): bridges from a 6 BPM gap
    (21.7% of handovers -> 12.8%), a throw at most once in sixteen bars and never two ringing (ringing 53% -> 20% of the
    time).
  - *Code and tests.* **MIDI note-offs** (N5): one pending off per channel and pitch (notes cut short 20.6% -> 0).
    **Failures are seen** (N6): skipped steps, failed bar parts and lost render chunks in one register, listed first by
    errorReport, a FAULTS badge in the header; a batch render with a lost chunk fails, a single one is saved
    `-INCOMPLETE`. **One try per part of onBar** (N7, `onBarPart`: with barMotion throwing, 403 beat-one kicks and 5
    blends in 14 minutes, was 0 and 0). **Tests that can't fail** (N8) now assert, and aa-suite-hygiene flags a literal
    true and `||true`. **Curation** (N11, `CURATION_UPGRADES`): the extras are sketched as the four takes are, novelty
    only breaks near-ties (unsketched records shipped 48 of 80 -> 0; 72 of 80 commissions ship a different record).
    Renders ignore the Music Lab's learned weights; `options.strategy` is an own-key lookup; **the harness mock is
    strict** (throws where Chrome does; it found `duckRumble`'s negative time in a record's first 1.6 ms); the dead
    `MOTION_MATES`, `PRODUCTION_DNA` proxy, `state._schedWarned` and `BENCH.sketches` removed.
  - *Instruments* (`INSTRUMENT_FIXES`). **No kick renders on the scheduler after a gear change** (H9: every tone step
    prepared). **The kit's kick layer, crash and 808 on the level plan** (H12: the kick layer 47 of 50 files at -25.3 LK,
    it spanned -56 to -22; one silent sub kick left out; every file from its onset; long crashes faded). **Held sung
    notes loop a steady slice, crossfaded** (H13: 18 of 62 seams stepping -> 0). **Mid-note steps removed** (H14: the
    bass guitar's click +39 -> -5 dB against its top end, latex +24 -> -17, m1 +13 -> 0). **The arp's filter follows
    the note**, each type on the plan (H16: all three at -25.2 LK; the worst bandpass arp -53 -> -33.7). **The drone at
    the 40 Hz floor** (H17: 41-78 Hz, under 1% below 40 Hz, was 88%; its old loudness kept, `DRONE_CAL`). **One Leslie
    and one tremolo per deck** (H18: the rotor had run on 60 of 1,902 organ chords and 200 of 1,164 rhodes chords, and
    left 1,398 oscillators never started). **Driven kicks at 2x** and decimated (H19: the fold-back into 10-15 kHz 16 ->
    30 dB under the kick's own; the delivered engine untouched).
  - *Mix and master.* **The bus saturation cleaned up** (S1, `BUS_CLEAN`): the deck shapers driven 6 dB less with their
    level kept, the transformer at half drive, and a true-peak limiter (`masterGuard`, 6 ms lookahead, 4x interpolated)
    in front of the clip guard: products at 500 Hz-2 kHz 7.5-15.2 -> 15.6-24.7 dB under the music on the review's
    records (hard techno's distortion arc kept), the survey's worst true peak -0.25 -> -1.61 dBTP, loudness a median
    +0.37 LU. **The bass under the kick** in seven deep and tech styles (S2, `bassUnderKick`, `BASS_UNDER_KICK`): 2-3
    dB at the deck, the voice unchanged (deep minimal +3.7 -> +0.7 dB over the kick). **The auto-gain** (S3,
    `AUTO_GAIN.out490`, `AUTO_GAIN_REFIT`): punch and glue terms, each record measured at the trim it plays at (1.30 ->
    1.10 LU rms on its build; the first-peak spread over 54 styles 6.7 -> 5.9 LU, the middle half 30% tighter). An exact
    trim needs the first peak measured at commission -- left as a design decision. **The stereo field** (S4,
    `STEREO_FIELD`): the pad widener's side capped at 1.4 (its mono fold -2.5 -> about -1.0 dB), a short early reflection
    on the chords, the percussion a fifth off centre, the master echo fed above 200 Hz (an echo throw had swung the kick
    and sub side to side; now 31-35 dB under the mid). **One latency for every chain** (H22): each mastering chain 192
    frames, each deck path 448, and ECO's oversampling changes wait for a silence (11 shapers had flipped live, a 17 ms
    jump); the real latencies to be checked in Chrome.
  - *Voices* (`VOICE_UPGRADES`, `ACID_FILTER`). **Every drum hit one shape** (H15, `hitEnd`): a soft hit decays as fast
    as a loud one (a closed hat to -20 dB 19.3 ms at v 1 and 25.9 at v .25 -> equal). **Metal hats** (S5): six squares
    at the 808's frequencies with a fifth of noise, four rotating takes rendered at start (centroid 13.8 -> 8.7 kHz,
    energy above 15 kHz 42% -> 0.7%; on the plan at the noise hat's level, about 2.5 dB more A-weighted). **The piano**
    to 60 partials with a soundboard thump, **the clap** four jittered hands and a wide room, **perc 1** a struck wooden
    bar (1 : 2.76 : 5.4), **the ensemble's** LFOs free-running a third of a cycle apart, **the moog and psy drive eased**
    (the worst products -7.6 -> -11.4 dB under the note) (S7). **The 303's filter is a diode ladder** (S6): a
    zero-delay-feedback model in an AudioWorklet, tanh in the feedback -- the passband thins as the resonance rises
    (500 Hz: +2.7 dB at .3, -1.9 at .95), past 1 it sings by itself at 1.19x the cutoff at every rate; the old Q mapped
    so a record's peak stands where it did (median note .60, 5.5% scream, 2.7% self-oscillate, the ride's last bars);
    the hollow colour the same ladder across its last stage; the biquads where no worklet runs; 7.2 us a block.
  - *At integration.* The moog re-centred on the level plan, +0.8 dB (it sat 1.0-1.5 dB under, and which records the
    lab drew decided whether se-level-plan passed; `AUTO_GAIN.bassModel.moog` -2.6 -> -1.8 with it). Suites made robust
    to the 54th style's remapping of records: `ai-perc2` measures at the first peak (the intro sample had rested on 27
    records), `se-level-plan`'s bass over 6000 records, 80 a variant. `cf-poly-stab` (deep house's chord effects),
    `dn-one-swing-grid` (deep house's `swingLanes`), `ck-scan471-bass-kick` (the eased drive's small-signal gain) and
    `u-deck-audio-exports` (the ladder reads the deck's lazily made `acid` as stopAcid does) updated. The auto-gain
    re-checked on the merged build: 1.38 LU rms over 108 first peaks, mean +0.04; a re-fit gained 0.05 and generalised
    worse with a style left out (1.45), so E's constants stay. How it works: 54 styles, 50 voice generators, a paragraph
    for each change.
  - *Not done.* Whether Safari loads the guard worklet from a `blob:` URL (needs Safari); the true latencies and the
    limiter's CPU in Chrome; the exact trim; the arp's hall send, which the arp level move does not reach (as H3 was),
    and the pad and percussion sends that still glide in at a slam; and, found and left: the interlude's own blend-out
    starts 4 bars into a phrase, CLOSE pressed during JAM waits for the release, cueing a code while the close is armed
    replaces the queued closer, and `tools/wa2.js` is not yet as strict as the harness's mock.
  - *Tests.* 27 new suites (`dh-` to `dx-`, `ea-` to `ek-`) and 9 in the sound tier (`sp-` to `sx-`), each failing on
    the build before its package; `ax-stream-fingerprint` re-baselined (72547056-4397fd8d; the 54th style deals every
    record anew). Tools: `style-confusion.js`, `lib/instruments.js`; `wa2.js` runs the page's own worklet processors
    and the true-peak guard; `gain-fit.js` measures at the trim, in pieces (`CACHE`). Listening: `fixes-v1.490-ab/`
    (seven records as v1.489 and v1.490 play them, deep house, and three changes heard one at a time). Backup of v1.489:
    `_backup/v1.489/`. **137 suites, 0 failed; the sound tier, 23 suites, 0 failed.**

- **v1.491** — *Every style's intro reveals the record* (by request: "why are there no segment motions in track
  intros?" -- answered: an intro is a frame, and a frame takes no moves, so the DJ can mix over a record that holds
  still; only deep minimal declared an intro reveal (v1.480), and 10 of 540 records moved anything in their intro --
  then "yes, for every style").
  - *The table* (`STYLE_INTRO_DATA`, read through `styleMotionFacet` in `resolveMusicRules`, so its switch is live).
    Four families, each a list of kinds in order of preference and where each starts: the **drum-led** styles (37,
    every style not named below but deep minimal) the whole-groove filter, then the hats' filter, the chords', the
    pad's and the bass's, from x0.55 (the keys and the pad from x0.45); the
    **keys-led** (7: filter house, robot pop, amapiano, deep reggaeton, dubstep 140, jazz electronic, electronica) the
    chords' filter, then the pad's and the groove; the **ambient and downtempo** wing (8: ambient techno, pop ambient,
    hypnagogic techno, chillwave, downtempo, organic beats, night bus, emotive breaks) the pad's filter, then the chords'
    and the groove, both from x0.45 (the groove x0.55); **dub techno** the chords' space -- their dub echo, its ring and
    the hall -- from x0.5, then the pad and the groove. Deep minimal keeps its own (the pad, else the chords, from x0.45).
    The recipe's `motion.intro` gains `fromBy`, a kind's own start (validated): a stand-in groove filter starts the hats
    where the drum-led styles do, 3.35 kHz at the MOTION default, not at 1.9.
  - *What plays* is v1.480's rule: in an opening frame of 8 bars or more the first of the style's kinds whose track
    plays there opens from its start to the record's own setting over the frame's last phrase (16 bars, or all of a
    shorter frame), eased, ranked first so the MOTION knob plays it and takes it as deep as the rest, and spending none of
    the frame's budget. Over 540 records (ten a style) 520 open with a reveal (v1.490: 10): the groove filter on 341, the
    chords' filter 83, the pad's 75, the bass's 11, the chords' space 10; the 20 without are hyperpop's and jersey club's
    4-bar intros. At the default (200%) the hats start at 3.35 kHz (x0.26 played), the keys and the pad at about a sixth
    of their filter, the dub echo nearly dry (its send x0.21, its return x0.46, the hall x0.02, the stab itself
    untouched); each is home by the intro's last bar.
  - *Nothing else moves.* The plan after the intro is the plan v1.490 drew, to the bit (216 of 216 records), and in the
    intro only the reveal is new; with MOTION at 0 nothing moves; the view says it ("the whole groove opens: x3.84 as
    the record arrives, over bars 0-16 of the intro"), and the style contract's motion summary names what the intro
    opens (and every kind by its name: it had printed `kickTone`). Switch: `INTRO_REVEAL.all` (on); off, only deep minimal reveals, as v1.490.
  - *Heard* (each record rendered against itself with the reveal held; `tests/sound/sy-intro-reveal-heard.js`): tech
    house (seed 39595) the hats' energy above 6 kHz 11.9 dB under at the intro's start, -26.7 -> -14.4 dB over the
    intro (held, -14.7 throughout); jazz electronic (7919) the keys after their bus above 1 kHz 28.6 dB under, -40.6 ->
    -11.3; dub techno (7919) the echo against the stab 18.9 dB under, home by bars 14-15. Each home by the groove (the
    two renders 63-80 dB apart at bars 17-18) and none of them a level change (within 0.6 dB).
  - *Tests.* `em-intro-reveals` (new: every style declares one, one move in every opening frame of 8+ bars and none in a
    shorter one, its shape, nothing else moved, the knob and the switch, the view); `sy-intro-reveal-heard` in the sound
    tier (new; on v1.490 five of its checks fail); `ct-pad-motion` (other styles' frames move nothing but the reveal)
    and `by-motion-pronounced` (the planner's depth census leaves the reveal out) updated; `se-level-plan` runs alone
    (`@serial`: its 6000-record levels job, run beside two other suites, left render children dying without a message,
    most likely out of memory); `ax-stream-fingerprint` re-baselined (21e95e6e-aec32495: 416 of 424 records move, only
    in `rules`, `music.rules` and `music.motion`; no note, voice, section or level). Listening: `fixes-v1.491-ab/`
    (five intros as v1.490 and v1.491 play them). Backup of v1.490: `_backup/v1.490/`. **138 suites, 0 failed; the sound
    tier, 24 suites, 0 failed.**

- **v1.492** — *The modular lane: ten families, and a way of playing for every record* (by request: "The sounds that
  the modular tracks uses, are much too similar for each track. Could you add more variation in the sounds used?";
  asked, the sound and how it plays, clearly different from record to record and still in style).
  - *What it was.* One patch shape on every record that has the lane (116 of 750 records of the fifteen styles that
    grow one): a short sine-based blip -- cross-FM, ring mod or a wavefolder, 50-190 ms -- through the same low-pass gate
    (from 0.9-3.3 kHz down to 160 Hz), in the same register over the root, from one pool of fifths and octaves, at
    sixteenths, into the same echo (feedback .5, send .5, a 3 kHz loop); and the same ranges in all fifteen styles.
  - *The families* (`MODULAR_PATCH_DATA`, voices in `MODULAR_VOICE`): the **blip** (v1.491's patch, as it was drawn),
    the **bongo** (a resonant low-pass gate struck with a pitch drop and a click: the west-coast wood), the **ping** (a
    pinged FM tone with a long ring), the **modal** resonator (marimba, metal bar, glass, bell or gong partials, struck
    with a mallet; `MODULAR_MODAL`), the **pluck** (an east-coast saw or square through a swept resonant lowpass), the
    **zap** (a fast falling chirp, sometimes folded), **noise** (a band of noise at the note, sometimes ring-modulated),
    the **drone** (two detuned oscillators with a slow filter swell, held for its gate, gliding), **bits** (a hard FM
    strike through a bit quantiser) and the **clank** (two squares at a cowbell's ratio through a bandpass). Every
    source is stopped and every ramp ends above zero; ECO plays four of them leaner (the resonator's first two
    partials, one oscillator of a drone or a pluck, no mallet or click).
  - *The playing* (`MODULAR_STYLE_DATA`, a palette for each of the fifteen styles; `modularCoverage` holds every style
    that grows the lane to one): the register's length (5-16 steps; odd lengths phase against the bar), its clock
    (sixteenths, eighths, dotted eighths, quarters), a Euclidean or a random rhythm with at least two strikes a bar (a
    drone one), an accent register (the mean velocity held at 1), the pitch pool (`MODULAR_POOLS`: v1.491's fifths, the
    root, octaves, the record's scale, its pentatonic, a chromatic cluster, a wide spread), the octave, folded into the
    family's range (`modularFold`), how often the register mutates, the ratchets, the cross-clocked second register,
    the glide, the pan (fixed, wandering, alternating), its own echo (division, feedback .21-.71, send .15-.67, the
    loop's darkness; `startModular` sets the deck's loop for the record) and a brightness on the family's filters. IDM
    leans to bits, the resonator, zaps and noise over odd lengths and a chromatic cluster; dub techno to pings and drones
    at slow clocks into a long dark echo; hard techno to clanks and noise on the root; deep minimal and tech house to
    the bongo and the blip; acid and trance to plucks.
  - *Nothing else moves.* Every draw is the record's own, on a stream of its own after every draw v1.491 made
    (`modularVariety`); at playback the bar's shared stream moves exactly as v1.491's mutation moved it (`mut0`, so the
    lanes after it draw what they drew: 0 of 1,280 bars differ over 40 records) while the register mutates on a stream
    of its own, and a strike's pan, noise offset and ratchet draw on the hit's own (`modularHitStream`). Compared field
    by field over 424 records, the 19 with a modular lane move, and only in `modular`. The events and the MIDI follow
    the clock, the octave, the accents and a drone's gate; the log names the patch ("modular patch: noise · register 8
    (mut 3%/bar) at 8ths, euclid · root pool +12 · delay 0.375b fb 23%").
  - *Where it sits.* Each family is set to the blip's level as the lane plays (`LEVEL_CAL.mod`, measured with the lane
    soloed through the deck, its echo included), and a record that strikes less often than v1.491's ten strikes a bar is
    lifted by 60% of the difference in decibels, a busier one lowered (`MODULAR_LANE`, within x0.7-2). Dry, over two
    bars of 180 records: the lane 0.7 dB under the blip of before; the families from noise at -6.1 dB (a band of noise
    strikes hard for its loudness, so it is held to its peaks) to the resonator at +3.1; the loudest strikes (p90) at
    most 4.4 dB over the blip's (the pluck). Soloed through the chain, 90 records with the motion held: a median 0.9 dB
    under v1.491's lane on the same record (p10 -5.4, p90 +4.3), the peaks a median -7.2 dBFS (-9.0) and p90 -3.8
    (-5.5). In the full mix the four A/B records' loudness moved 0.03 LU at most.
  - *Heard apart* (`tests/sound/sz-modular-heard.js`): the families' centres a mean 3.67 standard deviations apart in
    what a strike sounds like and how the lane sounds (the closest pair, ping and modal, 0.73), the blip family's strike
    still the blip's (0.98); the records of a style x1.47 further apart than they were (the least hard techno x1.15, the
    most dub techno x1.94), none less varied; the styles' centres 0.96 -> 2.94 apart. Over 300 records
    (`tests/en-modular-variety.js`): all ten families drawn (zap 55, pluck 44, blip 42, bits 34, noise 28, bongo 24,
    clank 22, ping 20, drone 16, modal 15); two records of a style share a family 20% of the time (v1.491: always); 10
    register lengths, 4 clocks, 2 rhythms, 7 pools, 3 octaves, 3 pans and 6 echo divisions (v1.491: 3, 1, 1, 1, 1, 1,
    2); every note in its family's range and a scale pool's notes all in the record's scale.
  - *Not done.* Per record the lane's level varies a little more than it did: dry, the 10th to 90th percentile across
    records spans 10.0 dB (v1.491: 8.3); a short, dark pluck an octave down can sit about 8 dB under the blip it replaced.
  - *Switch:* `MODULAR_VARIETY.on` (on); off, v1.491's modular to the bit (with `MOTION_SPANS.long` off as well, the
    fingerprint is v1.491's, 21e95e6e-aec32495).
  - *Tests.* `en-modular-variety` (new: palettes and coverage, the family from the palette, the playing, notes in range
    and in scale, nothing else moved, the bar's stream, every family through the strict mock at full and ECO, the events,
    the MIDI and the log); `sz-modular-heard` in the sound tier (new; the lab, `tools/lib/modular.js`, runs as a job of
    the tier's own, `render({kind:'modular'})`); `ck-scan471-bass-kick` check 6 reads the second register's notes
    through `modularMidi`; v1.492's own fingerprint 145c4070-dac56094. Listening: `fixes-v1.492-ab/` (each family
    soloed on a record of its own, v1.491's patch against v1.492's, and four of them in the full mix). Backup of v1.491:
    `_backup/v1.491/`.

- **v1.493** — *Segment motion as long as its section* (by request, of a rominimal record, seed 617601908: "there are
  large sections that have no segment motions. E.g. the 'build' section stays static most of the time. Could you do
  something about this? E.g. make the segment motion longer, when the section is longer?").
  - *Why.* Since v1.450 every move was a phrase of 8 or 16 bars against an edge of its section, whatever the
    section's length. The reported record (intro 40, groove 64, build 64, peak 80, breakdown 24, peak II 40, outro 40
    bars) moved its build over its last 16 bars only -- 48 of its 64 bars with no move under way -- its groove over its
    first and last 16 (32 still) and its peak over its first 16 and last 8 (56 still).
  - *The rule* (`motionSpan`). Still whole phrases (8 bars) against an edge, and now as long as the section allows. In
    a build every move arrives at the drop: the first rises over the whole build, the second over its last half, the
    third over its last quarter, the ones after over 8 or 16 bars -- layers joining as the drop nears. Elsewhere the
    first move takes the first half (in whole phrases, rounded up), the second the rest of it to the last bar, the third
    the whole section (a slow move under the two), the ones after 8 or 16 bars against alternating edges, as before; a
    groove filter reopening takes the whole build, or a peak's first half (16 bars where it has them). A section of
    whole phrases moves in every bar once it plays two moves, and the MOTION default plays two or more wherever a
    section moves.
  - *A long move runs straight* (`motionCurve`). Two moves in three are eased, slow out of the start and slow into the
    end; over 64 bars the ease held still: rendered, the reported build's first move -- the groove filter opening x10
    over the whole build -- moved nothing above 1 kHz until bar 17 (16% of its travel, in octaves, by bar 16). A move of
    24 bars or more now runs straight in the log, the same distance every bar (683 of 12,914 moves over 324 records, 428
    of them drawn eased).
  - *Nothing else moves.* Kinds, sizes, ranks and order are v1.492's: the old rule's 8-or-16 draw is still made (the
    moves after the third read it), and so is the ease's. Compared field by field over 424 records, 379 move, only in
    `music.motion` (the straight ramps alone change 265 of them).
  - *Measured.* The reported record's groove, build, peak and second peak move in every bar (v1.492: 32, 48, 56 and 8
    bars still); its intro, its strip breakdown and its outro still hold still where they did, on purpose (frames the
    DJ mixes over; the intro has its reveal, the outro its homecoming). Rendered, the build's energy above 1 kHz in each
    8-bar phrase: v1.492 -37.8 -37.9 -38.2 -38.2 -38.2 -38.1 -36.8 -29.4 dB (still for 48 bars, then all at once);
    v1.493 -37.8 -37.3 -36.8 -34.7 -32.2 -30.2 -29.0 -28.7 (rising in every phrase); the groove's filter now closes over
    32 bars instead of 16. Over 324 records of every style at the MOTION default (`tests/eo-motion-spans.js`): bars with
    no move under way, in sections that move, 4.3% -> 0.3%, in builds 13.4% -> 1.6%; sections still for 16 bars or more
    12 -> 0 of 1,418; every move whole phrases against an edge (12,914), every build move arriving at the drop (1,601),
    every build of whole phrases rising over all of it (288).
  - *Switch:* `MOTION_SPANS.long` (on), for both: off, v1.450-v1.492's spans and curves (v1.492's fingerprint,
    145c4070-dac56094); `MOTION_SPANS.straight`, the length from which a move runs straight (24 bars).
  - *Tests.* `eo-motion-spans` (new: the reported record, the census, the phrase-and-edge rule, the long moves straight,
    and only where the moves sit changed); `bf-motion-on-musical-lanes` (a ramp is whole phrases, a multiple of 8 bars,
    no longer 8 or 16); `ax-stream-fingerprint` re-baselined (5e0d6e44-d9250d42). `tools/lib/song.js` takes `setup`, run
    before the record is composed -- a composing switch, where the prelude, run after `composeTrack`, comes too late.
    Listening: `fixes-v1.493-ab/` (the reported record's build and groove as v1.492 and v1.493 play them). Backups:
    `_backup/v1.493-pre/`, `_backup/v1.493-b/`. **140 suites, 0 failed; the sound tier, 25 suites, 0 failed.**

- **v1.494** — *The quiet opening is set in front of the record, not into it* (by report, of a night's first record --
  deep minimal, seed 1850537049: "there is a segment motion in the intro on the chords track, while the chord track
  doesn't play in the intro. Why is that?").
  - *Why.* About seven nights in ten open on sixteen bars of ambience (and sometimes a voice) before the first kick:
    `startNight` put a prelude section in front of the record after the record was composed. Everything the record had
    planned by the bar stayed where it had been planned -- the segment motion (`music.motion`'s section starts), the
    music layer's sections (`music.sections`), the consequential edits, the gear change (`harm.shiftBar`), the
    harmony's cycle, the theme's windows (counted by `phraseAt` from the deck's first bar), the build's snare roll
    (drawn by boundary index) and the energy average that decides which sections behave as breakdowns -- so all of it
    played sixteen bars early. On the reported record the intro's reveal of the chords ran under the prelude, where
    the chords do not play (the move the arrangement drew over the opening, with the chord row empty under it), the
    intro then held still, and the groove's whole-groove filter closed during the intro, so the groove arrived
    muffled. Over 108 records of every style, the old graft played a motion value other than the record's own in
    12,479 of 13,664 bars, put 44 bars' worth of edits out of place and every record's theme windows out of step.
  - *The fix* (`graftPrelude`). The prelude takes the record's timeline with it: every bar-numbered plan moves by its
    length (the motion plan's section indices by one); the harmony's cycle and the phrase windows count from the
    record's own first bar (`harm.off`; `phraseAt` leaves a grafted section out of its count); the breakdown test's
    energy average leaves the prelude out; and through the prelude the record holds the state it starts in (`motionRaw`
    reads a bar before the plan's first section as that section's start: the reveal's start, the chords or the pad
    dark, ready to open over the intro). The record's own first bar is also where its loops and draws count from
    (`recBar`, `recStep`): the odd percussion and cycle lengths, the modular's register and its streams, the mantra's
    16-bar blocks, the bar's and the step's random streams and the music layer's event ids, the fills, the build's roll,
    the throws, and the DJ's hands (no jam ride or gesture in the record's own first 8 bars).
  - *Measured* (`tests/ep-quiet-opening.js`). The reported record's reveal sits over its intro (bars 16-32; until
    v1.494 bars 0-16, under the prelude); the chords' tone holds x0.17 through the prelude and opens to x0.98 by the
    intro's last bar. Over 108 records of every style, a record behind a prelude plays its own plan bar for bar: every
    motion value, the music layer's frame, the harmony, the theme, the edits and the phrase windows at bar b+16 are
    what they are at bar b without one (the old graft: all 108 records out of step). Through the scheduler, six
    records play the same events in every step of their first 64 bars (14,684 events) behind a prelude as without one
    (the old graft: 1,980 steps differ). Rendered, the reported opener's groove now arrives open, then closes as written
    (-29.7 dB above 1 kHz in its first phrase; -42.1 before).
  - *Nothing else moves.* Every record but a night's opener, and every replay of a code, plays exactly as before: the
    composition is unchanged (`ax-stream-fingerprint` holds 5e0d6e44-d9250d42) and every helper is the identity
    without a prelude.
  - *Tests.* `ep-quiet-opening` (new; the old graft, its control, fails it). Listening: `fixes-v1.494-ab/` (the
    reported opener, prelude, intro and groove, as v1.493 and v1.494 play them). Backup of v1.493: `_backup/v1.493/`.
    **141 suites, 0 failed; the sound tier, 25 suites, 0 failed.**

- **v1.495** — *The five left* (review-v1.488.md, "found while doing it and left"; asked: "fix the bugs 1-5"). Bug
  fixes, no switches: the composition is unchanged (`ax-stream-fingerprint` holds 5e0d6e44-d9250d42).
  - *1. The arp level reaches the arp's room* (`aRvLvl`, `ARP_HALL`). An arp note took its hall send from its own gain,
    in front of `aBus`, and the arp level move rides `aBus` -- H3's fault on the chords, left on the arp. Rendered, the
    arp alone in a progressive house groove held at x0.25: the lane (dry and echo) -12.0 dB, its hall 0.0. The arp's and
    the steel pans' sends now go in through a level of their own, which the bar moves with `aBus` (the same value, the
    same 0.8 s glide) and a record's entry sets with it: the hall -12.0 dB with the lane.
  - *2. A slam's sends are its own on the drop* (`deckEntry`, `padSendLevels`, `percSendLevels`). The pad's hall and
    echo and the percussion's room and slap were the load's at rest and then glided to the bar's space move (0.8-0.9 s
    time constants): through the scheduler, a slam into a bar with the spaces at x1.8 dropped with the pad's hall at
    0.36 against 0.65, the percussion's room at 0.06 against 0.33, and still short a second later (0.55, 0.25). They are
    set at the entry bar's values now, with the filters and levels v1.490 set; a double drop the same.
  - *3. The interlude's blend-out starts on a phrase* (`blendLenFor`). A blend length rounded to 8 bars, counted back
    from the end, is a phrase start only where the last phrases are 8 bars: the interlude's 12-bar re-entry phrases 8+4,
    so its 8-bar blend began at bar 44, four bars into the re-entry's phrase ("mix-in 4 bar(s) into the outgoing's
    phrase"). The blend now starts on the phrase it would have started inside where the bounds allow the longer blend --
    the interlude's: 12 bars from bar 40, its re-entry and mix-out floor -- else on the next phrase if that leaves four
    bars (two keys apart: 4 bars from 48). Over 108 records of every style, into a record of their own key and tempo,
    every blend starts on the outgoing's phrase (v1.494: 106; the two that moved were jersey club's off-grid forms).
  - *4. CLOSE pressed during a JAM releases it* (`jamRelease`). The close cut the record and cued its closer, and the jam
    took the cut off again at the next bar: the closer waited for JAM to be pressed again. CLOSE is the later word now --
    the jam is released as its button releases it, and the closer comes in on the close's cut.
  - *5. A code cued while the close is armed plays before the closer* (`cueCodeTrackNow`, `commissionCloser`). The code
    took the queued closer's place and the closer stayed "queued" in the crate for good, with nothing said; and a closer
    still being written when a code was cued took the code's place (and a shelve stayed armed for the next commission). Now the code plays
    next, the closer planned for the record before it is shelved (and the log says so), the close stays armed, and a
    closer written for the code's record -- from its key and tempo -- follows it; a closer written meanwhile is shelved.
    The later press wins the other way too: CLOSE pressed while a code is still being composed (its 150 ms) takes the
    slot, and the code is said to be shelved (it was shelved without a word).
  - *Found while doing it, left:* a code cued while the closer itself plays is said to be next, blends in over the
    closer's last bars and is cut off by the night's fade when the closer ends.
  - *Tests.* `eq-the-five-left` (new; v1.494 fails every section); `tests/sound/sp-level-moves-heard.js` (the arp's
    hall, rendered); `cb-scan-fixes-voices-mix` (the arp's send is read where it now enters the hall). Backup of v1.494:
    `_backup/v1.494/`. **142 suites, 0 failed; the sound tier, 25 suites, 0 failed.**

- **v1.496** — *The emulator refuses what Chrome refuses* (review-v1.488.md, found while doing N11: "`tools/wa2.js` is
  not as strict as the harness's mock"; asked: "fix 9. Safari works"). Tools and tests only; the engine is unchanged.
  - *Why.* The suites' mock has refused what Chrome refuses since v1.490. The Web Audio emulator that renders whole
    records for the sound tier and the tools accepted all of it: a NaN value or time was dropped without a word, a
    negative time moved to 0, an exponential ramp to 0 held, a source started twice or stopped before it started, a
    connection made to nothing, an Array taken for a WaveShaper curve. It also differed where Chrome does not throw: an
    oscillator type it does not know went silent (Chrome keeps the type it had), a second connection with the same
    termini summed the signal twice (Chrome ignores it), and a curve changed after it was set was heard (Chrome copies
    it). So a voice Chrome would not play played in every render.
  - *The fix* (`tools/wa2.js`, WHAT CHROME REFUSES, REFUSED). Every call the mock refuses is refused, with Chrome's
    error and words: a param's value and every automation method (a missing or non-finite number, a negative time or
    time constant, a ramp to 0, a curve of under two points or no duration), a source's start and stop, connect to
    anything but a node or a param, a curve that is not a Float32Array of two points or more, an oscillator type set to
    'custom', a buffer source given a buffer twice, and the context's createDelay, createBuffer, createPeriodicWave,
    createScriptProcessor and an OfflineAudioContext at sizes Chrome refuses. And the ones beside them that Chrome
    refuses and the mock does not model: an output or input index that is not there, a node of another context, a
    disconnect from what is not connected, a convolver buffer of three channels or of another rate, a splitter or
    merger outside 1-32, startRendering() twice (a rejected promise), a worklet processor never registered in the
    context (the guards were made by name, registered or not, and anything else became a silent stand-in),
    setPeriodicWave or a source's buffer given something else, a channel count outside 1-32. An enumerated value a
    property does not have is ignored, a second connection with the same termini is ignored, a curve is copied when it
    is set; nodes know their context; a media element source has no input. Each refusal is counted in `EMU.refused`
    under its kind and the app frame that made it (`tools/lib/page.js` sets `EMU.where`); a render reports them
    (`r.refused`; `tools/render-song.js` prints them; `WA2_REFUSED_LOG=<file>` logs every sound-tier job's).
    `EMU.strict=false` is the emulator of v1.453-v1.495.
  - *Measured.* The engine asks for none of it. 0 refusals in the 157 jobs of the sound tier (125 song renders, 54 of
    them one record of every style with the sample library, and 32 lab jobs of seven kinds), and in 72 more renders of
    12 bars with the samples (every style's bars 32-43, eighteen styles' first 12 bars); nothing swallowed. Three
    records rendered strict and lenient are the same sample for sample.
  - *Safari.* Checked by Jeroen: Safari loads the guard worklet from its `blob:` URL, which was N11's last open question.
  - *Tests.* `er-the-emulator-refuses` (new: the emulator against the mock on 42 calls, 33 refused and 9 taken; the
    refusals the mock does not model; the counting; the switch -- v1.495's emulator fails 14 of its 15 checks, with
    `WA2=_backup/v1.495/wa2.js`); in the sound tier `si-chrome-plays-it` (new) and `sa-renders-clean` (a render asks
    for nothing Chrome refuses). Backup of v1.495: `_backup/v1.495/` (its `wa2.js` with it). **143 suites, 0 failed;
    the sound tier, 26 suites, 0 failed.**

- **v1.497** — *The trim heard at the first peak, the modular at one level, the drums through the whole of a reopening*
  (asked: "Help me fix the other issues: 6. The automatic loudness matching is an estimate, off by about 1.1 LU on
  average. Making it exact means measuring each record's first peak when it's created. 7. Since v1.492 the modular
  part's volume varies more from record to record. A short, dark pluck an octave down can sit about 8 dB below the old
  blip. 8. ... when the whole-groove filter closes fully, the drums bottom out at 900 Hz."). The composition is
  unchanged (the fingerprint is v1.496's); all three are at playback, each behind a switch, on.
  - *6. The trim measured at the first peak* (`AUTO_GAIN_MEASURE`, `autoGainAsk`, `autoGainRun`, `autoGainSolveDb`,
    `autoGainLand`; review-v1.488.md, S3). As soon as a record is queued -- a commission eight bars or more before its
    blend -- a copy of the engine in a hidden page of its own (`musicWorkerRequest`, the Music Lab's) renders its first
    peak offline (`autoGainSection`: up to 16 bars from the peak's first, as `tools/gain-fit.js` measures the
    calibration), at the trim the estimate gave it, with the engine's own mix (a fader stays the listener's, on top of
    every record), its samples and the MOTION and PUMP knobs as they are, and measures its gated integrated loudness
    (`lufsIntegrated`, the page's own BS.1770 meter, the same filter as `tools/lib/loudness.js`). Nothing of the night
    is touched: not its decks, its clock or its random streams.
    *Found doing it:* the trim sits after the record's chain (v1.489), but the master's character compressor, glue and
    limiter give back only 0.3-0.9 LU of output per dB of trim at these levels (a trance peak trimmed 3 dB down came
    out 1.17 LU quieter, its deck's output exactly 3.00 dB), and the slope steepens as the limiter lets go. Taking the
    trim's dB at face value lands a record only part of the way (0.77 LU rms where the estimate left 1.16). So a record
    more than 0.15 LU off is heard again at the trim the master's typical slope (0.5) asks for, a third time if that has
    not crossed the target and is still off, and the trim is solved between two hearings -- the two either side of the
    target where there are such. On eight records of eight styles (`tests/sound/ta-trim-measured.js`): the estimate
    1.16 LU rms off the target, the measured trim within 0.021 LU of it on the seven the trim can reach (0.013 rms),
    seven in two renders and one (trance) in three; a drum & bass peak that would need +9 dB stops at the trim's +3,
    -2.58 -> -1.57 LU.
    *When.* One record at a time, two seconds after a commission's own work (the bar after it is queued); a record that
    arrives unmeasured -- the night's first, a cued code, a resumed one -- six seconds after it loads, its trim then
    gliding there (1.5 s) if it is still four bars or more short of its first peak and the ears have not trimmed it;
    after that the estimate plays it out, and the composer log says so. Each hearing boots a copy of its own; the
    scheduler's window is wide (`state.heavyTask`) while a copy boots and schedules and narrow again once its render
    runs off the main thread (the copy says when: `music-rendering`). A whole-set render waits for each measurement at
    its next hop, so a seeded render is the same set. Not measured: a bridge (held under a record's level on purpose),
    the bench, a phone or a touch device (LITE, a coarse pointer), a machine in ECO, an old code's record (no music
    layer to render), and a page where the copy cannot boot (the tests' harness: every suite's trims are the estimate,
    as before); a record whose render stumbled in the copy, or whose samples the copy could not load, keeps the
    estimate too (without counting against the copy), a later hearing that fails leaves the trim solved from the ones
    made, and after three records in a row the copy never answered for, the night keeps the estimate. A measured trim
    carries none of the ears' learned bias, which calibrates the estimate (on a matched record it only moved it by what
    the ears had learned so far), and a measured record teaches the bias nothing; the ears still hear every record and
    trim one that runs hot or soft against the set, and start their reading afresh when a trim glides in.
    `musicRenderJob` takes `loudness`, `audio:false` (a measurement: it yields every 16 steps on a message channel, which
    a hidden tab does not throttle, waits for its resampled chords on their promises, and hands back the numbers from
    one pass over the render, copying nothing), `motionAmt`, `pumpAmt` and `onRendering`; `deckTrimValue` is the trim's
    one formula. Found by an independent read of the code and fixed with it: the first record of a whole-set render or
    a radio edit is heard before a note of it is rendered (it glided in 20 s late); a render and the copy set no media
    session; the copy's `<base>` is removed as an element (the text replace also matched its own line in the script);
    the wait is on `performance.now()`, which does not jump.
    *Not yet watched in a browser:* the copy is the Music Lab's mechanism and the render job is the one the sound tier
    runs, but a night with it has not been played in Chrome or Safari: the composer log prints an "auto-gain:" line for
    every record (what it heard, the trim, how many hearings), or why it kept the estimate.
    `AUTO_GAIN_MEASURE.on=false`: the estimate alone, as v1.496.
  - *7. The modular at one level from record to record* (`MODULAR_LEVEL`, `modularGain`, `modularStrikeDb`,
    `modularBlipPhysDb`, `modularNoisePhysDb`). A family's level was one number, and inside a family a strike's energy
    moves with what the record drew -- its decay, how dark its filter starts, its register, its wave. Each record's
    strike is now brought to the blip's: a model of one strike's K-weighted energy at each note its register plays,
    from the patch alone (so a track code replays it), fitted on 3,000 strikes rendered alone (`modularStrikeLab`, new
    in `tools/lib/modular.js`; 0.25-1.1 dB a family), and for the blip and the noise, whose energy hangs on where their
    notes sit against their filters, a model of the strike itself. The bongo, the noise and the bits, which strike
    sharper for their loudness, sit 1.1-3 dB under the blip so their loudest strikes stay within 5 dB of the blip's.
    On 449 records of the fifteen styles, two bars each: the lane's spread from record to record 3.9 -> 1.8 dB, the
    middle 80% from -5.9..+4.1 to -3.0..+1.2 dB of the blip of before, the quietest record -14.5 -> -8.7 dB, every
    family's records closer together (in the sound tier's 180 records, sd 2.1-3.8 -> 0.9-1.7 dB a family). `MODULAR_LEVEL.on=false`: v1.492-v1.496's levels.
  - *8. The drums move through the whole of a reopening* (`GROOVE_DRUMS`, `grooveDrumShare`). The groove filter takes
    the drums' lowpass with its value to the power 1.25 and the lowpass stops at 900 Hz, which it reached at .091 --
    15% of the way (in octaves) up from the groove filter's deepest, .06: for that part of a full reopening the chords
    and the pad moved and the drums did not. Below twice their floor (1.8 kHz, the groove filter at .158) the drums'
    share now bends, straight in octaves, to meet the floor at the groove filter's floor: 900 Hz at .06, 1.2 kHz at
    .091, unchanged from .158 up, with no step at the bend; a 24-bar reopening raises the drums' lowpass on every bar
    (v1.496: 900, 900, 900, 900, 961 ... Hz over its first bars). `GROOVE_DRUMS.reach=false`: v1.446-v1.496's.
  - *Found while doing it, left:* the ears correct a record once by up to 3 dB of trim, and for the same reason as 6
    their correction comes out at about half its size at the output; with measured trims they are rarely asked to.
  - *Tests.* `es-trim-measured` (new: the page's meter against the calibration's, the solver, the job, the harness's
    no-measurement, the wait, the hearings, the window, the glide and the late path, what is not measured, failures and
    the give-up, one at a time, a commission through the scheduler, the copy's side of the render job), `et-groove-
    drums-reach` (new), `eu-modular-level` (new); in the sound tier `ta-trim-measured` (new; `TA_PART=1|2` runs half)
    and `sz-modular-heard` (the families held within 5 dB under to 2 over the blip of before, and the lane's spread
    from record to record against v1.496's). Backup of v1.496: `_backup/v1.496/`. **146 suites, 0 failed; the sound
    tier, 27 suites, 0 failed.**
- **v1.498** — *The grit lane* (asked, of Smelterij -- a music engine built partly from this one: "Look at the sounds it
  uses. Propose a way we can use the sounds (and corresponding events) for one (or more) new audio track(s), which would
  add some potential grunge to selected music"; of the proposal -- GRIT, a bed under the music; SCRAP, percussive debris;
  Wear, damage events on the record -- "yes do that", for its first step: GRIT on the core styles and the interlude, with
  before/after renders). Behind a switch, on (`GRIT.on`; `GRIT.interlude` for the interlude's scene): off, every record
  composes and plays as v1.497, to the sample.
  - *The voices* (`GRIT_PROCESSOR`, one worklet module, loaded once a context as the 303's ladder's is: `gritContext`).
    Smelterij's Noise Plethora voice whole -- its twenty programs, its per-program loudness, the X/Y drift, the resonant
    multimode filter with a saturating integrator, the low-pass gate -- and its four noisescaper processors: white/pink/
    brown noise with a sample-and-hold crush, GENDYN (Xenakis's dynamic stochastic synthesis), feedback FM and Poisson
    dust. Each ends itself when its record lets it go ('dispose'), resets a block that turns out non-finite, and runs
    nearly free while its level is 0. Measured in Chrome (offline, 48 kHz, the processors as they ship): a voice playing
    costs 0.6-2.1% of the audio thread (GENDYN 0.6, the FM 0.9, the dust 1.3, the noise 2.1; the Plethora 1.2-2.1, its
    twelve-sine Fibonacci cluster 4.4), a silent one 0.26%; a disposed voice is silent from its next block. A record
    plays one or two at a time of the three to six it builds: about 3-6% of the audio thread on its deck.
  - *The plan* (`GRIT_STYLE_DATA`, `gritDraw`, on the record as `tr.grit`). The eight core styles grow one on 45-60% of
    their records (hard techno .55, rubber techno .5, EBM .6, dark electro .6, raster .5, IDM .5, braindance .45, drill n
    bass .45), a beatless interlude on 60% (85% in a core style), nothing else. Each section draws one or two sources by
    the style's weights (Smelterij's alloy: hard techno leans on the walk, the noise and the dust, raster and IDM on the
    Plethora, EBM and dark electro on the FM) and the section's rules, Smelterij's abstract layer's: one source in an intro
    (a DJ's intro is sparse), a build and a peak; no FM, Plethora or dust in a build, no dust or Plethora in a breakdown;
    the level by the section (an intro .6, a groove .8, a peak .65, a build .7, a breakdown .75, a dub .8, an outro .75,
    each x.8-1.2, and two sources each x.8 so the pair sits about a decibel over one); each source from the section's first
    bar or a phrase in to its end or a phrase before; a tenth of the sections rest (raster's nearly half, to keep its
    silences). A Plethora program comes from the style's own set, the ones with a pitch tuned to the record's root
    (`GRIT_NP_PITCH`; not the Atari, whose monostable outlasts a root's period and holds: 50 dB down). The walk takes its
    band (300-2400 Hz by style), its delay (3/4, 1 1/2, 1 1/4 or 5/8 of a beat; a comb one period of the root, 55-110
    Hz, on 10-20% of records) and the bounds its feedback wanders in. An interlude's two beatless sections are a
    noisescaper scene (`GRIT_SCENES`): abyss, tectonic, machine or static crossing into one it can become, the record's
    five macros (weight, grit, darkness, motion, density), a Plethora drift from one abstract program to another, the
    walk. All of it from a stream of its own ("GRIT"), drawn on the record that ships -- `composeTrack`'s two ways out and
    each candidate of a sketch (`musicCandidateGroup`; *found doing it:* a sketch's winner carried its base's plan over
    its own sections, so 2 of 240 records replayed from their codes in `cm-scan471-dj` differed) -- after everything
    else; a bridge carries none; a prelude set in front of a record moves the plan with it.
  - *The playing* (`startGrit`, `barGrit`, `gritScene`, `stopGrit`; the buses `deckGrit`). A grit record's voices are
    built when it loads -- where the module is still loading, when it arrives, catching up at once -- each through
    Smelterij's own chain (the noise through two lowpasses and its saturator, the dust through a resonant band-pass and
    the saturator, GENDYN and the FM through a lowpass, the Plethora panned), a swell gain and its calibration into the
    deck's grit bus: a 40 Hz highpass, the groove filter's ride (the modular's and the arp's), the GRIT fader and the
    pump, so every kick ducks it with the music it sits under; a small send to the hall (none on raster). The walk is the
    deck's own and native: the record's mix after its mastering, plugged in only for a record whose lane has one
    (`wGate`), highpassed at 180 Hz, band-passed, into a delay whose output saturates (a cap at a quarter of full scale)
    and feeds back through a darkening lowpass, out panned across the field, ducked on every kick as the pump is
    (`duckForTrack`), at the deck's fader -- laid on the record, never fed back into it; its loop's gain stays under 1, the
    cap holds its swing, and its delay is never modulated (the lesson of v1.478's far field). Every bar re-states what
    the plan has there: each source's level (in over 1.5-3 s, out over 1-1.5, Smelterij's), its sound every two or four
    bars from the bar's own stream (GENDYN's breakpoints, the noise's colour, crush and cut, the FM's pitch and feedback,
    the dust's rate and band, the Plethora's program, X/Y, filter and drift), the walk's level, its wandering feedback
    (surging in a build's last two bars) and its pan; in the interlude every half bar the scene (`gritScene`: Smelterij's
    scape -- the crossing over the first 62%, a drift on every parameter, each source breathing on its own period, swells
    at .08 a second) faded two bars before the re-entry. A record entering mid-way plays its bar from the first it hears.
    At the record's end every level goes down and the voices are told to dispose. Where AudioWorklet cannot run the bed
    is silent and the walk plays alone.
  - *The levels.* Each source at level 1 is brought to -24 LK as it plays (`GRIT_CAL`, `GRIT_NP_CAL` a program's own;
    `tools/lib/grit.js`: noise -26.2, GENDYN -26.2, FM -22.8, the programs -12.7 to -27.1). *Found doing it:* Smelterij's
    dust rang 70 dB under full scale -- a band-pass of Q 12 at 80 Hz passes a thousandth of an impulse -- so its thumps
    were never heard; a drive into the band-pass (`GRIT_DUST_DRIVE`, x300) brings them to its saturator, as the chain was
    evidently meant to work. Inside each chain the voice's level keeps Smelterij's own scaling (`GRIT_PRE`), which is what
    its saturators hear. Measured in the mix on the six listening records (the render with the lane against the same
    without it, K-weighted): a groove 11-15.5 dB under the record, a build 13-16, a peak 15-27, a breakdown with two
    sources 8.7; the interlude's scene 2.6 dB over the quiet chords of its first section (the scene at half its level
    there, `GRIT_LEVEL.sparse`), 11 under the second, gone 26 dB by the bar before the re-entry.
  - *The desk.* A GRIT channel (80%, its VU; the mixer has 26 rows), muted and soloed like any other and enforced live; a
    record with a lane says what it plays in the DJ log ("grit lane: the walk (an echo at 442 Hz, 0.75 beats) + Plethora
    (CombNoise) + ...") and on its song card, and the arrangement view draws a GRIT row. How it works, *The grit lane*.
  - *The emulator runs a source worklet* (`tools/wa2.js`): a node runs there when something feeds it and rests once it is
    silent, so a worklet with no input would never have run at all; a browser runs a processor for as long as it returns
    true, fed or not. It now starts at the time it is made and never rests while alive.
  - *Not in this step* (the proposal's next): SCRAP (chaos ticks, metal hits pitched to the key, Plethora percussion,
    Slinger rings), Wear (dropouts, a blackout before a drop, freezes, splices, data bursts, generation loss on the
    record's own chords), the styles that would take a little of it or the beds alone, and a GRIT knob with motion kinds.
  - *Fingerprint* 9169e0a0-e07e5d4b: of its 200 records the 16 with a grit lane move, only in the field grit; with GRIT
    off it is v1.497's (5e0d6e44-d9250d42). Rendered with GRIT off, a grit record and a record without one are v1.497's,
    to the sample.
  - *Tests:* `ev-grit-lane` (new: the registry; the draw's odds and rules; its own stream, the code's replay, GRIT off,
    bridges, the prelude; the playing with the voices stood in for -- levels by span, the walk's level, feedback and
    surge, its duck, the end and the dispose, the fader and the mute; no AudioWorklet; off); in the sound tier
    `tb-grit-heard` (new: the voices run in the emulator, clean; the fader down is the record without a lane, to the
    sample; the lane silent in an intro without one and 8-24 dB under a groove; the interlude's scene in both sections
    and gone by the re-entry); `ax-stream-fingerprint` re-baselined. Listening: `grit-listening/` (six records before,
    after and the lane alone). Backup of v1.497: `_backup/v1.497/`. **147 suites, 0 failed; the sound tier, 28 suites, 0
    failed.**
- **v1.499** — *What is next, on the deck it will play on* (asked: "when a new track is line up I'd like to see it's
  style"). The free deck said "DECK B · idle" until the record arrived on it; the crate called it QUEUED, and the
  handover countdown, in the last bars before a blend, gave its name -- its style was nowhere on the desk. Now, from the
  moment it is queued (a commission, eight bars or more before its blend; a cued code, a request, the closer), the deck
  it will play on -- every way in loads the deck that is not the live one -- shows it, its border dashed: **NEXT** and
  its name, its key, its style (a hybrid with its partner, as the commission is logged, its mix in the badge's title),
  its tempo, its arrangement dimmed, and how it comes in: blends in, SLAM, DOUBLE DROP, the last record, a beatless
  interlude, or a drums-only bridge into the record after it (the bridge is written in that record's style, so its
  badge says it; a hybrid's partner is added); while the bridge plays, the deck it left shows that record ("after the
  bridge"). The live deck's style badge names a hybrid's partner too. On screen only: nothing plays differently, so no
  switch.
  - *How* (`deckNext`, `deckStyle`, `deckHow`, `deckProg`, `nextSync`; `renderDeckUI`'s idle branch). The queue is
    written from a dozen places, some after their bar (a commission finishes when its composition does), so the card is
    not drawn from them: the paint loop's `nextSync` compares what is lined up -- the slam waiting in its brake
    (`state.slamPending`), the queue, the record after a bridge, their slam, double-drop and closer flags -- and which
    deck is free, once a frame and before its paused-transport return, and redraws a free deck only when one of them
    changes (thirty frames that change nothing write nothing). A deck still riding out (a double drop's last bars) is
    not drawn over: it shows NEXT when it ends. The name is escaped. The countdown is as it was.
  - *Checked in Chrome* (the page with the master at 0): a commission asked for over the opener on deck A was on deck B
    when it had composed, seconds later, drawn by the paint loop alone -- NEXT, "9A · E min", "tech house × minimal
    909", 124 BPM, "lined up · blends in" -- with the countdown under it.
  - *Fingerprint* unchanged (9169e0a0-e07e5d4b).
  - *Tests:* `ew-up-next` (new: a night through the real scheduler, the deck cards given children of their own -- idle
    until the record is queued, NEXT with its name, key, style, tempo and arrangement on that frame, the record itself
    once the blend loads it, idle and then NEXT on the deck the handover left; a slam through its brake; a bridge into
    the record after it, a hybrid's partner added, and that record on the deck the bridge left; CLOSE shelving the queued
    record, then the closer as the last record; a hybrid on both decks; a record queued while paused shown on the next
    frame, and quiet frames writing nothing; the name escaped; fails on v1.498); `z-how-it-works` names it. Backup of
    v1.498: `_backup/v1.498/`. **148 suites, 0 failed; of the sound tier, `sa-renders-clean` (a render draws the deck
    cards too), 0 failed.**
- **v1.500** — *The review's work package* (asked: "Yes do that, include 2 and 3", after `review-v1.499.md`): the
  one-line fixes, the two guards that would have caught the worst of them, a track code that cannot run script on the
  page (the review's finding 3.1, its #2) and the output limiter that pumped on the records the loudness trim lifts
  (1.2, #3). One version. The change that alters what is heard (the limiter) has a switch, on; the bug fixes and the
  page's policy tag have none.
  - *The one-line fixes.* **Uplifting trance's sung anthem** (1.1, #1): `stepLeadAndFills` takes its names from the
    scheduler's bag, and `thDev`, which v1.464 added a call to inside the anthem's note, was not among them; every sung
    note threw `thDev is not defined`, so for 36 versions 19-22% of an uplifting trance record's breakdown and peak steps
    lost their percussion, bass, chords and pad to the scheduler's catch (the DJ log said "scheduler caught a bad step",
    the fault badge counted up) and the anthem was never sung. No suite had a vocal on a deck, so none entered the
    branch. **A record cued inside a slam's brake** (2.1, #4): the blend branch of `barCommission` checked everything the
    slam and double-drop branches check except the pending slam, so a code, a favourite, a history replay or CLOSE's
    closer cued in the two bars of the brake was mixed in under it; the handover flipped the primary deck, the braking
    deck's `endTrack` no longer saw itself as the primary, and the slam dropped a whole record later -- after the closer,
    in the night's last four seconds, with nothing able to be commissioned meanwhile (28 of 58 simulated nights with a
    hand on the buttons). `&&!state.slamPending`. **CLOSE in the brake** cut the record that was braking (gone in two
    bars anyway), not the slam's, which dropped uncut and played out whole, minutes, before the closer could come in;
    the slam's record is now cut where the playing one would be (34 bars on, on a phrase). **JAM in the brake** (2.2)
    set the tempo target to the slam record's tempo at once and the braking record sped up (+13 BPM in a bar; 26-46 BPM
    in 22 of 58 nights); `endTrack` sets it when the slam drops, so the handler leaves it. **A null among the stored
    favourites** (3.3) stopped the page's script at load: `renderFavs` read `f.code` of every entry at the top level, and
    nothing after it (LOOP, JAM, the code box, REQUEST, the view restore) was ever bound; `FAVS` keeps the entries that
    have a code. **`integrityCheck`'s theme loop** counted every audible window as a presentation
    (`if(...) heard++; else heard++`, both arms the same, 7.5); it counts presentations and returns, as the rule it
    checks says -- the same four findings on 648 records.
  - *The two guards* (7.1; kept so the class cannot come back). `tools/undeclared-names.js` reads the page's script with
    the parser that ships inside Node (acorn, through `node --expose-internals`: nothing to install), builds the scopes
    and lists the names no scope declares (3 s; on v1.499 it finds `thDev` and two browser globals, nothing else);
    `ey-no-undeclared-names` proves it on a planted page first, so that "none" means something, then runs it on
    `index.html`. `ex-samples-on-the-deck` dresses a deck as the loaders leave it (a vocal, speech, a break, a kit) and
    steps every style through its sections: nothing throws, the scheduler's register of failures stays empty, and each
    branch a sample unlocks (the anthem, the chops, the vocoder, the break slices, the speech, the kit's hits) is shown
    to have run; uplifting trance sings and loses no step. `ez-slam-brake` plays the three brake cases and the bad
    favourite through the real scheduler. All three fail on v1.499.
  - *A track code cannot run script* (3.1, 3.2). A TC8 code carries a recipe, and the recipe carried a `pin`: a palette
    that `applySketchPalette` copied over the finished record with `Object.assign`. `{pin:{palette:{name:"<img
    onerror=...>"}}}` made that markup the record's name, artist, title and key, strings the DJ log, the crate and the
    deck write with `innerHTML`: a code pasted into the box, a link opened with `?edit=` (which starts on load), a
    favourite or a history entry ran script on the page, which can read and change everything the page's address stores.
    Reproduced in Chrome before the fix. Closed in four places, each with its own check (`fa-track-code-safe`):
    *the door* -- `musicCleanRecipe` rebuilds a code from the fields a build writes (the thirteen fields of
    `musicalSpec` and the edit flag; the music layer's options as numbers, booleans and short plain words; the room; the
    comparison; the sources the record bound; the corpus stamp as a word) and every way a recipe gets in goes through it:
    the code box, favourites, history, `?edit=`, `composeTrack`'s `musicRecipe`. A pin, a palette, a name or markup in
    the options never reaches the composer; a code a build wrote comes back byte for byte and plays back to the same
    code; an unknown field is dropped, not refused, so a code that carries one still plays, as the record it names.
    `musicValidateRecipe` checks style names with `ownKey`: `STYLES["constructor"]` is a function, and passed.
    *the palette* -- `applySketchPalette` copies the fourteen fields `sketchPalette` writes and no other (a palette that
    said `sections: []` had been accepted, cued and played: 12,241 thrown steps in 25 minutes, the night stuck on that
    record -- 3.2; its `sections`, `bpm` and `totalBars` stay the record's own). *the sinks* -- 57 places that built a
    record's name, genre, key, producer, or the kit's or the vocal's file name into the log, the crate or the deck now
    wrap it in `escH()` (the up-next card of v1.499 already did). *the policy* -- `<meta http-equiv="Content-Security-
    Policy" content="script-src-attr 'none'">`: the page has no inline handlers (it binds every control from the
    script), so one written into a name that slipped past every escape would still not run. Only that directive:
    scripts, styles and the analytics tag are untouched. `tools/html-sinks.js` (the same parser) lists every string
    built into a sink with a record or file name in it that is not wrapped, and any inline handler or `javascript:` link
    (v1.499: 57 names; now 0 and 0); `fb-names-are-escaped` proves it on a planted page and runs it on the page.
  - *The output limiter lets go by the length of the over* (1.2, #3; `BUS_CLEAN_SET.masterRelease`, on). The master's
    true-peak limiter had one release, 350 ms. On a record the loudness trim lifts all the way (minimal 909, rominimal,
    acid, micro house, amapiano and drill n bass all land at the +3 dB limit) each kick's peak pulled the whole mix down
    2-3 dB and the gain climbed back over the beat -- on minimal 909 it sat more than half a decibel down 99% of the
    time -- bass, pads and hats turned down on each kick and swelling back. Now the release depends on how long the gain
    has been held down: the worklet counts the samples in which its lookahead window asks for less than unity (`ep`;
    back to 0 when the gain is above .99 in the release branch, and on `reset`); up to .04 s of over-time (`e1`: a kick)
    it lets go in .07 s (`fast`), from .25 s (`e2`: a loud sustained passage, or overs so close together that the gain
    does not get back to unity between them, so their over-time adds up) it keeps the 350 ms, and in between the two
    are mixed. The ceiling, the lookahead and the clamp on the delayed sample are untouched; with no `relFast` option
    the processor is v1.499's to the bit, and so it is, switched on, on any signal that never reaches the ceiling.
    The options go `cleanBusGuard(ceiling,{truePeak:true,release})` -> `processorOptions {ceiling, relFast, relE1,
    relE2}`; only the master has it (the lanes' backstops are as they were); the emulator's `TruePeakGuard`
    (`tools/wa2.js`) mirrors it, and agrees with the page on every sample (2.7 million samples, 16 renders, 44.1 and 48
    kHz). The loudness measurement of v1.497 hears it, because its hidden copy plays through the same master.
    *Measured* (53 styles: the first peak at each record's measured trim, the master guard's gain every 128 samples,
    v1.499's release against this one): the deepest dip is the same on all 53 and no output peak is above -1.68 dBFS; the
    share of time with the gain more than 0.5 dB down fell by 5 points or more on 16 -- minimal 909 99% -> 34%,
    rominimal 96 -> 31, micro house 69 -> 27, drill n bass 43 -> 19, dubstep 140 32 -> 10, IDM 32 -> 12, amapiano 30 ->
    11, soul house 26 -> 9 -- and the mean gain reduction on minimal 909 from -1.53 dB to -0.64. At the same trim a record
    is louder by 0.03 LU at the median (minimal 909 by 0.8; 15 of 53 by 0.1 or more; 16 not at all), so a measured trim
    lands it on the target with less of the lift: minimal 909 now reaches -11.55 LUFS at +3 dB (-11.54; before,
    -12.34) and micro house passes it (-11.46; before, -11.69), so it needs less than +3; rominimal (-12.26), acid
    (-12.21), amapiano (-12.07) and drill n bass (-12.02) still stop 0.5-0.7 LU short. A record on the estimate alone (a
    phone, ECO, a bridge) comes out up to 0.3 LU louder in the styles that pumped.
    *What it is not:* the depth of a dip is unchanged -- what changed is how long the mix stays down -- and on the
    records the limiter works hardest on, the swing inside a beat is larger, not smaller (the spread of the gain within
    a beat, median: minimal 909 1.91 -> 2.69 dB, rominimal 1.41 -> 1.93), because the gain is now back at unity between
    kicks instead of climbing back over the beat. Whether that is less pumping to the ear has not been listened to; the
    switch is the A/B (`BUS_CLEAN_SET.masterRelease.on`, or a record rendered both ways).
    Acid hardly changes (91% -> 88%; its overs are a sustained line, so their over-time adds up and the long release
    stays), nor do the dense styles (uplifting trance 96% -> 89%).
  - *The cap on the trim's lift*, built, off (`AUTO_GAIN.trimCap`: `{on:false,max:1.5}`; `autoGainRange(A)`, read by
    `autoGainTrim`, `autoGainSolveDb` and `autoGainLand`'s limit flag). On, the six records that land at +3 dB play
    0.1-0.8 LU quieter (minimal 909 0.67, rominimal 0.71, acid 0.10, micro house 0.48, amapiano 0.78, drill n bass 0.53)
    and the limiter's deepest dip is about 0.5 dB shallower (minimal 909 -3.09 -> -2.54). Off because the faster release
    already brings two of them to the target and the cap would take that back.
  - *Not done.* The review's third remedy for 1.2 -- the four that still stop short (rominimal, acid, amapiano, drill
    n bass) taking their missing loudness in their own chain, in front of the trim -- changes how those records sound
    and wants listening first.
  - *Checked in Chrome* (a test copy of the page, master at 0): the page's limiter, run as the real AudioWorklet on ten
    signals (kick trains, a burst, a dense passage and noise at 44.1 kHz, a kick train at 48 kHz; switched on and off),
    gave the same samples as the page's own code run in Node -- a hash of every output sample, identical on all ten,
    the highest peak 0.8557 against the ceiling .86. A hostile code (the review's payload) was inert, the policy tag
    blocked handler attributes, and the names were escaped where the page prints them. Not read in Chrome: the live
    master gain while a record plays; the worklet's output on the same input was proven identical instead.
  - *Fingerprint* unchanged (9169e0a0-e07e5d4b): nothing here changes what is composed.
  - *Tests:* new `ex-samples-on-the-deck`, `ey-no-undeclared-names`, `ez-slam-brake`, `fa-track-code-safe`,
    `fb-names-are-escaped`, `fc-limiter-release` (v1.499's processor is embedded in it verbatim as the oracle: the same
    output to the bit switched off and, under the ceiling, switched on; a kick-length over back inside 0.5 dB in 160 ms
    against 616 ms, a 150 ms over in 285 against 721, a 400 ms over as slowly as before; the deepest dip, the attack,
    the hold and the ceiling unchanged; a tone peaking between the samples held to its true peak; page and emulator
    agreeing; the wiring; the cap; fails on v1.499); `aa-suite-hygiene` lets a suite that only hands the page to a tool
    in `tools/` do without the shared setup; `z-how-it-works` names the two mechanisms the panel gained (54 claims).
    Backup of v1.499: `_backup/v1.499/`. **154 suites, 0 failed; the sound tier, 28 suites, 0 failed.**

- **v1.501** — *The review's items 6 to 10* (asked: "Fix 6 to 10", of `review-v1.499.md`): the piano's first strike, the phone's
  first view, filters above the sample rate, the hidden tab, and the page's text, names and targets.
  - *The piano is ready before it plays (6; review 1.3).* A piano note not yet rendered played the live five-oscillator
    stand-in, so the first chord of every record, and the first statement of each new voicing, was the toy piano v1.444
    replaced. The record's notes are known at the composition: `pianoPlan(tr)` lists them (every chord on every bar's
    harmony, at four steps a bar, both rootless forms), `pianoPrepare(tr)` renders them in tasks of their own when the deck
    loads (soft hammer for every note first, then the hard one's, never more than the cache holds, one note per task).
    Four records played through 48 bars asked for 49 notes, none outside the plan. Not at the commission: the record still
    playing would lose its notes to them in a 16-slot LITE cache. The cache was first-rendered-first-out; `pianoTouch`
    makes it a true LRU (a hit moves the note to the young end). No sound changes, only when the piano exists.
  - *The phone (7; review 4.1).* `.pgrid`'s columns were `1fr` (= `minmax(auto,1fr)`, floored by their content: 409 px) and
    `body{overflow-x:hidden}` cut the right 22-92 px. They are `minmax(0,1fr)` now, with a narrower label column and gap
    under 480 px, and a first visit on a screen (not a window) under 480 px, with nothing stored and the menu at its
    default, opens COMPACT. Read in Chrome (the page in a 390 px frame): FULL has no horizontal overflow and the grid is
    317 px; COMPACT fits at 360 and 390.
  - *No filter asked for more than the sample rate allows (8; review 1.4, 7.3).* One helper, `fcap(f)` (0.45 of the rate),
    on the pad's lowpass target and the hoover's start; the hoover's cutoff is held to 18 kHz (`HOOVER_SWEEP`, a switch, on,
    a sound change: off is v1.500's). A census of 18 records over nine styles (13,564 filters) writes none at or above half
    the rate; v1.500's wrote 25-30 kHz. The emulator (`tools/wa2.js`) now passes a lowpass at or above half the rate
    untouched and silences a highpass there, as a browser does, where it clamped to sr/2-1 and rang to +55 dBFS.
  - *Hiding the tab is not a stall (9; review 2.4).* `tickWhileHidden()` ticks once on the visibility event, so the wide
    window (2.4 s) is laid before a throttled clock can leave a gap, and again when the context resumes while hidden;
    `clockRescue` for a worker that never ticked brings `nextT` to the present first, so the fallback's first tick is no
    stall. A worker that stopped is still counted. Control in the suite: without the hide-tick one stall per hide.
    **Not checked**: Safari and Firefox (no way to run them here); the claim rests on the harness's throttled clock.
  - *Text, names and targets (10; review 4.2-4.4).* Every `font-size` under 11 px is 11 (55 places; hints and the composer
    log 12); `--dim` is #8793a3 (5.9:1 on the panels, was 3.4:1) and the muted, shaded and resting labels read at .55-.7,
    not .25-.42; all 56 unnamed controls have an `aria-label` (the mixer's from its row, the rest short, the tooltip kept),
    the six canvases are `role="img"` with a line, `role="main"` on the grid and `role="navigation"` on the view/help
    group; `nameControls()` names the controls the script builds from the first clause of their title, on load and (debounced)
    when the tree changes; buttons, selects and inputs are at least 24 px (the mixer's M and S, the EQ's vertical sliders,
    which were 14 px wide); `prefers-reduced-motion` stills transitions and animation and paints the six live canvases on one
    frame in eight. Read in Chrome (desktop width): 0 of 308 pieces of text under 11 px (was 585 of 596 at 11 or less),
    0 unnamed controls; at the first desktop reading 9 of 145 visible controls were under 24 px (the EQ's vertical sliders, 14 px
    wide), which are 24 px now (the controls were not counted again after that change). **Not done**: canvas-drawn text
    keeps its own sizes, and body paragraphs stay 11 px (12 only for the hints and the log; the review asked 12-13 for
    anything meant to be read).
  - *Fingerprint* unchanged (9169e0a0-e07e5d4b).
  - *Tests:* new `fd-filters-below-nyquist`, `fe-piano-ready`, `ff-phone-first-view`, `fg-hidden-tab-no-stall`,
    `fh-accessible-names`, each failing on v1.500; `z-how-it-works` names the two paragraphs the panel gained (56 claims).
    A suite that built an unseeded record failed once in ten (the record had no pad); it is seeded. The tag order of the
    labels matters to `bj-chord-default-theme-order` (which reads `<select id="themeSel"`): they sit at the end of each tag.
    Backup of v1.500: `_backup/v1.500/`. **159 suites, 0 failed; the sound tier, 28 suites, 0 failed.**

- **v1.502** — *The review's loose ends* (asked: "Fix 1, 2, 2.3, 2.5, 10", of `review-v1.499.md`): a REQUEST after FORCE, FORCE, the
  opening's prelude skip, the speech records that carried vocal parts that could not sound, the small fixes, and the
  loudness of the four records that stop short -- the last one measured and **not changed** (below).
  - *A REQUEST after FORCE, FORCE leaves time for its record* (2.5). Two FORCEs cut the playing record two to seven bars out
    (the next phrase) for the record that was cued; a REQUEST then shelves that record and commissions its own, which takes
    more than that, so it landed after the playing record had ended -- both decks silent for about a second until the watchdog
    dropped it in, with no slam. Now, when a cued record was shelved and the playing one ends within eight bars, the cut
    moves out to a phrase start at least 24 bars on (what FORCE does with nothing cued; `phraseCut` never goes past the
    cut that stands, so the standing one is cleared before it is asked). A REQUEST alone, or with a cued record and the
    playing one far from its end, cuts where it did; a cued slam is not touched.
  - *A blend forced inside the opening's prelude runs on the bar line* (2.3). The prelude skip (`preludeSkip`) jumped to the
    record's step 256 at once, a sixteenth wherever the other deck was, so a blend forced there ran a sixteenth out of
    line. With another deck playing it now waits for the bar's last step (`skipAtBarEnd`, read at the end of the step
    function; a record load clears it); alone it jumps at once as before.
  - *A speech record carries no vocal part that cannot sound* (1.5; `SPEECH_VOCAL_FREE`, on). A speech record takes no
    vox sample (law 6), but the lanes that are slices of that sample -- chops, vocoder, mantra, hook, the night bus's ghost
    wisps -- were still drawn for it: 4.4% of a 1,080-record census (47) carried one, the render warned "No vocal source",
    and the arrangement, the lane meters and the style checks counted a voice that was not there. Every draw still
    happens (the stream does not move: with the switch off the composer is v1.501's); the lanes are dropped after the
    last of them is drawn. Where the style's contract *names* such a lane (progressive rave, hyperpop, jersey club, EBM,
    uk garage, footwork, robot pop, night bus, emotive breaks) or is the anthem (uplifting trance), the record does not
    speak instead -- stripping the lane would have broken the contract the style check enforces, and the first version
    of this change did exactly that (the console showed `style-contract hyperpop: vocal chops`). Of 420 boosted-odds
    records, 140 speak (168 before), none with a vocal lane. A vox-led record's bass used to step off the syllables of a
    voice that was never there; it no longer does (7 of 387 records differ in bass, chords or kick for that reason, all
    vox-led).
  - *Item 10* (7.5): the `heard++` check in both arms and the piano cache's comment were already done.
  - *The loudness of the four short records* (1.2, third remedy): **measured, not changed.** rominimal, acid, amapiano and
    drill n bass stop 0.5-0.7 LU under the target at the +3 dB ceiling. Their own chain was tried for the missing loudness,
    at the same trim (first-peak LUFS; target -11.55): the mastering plan's amount and drive raised (+0.2/+0.2:
    rominimal -12.26 -> -12.30, acid -12.21 -> -11.98, amapiano -12.07 -> -12.15, drill n bass -12.02 -> -12.16; at +0.4 on
    either or both no style moved more than 0.35 LU and most went the wrong way), the kick 1 and 2 dB lower (rominimal and acid
    quieter, amapiano and drill n bass within 0.06 LU), and a soft clipper in front of the trim (the one stage that
    removes peaks before the master does: threshold 0.4, acid -11.66, rominimal -12.15, amapiano and drill n bass not
    measured at 0.4; at 0.15, a hard clip, rominimal -11.83, amapiano -11.91, drill n bass -11.92). So the gap is not a
    peak the chain can give up: three of the four have little crest to remove, and no setting reaches the target
    without clipping hard. A higher trim ceiling does it for one of them: amapiano reaches -11.61 at +4 dB with the limiter
    working 14% of the time (deepest -1.65 dB); drill n bass needs more than +5 (84% at +5), rominimal peaks at +4 and is
    quieter at +5, acid is still -11.86 at +5 with the limiter on 100% of the time. Nothing was written for it: a per-style
    ceiling would help one style in four and the clipper costs a 4x oversampled stage on every deck for 0.1-0.5 LU. The
    figures are in `review-v1.499.md`; the experiments were run from the review's scratch tools, not kept in `tools/`.
  - *Fingerprint* moved: 9169e0a0-e07e5d4b -> 1907148e-19548ee3, by the speech change alone (compared over these 200
    records against `SPEECH_VOCAL_FREE.on=false`: 8 differ -- voxChop on 6, mantra on 1, speech on 2, and what reads them;
    one afro house record also draws another name, because an archetype that read its dropped chops moves the draws after
    it). The REQUEST and the prelude changes are playback.
  - *Tests:* new `fi-request-after-force`, `fj-prelude-skip-on-the-bar-line` (each failing on v1.501) and
    `fk-speech-records-no-silent-vocals` (a 420-record census, the switch as its own control, the stream's other
    fields compared; it needs the switch, which v1.501 does not have). Backup of v1.501: `_backup/v1.501/`.
    **162 suites, 0 failed; the sound tier, 28 suites, 0 failed.**

- **v1.503** — *The WIDE view* (asked: "create a new screen view, similar to Compact, but with the style rules removed, and
  spread out over the whole width of the window"): a fourth entry in the view menu, after COMPACT.
  - WIDE shows COMPACT's panels (the two decks, the commission, the requests, what plays next, how it plays, how it sounds) and
    hides the full-view and quiet-view blocks and the explanatory paragraphs as COMPACT does, and also the **Style rules +
    contract** panel, which carries no view tag and so showed in every view, COMPACT's included (COMPACT and QUIET still
    show it; the panel has an id, `styleRulesPanel`, for the rule). The decks run across the top, side by side, over the
    whole window; the other panels flow into as many columns as fit at 300 px or more (the grid is `auto-fit`, the three
    columns of the full view are `display:contents`), with no width limit. At 1937 px that is five columns, at a narrow window one.
  - The draw loop asks `VIEW.lean` (COMPACT or WIDE) where it asked `VIEW.mode!=="compact"`, so WIDE does not draw the
    meters, the arc, the persona card, the big VU or the set timeline either; its grid, spectrum, arrangement, song definition and
    floor are off. The choice is remembered like the others. The first-visit rule for phones still picks COMPACT.
  - *Checked in Chrome* (a test copy at 1937 px wide): the menu has the entry, the style rules panel is not displayed, the
    decks are 1909 px wide across the top, five panels sit in a row below them, no horizontal scroll. **Not checked**: other
    window widths in Chrome, and a phone; the panel heights are uneven (the short ones, the commission and the requests,
    leave empty space under them).
  - *Fingerprint* unchanged (1907148e-19548ee3). *Tests:* new `fl-wide-view` (fails on v1.502); the How it works paragraph on the
    phone view names WIDE. Backup of v1.502: `_backup/v1.502/`. **163 suites, 0 failed; the sound tier is untouched (28).**

- **v1.504** — *WIDE is the default view* (asked: "No make this the default mode"): the view menu's own default is WIDE now
  (`selected` on its option; the script's last fallback is "wide" too), so a first visit on a desk opens WIDE where it opened
  FULL. What is remembered wins, as before (a visitor who chose FULL, QUIET or COMPACT keeps it), and so does a value the
  browser put back into the menu. The phone rule stays: a first visit on a screen under 480 px opens COMPACT (the rule now
  accepts WIDE as the menu's default value, as it accepted FULL). Existing visitors who never chose a view stored nothing,
  so they open WIDE too.
  - *Tests:* `ff-phone-first-view` reads the menu's default (WIDE on a desk, COMPACT on a phone, a restored FULL stands) and
    `fl-wide-view` checks the option is the one selected. `ao-meter-writes` draws the meters, which only FULL does, so it
    sets FULL itself instead of relying on the default. Fingerprint unchanged. Backup of v1.503: `_backup/v1.503/`.
    **163 suites, 0 failed** (the sound tier does not draw the page and was not re-run).

- **v1.505** — *deep minimal and ambient techno each play their own hat* (asked: "go", to the first experiment in
  `Endless_Set_Musical_Review.md`: on matched seeds the two styles wrote the same closed-hat pattern in 20 of 20 pairs):
  behind `HAT_FEEL.on` (default on), **deep minimal** plays the offbeat eighths (steps 3, 7, 11, 15 counted from one), with
  one soft pickup (0.4) on step 14 in the second bar only; **ambient techno** plays two soft ticks (0.5) on steps 3 and 11
  in the first bar and a single tick on 3 in the second, the rest of the second bar empty. The two-bar pattern lives on the
  record as `hatFeel` (only on these two styles); `chPat` is its first bar, the scheduler plays bar `bar % 2` from it, and
  its velocities are the written ones (not the ensemble's, not the corpus's). No random draw is added or skipped; the
  switch off is v1.504's stream.
  - *The open hat stands down.* Both styles also drew the same open hats (the offbeats, all four in 8 records of 20), and an
    open hat wins over a closed one on its step (v1.465), so the first build, closed accents on the offbeats, never sounded
    on those records and left the ghost hat ticking alone (`cc-scan-fixes-scheduler-dj` check 42 caught it). The
    performance now owns the open lane too (empty here): a dry, closed hat in both styles.
  - *Field diff* (200 records, switch on vs off): 8 records differ, the 4 deep minimal and the 4 ambient techno, in `chPat`,
    `hatFeel`, `ohSteps`, `wvGot` and what reads the hats (`percPat` 3, `clap` 3, `snare` 1, `prc2Pat` 1, `field` 1);
    every other record and field is v1.504's. Kick, bass line, bpm and title are identical on or off. Fingerprint
    now 249a8c00-a39d3462 (was 3309925c-aebbb9b4).
  - *Heard:* rendered before and after for deep minimal (seed 499001) and ambient techno (seed 499006), loudness unchanged
    (within 0.02 LU), in `hat-feel-listening/`. **Not auditioned by a listener yet.** *Known cost:* every deep minimal record
    now shares one hat pattern, and so does every ambient techno record (the old draw varied); if that is too uniform after
    listening, the next step is two or three keyed variants per style.
  - *Tests:* new `fm-hat-feel` (pairs, controls, stream, played bars, open hat empty; fails on v1.504). Backup of v1.505:
    `_backup/v1.505/`. **164 suites, 0 failed; sound tier 28, 0 failed.**

- **v1.506** — *the sub articulates: ties and ghost notes* (asked: "do all those", the bass item of `Endless_Set_Musical_Review.md`,
  section 3: "give each note a playing instruction such as detached, tied, ghost or slide ... for a tie, preserve oscillator phase and
  avoid restarting the filter envelope; for a ghost, shorten the gate and soften the transient"): behind `BASS_ART.on` (default on),
  decided in the scheduler from the written line alone (`bassArtic`), for the **sub model only** (the slide was there since v1.430,
  the 303 ties its own since v1.321).
  - *Tie:* a held note (two sixteenths or more) whose successor touches it on the same pitch, unaccented and unslid, is one note:
    the first is held through the second's length and the second is not struck (`d.bassTie`), so the sine keeps its phase and the gate
    does not close and reopen. Not on a lifted note, not on an odd-length line, not in a phrase where the bass answers or leads.
  - *Ghost:* a one-sixteenth, unaccented, unslid note on an odd step that follows another note by at most a step is struck at
    0.62 of its level (`BASS_ART.ghostLevel`) with a shorter gate (hold x0.6, release x0.75), a slower attack (12 ms at least),
    a harmonic layer at 0.45 of its level and a lowpass at 0.7 of its place (`vc.art="ghost"` in `bassSub`).
  - *Reach, measured honestly* (217 sub records): ghosts on 42 records (19%), 70 of 963 notes (7%); ties on 16 records (7%), 19 notes
    (2%). **None of it on dub techno, deep minimal or ambient techno** -- their lines have no one-sixteenth pickups and almost no
    touching repeats; what the review's fixture for those styles asks (short note on 4, longer answer on 10) is a written-line change
    and is not done here. [Corrected in v1.510: a sentence here said the MIDI export still writes every written note. It does not: every
    record exports its performed events, where a tie is one long note and a ghost a softer one. And measured through the performance the
    reach is 4.5% of sub notes ghosted and 1.3% tied; see v1.510.]
  - *No stream movement:* nothing is composed differently (fingerprint unchanged, 249a8c00-a39d3462). Off: v1.505's sound.
  - *Tests:* new `fn-bass-articulation` (the voice, then 9 sub records played through the scheduler on against off: the strikes lost are exactly
    the ties, every ghost is softer, nothing else moves, no other model changes). Backup of v1.505: `_backup/v1.505/`.
    **165 suites** (see the final line of the v1.509 entry for the full runs). *Not auditioned.*

- **v1.507** — *the dub echo tells the story* (asked: "do all those", the dub techno item of `Endless_Set_Musical_Review.md`, section 3:
  "make the repeat tone tell the story"): behind `DUB_TONE.on` (default on), on a **dub techno record that has a dub plan**, the tone
  of the chord delay's return moves over the plan's own 16 bars (`dubTone`, written at each bar's first step, glided over 0.6 s):
  bars 1-8 the dark loop's lowpass (`cpp.dark`, which every repeat passes) goes 2400 -> 1500 Hz, so each repeat is a little darker than
  the one before; bars 9-12 the loop stays dark and a saturated copy of the return (`cdSat`: a new branch beside the clean return,
  highpassed at 180 Hz so it adds no low end, trimmed going in so the branch is about 0.75 of the clean return, soft-clipped, not oversampled) rises to 0.35 of it, while the bar's return level takes its input down by 1/(1+0.75 x the saturation) so the level stays where it was; bars 13-16 the loop opens
  to 2200 Hz, the saturation falls to 0.14 and, where the plan has no gap in those bars, one stab is withheld (bar 14; the pair 13-14 on a
  stab cycle, which holds one stab) and the return is lifted there by the square root of the plan's lift, so the tail the stab left is exposed; bar 17 is the opening tone again.
  - *Untouched, as the review asks:* the feedback gain and its limits (`chordEchoRing`), the one-chord rule, the sub-only bass, one stab
    every two bars, the plan's throws and gaps, and the composed stream (fingerprint unchanged, 249a8c00-a39d3462). A lower loop lowpass only
    ever takes energy out of the loop. The deck gains 4 nodes (highpass, trim, shaper, level) and the name `cdSat` on its audio.
  - *Level, measured:* rendered the first 17 bars of dub techno seed 499000 with the switch on and off; the whole mix differs by
    at most 0.04 dB in any full bar (the 17th bar is a partial one), integrated loudness -11.46 against -11.47 LUFS. **The return alone was not isolated**, so
    "the level stays stable" is shown on the mix, not on the return; and the 17-bar render ends before the second pass of the arc.
  - *Two things the first build got wrong, found by the suites:* the saturated branch's shaper was oversampled beside a clean path that is not, which
    is a comb where the two meet (`cl-scan471-mix`) -- it is not oversampled now; and its level, a small-signal gain of about 1.8 at a
    trim of 0.6, put the chord echo's guard 6.8 dB to work in a dub peak against a limit of 6 (`sc-chord-space-heard`, 4.9 with the switch
    off) -- trimmed to 0.25 and the return taken down as it rises, the guard takes 4.7.
  - *Heard:* before and after in `dub-tone-listening/` (34 s). **Not auditioned by a listener.** Other styles with a plan (deep minimal,
    ambient techno, half the time) are not given the arc: `DUB_TONE.styles` is `["dub techno"]`.
  - *Tests:* new `fo-dub-tone` (the arc, the graph, played through the scheduler bar by bar, the exposed gap and its lifted return, the
    controls: feedback gain identical on or off, other styles never move the delay). Backup of v1.506: `_backup/v1.506/`. **166 suites.**

- **v1.508** — *the return ends differently* (asked: "do all those", the style-returns item of `Endless_Set_Musical_Review.md`, section 4:
  "decide what the listener should recognize on the return ... eight of return with one changed ending"): the theme machine already
  stated, developed, withheld and returned the record's idea -- and returned it exactly, so a return was the statement again. Behind
  `RETURN_END.on` (default on), the **last bar of a theme window that returns** now ends on one changed note (`returnEndBar`, read by
  `themeAt` and `phraseAt`): a **bass** theme's last bass note goes up a fifth (a half close), a **stabs** theme's last stab is struck in its
  first inversion (the existing `inv` move: the lowest note an octave up). Not a slide, not on a lifted note, not on a bar where the bass only
  answers another lead; a tie is never made into the changed note (v1.506).
  - *Reach, stated plainly:* 160 of 540 records have a return window; 104 of those carry a bass or stabs theme (79 and 25). The change is **one
    note per return window**. [Corrected in v1.510: those 104 are the records that COULD play it. Through the performance 24 of 540 do, one
    note each in the whole record; on the others the music layer's own phrase endings take that bar. See v1.510.] The other motifs (chops 24, gestures 13, hooks 8, breaks 7, pads 4) return exactly as before, and **no per-style
    profile decision was written** -- the review asked for one ("what the listener should recognize") per style; this is the one generic
    answer, "the line comes home and leans on". Nothing is composed differently (fingerprint unchanged, 249a8c00-a39d3462).
  - *Tests:* new `fp-return-ending` (a bass theme and a stabs theme played on against off: the only differing notes are those, in a return's last
    bar; a chops theme, a theme that never returns and the composed record are unchanged). Backup of v1.507: `_backup/v1.507/`. **167 suites.**
    *Not auditioned.*

- **v1.509** — *the lead has three voices* (asked: "do all those", the lead item of `Endless_Set_Musical_Review.md`, section 3: "keep the
  two-operator glass sound ... add a legato pulse lead and a breathy wavetable voice. Give the first portamento only on connected notes and
  the second a slow brightness swell on long notes. Choose a voice once per record"): behind `LEAD_VOICES.on` (default on) the voice of a
  record's lead is chosen once from a hash of its seed (`leadVoiceOf`; **no draw, so the composed stream does not move**): 40% the glass as
  before, 30% **pulse**, 30% **breath**. *Pulse:* a narrow pulse (duty .28) and a detuned twin through a closing lowpass, a quick attack and a short
  release so notes join; a note that follows another within a sixteenth and a half (and within an octave) **glides in from it over 60 ms -- a connected
  note --**, a phrase's first note does not; the vibrato comes in late. *Breath:* a soft seven-partial wavetable and a twin plus a bandpassed breath of
  noise that blooms over the onset; a note longer than 0.45 s opens its lowpass from half to one and a half of the record's glow (**the brightness
  swell**). The dub echo and hall sends are the glass's. Where a context has no PeriodicWave the pulse plays as a square and the breath as a sine.
  - *Level, measured* on the emulator, one phrase, each voice alone: rms against the glass -1.6 / -0.6 dB (pulse, breath; low register) and -1.4 / -0.2
    (high); the pulse's peaks sit 2.7 dB over the glass's. The voices' own levels are `LEAD_VOICES.level` (.19, .145).
  - *Found by the suites:* the strict mock's oscillators have no `setPeriodicWave`, which threw on every lead note in a mock night (`bv-errors-are-seen`) --
    the fallback above; and the generator count on the How it works page is 51 (`z-how-it-works`).
  - *Heard:* the three voices on one phrase in `lead-voices-listening/` (written 18 dB hotter than in the mix). **Not auditioned by a listener.**
    *Where it shows:* only records with a lead, and only in a breakdown's window or the second peak's -- 202 of 1,080 in the review's census.
  - *Tests:* new `fq-lead-voices` (the choice and its distribution, the voices, the portamento on connected notes only, the swell on long notes only, the
    fallback). Backup of v1.508: `_backup/v1.508/`. **168 plain suites and the 28-suite sound tier, 0 failed.** (Plain suites, from the v1.505 build:
    +fn bass articulation, +fo dub tone, +fp return ending, +fq lead voices. Run in chunks: bash cuts a run at about 175 s.)

- **v1.510** — *the export check and the Chrome run: a tie that left a hole, and a ghost hat in the space* (asked: "Do the Chrome run and
  the export check next"). **The export check.** Every record carries a music recipe, so every record plays and exports through the music
  layer's dispatch (`musicRenderJob` planOnly is the file's events): a voice call can be refused there, and its level and length are touched
  there. The suites of v1.506 and v1.508 watched the call before the dispatch. Read after it, over 540 records:
  - *A tie left a hole on a 'finger' bass* (fixed). The music layer clips a finger bass to the gap to the next written note, so the tie's first
    note stopped where the second was no longer struck: **230 of 1,278 ties, all on finger basses** (30 of the 219 sub records). `stepBass` now
    marks the tie (`vc.tieTo`) and `musicTouch` clips to the note after it: 0 holes of 1,278. Two more guards: no tie into a note the phrase
    will not play (a phrase that ends on a stop drops the motif's last attack: `musicalAllow`), and a tied step counts as the bass sounding,
    so the layer's own pickup on a phrase's last bar is not struck over the held note.
  - *Ambient techno's ghost hat* (fixed, `hatGhostOff`). The bar's ghost -- one quiet closed hat on a drawn step -- played in nearly every bar
    under v1.505's three ticks in two bars, 4 dB under them: 118 of a record's 322 hats, and in every second bar it fell, one time in two, in
    the half the performance leaves empty. A style whose performance says `ghost:false` takes none (read at play time; the record does not change): 204 of 204 hats are the
    written ones. Deep minimal keeps its ghost (612 of 705 hats written, the ghost 9 dB under the accents).
  - *What the exports carry* (my changelog was wrong at v1.506 and v1.508, corrected there): a tie is one long note in the performed events
    and the MIDI file, a ghost is the same note at 0.62 of its level, the return's changed note and the inverted stab are in them, the dub
    tone's withheld stabs are missing from them, the hat performances are in them, and the lead's voice changes no note (1,315 lead notes on
    24 records identical on or off). The symbolic writer (`exportMidi` without a recipe) is reached by no record.
  - *Reach, re-measured through the performance.* Ghosts: 4,319 of 96,300 sub notes (4.5%) on 42 of 219 sub records -- but within such a record
    a fifth to a half of its notes (rave hardcore 25-50%, braindance 24-49%, IDM 33%, uplifting trance 23-26%). Ties: 1,278 notes (1.3%) on 18
    records. **The return's changed ending: 24 of 540 records, one note each** (18 bass, 6 stabs) -- not the 104 I gave at v1.508, which were
    the records that could: where the music layer ends the phrase itself the bar is not ours (a `stop` ending drops the last attack: 1 of 44
    such candidates plays it; an `open` ending, the incomplete statement, withholds the motif there: 0 of 35; a `loop` ending: 23 of 25). The dub tone's exposed
    gap: 9 of 24 dub techno records.
  - *Seen and not changed:* a record's FIRST performed export carries the DJ's echo-throw hits (3 snare hits on a micro house record) that a
    second export of the same record does not, so two exports of one record can differ by a few drum hits.
  **The Chrome run** (a test copy of this build in Chrome, the bench, the master at 0 so nothing was audible; about three minutes of playing):
  - no console error, no step fault, `errorReport()` "no unexpected failure";
  - *offline in Chrome's own Web Audio:* the pulse and the breath are within 0.06 dB of the emulator's level (the glass +0.5 / -0.2 dB), so
    v1.509's calibration holds; a ghost beside the same note struck at the same velocity is 2.2-2.9 dB down (the voice's share; the 0.62 is
    on top);
  - *live, read from the AudioParams bar by bar:* the dub arc -- 2400 -> 1507 Hz over bars 1-8, the saturated copy 0.08 -> 0.35 over 9-12,
    1502 -> 2184 Hz and 0.35 -> 0.15 over 13-16, 2400 Hz and none at bar 17 -- and the return lifted on the plan's gap bars and the exposed ones;
  - *live, read from the performed events:* ambient techno 11 hats in 8 bars, all written, at 0.50, no ghost, no open hat; deep minimal
    2/6/10/14 at 0.92 with 13 at 0.40 in bar two; a tie on a finger bass held 7.8 sixteenths with its successor not struck (two notes of 3.9
    off); a ghost at 0.58 against 0.93; a return's last note 35 against 28; the pulse lead 27 notes, 11 of them gliding in, the breath 26
    notes, none gliding, the long ones swelling; the lead's meter moving;
  - *the export path itself in Chrome* (`musicWorkerRequest`, nothing downloaded): 7,154 events, 0 errors, the tie one note, a file of
    52,573 bytes with MThd and MTrk.
  - *Found, not changed:* **the sub's three driven characters are 1.1-1.8 dB quieter in Chrome than on the emulator** (round -1.76, plucked
    -1.66, driven -1.08 dB at C2; the undriven `deep` agrees to 0.01 dB). Measured at that one note, struck notes, the same mixer level on both. The
    likely cause, not yet measured: the emulator ignores WaveShaper oversampling (said so in `tools/wa2.js`), and in Chrome the 2x shaper on
    the harmonic layer delays that layer against the clean sine it sits on, so the two no longer add in phase -- by an amount that would change
    with the note. It is as old as the sub's characters (v1.413); the tools' levels for those subs read high by about that much.
  - *Not run in Chrome:* a night with blends (the set, not the bench), a phone, Safari or Firefox. **Nothing was listened to.**
  - *Tests:* new `fr-performance-carries-it` (the seven things above asked of the performed events; fails on v1.509 on the tie and the ghost
    hat). Fingerprint unchanged (249a8c00-a39d3462). `hat-feel-listening/` re-rendered (ambient techno without its ghost). `review-v1.499.md`:
    3.4 closed by the owner's decision. Backup of v1.509: `_backup/v1.509/`. **169 suites and the 28-suite sound tier, 0 failed.**

- **v1.511** — *the sub's two layers meet in time* (asked: "yes", to chasing the sub's level difference found in v1.510's Chrome run).
  **The cause, measured in Chrome's own Web Audio:** a WaveShaper oversampled 2x is 128 frames late (192 at 4x; v1.471 had measured the same
  for the buses). The sub is a clean sine and a harmonic layer on the same note, and on three of its four characters the harmonic layer went
  through a 2x soft saturation, so the two fundamentals met 2.9 ms apart -- 42 to 84 degrees at the sub's 40-80 Hz -- and added less, by an
  amount that changed with the note. One struck note, the mixer's bass level .63, against the emulator's figure (which is the same on every
  note, because the emulator does not oversample):
  - round: -19.66 (C) -20.00 (D) -18.75 (E) -18.83 (F) -19.02 (G) -19.24 (A) -19.51 (B) against -17.90: **0.9 to 2.1 dB low, 1.25 dB apart
    between two notes of one line**; plucked 0.8 to 2.0 dB low; driven 0.6 to 1.3; the undriven `deep` equal to 0.01 dB.
  - *The fix* (`SUB_ALIGN.on`, default on): the sub's shaper is not oversampled. What reaches it is one oscillator at 40-80 Hz at a fifth of
    full scale, and what leaves it meets a lowpass two to four times above the note. **Checked in Chrome:** every character on every note
    now gives the emulator's figure to the hundredth, and the content above 2 kHz is 72-80 dB under full scale with the switch on or off.
    So in a browser the driven subs come up by 0.6 to 2.1 dB, to the level the level plan was measured at, and a line's notes are level
    with each other. ECO never oversampled it and does not change.
  - *Found beside it, not changed:* **every driven ladder bass is quieter in Chrome than on the emulator too** (drive .5, G1 / C2): moog
    -1.4 / -2.5 dB, reese -1.2 / -2.1, psy -1.3 / -1.2, motif -0.4 / -0.6; undriven they agree to 0.01 dB. There the oversampled drive
    sits in front of the note's envelope and beside the sine sub, late by the same 128 frames. Taking the oversampling off those is a
    different trade (bright driven saws, the 303's resonance: aliasing) and wants a decision; the 303, the chord engines' drives and the
    arp's were not measured.
  - *Tests:* new `fs-sub-layers-meet` (reads the graph, since the emulator cannot hear the latency: no shaper of a sub note is oversampled;
    off, 2x again; the ladder basses' drive untouched). Fingerprint unchanged. **170 suites, 0 failed.** The sound tier renders on the emulator,
    which never oversampled, so it cannot move; its four bass suites were re-run and pass. *Not listened to.* Backup of v1.510: `_backup/v1.510/`.
