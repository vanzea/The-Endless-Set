# The Endless Set

A generative composer and autonomous DJ that runs in the browser. It writes dance records from a seed, synthesizes every sound with the Web Audio API, and mixes them into a set that does not end.

The whole application is one file, `index.html`. There is no build step and no server-side code.

## What it does

- **Composes.** 54 styles, from dub techno and deep minimal to drum & bass, amapiano and trance. Each record has its own key, tempo, arrangement, bass line, chords, drums and theme, and the same seed always gives the same record.
- **Synthesizes.** 51 voice generators: kicks, hats, twelve bass models, ten chord engines, pads, leads, percussion and effects. No samples are needed.
- **Mixes.** Three resident DJs choose the next record by key, tempo and energy, blend it in, and use filters, echo throws and cuts along the way.
- **Shows its work.** The page displays the decks, the arrangement, the pattern grid, a mixer and the rules each style follows.
- **Exports.** Any record can be exported as MIDI or as a list of the events that were played, and shared as a short track code.

## Run it

Serve the folder with any static web server and open the page:

```
python3 -m http.server 8765
```

Then go to `http://localhost:8765/` and press START. `waivops-tables.js` must sit beside `index.html`; it holds the drum patterns.

Chrome is the browser it is developed and checked in.

### Optional samples

The page looks for sample libraries under `samples/` (ambience, breaks, kits, vocals, speech). They are not in this repository. Without them every sound is synthesized and the vocal lanes stay silent.

## Tests

The suites run in Node, against the script inside `index.html`:

```
node tests/run-all.js            # 170 suites
node tests/run-all.js --sound    # 28 suites that render audio on an emulator
```

A run of everything takes a while; pass suite prefixes to run a part, for example `node tests/run-all.js fa fb`.

## Where to read more

| File | What it is |
|---|---|
| `CHANGELOG.md` | Every version, what changed and what was measured |
| `endless-set-architecture.md` | How the engine is put together |
| `system-reference.md` | The detailed reference, mechanism by mechanism |
| `review-v1.499.md` | The latest code review and what is still open |
| `Endless_Set_Musical_Review.md` | A review of the musical styles and sound design |
| `tools/` | Offline renderers and measurement labs |

## Credits

The drum pattern tables in `waivops-tables.js` are derived from the WaivOps corpora (Patchbanks, CC BY 4.0) and the Groove MIDI Dataset (Google Magenta, CC BY 4.0).

Made by Jeroen van Zutphen, with Claude.

## License

No license has been chosen yet. Until one is added, all rights are reserved.
