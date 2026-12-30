# v1.491 before / after: the intro reveal

Rendered offline on the Web Audio emulator with the full chain, the corpus and the sample library, at the MOTION default (200%).
"v1.490" is `_backup/v1.490/index.html`, "v1.491" is the current page. Each pair is the same record from bar 0: its intro and the first bars
of its groove. The levels match within 0.12 LU; from the groove's second bar on, each pair is the same audio (50-95 dB apart).

| pair | bars | listen for |
|---|---|---|
| tech-house-424242 | the 8-bar intro and the first 4 bars of the groove (bars 0-11) | the hats start filtered -- about 3.4 kHz, 10 dB less above 6 kHz -- and open over the intro's 8 bars; from the groove on the two files are the same record |
| deep-house-2162395248 | the 16-bar intro and 4 bars of the groove (bars 0-19) | the whole groove opens over the intro: the hats, and the chords and the pad with them (11 dB less above 4 kHz at the start), its resonance sweeping up through the top in the second half |
| jazz-electronic-7919 | the 16-bar intro and 4 bars of the groove (bars 0-19) | the keys start muffled -- their tone and their bus filter at about a sixth -- stay so for about six bars, then open, fully by bar 12 |
| pop-ambient-7919 | the 16-bar intro (beatless) and 4 bars of the groove (bars 0-19) | the pad opens over the intro; under the chords it is the subtlest of the five |
| dub-techno-147927302 | the 16-bar intro and 4 bars of the groove (bars 0-19) | the chords' dub echo blooms: the stabs start nearly dry and their echo trails grow over the intro to the record's own |

At v1.490 only deep minimal's intros moved (its pad, since v1.480); every other intro held still. Since v1.491 every style's
intro of 8 bars or more opens one track over its last phrase: the whole-groove filter on the drum-led styles, the keys' or the pad's
filter on the keys-led and ambient ones, the dub echo on dub techno. MOTION at 0 turns it off with the rest of the segment motion.

## Codes

To hear a whole record in the app, paste its code into TC8:

- tech-house-424242: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6NDI0MjQyLCJzdHlsZSI6InRlY2ggaG91c2UiLCJjYW1lbG90Ijo4LCJicG0iOjEyNSwiZW5lcmd5Ijo3fSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7fSwiY29ycHVzIjoiNzhqcyJ9`
- deep-house-2162395248: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6MjE2MjM5NTI0OCwic3R5bGUiOiJkZWVwIGhvdXNlIiwiY2FtZWxvdCI6OCwiYnBtIjoxMjIsImVuZXJneSI6Nn0sIm9wdGlvbnMiOnt9LCJyb29tIjp7ImJyZWFrIjoicGVuZGluZyIsInNwZWVjaCI6InBlbmRpbmciLCJ2b3giOiJwZW5kaW5nIiwic3Bva2VuIjoicGVuZGluZyJ9fSwic291cmNlcyI6e30sImNvcnB1cyI6Ijc4anMifQ==`
- jazz-electronic-7919: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjo3OTE5LCJzdHlsZSI6ImphenogZWxlY3Ryb25pYyIsImJwbSI6MTE0LCJjYW1lbG90Ijo4LCJlbmVyZ3kiOjUsInByb2R1Y2VySWR4IjowLCJwZXJzb25hSWR4IjowfSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7fSwiY29ycHVzIjoiNzhqcyJ9`
- pop-ambient-7919: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjo3OTE5LCJzdHlsZSI6InBvcCBhbWJpZW50IiwiYnBtIjoxMDYsImNhbWVsb3QiOjgsImVuZXJneSI6NSwicHJvZHVjZXJJZHgiOjAsInBlcnNvbmFJZHgiOjB9LCJvcHRpb25zIjp7fSwicm9vbSI6eyJicmVhayI6InBlbmRpbmciLCJzcGVlY2giOiJwZW5kaW5nIiwidm94IjoicGVuZGluZyIsInNwb2tlbiI6InBlbmRpbmcifX0sInNvdXJjZXMiOnt9LCJjb3JwdXMiOiI3OGpzIn0`
- dub-techno-147927302: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJwcm9kdWNlcklkeCI6MCwicGVyc29uYUlkeCI6MCwic2VlZCI6MTQ3OTI3MzAyLCJzdHlsZSI6ImR1YiB0ZWNobm8iLCJjYW1lbG90IjoyLCJicG0iOjEyMywiZW5lcmd5Ijo2fSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7fSwiY29ycHVzIjoiNzhqcyJ9`
