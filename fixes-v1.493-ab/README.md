# v1.493 before / after: segment motion as long as its section

The reported record -- rominimal, seed 617601908, 124 bpm: intro 40 bars, groove 64, build 64, peak 80, breakdown 24, peak II 40,
outro 40. Rendered offline on the Web Audio emulator with the full chain and the sample library, at the MOTION default (200%).
"v1.492" is today's page with `MOTION_SPANS.long=false` (v1.492's rule, to the bit); "v1.493" is the page as it plays now. The
two files of a pair are the same record; only where its moves sit, and how a long one travels, differ.

| file | bars | v1.492 | v1.493 |
|---|---|---|---|
| `rominimal-617601908-build-*` | 104-171: the build and the first 4 bars of the peak (2:12) | the groove filter opens x10 over bars 48-64, the chords' and bass filters x2.97 over 48-64, the hats and percussion rise over 56-64: still for its first 48 bars | the groove filter opens over all 64 bars, evenly; the chords' and bass filters join over 32-64; the hats and percussion rise over 48-64 |
| `rominimal-617601908-groove-*` | 40-103: the groove (2:04) | the groove filter closes to x0.10 over bars 0-16, the bass filter x0.37 over 48-64: still for 32 bars | the groove filter closes over 0-32, evenly; the bass filter over 32-64 |

(The ratios are the plan's; at the MOTION default each move goes 2.25 times as far, in octaves, inside its bounds.)

The energy above 1 kHz in each 8-bar phrase, in dB:

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| build v1.492 | -37.8 | -37.9 | -38.2 | -38.2 | -38.2 | -38.1 | -36.8 | -29.4 |
| build v1.493 | -37.8 | -37.3 | -36.8 | -34.7 | -32.2 | -30.2 | -29.0 | -28.7 |
| groove v1.492 | -30.6 | -36.3 | -38.4 | -38.5 | -38.4 | -38.1 | -38.3 | -38.1 |
| groove v1.493 | -30.5 | -31.1 | -35.4 | -37.9 | -38.5 | -38.1 | -38.3 | -38.1 |

Listen for: in the build, v1.492 stands still for 48 bars and opens everything in the last 16; v1.493 opens the groove from the
first bar, a little more every phrase, the chords and the bass join half-way, and the hats and percussion lift for the last 16.
In the groove, v1.493's filter closes over 32 bars instead of 16; the move in its second half is the bass filter, which is subtle
on this record's round bass (its harmonics above 400 Hz fall about 3 dB).

Still by design: the intro (but for its 16-bar reveal), the 24-bar breakdown (a strip) and the outro (after its 8-bar homecoming)
hold still -- they are the frames the DJ mixes over and the space before the second peak.

## Code

To hear the whole record in the app, paste its code into TC8:

- rominimal 617601908: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjo2MTc2MDE5MDgsInN0eWxlIjoicm9taW5pbWFsIiwiYnBtIjoxMjQsImNhbWVsb3QiOjksImVuZXJneSI6MywicHJvZHVjZXJJZHgiOjAsInBlcnNvbmFJZHgiOjB9LCJyb29tIjp7ImJyZWFrIjoiZW1wdHkiLCJzcGVlY2giOiJmdWxsIiwidm94IjoiZnVsbCIsInNwb2tlbiI6ImZ1bGwifSwiY29tcGFyaXNvbiI6eyJraW5kIjoicGhyYXNlIiwiaW5kZXgiOjEsImNvdW50Ijo0fSwiYmFzZU9wdGlvbnMiOnsic3RyYXRlZ3kiOiJwZXJzaXN0ZW50IiwiZW5kaW5nIjoiY29sb3IifSwib3B0aW9ucyI6eyJzdHJhdGVneSI6InBlcnNpc3RlbnQiLCJlbmRpbmciOiJjb2xvciJ9fSwic291cmNlcyI6eyJ2b3giOnsibmFtZSI6IkFOXzEyNWJwbV9TcG9rZW4gd29yZCAyMSAtIEJtLndhdiIsImtpbmQiOiJzcG9rZW4iLCJyYXRlIjoxLCJtYXRjaGVkIjp0cnVlfSwiYW1iaWVuY2UiOiIwNC1EYXJrLUFtYmllbnQtU291bmQtRWZmZWN0LndhdiIsImtpdCI6eyJuYW1lIjoiQW5hbG9nIFBlcmN1c3Npb24iLCJwaWNrcyI6eyJjbGFwIjoiQW5hbG9nIFBlcmN1c3Npb24vQ2xhcF9BbmFsb2dfVENfMTEud2F2IiwiaGF0IjoiQW5hbG9nIFBlcmN1c3Npb24vSGlIYXRfQW5hbG9nX1JXXzE1LndhdiIsImtpY2siOiJBbmFsb2cgUGVyY3Vzc2lvbi9LaWNrX1N1Yl9SV183LndhdiIsInBlcmMiOiJBbmFsb2cgUGVyY3Vzc2lvbi9QZXJjX0FuYWxvZ19SV185LndhdiIsInNuYXJlIjoiQW5hbG9nIFBlcmN1c3Npb24vU25hcmVfQW5hbG9nX1JXXzEwLndhdiJ9fSwic3BlZWNoIjpudWxsLCJicmVhayI6bnVsbH0sImNvcnB1cyI6Ijc4anMifQ`
