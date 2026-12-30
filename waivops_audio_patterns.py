#!/usr/bin/env python3
"""
WaivOps AUDIO -> pattern tables for THE ENDLESS SET
===================================================

The WaivOps JSON labels turned out to carry no timing (just an inventory
of which drum notes appear per loop + tempo), so this script extracts the
patterns from the AUDIO instead:

  1. streams the EDM-TECH WAV tarball (12.1 GB download, nothing is
     written to disk -- each loop is decoded in memory and discarded)
  2. uses the small JSON tarball as a per-file INSTRUMENT INVENTORY, so
     each frequency band is only credited to instruments actually present
  3. band-split onset detection (spectral flux):
        low   20-150 Hz   -> kick
        mid  500-4000 Hz  -> clap / snare / perc (gated by inventory)
        high  6-14 kHz    -> hats (sustain ratio separates open vs closed)
  4. onsets are quantized to the 16-step grid via the filename BPM and
     folded into per-instrument step probabilities + top real patterns
  5. NEW (v3, "ensemble"): the same onsets are kept TOGETHER per loop --
     kick, hats, clap/snare/perc of the same bar, with each hit's timing
     offset from the grid and its strength -- and counted as joint 1-, 2-
     and 4-bar ENSEMBLE PHRASES. The most frequent phrases are written out
     with per-hit velocity and timing, annotated with anchors, ghosts,
     pickups, the fill bar and what the turnaround adds. Per-role LANE
     tendencies (mean timing offset and spread per step, mean velocity)
     are written per family: "the snare sits late, the kick does not".
     The prototype's composer draws whole phrases from these (v1.326+).
  6. writes waivops-tables.js (the prototype already loads it)

Usage:
    python3 waivops_audio_patterns.py --local edm_tech_drm_wav.tar.gz --inventory edm_tech_drm_json.tar.gz --set tech
        (re-runs from files already downloaded; nothing is fetched)

  ROBUST PROCEDURE (v5). A 12 GB stream over one HTTP connection can be cut
  by the host at any point ("unexpected end of data"), and a gzip stream
  cannot be resumed mid-way. Two defences are built in: the script now
  writes a CHECKPOINT of the tables every 1000 loops and, if the stream
  dies, finishes with what it has instead of crashing (6,750 techno loops
  are a fine corpus). The safest path is still to download first with a
  resumable tool, then run from the file:
      curl -L -C - -o edm_tech_drm_wav.tar.gz  "https://zenodo.org/records/17584890/files/edm_tech_drm_wav.tar.gz?download=1"
      curl -L -C - -o edm_tech_drm_json.tar.gz "https://zenodo.org/records/17584890/files/edm_tech_drm_json.tar.gz?download=1"
      python3 waivops_audio_patterns.py --set tech --local edm_tech_drm_wav.tar.gz --inventory edm_tech_drm_json.tar.gz
  (curl -C - resumes a broken download where it stopped; re-run the same
  command until the file is complete.)

Usage:
    pip install numpy                      (the only dependency)
    python3 waivops_audio_patterns.py --limit 200   # quick test run
    python3 waivops_audio_patterns.py               # full run (~12 GB, 15-30 min)
    python3 waivops_audio_patterns.py --set house   # the 7.6 GB house set
    python3 waivops_audio_patterns.py --set tr9     # 4.8 GB TR-909 set (kick/hats only)
    python3 waivops_audio_patterns.py --set tr8     # 4.4 GB TR-808/electro set (kick/hats only)
    python3 waivops_audio_patterns.py --set nrgcp   # 9.8 MB MIDI chords -> stab rhythm tables
    python3 waivops_audio_patterns.py --set groove  # 3.1 MB Groove MIDI Dataset -> the PLAYED family (v4)
    python3 waivops_audio_patterns.py --set groove --local groove-v1.0.0-midionly.zip --styles funk,hiphop,soul

Attribution (CC BY 4.0): WaivOps EDM-TECH / EDM-HSE, Patchbanks.
  https://doi.org/10.5281/zenodo.17584890
  https://doi.org/10.5281/zenodo.13769544
"""
import io, json, re, sys, tarfile, urllib.request, wave
from collections import Counter, defaultdict

try:
    import numpy as np
except ImportError:
    sys.exit("numpy is required:  pip install numpy")

SETS = {
    "tech": {   # 11,270 techno loops, 12.1 GB, has JSON inventory
        "wav":  "https://zenodo.org/records/17584890/files/edm_tech_drm_wav.tar.gz?download=1",
        "json": "https://zenodo.org/records/17584890/files/edm_tech_drm_json.tar.gz?download=1",
    },
    "house": {  # 8,000 house loops, 7.6 GB, has JSON inventory
        "wav":  "https://zenodo.org/records/13769544/files/edm_hse_id_001-004_wav.tar.gz?download=1",
        "json": "https://zenodo.org/records/13769544/files/edm_hse_id_001-004_json.tar.gz?download=1",
    },
    "tr9": {    # 3,780 TR-909 loops, 4.8 GB, NO inventory -> kick/hats only
        "wav":  "https://zenodo.org/records/10278066/files/edm_tr9_drm_id_001.tar.gz?download=1",
        "json": None,
    },
    "tr8": {    # 3,790 TR-808/electro loops, 4.4 GB, NO inventory -> kick/hats only
        "wav":  "https://zenodo.org/records/13257814/files/edm_tr8_drm_id_001-0013_wav.tar.gz?download=1",
        "json": None,
    },
    "nrgcp": {  # 30,943 MIDI chord progressions, 9.8 MB -- SYMBOLIC set:
                # parsed directly (no audio), yields chord STAB RHYTHM tables
        "midi": "https://zenodo.org/records/15304989/files/nrgcp_midi_dataset.tar.gz?download=1",
    },
    "groove": { # Google Magenta GROOVE MIDI DATASET (v4): 1,150 performances by 10
                # drummers on a Roland TD-11, ~22,000 measures, unquantized, real
                # velocities, annotated by style and beat/fill. 3.1 MB of MIDI.
                # The PLAYED family: the organic styles prefer it. CC BY 4.0.
        "zip": "https://storage.googleapis.com/magentadata/datasets/groove/groove-v1.0.0-midionly.zip",
    },
}
# Groove MIDI Dataset (Roland TD-11) note map -> the prototype's roles. Crashes are
# section markers, not groove, and are skipped.
GMD_ROLES = {36: "kick", 38: "snare", 40: "snare", 37: "perc", 42: "ch", 22: "ch", 44: "ch",
             46: "oh", 26: "oh", 43: "perc", 58: "perc", 47: "perc", 45: "perc", 50: "perc", 48: "perc",
             51: "ride", 53: "ride", 59: "ride"}
GMD_STYLES_DEFAULT = "funk,hiphop,soul,afrobeat,dance,neworleans,latin,reggae,afrocuban,pop"

KICK_NOTES  = {36}
CH_NOTES    = {42, 44}
OH_NOTES    = {46}
CLAP_NOTES  = {39}
SNARE_NOTES = {38, 40}
PERC_NOTES  = {31, 37, 41, 43, 45, 48, 50, 54, 62, 63, 64, 69, 70, 75, 76, 77}

WIN, HOP = 1024, 512

def fetch_inventory(url):
    """Small JSON tarball -> {basename: set(pitches), basename_bpm: bpm}"""
    print("loading instrument inventory (small JSON tarball)...")
    if url.startswith("http"):
        req = urllib.request.Request(url, headers={"User-Agent": "waivops/2.0"})
        blob = urllib.request.urlopen(req, timeout=120).read()
    else:
        blob = open(url, "rb").read()
    if blob[:2] != b"\x1f\x8b":                                   # not gzip: the host answered with a page, not the file (v5)
        head = blob[:400].decode("utf-8", "replace")
        why = "rate-limited (HTTP 429): wait a few minutes and retry" if "429" in head or "Too Many" in head else \
              "not found (HTTP 404): the URL or the file name is wrong" if "404" in head or "Not Found" in head else \
              "an HTML page instead of the archive"
        sys.exit(f"[inventory] {url}\n  is not a gzip archive -- {why}.\n  First bytes: {head[:160]!r}\n"
                 f"  If this is a file you downloaded with curl, it saved an error page: delete it and download again.")
    inv, bpms = {}, {}
    with tarfile.open(fileobj=io.BytesIO(blob), mode="r:gz") as tf:
        for m in tf.getmembers():
            if not (m.isfile() and m.name.lower().endswith(".json")): continue
            try:
                data = json.loads(tf.extractfile(m).read())
            except Exception:
                continue
            for key, val in data.items():
                if isinstance(val, dict) and "pitch" in val:
                    inv[key] = set(int(p) for p in val["pitch"])
                    if "tempo" in val: bpms[key] = float(val["tempo"])
    print(f"  inventory: {len(inv)} loops")
    return inv, bpms

def decode_wav(raw):
    """WAV bytes -> (mono float array, sample rate). Handles 16- and 24-bit."""
    w = wave.open(io.BytesIO(raw))
    sr, ch, sw, n = w.getframerate(), w.getnchannels(), w.getsampwidth(), w.getnframes()
    frames = w.readframes(n)
    if sw == 2:
        x = np.frombuffer(frames, dtype="<i2").astype(np.float32) / 32768.0
    elif sw == 3:
        b = np.frombuffer(frames, dtype=np.uint8).reshape(-1, 3)
        x = ((b[:, 0].astype(np.int32)) | (b[:, 1].astype(np.int32) << 8)
             | (b[:, 2].astype(np.int32) << 16))
        x = np.where(x >= 1 << 23, x - (1 << 24), x).astype(np.float32) / float(1 << 23)
    else:
        raise ValueError(f"unsupported sample width {sw}")
    if ch > 1: x = x.reshape(-1, ch).mean(axis=1)
    return x, sr

def band_onsets(x, sr):
    """STFT spectral flux in three bands -> lists of (time_s, sustain_ratio)."""
    nf = (len(x) - WIN) // HOP
    if nf < 8: return {}, 0
    idx = (np.arange(WIN)[None, :] + HOP * np.arange(nf)[:, None])
    mag = np.abs(np.fft.rfft(x[idx] * np.hanning(WIN), axis=1))
    freqs = np.fft.rfftfreq(WIN, 1.0 / sr)
    bands = {"low": (20, 150), "mid": (500, 4000), "high": (6000, 14000)}
    out = {}
    for name, (f0, f1) in bands.items():
        sel = (freqs >= f0) & (freqs < f1)
        env = mag[:, sel].sum(axis=1)
        flux = np.maximum(np.diff(env, prepend=0.0), 0)   # prepend 0: an onset AT t=0 counts as a rise
        if flux.max() <= 0: out[name] = []; continue
        thr = max(flux.mean() + 1.2 * flux.std(), .12 * flux.max())
        peaks = []
        fmax = float(flux.max())
        for i in range(0, nf - 1):
            left = flux[i-1] if i > 0 else 0.0
            if flux[i] >= thr and flux[i] >= left and flux[i] >= flux[i+1]:
                # sustain ratio: how much band energy remains ~70 ms later
                j = min(nf - 1, i + 6)
                sus = float(env[j] / env[i]) if env[i] > 0 else 0.0
                # strength: this hit's flux against the loudest hit of the band -- a velocity proxy (v3)
                peaks.append((i * HOP / sr, sus, float(flux[i] / fmax)))
        out[name] = peaks
    return out, nf

def quantize(peaks, bpm):
    """(time_s, sus, strength) -> {step_abs: (sus, offset, strength)}, rejecting off-grid onsets.
    The offset (in fractions of a 16th, -0.3..0.3) is KEPT (v3): it is the hit's timing."""
    res = {}
    for pk in peaks:
        t, sus = pk[0], pk[1]
        strength = pk[2] if len(pk) > 2 else 1.0
        sf = t * bpm / 15.0            # 16th steps
        st = round(sf)
        if abs(sf - st) <= 0.3:
            res.setdefault(int(st), (sus, sf - st, strength))
    return res

ROLES = ("kick", "clap", "snare", "perc", "ch", "oh", "ride")   # ride: the played family's ride cymbal (v5)
ENS_LENS = (1, 2, 4)            # phrase lengths in bars
ENS_TOP = {1: 48, 2: 32, 4: 24} # how many of each are written
ENS_KEYCAP = 40000              # payload is kept for at most this many distinct keys per length

class Ensemble:
    """Joint phrases and lane tendencies (v3).

    A loop arrives as {role: {abs_step: (offset, strength)}}. It is cut into
    1-, 2- and 4-bar chunks; each chunk's key is the joint onset grid of every
    role present (a tuple of (role, bitmask) pairs), so two loops with the
    same kick/hat/clap relationship count as one phrase. Per key we keep the
    count and, sparsely per hit, the sums of strength and offset, so the
    written phrase carries the AVERAGE velocity and timing of its instances.
    Lane tendencies are per role per step: mean offset, its spread, and mean
    velocity, over every hit in the family."""
    def __init__(self):
        self.count = {L: Counter() for L in ENS_LENS}
        self.sums = {L: {} for L in ENS_LENS}           # key -> {(role, step): [vsum, osum, o2sum, n]}
        self.lane = {r: {"o": [0.0]*16, "o2": [0.0]*16, "v": [0.0]*16, "n": [0]*16} for r in ROLES}
    def add(self, per_role, loop_bars):
        for role, hits in per_role.items():
            ln = self.lane.setdefault(role, {"o": [0.0]*16, "o2": [0.0]*16, "v": [0.0]*16, "n": [0]*16})   # a role this class did not expect is still counted
            for st, (off, stg) in hits.items():
                i = st % 16
                ln["o"][i] += off; ln["o2"][i] += off*off; ln["v"][i] += stg; ln["n"][i] += 1
        for L in ENS_LENS:
            if loop_bars < L: continue
            for c0 in range(0, loop_bars - L + 1, L):
                lo, hi = c0*16, (c0+L)*16
                key = []; sparse = {}
                kick_steps = set(per_role.get("kick", {}).keys())
                for role in ROLES:
                    hits = per_role.get(role)
                    if not hits: continue
                    mask = 0
                    for st, (off, stg) in hits.items():
                        if not (lo <= st < hi): continue
                        # a weak mid-band hit on a kick step is the kick's own transient, not a clap (v3)
                        if role in ("clap", "snare", "perc") and st in kick_steps and stg < .5: continue
                        sparse[(role, st - lo)] = (stg, off)
                        if stg >= .3: mask |= 1 << (st - lo)      # the phrase's IDENTITY is its audible hits; ghosts ride along in the payload
                    if mask: key.append((role, mask))
                if not key: continue
                key = tuple(key)
                self.count[L][key] += 1
                S = self.sums[L]
                if key not in S and len(S) >= ENS_KEYCAP: continue
                d = S.setdefault(key, {})
                for k, (stg, off) in sparse.items():
                    a = d.setdefault(k, [0.0, 0.0, 0.0, 0])
                    a[0] += stg; a[1] += off; a[2] += off*off; a[3] += 1
    @staticmethod
    def annotate(L, roles):
        """anchors, ghosts, pickups, the fill bar and the turnaround, read off the averaged phrase."""
        n = L*16
        def bars_of(role):
            on = roles[role]["on"]
            return [set(s for s in range(b*16, b*16+16) if on[s]) for b in range(L)]
        anchor, ghost, pickup, turn = [], [], [], []
        for role, R in roles.items():
            on, v = R["on"], R["v"]
            vmax = max([x for x in v if x] or [1.0])
            for s in range(n):
                if not on[s]: continue
                if v[s] < .45*vmax: ghost.append([role, s])
            if role in ("kick", "clap", "snare"):
                per_bar = bars_of(role)
                common = set.intersection(*[set(x % 16 for x in b) for b in per_bar]) if per_bar else set()
                anchor += [[role, s] for s in sorted(common)]
        # pickups: a hit on step 14/15 of a bar whose next downbeat carries a kick or a backbeat role
        heads = set()
        for role in ("kick", "clap", "snare"):
            if role in roles:
                for b in range(L):
                    if roles[role]["on"][(b*16) % n]: heads.add(b)
        for role, R in roles.items():
            for b in range(L):
                nxt = (b+1) % L
                for s in (b*16+14, b*16+15):
                    if R["on"][s] and nxt in heads: pickup.append([role, s])
        # the fill bar: the bar whose onset set is furthest from the phrase's modal bar; the turnaround is what it adds
        fill = -1
        if L > 1:
            sets = []
            for b in range(L):
                sb = set()
                for role, R in roles.items():
                    for s in range(b*16, b*16+16):
                        if R["on"][s]: sb.add((role, s-b*16))
                sets.append(sb)
            modal = Counter()
            for sb in sets:
                for x in sb: modal[x] += 1
            modal_set = set(x for x, c in modal.items() if c*2 > L)
            dist = [1 - (len(sb & modal_set) / max(1, len(sb | modal_set))) for sb in sets]
            b_far = max(range(L), key=lambda b: dist[b])
            if dist[b_far] >= .3:
                fill = b_far
                turn = [[role, s + fill*16] for (role, s) in sorted(sets[fill] - modal_set)]
        return {"anchor": anchor, "ghost": ghost, "pickup": pickup, "fill": fill, "turn": turn}
    def finish(self, quiet=False):
        out = {}
        for L in ENS_LENS:
            phrases = []
            for key, c in self.count[L].most_common(ENS_TOP[L]):
                d = self.sums[L].get(key, {})
                roles = {}
                for role, mask in key:
                    on = [1 if (mask >> s) & 1 else 0 for s in range(L*16)]
                    for s in range(L*16):                     # a ghost present in half the instances belongs to the phrase
                        a = d.get((role, s))
                        if a and a[3]*2 >= c and not on[s]: on[s] = 1
                    v = [0.0]*(L*16); t = [0.0]*(L*16)
                    for s in range(L*16):
                        if not on[s]: continue
                        a = d.get((role, s))
                        if a and a[3]:
                            v[s] = round(a[0]/a[3], 2); t[s] = round(a[1]/a[3], 2)
                        else:
                            v[s] = 1.0
                    roles[role] = {"on": on, "v": v, "t": t}
                ph = {"c": c, "roles": roles, "marks": self.annotate(L, roles)}
                phrases.append(ph)
            out[str(L)] = {"n": sum(self.count[L].values()), "distinct": len(self.count[L]), "top": phrases}
            if not quiet:
                print(f"  ensemble {L}-bar: {sum(self.count[L].values())} chunks, {len(self.count[L])} distinct, "
                      f"top counts {[p['c'] for p in phrases[:6]]}")
        lane = {}
        for role, ln in self.lane.items():
            if sum(ln["n"]) < 50: continue
            off = [round(ln["o"][i]/ln["n"][i], 3) if ln["n"][i] else 0.0 for i in range(16)]
            sd = [round(max(0.0, (ln["o2"][i]/ln["n"][i]) - (ln["o"][i]/ln["n"][i])**2)**.5, 3) if ln["n"][i] else 0.0 for i in range(16)]
            vel = [round(ln["v"][i]/ln["n"][i], 2) if ln["n"][i] else 0.0 for i in range(16)]
            lane[role] = {"off": off, "sd": sd, "vel": vel, "n": sum(ln["n"])}
            mean_off = sum(ln["o"])/max(1, sum(ln["n"]))
            if not quiet:
                print(f"  lane {role:5s}: mean offset {mean_off*100:+.1f}% of a 16th over {sum(ln['n'])} hits")
        return out, lane

def parse_midi_onsets(data):
    """Minimal SMF reader -> ([(tick, note), ...], division). Stdlib only."""
    import struct
    if data[:4] != b"MThd": return [], 0
    hlen = struct.unpack(">I", data[4:8])[0]
    fmt, ntrk, div = struct.unpack(">HHH", data[8:14])
    pos = 8 + hlen
    onsets = []
    for _ in range(ntrk):
        if data[pos:pos+4] != b"MTrk": break
        tlen = struct.unpack(">I", data[pos+4:pos+8])[0]
        pp, end, tick, running = pos + 8, pos + 8 + tlen, 0, 0
        while pp < end:
            d = 0
            while True:
                b = data[pp]; pp += 1; d = (d << 7) | (b & 0x7F)
                if not b & 0x80: break
            tick += d
            b = data[pp]
            if b & 0x80: status = b; pp += 1
            else: status = running
            running = status
            if status == 0xFF:
                pp += 1
                l = 0
                while True:
                    bb = data[pp]; pp += 1; l = (l << 7) | (bb & 0x7F)
                    if not bb & 0x80: break
                pp += l
            elif status in (0xF0, 0xF7):
                l = 0
                while True:
                    bb = data[pp]; pp += 1; l = (l << 7) | (bb & 0x7F)
                    if not bb & 0x80: break
                pp += l
            else:
                hi = status & 0xF0
                if hi in (0x80, 0x90, 0xA0, 0xB0, 0xE0):
                    d1, d2 = data[pp], data[pp+1]; pp += 2
                    if hi == 0x90 and d2 > 0: onsets.append((tick, d1, d2))   # v4: velocity kept
                elif hi in (0xC0, 0xD0):
                    pp += 1
        pos += 8 + tlen
    return onsets, div

def build_nrg(url):
    """NRG-CP MIDI -> chord STAB RHYTHM statistics (where >=2 notes strike
    together, folded onto the 16-step bar grid)."""
    if url.startswith("http"):
        print("[nrgcp] downloading the MIDI dataset (9.8 MB)...")
        blob = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "waivops/2.0"}), timeout=120).read()
    else:
        print(f"[nrgcp] reading {url} ...")
        blob = open(url, "rb").read()
    if blob[:2] != b"\x1f\x8b":
        sys.exit(f"[nrgcp] {url} is not a gzip archive -- an error page was saved instead; delete it and download again")
    st = {"bars": 0, "onsets": Counter(), "patterns": Counter()}
    done = 0
    with tarfile.open(fileobj=io.BytesIO(blob), mode="r:gz") as tf:
        for m in tf.getmembers():
            if not (m.isfile() and m.name.lower().endswith((".mid", ".midi"))): continue
            if m.name.split("/")[-1].startswith("._"): continue
            try:
                onsets, div = parse_midi_onsets(tf.extractfile(m).read())
            except Exception:
                continue
            if not onsets or not div: continue
            by_tick = defaultdict(int)
            for tick, note, *_ in onsets: by_tick[tick] += 1
            bars = defaultdict(set)
            for tick, cnt in by_tick.items():
                if cnt < 2: continue                     # a chord = >=2 simultaneous notes
                sf = tick / div * 4.0                    # -> 16th steps
                stp = round(sf)
                if abs(sf - stp) > 0.3: continue
                bars[int(stp) // 16].add(int(stp) % 16)
            for bar in sorted(bars):
                steps = bars[bar]
                st["bars"] += 1
                for x in steps: st["onsets"][x] += 1
                st["patterns"][tuple(1 if i in steps else 0 for i in range(16))] += 1
            done += 1
            if done % 5000 == 0: print(f"  {done} MIDI files parsed")
    probs = [round(st["onsets"][i] / max(1, st["bars"]), 4) for i in range(16)]
    top = [[list(pat), c] for pat, c in st["patterns"].most_common(32)]
    print(f"  stab: {st['bars']} bars from {done} files, avg {sum(probs):.2f} hits/bar, "
          f"{len(st['patterns'])} distinct rhythms")
    return {"stab": {"p": probs, "top": top, "bars": st["bars"]}}

def build_groove(src, styles):
    """Groove MIDI Dataset -> the PLAYED family (v4): marginals per role (so wvPattern
    works on it), joint ENSEMBLE phrases from the 'beat' performances, a FILLS table
    from the 'fill' performances, and lane tendencies with real human timing.
    Only 4/4 performances whose onsets sit on a 16th grid are used: a performance
    with more than 40% of its hits off the grid (a jazz or shuffle feel) is skipped."""
    import zipfile, csv
    if src.startswith("http"):
        print("[groove] downloading the Groove MIDI Dataset (3.1 MB)...")
        blob = urllib.request.urlopen(urllib.request.Request(src, headers={"User-Agent": "waivops/2.0"}), timeout=120).read()
    else:
        blob = open(src, "rb").read()
    zf = zipfile.ZipFile(io.BytesIO(blob))
    info = None
    for n in zf.namelist():
        if n.endswith("info.csv"):
            info = list(csv.DictReader(io.StringIO(zf.read(n).decode("utf-8")))); base = n[:-len("info.csv")]; break
    if info is None: sys.exit("[groove] info.csv not found in the archive")
    want = None if styles == "all" else set(x.strip() for x in styles.split(","))
    stats = {r: {"bars": 0, "onsets": Counter(), "patterns": Counter()} for r in ("kick", "ch", "oh", "snare", "perc", "ride")}
    beats, fills = Ensemble(), Ensemble()
    done = skipped = offgrid = 0
    for row in info:
        style = (row.get("style") or "").split("/")[0].strip()
        if want and style not in want: skipped += 1; continue
        if (row.get("time_signature") or "4-4") != "4-4": skipped += 1; continue
        try:
            onsets, div = parse_midi_onsets(zf.read(base + row["midi_filename"]))
        except Exception:
            skipped += 1; continue
        if not onsets or not div: skipped += 1; continue
        per_role = defaultdict(dict); rejected = 0; last = 0
        for tick, note, vel in onsets:
            role = GMD_ROLES.get(note)
            if not role: continue
            sf = tick / div * 4.0
            st = round(sf)
            if abs(sf - st) > 0.3: rejected += 1; continue
            st = int(st); last = max(last, st)
            prev = per_role[role].get(st)
            stg = vel / 127.0
            if prev is None or stg > prev[1]: per_role[role][st] = (sf - st, stg)
        if not per_role: skipped += 1; continue
        if rejected > 0.4 * (rejected + sum(len(h) for h in per_role.values())): offgrid += 1; continue
        loop_bars = last // 16 + 1
        is_fill = (row.get("beat_type") or "beat") == "fill"
        (fills if is_fill else beats).add(per_role, loop_bars)
        if not is_fill:
            for role, hits in per_role.items():
                st_ = stats[role]
                for bar in range(loop_bars):
                    bar_steps = set(s - bar*16 for s in hits if bar*16 <= s < bar*16 + 16)
                    st_["bars"] += 1
                    for s_ in bar_steps: st_["onsets"][s_] += 1
                    if bar_steps: st_["patterns"][tuple(1 if i in bar_steps else 0 for i in range(16))] += 1
        done += 1
    print(f"[groove] {done} performances used, {skipped} skipped, {offgrid} off the 16th grid (swing/triplet feel)")
    out = {}
    for role, st_ in stats.items():
        if st_["bars"] < 50: continue
        probs = [round(st_["onsets"][s_] / st_["bars"], 4) for s_ in range(16)]
        out[role] = {"p": probs, "top": [[list(p_), c] for p_, c in st_["patterns"].most_common(32)], "bars": st_["bars"]}
        print(f"  {role:5s}: {st_['bars']} bars, avg {sum(probs):.2f} onsets/bar")
    ens, lane = beats.finish()
    out["ens"], out["lane"] = ens, lane
    fens, _ = fills.finish()
    out["fills"] = fens.get("1", {"top": []})
    print(f"  fills: {len(out['fills'].get('top', []))} one-bar fill patterns")
    return out

def main():
    fam = "tech"
    if "--set" in sys.argv: fam = sys.argv[sys.argv.index("--set") + 1]
    if fam not in SETS: sys.exit(f"unknown set '{fam}' -- choose from: {', '.join(SETS)}")
    limit = 0
    if "--limit" in sys.argv:
        limit = int(sys.argv[sys.argv.index("--limit") + 1])
    urls = SETS[fam]
    if fam == "groove":                      # symbolic set: MIDI performances, no audio
        src = sys.argv[sys.argv.index("--local") + 1] if "--local" in sys.argv else urls["zip"]
        styles = sys.argv[sys.argv.index("--styles") + 1] if "--styles" in sys.argv else GMD_STYLES_DEFAULT
        out = build_groove(src, styles)
        tables = {}
        try:
            with open("waivops-tables.js") as f:
                mjs = re.search(r"window\.WAIVOPS=(\{.*\});", f.read(), re.S)
                if mjs: tables = json.loads(mjs.group(1))
        except FileNotFoundError:
            pass
        tables["groove"] = out
        js = ("// Auto-generated -- WaivOps corpora (Patchbanks, CC BY 4.0) and the Groove MIDI Dataset (Google Magenta, CC BY 4.0)\n"
              "window.WAIVOPS=" + json.dumps(tables, separators=(",", ":")) + ";\n")
        with open("waivops-tables.js", "w") as f: f.write(js)
        print(f"\nwrote waivops-tables.js with families: {', '.join(tables)}")
        return
    if fam == "nrgcp":                       # symbolic set: no audio streaming
        out = build_nrg(sys.argv[sys.argv.index("--local") + 1] if "--local" in sys.argv else urls["midi"])
        tables = {}
        try:
            with open("waivops-tables.js") as f:
                mjs = re.search(r"window\.WAIVOPS=(\{.*\});", f.read(), re.S)
                if mjs: tables = json.loads(mjs.group(1))
        except FileNotFoundError:
            pass
        tables["nrg"] = out
        js = ("// Auto-generated -- WaivOps corpora (Patchbanks, CC BY 4.0)\n"
              "window.WAIVOPS=" + json.dumps(tables, separators=(",", ":")) + ";\n")
        with open("waivops-tables.js", "w") as f: f.write(js)
        print(f"\nwrote waivops-tables.js with families: {', '.join(tables)}")
        return
    # tr9/tr8 ship no JSON inventory: kick (low band) and hats (high band)
    # are unambiguous anyway; the mid band is skipped for those sets
    inv_src = sys.argv[sys.argv.index("--inventory") + 1] if "--inventory" in sys.argv else urls["json"]
    inv, bpms = fetch_inventory(inv_src) if inv_src else ({}, {})

    stats = {r: {"bars": 0, "onsets": Counter(), "patterns": Counter()}
             for r in ("kick", "ch", "oh", "clap", "snare", "perc")}
    ens = Ensemble()                                              # v3: joint phrases + lane tendencies
    done = skipped = 0
    local = sys.argv[sys.argv.index("--local") + 1] if "--local" in sys.argv else None
    if local:
        print(f"reading {fam} WAV tarball from {local} ...")
        resp = open(local, "rb")
        if resp.read(2) != b"\x1f\x8b":
            sys.exit(f"[wav] {local} is not a gzip archive -- if curl downloaded it, it saved an error page instead of the file; delete it and download again (curl -L -C - ...)")
        resp.seek(0)
    else:
        print(f"streaming {fam} WAV tarball (this downloads ~{'12.1' if fam=='tech' else '7.6'} GB; nothing is stored)...")
        req = urllib.request.Request(urls["wav"], headers={"User-Agent": "waivops/2.0"})
        resp = urllib.request.urlopen(req, timeout=300)
    tf = tarfile.open(fileobj=resp, mode="r|gz")             # sequential stream
    it = iter(tf)
    while True:
        try:
            m = next(it)
        except StopIteration:
            break
        except Exception as e:                                # the host cut the stream, or the network did (v5)
            print(f"\n  stream ended early: {type(e).__name__}: {e}")
            print(f"  keeping the {done} loops already processed -- a corpus, not a crash")
            break
        if True:
            if not (m.isfile() and m.name.lower().endswith(".wav")): continue
            name = m.name.split("/")[-1]
            # ignore macOS AppleDouble companions ("._foo.wav") and other
            # obviously-not-audio entries without counting them as skips
            if name.startswith("._") or m.size < 20000:
                tf.members = []; continue
            base = name[:-4]
            pitches = inv.get(base) if inv else None    # None = no inventory for this set
            mm = re.search(r"(\d{2,3})\s*bpm", base.lower())
            bpm = bpms.get(base) or (float(mm.group(1)) if mm else 0)
            if (inv and not pitches) or not bpm:
                skipped += 1; tf.members = []; continue
            try:
                x, sr = decode_wav(tf.extractfile(m).read())
                bands, _ = band_onsets(x, sr)
            except Exception:
                skipped += 1; tf.members = []; continue
            tf.members = []                                   # keep memory flat
            loop_bars = int(len(x) / sr * bpm / 240)          # whole bars only
            if loop_bars < 1: skipped += 1; continue
            # role gating by inventory; each hit keeps (offset, strength) for the ensemble (v3)
            per_role = defaultdict(dict)                      # role -> {abs_step: (offset, strength)}
            if pitches is None or pitches & KICK_NOTES:
                for st, (sus, off, stg) in quantize(bands.get("low", []), bpm).items(): per_role["kick"][st] = (off, stg)
            has_ch = pitches is None or bool(pitches & CH_NOTES)
            has_oh = pitches is None or bool(pitches & OH_NOTES)
            if has_ch or has_oh:
                for st, (sus, off, stg) in quantize(bands.get("high", []), bpm).items():
                    role = "oh" if (has_oh and (sus > .45 or not has_ch)) else "ch"
                    per_role[role][st] = (off, stg)
            has_clap = bool(pitches and pitches & CLAP_NOTES)
            has_sn   = bool(pitches and pitches & SNARE_NOTES)
            has_perc = bool(pitches and pitches & PERC_NOTES)
            mid = quantize(bands.get("mid", []), bpm) if pitches is not None else {}
            if mid:
                if has_clap and not has_sn and not has_perc: tgt = "clap"
                elif has_sn and not has_clap and not has_perc: tgt = "snare"
                elif has_perc and not has_clap and not has_sn: tgt = "perc"
                else: tgt = None                              # ambiguous mix: skip mid band
                if tgt:
                    for st, (sus, off, stg) in mid.items(): per_role[tgt][st] = (off, stg)
            ens.add(per_role, loop_bars)                          # the loop as one performance (v3)
            for role, steps in per_role.items():
                st = stats[role]
                for bar in range(loop_bars):
                    bar_steps = set(s - bar * 16 for s in steps if bar * 16 <= s < bar * 16 + 16)
                    st["bars"] += 1
                    for s in bar_steps: st["onsets"][s] += 1
                    if bar_steps:
                        st["patterns"][tuple(1 if i in bar_steps else 0 for i in range(16))] += 1
            done += 1
            if done % 250 == 0: print(f"  {done} loops processed ({skipped} skipped)")
            if done % 1000 == 0 and write_family(fam, stats, ens, quiet=True):
                print(f"  checkpoint written after {done} loops")
            if limit and done >= limit:
                print(f"  --limit {limit} reached, stopping the stream"); break
    try: tf.close()
    except Exception: pass
    print(f"\nprocessed {done} loops ({skipped} skipped)")
    if not write_family(fam, stats, ens, quiet=False):
        sys.exit("no usable statistics derived -- try a bigger --limit")
    print("Reload the prototype -- the commission log will say 'WaivOps corpus patterns'.")

def write_family(fam, stats, ens, quiet):
    """Derive the family's tables from the statistics so far and merge them into
    waivops-tables.js. Called at every checkpoint and at the end (v5), so a
    stream that dies never costs more than the last 1000 loops."""
    out = {}
    for role, st in stats.items():
        if st["bars"] < 50: continue
        probs = [round(st["onsets"][s] / st["bars"], 4) for s in range(16)]
        top = [[list(p), c] for p, c in st["patterns"].most_common(32)]
        out[role] = {"p": probs, "top": top, "bars": st["bars"]}
        if not quiet:
            print(f"  {role:5s}: {st['bars']} bars, avg {sum(probs):.2f} onsets/bar, "
                  f"{len(st['patterns'])} distinct patterns")
    if not out: return False
    out["ens"], out["lane"] = ens.finish(quiet=quiet)
    # merge with an existing tables file so tech + house can be built in two runs
    tables = {}
    try:
        with open("waivops-tables.js") as f:
            mjs = re.search(r"window\.WAIVOPS=(\{.*\});", f.read(), re.S)
            if mjs: tables = json.loads(mjs.group(1))
    except FileNotFoundError:
        pass
    tables[fam] = out
    js = ("// Auto-generated by waivops_audio_patterns.py -- drum pattern statistics\n"
          "// extracted from WaivOps EDM-TECH / EDM-HSE audio (Patchbanks, CC BY 4.0).\n"
          "// https://doi.org/10.5281/zenodo.17584890  https://doi.org/10.5281/zenodo.13769544\n"
          "window.WAIVOPS=" + json.dumps(tables, separators=(",", ":")) + ";\n")
    tmp = "waivops-tables.js.tmp"
    with open(tmp, "w") as f:
        f.write(js)
    import os; os.replace(tmp, "waivops-tables.js")          # atomic: a crash mid-write never leaves a broken file
    if not quiet:
        print(f"\nwrote waivops-tables.js ({len(js)//1024} KB) with families: {', '.join(tables)}")
    return True

if __name__ == "__main__":
    main()
