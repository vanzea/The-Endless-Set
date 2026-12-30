# The chord echo's own guard, before and after (v1.488)

The dub techno record from the v1.487 report (seed 147927302, 123 BPM), bars 36-68: the build, where the chord space opens, and the first peak.

- `dub-techno-147927302-before-v1.487.wav`: as v1.487 played it. The chord lane's limiter takes 4-12 dB in every bar of the peak, squashing the stabs along with the echo.
- `dub-techno-147927302-after-v1.488.wav`: as v1.488 plays it. The echo meets its own limiter before it joins the stabs. The chord lane's limiter does nothing, so the stabs keep their hit while the echo still swells.

Where to listen (one bar is about 2 s):

- **0:00-0:16.** The build with the space closed. The two files are the same here.
- **0:16-0:31.** The chord space opens and the echo grows. In v1.487 the limiter starts working towards the end of this stretch.
- **0:31-1:02, the peak.** The space is held wide. Listen to the dub stabs, one every two bars: in v1.487 the limiter pulls each one down along with the echo; in v1.488 it leaves the stabs alone and holds only the echo.

The overall mix level is the same in both files, within 0.3 dB in every bar.

Load the record in the app with this code: `TC8:eyJ2IjoxLCJyZWNpcGUiOnsic3BlYyI6eyJzZWVkIjoxNDc5MjczMDIsInN0eWxlIjoiZHViIHRlY2hubyIsImJwbSI6MTIzLCJjYW1lbG90IjoyLCJlbmVyZ3kiOjYsInByb2R1Y2VySWR4IjowLCJwZXJzb25hSWR4IjowfSwib3B0aW9ucyI6e30sInJvb20iOnsiYnJlYWsiOiJwZW5kaW5nIiwic3BlZWNoIjoicGVuZGluZyIsInZveCI6InBlbmRpbmciLCJzcG9rZW4iOiJwZW5kaW5nIn19LCJzb3VyY2VzIjp7fSwiY29ycHVzIjoiNzhqcyJ9`
