#!/usr/bin/env python3
"""Thames → Yamuna Short: the mix. NO music (creator, Nov 26). The VO (1.15x), a heart monitor generated here (its
beep and its flatline are plain electronic tones, which is what a monitor makes), and Sonniss GDC recordings, each the
real thing on screen and placed on its word (sources: public/thames/audio/sfx/SOURCES.json).

  python3 tools/thames/mix_thames.py     # -> public/thames/audio/mix.wav (-14 LUFS)
"""
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
AUD = ROOT / "public" / "thames" / "audio"
SR = 48000
DUR = 102.72
# the same beat and flatline schedule as the picture (src/thames/Thames.tsx)
BEATS = [0.15, 0.95, 5.46, 6.2, 6.92, 7.62, 55.4, 56.2, 57.0, 57.8, 58.6, 95.7, 96.5, 97.3, 99.5, 101.9, 102.6]
FLAT = [(0.0, 1.0, 0.25), (1.0, 2.2, 0.75), (2.2, 5.4, 0.45), (36.9, 39.5, 0.6), (98.16, 99.45, 0.55), (100.3, 102.72, 0.4)]

CUES = []


def add(kind, ts, g, mx, off=0.0):
    CUES.extend((kind, t, g, mx, off) for t in ts)


# hook
add("deep_thud", [2.2, 18.22, 37.4, 89.4], 0.4, 1.4)
add("wind_rush", [2.12, 14.24, 19.42, 32.82, 39.5, 59.1, 72.3, 101.62], 0.45, 1.05)
add("heartbeat", BEATS[2:6] + BEATS[6:11] + BEATS[11:15], 0.5, 0.5)
add("river_flow", [5.5, 55.2, 95.66], 0.35, 2.6)
add("ui_click", [6.62, 11.12, 31.32, 42.05, 43.4, 75.9, 84.2], 0.4, 0.2)
add("splash_small", [7.35, 56.45, 57.2], 0.5, 1.0)
add("splash", [58.1], 0.4, 1.2)
# 1858
add("sewer_cascade", [8.16, 79.64], 0.5, 5.0)
add("sewer_cascade", [91.4], 0.3, 4.0)
add("walla_british", [14.32], 0.2, 5.0, 2.0)
add("cough", [12.3, 15.5, 16.9, 18.0], 0.45, 0.9)
# Bazalgette
add("shutter", [20.6], 0.4, 0.6)
add("brick_lay", [22.0, 22.8, 23.5, 24.4, 25.3], 0.45, 0.9)
add("brick_hit", [24.6, 26.0], 0.3, 1.0)
add("tunnel_room", [24.2], 0.25, 4.4)
add("marker_strike", [27.95, 41.6], 0.55, 0.5)
# the clean-up
add("bubbles", [42.82], 0.35, 2.3)
add("boat_engine", [45.14], 0.35, 4.7, 1.0)
add("bubbles", [45.3], 0.5, 4.5)
add("counter", [47.25, 65.95, 73.3, 77.4], 0.4, 0.8)
add("tunnel_room", [49.9], 0.3, 5.2)
add("drill", [50.1], 0.12, 2.5, 0.5)
add("coins", [53.3, 87.3], 0.5, 0.9)
# the Yamuna
add("hand_bell", [68.9, 70.2], 0.25, 1.4)
add("deep_thud", [82.52, 83.62], 0.25, 1.2)


def load(path, mono=False):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1" if mono else "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32)
    return a if mono else a.reshape(-1, 2).copy()


def monitor(n):
    """the heart monitor: a 1 kHz beep on every beat, a steady 1 kHz tone on the flatlines"""
    out = np.zeros(n, np.float32)
    tt = np.arange(int(0.13 * SR)) / SR
    env = np.minimum(1, tt / 0.005) * np.minimum(1, (0.13 - tt) / 0.03)
    beep = (np.sin(2 * np.pi * 1000 * tt) + 0.15 * np.sin(2 * np.pi * 2000 * tt)) * env * 0.5
    for b in BEATS:
        i = int(b * SR)
        j = min(n, i + len(beep))
        out[i:j] += beep[: j - i] * (0.5 if b < 1.2 or b > 101 else 1.0)
    for a, b, g in FLAT:
        i, j = int(a * SR), min(n, int(b * SR))
        t = np.arange(j - i) / SR
        fade = np.minimum(1, t / 0.02) * np.minimum(1, (t[-1] - t + 1e-3) / 0.05)
        out[i:j] += (np.sin(2 * np.pi * 1000 * (a + t)) + 0.1 * np.sin(2 * np.pi * 2000 * (a + t))) * fade * 0.42 * g
    return out


def main():
    n = int(DUR * SR)
    vo = load(AUD / "vo_115.wav", mono=True)[:n]
    vo = np.pad(vo, (0, n - len(vo)))
    sfx = np.zeros((n, 2), np.float32)
    bank = {}
    for kind, t, g, mx, off in CUES:
        if kind not in bank:
            a = load(AUD / "sfx" / f"{kind}.mp3")
            bank[kind] = a / max(1e-6, np.abs(a).max())
        s = bank[kind][int(off * SR): int((off + mx) * SR)].copy()
        fl = min(len(s), int(0.15 * SR))
        s[-fl:] *= np.linspace(1, 0, fl, dtype=np.float32)[:, None]
        fi = min(len(s), int(0.03 * SR))
        s[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)[:, None]
        i = int(t * SR)
        j = min(n, i + len(s))
        sfx[i:j] += s[: j - i] * g
    mon = monitor(n)
    mix = np.c_[vo, vo] * 1.0 + sfx * 0.42 + np.c_[mon, mon] * 0.22
    mix /= max(1.0, np.abs(mix).max() / 0.95)
    raw = AUD / "mix_raw.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(raw)],
                   input=mix.astype(np.float32).tobytes(), check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), str(AUD / "mix.wav")], check=True)
    raw.unlink()
    print(len(CUES), "cues; wrote", AUD / "mix.wav")


if __name__ == "__main__":
    main()
