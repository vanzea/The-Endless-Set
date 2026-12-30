# OpenKick engine - integration handoff

A standalone kick-drum voice: one function turns a parameter object into a mono `Float32Array`.
No UI, no transport, no sample matching. It was extracted from `openkick-groove.html`, and its output is
sample-identical to that page (checked on all 7 presets at velocity 1 and 0.5).

## Files

| file | what |
|---|---|
| `openkick-engine.js` | the engine (~26 KB, ASCII-only, no dependencies) |
| `openkick-selftest.js` | `node openkick-selftest.js` -> PASS/FAIL per preset against reference values |
| `ENGINE.md` | this note |

## Loading

```html
<script src="openkick-engine.js"></script>   <!-- window.OpenKick -->
```
It also works through `require()`, a bundler import, or `importScripts()` in a Worker (`self.OpenKick`).
For a single-file HTML app, paste the whole file into a `<script>` block. It has no globals besides `OpenKick`.

## API

```js
OpenKick.defaults()                    // full patch with every parameter at its default (+ note: 60)
OpenKick.patch("Tech house thump", {osc1_pitch: 50})   // defaults <- preset <- overrides
OpenKick.presets                       // {name: partialPatch}: Default, Deep 909-ish, Tech house thump,
                                       //   Distorted hardgroove, Knock and shell, Long sub drop, Minimal click
OpenKick.params                        // id -> {type:"slider"|"choice"|"toggle", min, max, def, unit, skew, int, options}
OpenKick.sections                      // the same params grouped per module (for building a UI)
OpenKick.render(patch, {velocity, sampleRate, note, maxDur})
    // -> {data: Float32Array mono, pitch: Float32Array (Hz, one value per 32 samples), sr}
    // velocity 0..1 (default 1), sampleRate default 48000, note = MIDI (only used when key_track = 1),
    // maxDur caps the length in seconds (the natural length is 0.05 .. 4 s, from the decays)
OpenKick.toAudioBuffer(audioCtx, patch, opts)   // same, rendered at ctx.sampleRate, as a mono AudioBuffer
OpenKick.toNorm(OpenKick.params.osc1_decay, 350)   // value -> 0..1 knob position (the plugin's skew law)
OpenKick.fromNorm(OpenKick.params.osc1_decay, 0.5) // 0..1 -> value:  min + (max-min) * n^skew
```

Patches are plain JSON, so they can be stored in a set or track definition as is. Missing keys fall back to defaults,
and unknown keys are ignored.

## Recommended integration for a Web Audio DJ app

1. **Render offline and cache. Do not render per beat.** One hit costs about 40-140 ms of CPU at 48 kHz, more with
   Shell or long decays. Rendering is deterministic (fixed noise seed), so key the cache on
   `JSON.stringify(patch) + velocity`, and quantize velocity (e.g. to 8 steps) so the cache stays small.
2. **Render ahead of time, or in a Worker.** Render when a track or patch is loaded, not at the moment it plays.
   For live tweaking, run `OpenKick.render` in a Worker (`importScripts("openkick-engine.js")`) and post
   `data.buffer` back as a transferable.
3. **Play** with `AudioBufferSourceNode` -> per-voice `GainNode` -> your kick or mix bus, scheduled with
   `start(when)` from your lookahead scheduler.
4. **Choke** is the host's job. The patch carries `choke` in ms (default 3). When a new hit starts, ramp the previous
   voice's gain to 0 over `choke` ms ending at the new hit time, then stop it.
5. **Headroom.** Peaks can exceed 1.0 (Minimal click reaches 1.53, and Drive or Fold patches stay loud), so use
   `out_level` or a bus gain, plus a limiter on the master. The groove page uses a DynamicsCompressor as a limiter.
6. **Pitch to key.** Set `key_track: 1` and pass `note` (60 = no shift), or use `transpose` (-12..12 st).
   Tuning the kick to a track's key is cheap: it is just another cached render.

Minimal example:
```js
const ctx = new AudioContext();
const kick = OpenKick.toAudioBuffer(ctx, OpenKick.patch("Deep 909-ish"), {velocity: 1});
function playKick(when){ const s = ctx.createBufferSource(); s.buffer = kick; s.connect(ctx.destination); s.start(when); }
```

## Signal flow (per sample)

Pitch sweep (+ drift, bounce) -> Osc 1 sine -> Texture (saw warp, self-FM, sync, fold, square, triangle, mix) x amp envelope
(attack^2, hold, delay, exp/linear Curve, two-stage Break)
+ Osc 2 (ratio or fixed Hz, partial sweep) + Knock (FM burst on Osc 1 frequency) + Noise 1 (click, SVF 12-48 dB)
+ Noise 2 (tail) -> Shell (3 comb resonators) -> Bits -> EQ (HPF, 2 bells, LPF with filter envelope) and Saturation
(order set by `chain`) -> Output level x velocity -> 4 ms fade at the end.

## Faithful quirks (deliberate, they are how the plugin behaves)

- Shell modes 2 and 3 sit **below** the fundamental (the plugin multiplies the delay by the ratio). Set `shell_dir: 1`
  for membrane-style higher modes.
- `n2_q` only has an effect when `n2_filter` is BPF. Noise 1 in BPF mode ignores `n1_slope`.
- Nothing is oversampled, so heavy Fold, Square or Saturation alias at high pitch, as in the plugin.
- Velocity only changes the sound when the `vel_*` amounts are above 0 (all default to 0).

## Optional: matched kicks

`res_*` and `meas_on` belong to the groove page's sample matching (the residual layer and Contour mode). They need
data (`opts.residual`, `opts.contour`) that only a Match run produces. Leave them at their defaults (off) and they cost
nothing. To bring matched kicks into the DJ app, the groove page needs an "export patch" button that saves the patch
plus that data as JSON.

## Parameter reference

Mapping from a 0..1 knob position: `value = min + (max - min) * n^skew` (integer params are rounded).

**Oscillator 1** (osc1)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| osc1_level | Level | 0 .. 100 | 100 | % | 1 |
| osc1_pitch | Pitch | 0 .. 150 | 60 | Hz | 1 |
| osc1_phase | Phase | 0 .. 360 | 0 | deg | 1 |
| osc1_attack | Attack | 0 .. 200 | 0 | ms | 2 |
| osc1_hold | Hold | 0 .. 100 | 0 | ms | 1.5 |
| osc1_delay | Delay | 0 .. 100 | 0 | ms | 1.5 |
| osc1_decay | Decay | 1 .. 1250 | 350 | ms | 2 |
| osc1_curve | Curve | 0 .. 100 | 0 | % | 1 |
| osc1_break_level | Break Level | 0 .. 100 | 100 | % | 1 |
| osc1_break_time | Break Time | 1 .. 500 | 50 | ms | 2 |
| meas_on | Contour mode | 0/1 | 0 | toggle | |

**Oscillator 2** (osc2)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| osc2_level | Level | 0 .. 100 | 0 | % | 1 |
| osc2_ratio | Pitch ratio | 0.25 .. 8 | 2 | x | 2 |
| osc2_hz | Pitch (fixed) | 0 .. 300 | 60 | Hz | 1 |
| osc2_decay | Decay | 1 .. 1250 | 200 | ms | 2 |
| osc2_curve | Curve | 0 .. 100 | 0 | % | 1 |
| osc2_sweep | Sweep | 0 .. 100 | 100 | % | 1 |

**Sweep** (sweep)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| sw_depth | Depth | -48 .. 48 | 28 | st | 1 |
| sw_time | Time | 0 .. 1000 | 45 | ms | 2 |
| sw_shape | Shape | 0 .. 100 | 65 | % | 1 |
| sw_knee | Knee | 0 .. 100 | 0 | % | 1 |
| sw_hold | Hold | 0 .. 30 | 0 | ms | 1 |
| sw_drift | Drift | -12 .. 48 | 0 | st | 1 |
| sw_drift_time | Drift Time | 30 .. 1000 | 225 | ms | 2 |
| sw_bounce | Bounce | 0 .. 100 | 0 | % | 1 |

**Texture** (tex)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| tx_saw | Saw | 0 .. 100 | 0 | % | 1 |
| tx_fold | Fold | 0 .. 100 | 0 | % | 1 |
| tx_square | Square | 0 .. 100 | 0 | % | 1 |
| tx_triangle | Triangle | 0 .. 100 | 0 | % | 1 |
| tx_selffm | Self FM | -100 .. 100 | 0 | % | 1 |
| tx_sync | Sync | 0 .. 100 | 0 | % | 1 |
| tx_bits | Bits | 0 .. 16 (int) | 16 | bits | 1 |
| tx_mix | Mix | 0 .. 100 | 100 | % | 1 |

**Knock** (knock)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| kn_depth | Depth | 0 .. 100 | 0 | % | 1 |
| kn_decay | Decay | 1 .. 80 | 20 | ms | 1 |
| kn_ratio | Ratio | 0.5 .. 8 | 3.5 | x | 1 |
| kn_sweep | Sweep | 0 .. 100 | 100 | % | 1 |

**Noise 1** (n1)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| n1_level | Level | 0 .. 150 | 50 | % | 1 |
| n1_tone | Tone | -100 .. 100 | 0 | % | 1 |
| n1_decay | Decay | 1 .. 20 | 8 | ms | 1 |
| n1_filter | Filter | 0=Off, 1=LPF, 2=BPF, 3=HPF | 0 | choice | |
| n1_freq | Freq | 100 .. 12000 | 800 | Hz | 2 |
| n1_slope | Slope | 12 .. 48 | 12 | dB/oct | 1 |
| n1_q | Q | 0.3 .. 10 | 0.7 |  | 2 |

**Noise 2** (n2)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| n2_level | Level | 0 .. 100 | 0 | % | 1 |
| n2_tone | Tone | -100 .. 100 | 0 | % | 1 |
| n2_decay | Decay | 1 .. 2000 | 350 | ms | 2 |
| n2_filter | Filter | 0=Off, 1=LPF, 2=BPF, 3=HPF | 0 | choice | |
| n2_freq | Freq | 100 .. 12000 | 800 | Hz | 2 |
| n2_q | Q | 0.3 .. 10 | 0.7 |  | 2 |

**Shell** (shell)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| sh_level | Level | 0 .. 100 | 0 | % | 1 |
| sh_pitch | Pitch | 40 .. 400 | 141 | Hz | 2 |
| sh_damping | Damping | 0 .. 100 | 50 | % | 1 |
| sh_decay | Decay | 0 .. 100 | 35 | % | 1 |
| sh_tone | Tone | -100 .. 100 | 0 | % | 1 |
| sh_predelay | Predelay | 0 .. 50 | 0 | ms | 1 |
| sh_pitchenv | PitchEnv | 0 .. 100 | 0 | % | 1 |

**Residual** (res) - only used with a Match export; ignore otherwise

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| res_on | Play residual | 0/1 | 0 | toggle | |
| res_level | Level | 0 .. 200 | 100 | % | 1 |
| res_pitch | Pitch | 50 .. 200 | 100 | % | 2 |
| res_tone | Tone | -100 .. 100 | 0 | % | 1 |
| res_decay | Decay | 1 .. 2000 | 2000 | ms | 2 |
| res_click | Click | 0 .. 200 | 100 | % | 1 |

**EQ** (eq)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| hpf_f | HPF F | 0 .. 10000 | 0 | Hz | 2 |
| eq1_f | EQ1 F | 20 .. 2000 | 100 | Hz | 2 |
| eq1_g | EQ1 G | -18 .. 18 | 0 | dB | 1 |
| eq1_q | EQ1 Q | 0.2 .. 8 | 0.7 |  | 2 |
| eq2_f | EQ2 F | 100 .. 12000 | 1000 | Hz | 2 |
| eq2_g | EQ2 G | -18 .. 18 | 0 | dB | 1 |
| eq2_q | EQ2 Q | 0.2 .. 8 | 0.7 |  | 2 |
| lpf_f | LPF F | 20 .. 20000 | 20000 | Hz | 2 |

**Filter Env** (fenv)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| fe_depth | Depth | -4 .. 4 | 0 | oct | 1 |
| fe_decay | Decay | 1 .. 2000 | 100 | ms | 2 |

**Saturation** (sat)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| sat_drive | Drive | 0 .. 100 | 0 | % | 1 |
| sat_shape | Shape | 0 .. 100 | 0 | % | 1 |
| sat_mix | Mix | 0 .. 100 | 100 | % | 1 |

**Output** (out)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| out_level | Level | 0 .. 200 | 70 | % | 1 |
| transpose | Transpose | -12 .. 12 | 0 | st | 1 |

**Kick Settings** (kick)

| id | label | range | default | unit | skew |
|---|---|---|---|---|---|
| vel_level | Vel -> Level | 0 .. 100 | 0 | % | 1 |
| vel_noise | Vel -> Noise | 0 .. 100 | 0 | % | 1 |
| vel_decay | Vel -> Decay | 0 .. 100 | 0 | % | 1 |
| vel_depth | Vel -> Depth | 0 .. 100 | 0 | % | 1 |
| hpf_slope | HPF Slope | 0=6 dB, 1=12 dB, 2=18 dB, 3=24 dB | 1 | choice | |
| lpf_slope | LPF Slope | 0=6 dB, 1=12 dB, 2=18 dB, 3=24 dB | 1 | choice | |
| choke | Choke | 0 .. 100 | 3 | ms | 1.5 |
| chain | Signal Chain | 0=EQ -> Saturation, 1=Saturation -> EQ | 0 | choice | |
| key_track | Key Track | 0/1 | 0 | toggle | |
| osc2_fixed | Osc 2 Pitch | 0=Ratio to Osc 1, 1=Fixed Hz | 0 | choice | |
| knock2 | Knock -> Osc 2 | 0/1 | 0 | toggle | |
| tex2 | Texture -> Osc 2 | 0/1 | 0 | toggle | |
| sh_r1on | Shell mode 1 | 0/1 | 1 | toggle | |
| sh_r2on | Shell mode 2 | 0/1 | 1 | toggle | |
| sh_r3on | Shell mode 3 | 0/1 | 1 | toggle | |
| shell_r2 | Shell ratio 2 | 1 .. 10 | 1.594 | x | 2 |
| shell_r3 | Shell ratio 3 | 1 .. 10 | 2.136 | x | 2 |
| shell_dir | Shell ratio mode | 0=As plugin (lower), 1=Membrane (higher) | 0 | choice | |


## Verify after copying

`node openkick-selftest.js` should print PASS for all 7 presets. In a browser, load the engine and then the self-test
script. Any FAIL means the file was altered in transit, for example by a non-ASCII re-encoding or an over-eager formatter
changing numeric literals.

## Provenance

This is a clean-room model of the Open Kick 1.0.2 plugin's DSP, built from studying the binary. It contains no plugin
code or licensing logic. Fine for personal use. Check the legal position before distributing it commercially.
