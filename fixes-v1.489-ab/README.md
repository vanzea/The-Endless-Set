# v1.489 before / after

Five records, 16 bars each, rendered offline on the Web Audio emulator with the full chain (corpus and samples loaded).
"before" is v1.488 (`_backup/v1.488/index.html`), "after" is v1.489. The same record is rendered from the same section
in both, so the bar numbers can differ (v1.489 draws its section lengths per record).

| pair | section (bars) | listen for | before / after LUFS |
|---|---|---|---|
| acid-31337001 | first peak (28-43 / 24-39) | the 303 as one oscillator: no beating in the low end (over 303 notes, the low band's spread fell from 18 to 3.6 dB); the record keeps acid's bright tilt (+2.3 dB, was +0.35) | -12.2 / -13.3 |
| tech-house-424242 | peak II (52-67 / 56-71) | open hats on the off-beat, not on the clap; the moog's held notes hold (a held note fell 4.3 dB, now 0.7); less saturation (0.91 to 0.69, the style's own) | -10.4 / -10.8 |
| dub-techno-147927302 | first peak (52-67 / 56-71) | the chord is a minor 7th, without the tritone (was 1-3-7); darker tilt (-0.7 to -3.0 dB) | -10.4 / -9.9 |
| lo-fi-house-5150 | first peak (52-67 / 56-71) | open hats on the off-beat; lo-fi house dark again (tilt -0.7 to -3.0 dB) | -10.5 / -10.6 |
| dubstep-8020 | first peak (16-31 / 16-31) | the kick no longer lands on the snare (16 of 16 snares had a kick; now 0) | -11.4 / -11.3 |

The acid "after" is 1.1 LU quieter: this record's loudness estimate is off by about 1.8 LU (within the estimate's
scatter). Live, the ears lift a record that runs soft; for the comparison, match the levels.

To hear a whole record in the app, paste its code into TC8:

- acid-31337001: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6MzEzMzcwMDEsInN0eWxlIjoiYWNpZCIsImNhbWVsb3QiOjUsImJwbSI6MTMwLCJlbmVyZ3kiOjd9LCJvcHRpb25zIjp7fSwicm9vbSI6eyJicmVhayI6InBlbmRpbmciLCJzcGVlY2giOiJwZW5kaW5nIiwidm94IjoicGVuZGluZyIsInNwb2tlbiI6InBlbmRpbmcifX0sInNvdXJjZXMiOnt9LCJjb3JwdXMiOiI3OGpzIn0=`
- tech-house-424242: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6NDI0MjQyLCJzdHlsZSI6InRlY2ggaG91c2UiLCJjYW1lbG90Ijo4LCJicG0iOjEyNSwiZW5lcmd5Ijo3fSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7fSwiY29ycHVzIjoiNzhqcyJ9`
- dub-techno-147927302: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6MTQ3OTI3MzAyLCJzdHlsZSI6ImR1YiB0ZWNobm8iLCJjYW1lbG90IjoyLCJicG0iOjEyMywiZW5lcmd5Ijo2fSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7fSwiY29ycHVzIjoiNzhqcyJ9`
- lo-fi-house-5150: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6NTE1MCwic3R5bGUiOiJsby1maSBob3VzZSIsImNhbWVsb3QiOjMsImJwbSI6MTIxLCJlbmVyZ3kiOjZ9LCJvcHRpb25zIjp7fSwicm9vbSI6eyJicmVhayI6InBlbmRpbmciLCJzcGVlY2giOiJwZW5kaW5nIiwidm94IjoicGVuZGluZyIsInNwb2tlbiI6InBlbmRpbmcifX0sInNvdXJjZXMiOnt9LCJjb3JwdXMiOiI3OGpzIn0=`
- dubstep-8020: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6ODAyMCwic3R5bGUiOiJkdWJzdGVwIDE0MCIsImNhbWVsb3QiOjIsImJwbSI6MTQwLCJlbmVyZ3kiOjd9LCJvcHRpb25zIjp7fSwicm9vbSI6eyJicmVhayI6InBlbmRpbmciLCJzcGVlY2giOiJwZW5kaW5nIiwidm94IjoicGVuZGluZyIsInNwb2tlbiI6InBlbmRpbmcifX0sInNvdXJjZXMiOnt9LCJjb3JwdXMiOiI3OGpzIn0=`

Re-render: `ROOT="$PWD" START=<bar> BARS=16 node tools/render-song.js <index.html> "<code>" out.json out.wav`
(`ROOT` points a copy of index.html elsewhere, like the backup, at the corpus and samples here).
