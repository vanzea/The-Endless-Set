# v1.498 before / after: the grit lane

Six records, each three ways: **before** (v1.497: the page with GRIT off, which plays every record exactly as v1.497 did,
to the sample), **after** (v1.498), and **grit alone** (after minus before: what the lane adds to the record, made louder
so it can be heard on its own -- the gain is given per record below; in the after file it plays at its real level).
Rendered offline on the Web Audio emulator with the full chain and the sample library, at the MOTION default.

The grit lane plays Smelterij's sounds under the music: the **walk** (the record's own mix, band-passed and fed back
through a delay whose feedback wanders bar by bar -- an echo of the record that smears and saturates), **noise** with a
bit crush, **GENDYN** (Xenakis's stochastic waveform), **dust** thumps, **feedback FM** and a **Noise Plethora** program.
One or two of them a section, gone before the kick comes back; in the beatless interlude a whole noisescaper scene.

"Under" is how far under the record's loudness the lane's share sits, K-weighted, over the section shown.

| file | bpm | bars | what plays |
|---|---|---|---|
| 01 hard techno 2655670328 | 147 | 8-39 | groove: the walk (an echo at 442 Hz, 3/4 beat) and Plethora CombNoise (on the root), 14.4 dB under; peak: dust from bar 36, 27 dB under. Grit alone +10.8 dB |
| 02 EBM 1234567 | 122 | 16-47 | build: noise, 14.4 dB under; peak: feedback FM, 15.4 under; breakdown: feedback FM and the walk (653 Hz), 8.7 under. Grit alone +8.7 dB |
| 03 IDM 149161092 | 132 | 16-47 | groove: Plethora grainGlitch and feedback FM, 11.1 dB under; build: the walk (801 Hz), 14.9 under. Grit alone +4.3 dB |
| 04 braindance 149161092 | 113 | 8-31 | groove: Plethora XModRingSine and dust, 15.5 dB under; build: the walk (767 Hz), 12.8 under. Grit alone +5.3 dB |
| 05 drill n bass 775788401 | 170 | 0-31 | intro and groove: noise, 14.4 dB under; build: the walk (1.76 kHz, 1 1/4 beats) surging in its last two bars, 16.1 under; peak: a little walk, 25 under. Grit alone +3.8 dB |
| 06 interlude, dub techno 907 | 120 | 0-43 | the noisescaper scene (tectonic into abyss), a Plethora drift and the walk (a comb on the root at 104 Hz): over the sparse first interlude section about level with its quiet chords (2.6 dB over them), under the second 11 dB; faded two bars before the re-entry, where GENDYN and a Plethora cluster come in under the kick, 17 dB under. Grit alone +5.3 dB |

Listen for: in 01 the groove's echo of its own hats and stabs smearing behind the beat and the comb ringing on the
root; in 02 the noise under the build and the feedback FM's buzz in the peak and the breakdown; in 03 the grain loop's
stutter; in 05 the walk surging into the drop; in 06 a noise piece under the interlude's chords that clears for the
re-entry. Everything else in each record is the same as before.

To hear a record in the app, paste its code into TC8: a record with a grit lane says so in the DJ log
("grit lane: ...") and on its song card, and shows a GRIT row in the arrangement view. The GRIT fader in the channel
mixer sets the lane's level (it starts at 80%); `GRIT.on=false` in the console before a record is composed plays the
night as v1.497.
