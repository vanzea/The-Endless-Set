# v1.490 package work -- the common brief (read this first)

You are implementing part of the remaining findings of a review of **The Endless Set**: a single-file HTML/Web Audio
generative DJ app (`index.html`, ~26,000 lines). A Composer writes records as notes, patterns and synth parameters; a
fixed Renderer plays them through Web Audio; a DJ layer mixes them, forever. The review is `review-v1.488.md` (in your
copy). Its top ten were fixed in v1.489 (grep 'v1.489' in index.html to see how). Line numbers in the review are
v1.488's; v1.489 moved code by up to ~+250 lines -- find things by function name. Background docs, read-only:
`/sessions/quirky-gallant-tesla/mnt/Endless set/endless-set-architecture.md`, `system-reference.md`, `CHANGELOG.md`.

## Setup
- Read-only baseline: `/tmp/v490/base` (index.html at v1.489, tests/, tools/, waivops-tables.js, review-v1.488.md;
  samples/ and openkick/ are symlinks). Copy it: `cp -a /tmp/v490/base /tmp/v490/<PKG> && chmod -R u+w /tmp/v490/<PKG>`
  (cp -a keeps the symlinks: never copy samples/ itself, the disk has ~2 GB free). For running a test against v1.489,
  make a second writable copy: `cp -a /tmp/v490/base /tmp/v490/<PKG>-old && chmod -R u+w /tmp/v490/<PKG>-old`, copy
  your new suite into its tests/ and run it there.
- Work ONLY in your copies. Never write into `/sessions/quirky-gallant-tesla/mnt/Endless set` (the user's project) or
  into `/tmp/v490/base`.
- Run tests from your copy: `cd /tmp/v490/<PKG> && timeout 170 node tests/<suite>.js` (the harness reads the
  index.html next to tests/). Sound tier: `node tests/sound/<suite>.js`. Renders: `tools/render-song.js` (see its
  header; START/BARS env), or `render(job)` from `tests/sound/lib/render.js` (header documents the job kinds).
  Libraries: `tools/lib/` (song, voices, levels, loudness, horizon, spin, wow, page...), `tools/wa2.js` (the Web
  Audio emulator for Node). The harness: `tests/lib/harness.js`.

## Resource rules -- the machine has 4 cores and 3 GB of RAM, shared with other agents working at the same time
- At most ONE node process of yours at a time: no `&`, no parallel runs, no `tests/run-all.js` except
  `--serial` with a short explicit list of suites.
- Wrap every render, every sound-tier suite and any census that runs longer than ~30 s in the shared lock:
  `flock -w 170 /tmp/es-heavy.lock timeout 165 <command>` (if it times out waiting, just retry).
- A bash call times out at ~178 s: keep each command under ~170 s and split long censuses into chunks (write
  partial results to a file). Background processes die between calls.
- Don't run the full suite; the integrator will. Run your new suites, the suites that touch what you changed (grep
  tests/ for the functions and fields you change) and the ones named in your brief.

## Engine conventions (hard rules)
1. index.html stays pure ASCII: `grep -cP '[^\x00-\x7F]' index.html` prints 0. Use \uXXXX in JS strings and
   &#NNNN; in HTML.
2. `grep -o '</script' index.html | wc -l` stays 3: never write a closing script tag or `<!--` inside the script.
3. Style data lives in the registry -- the style profiles (STYLES), the per-style data tables, the contracts --
   never as `if(style==="x")` in code. Add a profile field or a table entry and read it, with a default for a style
   that has none.
4. Determinism: a record is a pure function of its seed; the composer uses no Math.random and no clock. A NEW draw
   goes on a seeded stream of its own (e.g. `mulberry32((seed^0x4152524E)>>>0)` -- pick a new constant), never as an
   extra or conditional `r()` on the main stream: a conditional draw shifts every record drawn after it. Where a
   change must touch the main stream, say so and measure how many records move.
5. Every change carries a comment in the house style -- what was wrong (measured), what it does now -- tagged
   `(v1.490; review-v1.488.md, H12)`. Read a few v1.489 comments for the tone: plain, specific, with numbers.
6. Do NOT edit the HOW IT WORKS modal (the HTML from `<div id="howModal"` to `<h1>THE ENDLESS SET`), the buildNo,
   CHANGELOG.md or the docs. Put proposed How-it-works text in your NOTES.md; the integrator writes those.
7. The user loves the current sound. A bug fix may change it where the bug is the cause. Anything that is a matter of
   taste (the review's S-items, and the parts of Y-items that are taste) goes behind a switch, in a const object in the
   registry style (e.g. `const SOUND_UPGRADES={hats:true}` -- check whether one already exists from another item in
   your copy, and name yours specifically), ON by default, so it can be reverted. Say in NOTES what turning it off
   restores (it should restore v1.489 exactly where possible).
8. Tests: `tests/<prefix>-<name>.js` in the house pattern (read tests/dd-producer-lean.js, tests/db-handover-buttons.js
   and tests/sound/so-mixer-after-chain.js first): `require('./lib/harness').setup()`, a header comment saying what was
   wrong (with numbers) and what each check asks, `eval(js+` + backtick + `;(function(){ ... })();` + backtick + `)`,
   `must(label, ok, value)`, a summary line, exit 1 on failure. INSIDE the eval'd template: no backticks anywhere
   (comments included), no `//` comments (use /* */), and write `\\u2019` instead of `\'`. A new suite that tests a fix
   must FAIL on v1.489 (run it in your -old copy) and pass on yours. Use only the prefixes assigned to you.
9. tests/ax-stream-fingerprint.js fails whenever the composition changes: do NOT re-baseline it. If you change what
   composes, measure the field diff over 424 records: `flock -w 170 /tmp/es-heavy.lock timeout 165 node /tmp/fpd/dump.js
   /tmp/v490/<PKG>/index.html /tmp/v490/<PKG>/fp.json 424` and compare it with /tmp/fpd/c489.json (v1.489) field by
   field (both are arrays of {field: hash}); report which fields moved on how many records, and why.
10. Other suites your change legitimately breaks: update them minimally, keeping their intent, and list each in NOTES.

## Deliverables, in /tmp/v490/<PKG>/out/
- `index.patch`: `diff -u /tmp/v490/base/index.html /tmp/v490/<PKG>/index.html > out/index.patch`
- `tests-tools.patch`: `(diff -ruN /tmp/v490/base/tests /tmp/v490/<PKG>/tests; diff -ruN /tmp/v490/base/tools
  /tmp/v490/<PKG>/tools) > out/tests-tools.patch`
- `NOTES.md`, per item: the cause as you found it in v1.489 (confirm or correct the review); what you changed
  (functions, fields, switches); the before/after measurement; the tests added or updated (and that the new ones fail
  on v1.489); a proposed How-it-works paragraph (short, plain words, in the panel's voice); anything not done and why;
  and what the integrator must know (interactions, main-stream draws, fingerprint fields moved, new per-style tables).
- Before you finish: the ASCII check (0), the `</script` count (3), and the suites you touched all passing.
Your final message: a short summary -- done, not done, headline numbers -- and the paths. Be efficient: these are
mostly small, targeted changes. Measure before and after; don't polish beyond the item.
