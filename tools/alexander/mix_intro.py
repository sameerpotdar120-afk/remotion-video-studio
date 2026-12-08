#!/usr/bin/env python3
"""Alexander intro test: the mix. NO music (creator, Nov 26). The 1.10x VO with a 1.5 s silence for the title beat,
plus literal SFX from the Sonniss GDC bundles and one CC0 Commons elephant (sources: tools/alexander/sfx_sources.json).

Cue times are written in VO time (the times in public/alexander/intro_test_plan.md); E() moves everything after the
title beat 1.5 s later, so the cues land on the same words as the picture (src/alexander/Intro.tsx).
Beds (river, rain, wind) duck about 8 dB under the voice, hit tails about 5 dB. Sound gaps before the big lines stay empty.

  python3 tools/alexander/mix_intro.py      # -> public/alexander/audio/intro_mix.wav (-14 LUFS, git-ignored)
"""
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
AUD = ROOT / "public" / "alexander" / "audio"
SR = 48000
FPS = 30
FRAMES = 3200
BEAT, BEAT_LEN = 67.5, 1.5
DUR = FRAMES / FPS


def E(v):
    """VO time -> edit time."""
    return v if v < BEAT else v + BEAT_LEN


HITS = []   # (kind, edit t, gain, max len, offset, ffmpeg filter)
BEDS = []   # (kind, edit t0, edit t1, gain, offset, fade in, fade out, filter)
GAPS = []   # (edit t0, edit t1): beds go silent


def hit(kind, vs, g, mx=2.0, off=0.0, af=None):
    HITS.extend((kind, E(v), g, mx, off, af) for v in vs)


def bed(kind, v0, v1, g, off=0.0, fi=0.6, fo=0.8, af=None):
    BEDS.append((kind, E(v0), E(v1), g, off, fi, fo, af))


FAR = "lowpass=f=2200,aecho=0.8:0.6:120|260:0.35|0.2"
LOW = "lowpass=f=320"
# ---- Act A: the Beas, the proverb, India, one battle, the army's nerve, Plutarch (0-11.58)
bed("river", 0.0, 3.1, 0.22, off=4.0, fi=0.05, fo=0.3)
bed("wind", 0.0, 11.4, 0.10, off=2.0, fi=0.05)
hit("page_short", [1.22, 1.42, 2.02, 2.26], 0.45, 0.5)
hit("whoosh_a", [2.95], 0.55, 1.4, 0.9)
hit("sword_hit", [4.44], 0.75, 0.9)
hit("sword_multi", [4.47], 0.3, 1.2)
hit("whoosh_b", [5.62], 0.4, 1.2, 1.2)
hit("crack_wood", [6.76], 0.7, 1.6, 0.0)
hit("crack_short", [6.78], 0.5, 0.5)
hit("page_slide", [7.68, 8.3], 0.4, 0.8, 0.2)
hit("stamp", [9.06], 0.7, 0.7)
hit("thud", [9.92], 0.25, 0.6)
hit("paper_rip", [9.62], 0.6, 0.9, 1.0)
hit("pencil", [10.3], 0.3, 1.1, 0.4)
# ---- Act B: Persia, Darius fled twice, the Jhelum, Porus, 200 elephants, V01 (11.58-28.68)
hit("whoosh_b", [11.42], 0.6, 1.4, 1.0)
bed("gallop", 11.9, 14.4, 0.12, off=20.0, af=FAR)                 # chariot wheels, distant
hit("gallop", [14.64, 14.98], 0.3, 1.6, 40.0, af="lowpass=f=3500")
hit("whoosh_a", [15.4], 0.5, 1.6, 0.8)
bed("river", 16.0, 20.25, 0.22, off=30.0, fi=0.8, fo=0.3)
hit("drum_big", [19.86], 0.85, 2.5)
GAPS.append((E(20.30), E(20.70)))                                   # 0.4 s gap before "नाम था, Porus"
hit("elephant_trumpet", [21.58], 0.35, 1.5, af=FAR)
hit("stomp", [22.68, 23.05, 23.42, 23.8], 0.45, 1.0, 0.0, af=LOW)  # elephant footfalls
hit("boom_low", [23.3], 0.45, 2.0)
hit("elephant_trumpet", [23.45], 0.55, 1.5)
bed("river", 23.0, 25.2, 0.14, off=50.0, fo=0.4)
hit("whoosh_a", [24.92], 0.35, 1.0, 1.0)
bed("rain", 25.1, 28.6, 0.3, off=5.0, fi=0.3, fo=0.4)
hit("whinny", [25.7], 0.45, 2.6)
hit("elephant_trumpet", [27.0], 0.4, 1.5, af="lowpass=f=4000")
# ---- Act C: the Malli fort, the arrow, the Ganga and 6,000 elephants, the Beas mutiny (28.68-50.94)
bed("debris", 28.6, 30.2, 0.18, fi=0.2)                            # dust
hit("whoosh_b", [29.3], 0.4, 1.2, 1.2)
hit("thud", [30.32, 30.62, 30.95], 0.3, 0.45, 0.0)                 # ladders knocking on the wall
hit("whoosh_a", [31.55], 0.5, 0.8, 1.6, af="highpass=f=900")       # arrow whistle
hit("arrow", [31.86], 0.75, 1.2)
hit("thud", [34.82], 0.7, 1.0, 0.0, af="lowpass=f=900")             # one dull thud
GAPS.append((E(35.0), E(35.6)))                                     # a gap after "गया"
hit("whoosh_b", [35.72], 0.55, 1.6, 0.8)
bed("wind", 36.2, 40.0, 0.14, off=15.0)
hit("drum_big", [40.18], 0.8, 2.5)
hit("drum_hit", [40.6, 40.95, 41.3], 0.35, 1.0, af=FAR)            # a drum line far off
hit("whoosh_a", [41.3], 0.3, 1.0, 1.0)
bed("march", 41.4, 43.1, 0.25, off=3.0, af=LOW)                      # hundreds of elephants
hit("elephant_trumpet", [41.7], 0.45, 1.5, af="asetrate=44100*0.82,aresample=44100,lowpass=f=3000")
hit("elephant_trumpet", [42.3], 0.3, 1.5, af="asetrate=44100*0.9,aresample=44100," + FAR)
hit("drum_hit", [41.6, 42.2, 42.8], 0.3, 1.0, af="lowpass=f=1200")
bed("river", 43.2, 45.9, 0.16, off=70.0)
bed("rain", 43.3, 48.3, 0.22, off=20.0, fi=1.2, fo=0.15)
bed("march", 45.9, 48.3, 0.12, off=10.0, fo=0.15)                    # mud under the soldiers' feet
GAPS.append((E(48.12), E(48.42)))                                   # 0.3 s gap before "बस।"
hit("thud", [48.42], 0.8, 1.0, 0.0, af="lowpass=f=1500")            # spear butts on the ground
hit("stomp", [48.44], 0.35, 1.0, af=LOW)
bed("rain", 48.6, 50.4, 0.26, off=40.0, fi=0.2, fo=0.3)
hit("crack_short", [50.55], 0.7, 0.5)                               # the snap
hit("whoosh_a", [50.5], 0.3, 0.8, 1.3)
# ---- Act D: death, the break-up, Seleucus vs Chandragupta, the treaty, Kabul to Kandahar (50.94-67.5)
hit("debris", [50.95], 0.35, 1.6, af="lowpass=f=2500")              # stone grinding
hit("crack_wood", [52.0], 0.45, 1.2, af="lowpass=f=3000")
hit("drum_big", [53.0, 53.8], 0.5, 1.8)                             # two drums
hit("whoosh_b", [54.25], 0.35, 1.0, 1.4)
hit("stamp", [55.22], 0.9, 0.7)
hit("stone_hit", [55.24], 0.35, 1.0, af=LOW)
bed("rumble", 56.6, 61.0, 0.35, off=5.0, fi=1.0, fo=1.5)            # a long low swell
bed("wind", 61.0, 67.2, 0.14, off=25.0, fi=1.0, fo=0.4)
# ---- the title beat (edit 67.5-69.0)
BEDS.append(("fire", 67.5, 69.4, 0.45, 12.0, 0.03, 0.5, None))       # the title burns: fire light and embers on screen
HITS.append(("sword_draw", 67.62, 0.55, 1.6, 0.0, None))
# ---- Act E: the notebook, सिकंदर = जीत, the map, three questions (VO 67.74-104.08)
hit("page_slide", [67.9], 0.3, 0.8, 0.2)
hit("pencil", [70.28, 70.95], 0.55, 0.7, 0.3)
hit("stone_hit", [74.98], 0.35, 0.25)                               # a single tap on "="
hit("page_slide", [76.32], 0.5, 1.0, 0.1)
hit("whoosh_b", [77.1], 0.3, 1.0, 1.4)
GAPS.append((E(79.52), E(80.2)))
hit("stamp", [82.44], 0.45, 0.6)                                    # "3 सवाल" lands
hit("stone_hit", [83.55, 83.63, 83.71], 0.28, 0.2, af="highpass=f=600")  # the three medallions dock
hit("stamp", [84.4], 0.6, 0.7)
hit("whoosh_a", [84.9], 0.3, 1.0, 1.0)
hit("crack_wood", [89.84], 0.5, 1.2)
hit("stamp", [91.62], 0.6, 0.7)
hit("whoosh_b", [92.3], 0.5, 1.2, 1.0)
hit("thud", [96.66], 0.7, 0.9, 0.0, af="lowpass=f=1500")            # spear thump
hit("stamp", [97.88], 0.55, 0.7)
hit("debris", [100.52], 0.4, 1.4, af="lowpass=f=2500")              # stone crack
hit("crack_short", [100.52], 0.5, 0.5)
hit("whoosh_a", [101.2], 0.3, 1.0, 1.2)
hit("drum_big", [101.38], 0.85, 3.0, af="lowpass=f=900")             # one deep drum
bed("wind", 101.6, 104.4, 0.12, off=30.0, fo=1.2)


def load(path, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", str(path)]
    if af:
        cmd += ["-af", af]
    cmd += ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32)
    return a.reshape(-1, 2).copy()


def sfx_file(kind):
    for ext in ("flac", "ogg", "wav"):
        p = AUD / "sfx" / f"{kind}.{ext}"
        if p.exists():
            return p
    raise FileNotFoundError(kind)


def main():
    n = int(DUR * SR)
    vo = load(AUD / "alexander_vo_x110.wav")[:, 0]
    k = int(BEAT * SR)
    vo = np.concatenate([vo[:k], np.zeros(int(BEAT_LEN * SR), np.float32), vo[k:]])[:n]
    vo = np.pad(vo, (0, n - len(vo)))

    bank = {}

    def get(kind, af):
        if (kind, af) not in bank:
            a = load(sfx_file(kind), af)
            # loudness-normalise: the loudest 300 ms sits at RMS 0.2, so a gain means the same for a drum and a click
            m = a.mean(axis=1) ** 2
            w = int(0.3 * SR)
            loud = np.sqrt(np.convolve(m, np.ones(w) / w, mode="valid").max()) if len(m) > w else np.sqrt(m.mean())
            a = a * (0.2 / max(1e-6, loud))
            bank[(kind, af)] = a / max(1.0, np.abs(a).max())
        return bank[(kind, af)]

    hits = np.zeros((n, 2), np.float32)
    beds = np.zeros((n, 2), np.float32)
    for kind, t, g, mx, off, af in HITS:
        s = get(kind, af)[int(off * SR): int((off + mx) * SR)].copy()
        fl = min(len(s), int(min(0.6, 0.3 * mx) * SR))
        s[-fl:] *= np.linspace(1, 0, fl, dtype=np.float32)[:, None]
        i = int(t * SR)
        j = min(n, i + len(s))
        hits[i:j] += s[: j - i] * g
    for kind, t0, t1, g, off, fi, fo, af in BEDS:
        a = get(kind, af)
        L = int((t1 - t0) * SR)
        s = a[int(off * SR): int(off * SR) + L].copy()
        if len(s) < L:                                                # loop short files
            s = np.concatenate([s] + [a] * (L // len(a) + 1))[:L]
        env = np.ones(L, np.float32)
        a_, b_ = int(fi * SR), int(fo * SR)
        env[:a_] = np.linspace(0, 1, a_)
        env[L - b_:] = np.linspace(1, 0, b_)
        i = int(t0 * SR)
        j = min(n, i + L)
        beds[i:j] += s[: j - i] * env[: j - i, None] * g

    # duck under the voice (50 ms envelope, 200 ms smoothing)
    w = int(0.05 * SR)
    rms = np.sqrt(np.convolve(vo ** 2, np.ones(w) / w, mode="same"))
    act = np.clip(rms / 0.04, 0, 1)
    rel = int(0.2 * SR)
    act = np.convolve(act, np.ones(rel) / rel, mode="same")
    duck = np.clip(act * 2, 0, 1)[:, None]
    beds *= 1 - 0.6 * duck
    hits *= 1 - 0.45 * duck                                            # tails of hits sit under the words too
    for t0, t1 in GAPS:                                               # silent gaps before the big lines
        i, j = int(t0 * SR), int(t1 * SR)
        r = int(0.08 * SR)
        g = np.ones(n, np.float32)
        g[i:j] = 0
        g[max(0, i - r):i] = np.linspace(1, 0, min(r, i))
        g[j:j + r] = np.linspace(0, 1, r)
        beds *= g[:, None]

    mix = np.c_[vo, vo] + (hits + beds) * 0.3
    mix /= max(1.0, np.abs(mix).max() / 0.95)
    raw = AUD / "intro_mix_raw.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(raw)],
                   input=mix.astype(np.float32).tobytes(), check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                    "-ar", str(SR), str(AUD / "intro_mix.wav")], check=True)
    raw.unlink()
    print(len(HITS), "hits,", len(BEDS), "beds; wrote", AUD / "intro_mix.wav")


if __name__ == "__main__":
    main()
