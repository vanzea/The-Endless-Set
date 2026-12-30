# v1.490 before / after

Rendered offline on the Web Audio emulator with the full chain, the corpus and the sample library. "v1.489" is
`_backup/v1.489/index.html`, "v1.490" is the current page. The same record is rendered from the same section in both.
The levels match within about 0.6 LU (the new true-peak limiter holds every file at -1.7 dBFS).

| pair | section | listen for |
|---|---|---|
| tech-house-424242 | peak II, bars 56-71 | the hats now metal (six squares, not white noise), the bus no longer grinding the kick and bass into the mids, the bass 2.5 dB under the kick, the clap as four hands, the chords swung with the hats |
| acid-31337001 | the second half of the first peak, bars 32-47 | the 303 through its diode ladder: a rounder squelch, the line thinning as the ACID RIDE's resonance rises, and in bars 45-47 the filter starting to sing by itself (v1.489 only whistles there) |
| dub-techno-147927302 | the first peak, bars 56-71 | no drum fill on the phrase ends (dub techno's turnaround odds are 0; an echo throw on some instead), the bass 3 dB under the kick, the bus saturation cleaner |
| uplifting-trance-7071 | the second build into the peak, bars 80-95 | the four-chord loop in the peak (this record held one chord at v1.489; uplifting trance now loops on more than half its records) |
| big-room-techno-9090 | v1.489 bars 56-71 (breakdown into peak II); v1.490 bars 80-95 (the build into peak II) | big room's own form: a breakdown without the kick, then a build that rolls into the drop; a cleaner kick and a lighter rumble than hard techno's |
| uk-garage-3131 | the first peak, bars 32-47 | the stabs on the hats' swing (at v1.489 half the stabs landed 23 ms ahead of the hat on the same step) |
| psytrance-4242 | the first peak, bars 72-87 | the roll walks: every other bar answers on the flat second or the flat seventh, with an octave on its last pluck (v1.489: one note all record) |
| deep-house-2162395248 (v1.490 only) | the first peak, bars 56-71 | the new 54th style: warm organ and rhodes chords over a sub, swung hats, the open hat off the clap |

## isolated/: one change at a time

Rendered by the packages that made them, against the build just before their change, so only that change differs:

| pair | listen for |
|---|---|
| hats-tech-house-1937619152 | the metal hats (a tight tick with a pitched shimmer where there was a hiss), the clap as several hands, perc 1 as a woody knock, the moog with less fizz; bars 32-43 |
| bus-clean-tech-house-506952891 | the bus saturation cleaned up: a rounder kick, a cleaner low end, the hats and clap more open, the bass 2.5 dB under the kick; the after file is 1.1 LU louder, so turn it down about 1 dB to compare; bars 32-43 |
| organ-leslie-deep-house-2162395248 | the organ stabs on one turning Leslie: each stab swirls and drifts left and right, where before they sat still; bars 8-23 |

## Codes

To hear a whole record in the app, paste its code into TC8:

- tech-house-424242: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6NDI0MjQyLCJzdHlsZSI6InRlY2ggaG91c2UiLCJjYW1lbG90Ijo4LCJicG0iOjEyNSwiZW5lcmd5Ijo3fSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7fSwiY29ycHVzIjoiNzhqcyJ9`
- acid-31337001: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6MzEzMzcwMDEsInN0eWxlIjoiYWNpZCIsImNhbWVsb3QiOjUsImJwbSI6MTMwLCJlbmVyZ3kiOjd9LCJvcHRpb25zIjp7fSwicm9vbSI6eyJicmVhayI6InBlbmRpbmciLCJzcGVlY2giOiJwZW5kaW5nIiwidm94IjoicGVuZGluZyIsInNwb2tlbiI6InBlbmRpbmcifX0sInNvdXJjZXMiOnt9LCJjb3JwdXMiOiI3OGpzIn0=`
- dub-techno-147927302: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6MTQ3OTI3MzAyLCJzdHlsZSI6ImR1YiB0ZWNobm8iLCJjYW1lbG90IjoyLCJicG0iOjEyMywiZW5lcmd5Ijo2fSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7fSwiY29ycHVzIjoiNzhqcyJ9`
- uplifting-trance-7071: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6NzA3MSwic3R5bGUiOiJ1cGxpZnRpbmcgdHJhbmNlIiwiY2FtZWxvdCI6NCwiYnBtIjoxMzgsImVuZXJneSI6OH0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fSwic291cmNlcyI6e30sImNvcnB1cyI6Ijc4anMifQ==`
- big-room-techno-9090: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6OTA5MCwic3R5bGUiOiJiaWcgcm9vbSB0ZWNobm8iLCJjYW1lbG90Ijo2LCJicG0iOjEzMCwiZW5lcmd5Ijo4fSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7fSwiY29ycHVzIjoiNzhqcyJ9`
- uk-garage-3131: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6MzEzMSwic3R5bGUiOiJ1ayBnYXJhZ2UiLCJjYW1lbG90Ijo5LCJicG0iOjEzMiwiZW5lcmd5Ijo3fSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7fSwiY29ycHVzIjoiNzhqcyJ9`
- psytrance-4242: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6NDI0Miwic3R5bGUiOiJwc3l0cmFuY2UiLCJjYW1lbG90IjozLCJicG0iOjE0MywiZW5lcmd5Ijo4fSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7fSwiY29ycHVzIjoiNzhqcyJ9`
- deep-house-2162395248: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6MjE2MjM5NTI0OCwic3R5bGUiOiJkZWVwIGhvdXNlIiwiY2FtZWxvdCI6OCwiYnBtIjoxMjIsImVuZXJneSI6Nn0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fSwic291cmNlcyI6e30sImNvcnB1cyI6Ijc4anMifQ==`
- hats-tech-house-1937619152: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxOTM3NjE5MTUyLCJzdHlsZSI6InRlY2ggaG91c2UiLCJicG0iOjEyNSwiY2FtZWxvdCI6OCwiZW5lcmd5Ijo2LCJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MH0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fSwic291cmNlcyI6e30sImNvcnB1cyI6Ijc4anMifQ==`
- bus-clean-tech-house-506952891: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjo1MDY5NTI4OTEsInN0eWxlIjoidGVjaCBob3VzZSIsImJwbSI6MTI3LCJjYW1lbG90Ijo2LCJlbmVyZ3kiOjYsInByb2R1Y2VySWR4IjoxLCJwZXJzb25hSWR4IjoxfSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7fSwiY29ycHVzIjoiNzhqcyJ9`
- organ-leslie-deep-house-2162395248: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoyMTYyMzk1MjQ4LCJzdHlsZSI6ImRlZXAgaG91c2UiLCJicG0iOjEyMSwiY2FtZWxvdCI6NiwiZW5lcmd5Ijo2LCJwcm9kdWNlcklkeCI6MSwicGVyc29uYUlkeCI6MH0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fSwic291cmNlcyI6e30sImNvcnB1cyI6Ijc4anMifQ==`

Re-render: `ROOT="$PWD" START=<bar> BARS=16 node tools/render-song.js <index.html> "<code>" out.json out.wav`.
