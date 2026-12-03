#!/usr/bin/env python3
"""Russian Empire long-form: the per-scene sound mix. NO music (creator, Nov 26): the VO (1.10x) and Sonniss GDC
recordings, each the literal thing on screen, placed on its word (sources: public/russia/audio/sfx/SOURCES.json).

    python3 -I tools/russia/mix_scene.py <scene> <vo_110.wav> <sfx_dir> <out.wav>

Levels are absolute (no per-scene loudness normalising), so scenes join without jumps; the full film gets one
loudness pass at the end. VO gain brings the ElevenLabs read (-24.7 LUFS) to about -15 LUFS.
"""
import subprocess
import sys

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def filt(a, hp=None, lp=None):
    if hp:
        a = sosfilt(butter(2, hp, "highpass", fs=SR, output="sos"), a, axis=0)
    if lp:
        a = sosfilt(butter(2, lp, "lowpass", fs=SR, output="sos"), a, axis=0)
    return a.astype(np.float32)


def env(n, pts):
    """gain envelope from [(t, g), ...] (seconds relative to the cue start)"""
    t = np.arange(n) / SR
    xs, ys = zip(*pts)
    return np.interp(t, xs, ys).astype(np.float32)


# cues: (source, at, offset, length, level dBFS, fade in, fade out, hp, lp, pan -1..1 or (from, to), env pts)
# The level is absolute: each cut is measured first, then set to its RMS level (beds, textures) or, for one-off
# transients (PEAKY), to its peak level. The VO sits at about -18 dBFS RMS.
PEAKY = {"hit", "subdrop", "lowboom", "snort_a", "snort_b", "ratchet", "broadside", "gun_distant", "shell_splash", "shell_hit",
         "explosion", "sink_splash", "sink_blast", "token_wood", "tick", "page_flip", "bell_toll"}
# prettier-ignore
SCENES = {
    1: dict(dur=11.0, vo=(0.0, 11.0), cues=[
        # the live shot (0–2.16): outside, in the blizzard, close to the riders
        ("wind_gusty", 0.0, 18.0, 11.0, -27, 0.05, 0.6, 60, None, 0, [(0, 1.0), (2.1, 1.0), (2.4, 0.6), (5.2, 0.6), (5.8, 1.0), (9.6, 0.85), (10.05, 0.85), (10.3, 0.4), (11, 0.4)]),
        ("trot", 0.0, 4.2, 2.45, -24, 0.02, 0.25, 70, None, (-0.5, 0.6), None),
        ("gallop_sand", 0.0, 45.5, 2.5, -30, 0.02, 0.3, 120, 6000, (0.4, 0.2), None),
        ("snow_steps", 0.0, 3.0, 2.3, -35, 0.02, 0.3, 200, None, -0.2, None),
        ("leather", 0.15, 1.9, 1.7, -33, 0.05, 0.3, 150, None, -0.3, None),
        ("snort_b", 0.55, 0.0, 0.9, -12, 0.01, 0.15, 100, None, -0.35, None),
        ("snort_a", 1.35, 0.75, 0.75, -20, 0.01, 0.15, 150, 7000, 0.45, None),
        # the picture blows apart into snow on "Bharat"
        ("wind_arctic", 1.75, 22.3, 2.6, -22, 0.25, 0.8, 80, None, (-0.7, 0.7), None),
        # on the board: the same riders, smaller and further off (thinner, quieter), stopping dead at the freeze
        ("trot", 2.45, 0.6, 7.65, -36, 0.4, 0.04, 400, 7000, 0.15, None),
        ("gallop_sand", 2.45, 60.0, 7.65, -38, 0.4, 0.04, 500, 5000, -0.1, None),
        # "hamle": the strike
        ("subdrop", 2.69, 0.0, 1.6, -10, 0.01, 0.6, None, 400, 0, None),
        ("hit", 2.14, 0.0, 2.6, -5, 0.01, 0.9, 40, None, (0, 0.4), None),
        # "baais hazaar": the counter rolls
        ("ratchet", 3.36, 23.05, 0.95, -14, 0.01, 0.15, 300, None, 0.2, None),
        ("snort_a", 4.7, 2.75, 0.6, -24, 0.01, 0.15, 300, 6000, -0.1, None),
        # "barf se dhake": the wind rises
        ("wind_arctic", 5.1, 27.0, 3.0, -25, 0.6, 1.0, 100, None, (0.6, -0.4), None),
        # the route and the ruler are drawn
        ("pencil", 6.55, 1.25, 1.25, -30, 0.02, 0.2, 300, None, -0.1, None),
        ("pencil", 7.05, 1.35, 1.45, -34, 0.02, 0.25, 300, None, 0.2, None),
        ("pencil", 7.4, 0.55, 0.75, -32, 0.02, 0.2, 300, None, 0.3, None),
    ]),
    # scene 2 (10.6–20.6); cue times are relative to the scene start
    2: dict(dur=10.0, vo=(10.6, 20.6), cues=[
        # the board whips west, then dives into France
        ("wind_arctic", 0.0, 24.0, 0.8, -27, 0.05, 0.35, 200, None, (0.6, -0.6), None),
        ("wind_arctic", 0.8, 26.0, 1.0, -28, 0.15, 0.4, 150, None, (-0.3, 0.3), None),
        # "Napoleon": the year rolls 1801 → 1812, and we are on the ridge with him
        ("ratchet", 1.11, 23.05, 0.6, -16, 0.01, 0.12, 300, None, 0.0, None),
        ("wind_gusty", 1.0, 30.0, 1.9, -36, 0.25, 0.4, 80, None, 0, None),
        ("army_gear", 1.0, 4.0, 1.7, -39, 0.2, 0.4, 150, 6000, 0.4, None),
        ("steps_loop", 1.0, 6.0, 1.7, -42, 0.2, 0.4, 150, 3000, 0.5, None),
        ("leather", 1.15, 0.5, 1.3, -37, 0.1, 0.3, 150, None, -0.3, None),
        ("snort_b", 1.45, 0.0, 0.9, -18, 0.01, 0.15, 100, None, -0.3, None),
        # "kaanpta": the board trembles
        ("rumble", 3.0, 2.0, 1.5, -21, 0.05, 0.7, None, 220, 0, None),
        ("subdrop", 3.07, 0.0, 1.3, -14, 0.01, 0.6, None, 300, 0, None),
        # "Moscow tak pahuncha": the column marches east
        ("steps_loop", 3.6, 2.0, 3.0, -31, 0.4, 0.5, 120, None, (-0.5, 0.4), None),
        ("steps_loop", 3.75, 11.5, 2.85, -33, 0.4, 0.5, 120, None, (-0.3, 0.6), None),
        ("army_gear", 3.6, 12.0, 3.0, -35, 0.4, 0.5, 150, None, (-0.4, 0.5), None),
        # "jis raat": night falls
        ("crickets", 4.9, 2.0, 3.4, -44, 0.8, 0.8, 2000, None, 0.2, None),
        ("wind_gusty", 4.8, 40.0, 3.3, -37, 0.8, 0.6, 80, 2500, 0, None),
        # "usi raat se": the first fire
        ("fire_ignite", 6.9, 0.0, 1.1, -19, 0.02, 0.5, 80, None, 0.1, None),
        ("fire_low", 7.0, 20.0, 3.0, -33, 0.3, 0.2, 80, None, 0.0, [(0, 0.5), (1.1, 1.0), (3.0, 1.0)]),
        # "Moscow jalne laga": the city burns
        ("fire_big", 8.05, 5.0, 1.95, -24, 0.4, 0.05, 60, None, 0, [(0, 0.6), (0.9, 1.0), (1.95, 1.0)]),
        ("timber_fall", 8.4, 1.6, 1.6, -12, 0.02, 0.4, 80, None, 0.35, None),
        ("debris", 9.2, 0.0, 0.8, -16, 0.01, 0.3, 120, None, -0.4, None),
    ]),
    # scene 3 (20.6–29.05)
    3: dict(dur=8.45, vo=(20.6, 29.05), cues=[
        # burning Moscow carries on from scene 2, then its smoke lifts us back up onto the board
        ("fire_big", 0.0, 6.95, 1.0, -24, 0.0, 0.6, 60, None, 0, None),
        ("wind_arctic", 0.1, 31.0, 1.3, -27, 0.2, 0.5, 120, None, (-0.4, 0.4), None),
        # "sau saal baad": the year rolls 1812 → 1904
        ("ratchet", 0.22, 23.05, 0.85, -15, 0.01, 0.15, 300, None, 0.0, None),
        # "adtees jahaaz": 38 wooden ships set down on the board off Libau, the sea under them
        ("sea_waves", 2.1, 12.0, 1.9, -40, 0.3, 0.5, 150, None, 0, None),
        ("token_wood", 2.24, 0.0, 0.85, -19, 0.0, 0.15, 150, None, -0.25, None),
        ("token_wood", 2.48, 0.08, 0.77, -22, 0.0, 0.15, 150, None, 0.25, None),
        ("token_wood", 2.72, 0.0, 0.6, -25, 0.0, 0.15, 200, None, 0.05, None),
        # "aadhi duniya": the fleet sails with a whistle, the board pulls out, the route is drawn round Africa
        ("whistle", 3.15, 3.0, 1.7, -24, 0.12, 0.6, 60, None, -0.2, None),
        ("wind_arctic", 3.2, 36.0, 1.4, -29, 0.25, 0.5, 150, None, (0.3, -0.3), None),
        ("pencil", 3.3, 0.2, 1.95, -31, 0.05, 0.3, 300, None, (-0.5, 0.5), None),
        ("sea_waves", 3.3, 40.0, 2.3, -39, 0.4, 0.4, 150, 5000, 0, None),
        # "ek ladaai": the dive into the strait, the Japanese guns flash, the gun smoke takes us into the battle
        ("wind_arctic", 4.95, 41.0, 0.9, -27, 0.1, 0.3, 150, None, (-0.3, 0.3), None),
        ("token_wood", 5.0, 0.1, 0.6, -27, 0.0, 0.15, 200, None, 0.1, None),
        ("gun_distant", 5.25, 0.0, 1.6, -17, 0.0, 0.5, 60, None, 0.45, None),
        ("broadside", 5.42, 0.0, 2.2, -14, 0.0, 0.8, 40, None, 0.3, None),
        ("shell_splash", 5.7, 0.0, 1.6, -19, 0.0, 0.5, 80, None, -0.35, None),
        ("fire_big", 5.55, 12.0, 1.45, -29, 0.2, 0.25, 60, None, 0, None),
        ("sea_waves", 5.55, 60.0, 1.45, -31, 0.15, 0.25, 80, None, 0, None),
        ("explosion", 5.98, 0.68, 1.6, -11, 0.0, 0.6, 30, None, 0.0, None),
        ("shell_hit", 6.25, 0.0, 1.2, -20, 0.0, 0.4, 80, None, 0.35, None),
        # black smoke back out onto the board
        ("wind_arctic", 6.6, 45.0, 1.2, -28, 0.2, 0.5, 100, 4000, (0.4, -0.4), None),
        # "waapas pahunche": 35 ships go under, the counter runs down to 3
        ("sink_splash", 7.02, 0.0, 1.2, -21, 0.0, 0.4, 120, None, -0.3, None),
        ("bubbles", 7.05, 0.5, 1.35, -28, 0.1, 0.5, 150, None, 0.1, None),
        ("sink_splash", 7.3, 0.85, 0.9, -24, 0.0, 0.3, 150, None, 0.35, None),
        ("sink_blast", 7.08, 0.0, 1.4, -24, 0.0, 0.6, None, 500, 0, None),
        ("ratchet", 7.05, 23.05, 0.95, -18, 0.01, 0.15, 300, None, 0.0, None),
        # "sirf teen": three ships steam on north to Vladivostok
        ("whistle", 7.55, 12.0, 0.9, -32, 0.15, 0.4, 150, None, 0.3, None),
    ]),
    # scene 4 (29.05–36.16)
    86: dict(dur=10.49, vo=(1730.2, 1740.69), cues=[
        # what came next: another story
        ("cloth_whoosh", 1.20, 0.2, 1.0, -35, 0.05, 0.5, 300, None, (-0.2, 0.2), None),
        ("page_flip", 3.70, 0.0, 0.6, -33, 0.0, 0.3, 300, None, 0.0, None),
        # the three reasons; your pick
        ("page_flip", 4.85, 0.0, 0.5, -33, 0.0, 0.3, 300, None, -0.4, None),
        ("page_flip", 5.00, 0.2, 0.5, -33, 0.0, 0.3, 300, None, 0.0, None),
        ("page_flip", 5.15, 0.4, 0.5, -33, 0.0, 0.3, 300, None, 0.4, None),
        ("tick", 7.72, 0.0, 0.3, -30, 0.0, 0.2, 300, None, -0.4, None),
        ("tick", 8.30, 0.0, 0.3, -30, 0.0, 0.2, 300, None, 0.0, None),
        ("tick", 9.04, 0.0, 0.3, -30, 0.0, 0.2, 300, None, 0.4, None),
        # typing the comment
        ("tick", 9.70, 0.0, 0.2, -38, 0.0, 0.1, 1500, None, 0.0, None),
        ("tick", 9.82, 0.0, 0.2, -38, 0.0, 0.1, 1500, None, 0.0, None),
        ("tick", 9.95, 0.0, 0.2, -38, 0.0, 0.1, 1500, None, 0.0, None),
        ("tick", 10.06, 0.0, 0.2, -38, 0.0, 0.1, 1500, None, 0.0, None),
        # loop: the steppe wind of scene 1 comes in
        ("wind_arctic", 10.00, 0.0, 0.49, -34, 0.45, 0.0, 150, None, (0.0, 0.0), None),
    ]),
    85: dict(dur=13.2, vo=(1717.0, 1730.2), cues=[
        # one last thing; the prize fills gold, then drains
        ("token_wood", 0.70, 0.0, 0.4, -32, 0.0, 0.2, 200, None, 0.0, None),
        ("cloth_whoosh", 0.90, 0.2, 1.2, -34, 0.05, 0.6, 250, None, (0.3, -0.3), None),
        ("coins", 2.45, 0.0, 0.8, -36, 0.0, 0.4, 300, None, -0.1, None),
        ("hammer_wood", 4.45, 0.0, 0.5, -28, 0.0, 0.3, 200, None, 0.0, None),
        # the 1915 agreement comes back, stamped
        ("page_flip", 5.05, 0.0, 0.6, -32, 0.0, 0.3, 300, None, 0.4, None),
        ("hammer_wood", 5.95, 0.0, 0.5, -29, 0.0, 0.3, 200, None, 0.4, None),
        # the search for the sea; the southern sea road, cut
        ("sea_waves", 7.50, 0.5, 2.8, -37, 0.4, 0.9, 150, None, (-0.2, 0.2), None),
        ("cloth_whoosh", 7.60, 0.2, 1.0, -35, 0.05, 0.5, 300, None, (0.0, 0.3), None),
        ("pencil", 10.05, 0.0, 1.2, -36, 0.1, 0.5, 400, None, (0.0, -0.4), None),
        ("hit", 11.95, 0.0, 0.3, -30, 0.0, 0.2, 200, None, -0.2, None),
        ("chain", 12.00, 0.0, 0.8, -36, 0.0, 0.4, 250, None, -0.2, None),
        # it was over
        ("lowboom", 12.30, 0.0, 0.9, -33, 0.0, 0.5, 30, None, 0.0, None),
    ]),
    84: dict(dur=17.36, vo=(1699.64, 1717.0), cues=[
        # reason 3; the empire and its thin rails
        ("page_flip", 0.05, 0.0, 0.6, -32, 0.0, 0.3, 300, None, -0.4, None),
        ("cloth_whoosh", 1.25, 0.2, 1.3, -33, 0.05, 0.6, 250, None, (-0.3, 0.3), None),
        ("tick", 1.95, 0.0, 0.3, -32, 0.0, 0.2, 300, None, 0.0, None),
        # grain stops short of the cities
        ("grain_sack", 4.50, 0.0, 1.0, -31, 0.0, 0.5, 150, None, 0.2, None),
        ("train_brake", 5.55, 0.0, 1.3, -34, 0.05, 0.6, 150, None, 0.1, None),
        ("hit", 5.70, 0.0, 0.3, -32, 0.0, 0.2, 200, None, 0.0, None),
        # the Allies' arms stop at the closed Straits
        ("sea_waves", 6.20, 1.0, 2.6, -38, 0.4, 0.8, 150, None, (-0.4, 0.0), None),
        ("hit", 7.30, 0.0, 0.3, -30, 0.0, 0.2, 200, None, -0.1, None),
        ("chain", 7.40, 0.0, 0.9, -35, 0.0, 0.4, 250, None, -0.1, None),
        # the three weaknesses become the biggest
        ("cloth_whoosh", 10.60, 0.2, 0.9, -34, 0.05, 0.4, 300, None, (0.3, 0.0), None),
        ("hammer_wood", 11.43, 0.0, 0.5, -28, 0.0, 0.3, 200, None, 0.0, None),
        ("lowboom", 11.50, 0.0, 0.9, -34, 0.0, 0.5, 30, None, 0.0, None),
        # which one? historians argue
        ("page_flip", 13.10, 0.0, 0.5, -33, 0.0, 0.3, 300, None, -0.4, None),
        ("page_flip", 13.25, 0.2, 0.5, -33, 0.0, 0.3, 300, None, 0.0, None),
        ("page_flip", 13.40, 0.4, 0.5, -33, 0.0, 0.3, 300, None, 0.4, None),
        ("tick", 14.18, 0.0, 0.3, -32, 0.0, 0.2, 300, None, 0.0, None),
        ("crowd_murmur", 15.30, 2.0, 2.06, -41, 0.4, 0.5, 250, 5000, (-0.3, 0.3), None),
    ]),
    83: dict(dur=13.35, vo=(1686.29, 1699.64), cues=[
        # reason 2: one man; the threads run into him
        ("cloth_whoosh", 0.05, 0.2, 1.3, -32, 0.05, 0.6, 250, None, (0.3, -0.3), None),
        ("token_wood", 0.20, 0.0, 0.4, -32, 0.0, 0.2, 200, None, -0.4, None),
        ("pencil", 1.20, 0.0, 1.2, -36, 0.1, 0.5, 400, None, (-0.4, 0.4), None),
        ("leather", 2.25, 0.0, 0.6, -33, 0.0, 0.3, 200, None, 0.4, None),
        # the Duma; the paper goes up; the Tsar's final word
        ("page_flip", 3.50, 0.0, 0.6, -32, 0.0, 0.3, 300, None, -0.1, None),
        ("cloth_whoosh", 7.15, 0.0, 0.8, -35, 0.05, 0.4, 300, None, (-0.1, 0.3), None),
        ("hammer_wood", 8.30, 0.0, 0.5, -29, 0.0, 0.3, 200, None, 0.3, None),
        # every defeat runs into him
        ("gun_distant", 10.40, 0.0, 1.4, -33, 0.0, 0.7, 120, None, -0.4, None),
        ("hit", 10.45, 0.0, 0.3, -32, 0.0, 0.2, 200, None, -0.4, None),
        ("hit", 10.59, 0.1, 0.3, -32, 0.0, 0.2, 200, None, -0.3, None),
        ("hit", 10.73, 0.0, 0.3, -32, 0.0, 0.2, 200, None, -0.2, None),
        ("hit", 10.87, 0.1, 0.3, -32, 0.0, 0.2, 200, None, -0.3, None),
        ("hit", 11.01, 0.0, 0.3, -32, 0.0, 0.2, 200, None, -0.4, None),
        ("hammer_wood", 12.36, 0.0, 0.5, -29, 0.0, 0.3, 200, None, 0.4, None),
        ("lowboom", 12.45, 0.0, 0.9, -34, 0.0, 0.5, 30, None, 0.0, None),
    ]),
    82: dict(dur=15.09, vo=(1671.2, 1686.29), cues=[
        # question 3; reason 1
        ("page_flip", 0.05, 0.0, 0.6, -32, 0.0, 0.3, 300, None, 0.0, None),
        ("cloth_whoosh", 0.30, 0.2, 1.3, -32, 0.05, 0.6, 250, None, (0.3, -0.3), None),
        ("token_wood", 2.40, 0.0, 0.4, -32, 0.0, 0.2, 200, None, -0.4, None),
        # the four defeats
        ("gun_distant", 5.85, 0.0, 1.0, -33, 0.0, 0.5, 120, None, -0.3, None),
        ("hit", 5.95, 0.0, 0.3, -30, 0.0, 0.2, 200, None, -0.3, None),
        ("shell_hit", 7.00, 0.0, 0.8, -33, 0.0, 0.4, 120, None, -0.2, None),
        ("hit", 7.10, 0.0, 0.3, -30, 0.0, 0.2, 200, None, -0.2, None),
        ("broadside", 7.85, 0.0, 1.0, -34, 0.0, 0.5, 100, None, 0.5, None),
        ("hit", 7.95, 0.0, 0.3, -30, 0.0, 0.2, 200, None, 0.5, None),
        ("hit", 10.40, 0.0, 0.3, -30, 0.0, 0.2, 200, None, -0.2, None),
        # reforms, each after its defeat; "not before"
        ("pencil", 12.85, 0.0, 0.4, -34, 0.02, 0.2, 400, None, -0.5, None),
        ("pencil", 13.07, 0.3, 0.4, -34, 0.02, 0.2, 400, None, 0.2, None),
        ("pencil", 13.29, 0.6, 0.4, -34, 0.02, 0.2, 400, None, 0.5, None),
        ("hammer_wood", 14.12, 0.0, 0.5, -29, 0.0, 0.3, 200, None, 0.4, None),
    ]),
    81: dict(dur=20.24, vo=(1650.96, 1671.2), cues=[
        # question 2; the neighbours
        ("page_flip", 0.00, 0.0, 0.6, -32, 0.0, 0.3, 300, None, 0.0, None),
        ("cloth_whoosh", 1.60, 0.2, 1.3, -32, 0.05, 0.6, 250, None, (0.3, -0.3), None),
        ("token_wood", 2.95, 0.0, 0.4, -34, 0.0, 0.2, 200, None, -0.4, None),
        ("token_wood", 3.15, 0.1, 0.4, -34, 0.0, 0.2, 200, None, -0.2, None),
        ("token_wood", 3.35, 0.0, 0.4, -34, 0.0, 0.2, 200, None, 0.0, None),
        ("token_wood", 3.55, 0.1, 0.4, -34, 0.0, 0.2, 200, None, 0.4, None),
        # Poltava: Sweden broken
        ("cloth_whoosh", 5.10, 0.0, 0.9, -33, 0.05, 0.4, 250, None, -0.3, None),
        ("gun_distant", 6.10, 0.0, 1.4, -32, 0.0, 0.7, 120, None, -0.2, None),
        ("hit", 6.90, 0.0, 0.3, -30, 0.0, 0.2, 200, None, 0.0, None),
        # Chesma: the Ottoman fleet burns
        ("broadside", 7.75, 0.0, 1.2, -34, 0.0, 0.6, 100, None, 0.2, None),
        ("fire_ignite", 8.50, 0.0, 1.0, -31, 0.0, 0.4, 150, None, 0.0, None),
        ("fire_low", 8.80, 0.0, 1.6, -35, 0.2, 0.6, 150, None, 0.0, None),
        # China worn down; Poland falls apart
        ("cloth_whoosh", 8.85, 0.2, 1.2, -33, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("cloth_whoosh", 11.30, 0.2, 1.2, -33, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("paper_rip", 12.60, 0.0, 0.9, -31, 0.0, 0.4, 200, None, 0.0, None),
        # the army and navy learn from Europe
        ("army_gear", 13.95, 0.0, 1.2, -33, 0.05, 0.5, 150, None, -0.2, None),
        ("sea_waves", 14.60, 3.0, 2.0, -35, 0.4, 0.6, 200, 6000, 0.3, None),
        ("pencil", 15.40, 0.0, 0.8, -35, 0.05, 0.3, 400, None, 0.0, None),
        # 1812: Russia holds
        ("cloth_whoosh", 16.30, 0.2, 1.3, -31, 0.05, 0.6, 250, None, (-0.3, 0.3), None),
        ("snow_steps", 17.20, 0.0, 2.2, -36, 0.4, 0.6, 150, None, (-0.3, 0.3), None),
        ("hammer_wood", 19.55, 0.0, 0.5, -29, 0.0, 0.3, 200, None, 0.2, None),
    ]),
    80: dict(dur=18.51, vo=(1632.45, 1650.96), cues=[
        # three questions become three answers
        ("cloth_whoosh", 0.10, 0.2, 1.3, -31, 0.05, 0.6, 250, None, (0.3, -0.3), None),
        ("hit", 1.05, 0.0, 0.4, -30, 0.0, 0.2, 120, None, 0.0, None),
        ("pencil", 1.95, 0.6, 0.45, -32, 0.02, 0.2, 400, None, 0.0, None),
        ("token_wood", 2.40, 0.0, 0.4, -32, 0.0, 0.2, 200, None, 0.2, None),
        # question 1 on its card; three directions out of Moscow
        ("page_flip", 2.40, 0.0, 0.6, -33, 0.0, 0.3, 300, None, -0.4, None),
        ("cloth_whoosh", 4.30, 0.2, 1.2, -33, 0.1, 0.6, 250, None, (-0.3, 0.3), None),
        ("token_wood", 5.55, 0.0, 0.4, -33, 0.0, 0.2, 200, None, -0.3, None),
        # north and south: the seas
        ("sea_waves", 6.70, 2.0, 2.6, -34, 0.4, 0.8, 200, 6000, (-0.3, 0.0), None),
        ("cloth_whoosh", 6.65, 0.0, 0.8, -34, 0.05, 0.4, 250, None, 0.0, None),
        ("cloth_whoosh", 7.65, 0.1, 0.8, -34, 0.05, 0.4, 250, None, 0.0, None),
        # west: Europe
        ("cloth_whoosh", 9.65, 0.0, 0.9, -33, 0.05, 0.4, 250, None, -0.4, None),
        ("steps_loop", 10.60, 0.0, 2.2, -37, 0.4, 0.6, 120, None, -0.4, None),
        # east: Siberia, the steppe, the Pacific
        ("cloth_whoosh", 13.25, 0.2, 1.3, -31, 0.05, 0.6, 250, None, (-0.4, 0.4), None),
        ("wind_arctic", 13.70, 2.0, 2.8, -36, 0.5, 0.8, 200, 5000, (-0.2, 0.4), None),
        ("gallop_sand", 15.50, 0.0, 1.6, -37, 0.3, 0.6, 150, None, 0.1, None),
        ("sea_waves", 16.80, 6.0, 1.7, -33, 0.3, 0.6, 200, 6000, 0.5, None),
    ]),
    79: dict(dur=17.78, vo=(1614.67, 1632.45), cues=[
        # "and that was it"; back to Moscow, 1613
        ("subdrop", 0.45, 0.0, 1.4, -34, 0.0, 0.8, 25, None, 0.0, None),
        ("cloth_whoosh", 0.95, 0.2, 1.3, -31, 0.05, 0.6, 250, None, (0.3, -0.3), None),
        ("hit", 2.12, 0.0, 0.3, -31, 0.0, 0.2, 200, None, -0.3, None),
        ("leather", 2.35, 0.0, 0.6, -35, 0.0, 0.3, 200, None, 0.3, None),
        # 300 years: the bar fills; 8 days on the flip clock; over
        ("cloth_whoosh", 5.55, 0.2, 1.3, -31, 0.05, 0.6, 250, None, (-0.3, 0.3), None),
        ("ratchet", 6.15, 0.0, 1.1, -35, 0.05, 0.4, 300, None, 0.0, None),
        ("token_wood", 7.35, 0.0, 0.4, -32, 0.0, 0.2, 200, None, 0.4, None),
        ("tick", 7.62, 0.0, 0.15, -33, 0.0, 0.08, 300, None, 0.4, None),
        ("tick", 7.71, 0.0, 0.15, -33, 0.0, 0.08, 300, None, 0.4, None),
        ("tick", 7.79, 0.0, 0.15, -33, 0.0, 0.08, 300, None, 0.4, None),
        ("tick", 7.88, 0.0, 0.15, -33, 0.0, 0.08, 300, None, 0.4, None),
        ("tick", 7.96, 0.0, 0.15, -33, 0.0, 0.08, 300, None, 0.4, None),
        ("tick", 8.04, 0.0, 0.15, -33, 0.0, 0.08, 300, None, 0.4, None),
        ("tick", 8.13, 0.0, 0.15, -33, 0.0, 0.08, 300, None, 0.4, None),
        ("hammer_wood", 8.70, 0.0, 0.5, -29, 0.0, 0.3, 200, None, -0.2, None),
        ("lowboom", 8.80, 0.0, 1.2, -34, 0.0, 0.6, 30, None, 0.0, None),
        # the empty throne again
        ("cloth_whoosh", 9.55, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.0, None),
        ("wind_arctic", 9.75, 4.0, 2.2, -41, 0.5, 0.7, 200, 3000, 0.0, None),
        ("cloth_whoosh", 11.85, 0.0, 0.9, -33, 0.05, 0.4, 250, None, 0.0, None),
        # the February Revolution; two calendars
        ("hit", 13.00, 0.0, 0.4, -30, 0.0, 0.2, 120, None, 0.0, None),
        ("page_flip", 15.00, 0.0, 0.6, -31, 0.0, 0.3, 300, None, -0.3, None),
        ("page_flip", 15.65, 0.2, 0.6, -32, 0.0, 0.3, 300, None, 0.3, None),
        ("token_wood", 16.35, 0.0, 0.4, -33, 0.0, 0.2, 200, None, 0.0, None),
    ]),
    78: dict(dur=8.25, vo=(1606.42, 1614.67), cues=[
        # the carriage: the abdication paper, two ticks, the signature
        ("cloth_whoosh", 0.02, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.0, None),
        ("clock_loop", 0.30, 0.0, 3.3, -38, 0.4, 0.5, 300, None, 0.3, None),
        ("page_flip", 0.40, 0.0, 0.6, -31, 0.0, 0.3, 300, None, -0.3, None),
        ("pencil", 0.52, 0.0, 0.35, -32, 0.02, 0.15, 400, None, -0.3, None),
        ("pencil", 1.43, 0.3, 0.35, -32, 0.02, 0.15, 400, None, -0.3, None),
        ("pencil", 2.33, 0.6, 0.95, -30, 0.05, 0.3, 400, None, -0.2, None),
        ("cloth_whoosh", 3.35, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.0, None),
        # the crown goes to Michael
        ("token_wood", 3.62, 0.0, 0.4, -32, 0.0, 0.2, 200, None, -0.3, None),
        ("cloth_whoosh", 3.80, 0.2, 1.3, -33, 0.1, 0.6, 250, None, (-0.3, 0.3), None),
        ("leather", 4.20, 0.0, 0.6, -35, 0.0, 0.3, 200, None, 0.3, None),
        # the next day: refused
        ("token_wood", 5.55, 0.0, 0.4, -32, 0.0, 0.2, 200, None, 0.4, None),
        ("hammer_wood", 7.40, 0.0, 0.5, -29, 0.0, 0.3, 200, None, 0.0, None),
        ("lowboom", 7.75, 0.0, 0.5, -34, 0.0, 0.3, 30, None, 0.0, None),
    ]),
    77: dict(dur=30.98, vo=(1575.44, 1606.42), cues=[
        # 12 March; the crown cracks
        ("cloth_whoosh", 0.05, 0.2, 1.3, -31, 0.05, 0.6, 250, None, (0.3, -0.3), None),
        ("token_wood", 0.25, 0.0, 0.4, -32, 0.0, 0.2, 200, None, -0.3, None),
        ("hit", 2.90, 0.0, 0.3, -33, 0.0, 0.2, 200, None, 0.3, None),
        ("debris", 4.15, 0.0, 0.7, -33, 0.0, 0.4, 400, 7000, 0.3, None),
        # soldiers face the crowd, turn and join it; the march
        ("crowd_murmur", 5.40, 2.0, 5.9, -33, 0.6, 0.6, 200, 6000, (-0.3, 0.3), None),
        ("snow_steps", 5.60, 0.0, 3.0, -36, 0.4, 0.6, 150, None, 0.2, None),
        ("army_gear", 7.95, 0.0, 1.0, -31, 0.05, 0.5, 150, None, 0.2, None),
        ("cloth_whoosh", 8.45, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.0, None),
        ("steps_loop", 8.66, 0.0, 2.6, -32, 0.3, 0.5, 120, None, (-0.3, 0.3), None),
        ("crowd_murmur", 8.66, 8.0, 2.8, -28, 0.3, 0.6, 200, None, (-0.3, 0.3), None),
        ("cloth_whoosh", 10.95, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.0, None),
        # the Duma's committee; the seal of power
        ("page_flip", 12.15, 0.0, 0.7, -31, 0.0, 0.3, 300, None, 0.3, None),
        ("token_wood", 13.85, 0.0, 0.4, -32, 0.0, 0.2, 200, None, -0.2, None),
        ("coin_pouch", 14.85, 0.0, 0.6, -33, 0.0, 0.3, 200, None, 0.3, None),
        # out to the railways: the train leaves, stops, turns back
        ("cloth_whoosh", 15.55, 0.2, 1.3, -30, 0.05, 0.6, 250, None, (0.3, -0.3), None),
        ("whistle", 16.55, 12.0, 0.9, -34, 0.15, 0.4, 150, None, -0.2, None),
        ("train_brake", 18.90, 3.0, 1.8, -32, 0.2, 0.5, 100, None, 0.2, None),
        ("cloth_whoosh", 19.85, 0.0, 0.5, -35, 0.02, 0.3, 300, None, 0.3, None),
        ("cloth_whoosh", 20.05, 0.0, 0.5, -35, 0.02, 0.3, 300, None, 0.0, None),
        ("cloth_whoosh", 20.25, 0.0, 0.5, -35, 0.02, 0.3, 300, None, -0.3, None),
        ("hit", 20.68, 0.0, 0.3, -30, 0.0, 0.2, 200, None, 0.2, None),
        ("whistle", 21.65, 12.0, 0.9, -35, 0.15, 0.4, 150, None, -0.2, None),
        # the royal train at night at Pskov
        ("cloth_whoosh", 22.70, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.0, None),
        ("wind_arctic", 22.90, 1.0, 2.7, -35, 0.4, 0.6, 200, 5000, 0.0, None),
        ("train_brake", 22.95, 4.0, 2.4, -37, 0.4, 0.6, 100, None, (-0.2, 0.2), None),
        # inside the carriage: the front commanders' telegrams
        ("cloth_whoosh", 25.45, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.0, None),
        ("clock_loop", 25.75, 0.0, 3.1, -38, 0.4, 0.5, 300, None, 0.3, None),
        ("page_flip", 26.13, 0.0, 0.5, -32, 0.0, 0.2, 300, None, -0.3, None),
        ("page_flip", 26.35, 0.1, 0.5, -33, 0.0, 0.2, 300, None, -0.1, None),
        ("page_flip", 26.57, 0.2, 0.5, -33, 0.0, 0.2, 300, None, 0.1, None),
        ("page_flip", 26.79, 0.0, 0.5, -34, 0.0, 0.2, 300, None, 0.3, None),
        ("hit", 27.40, 0.0, 0.4, -29, 0.0, 0.2, 120, None, 0.0, None),
        # 15 March
        ("cloth_whoosh", 28.85, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.0, None),
        ("token_wood", 29.10, 0.0, 0.4, -31, 0.0, 0.2, 200, None, -0.3, None),
        ("lowboom", 29.20, 0.0, 1.8, -34, 0.0, 0.8, 30, None, 0.0, None),
    ]),
    76: dict(dur=24.08, vo=(1551.36, 1575.44), cues=[
        # Petrograd; the bread queue pops up out of the street
        ("wind_arctic", 0.00, 1.0, 2.4, -37, 0.4, 0.8, 200, 5000, 0.0, None),
        ("cloth_whoosh", 2.20, 0.0, 1.0, -30, 0.05, 0.4, 250, None, 0.0, None),
        ("snow_steps", 2.50, 0.0, 4.2, -34, 0.4, 0.8, 150, None, (-0.2, 0.2), None),
        ("crowd_murmur", 2.50, 1.0, 4.4, -33, 0.5, 0.9, 200, 6000, (-0.3, 0.3), None),
        ("cloth_whoosh", 6.75, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.0, None),
        # the placard: bread
        ("hammer_wood", 7.25, 0.0, 0.5, -33, 0.0, 0.3, 200, None, 0.0, None),
        ("hit", 8.66, 0.0, 0.3, -31, 0.0, 0.2, 200, None, 0.0, None),
        # day 1, 2, 3: the streets fill, the factories stop
        ("token_wood", 10.15, 0.0, 0.4, -33, 0.0, 0.2, 200, None, 0.4, None),
        ("steps_loop", 10.10, 0.0, 7.6, -34, 1.0, 1.0, 120, None, (-0.3, 0.3), None),
        ("crowd_murmur", 10.80, 6.0, 7.4, -31, 1.5, 1.0, 200, None, (-0.3, 0.3), None),
        ("token_wood", 10.97, 0.0, 0.4, -33, 0.0, 0.2, 200, None, 0.4, None),
        ("token_wood", 14.28, 0.0, 0.4, -33, 0.0, 0.2, 200, None, 0.4, None),
        ("machine_stop", 15.20, 152.0, 3.0, -31, 0.3, 0.6, 80, None, 0.0, None),
        ("hit", 16.77, 0.0, 0.3, -31, 0.0, 0.2, 200, None, 0.3, None),
        # out to Mogilev; the telegram
        ("cloth_whoosh", 17.70, 0.2, 1.3, -30, 0.05, 0.6, 250, None, (0.3, -0.3), None),
        ("leather", 18.10, 0.0, 0.6, -34, 0.0, 0.3, 200, None, -0.2, None),
        ("pencil", 20.40, 0.0, 1.2, -34, 0.05, 0.4, 400, None, (-0.2, 0.2), None),
        ("page_flip", 21.10, 0.0, 0.7, -31, 0.0, 0.3, 300, None, 0.3, None),
        ("hit", 23.10, 0.0, 0.4, -28, 0.0, 0.2, 120, None, 0.3, None),
    ]),
    75: dict(dur=22.12, vo=(1529.24, 1551.36), cues=[
        # down into Petrograd; the Duma's road to the Tsar
        ("cloth_whoosh", 0.10, 0.2, 1.3, -30, 0.05, 0.6, 250, None, (0.3, -0.3), None),
        ("snow_steps", 0.30, 0.0, 1.8, -37, 0.3, 0.6, 150, None, 0.0, None),
        ("leather", 0.75, 0.0, 0.6, -34, 0.0, 0.3, 200, None, 0.4, None),
        # the demand on paper, refused, torn
        ("page_flip", 1.95, 0.0, 0.8, -30, 0.0, 0.4, 300, None, -0.4, None),
        ("pencil", 4.60, 0.0, 0.8, -34, 0.05, 0.3, 400, None, -0.4, None),
        ("hit", 6.62, 0.0, 0.4, -27, 0.0, 0.2, 120, None, -0.3, None),
        ("paper_rip", 6.96, 0.0, 0.8, -30, 0.0, 0.4, 200, None, -0.3, None),
        # the court's standing drains
        ("cloth_whoosh", 7.80, 0.0, 0.8, -34, 0.05, 0.3, 250, None, -0.3, None),
        ("ratchet", 8.98, 0.0, 1.2, -36, 0.1, 0.5, 300, None, -0.3, None),
        ("lowboom", 9.60, 0.0, 1.2, -33, 0.0, 0.6, 40, None, 0.0, None),
        # December 1916: the Moika, Rasputin
        ("cloth_whoosh", 10.30, 0.2, 1.2, -30, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("wind_arctic", 10.60, 2.0, 4.6, -38, 0.8, 1.0, 200, 5000, 0.0, None),
        ("leather", 14.25, 0.0, 0.6, -34, 0.0, 0.3, 200, None, 0.3, None),
        ("gun_distant", 15.40, 0.0, 1.4, -29, 0.0, 0.6, 80, None, 0.3, None),
        ("hit", 15.45, 0.0, 0.4, -29, 0.0, 0.2, 120, None, 0.3, None),
        # night; one spark
        ("fire_ignite", 18.20, 0.0, 1.6, -30, 0.0, 0.6, 150, None, 0.0, None),
        ("fire_low", 18.80, 1.0, 3.3, -37, 0.4, 0.8, 150, None, 0.0, None),
        # 8 March 1917
        ("hit", 19.50, 0.0, 0.4, -28, 0.0, 0.2, 120, None, 0.0, None),
        ("crowd_murmur", 20.30, 0.0, 1.82, -35, 0.6, 0.5, 200, None, (-0.3, 0.3), None),
    ]),
    74: dict(dur=23.51, vo=(1505.73, 1529.24), cues=[
        # out of the dark onto Russia; a second fight at home
        ("cloth_whoosh", 0.20, 0.2, 1.2, -31, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("crowd_murmur", 1.70, 2.0, 2.6, -37, 0.5, 0.8, 200, 5000, 0.2, None),
        # Petrograd prints money
        ("cloth_whoosh", 3.10, 0.0, 1.0, -32, 0.05, 0.4, 250, None, -0.2, None),
        ("page_flip", 5.02, 0.0, 0.35, -37, 0.0, 0.2, 400, None, 0.05, None),
        ("page_flip", 5.38, 0.0, 0.35, -37, 0.0, 0.2, 400, None, 0.20, None),
        ("page_flip", 5.74, 0.0, 0.35, -37, 0.0, 0.2, 400, None, 0.35, None),
        ("page_flip", 6.10, 0.0, 0.35, -37, 0.0, 0.2, 400, None, 0.05, None),
        ("page_flip", 6.46, 0.0, 0.35, -37, 0.0, 0.2, 400, None, 0.20, None),
        ("page_flip", 6.82, 0.0, 0.35, -37, 0.0, 0.2, 400, None, 0.35, None),
        ("page_flip", 7.18, 0.0, 0.35, -37, 0.0, 0.2, 400, None, 0.05, None),
        ("page_flip", 7.54, 0.0, 0.35, -37, 0.0, 0.2, 400, None, 0.20, None),
        ("coin_pouch", 5.60, 0.0, 0.8, -35, 0.0, 0.4, 200, None, 0.2, None),
        # prices x4
        ("tick", 8.51, 0.0, 0.3, -34, 0.0, 0.1, 400, None, 0.0, None),
        ("ratchet", 8.55, 0.0, 1.1, -35, 0.0, 0.4, 300, None, 0.4, None),
        ("hit", 9.70, 0.0, 0.3, -31, 0.0, 0.2, 200, None, 0.4, None),
        # the farmland: worthless money, an empty market
        ("cloth_whoosh", 10.20, 0.2, 1.2, -31, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("paper_rip", 12.40, 0.0, 0.6, -36, 0.0, 0.3, 300, None, 0.4, None),
        ("token_wood", 14.42, 0.0, 0.4, -34, 0.0, 0.2, 200, None, 0.4, None),
        ("wind_gusty", 14.60, 1.0, 2.0, -38, 0.5, 0.8, 200, 4000, 0.3, None),
        # the grain carts stop
        ("grain_sack", 16.60, 0.0, 1.0, -32, 0.0, 0.4, 150, None, 0.0, None),
        ("hit", 18.31, 0.0, 0.4, -28, 0.0, 0.2, 120, None, 0.0, None),
        # grain routes break off before the cities
        ("pencil", 20.60, 0.0, 1.4, -33, 0.05, 0.4, 400, None, (-0.2, 0.3), None),
        ("hit", 21.92, 0.0, 0.25, -36, 0.0, 0.15, 300, 3000, -0.3, None),
        ("hit", 22.02, 0.0, 0.25, -36, 0.0, 0.15, 300, 3000, 0.0, None),
        ("hit", 22.12, 0.0, 0.25, -36, 0.0, 0.15, 300, 3000, 0.3, None),
        ("lowboom", 22.10, 0.0, 1.4, -32, 0.0, 0.7, 40, None, 0.0, None),
    ]),
    73: dict(dur=15.86, vo=(1489.87, 1505.73), cues=[
        # south to Galicia; Brusilov
        ("cloth_whoosh", 0.10, 0.2, 1.1, -31, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("leather", 0.40, 0.0, 0.6, -34, 0.0, 0.3, 200, None, 0.3, None),
        # the offensive pushes west
        ("army_gear", 1.44, 0.0, 2.0, -32, 0.2, 0.7, 150, None, (0.3, -0.3), None),
        ("gun_distant", 1.50, 0.0, 1.8, -30, 0.0, 0.8, 80, None, -0.2, None),
        ("gun_distant", 2.30, 0.0, 1.8, -32, 0.0, 0.8, 80, None, -0.4, None),
        ("hit", 2.55, 0.0, 0.4, -28, 0.0, 0.2, 120, None, -0.3, None),
        # one win, the whole front
        ("token_wood", 4.45, 0.0, 0.4, -33, 0.0, 0.2, 200, None, -0.2, None),
        ("cloth_whoosh", 5.30, 0.0, 1.0, -31, 0.05, 0.4, 250, None, (0.0, 0.3), None),
        # the dead
        ("subdrop", 6.90, 0.0, 2.0, -31, 0.0, 1.0, 30, None, 0.0, None),
        ("tick", 8.60, 0.0, 0.25, -38, 0.0, 0.1, 400, None, 0.0, None),
        ("tick", 8.80, 0.0, 0.25, -38, 0.0, 0.1, 400, None, 0.0, None),
        ("tick", 9.00, 0.0, 0.25, -38, 0.0, 0.1, 400, None, 0.0, None),
        ("tick", 9.20, 0.0, 0.25, -38, 0.0, 0.1, 400, None, 0.0, None),
        ("tick", 9.40, 0.0, 0.25, -38, 0.0, 0.1, 400, None, 0.0, None),
        ("tick", 9.60, 0.0, 0.25, -38, 0.0, 0.1, 400, None, 0.0, None),
        ("tick", 9.80, 0.0, 0.25, -38, 0.0, 0.1, 400, None, 0.0, None),
        ("tick", 10.00, 0.0, 0.25, -38, 0.0, 0.1, 400, None, 0.0, None),
        ("hit", 10.85, 0.0, 0.3, -34, 0.0, 0.2, 200, None, 0.0, None),
        ("token_wood", 12.90, 0.0, 0.4, -33, 0.0, 0.2, 200, None, -0.3, None),
        ("token_wood", 13.75, 0.0, 0.4, -33, 0.0, 0.2, 200, None, 0.3, None),
        ("lowboom", 14.69, 0.0, 1.17, -31, 0.0, 0.6, 40, None, 0.0, None),
    ]),
    72: dict(dur=25.83, vo=(1464.04, 1489.87), cues=[
        # up to the Eastern Front, down into the trenches
        ("cloth_whoosh", 0.10, 0.2, 1.1, -30, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("rumble", 0.80, 0.0, 4.9, -35, 0.4, 0.8, 40, 2000, 0.0, None),
        ("gun_distant", 1.30, 0.0, 1.8, -31, 0.0, 0.8, 80, None, -0.3, None),
        ("shell_hit", 2.40, 0.0, 1.6, -29, 0.0, 0.8, 60, None, 0.2, None),
        ("shell_hit", 4.40, 0.0, 1.6, -30, 0.0, 0.8, 60, None, -0.2, None),
        # shells and rifles run short
        ("ratchet", 4.00, 0.0, 0.6, -36, 0.0, 0.3, 300, None, 0.4, None),
        ("ratchet", 5.65, 0.0, 0.6, -36, 0.0, 0.3, 300, None, 0.4, None),
        ("cloth_whoosh", 5.30, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.0, None),
        # the Great Retreat
        ("army_gear", 7.40, 0.0, 3.2, -33, 0.3, 0.8, 150, None, (-0.3, 0.3), None),
        ("steps_loop", 7.60, 0.0, 3.4, -36, 0.4, 0.8, 120, None, (-0.3, 0.3), None),
        ("hit", 9.81, 0.0, 0.4, -29, 0.0, 0.2, 120, None, 0.3, None),
        ("token_wood", 10.03, 0.0, 0.4, -34, 0.0, 0.2, 200, None, -0.3, None),
        ("token_wood", 11.03, 0.0, 0.4, -34, 0.0, 0.2, 200, None, -0.1, None),
        ("token_wood", 12.49, 0.0, 0.4, -34, 0.0, 0.2, 200, None, 0.0, None),
        ("hit", 13.52, 0.0, 0.3, -33, 0.0, 0.2, 200, None, 0.0, None),
        # Nicholas takes command at Mogilev
        ("cloth_whoosh", 13.90, 0.2, 1.1, -31, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("leather", 15.14, 0.0, 0.6, -34, 0.0, 0.3, 200, None, 0.3, None),
        ("hit", 18.78, 0.0, 0.4, -28, 0.0, 0.2, 120, None, 0.3, None),
        # every defeat, a thread to the Tsar
        ("hit", 20.40, 0.0, 0.25, -37, 0.0, 0.15, 300, 3000, -0.30, None),
        ("hit", 20.60, 0.0, 0.25, -37, 0.0, 0.15, 300, 3000, -0.25, None),
        ("hit", 20.80, 0.0, 0.25, -37, 0.0, 0.15, 300, 3000, -0.20, None),
        ("hit", 21.00, 0.0, 0.25, -37, 0.0, 0.15, 300, 3000, -0.15, None),
        ("hit", 21.20, 0.0, 0.25, -37, 0.0, 0.15, 300, 3000, -0.10, None),
        ("hit", 21.40, 0.0, 0.25, -37, 0.0, 0.15, 300, 3000, -0.05, None),
        ("hit", 21.60, 0.0, 0.25, -37, 0.0, 0.15, 300, 3000, 0.00, None),
        ("pencil", 22.51, 0.0, 0.9, -33, 0.05, 0.3, 400, None, (-0.3, 0.3), None),
        ("lowboom", 23.32, 0.0, 1.2, -31, 0.0, 0.6, 40, None, 0.0, None),
        ("hit", 24.41, 0.0, 0.3, -31, 0.0, 0.2, 200, None, -0.4, None),
        ("tick", 24.74, 0.0, 0.3, -34, 0.0, 0.1, 400, None, 0.0, None),
        ("tick", 24.99, 0.0, 0.3, -34, 0.0, 0.1, 400, None, 0.0, None),
    ]),
    71: dict(dur=14.38, vo=(1449.42, 1463.8), cues=[
        # a secret letter from London and Paris slides onto the board
        ("page_flip", 1.20, 0.0, 0.8, -30, 0.0, 0.4, 300, None, 0.4, None),
        ("hit", 1.45, 0.0, 0.3, -36, 0.0, 0.2, 200, 4000, 0.4, None),
        ("pencil", 3.65, 0.0, 0.9, -33, 0.05, 0.3, 400, None, 0.4, None),
        # the prize fills gold; the promise is stamped
        ("cloth_whoosh", 5.10, 0.0, 1.0, -31, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("page_flip", 5.45, 0.0, 0.6, -36, 0.0, 0.3, 300, None, 0.4, None),
        ("hit", 6.90, 0.0, 0.4, -28, 0.0, 0.2, 120, None, 0.2, None),
        # out to the Black Sea: Peter at Azov, the road south
        ("cloth_whoosh", 7.45, 0.2, 1.1, -31, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("pencil", 9.02, 0.0, 1.8, -32, 0.05, 0.4, 400, None, (0.3, -0.3), None),
        ("tick", 10.25, 0.0, 0.3, -35, 0.0, 0.1, 400, None, -0.2, None),
        ("tick", 10.50, 0.0, 0.3, -35, 0.0, 0.1, 400, None, -0.2, None),
        ("tick", 10.75, 0.0, 0.3, -35, 0.0, 0.1, 400, None, -0.2, None),
        ("tick", 11.00, 0.0, 0.3, -35, 0.0, 0.1, 400, None, -0.2, None),
        ("tick", 11.25, 0.0, 0.3, -35, 0.0, 0.1, 400, None, -0.2, None),
        ("hit", 11.65, 0.0, 0.3, -32, 0.0, 0.2, 200, None, 0.3, None),
        # back in on Constantinople; the target ring closes
        ("cloth_whoosh", 11.90, 0.0, 1.3, -30, 0.05, 0.6, 250, None, (0.3, 0.0), None),
        ("lowboom", 13.80, 0.0, 0.58, -31, 0.0, 0.3, 40, None, 0.0, None),
    ]),
    70: dict(dur=23.57, vo=(1425.85, 1449.42), cues=[
        # out onto Europe; the year rolls to 1914; war
        ("cloth_whoosh", 0.30, 0.3, 1.2, -31, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("tick", 1.60, 0.0, 0.3, -34, 0.0, 0.1, 400, None, 0.3, None),
        ("tick", 1.85, 0.0, 0.3, -34, 0.0, 0.1, 400, None, 0.3, None),
        ("tick", 2.10, 0.0, 0.3, -34, 0.0, 0.1, 400, None, 0.3, None),
        ("gun_distant", 3.30, 0.0, 1.8, -31, 0.0, 0.8, 80, None, -0.2, None),
        # the two sides fill in
        ("cloth_whoosh", 5.70, 0.0, 0.7, -35, 0.05, 0.3, 300, None, -0.4, None),
        ("cloth_whoosh", 7.60, 0.0, 0.7, -35, 0.05, 0.3, 300, None, 0.0, None),
        ("cloth_whoosh", 9.70, 0.0, 0.7, -35, 0.05, 0.3, 300, None, 0.3, None),
        ("army_gear", 10.60, 0.0, 1.4, -32, 0.1, 0.5, 150, None, (-0.3, 0.3), None),
        ("gun_distant", 10.90, 0.0, 1.6, -33, 0.0, 0.7, 80, None, 0.3, None),
        # the Straits come back, and close
        ("cloth_whoosh", 11.60, 0.0, 1.0, -30, 0.05, 0.4, 250, None, 0.0, None),
        ("hit", 13.95, 0.0, 0.4, -30, 0.0, 0.2, 120, None, 0.0, None),
        ("chain", 16.45, 0.0, 1.2, -29, 0.0, 0.5, 150, None, 0.0, None),
        ("hit", 16.52, 0.0, 0.4, -28, 0.0, 0.2, 120, None, 0.3, None),
        # the sea road, blocked
        ("cloth_whoosh", 17.70, 0.2, 1.1, -31, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("sea_waves", 18.20, 3.0, 4.4, -33, 0.6, 0.8, 150, 6000, (-0.3, 0.3), None),
        ("whistle", 18.60, 0.0, 1.2, -35, 0.05, 0.5, 200, None, -0.3, None),
        ("hit", 21.65, 0.0, 0.4, -27, 0.0, 0.2, 120, None, 0.2, None),
    ]),
    69: dict(dur=15.03, vo=(1410.82, 1425.85), cues=[
        # the October Manifesto lands and its freedoms are written
        ("page_flip", 0.50, 0.0, 0.8, -31, 0.0, 0.3, 300, None, 0.4, None),
        ("pencil", 1.20, 0.0, 1.6, -33, 0.05, 0.5, 300, None, 0.4, None),
        # the Duma hall stands up
        ("cloth_whoosh", 2.45, 0.0, 0.9, -30, 0.05, 0.4, 250, None, 0.0, None),
        ("crowd_murmur", 2.70, 20.0, 2.8, -33, 0.4, 0.6, 200, 7000, (-0.2, 0.2), None),
        ("cloth_whoosh", 5.40, 0.0, 0.8, -31, 0.05, 0.4, 250, None, 0.0, None),
        # out to Eurasia: three defeats
        ("cloth_whoosh", 8.30, 0.2, 1.1, -30, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("hit", 10.10, 0.0, 0.4, -29, 0.0, 0.2, 120, None, 0.4, None),
        ("hit", 11.70, 0.0, 0.4, -30, 0.0, 0.2, 120, None, -0.4, None),
        ("hit", 12.42, 0.0, 0.4, -30, 0.0, 0.2, 120, None, -0.3, None),
        ("hit", 13.47, 0.0, 0.4, -27, 0.0, 0.2, 120, None, 0.0, None),
        ("lowboom", 13.47, 0.0, 1.4, -31, 0.0, 0.8, 40, None, 0.0, None),
    ]),
    68: dict(dur=22.09, vo=(1388.73, 1410.82), cues=[
        # the treaty stands up and is signed
        ("cloth_whoosh", 0.00, 0.3, 0.9, -31, 0.05, 0.4, 250, None, -0.3, None),
        ("page_flip", 0.25, 0.0, 0.8, -31, 0.0, 0.3, 300, None, -0.3, None),
        ("pencil", 0.80, 0.0, 1.0, -32, 0.05, 0.4, 300, None, -0.3, None),
        # Japan's gains: Kwantung, south Sakhalin
        ("cloth_whoosh", 2.05, 0.0, 0.8, -32, 0.05, 0.3, 300, None, 0.0, None),
        ("cloth_whoosh", 3.10, 0.2, 1.0, -31, 0.05, 0.4, 250, None, (-0.3, 0.3), None),
        # the warm-water port, lost
        ("cloth_whoosh", 5.90, 0.2, 1.0, -31, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("sea_waves", 6.90, 0.0, 4.2, -33, 0.6, 0.8, 150, 6000, (-0.3, 0.3), None),
        ("hit", 10.75, 0.0, 0.4, -27, 0.0, 0.2, 120, None, 0.3, None),
        # autumn 1905: trains run, then stop; factories run, then stop
        ("cloth_whoosh", 11.50, 0.0, 1.1, -30, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("train_brake", 12.90, 3.0, 3.4, -32, 0.5, 0.4, 100, None, (-0.3, 0.3), None),
        ("whistle", 13.20, 0.0, 1.2, -34, 0.05, 0.5, 200, None, 0.3, None),
        ("hit", 14.90, 0.0, 0.4, -28, 0.0, 0.2, 120, None, 0.3, None),
        ("machine_stop", 14.60, 152.4, 4.6, -33, 0.6, 0.8, 80, None, (0.2, -0.2), None),
        ("train_brake", 16.30, 11.0, 2.6, -30, 0.05, 0.9, 100, None, -0.2, None),
        # the Tsar rises out of St Petersburg
        ("cloth_whoosh", 18.80, 0.0, 0.9, -31, 0.05, 0.4, 250, None, 0.0, None),
    ]),
    67: dict(dur=25.04, vo=(1363.69, 1388.73), cues=[
        # to the Baltic: the squadron weighs anchor at Libau
        ("cloth_whoosh", 0.25, 0.3, 1.2, -31, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("sea_waves", 2.30, 0.0, 3.4, -33, 0.5, 0.8, 150, 6000, (-0.3, 0.3), None),
        ("chain", 3.40, 0.0, 1.2, -33, 0.1, 0.5, 200, None, 0.3, None),
        # half the world round Africa: the counters run
        ("cloth_whoosh", 4.40, 0.2, 1.1, -30, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("sea_waves", 4.80, 2.0, 5.6, -37, 0.8, 1.0, 150, 5000, (0.3, -0.3), None),
        ("tick", 5.20, 0.0, 0.3, -35, 0.0, 0.1, 400, None, 0.3, None),
        ("tick", 5.92, 0.0, 0.3, -35, 0.0, 0.1, 400, None, 0.3, None),
        ("tick", 6.64, 0.0, 0.3, -35, 0.0, 0.1, 400, None, 0.3, None),
        ("tick", 7.36, 0.0, 0.3, -35, 0.0, 0.1, 400, None, 0.3, None),
        ("tick", 8.08, 0.0, 0.3, -35, 0.0, 0.1, 400, None, 0.3, None),
        ("tick", 8.80, 0.0, 0.3, -35, 0.0, 0.1, 400, None, 0.3, None),
        ("tick", 9.52, 0.0, 0.3, -35, 0.0, 0.1, 400, None, 0.3, None),
        # dive to Tsushima: the tired fleet, the Japanese navy
        ("cloth_whoosh", 10.40, 0.0, 1.0, -30, 0.05, 0.4, 250, None, 0.0, None),
        ("sea_waves", 11.00, 4.0, 6.2, -32, 0.6, 0.6, 150, 7000, (-0.3, 0.3), None),
        ("cloth_whoosh", 15.62, 0.0, 0.8, -31, 0.05, 0.3, 300, None, -0.4, None),
        ("cloth_whoosh", 16.42, 0.0, 0.8, -31, 0.05, 0.3, 300, None, 0.4, None),
        ("broadside", 16.98, 0.0, 1.2, -28, 0.0, 0.6, 60, None, 0.3, None),
        ("gun_distant", 17.30, 0.0, 1.6, -31, 0.0, 0.6, 80, None, -0.2, None),
        # the battle (Veo)
        ("shell_splash", 17.90, 0.0, 1.2, -29, 0.0, 0.6, 100, None, -0.3, None),
        ("explosion", 18.40, 0.0, 1.6, -27, 0.0, 0.9, 60, None, 0.1, None),
        ("fire_big", 18.60, 0.0, 2.0, -33, 0.2, 0.8, 150, None, 0.0, None),
        ("sink_blast", 19.20, 0.0, 1.4, -29, 0.0, 0.8, 60, None, 0.3, None),
        ("broadside", 19.60, 0.0, 1.0, -30, 0.0, 0.5, 60, None, -0.3, None),
        ("cloth_whoosh", 20.10, 0.0, 0.9, -31, 0.05, 0.4, 250, None, 0.0, None),
        # 38 ships; 35 sink, 3 reach Vladivostok
        ("token_wood", 20.25, 0.0, 0.8, -33, 0.0, 0.3, 300, None, 0.3, None),
        ("sink_splash", 22.20, 0.0, 1.4, -30, 0.0, 0.7, 100, None, 0.3, None),
        ("bubbles", 22.50, 0.0, 1.2, -33, 0.1, 0.5, 200, None, 0.3, None),
        ("hit", 23.86, 0.0, 0.4, -28, 0.0, 0.2, 120, None, 0.2, None),
    ]),
    66: dict(dur=19.14, vo=(1344.55, 1363.69), cues=[
        # out of Port Arthur to the empire's heart; the wound
        ("cloth_whoosh", 0.20, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("hit", 3.20, 0.0, 0.4, -29, 0.0, 0.2, 120, None, 0.0, None),
        ("cloth_whoosh", 3.90, 0.2, 1.0, -31, 0.05, 0.4, 250, None, (0.3, -0.2), None),
        # the columns walk in through the snow
        ("snow_steps", 5.40, 0.0, 3.6, -31, 0.5, 0.6, 150, None, (-0.3, 0.3), None),
        ("crowd_murmur", 5.60, 2.0, 3.3, -34, 0.8, 0.5, 200, 7000, (0.2, -0.2), None),
        # the square stands up: the crowd, the petition
        ("cloth_whoosh", 8.70, 0.2, 1.0, -30, 0.05, 0.4, 250, None, 0.0, None),
        ("crowd_murmur", 8.85, 8.0, 2.3, -31, 0.3, 0.5, 150, None, (-0.2, 0.2), None),
        ("page_flip", 9.85, 0.0, 0.8, -31, 0.0, 0.3, 300, None, 0.4, None),
        # the soldiers, the volley
        ("army_gear", 10.90, 0.0, 1.4, -31, 0.1, 0.4, 150, None, -0.3, None),
        ("rifle_volley", 12.24, 8.60, 1.4, -24, 0.0, 0.8, 80, None, -0.3, None),
        ("rifle_volley", 12.27, 15.60, 1.4, -25, 0.0, 0.8, 80, None, 0.0, None),
        ("rifle_volley", 12.31, 21.00, 1.4, -26, 0.0, 0.8, 80, None, 0.3, None),
        ("crowd_scream", 12.60, 0.0, 1.8, -37, 0.1, 0.9, 250, 6000, 0.3, None),
        ("cloth_whoosh", 13.35, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.0, None),
        # Bloody Sunday
        ("hit", 14.62, 0.0, 0.4, -27, 0.0, 0.2, 120, None, 0.0, None),
        # the whole country catches fire
        ("cloth_whoosh", 15.70, 0.0, 1.0, -32, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("fire_ignite", 16.42, 0.0, 1.6, -30, 0.0, 0.8, 100, None, -0.2, None),
        ("fire_low", 16.80, 0.0, 2.3, -33, 0.4, 0.6, 150, None, (-0.3, 0.3), None),
        ("fire_ignite", 17.30, 0.0, 1.4, -33, 0.0, 0.7, 100, None, 0.3, None),
        ("hit", 18.02, 0.0, 0.4, -28, 0.0, 0.2, 120, None, 0.2, None),
    ]),
    65: dict(dur=20.15, vo=(1324.4, 1344.55), cues=[
        # down onto Port Arthur at night: torpedo boats run in, the ships are hit
        ("cloth_whoosh", 0.20, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("sea_waves", 1.20, 0.0, 5.0, -33, 0.6, 1.0, 150, 6000, (-0.3, 0.3), None),
        ("bubbles", 3.00, 0.0, 1.2, -34, 0.1, 0.5, 200, None, 0.3, None),
        ("explosion", 4.11, 0.0, 1.6, -27, 0.0, 0.9, 60, None, -0.2, None),
        ("sink_blast", 4.40, 0.0, 1.4, -29, 0.0, 0.8, 60, None, 0.2, None),
        ("fire_low", 4.60, 0.0, 2.0, -35, 0.3, 0.8, 200, None, 0.0, None),
        # the siege
        ("gun_distant", 5.30, 0.0, 2.4, -33, 0.2, 0.8, 80, None, (-0.4, 0.4), None),
        ("army_gear", 5.70, 0.0, 2.2, -36, 0.3, 0.8, 150, None, (-0.3, 0.3), None),
        # December: the hill taken
        ("cloth_whoosh", 7.30, 0.2, 1.0, -31, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("cloth_whoosh", 11.70, 0.0, 0.8, -32, 0.05, 0.3, 300, None, -0.3, None),
        # the guns (Veo) and the fire onto the harbour
        ("broadside", 13.20, 0.0, 1.2, -28, 0.0, 0.6, 60, None, -0.3, None),
        ("broadside", 14.20, 0.0, 1.2, -29, 0.0, 0.6, 60, None, 0.2, None),
        ("shell_hit", 15.25, 0.0, 0.9, -28, 0.0, 0.5, 80, None, -0.2, None),
        ("shell_hit", 15.50, 0.0, 0.9, -29, 0.0, 0.5, 80, None, 0.1, None),
        ("shell_hit", 15.75, 0.0, 0.9, -29, 0.0, 0.5, 80, None, 0.3, None),
        ("fire_big", 15.90, 0.0, 1.6, -34, 0.2, 0.8, 150, None, 0.0, None),
        # January 1905: the fortress surrenders
        ("cloth_whoosh", 18.95, 0.0, 0.9, -33, 0.05, 0.4, 300, None, 0.0, None),
        ("hit", 19.55, 0.0, 0.4, -28, 0.0, 0.2, 150, None, 0.2, None),
    ]),
    64: dict(dur=27.98, vo=(1296.42, 1324.4), cues=[
        # the lease stamp lands; the harbour pops up
        ("hit", 0.05, 0.0, 0.3, -31, 0.0, 0.15, 150, None, 0.2, None),
        ("cloth_whoosh", 0.45, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("sea_waves", 0.70, 0.0, 3.6, -31, 0.4, 0.8, 150, 6000, (-0.3, 0.3), None),
        ("chain", 1.80, 0.0, 1.2, -34, 0.1, 0.5, 200, None, 0.3, None),
        ("whistle", 2.40, 0.0, 1.3, -33, 0.0, 0.6, 200, None, -0.3, None),
        # 1900: troops into Manchuria, and staying
        ("cloth_whoosh", 4.00, 0.2, 1.1, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("army_gear", 5.60, 0.0, 2.6, -32, 0.3, 0.7, 150, None, (-0.3, 0.3), None),
        ("steps_loop", 5.80, 0.0, 2.4, -34, 0.3, 0.7, 200, None, (-0.2, 0.2), None),
        ("hit", 8.34, 0.0, 0.4, -29, 0.0, 0.2, 150, None, 0.2, None),
        # east to Japan; Korea; Russia at the door
        ("cloth_whoosh", 10.30, 0.2, 1.1, -31, 0.05, 0.4, 250, None, (-0.3, 0.4), None),
        ("lowboom", 12.30, 0.0, 1.5, -32, 0.0, 0.8, None, 2000, 0.0, None),
        ("pencil", 15.10, 0.0, 0.9, -31, 0.0, 0.3, 300, None, -0.2, None),
        ("hit", 17.85, 0.0, 0.4, -29, 0.0, 0.2, 150, None, -0.2, None),
        # a modern power, a strong navy
        ("token_wood", 22.10, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.3, None),
        ("sea_waves", 24.80, 0.0, 3.1, -32, 0.4, 0.8, 150, 6000, (-0.2, 0.4), None),
        ("whistle", 25.20, 0.0, 1.3, -32, 0.0, 0.6, 200, None, 0.4, None),
        ("chain", 25.40, 0.0, 1.0, -35, 0.1, 0.5, 200, None, 0.4, None),
        # February 1904
        ("hit", 27.25, 0.0, 0.45, -27, 0.0, 0.2, 150, None, 0.0, None),
        ("rumble", 27.30, 0.0, 0.7, -32, 0.1, 0.4, None, 3000, (-0.2, 0.2), None),
    ]),
    63: dict(dur=28.84, vo=(1267.58, 1296.42), cues=[
        # the thread pulled across the empire
        ("cloth_whoosh", 0.20, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("pencil", 1.90, 0.0, 1.4, -31, 0.0, 0.4, 300, None, (-0.5, 0.5), None),
        # the train (Veo): steam and wheels on the bridge
        ("cloth_whoosh", 5.95, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("steps_loop", 6.20, 0.0, 3.1, -36, 0.3, 0.6, 300, 4000, (-0.3, 0.3), None),
        ("whistle", 6.50, 0.0, 1.6, -30, 0.0, 0.8, 200, None, 0.3, None),
        ("wind_arctic", 6.20, 0.0, 3.2, -36, 0.4, 0.8, 200, 6000, (-0.3, 0.3), None),
        # the track draws east
        ("ratchet", 8.10, 0.0, 2.8, -36, 0.2, 0.8, 300, None, (-0.5, 0.5), None),
        ("token_wood", 10.70, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.3, None),
        # down onto Vladivostok; the bay freezes, snow
        ("cloth_whoosh", 11.90, 0.2, 1.1, -30, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("wind_arctic", 15.30, 0.0, 4.2, -33, 0.6, 1.0, 200, 6000, (-0.4, 0.4), None),
        ("snow_steps", 16.20, 0.0, 0.9, -36, 0.0, 0.3, 300, None, 0.2, None),
        ("hit", 16.29, 0.0, 0.4, -29, 0.0, 0.2, 150, None, 0.1, None),
        ("token_wood", 17.80, 0.0, 0.4, -29, 0.0, 0.2, 200, None, -0.3, None),
        ("token_wood", 17.35, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.3, None),
        # out over the Yellow Sea: a port that never freezes
        ("cloth_whoosh", 19.20, 0.2, 1.1, -31, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("sea_waves", 20.00, 0.0, 6.4, -33, 0.6, 0.8, 150, 6000, (-0.3, 0.3), None),
        # 1898: Port Arthur, leased
        ("cloth_whoosh", 23.70, 0.2, 1.0, -31, 0.05, 0.4, 250, None, (0.3, -0.2), None),
        ("pencil", 26.80, 0.0, 1.0, -31, 0.0, 0.3, 300, None, 0.2, None),
        ("hit", 28.48, 0.0, 0.35, -27, 0.0, 0.15, 150, None, 0.2, None),
    ]),
    62: dict(dur=12.29, vo=(1255.29, 1267.58), cues=[
        # into the village: the census book
        ("cloth_whoosh", 0.25, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("wind_gusty", 0.50, 0.0, 3.4, -38, 0.5, 0.8, 300, 5000, (-0.3, 0.3), None),
        ("page_flip", 1.20, 0.0, 0.8, -31, 0.0, 0.3, 300, None, -0.2, None),
        ("pencil", 1.90, 0.0, 1.4, -30, 0.0, 0.4, 300, None, -0.3, None),
        # the count
        ("cloth_whoosh", 3.40, 0.2, 0.9, -31, 0.05, 0.4, 250, None, (0.3, -0.2), None),
        ("ratchet", 3.50, 0.0, 2.2, -35, 0.1, 0.5, 300, None, 0.0, None),
        ("token_wood", 5.60, 0.0, 0.4, -28, 0.0, 0.2, 200, None, 0.0, None),
        # the languages land one by one
        ("token_wood", 6.27, 0.0, 0.3, -33, 0.0, 0.15, 300, None, -0.4, None),
        ("token_wood", 6.67, 0.0, 0.3, -33, 0.0, 0.15, 300, None, -0.2, None),
        ("token_wood", 7.07, 0.0, 0.3, -33, 0.0, 0.15, 300, None, 0.0, None),
        ("token_wood", 7.47, 0.0, 0.3, -33, 0.0, 0.15, 300, None, 0.2, None),
        ("token_wood", 7.87, 0.0, 0.3, -33, 0.0, 0.15, 300, None, 0.4, None),
        ("token_wood", 8.27, 0.0, 0.3, -33, 0.0, 0.15, 300, None, 0.1, None),
        # the bar stops short of half
        ("pencil", 9.40, 0.0, 0.9, -31, 0.0, 0.3, 300, None, 0.0, None),
        ("hit", 11.11, 0.0, 0.35, -29, 0.0, 0.15, 150, None, 0.0, None),
    ]),
    61: dict(dur=21.8, vo=(1233.49, 1255.29), cues=[
        # out from Alaska over the whole empire; the area counts up
        ("cloth_whoosh", 0.15, 0.3, 1.3, -29, 0.05, 0.5, 250, None, (-0.4, 0.3), None),
        ("ratchet", 2.50, 0.0, 2.2, -35, 0.1, 0.5, 300, None, 0.0, None),
        ("token_wood", 4.70, 0.0, 0.4, -28, 0.0, 0.2, 200, None, 0.0, None),
        # out to the world; one slice in six
        ("cloth_whoosh", 6.30, 0.2, 1.2, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("token_wood", 7.97, 0.0, 0.4, -28, 0.0, 0.2, 200, None, -0.2, None),
        # the largest country, in one piece
        ("lowboom", 11.70, 0.0, 1.6, -31, 0.0, 0.8, None, 2000, 0.0, None),
        # the British Empire spreads from London, lines to the colonies across the sea
        ("cloth_whoosh", 12.95, 0.2, 1.1, -31, 0.05, 0.4, 250, None, (-0.4, 0.2), None),
        ("sea_waves", 15.80, 0.0, 2.2, -34, 0.4, 0.8, 150, 6000, (-0.4, 0.4), None),
        ("pencil", 16.00, 0.0, 1.3, -31, 0.0, 0.4, 300, None, (-0.4, 0.4), None),
        # Russia: one land, one map
        ("lowboom", 17.45, 0.0, 1.6, -31, 0.0, 0.8, None, 2000, 0.0, None),
        # 1897
        ("hit", 20.58, 0.0, 0.45, -27, 0.0, 0.2, 150, None, 0.0, None),
        ("rumble", 20.60, 0.0, 1.2, -32, 0.1, 0.6, None, 3000, (-0.2, 0.2), None),
    ]),
    60: dict(dur=16.89, vo=(1216.6, 1233.49), cues=[
        # out over the whole empire; the long line St Petersburg -> Alaska
        ("cloth_whoosh", 0.25, 0.3, 1.3, -29, 0.05, 0.5, 250, None, (0.4, -0.4), None),
        ("wind_arctic", 0.80, 0.0, 4.6, -36, 0.8, 1.0, 200, 6000, (-0.3, 0.3), None),
        ("pencil", 1.05, 0.0, 1.3, -31, 0.0, 0.4, 300, None, (-0.5, 0.5), None),
        # the strain: hard to hold it all
        ("ratchet", 2.60, 0.0, 1.6, -33, 0.1, 0.6, 200, None, 0.0, None),
        # across the date line to Alaska
        ("cloth_whoosh", 5.05, 0.2, 1.1, -30, 0.05, 0.4, 250, None, (-0.3, 0.4), None),
        ("wind_arctic", 5.80, 1.5, 3.0, -35, 0.6, 0.8, 200, 6000, (-0.3, 0.3), None),
        # sold: the stamp
        ("paper_rip", 8.70, 0.0, 0.5, -34, 0.0, 0.2, 400, None, 0.2, None),
        ("hit", 8.84, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.1, None),
        # the price
        ("coins", 10.10, 0.0, 1.4, -30, 0.0, 0.5, 200, None, 0.0, None),
        ("coin_pouch", 11.50, 0.0, 0.8, -31, 0.0, 0.3, 200, None, 0.1, None),
        # pull back: the far colony
        ("cloth_whoosh", 11.95, 0.2, 1.1, -31, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        # no money, no power
        ("hit", 15.52, 0.0, 0.35, -29, 0.0, 0.15, 150, None, -0.15, None),
        ("hit", 16.55, 0.0, 0.33, -29, 0.0, 0.15, 150, None, 0.15, None),
    ]),
    59: dict(dur=23.4, vo=(1193.2, 1216.6), cues=[
        # the long flight east
        ("cloth_whoosh", 0.20, 0.3, 1.3, -29, 0.05, 0.5, 250, None, (-0.5, 0.5), None),
        # British and French ships at Canton and off Beijing; China defeated
        ("sea_waves", 2.20, 0.0, 3.4, -33, 0.4, 0.8, 150, 6000, (-0.3, 0.3), None),
        ("broadside", 2.50, 0.0, 1.2, -33, 0.0, 0.6, 80, None, -0.4, None),
        ("broadside", 3.40, 0.0, 1.2, -33, 0.0, 0.6, 80, None, 0.4, None),
        ("hit", 4.25, 0.0, 0.4, -27, 0.0, 0.2, 150, None, -0.2, None),
        # north to the Amur
        ("cloth_whoosh", 5.75, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("pencil", 7.95, 0.0, 0.9, -30, 0.0, 0.3, 300, None, -0.2, None),
        ("token_wood", 7.95, 0.0, 0.4, -29, 0.0, 0.2, 200, None, -0.3, None),
        ("pencil", 9.60, 0.0, 0.9, -30, 0.0, 0.3, 300, None, 0.3, None),
        ("token_wood", 9.60, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.4, None),
        ("rain", 11.30, 0.0, 2.6, -38, 0.6, 0.8, 300, 5000, (-0.3, 0.3), None),
        # Vladivostok: the harbour, a steamer's whistle
        ("cloth_whoosh", 16.10, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("sea_waves", 17.20, 0.0, 2.8, -31, 0.4, 0.8, 150, 6000, (-0.3, 0.3), None),
        ("whistle", 17.70, 0.0, 1.2, -32, 0.0, 0.6, 200, None, 0.4, None),
        ("hammer_wood", 18.30, 0.0, 0.8, -33, 0.0, 0.3, 200, None, -0.4, None),
        # the name: VLADI + VOSTOK
        ("hit", 20.04, 0.0, 0.4, -29, 0.0, 0.2, 150, None, 0.0, None),
        ("token_wood", 21.85, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.3, None),
        ("token_wood", 22.70, 0.0, 0.4, -29, 0.0, 0.2, 200, None, -0.3, None),
    ]),
    58: dict(dur=19.33, vo=(1173.87, 1193.2), cues=[
        # the 1895 agreement: paper and two seals
        ("page_flip", 0.45, 0.0, 0.8, -29, 0.0, 0.3, 300, None, 0.0, None),
        ("hit", 2.02, 0.0, 0.4, -28, 0.0, 0.2, 150, None, -0.3, None),
        ("hit", 2.40, 0.0, 0.4, -28, 0.0, 0.2, 150, None, 0.3, None),
        # down onto the Pamirs: mountain wind
        ("cloth_whoosh", 4.05, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("wind_arctic", 4.60, 0.0, 8.6, -35, 0.8, 1.2, 200, None, (-0.3, 0.3), None),
        ("pencil", 6.10, 0.0, 0.9, -30, 0.0, 0.3, 300, None, -0.2, None),
        ("token_wood", 7.25, 0.0, 0.4, -30, 0.0, 0.2, 200, None, 0.2, None),
        ("token_wood", 7.85, 0.0, 0.4, -30, 0.0, 0.2, 200, None, -0.2, None),
        # the two arrows push in and stop short
        ("cloth_whoosh", 9.35, 0.1, 0.7, -31, 0.05, 0.3, 250, None, (0.0, 0.1), None),
        ("cloth_whoosh", 10.05, 0.1, 0.7, -31, 0.05, 0.3, 250, None, (0.1, 0.0), None),
        ("hit", 12.90, 0.0, 0.4, -28, 0.0, 0.2, 150, None, -0.3, None),
        # today: India's official map
        ("cloth_whoosh", 14.35, 0.2, 0.9, -31, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("lowboom", 14.75, 0.0, 1.4, -31, 0.0, 0.7, 40, None, 0.0, None),
        ("pencil", 18.10, 0.0, 1.0, -30, 0.0, 0.3, 300, None, 0.0, None),
    ]),
    57: dict(dur=20.38, vo=(1153.49, 1173.87), cues=[
        # every step south: Khiva, Geok Tepe, Merv
        ("steps_loop", 0.35, 0.0, 1.5, -32, 0.2, 0.5, 120, None, (0.2, -0.2), None),
        ("token_wood", 0.46, 0.0, 0.4, -30, 0.0, 0.2, 200, None, -0.2, None),
        ("token_wood", 0.79, 0.0, 0.4, -30, 0.0, 0.2, 200, None, -0.5, None),
        ("token_wood", 1.12, 0.0, 0.4, -30, 0.0, 0.2, 200, None, -0.1, None),
        # down to Afghanistan and India
        ("cloth_whoosh", 2.05, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("lowboom", 4.55, 0.0, 1.2, -31, 0.0, 0.6, 40, None, 0.3, None),
        ("token_wood", 6.50, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.4, None),
        # London's fear gauge
        ("cloth_whoosh", 7.35, 0.1, 0.7, -31, 0.05, 0.3, 250, None, (-0.6, -0.4), None),
        ("tick", 8.40, 0.0, 1.3, -32, 0.0, 0.3, 300, None, -0.5, None),
        # the target on India
        ("hit", 10.72, 0.0, 0.4, -28, 0.0, 0.2, 150, None, 0.3, None),
        ("lowboom", 10.75, 0.0, 1.2, -30, 0.0, 0.6, 40, None, 0.3, None),
        # Paul's 1801 dream comes back
        ("page_flip", 12.55, 0.0, 0.7, -30, 0.0, 0.3, 300, None, -0.3, None),
        ("wind_arctic", 12.70, 0.0, 2.6, -36, 0.5, 0.8, 200, None, (-0.4, 0.2), None),
        ("trot", 13.20, 0.0, 2.0, -36, 0.4, 0.6, 120, None, (-0.3, 0.1), None),
        # the tug of war; the title
        ("cloth_whoosh", 15.55, 0.2, 0.8, -31, 0.05, 0.4, 250, None, (0.3, -0.2), None),
        ("token_wood", 16.20, 0.0, 0.4, -29, 0.0, 0.2, 200, None, -0.1, None),
        ("token_wood", 16.95, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.3, None),
        ("leather", 17.70, 0.0, 1.6, -30, 0.1, 0.5, 150, None, (-0.1, 0.2), None),
        ("subdrop", 19.25, 0.0, 1.1, -30, 0.0, 0.5, 30, None, 0.0, None),
    ]),
    56: dict(dur=9.85, vo=(1143.64, 1153.49), cues=[
        # east across the Caspian
        ("cloth_whoosh", 0.20, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.4, 0.4), None),
        # the columns march south, the squad stands up
        ("steps_loop", 2.00, 0.0, 2.9, -31, 0.3, 0.6, 120, None, (-0.2, 0.2), None),
        ("army_gear", 2.05, 0.0, 0.8, -31, 0.0, 0.4, 150, None, -0.2, None),
        ("token_wood", 2.63, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.3, None),
        ("token_wood", 3.38, 0.0, 0.4, -29, 0.0, 0.2, 200, None, -0.2, None),
        ("token_wood", 4.20, 0.0, 0.4, -30, 0.0, 0.2, 200, None, 0.5, None),
        # Samarkand pops up: boots in the dust of the Registan
        ("cloth_whoosh", 4.85, 0.1, 0.8, -31, 0.05, 0.3, 250, None, (0.2, -0.2), None),
        ("snow_steps", 5.00, 0.0, 2.1, -31, 0.2, 0.5, 150, None, (-0.2, 0.2), None),
        # cotton, markets, a safe border
        ("grain_sack", 5.95, 0.0, 0.7, -31, 0.0, 0.3, 150, None, 0.5, None),
        ("cloth_whoosh", 7.05, 0.1, 0.6, -32, 0.05, 0.3, 250, None, (-0.2, 0.2), None),
        ("coins", 7.15, 0.0, 0.8, -31, 0.0, 0.3, 200, None, 0.5, None),
        ("token_wood", 8.52, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.5, None),
        ("pencil", 8.60, 0.0, 1.0, -31, 0.0, 0.3, 300, None, (-0.3, 0.2), None),
    ]),
    55: dict(dur=22.91, vo=(1120.73, 1143.64), cues=[
        # the lock on the Black Sea
        ("chain", 0.35, 0.0, 0.7, -30, 0.0, 0.3, 150, None, 0.0, None),
        ("hit", 0.52, 0.0, 0.4, -28, 0.0, 0.2, 150, None, 0.0, None),
        # out wide: south and east
        ("cloth_whoosh", 1.40, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.3, 0.3), None),
        ("cloth_whoosh", 3.60, 0.1, 0.7, -32, 0.05, 0.3, 250, None, (-0.1, -0.3), None),
        ("cloth_whoosh", 4.30, 0.1, 0.7, -32, 0.05, 0.3, 250, None, (0.1, 0.4), None),
        # the Caucasus: wind and riders in the mountain village
        ("wind_gusty", 5.20, 0.0, 3.4, -31, 0.4, 0.8, 150, None, (-0.2, 0.2), None),
        ("trot", 5.50, 0.0, 2.8, -32, 0.3, 0.6, 120, None, (0.3, 0.1), None),
        ("gun_distant", 7.10, 0.0, 0.9, -33, 0.0, 0.4, 150, None, -0.4, None),
        # Chechnya, Dagestan, Shamil
        ("token_wood", 8.18, 0.0, 0.4, -30, 0.0, 0.2, 200, None, -0.2, None),
        ("token_wood", 9.25, 0.0, 0.4, -30, 0.0, 0.2, 200, None, 0.2, None),
        ("token_wood", 10.20, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.4, None),
        # captured at Gunib
        ("chain", 14.55, 0.0, 0.8, -29, 0.0, 0.4, 150, None, 0.0, None),
        ("lowboom", 14.75, 0.0, 1.2, -30, 0.0, 0.6, 40, None, 0.0, None),
        # west: the boats across the Black Sea
        ("cloth_whoosh", 15.30, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.4, -0.3), None),
        ("sea_waves", 17.60, 0.0, 5.3, -31, 0.6, 1.2, 150, 6000, (-0.3, 0.3), None),
        ("cloth_whoosh", 17.80, 0.1, 0.8, -32, 0.05, 0.3, 250, None, (0.3, -0.3), None),
        # the question mark
        ("lowboom", 20.15, 0.0, 1.4, -31, 0.0, 0.8, 40, None, 0.0, None),
    ]),
    54: dict(dur=17.2, vo=(1103.53, 1120.73), cues=[
        # the reform cards: courts (gavel), councils, military service
        ("hammer_wood", 1.15, 0.0, 0.5, -30, 0.0, 0.2, 200, None, -0.4, None),
        ("token_wood", 2.45, 0.0, 0.4, -30, 0.0, 0.2, 200, None, 0.0, None),
        ("army_gear", 4.50, 0.0, 0.9, -31, 0.0, 0.4, 150, None, 0.4, None),
        # out west: Europe ahead, Russia's arrow
        ("cloth_whoosh", 5.55, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.3, -0.4), None),
        ("cloth_whoosh", 6.85, 0.1, 0.7, -32, 0.05, 0.3, 250, None, (0.3, -0.3), None),
        # back to the village: the screw turns in
        ("cloth_whoosh", 8.70, 0.2, 0.8, -31, 0.05, 0.4, 250, None, (-0.3, 0.2), None),
        ("ratchet", 10.10, 0.0, 0.9, -28, 0.0, 0.3, 200, None, -0.2, None),
        # the fields, the coins, 49 years
        ("grain_sack", 11.45, 0.0, 0.8, -32, 0.0, 0.4, 150, None, 0.1, None),
        ("coins", 12.65, 0.0, 3.0, -31, 0.1, 0.8, 200, None, (0.0, -0.3), None),
        ("tick", 12.90, 0.0, 2.6, -35, 0.1, 0.4, 300, None, (-0.3, 0.3), None),
        ("hit", 13.78, 0.0, 0.4, -29, 0.0, 0.2, 150, None, -0.4, None),
        ("coin_pouch", 15.10, 0.0, 0.7, -30, 0.0, 0.3, 200, None, 0.0, None),
        # south to the Black Sea
        ("cloth_whoosh", 15.95, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("sea_waves", 16.55, 0.0, 0.65, -33, 0.3, 0.2, 150, 6000, 0.0, None),
    ]),
    53: dict(dur=24.02, vo=(1079.51, 1103.53), cues=[
        # out to Europe: factories, then carts in Russia
        ("cloth_whoosh", 1.35, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.4, -0.3), None),
        ("hammer_wood", 1.80, 0.0, 0.8, -32, 0.0, 0.3, 200, None, -0.4, None),
        ("trot", 2.05, 0.0, 1.4, -33, 0.2, 0.5, 150, None, (0.2, 0.4), None),
        # the chain across Russia, the 1649 scroll
        ("chain", 4.10, 0.0, 1.0, -28, 0.0, 0.4, 150, None, (-0.3, 0.3), None),
        ("page_flip", 5.80, 0.0, 0.7, -30, 0.0, 0.3, 300, None, 0.1, None),
        ("token_wood", 6.62, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.3, None),
        # Alexander at Moscow, the manors
        ("token_wood", 8.05, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.0, None),
        ("token_wood", 9.42, 0.0, 0.4, -31, 0.0, 0.2, 200, None, -0.3, None),
        ("token_wood", 9.62, 0.0, 0.4, -31, 0.0, 0.2, 200, None, 0.3, None),
        # his words on the card: from above, from below
        ("page_flip", 10.10, 0.0, 0.8, -29, 0.0, 0.3, 300, None, 0.0, None),
        ("lowboom", 11.50, 0.0, 1.0, -32, 0.0, 0.5, 40, None, 0.0, None),
        ("rumble", 15.25, 0.0, 1.0, -32, 0.1, 0.5, 60, None, 0.0, None),
        # 1861: the manifesto in the village, the chain snaps
        ("cloth_whoosh", 16.15, 0.2, 0.8, -30, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("wind_arctic", 16.30, 0.0, 3.3, -36, 0.5, 0.8, 200, None, (-0.2, 0.2), None),
        ("chain", 18.55, 0.0, 0.8, -26, 0.0, 0.4, 150, None, 0.0, None),
        ("hit", 18.64, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.0, None),
        # back to the map: 230 dots of people, the bell on "aazaad"
        ("cloth_whoosh", 19.70, 0.2, 0.7, -31, 0.05, 0.3, 250, None, (-0.2, 0.3), None),
        ("steps_loop", 19.85, 0.0, 3.2, -33, 0.4, 0.8, 120, None, (-0.3, 0.3), None),
        ("bell_toll", 23.35, 0.0, 0.7, -30, 0.0, 0.3, 150, None, 0.0, None),
    ]),
    52: dict(dur=18.86, vo=(1060.65, 1079.51), cues=[
        # Paris: the treaty page slides up, one clause turns red
        ("page_flip", 0.12, 0.0, 0.8, -29, 0.0, 0.3, 300, None, 0.1, None),
        ("pencil", 2.45, 0.0, 0.6, -29, 0.0, 0.2, 300, None, 0.0, None),
        # out to the Black Sea, both fleets appear and go
        ("cloth_whoosh", 4.70, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (-0.3, 0.3), None),
        ("sea_waves", 4.90, 0.0, 4.2, -32, 0.4, 0.8, 150, 6000, (-0.2, 0.2), None),
        ("token_wood", 4.82, 0.0, 0.4, -30, 0.0, 0.2, 200, None, -0.2, None),
        ("token_wood", 5.82, 0.0, 0.4, -30, 0.0, 0.2, 200, None, 0.2, None),
        ("sink_splash", 8.00, 0.0, 1.8, -28, 0.1, 0.7, 80, None, 0.0, None),
        ("bubbles", 8.50, 0.0, 1.4, -31, 0.1, 0.6, 150, None, 0.1, None),
        # eighty years of wars light up along the coast
        ("gun_distant", 9.35, 0.0, 0.8, -32, 0.0, 0.4, 150, None, 0.4, None),
        ("gun_distant", 9.70, 0.0, 0.8, -33, 0.0, 0.4, 150, None, 0.0, None),
        ("gun_distant", 10.05, 0.0, 0.8, -32, 0.0, 0.4, 150, None, -0.3, None),
        ("gun_distant", 10.40, 0.0, 0.8, -33, 0.0, 0.4, 150, None, -0.5, None),
        ("gun_distant", 10.75, 0.0, 0.8, -32, 0.0, 0.4, 150, None, 0.5, None),
        ("token_wood", 10.60, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.5, None),
        # the lock snaps shut; fifteen years; it opens
        ("chain", 13.15, 0.0, 0.9, -29, 0.0, 0.4, 150, None, 0.0, None),
        ("hit", 13.40, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.0, None),
        ("lowboom", 13.42, 0.0, 1.2, -30, 0.0, 0.6, 40, None, 0.0, None),
        ("clock_loop", 15.00, 0.0, 1.5, -32, 0.1, 0.4, 300, None, (-0.3, 0.3), None),
        ("ratchet", 16.40, 0.0, 0.6, -29, 0.0, 0.3, 200, None, 0.0, None),
        # north to St Petersburg: the new emperor
        ("cloth_whoosh", 16.75, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.2, -0.3), None),
        ("token_wood", 17.62, 0.0, 0.4, -28, 0.0, 0.2, 200, None, 0.3, None),
    ]),
    51: dict(dur=21.09, vo=(1039.56, 1060.65), cues=[
        # down onto the harbour mouth; the allied fleet waits outside
        ("cloth_whoosh", 0.10, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("sea_waves", 1.30, 0.0, 2.9, -31, 0.4, 0.6, 150, 6000, (-0.3, 0.2), None),
        ("token_wood", 1.20, 0.0, 0.4, -30, 0.0, 0.2, 200, None, -0.4, None),
        # the Russians line up their own ships and sink them
        ("token_wood", 3.64, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.1, None),
        ("cloth_whoosh", 4.05, 0.2, 0.8, -31, 0.05, 0.3, 250, None, (0.2, -0.2), None),
        ("sink_splash", 4.50, 0.0, 2.0, -27, 0.1, 0.8, 80, None, -0.1, None),
        ("bubbles", 5.10, 0.0, 1.6, -30, 0.1, 0.6, 150, None, 0.2, None),
        ("timber_fall", 5.70, 0.0, 1.4, -30, 0.0, 0.6, 120, None, 0.1, None),
        ("cloth_whoosh", 6.65, 0.1, 0.8, -31, 0.05, 0.3, 250, None, (-0.2, 0.2), None),
        # two admirals killed
        ("token_wood", 8.00, 0.0, 0.4, -29, 0.0, 0.2, 200, None, -0.3, None),
        ("token_wood", 8.86, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.3, None),
        ("bell_toll", 10.20, 0.0, 2.2, -30, 0.0, 1.0, 150, None, 0.0, None),
        # September 1855: the south side is given up
        ("token_wood", 11.20, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.5, None),
        ("fire_low", 14.40, 0.0, 2.4, -32, 0.4, 0.8, 150, None, (-0.2, 0.2), None),
        ("explosion", 14.60, 0.0, 1.6, -32, 0.0, 0.8, 60, None, 0.2, None),
        ("steps_loop", 15.10, 0.0, 1.8, -31, 0.2, 0.5, 120, None, (0.0, 0.2), None),
        ("hit", 15.75, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.1, None),
        # bullets vs disease
        ("cloth_whoosh", 16.20, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("gun_distant", 18.40, 0.0, 1.0, -30, 0.0, 0.5, 150, None, -0.3, None),
        ("pencil", 19.05, 0.0, 0.4, -29, 0.0, 0.2, 300, None, -0.3, None),
        ("token_wood", 19.30, 0.0, 0.4, -28, 0.0, 0.2, 200, None, 0.3, None),
        ("lowboom", 19.35, 0.0, 1.2, -30, 0.0, 0.6, 40, None, 0.0, None),
        # off to Paris
        ("cloth_whoosh", 20.50, 0.2, 0.6, -31, 0.05, 0.3, 250, None, (0.3, -0.4), None),
    ]),
    50: dict(dur=38.87, vo=(1000.69, 1039.56), cues=[
        # the allied fleets cross from Varna and land
        ("sea_waves", 0.00, 0.0, 3.6, -31, 0.3, 0.8, 150, 6000, (-0.3, 0.3), None),
        ("cloth_whoosh", 0.20, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.4, 0.3), None),
        ("token_wood", 1.72, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.2, None),
        ("army_gear", 2.25, 0.0, 1.6, -31, 0.2, 0.5, 150, None, 0.1, None),
        # down onto Sevastopol, Catherine's base, the fleet
        ("cloth_whoosh", 3.55, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("token_wood", 5.30, 0.0, 0.4, -29, 0.0, 0.2, 200, None, -0.3, None),
        ("chain", 6.40, 0.0, 1.4, -31, 0.0, 0.6, 200, None, 0.1, None),
        ("token_wood", 7.72, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.3, None),
        # the siege begins; the day counter
        ("gun_distant", 10.65, 0.0, 1.8, -29, 0.0, 0.7, 100, None, -0.2, None),
        ("rumble", 10.70, 0.0, 3.0, -33, 0.3, 0.8, 60, 4000, 0.0, None),
        ("clock_loop", 11.45, 0.0, 1.8, -32, 0.1, 0.4, 200, None, 0.3, None),
        # in the trenches
        ("cloth_whoosh", 13.20, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("wind_gusty", 13.40, 0.0, 5.0, -34, 0.5, 0.8, 200, 6000, (0.3, -0.3), None),
        ("gun_distant", 14.20, 0.0, 1.6, -31, 0.0, 0.6, 100, None, 0.3, None),
        ("army_gear", 14.50, 0.0, 2.5, -34, 0.3, 0.6, 150, None, -0.2, None),
        ("shell_hit", 15.85, 0.0, 1.4, -30, 0.0, 0.6, 80, None, 0.4, None),
        ("cloth_whoosh", 18.20, 0.1, 0.8, -31, 0.05, 0.3, 250, None, (0.2, -0.2), None),
        # the allies had: rifles, steamships, the telegraph, a railway
        ("gun_distant", 21.15, 0.0, 1.2, -29, 0.0, 0.5, 150, None, 0.4, None),
        ("token_wood", 21.20, 0.0, 0.4, -30, 0.0, 0.2, 200, None, 0.6, None),
        ("whistle", 21.86, 0.0, 1.0, -32, 0.0, 0.4, 400, None, 0.4, None),
        ("token_wood", 21.86, 0.0, 0.4, -30, 0.0, 0.2, 200, None, 0.6, None),
        ("tick", 23.68, 0.0, 0.3, -29, 0.0, 0.1, 300, None, 0.5, None),
        ("tick", 23.84, 0.0, 0.3, -30, 0.0, 0.1, 300, None, 0.5, None),
        ("tick", 24.06, 0.0, 0.3, -29, 0.0, 0.1, 300, None, 0.5, None),
        ("token_wood", 27.33, 0.0, 0.4, -30, 0.0, 0.2, 200, None, 0.6, None),
        ("hammer_wood", 27.45, 0.0, 0.4, -29, 0.0, 0.2, 150, None, 0.3, None),
        ("hammer_wood", 27.80, 0.0, 0.4, -30, 0.0, 0.2, 150, None, 0.3, None),
        ("hammer_wood", 28.15, 0.0, 0.4, -29, 0.0, 0.2, 150, None, 0.3, None),
        # Russia: old muskets
        ("cloth_whoosh", 29.70, 0.1, 0.8, -31, 0.05, 0.3, 250, None, (0.3, -0.4), None),
        ("token_wood", 31.80, 0.0, 0.4, -29, 0.0, 0.2, 200, None, -0.6, None),
        ("leather", 31.90, 0.0, 0.9, -32, 0.0, 0.4, 200, None, -0.5, None),
        # no railway south; months on foot
        ("cloth_whoosh", 32.75, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.3, 0.3), None),
        ("hit", 34.33, 0.0, 0.4, -28, 0.0, 0.2, 150, None, 0.2, None),
        ("steps_loop", 35.55, 0.0, 3.3, -30, 0.3, 0.6, 120, None, (0.2, -0.2), None),
        ("token_wood", 37.10, 0.0, 0.4, -29, 0.0, 0.2, 200, None, -0.5, None),
    ]),
    49: dict(dur=34.64, vo=(966.05, 1000.69), cues=[
        # 1853: the Ottoman Empire lights up, Russia crosses the Prut
        ("cloth_whoosh", 1.20, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (-0.3, 0.3), None),
        ("army_gear", 1.95, 0.0, 2.2, -31, 0.2, 0.6, 150, None, -0.2, None),
        ("trot", 2.00, 0.4, 2.2, -32, 0.3, 0.6, 120, None, -0.2, None),
        # Nicholas I and his letter
        ("cloth_whoosh", 2.80, 0.2, 0.8, -31, 0.05, 0.3, 250, None, 0.3, None),
        ("page_flip", 5.15, 0.0, 0.7, -25, 0.0, 0.2, 200, None, 0.2, None),
        ("cloth_whoosh", 5.40, 0.1, 1.2, -33, 0.1, 0.5, 300, None, (0.3, -0.2), None),
        ("token_wood", 6.17, 0.0, 0.4, -30, 0.0, 0.2, 200, None, 0.2, None),
        ("token_wood", 7.70, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.2, None),
        # the Sultan refuses
        ("paper_rip", 10.52, 0.0, 0.8, -24, 0.0, 0.3, 200, None, -0.1, None),
        ("hit", 10.62, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.1, None),
        # Nakhimov crosses to Sinop
        ("cloth_whoosh", 11.30, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (-0.3, 0.3), None),
        ("sea_waves", 11.50, 0.0, 4.4, -31, 0.5, 0.8, 150, 6000, (-0.2, 0.2), None),
        ("wind_gusty", 11.60, 0.0, 4.2, -35, 0.6, 0.8, 200, 6000, (0.3, -0.3), None),
        ("cloth_whoosh", 15.20, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        # Sinop bay: the Russian line opens fire
        ("broadside", 16.55, 0.0, 2.0, -27, 0.0, 0.8, 80, None, 0.3, None),
        ("gun_distant", 16.95, 0.0, 1.6, -30, 0.0, 0.6, 100, None, 0.1, None),
        ("explosion", 17.25, 0.0, 2.0, -27, 0.0, 0.9, 60, None, -0.2, None),
        ("fire_big", 17.40, 0.0, 5.0, -31, 0.5, 1.0, 150, None, (-0.2, 0.2), None),
        # the Veo shot: shells
        ("broadside", 18.10, 0.0, 2.0, -27, 0.0, 0.8, 80, None, -0.2, None),
        ("explosion", 19.10, 0.0, 2.0, -28, 0.0, 0.9, 60, None, 0.1, None),
        ("sink_blast", 20.10, 0.0, 2.2, -25, 0.0, 1.0, 50, None, 0.0, None),
        ("debris", 20.35, 0.0, 1.5, -29, 0.0, 0.7, 150, None, 0.1, None),
        # the victory turns upside down
        ("token_wood", 22.98, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.0, None),
        ("ratchet", 23.40, 0.0, 0.6, -30, 0.0, 0.2, 300, None, 0.0, None),
        # a London paper
        ("cloth_whoosh", 24.35, 0.1, 0.8, -30, 0.05, 0.3, 250, None, (0.2, -0.2), None),
        ("page_flip", 24.50, 0.0, 0.7, -24, 0.0, 0.2, 200, None, 0.0, None),
        ("lowboom", 26.05, 0.0, 1.4, -29, 0.0, 0.7, 40, None, 0.0, None),
        # Britain and France
        ("cloth_whoosh", 25.60, 0.2, 1.0, -31, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("token_wood", 27.28, 0.0, 0.4, -29, 0.0, 0.2, 200, None, -0.4, None),
        ("token_wood", 28.26, 0.0, 0.4, -29, 0.0, 0.2, 200, None, -0.2, None),
        ("cloth_whoosh", 30.85, 0.1, 0.8, -31, 0.05, 0.3, 250, None, 0.3, None),
        ("sea_waves", 32.55, 0.0, 2.1, -31, 0.3, 0.6, 150, 6000, (-0.4, 0.2), None),
        ("cloth_whoosh", 32.60, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.4, 0.2), None),
        ("lowboom", 33.30, 0.0, 1.3, -27, 0.0, 0.6, 40, None, 0.0, None),
    ]),
    48: dict(dur=20.10, vo=(945.95, 966.05), cues=[
        # the victory party in St Petersburg
        ("bell_toll", 0.95, 0.0, 2.6, -31, 0.0, 1.0, 150, None, 0.2, None),
        ("fire_ignite", 1.00, 0.0, 0.8, -32, 0.0, 0.3, 300, None, 0.2, None),
        ("fire_ignite", 1.40, 0.0, 0.8, -33, 0.0, 0.3, 300, None, 0.3, None),
        ("cloth_whoosh", 2.30, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        # into the industrial town
        ("rumble", 2.70, 0.0, 3.0, -33, 0.3, 0.6, 60, 4000, 0.0, None),
        ("ratchet", 3.40, 0.0, 1.2, -34, 0.1, 0.4, 300, None, -0.2, None),
        ("cloth_whoosh", 5.40, 0.2, 0.8, -31, 0.05, 0.3, 250, None, (-0.2, 0.2), None),
        # railways, steamships, factories
        ("hammer_wood", 6.40, 0.0, 0.4, -29, 0.0, 0.2, 150, None, -0.3, None),
        ("hammer_wood", 6.75, 0.0, 0.4, -30, 0.0, 0.2, 150, None, 0.0, None),
        ("hammer_wood", 7.10, 0.0, 0.4, -29, 0.0, 0.2, 150, None, 0.3, None),
        ("sea_waves", 7.40, 0.0, 2.6, -34, 0.3, 0.6, 150, 6000, (-0.3, 0.3), None),
        ("whistle", 8.35, 0.0, 1.0, -33, 0.0, 0.4, 400, None, 0.2, None),
        ("token_wood", 9.36, 0.0, 0.4, -29, 0.0, 0.2, 200, None, -0.2, None),
        ("token_wood", 9.62, 0.0, 0.4, -30, 0.0, 0.2, 200, None, 0.0, None),
        ("token_wood", 9.88, 0.0, 0.4, -29, 0.0, 0.2, 200, None, 0.2, None),
        ("hammer_wood", 10.20, 0.0, 0.5, -29, 0.0, 0.2, 150, None, 0.1, None),
        # Russia: horses and sails
        ("cloth_whoosh", 11.00, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (-0.3, 0.3), None),
        ("trot", 12.20, 0.0, 3.6, -30, 0.3, 0.8, 120, None, (0.3, -0.3), None),
        ("snort_a", 13.00, 0.0, 0.8, -32, 0.0, 0.3, 200, None, 0.2, None),
        ("sea_waves", 13.60, 0.0, 3.0, -33, 0.4, 0.8, 150, 6000, (0.2, -0.2), None),
        ("leather", 13.70, 0.0, 1.0, -32, 0.1, 0.4, 200, None, -0.1, None),
        # how far behind? 1853
        ("tick", 15.40, 0.0, 0.3, -29, 0.0, 0.1, 300, None, -0.2, None),
        ("tick", 16.10, 0.0, 0.3, -29, 0.0, 0.1, 300, None, 0.2, None),
        ("clock_loop", 16.40, 0.0, 2.1, -33, 0.2, 0.4, 200, None, 0.0, None),
        ("lowboom", 18.50, 0.0, 1.6, -27, 0.0, 0.8, 40, None, 0.0, None),
    ]),
    47: dict(dur=22.06, vo=(923.89, 945.95), cues=[
        # Russia turns and gives chase across Europe
        ("cloth_whoosh", 0.60, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("trot", 2.00, 0.0, 6.4, -31, 0.4, 0.8, 120, None, (0.4, -0.4), None),
        ("army_gear", 2.10, 0.0, 6.2, -33, 0.4, 0.8, 150, None, (0.4, -0.4), None),
        ("gun_distant", 4.85, 0.0, 1.8, -30, 0.1, 0.7, 120, None, -0.1, None),
        ("cloth_whoosh", 7.65, 0.1, 0.8, -32, 0.05, 0.3, 250, None, -0.3, None),
        ("cloth_whoosh", 8.10, 0.1, 0.8, -32, 0.05, 0.3, 250, None, 0.3, None),
        # Alexander rides into Paris
        ("page_flip", 8.86, 0.0, 0.7, -25, 0.0, 0.2, 200, None, 0.0, None),
        ("trot", 9.00, 0.5, 3.0, -28, 0.2, 0.6, 120, None, (-0.3, 0.3), None),
        ("whinny", 10.20, 0.0, 1.3, -31, 0.0, 0.5, 200, None, 0.3, None),
        # Russia at its height; the pieces it added
        ("cloth_whoosh", 12.10, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("lowboom", 12.36, 0.0, 1.4, -28, 0.0, 0.7, 40, None, 0.0, None),
        ("hammer_wood", 15.45, 0.0, 0.5, -27, 0.0, 0.2, 150, None, -0.2, None),
        ("hammer_wood", 17.45, 0.0, 0.5, -27, 0.0, 0.2, 150, None, 0.2, None),
        ("hammer_wood", 19.30, 0.0, 0.5, -27, 0.0, 0.2, 150, None, -0.1, None),
    ]),
    46: dict(dur=27.73, vo=(896.16, 923.89), cues=[
        # the turn back west; the food is gone
        ("wind_arctic", 0.00, 0.0, 7.3, -34, 0.5, 0.6, 150, 7000, (-0.3, 0.3), None),
        ("cloth_whoosh", 0.55, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("token_wood", 0.70, 0.0, 0.5, -29, 0.0, 0.2, 200, None, 0.3, None),
        ("steps_loop", 0.90, 0.0, 6.2, -31, 0.5, 0.8, 120, None, (0.3, -0.3), None),
        ("grain_sack", 1.35, 0.0, 1.0, -27, 0.0, 0.4, 150, None, -0.2, None),
        ("hit", 2.28, 0.0, 0.4, -30, 0.0, 0.2, 150, None, -0.2, None),
        # the Cossacks strike
        ("gallop_sand", 3.55, 0.0, 3.4, -28, 0.2, 0.8, 150, None, (-0.4, 0.4), None),
        ("hit", 4.30, 0.0, 0.4, -31, 0.0, 0.2, 150, None, -0.3, None),
        ("whinny", 4.60, 0.0, 1.2, -31, 0.0, 0.4, 200, None, 0.3, None),
        ("hit", 5.26, 0.0, 0.4, -31, 0.0, 0.2, 150, None, 0.3, None),
        ("hit", 6.22, 0.0, 0.4, -31, 0.0, 0.2, 150, None, -0.2, None),
        # the cold: the blizzard
        ("wind_arctic", 7.10, 0.0, 4.6, -26, 0.4, 0.6, 120, None, (-0.4, 0.4), None),
        ("snow_steps", 7.20, 0.0, 4.4, -28, 0.3, 0.6, 150, None, (0.2, -0.2), None),
        ("leather", 8.60, 0.0, 0.8, -32, 0.05, 0.3, 200, None, 0.4, None),
        # the band drawn: in, then back
        ("cloth_whoosh", 11.55, 0.2, 0.9, -31, 0.05, 0.4, 250, None, 0.0, None),
        ("pencil", 11.80, 0.0, 1.2, -29, 0.0, 0.3, 300, None, (-0.4, 0.4), None),
        ("pencil", 12.10, 0.0, 2.6, -31, 0.0, 0.5, 300, None, (0.4, -0.4), None),
        ("token_wood", 13.55, 0.0, 0.5, -28, 0.0, 0.2, 200, None, -0.4, None),
        # General Winter? struck out
        ("wind_arctic", 15.20, 0.0, 1.6, -33, 0.2, 0.6, 200, 7000, 0.0, None),
        ("pencil", 19.25, 0.0, 0.6, -26, 0.0, 0.2, 300, None, 0.0, None),
        ("hammer_wood", 21.58, 0.0, 0.5, -26, 0.0, 0.2, 150, None, 0.3, None),
        # 35 days in Moscow; the supply line snaps
        ("page_flip", 24.28, 0.0, 0.6, -29, 0.0, 0.2, 300, None, 0.4, None),
        ("paper_rip", 26.20, 0.0, 0.7, -27, 0.0, 0.3, 200, None, -0.3, None),
        ("hit", 26.25, 0.0, 0.4, -30, 0.0, 0.2, 150, None, -0.3, None),
        ("hit", 26.40, 0.0, 0.4, -30, 0.0, 0.2, 150, None, 0.0, None),
        ("hit", 26.55, 0.0, 0.4, -30, 0.0, 0.2, 150, None, 0.3, None),
    ]),
    45: dict(dur=21.25, vo=(874.91, 896.16), cues=[
        # the French march in
        ("steps_loop", 0.00, 0.0, 1.5, -30, 0.1, 0.5, 120, None, (-0.5, 0.0), None),
        ("army_gear", 0.05, 0.0, 1.4, -32, 0.1, 0.5, 150, None, (-0.5, 0.0), None),
        ("token_wood", 0.40, 0.0, 0.5, -29, 0.0, 0.2, 200, None, 0.4, None),
        # that night, the fire
        ("fire_ignite", 2.00, 0.0, 1.2, -27, 0.0, 0.4, 150, None, 0.0, None),
        ("fire_big", 2.40, 0.0, 5.3, -27, 0.4, 0.6, 80, None, (-0.3, 0.3), None),
        ("timber_fall", 4.60, 0.0, 1.6, -29, 0.0, 0.6, 100, None, 0.3, None),
        # a city of ash; who lit it?
        ("cloth_whoosh", 7.50, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("wind_gusty", 7.60, 0.0, 3.4, -35, 0.4, 0.8, 150, 6000, (0.3, -0.3), None),
        ("token_wood", 7.65, 0.0, 0.5, -28, 0.0, 0.2, 200, None, 0.0, None),
        ("token_wood", 8.20, 0.0, 0.5, -29, 0.0, 0.2, 200, None, -0.4, None),
        ("token_wood", 8.60, 0.0, 0.5, -29, 0.0, 0.2, 200, None, 0.0, None),
        ("token_wood", 9.15, 0.0, 0.5, -29, 0.0, 0.2, 200, None, 0.4, None),
        # the Kremlin room: the fire beyond the windows
        ("page_flip", 10.99, 0.0, 0.7, -25, 0.0, 0.2, 200, None, 0.0, None),
        ("fire_low", 11.10, 0.0, 6.1, -30, 0.5, 0.8, 200, 6000, 0.5, None),
        ("page_flip", 15.05, 0.0, 0.6, -30, 0.0, 0.2, 300, None, 0.4, None),
        # the board: a month goes by, the letter never comes
        ("cloth_whoosh", 17.25, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("page_flip", 17.40, 0.0, 0.5, -29, 0.0, 0.2, 300, None, 0.3, None),
        ("page_flip", 17.80, 0.0, 0.5, -30, 0.0, 0.2, 300, None, 0.3, None),
        ("page_flip", 18.20, 0.0, 0.5, -30, 0.0, 0.2, 300, None, 0.3, None),
        ("paper_rip", 19.85, 0.0, 0.7, -27, 0.0, 0.3, 200, None, -0.1, None),
        ("wind_arctic", 20.40, 0.0, 0.85, -33, 0.4, 0.2, 150, 7000, (-0.3, 0.3), None),
    ]),
    44: dict(dur=15.51, vo=(859.4, 874.91), cues=[
        # the armies fall back to Fili
        ("steps_loop", 0.40, 0.0, 1.9, -31, 0.3, 0.6, 120, None, (-0.4, 0.3), None),
        ("token_wood", 1.00, 0.0, 0.5, -29, 0.0, 0.2, 200, None, 0.3, None),
        # the hut stands up
        ("page_flip", 1.95, 0.0, 0.7, -25, 0.0, 0.2, 200, None, 0.0, None),
        ("fire_low", 2.10, 0.0, 8.6, -35, 0.6, 0.8, 300, 5000, -0.5, None),
        ("leather", 3.40, 0.0, 0.8, -31, 0.05, 0.3, 200, None, -0.3, None),
        ("token_wood", 6.00, 0.0, 0.5, -29, 0.0, 0.2, 200, None, -0.3, None),
        ("token_wood", 7.20, 0.0, 0.5, -29, 0.0, 0.2, 200, None, 0.3, None),
        ("leather", 8.30, 0.2, 0.8, -31, 0.05, 0.3, 200, None, 0.4, None),
        ("lowboom", 10.00, 0.0, 1.3, -29, 0.0, 0.6, 40, None, 0.0, None),
        # folds down over Moscow; the city is let go; the army marches out
        ("cloth_whoosh", 10.70, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("hammer_wood", 13.35, 0.0, 0.5, -26, 0.0, 0.2, 150, None, -0.1, None),
        ("steps_loop", 13.80, 0.0, 1.7, -29, 0.2, 0.5, 120, None, (0.0, 0.6), None),
        ("army_gear", 13.85, 0.0, 1.6, -31, 0.2, 0.5, 150, None, (0.0, 0.6), None),
    ]),
    43: dict(dur=9.78, vo=(849.62, 859.4), cues=[
        # down onto the field
        ("token_wood", 0.65, 0.0, 0.5, -29, 0.0, 0.2, 200, None, -0.2, None),
        ("cloth_whoosh", 1.00, 0.2, 1.2, -29, 0.05, 0.5, 250, None, (0.3, -0.2), None),
        ("gun_distant", 2.00, 0.0, 0.8, -31, 0.1, 0.4, 150, 5000, -0.3, None),
        # the guns of Borodino
        ("broadside", 2.43, 0.0, 1.6, -24, 0.0, 0.8, 60, None, -0.4, None),
        ("gun_distant", 2.60, 0.0, 4.5, -29, 0.3, 0.6, 100, None, (0.4, -0.4), None),
        ("broadside", 3.63, 0.2, 1.4, -27, 0.0, 0.7, 60, None, 0.3, None),
        ("broadside", 4.93, 0.0, 1.5, -26, 0.0, 0.7, 60, None, -0.1, None),
        ("rumble", 4.00, 0.0, 3.2, -31, 0.4, 0.8, 40, 3000, 0.0, None),
        ("broadside", 6.53, 0.0, 1.6, -23, 0.0, 0.8, 60, None, 0.1, None),
        # out onto the smoking map: who won?
        ("cloth_whoosh", 7.05, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("wind_gusty", 7.10, 0.0, 2.68, -35, 0.4, 0.8, 150, 6000, (0.3, -0.3), None),
        ("token_wood", 7.62, 0.0, 0.5, -28, 0.0, 0.2, 200, None, -0.3, None),
        ("token_wood", 8.10, 0.0, 0.5, -28, 0.0, 0.2, 200, None, 0.3, None),
    ]),
    42: dict(dur=32.66, vo=(816.96, 849.62), cues=[
        # down to the Neman; the column crosses
        ("cloth_whoosh", 0.25, 0.2, 1.3, -29, 0.05, 0.5, 250, None, (0.3, -0.2), None),
        ("sea_waves", 1.50, 0.0, 3.4, -36, 0.5, 1.0, 150, 2200, -0.2, None),
        ("steps_loop", 2.00, 0.0, 4.6, -28, 0.4, 0.8, 120, None, (-0.4, 0.3), None),
        ("army_gear", 2.10, 0.0, 4.4, -30, 0.4, 0.8, 150, None, (-0.3, 0.3), None),
        ("token_wood", 2.62, 0.0, 0.5, -28, 0.0, 0.2, 200, None, 0.4, None),
        # the counter runs to 4.5 lakh
        ("tick", 3.90, 0.0, 1.9, -30, 0.0, 0.2, 400, None, 0.0, None),
        ("hit", 5.88, 0.0, 0.4, -26, 0.0, 0.2, 150, None, 0.0, None),
        # from many countries
        ("cloth_whoosh", 6.30, 0.0, 0.9, -31, 0.05, 0.4, 250, None, -0.5, None),
        ("cloth_whoosh", 6.75, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.0, None),
        ("cloth_whoosh", 7.20, 0.0, 0.9, -32, 0.05, 0.4, 250, None, 0.4, None),
        # about half; face to face, defeat
        ("cloth_whoosh", 11.20, 0.2, 0.9, -30, 0.05, 0.4, 250, None, 0.0, None),
        ("hit", 13.65, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.0, None),
        ("debris", 15.35, 0.0, 0.7, -29, 0.0, 0.3, 300, None, 0.1, None),
        ("hammer_wood", 15.68, 0.0, 0.5, -25, 0.0, 0.2, 150, None, 0.0, None),
        # the retreat, every day, every week
        ("steps_loop", 16.70, 0.0, 4.6, -31, 0.4, 0.8, 120, None, (0.0, 0.5), None),
        ("army_gear", 16.80, 0.0, 4.4, -33, 0.4, 0.8, 150, None, (0.0, 0.5), None),
        # the battle he wanted
        ("token_wood", 20.95, 0.0, 0.5, -28, 0.0, 0.2, 200, None, -0.2, None),
        ("cloth_whoosh", 21.90, 0.2, 0.9, -32, 0.05, 0.4, 250, None, 0.3, None),
        # the long, exhausting road
        ("steps_loop", 26.00, 0.0, 6.4, -30, 0.5, 1.0, 120, None, (-0.3, 0.3), None),
        ("wind_gusty", 26.10, 0.0, 6.2, -35, 0.8, 1.2, 150, 6000, (0.3, -0.3), None),
        ("bell_toll", 31.45, 0.0, 1.2, -31, 0.0, 0.5, 150, None, 0.4, None),
    ]),
    41: dict(dur=34.31, vo=(782.65, 816.96), cues=[
        # the friendship flips
        ("cloth_whoosh", 1.20, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("token_wood", 1.45, 0.0, 0.5, -27, 0.0, 0.2, 200, None, 0.0, None),
        ("token_wood", 2.35, 0.0, 0.5, -28, 0.0, 0.2, 200, None, -0.3, None),
        # Napoleon's Europe spreads
        ("rumble", 4.50, 0.0, 2.6, -33, 0.4, 1.0, 40, 3000, (-0.4, 0.2), None),
        ("cloth_whoosh", 4.60, 0.0, 1.6, -31, 0.1, 0.6, 250, None, (-0.3, 0.3), None),
        ("token_wood", 8.00, 0.0, 0.5, -28, 0.0, 0.2, 200, None, 0.4, None),
        # Britain; ships turned away as the ports lock
        ("token_wood", 11.40, 0.0, 0.5, -29, 0.0, 0.2, 200, None, -0.4, None),
        ("sea_waves", 14.40, 0.0, 4.2, -32, 0.6, 1.0, 150, 7000, (-0.5, 0.2), None),
        ("ratchet", 15.96, 0.0, 0.3, -30, 0.0, 0.1, 400, None, -0.6, None),
        ("ratchet", 16.13, 0.0, 0.3, -30, 0.0, 0.1, 400, None, -0.4, None),
        ("ratchet", 16.30, 0.0, 0.3, -30, 0.0, 0.1, 400, None, -0.2, None),
        ("ratchet", 16.47, 0.0, 0.3, -30, 0.0, 0.1, 400, None, 0.0, None),
        ("ratchet", 16.64, 0.0, 0.3, -30, 0.0, 0.1, 400, None, 0.2, None),
        ("ratchet", 16.81, 0.0, 0.3, -30, 0.0, 0.1, 400, None, 0.4, None),
        ("ratchet", 16.98, 0.0, 0.3, -30, 0.0, 0.1, 400, None, 0.6, None),
        # Russia's ports lock; its trade sinks
        ("ratchet", 18.02, 0.0, 0.3, -28, 0.0, 0.1, 400, None, 0.2, None),
        ("chain", 18.05, 0.0, 0.8, -31, 0.0, 0.3, 300, None, 0.2, None),
        ("ratchet", 18.22, 0.0, 0.3, -28, 0.0, 0.1, 400, None, 0.4, None),
        ("subdrop", 20.48, 0.0, 1.4, -27, 0.0, 0.6, 30, None, 0.0, None),
        # Alexander breaks the locks; ships sail in
        ("chain", 25.40, 0.0, 1.0, -27, 0.0, 0.4, 300, None, 0.3, None),
        ("hit", 25.45, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.3, None),
        ("sea_waves", 25.70, 1.0, 3.2, -31, 0.4, 0.9, 150, 7000, (0.0, 0.4), None),
        # an open challenge
        ("lowboom", 28.13, 0.0, 1.4, -27, 0.0, 0.7, 40, None, 0.0, None),
        ("bell_toll", 28.35, 0.0, 1.8, -32, 0.0, 0.9, 150, None, 0.3, None),
        # toward Russia, 1812
        ("army_gear", 30.60, 0.0, 3.4, -30, 0.4, 0.8, 120, None, (-0.4, 0.3), None),
        ("rumble", 30.70, 0.0, 3.0, -32, 0.5, 0.8, 40, 3000, 0.0, None),
        ("hit", 33.00, 0.0, 0.5, -24, 0.0, 0.25, 150, None, 0.0, None),
        ("lowboom", 33.02, 0.0, 1.3, -27, 0.0, 0.7, 40, None, 0.0, None),
    ]),
    40: dict(dur=28.05, vo=(754.6, 782.65), cues=[
        # Paul's order
        ("cloth_whoosh", 0.10, 0.2, 1.4, -29, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("page_flip", 0.65, 0.0, 0.7, -24, 0.0, 0.2, 200, None, 0.4, None),
        ("pencil", 2.80, 0.0, 1.0, -25, 0.0, 0.3, 300, None, 0.4, None),
        # into the Cossacks
        ("cloth_whoosh", 4.20, 0.2, 1.0, -28, 0.05, 0.4, 250, None, 0.0, None),
        ("wind_arctic", 4.35, 0.0, 8.4, -31, 0.4, 1.2, 150, 7000, (-0.3, 0.3), None),
        ("trot", 4.40, 0.0, 5.4, -27, 0.3, 0.5, 120, None, 0.1, None),
        ("snort_a", 5.90, 0.0, 0.8, -29, 0.0, 0.3, 200, None, -0.3, None),
        ("snort_b", 8.30, 0.0, 0.8, -29, 0.0, 0.3, 200, None, 0.3, None),
        # on the board: the column rides on
        ("trot", 9.75, 2.0, 3.0, -33, 0.3, 0.8, 150, 6000, 0.0, None),
        ("hit", 12.05, 0.0, 0.4, -29, 0.0, 0.2, 150, None, 0.4, None),
        # March 1801: the castle at night
        ("cloth_whoosh", 14.60, 0.2, 1.0, -29, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("fire_low", 14.80, 0.0, 3.6, -34, 0.4, 0.6, 300, 6000, -0.5, None),
        ("steps_loop", 14.90, 0.0, 3.3, -28, 0.2, 0.5, 120, None, (-0.4, 0.4), None),
        ("lowboom", 17.30, 0.0, 1.4, -26, 0.0, 0.7, 40, None, 0.0, None),
        # the medallion cracks; the crown passes
        ("debris", 18.30, 0.0, 0.7, -29, 0.0, 0.3, 300, None, -0.2, None),
        ("hit", 18.32, 0.0, 0.4, -27, 0.0, 0.2, 150, None, -0.2, None),
        ("cloth_whoosh", 19.95, 0.3, 0.8, -31, 0.05, 0.3, 250, None, (-0.2, 0.2), None),
        ("bell_toll", 20.30, 0.0, 1.5, -33, 0.0, 0.8, 150, None, 0.2, None),
        # the recall rides out; the column halts and turns
        ("gallop_sand", 21.90, 0.0, 2.4, -29, 0.2, 0.6, 150, None, (-0.4, 0.3), None),
        ("whinny", 24.60, 0.0, 1.4, -29, 0.0, 0.5, 200, None, 0.3, None),
        ("trot", 25.10, 1.0, 1.6, -33, 0.3, 0.6, 150, 6000, 0.3, None),
        # the attack that never happened
        ("hit", 26.55, 0.0, 0.5, -24, 0.0, 0.25, 150, None, 0.2, None),
        ("lowboom", 26.57, 0.0, 1.4, -28, 0.0, 0.7, 40, None, 0.0, None),
    ]),
    39: dict(dur=18.9, vo=(735.7, 754.6), cues=[
        # back to the promise: rewind
        ("cloth_whoosh", 0.10, 0.2, 1.5, -29, 0.05, 0.6, 250, None, (0.3, -0.3), None),
        ("clock_loop", 1.60, 0.0, 1.9, -30, 0.1, 0.4, 300, None, 0.0, None),
        ("lowboom", 3.85, 0.0, 1.2, -29, 0.0, 0.6, 40, None, 0.0, None),
        # Paul, crowned
        ("cloth_whoosh", 4.70, 0.2, 1.2, -30, 0.05, 0.5, 250, None, (-0.2, 0.3), None),
        ("token_wood", 5.56, 0.0, 0.3, -25, 0.0, 0.1, 150, None, 0.3, None),
        ("bell_toll", 7.05, 0.0, 1.4, -33, 0.0, 0.8, 150, None, 0.3, None),
        # the friendship line, the handshake, Napoleon
        ("pencil", 8.45, 0.0, 0.9, -26, 0.0, 0.3, 300, None, 0.0, None),
        ("leather", 8.65, 0.0, 0.6, -24, 0.0, 0.2, 200, None, 0.0, None),
        ("token_wood", 11.90, 0.0, 0.3, -25, 0.0, 0.1, 150, None, -0.3, None),
        # one enemy: crossed swords on London
        ("cloth_whoosh", 13.10, 0.2, 0.9, -30, 0.05, 0.4, 250, None, (0.2, -0.4), None),
        ("hit", 14.20, 0.0, 0.5, -24, 0.0, 0.25, 150, None, -0.4, None),
        ("chain", 14.22, 0.5, 0.35, -30, 0.0, 0.15, 300, None, -0.4, None),
        # London to India by sea; wealth
        ("cloth_whoosh", 16.00, 0.2, 1.4, -29, 0.05, 0.5, 250, None, (-0.4, 0.4), None),
        ("sea_waves", 16.10, 3.0, 2.0, -32, 0.4, 0.6, 150, 5000, 0.2, None),
        ("coins", 17.15, 0.0, 1.0, -27, 0.0, 0.4, 300, None, 0.3, None),
        ("coin_pouch", 17.60, 0.0, 0.8, -28, 0.0, 0.3, 200, None, 0.3, None),
        ("lowboom", 17.88, 0.0, 1.0, -30, 0.0, 0.6, 40, None, 0.0, None),
    ]),
    38: dict(dur=14.5, vo=(721.2, 735.7), cues=[
        # Catherine rises; her bar counts up
        ("cloth_whoosh", 0.10, 0.2, 1.2, -29, 0.05, 0.5, 250, None, (0.4, 0.1), None),
        ("clock_loop", 2.30, 0.0, 1.7, -32, 0.1, 0.4, 300, None, -0.3, None),
        ("coins", 3.90, 0.0, 0.9, -32, 0.05, 0.4, 300, None, -0.3, None),
        # Peter's bar, the 2x mark
        ("token_wood", 4.95, 0.0, 0.3, -25, 0.0, 0.1, 150, None, -0.4, None),
        ("pencil", 6.05, 0.0, 0.5, -25, 0.0, 0.2, 300, None, -0.3, None),
        # 1613, then a great power
        ("cloth_whoosh", 7.60, 0.2, 1.3, -29, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("bell_toll", 8.25, 0.0, 1.8, -32, 0.0, 1.0, 150, None, 0.1, None),
        ("lowboom", 10.50, 0.0, 1.6, -27, 0.0, 0.8, 40, None, 0.0, None),
        ("rumble", 10.60, 0.3, 3.5, -33, 0.4, 1.0, 40, 3000, 0.0, None),
    ]),
    37: dict(dur=30.69, vo=(690.51, 721.2), cues=[
        # Catherine's gaze swings west
        ("cloth_whoosh", 0.10, 0.2, 1.4, -29, 0.05, 0.5, 250, None, (0.4, -0.2), None),
        ("cloth_whoosh", 2.40, 0.3, 1.1, -29, 0.05, 0.4, 250, None, (0.4, -0.4), None),
        # Poland-Lithuania; Poles, Lithuanians
        ("cloth_whoosh", 3.75, 0.2, 1.0, -31, 0.05, 0.4, 250, None, 0.0, None),
        ("token_wood", 5.15, 0.0, 0.3, -25, 0.0, 0.1, 150, None, -0.3, None),
        ("token_wood", 6.00, 0.0, 0.3, -25, 0.0, 0.1, 150, None, 0.3, None),
        # cracks; the crown and the lords fall out
        ("debris", 8.80, 0.0, 1.6, -33, 0.1, 0.6, 300, None, 0.0, None),
        ("token_wood", 11.30, 0.0, 0.3, -24, 0.0, 0.1, 150, None, -0.1, None),
        ("hit", 12.00, 0.0, 0.4, -29, 0.0, 0.2, 150, None, -0.4, None),
        ("hit", 12.25, 0.0, 0.4, -29, 0.0, 0.2, 150, None, 0.3, None),
        ("hit", 12.50, 0.0, 0.4, -29, 0.0, 0.2, 150, None, -0.2, None),
        ("hit", 12.75, 0.0, 0.4, -29, 0.0, 0.2, 150, None, 0.4, None),
        # three neighbours light up and point in
        ("lowboom", 14.30, 0.0, 1.2, -30, 0.0, 0.6, 40, None, 0.5, None),
        ("lowboom", 15.33, 0.0, 1.2, -30, 0.0, 0.6, 40, None, -0.5, None),
        ("lowboom", 15.95, 0.0, 1.2, -30, 0.0, 0.6, 40, None, 0.0, None),
        ("cloth_whoosh", 16.70, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.4, 0.4), None),
        # the seams; once, twice, three times
        ("pencil", 19.75, 0.0, 0.9, -25, 0.0, 0.3, 300, None, 0.0, None),
        ("tick", 20.73, 0.0, 0.3, -26, 0.0, 0.1, 300, None, -0.3, None),
        ("tick", 21.52, 0.0, 0.3, -26, 0.0, 0.1, 300, None, 0.0, None),
        ("tick", 21.77, 0.0, 0.3, -26, 0.0, 0.1, 300, None, 0.3, None),
        # three bites, torn off
        ("paper_rip", 22.50, 0.0, 1.0, -24, 0.0, 0.2, 200, None, 0.2, None),
        ("paper_rip", 23.58, 0.0, 1.0, -24, 0.0, 0.2, 200, None, -0.2, None),
        ("paper_rip", 24.96, 0.0, 1.0, -23, 0.0, 0.2, 200, None, 0.0, None),
        # gone from the map
        ("wind_gusty", 25.80, 0.0, 4.89, -35, 1.0, 1.2, 200, 6000, 0.0, None),
        ("pencil", 29.95, 0.0, 0.5, -24, 0.0, 0.2, 300, None, 0.2, None),
    ]),
    36: dict(dur=34.98, vo=(655.53, 690.51), cues=[
        # the string to the Sultan snaps
        ("cloth_whoosh", 0.10, 0.2, 1.3, -29, 0.05, 0.5, 250, None, (0.3, -0.2), None),
        ("chain", 1.50, 0.2, 0.9, -30, 0.1, 0.3, 150, None, -0.2, None),
        ("chain", 3.15, 0.5, 0.5, -26, 0.0, 0.25, 150, None, -0.1, None),
        ("hit", 3.20, 0.0, 0.4, -28, 0.0, 0.2, 150, None, -0.1, None),
        # freedom on paper, torn
        ("page_flip", 5.45, 0.0, 0.7, -24, 0.0, 0.2, 200, None, 0.0, None),
        ("paper_rip", 8.20, 0.0, 1.0, -22, 0.0, 0.2, 200, None, 0.0, None),
        # 1783: annexed
        ("cloth_whoosh", 8.05, 0.3, 0.8, -30, 0.05, 0.3, 250, None, -0.4, None),
        ("hit", 10.55, 0.0, 0.5, -23, 0.0, 0.25, 150, None, 0.0, None),
        ("token_wood", 10.57, 0.0, 0.3, -23, 0.0, 0.1, 150, None, 0.0, None),
        # the dive into the bay; Sevastopol
        ("cloth_whoosh", 11.70, 0.2, 1.6, -28, 0.05, 0.6, 250, None, (-0.2, 0.3), None),
        ("sea_waves", 12.80, 2.0, 6.5, -30, 0.8, 1.0, 150, 5000, 0.2, None),
        ("hammer_wood", 14.60, 0.0, 1.6, -31, 0.1, 0.5, 300, None, -0.3, None),
        ("chain", 15.60, 0.0, 1.2, -32, 0.1, 0.4, 150, None, 0.4, None),
        ("bell_toll", 17.95, 0.0, 1.6, -32, 0.0, 0.9, 150, None, 0.1, None),
        # a Turkish fort, then the port of Odessa
        ("cloth_whoosh", 18.70, 0.2, 1.3, -29, 0.05, 0.5, 250, None, (0.2, -0.3), None),
        ("token_wood", 20.30, 0.0, 0.3, -25, 0.0, 0.1, 150, None, -0.2, None),
        ("hammer_wood", 22.40, 0.2, 1.0, -30, 0.1, 0.4, 300, None, -0.2, None),
        ("token_wood", 22.55, 0.0, 0.3, -24, 0.0, 0.1, 150, None, -0.2, None),
        # wheat into ships, out to Europe
        ("grain_sack", 25.05, 0.0, 1.35, -27, 0.0, 0.3, 120, None, -0.1, None),
        ("grain_sack", 25.80, 0.0, 1.35, -29, 0.0, 0.3, 120, None, 0.1, None),
        ("sea_waves", 25.90, 5.0, 3.3, -31, 0.4, 0.8, 150, 5000, (-0.2, -0.5), None),
        ("cloth_whoosh", 26.80, 0.3, 1.0, -31, 0.05, 0.4, 250, None, (0.0, -0.4), None),
        # job 1 returns: Peter, Catherine, the tick
        ("cloth_whoosh", 27.65, 0.2, 0.8, -29, 0.03, 0.3, 250, None, 0.0, None),
        ("tick", 29.05, 0.0, 0.3, -27, 0.0, 0.1, 300, None, 0.0, None),
        ("pencil", 31.10, 0.0, 0.5, -24, 0.0, 0.2, 300, None, 0.0, None),
        ("bell_toll", 31.15, 0.0, 1.5, -32, 0.0, 0.8, 150, None, 0.2, None),
        # a road to the warm sea
        ("cloth_whoosh", 31.90, 0.2, 1.4, -29, 0.05, 0.5, 250, None, (-0.2, 0.2), None),
        ("sea_waves", 33.00, 7.0, 1.98, -31, 0.5, 0.6, 150, 6000, 0.0, None),
    ]),
    35: dict(dur=25.37, vo=(630.16, 655.53), cues=[
        # the treaty
        ("cloth_whoosh", 0.10, 0.2, 1.3, -29, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("page_flip", 0.30, 0.0, 0.7, -24, 0.0, 0.2, 200, None, 0.5, None),
        ("pencil", 3.25, 0.0, 0.5, -26, 0.0, 0.2, 300, None, 0.5, None),
        ("token_wood", 2.75, 0.0, 0.3, -25, 0.0, 0.1, 150, None, 0.3, None),
        ("token_wood", 3.05, 0.0, 0.3, -25, 0.0, 0.1, 150, None, 0.1, None),
        ("token_wood", 3.35, 0.0, 0.3, -25, 0.0, 0.1, 150, None, -0.3, None),
        # a merchant ship out through the Straits
        ("sea_waves", 4.50, 1.0, 4.4, -29, 0.4, 0.8, 150, 5000, (0.3, -0.4), None),
        ("cloth_whoosh", 5.20, 0.3, 1.0, -31, 0.05, 0.4, 250, None, (0.2, -0.3), None),
        ("pencil", 8.15, 0.0, 0.4, -26, 0.0, 0.2, 300, None, 0.5, None),
        # the narrow door
        ("cloth_whoosh", 8.95, 0.2, 1.2, -29, 0.05, 0.5, 250, None, 0.0, None),
        ("hit", 13.40, 0.0, 0.4, -27, 0.0, 0.2, 150, None, -0.2, None),
        ("token_wood", 13.42, 0.0, 0.3, -25, 0.0, 0.1, 150, None, -0.2, None),
        # the key; Constantinople
        ("ratchet", 15.90, 0.0, 0.45, -25, 0.0, 0.2, 300, None, 0.1, None),
        ("chain", 16.00, 0.4, 0.5, -30, 0.0, 0.2, 150, None, 0.1, None),
        ("bell_toll", 19.90, 0.0, 1.4, -31, 0.0, 0.8, 150, None, 0.2, None),
        # remember this: the pin drops
        ("cloth_whoosh", 21.70, 0.3, 0.6, -28, 0.03, 0.3, 250, None, 0.0, None),
        ("token_wood", 22.15, 0.0, 0.3, -22, 0.0, 0.1, 150, None, 0.0, None),
        ("lowboom", 22.17, 0.0, 1.4, -26, 0.0, 0.7, 40, None, 0.0, None),
        ("clock_loop", 23.00, 0.0, 2.3, -31, 0.2, 0.6, 200, None, 0.0, None),
    ]),
    34: dict(dur=21.49, vo=(608.67, 630.16), cues=[
        # down into the strait as night falls
        ("cloth_whoosh", 0.10, 0.2, 1.4, -29, 0.05, 0.5, 250, None, (0.3, -0.2), None),
        ("crickets", 1.00, 0.0, 6.0, -33, 0.8, 1.0, 300, None, -0.3, None),
        ("sea_waves", 1.50, 4.0, 6.5, -32, 1.0, 1.0, 150, 4000, 0.2, None),
        ("token_wood", 2.00, 0.1, 0.25, -27, 0.0, 0.1, 300, None, 0.2, None),
        ("token_wood", 2.30, 0.1, 0.25, -27, 0.0, 0.1, 300, None, 0.3, None),
        ("token_wood", 5.25, 0.1, 0.25, -27, 0.0, 0.1, 300, None, -0.4, None),
        # the fire-ships light up and drift in
        ("fire_ignite", 5.70, 0.0, 1.5, -25, 0.0, 0.6, 100, None, -0.3, None),
        ("fire_low", 6.00, 0.0, 2.2, -28, 0.3, 0.6, 150, None, -0.2, None),
        # V12: the harbour burns
        ("cloth_whoosh", 7.85, 0.3, 0.8, -28, 0.03, 0.4, 250, None, 0.0, None),
        ("fire_big", 8.00, 0.0, 5.4, -23, 0.4, 0.8, 80, None, 0.0, None),
        ("explosion", 9.60, 0.0, 2.0, -27, 0.0, 1.0, 60, 6000, -0.3, None),
        ("timber_fall", 11.20, 0.5, 1.8, -28, 0.0, 0.8, 100, None, 0.3, None),
        ("shell_hit", 12.40, 0.0, 1.0, -29, 0.0, 0.5, 100, None, -0.4, None),
        # back on the board: ship to ship
        ("page_flip", 13.20, 0.45, 0.5, -28, 0.0, 0.2, 200, None, 0.0, None),
        ("fire_low", 13.25, 0.0, 3.3, -25, 0.3, 0.9, 120, None, 0.0, None),
        ("fire_ignite", 13.40, 0.0, 1.0, -29, 0.0, 0.5, 100, None, -0.3, None),
        ("fire_ignite", 14.30, 0.2, 1.0, -29, 0.0, 0.5, 100, None, 0.1, None),
        ("fire_ignite", 15.00, 0.4, 1.0, -30, 0.0, 0.5, 100, None, 0.4, None),
        # dawn: wrecks
        ("debris", 16.10, 0.0, 1.0, -29, 0.0, 0.5, 150, None, 0.2, None),
        ("sea_waves", 16.20, 1.0, 4.5, -32, 0.8, 1.0, 150, 4000, -0.1, None),
        ("subdrop", 18.55, 0.0, 1.2, -27, 0.0, 0.5, None, None, 0.0, None),
        ("tick", 20.55, 0.0, 0.3, -24, 0.0, 0.1, 200, None, 0.0, None),
    ]),
    33: dict(dur=22.12, vo=(586.55, 608.67), cues=[
        # war again: crossed swords
        ("cloth_whoosh", 0.10, 0.2, 1.3, -29, 0.05, 0.5, 250, None, (-0.2, 0.2), None),
        ("hit", 1.28, 0.0, 0.5, -24, 0.0, 0.25, 150, None, 0.2, None),
        ("subdrop", 1.30, 0.0, 1.2, -27, 0.0, 0.5, None, None, 0.2, None),
        # Rumyantsev; the arrows; three victories on the Danube
        ("page_flip", 3.00, 0.45, 0.5, -27, 0.0, 0.2, 200, None, 0.5, None),
        ("army_gear", 4.10, 0.0, 2.0, -30, 0.2, 0.5, 150, None, (0.3, -0.3), None),
        ("gun_distant", 5.15, 0.0, 1.2, -27, 0.0, 0.6, 80, None, -0.4, None),
        ("token_wood", 5.20, 0.0, 0.3, -24, 0.0, 0.1, 150, None, -0.4, None),
        ("gun_distant", 5.55, 0.3, 1.2, -28, 0.0, 0.6, 80, None, 0.0, None),
        ("token_wood", 5.60, 0.0, 0.3, -24, 0.0, 0.1, 150, None, 0.0, None),
        ("gun_distant", 5.95, 0.0, 1.3, -27, 0.0, 0.6, 80, None, 0.1, None),
        ("token_wood", 6.00, 0.0, 0.3, -24, 0.0, 0.1, 150, None, 0.1, None),
        # the sea; no navy on the Black Sea
        ("cloth_whoosh", 8.80, 0.3, 1.2, -29, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("sea_waves", 10.30, 2.0, 2.6, -31, 0.4, 0.6, 200, 5000, 0.3, None),
        ("hit", 12.05, 0.0, 0.4, -25, 0.0, 0.2, 150, None, 0.3, None),
        # the Baltic fleet sails round Europe
        ("bell_toll", 13.95, 0.0, 1.3, -31, 0.0, 0.7, 150, None, 0.4, None),
        ("sea_waves", 14.10, 0.0, 7.6, -27, 0.5, 1.0, 150, 6000, (0.4, -0.3), None),
        ("wind_gusty", 14.40, 2.0, 7.0, -33, 0.8, 1.0, 200, 5000, (0.3, -0.3), None),
        ("cloth_whoosh", 16.00, 0.2, 1.0, -31, 0.05, 0.4, 250, None, (0.2, -0.4), None),
        ("cloth_whoosh", 18.20, 0.2, 1.0, -31, 0.05, 0.4, 250, None, (-0.4, 0.2), None),
        ("tick", 21.20, 0.0, 0.3, -24, 0.0, 0.1, 200, None, 0.0, None),
        ("lowboom", 21.25, 0.0, 0.9, -28, 0.0, 0.5, 40, None, 0.2, None),
    ]),
    32: dict(dur=18.97, vo=(567.58, 586.55), cues=[
        # the door swings open, the lock falls
        ("leather", 0.48, 0.0, 0.8, -24, 0.0, 0.3, 150, None, -0.1, None),
        ("ratchet", 0.50, 0.0, 0.4, -27, 0.0, 0.2, 300, None, -0.1, None),
        ("chain", 0.72, 0.4, 0.6, -28, 0.0, 0.3, 150, None, -0.1, None),
        # the "?" portrait flies to Germany; NOT RUSSIAN
        ("cloth_whoosh", 1.45, 0.2, 1.3, -28, 0.05, 0.5, 250, None, (0.2, -0.5), None),
        ("hit", 3.12, 0.0, 0.4, -26, 0.0, 0.2, 150, None, -0.4, None),
        ("token_wood", 3.98, 0.0, 0.3, -24, 0.0, 0.1, 150, None, -0.4, None),
        # the journey to St Petersburg; the wedding
        ("trot", 6.10, 0.0, 1.7, -31, 0.2, 0.5, 150, None, (-0.5, 0.4), None),
        ("bell_toll", 6.55, 0.0, 1.8, -30, 0.0, 1.0, 150, None, 0.3, None),
        ("token_wood", 7.85, 0.0, 0.3, -25, 0.0, 0.1, 150, None, 0.4, None),
        # 1762: the crown on Peter
        ("clock_loop", 8.90, 0.0, 0.9, -31, 0.05, 0.3, 200, None, 0.0, None),
        ("token_wood", 10.80, 0.0, 0.3, -23, 0.0, 0.1, 150, None, 0.4, None),
        ("bell_toll", 10.82, 0.0, 1.2, -31, 0.0, 0.7, 150, None, 0.4, None),
        # the crown jumps to Catherine; Peter drops off the board
        ("cloth_whoosh", 13.25, 0.3, 0.7, -28, 0.03, 0.3, 250, None, (0.4, -0.2), None),
        ("token_wood", 13.80, 0.0, 0.3, -23, 0.0, 0.1, 150, None, -0.1, None),
        ("debris", 14.45, 0.0, 0.7, -29, 0.0, 0.4, 150, None, 0.4, None),
        # the coup: the Guard cheering, the horse
        ("cloth_whoosh", 15.10, 0.3, 0.8, -28, 0.03, 0.4, 250, None, 0.0, None),
        ("army_gear", 15.20, 0.0, 2.6, -29, 0.2, 0.6, 150, None, 0.3, None),
        ("trot", 15.30, 0.5, 2.5, -27, 0.2, 0.6, 120, None, -0.3, None),
        ("snort_a", 16.10, 0.0, 0.8, -28, 0.0, 0.3, 150, None, -0.4, None),
        ("lowboom", 16.40, 0.0, 1.4, -26, 0.0, 0.7, 40, None, 0.0, None),
        ("bell_toll", 16.45, 0.0, 1.5, -30, 0.0, 0.9, 150, None, 0.2, None),
        ("page_flip", 17.90, 0.45, 0.5, -26, 0.0, 0.2, 200, None, 0.0, None),
        ("tick", 18.05, 0.0, 0.3, -24, 0.0, 0.1, 200, None, 0.0, None),
    ]),
    31: dict(dur=14.13, vo=(553.45, 567.58), cues=[
        # the door south, locked
        ("cloth_whoosh", 0.05, 0.2, 1.2, -29, 0.05, 0.5, 250, None, (0.0, -0.3), None),
        ("timber_fall", 0.72, 1.6, 0.8, -28, 0.0, 0.4, 120, 5000, -0.2, None),
        ("token_wood", 0.75, 0.0, 0.3, -24, 0.0, 0.1, 150, None, -0.2, None),
        ("ratchet", 2.80, 0.0, 0.5, -26, 0.0, 0.2, 300, None, -0.2, None),
        # 50 years go by
        ("clock_loop", 1.70, 0.0, 1.6, -30, 0.05, 0.4, 200, None, 0.0, None),
        # 1739: Azov taken again
        ("gun_distant", 5.20, 0.0, 1.3, -29, 0.0, 0.6, 80, None, 0.4, None),
        ("token_wood", 5.25, 0.0, 0.3, -24, 0.0, 0.1, 150, None, 0.4, None),
        ("gun_distant", 6.90, 0.3, 1.3, -31, 0.0, 0.6, 80, None, 0.5, None),
        # the treaty; no navy
        ("page_flip", 7.85, 0.0, 0.7, -24, 0.0, 0.2, 200, None, 0.5, None),
        ("sea_waves", 8.30, 3.0, 3.0, -34, 0.4, 0.6, 200, 5000, -0.1, None),
        ("pencil", 9.55, 0.0, 0.6, -27, 0.0, 0.2, 300, None, 0.5, None),
        ("hit", 9.85, 0.0, 0.5, -24, 0.0, 0.25, 150, None, 0.5, None),
        ("pencil", 9.95, 0.3, 0.5, -27, 0.0, 0.2, 300, None, -0.1, None),
        # the shore yes, the sea no
        ("token_wood", 11.55, 0.1, 0.3, -24, 0.0, 0.1, 200, None, -0.3, None),
        ("pencil", 11.60, 0.0, 0.6, -28, 0.0, 0.2, 300, None, 0.3, None),
        ("hit", 12.90, 0.0, 0.6, -23, 0.0, 0.3, 150, None, 0.1, None),
        ("subdrop", 12.92, 0.0, 1.2, -27, 0.0, 0.5, None, None, 0.0, None),
    ]),
    30: dict(dur=21.05, vo=(532.4, 553.45), cues=[
        # down from the empire onto the heartland; villages pop up
        ("cloth_whoosh", 0.10, 0.2, 1.4, -30, 0.1, 0.6, 250, None, (0.4, -0.2), None),
        ("token_wood", 1.36, 0.1, 0.25, -30, 0.0, 0.1, 300, None, -0.3, None),
        ("token_wood", 1.62, 0.1, 0.25, -30, 0.0, 0.1, 300, None, 0.2, None),
        ("token_wood", 1.90, 0.1, 0.25, -31, 0.0, 0.1, 300, None, 0.4, None),
        # taxes: a coin from every village, into the purse at St Petersburg
        ("coins", 4.20, 0.0, 1.0, -26, 0.0, 0.3, 300, None, 0.2, None),
        ("coins", 4.62, 0.0, 1.0, -27, 0.0, 0.3, 300, None, -0.2, None),
        ("coins", 5.00, 0.0, 1.0, -28, 0.0, 0.3, 300, None, 0.3, None),
        ("coin_pouch", 4.95, 0.4, 1.6, -25, 0.05, 0.4, 200, None, -0.4, None),
        # serfdom: the chains
        ("chain", 5.10, 0.0, 1.4, -24, 0.02, 0.4, 150, None, 0.0, None),
        ("chain", 6.10, 0.3, 1.0, -27, 0.02, 0.4, 150, None, 0.3, None),
        # the city Peter was proud of
        ("cloth_whoosh", 6.95, 0.3, 1.0, -30, 0.05, 0.4, 250, None, (0.3, -0.4), None),
        ("bell_toll", 8.95, 0.0, 1.4, -31, 0.0, 0.8, 150, None, -0.3, None),
        # the city on bones: rain on the swamp, piles hammered in
        ("cloth_whoosh", 9.70, 0.3, 0.8, -28, 0.03, 0.4, 250, None, 0.0, None),
        ("rain", 9.80, 2.0, 5.6, -25, 0.4, 0.7, 150, None, 0.0, None),
        ("hammer_wood", 10.45, 0.0, 0.5, -27, 0.0, 0.2, 120, 4000, -0.4, None),
        ("hammer_wood", 11.40, 0.0, 0.5, -29, 0.0, 0.2, 120, 3500, 0.3, None),
        ("hammer_wood", 12.30, 0.0, 0.5, -27, 0.0, 0.2, 120, 4000, -0.4, None),
        ("hammer_wood", 13.25, 0.0, 0.5, -30, 0.0, 0.2, 120, 3500, 0.3, None),
        ("lowboom", 13.35, 0.0, 1.4, -26, 0.0, 0.7, 40, None, 0.0, None),
        ("hammer_wood", 14.20, 0.0, 0.5, -28, 0.0, 0.2, 120, 4000, -0.4, None),
        ("page_flip", 14.90, 0.45, 0.5, -26, 0.0, 0.2, 200, None, 0.0, None),
        # job 1: the Baltic ticks; the coast in gold
        ("token_wood", 15.08, 0.1, 0.3, -25, 0.0, 0.1, 200, None, 0.5, None),
        ("tick", 15.90, 0.0, 0.3, -22, 0.0, 0.1, 200, None, 0.5, None),
        ("token_wood", 15.92, 0.0, 0.3, -24, 0.0, 0.1, 150, None, 0.5, None),
        ("pencil", 17.15, 0.0, 1.2, -28, 0.1, 0.3, 300, None, (-0.4, 0.2), None),
        # the south
        ("cloth_whoosh", 19.70, 0.2, 1.2, -28, 0.05, 0.5, 250, None, (0.0, 0.0), None),
        ("pencil", 19.85, 0.0, 0.9, -27, 0.05, 0.2, 300, None, 0.0, None),
        ("subdrop", 19.85, 0.0, 1.2, -27, 0.0, 0.5, None, None, 0.0, None),
    ]),
    29: dict(dur=24.67, vo=(507.73, 532.4), cues=[
        # the treaty paper; two seals
        ("page_flip", 0.42, 0.0, 0.7, -24, 0.0, 0.2, 200, None, 0.3, None),
        ("hit", 1.58, 0.0, 0.4, -24, 0.0, 0.2, 200, None, 0.1, None),
        ("token_wood", 1.60, 0.0, 0.3, -22, 0.0, 0.1, 150, None, 0.1, None),
        ("token_wood", 1.85, 0.0, 0.3, -22, 0.0, 0.1, 150, None, 0.4, None),
        # the coast drawn in gold, Vyborg to Riga
        ("pencil", 3.22, 0.0, 2.0, -28, 0.2, 0.4, 300, None, (0.4, -0.4), None),
        # 21 years; the tick
        ("clock_loop", 7.18, 0.0, 1.1, -29, 0.05, 0.3, 200, None, 0.0, None),
        ("token_wood", 9.81, 0.1, 0.3, -23, 0.0, 0.1, 200, None, 0.5, None),
        ("subdrop", 9.85, 0.0, 1.0, -28, 0.0, 0.5, None, None, 0.0, None),
        # St Petersburg: bells and a gun salute for the new Emperor
        ("cloth_whoosh", 10.27, 0.3, 0.9, -28, 0.03, 0.4, 250, None, 0.0, None),
        ("sea_waves", 10.40, 3.0, 5.0, -34, 0.5, 0.6, 200, 5000, -0.3, None),
        ("bell_toll", 10.70, 0.0, 2.4, -29, 0.0, 1.2, 150, None, 0.3, None),
        ("gun_distant", 11.60, 0.0, 1.3, -29, 0.0, 0.6, 80, None, -0.4, None),
        ("gun_distant", 12.80, 0.3, 1.3, -30, 0.0, 0.6, 80, None, -0.2, None),
        ("subdrop", 14.70, 0.0, 1.2, -26, 0.0, 0.6, None, None, 0.0, None),
        ("bell_toll", 14.72, 0.0, 1.6, -27, 0.0, 0.9, 150, None, 0.0, None),
        ("page_flip", 15.47, 0.45, 0.5, -25, 0.0, 0.2, 200, None, 0.0, None),
        # Tsardom struck out; Empire
        ("token_wood", 15.55, 0.1, 0.25, -25, 0.0, 0.1, 200, None, 0.0, None),
        ("pencil", 17.10, 0.0, 0.35, -24, 0.0, 0.1, 300, None, 0.0, None),
        ("hit", 17.85, 0.0, 0.5, -23, 0.0, 0.25, 150, None, 0.0, None),
        ("cloth_whoosh", 17.40, 0.2, 1.4, -30, 0.05, 0.6, 250, None, (-0.3, 0.5), None),
        # one crown; many lands, many peoples
        ("lowboom", 21.32, 0.0, 1.2, -27, 0.0, 0.6, 40, None, -0.4, None),
        ("token_wood", 21.34, 0.0, 0.3, -24, 0.0, 0.1, 150, None, -0.4, None),
        ("token_wood", 22.61, 0.1, 0.2, -28, 0.0, 0.08, 300, None, -0.3, None),
        ("token_wood", 22.73, 0.1, 0.2, -28, 0.0, 0.08, 300, None, 0.0, None),
        ("token_wood", 22.85, 0.1, 0.2, -29, 0.0, 0.08, 300, None, 0.3, None),
        ("token_wood", 22.97, 0.1, 0.2, -29, 0.0, 0.08, 300, None, 0.6, None),
        ("token_wood", 23.35, 0.1, 0.2, -30, 0.0, 0.08, 300, None, -0.5, None),
        ("token_wood", 23.49, 0.1, 0.2, -30, 0.0, 0.08, 300, None, -0.2, None),
        ("token_wood", 23.63, 0.1, 0.2, -30, 0.0, 0.08, 300, None, 0.1, None),
        ("token_wood", 23.77, 0.1, 0.2, -31, 0.0, 0.08, 300, None, 0.4, None),
        ("token_wood", 23.91, 0.1, 0.2, -31, 0.0, 0.08, 300, None, 0.6, None),
    ]),
    28: dict(dur=21.33, vo=(486.4, 507.73), cues=[
        # north to the Baltic; the taken coast wipes red
        ("cloth_whoosh", 0.10, 0.2, 1.4, -29, 0.05, 0.6, 250, None, (0.4, -0.4), None),
        ("rumble", 1.90, 0.0, 1.6, -30, 0.2, 0.7, None, 400, 0.0, None),
        # 1714, Gangut: fog on a calm sea, a galley rowing
        ("tick", 3.70, 0.0, 0.3, -25, 0.0, 0.1, 300, None, 0.0, None),
        ("cloth_whoosh", 4.60, 0.3, 0.9, -30, 0.03, 0.4, 250, None, 0.0, None),
        ("sea_waves", 5.00, 1.0, 5.6, -29, 0.5, 0.8, 150, 5000, (-0.2, 0.2), None),
        ("wind_arctic", 5.90, 2.0, 3.4, -34, 0.5, 0.6, 200, 4000, 0.0, None),
        ("cloth_whoosh", 5.85, 0.3, 0.8, -28, 0.03, 0.3, 250, None, 0.0, None),
        ("shell_splash", 6.60, 0.0, 0.5, -33, 0.0, 0.3, 300, 5000, -0.3, None),
        ("shell_splash", 7.40, 0.1, 0.5, -33, 0.0, 0.3, 300, 5000, 0.3, None),
        # the swarm closes; the ships are taken
        ("army_gear", 8.90, 0.0, 1.0, -30, 0.2, 0.4, 150, None, (-0.4, 0.4), None),
        ("broadside", 9.30, 0.0, 1.6, -28, 0.0, 0.8, 60, None, 0.1, None),
        ("hit", 9.71, 0.0, 0.5, -22, 0.0, 0.25, 100, None, 0.0, None),
        ("token_wood", 9.75, 0.1, 0.25, -24, 0.0, 0.1, 200, None, 0.0, None),
        # back to the river where it began; a line from the river to the sea
        ("cloth_whoosh", 10.90, 0.2, 1.2, -29, 0.05, 0.5, 250, None, (-0.3, 0.5), None),
        ("token_wood", 12.90, 0.1, 0.25, -25, 0.0, 0.1, 200, None, 0.5, None),
        ("pencil", 14.10, 0.0, 2.0, -28, 0.2, 0.4, 300, None, (0.5, -0.4), None),
        # the medal
        ("bell_toll", 18.45, 0.0, 0.9, -31, 0.0, 0.5, 800, None, 0.4, None),
        ("token_wood", 18.47, 0.0, 0.3, -24, 0.0, 0.1, 200, None, 0.4, None),
        ("subdrop", 18.60, 0.0, 1.2, -29, 0.0, 0.6, None, None, 0.0, None),
        # 1721
        ("tick", 20.64, 0.0, 0.3, -24, 0.0, 0.1, 300, None, 0.0, None),
    ]),
    27: dict(dur=22.11, vo=(464.29, 486.4), cues=[
        # south to the Ottoman lands
        ("cloth_whoosh", 0.10, 0.3, 1.0, -30, 0.03, 0.4, 250, None, (-0.4, 0.3), None),
        # Charles at Bender, whispering to the Sultan; the court stirs
        ("token_wood", 3.51, 0.1, 0.25, -25, 0.0, 0.1, 200, None, 0.2, None),
        ("pencil", 3.76, 0.0, 0.9, -28, 0.1, 0.3, 300, None, (0.2, -0.1), None),
        ("token_wood", 4.03, 0.2, 0.25, -25, 0.0, 0.1, 200, None, -0.1, None),
        ("fire_ignite", 5.95, 0.0, 1.4, -26, 0.0, 0.6, 100, None, -0.1, None),
        ("rumble", 6.00, 0.0, 2.2, -29, 0.2, 0.8, None, 400, 0.0, None),
        # 1711: the Turks march north to the Prut
        ("tick", 7.10, 0.0, 0.3, -25, 0.0, 0.1, 300, None, 0.0, None),
        ("steps_loop", 7.40, 2.0, 3.6, -28, 0.3, 0.6, 120, None, (-0.2, 0.2), None),
        ("gallop_sand", 8.20, 0.0, 2.0, -30, 0.3, 0.6, 150, None, (-0.3, 0.3), None),
        ("sea_waves", 9.90, 4.0, 2.4, -33, 0.4, 0.6, 200, 3500, 0.2, None),
        # the ring closes round Peter's camp
        ("army_gear", 10.80, 0.0, 1.6, -27, 0.1, 0.6, 150, None, (-0.5, 0.5), None),
        ("lowboom", 11.10, 0.0, 1.3, -25, 0.0, 0.6, 40, None, 0.0, None),
        # the Ottoman camp: horses, the gun crew, the slow match
        ("cloth_whoosh", 11.95, 0.3, 0.9, -28, 0.03, 0.4, 250, None, 0.0, None),
        ("whinny", 12.60, 0.0, 1.2, -32, 0.05, 0.5, 200, None, -0.5, None),
        ("fire_low", 12.30, 1.0, 2.2, -32, 0.3, 0.5, 150, None, 0.5, None),
        ("gun_distant", 13.40, 0.0, 1.0, -31, 0.0, 0.5, 80, 6000, 0.2, None),
        ("page_flip", 14.36, 0.45, 0.5, -25, 0.0, 0.2, 200, None, 0.0, None),
        # the price tag swings: Azov
        ("leather", 15.32, 0.0, 0.6, -25, 0.0, 0.2, 200, None, 0.3, None),
        ("token_wood", 15.40, 0.1, 0.25, -24, 0.0, 0.1, 200, None, 0.3, None),
        ("hit", 16.40, 0.0, 0.5, -24, 0.0, 0.25, 150, None, 0.2, None),
        ("cloth_whoosh", 16.10, 0.4, 0.9, -31, 0.05, 0.4, 250, None, (-0.3, 0.5), None),
        # Azov slips away
        ("subdrop", 21.20, 0.0, 0.9, -26, 0.0, 0.5, None, None, 0.2, None),
        ("lowboom", 21.25, 0.0, 0.85, -27, 0.0, 0.4, 40, None, 0.2, None),
    ]),
    26: dict(dur=25.89, vo=(438.4, 464.29), cues=[
        # down to Poltava, summer on the steppe
        ("cloth_whoosh", 0.15, 0.3, 1.0, -30, 0.03, 0.4, 250, None, (-0.2, 0.3), None),
        ("crickets", 0.40, 2.0, 4.2, -33, 0.5, 0.8, 300, None, 0.0, None),
        # the army blocks: four Swedish, nine Russian
        ("token_wood", 1.58, 0.1, 0.22, -27, 0.0, 0.08, 250, None, -0.5, None),
        ("token_wood", 1.70, 0.1, 0.22, -28, 0.0, 0.08, 250, None, -0.5, None),
        ("token_wood", 1.82, 0.1, 0.22, -28, 0.0, 0.08, 250, None, -0.5, None),
        ("token_wood", 2.42, 0.1, 0.22, -27, 0.0, 0.08, 250, None, 0.4, None),
        ("token_wood", 2.56, 0.1, 0.22, -28, 0.0, 0.08, 250, None, 0.4, None),
        ("token_wood", 2.70, 0.1, 0.22, -27, 0.0, 0.08, 250, None, 0.4, None),
        ("token_wood", 2.84, 0.1, 0.22, -28, 0.0, 0.08, 250, None, 0.4, None),
        ("token_wood", 2.98, 0.1, 0.22, -28, 0.0, 0.08, 250, None, 0.4, None),
        ("hit", 3.11, 0.0, 0.5, -25, 0.0, 0.25, 200, None, 0.3, None),
        # the map becomes the battlefield
        ("cloth_whoosh", 4.40, 0.3, 0.9, -28, 0.03, 0.4, 250, None, 0.0, None),
        ("gun_distant", 4.90, 0.0, 1.6, -27, 0.0, 0.8, 80, None, -0.3, None),
        ("broadside", 5.40, 0.0, 2.0, -28, 0.0, 1.0, 60, None, 0.3, None),
        ("hit", 6.35, 0.0, 0.5, -24, 0.0, 0.25, 200, None, 0.0, None),
        ("gun_distant", 6.90, 0.3, 1.4, -29, 0.0, 0.7, 80, None, 0.4, None),
        # the stretcher across the field; the drum and the flag fall
        ("steps_loop", 7.90, 3.0, 4.6, -28, 0.2, 0.6, 120, None, (0.4, -0.3), None),
        ("army_gear", 7.95, 2.0, 4.5, -31, 0.3, 0.6, 150, None, (0.4, -0.3), None),
        ("gun_distant", 8.60, 0.6, 1.4, -30, 0.0, 0.7, 80, 6000, -0.5, None),
        ("gun_distant", 10.10, 0.2, 1.4, -31, 0.0, 0.7, 80, 6000, 0.5, None),
        ("timber_fall", 11.33, 0.0, 1.0, -24, 0.0, 0.5, 100, None, -0.4, None),
        ("hit", 11.38, 0.0, 0.5, -24, 0.0, 0.25, 80, None, -0.4, None),
        ("page_flip", 12.50, 0.45, 0.5, -25, 0.0, 0.2, 200, None, 0.0, None),
        # the retreat; three days; the white flag
        ("steps_loop", 12.60, 8.0, 1.6, -31, 0.2, 0.6, 120, 6000, 0.0, None),
        ("token_wood", 12.65, 0.1, 0.25, -25, 0.0, 0.1, 200, None, 0.6, None),
        ("cloth_whoosh", 14.00, 0.5, 0.8, -26, 0.02, 0.3, 300, None, 0.0, None),
        # Charles and Mazepa ride for the Turks
        ("gallop_sand", 16.30, 0.0, 1.8, -28, 0.1, 0.6, 150, None, (0.3, -0.5), None),
        # Narva repaid: the stamp
        ("hit", 19.82, 0.0, 0.6, -18, 0.0, 0.3, 60, None, 0.0, None),
        ("token_wood", 19.83, 0.0, 0.5, -21, 0.0, 0.2, 80, 3000, 0.0, None),
        ("lowboom", 19.86, 0.0, 1.4, -25, 0.0, 0.7, 40, None, 0.0, None),
        # Sweden drains to grey
        ("subdrop", 22.40, 0.0, 1.6, -27, 0.0, 0.8, None, None, -0.3, None),
        ("rumble", 22.60, 0.0, 3.2, -31, 0.4, 1.2, None, 400, -0.3, None),
    ]),
    25: dict(dur=24.02, vo=(414.38, 438.4), cues=[
        # Charles marches back out of Poland, then into Russia
        ("steps_loop", 0.70, 1.0, 2.6, -27, 0.3, 0.6, 120, None, (-0.5, 0.2), None),
        ("army_gear", 0.80, 0.5, 2.4, -29, 0.3, 0.6, 150, None, (-0.5, 0.2), None),
        ("lowboom", 3.64, 0.0, 1.3, -27, 0.0, 0.6, 40, None, 0.2, None),
        ("steps_loop", 3.60, 5.0, 2.0, -28, 0.2, 0.6, 120, None, (0.2, 0.4), None),
        # the Cossack Hetmanate; Mazepa between Peter and Charles
        ("gallop_sand", 6.45, 0.0, 1.6, -31, 0.3, 0.6, 150, None, 0.4, None),
        ("token_wood", 7.82, 0.1, 0.3, -23, 0.0, 0.12, 200, None, 0.0, None),
        ("token_wood", 8.30, 0.2, 0.25, -26, 0.0, 0.1, 200, None, -0.5, None),
        ("hit", 9.55, 0.0, 0.4, -24, 0.0, 0.2, 400, None, -0.3, None),
        ("token_wood", 9.82, 0.1, 0.25, -26, 0.0, 0.1, 200, None, 0.5, None),
        ("pencil", 9.97, 0.0, 0.45, -27, 0.0, 0.15, 300, None, 0.3, None),
        ("subdrop", 10.69, 0.0, 1.2, -28, 0.0, 0.6, None, None, 0.0, None),
        # the convoy rolls down from Riga
        ("trot", 13.45, 0.0, 3.6, -29, 0.4, 0.5, 150, None, (-0.6, 0.0), None),
        ("army_gear", 13.60, 1.0, 3.4, -31, 0.4, 0.5, 150, 7000, (-0.6, 0.0), None),
        # the Russian strike at Lesnaya; the wagons scattered
        ("gallop_sand", 16.95, 0.5, 0.8, -26, 0.05, 0.3, 150, None, (0.6, 0.1), None),
        ("hit", 17.26, 0.0, 0.6, -18, 0.0, 0.3, 60, None, 0.0, None),
        ("gun_distant", 17.22, 0.0, 1.4, -26, 0.0, 0.7, 80, None, 0.2, None),
        ("debris", 17.35, 0.0, 1.0, -25, 0.0, 0.5, 120, None, -0.1, None),
        ("timber_fall", 17.72, 0.0, 1.0, -28, 0.0, 0.5, 150, None, -0.2, None),
        ("token_wood", 17.80, 0.0, 0.3, -26, 0.0, 0.1, 200, None, 0.3, None),
        # alone in enemy country: no bread, no powder
        ("rumble", 19.80, 0.0, 3.3, -30, 0.3, 1.0, None, 400, 0.0, None),
        ("token_wood", 21.35, 0.1, 0.25, -25, 0.0, 0.1, 200, None, 0.5, None),
        ("pencil", 21.50, 0.0, 0.25, -25, 0.0, 0.1, 300, None, 0.5, None),
        ("pencil", 21.65, 0.1, 0.25, -25, 0.0, 0.1, 300, None, 0.5, None),
        ("token_wood", 22.06, 0.2, 0.25, -25, 0.0, 0.1, 200, None, 0.5, None),
        ("pencil", 22.21, 0.0, 0.25, -25, 0.0, 0.1, 300, None, 0.5, None),
        ("pencil", 22.36, 0.1, 0.25, -25, 0.0, 0.1, 300, None, 0.5, None),
        # 1709
        ("tick", 23.37, 0.0, 0.3, -24, 0.0, 0.1, 300, None, 0.0, None),
    ]),
    24: dict(dur=30.33, vo=(384.05, 414.38), cues=[
        # pull out; Charles's portrait, his mistake
        ("cloth_whoosh", 0.1, 0.3, 1.0, -30, 0.03, 0.4, 250, None, (0.3, -0.3), None),
        ("token_wood", 0.33, 0.1, 0.25, -23, 0.0, 0.1, 200, None, -0.6, None),
        ("hit", 1.40, 0.0, 0.5, -25, 0.0, 0.25, 200, None, 0.0, None),
        # the dashed arrow at Moscow, crossed out
        ("pencil", 2.79, 0.0, 0.7, -26, 0.0, 0.2, 300, None, 0.2, None),
        ("pencil", 3.95, 0.0, 0.25, -24, 0.0, 0.1, 300, None, 0.3, None),
        ("pencil", 4.08, 0.1, 0.25, -24, 0.0, 0.1, 300, None, 0.3, None),
        # Charles marches into Poland; swords against Augustus
        ("steps_loop", 4.30, 2.0, 2.2, -27, 0.2, 0.5, 120, None, (0.1, -0.5), None),
        ("army_gear", 4.40, 0.0, 2.0, -29, 0.2, 0.5, 150, None, (0.1, -0.5), None),
        ("hit", 7.69, 0.0, 0.5, -21, 0.0, 0.25, 150, None, -0.5, None),
        ("hit", 7.83, 0.1, 0.4, -25, 0.0, 0.2, 300, None, -0.4, None),
        # the calendar: pages torn off, faster and faster
        ("page_flip", 9.04, 0.0, 0.35, -28, 0.0, 0.12, 300, None, 0.35, None),
        ("page_flip", 9.29, 0.0, 0.35, -28, 0.0, 0.12, 300, None, 0.35, None),
        ("page_flip", 9.56, 0.0, 0.35, -27, 0.0, 0.12, 300, None, 0.35, None),
        ("page_flip", 9.86, 0.0, 0.35, -27, 0.0, 0.12, 300, None, 0.35, None),
        ("page_flip", 10.17, 0.0, 0.35, -28, 0.0, 0.12, 300, None, 0.35, None),
        ("page_flip", 10.50, 0.0, 0.35, -28, 0.0, 0.12, 300, None, 0.35, None),
        ("page_flip", 10.83, 0.0, 0.35, -27, 0.0, 0.12, 300, None, 0.35, None),
        ("page_flip", 11.18, 0.0, 0.35, -27, 0.0, 0.12, 300, None, 0.35, None),
        ("page_flip", 11.54, 0.0, 0.35, -28, 0.0, 0.12, 300, None, 0.35, None),
        # 1703: the Neva lights; the army runs down it to the sea
        ("subdrop", 12.10, 0.0, 1.2, -28, 0.0, 0.6, None, None, 0.0, None),
        ("sea_waves", 13.60, 2.0, 3.6, -31, 0.4, 0.8, 150, 5000, (0.4, -0.3), None),
        ("steps_loop", 13.44, 6.0, 1.8, -29, 0.2, 0.5, 120, None, (0.4, -0.2), None),
        ("lowboom", 15.03, 0.0, 1.2, -26, 0.0, 0.6, 40, None, -0.2, None),
        ("cloth_whoosh", 15.70, 0.4, 0.9, -31, 0.05, 0.4, 250, None, (0.0, -0.6), None),
        # into the marsh: piles driven in
        ("cloth_whoosh", 17.00, 0.3, 0.8, -28, 0.03, 0.3, 250, None, 0.0, None),
        ("sea_waves", 17.10, 6.0, 2.4, -30, 0.2, 0.4, 200, 4000, 0.0, None),
        ("token_wood", 17.85, 0.0, 0.3, -25, 0.0, 0.12, 150, None, 0.3, None),
        ("hit", 18.70, 0.0, 0.5, -20, 0.0, 0.25, 60, None, 0.2, None),
        ("shell_splash", 18.72, 0.0, 0.8, -27, 0.0, 0.4, 150, 6000, 0.2, None),
        # the fort lands on Hare Island
        ("token_wood", 19.43, 0.0, 0.4, -19, 0.0, 0.2, 80, 3000, 0.0, None),
        ("lowboom", 19.45, 0.0, 1.3, -25, 0.0, 0.6, 40, None, 0.0, None),
        # pop-up: the marsh, the workers, Peter; St Petersburg
        ("cloth_whoosh", 20.40, 0.3, 0.9, -28, 0.03, 0.4, 250, None, 0.0, None),
        ("wind_gusty", 20.55, 3.0, 5.1, -31, 0.4, 0.6, 150, None, (-0.3, 0.3), None),
        ("steps_loop", 20.65, 9.0, 4.9, -31, 0.4, 0.6, 150, 6000, (0.5, 0.2), None),
        ("subdrop", 22.55, 0.0, 1.4, -27, 0.0, 0.7, None, None, 0.0, None),
        ("page_flip", 25.62, 0.45, 0.5, -25, 0.0, 0.2, 200, None, 0.0, None),
        # a window opens on the Baltic
        ("token_wood", 25.80, 0.1, 0.3, -25, 0.0, 0.12, 200, None, 0.1, None),
        ("leather", 28.50, 0.0, 0.9, -22, 0.0, 0.3, 150, None, -0.1, None),
        ("wind_gusty", 28.65, 6.0, 1.7, -30, 0.2, 0.8, 200, None, (0.0, -0.6), None),
        # 1708
        ("tick", 29.73, 0.0, 0.3, -24, 0.0, 0.1, 300, None, 0.0, None),
    ]),
    23: dict(dur=12.78, vo=(371.27, 384.05), cues=[
        # the defeat stamped onto Narva
        ("hit", 2.15, 0.0, 0.6, -15, 0.0, 0.3, 60, None, -0.2, None),
        ("token_wood", 2.16, 0.0, 0.5, -19, 0.0, 0.2, 80, 3000, -0.2, None),
        ("lowboom", 2.18, 0.0, 1.4, -24, 0.0, 0.7, 40, None, 0.0, None),
        # back to Russia; the red re-wipes from Moscow
        ("cloth_whoosh", 2.93, 0.3, 1.0, -30, 0.03, 0.4, 250, None, (-0.4, 0.3), None),
        ("rumble", 4.33, 0.0, 1.4, -29, 0.2, 0.7, None, 400, 0.0, None),
        # new regiments march in, drilled
        ("steps_loop", 5.53, 4.0, 3.1, -25, 0.3, 0.5, 120, None, (-0.4, 0.4), None),
        ("army_gear", 5.73, 0.0, 2.8, -28, 0.3, 0.6, 150, None, (-0.3, 0.3), None),
        # no guns left; the foundry pops up: the bells, the furnace, the pour
        ("pencil", 9.11, 0.0, 0.35, -26, 0.0, 0.15, 300, None, 0.3, None),
        ("bell_toll", 9.33, 0.0, 2.2, -24, 0.0, 1.2, 120, None, 0.0, None),
        ("page_flip", 9.53, 0.0, 0.8, -24, 0.0, 0.2, 200, None, 0.0, None),
        ("fire_big", 9.63, 4.0, 2.8, -25, 0.3, 0.4, 60, None, (-0.2, 0.2), None),
        ("fire_ignite", 10.93, 0.0, 1.4, -24, 0.0, 0.5, 100, None, 0.1, None),
        ("page_flip", 12.28, 0.45, 0.5, -25, 0.0, 0.2, 200, None, 0.0, None),
    ]),
    22: dict(dur=27.76, vo=(343.51, 371.27), cues=[
        # down to Narva: the first clash
        ("cloth_whoosh", 0.09, 0.3, 1.0, -30, 0.03, 0.4, 250, None, (0.4, -0.2), None),
        ("hit", 0.34, 0.0, 0.5, -24, 0.0, 0.25, 300, None, 0.0, None),
        ("army_gear", 0.39, 2.0, 1.2, -29, 0.05, 0.5, 150, None, 0.0, None),
        # Charles XII rises; his name
        ("whinny", 2.09, 0.0, 1.4, -31, 0.05, 0.6, 200, None, -0.5, None),
        ("token_wood", 3.99, 0.1, 0.25, -24, 0.0, 0.1, 200, None, -0.5, None),
        # ~10,000 against a wall of men; on paper, Russia's
        ("steps_loop", 6.79, 0.0, 1.4, -31, 0.1, 0.5, 150, 6000, -0.5, None),
        ("steps_loop", 8.34, 3.0, 2.4, -28, 0.2, 0.7, 120, 6000, 0.5, None),
        ("army_gear", 8.59, 0.0, 2.0, -30, 0.2, 0.7, 150, None, 0.5, None),
        ("pencil", 11.91, 0.0, 0.4, -27, 0.0, 0.15, 300, None, 0.4, None),
        # the blizzard at Narva: the shot pops up; wind straight into the Russian lines
        ("page_flip", 12.89, 0.0, 0.8, -23, 0.0, 0.2, 200, None, 0.2, None),
        ("wind_gusty", 12.99, 10.0, 5.6, -22, 0.4, 0.6, 80, None, (0.6, -0.6), None),
        ("wind_arctic", 13.09, 20.0, 5.4, -25, 0.5, 0.6, 100, None, (-0.3, 0.3), None),
        ("page_flip", 18.29, 0.45, 0.6, -25, 0.0, 0.2, 200, None, 0.0, None),
        # out of the storm: the Swedish charge
        ("wind_gusty", 18.39, 20.0, 4.0, -28, 0.3, 0.8, 80, None, (-0.4, 0.4), None),
        ("steps_loop", 18.69, 8.0, 3.6, -25, 0.2, 0.5, 100, None, (-0.5, 0.3), None),
        ("army_gear", 19.29, 0.0, 2.6, -24, 0.1, 0.6, 120, None, 0.0, None),
        ("gun_distant", 19.69, 0.0, 1.4, -24, 0.0, 0.5, 60, None, 0.4, None),
        ("gun_distant", 20.79, 0.8, 1.2, -26, 0.0, 0.5, 60, None, -0.3, None),
        # the line breaks; the guns are dragged away
        ("subdrop", 22.99, 0.0, 1.0, -24, 0.01, 0.5, None, 300, 0.0, None),
        ("steps_loop", 23.09, 12.0, 1.6, -31, 0.1, 0.6, 150, 5000, (0.0, 0.5), None),
        ("ratchet", 25.29, 23.05, 1.6, -30, 0.1, 0.5, 300, 5000, (0.3, -0.5), None),
        ("debris", 25.49, 0.0, 1.5, -32, 0.1, 0.5, 200, 5000, (0.2, -0.4), None),
    ]),
    21: dict(dur=24.04, vo=(319.47, 343.51), cues=[
        # no friends against the Turks: the empty handshake is struck out
        ("pencil", 0.86, 0.0, 0.35, -26, 0.0, 0.15, 300, None, 0.3, None),
        ("hit", 0.98, 0.0, 0.3, -26, 0.0, 0.15, 200, None, 0.3, None),
        # north to the Baltic; Denmark, Poland and Russia: flags pop, the bracket closes round Sweden
        ("cloth_whoosh", 1.53, 0.3, 1.0, -30, 0.03, 0.4, 250, None, (0.3, -0.2), None),
        ("cloth_whoosh", 6.13, 0.6, 0.6, -31, 0.02, 0.3, 300, None, -0.5, None),
        ("token_wood", 6.19, 0.1, 0.25, -24, 0.0, 0.1, 200, None, -0.5, None),
        ("cloth_whoosh", 6.73, 0.6, 0.6, -31, 0.02, 0.3, 300, None, 0.0, None),
        ("token_wood", 6.79, 0.1, 0.25, -24, 0.0, 0.1, 200, None, 0.0, None),
        ("token_wood", 5.55, 0.1, 0.25, -25, 0.0, 0.1, 200, None, 0.5, None),
        ("pencil", 7.53, 0.0, 0.8, -28, 0.05, 0.2, 300, None, (-0.5, 0.5), None),
        # the Baltic coast glows; the sea
        ("sea_waves", 8.73, 40.0, 4.4, -31, 0.6, 0.8, 150, None, (-0.3, 0.3), None),
        ("pencil", 11.38, 0.0, 0.7, -29, 0.05, 0.2, 300, None, 0.3, None),
        # 1700: the white flag at Azov; the arrow swings onto Sweden
        ("cloth_whoosh", 13.13, 0.3, 0.9, -30, 0.03, 0.4, 250, None, (-0.2, 0.3), None),
        ("cloth_whoosh", 14.88, 1.0, 0.7, -29, 0.02, 0.3, 300, None, 0.3, None),
        ("army_gear", 16.03, 0.0, 2.3, -27, 0.2, 0.7, 120, None, (0.3, -0.3), None),
        ("rumble", 16.13, 0.0, 2.2, -27, 0.4, 0.8, None, 400, 0.0, None),
        ("token_wood", 18.13, 0.0, 0.4, -22, 0.0, 0.15, 150, None, -0.3, None),
        # a quick war? the bar runs on to 1721
        ("tick", 19.93, 0.0, 0.3, -25, 0.0, 0.1, 400, None, -0.5, None),
        ("ratchet", 21.73, 23.05, 1.2, -26, 0.02, 0.3, 300, None, (-0.5, 0.5), None),
        ("lowboom", 21.88, 0.0, 1.6, -22, 0.0, 0.8, 40, None, 0.0, None),
    ]),
    20: dict(dur=21.14, vo=(298.33, 319.47), cues=[
        # pull back: Azov is ours, but the strait is still barred
        ("cloth_whoosh", 0.57, 0.3, 0.9, -31, 0.03, 0.4, 250, None, (0.3, -0.2), None),
        ("hit", 2.18, 0.0, 0.5, -21, 0.0, 0.25, 120, None, 0.2, None),
        ("token_wood", 2.19, 0.0, 0.4, -23, 0.0, 0.15, 150, None, 0.2, None),
        # west to Europe; the route leaves Moscow; the embassy on the road
        ("cloth_whoosh", 3.37, 0.3, 1.0, -30, 0.03, 0.4, 250, None, (0.5, -0.5), None),
        ("pencil", 6.07, 0.0, 1.3, -29, 0.05, 0.3, 300, None, (0.4, 0.0), None),
        ("trot", 7.87, 0.0, 3.0, -31, 0.4, 0.8, 150, 6000, (0.1, -0.4), None),
        ("token_wood", 8.37, 0.1, 0.25, -24, 0.0, 0.1, 200, None, 0.5, None),
        # the name struck out, the alias written in
        ("pencil", 9.65, 0.0, 0.4, -25, 0.0, 0.15, 300, None, -0.1, None),
        ("pencil", 9.98, 0.4, 0.6, -27, 0.0, 0.2, 300, None, 0.1, None),
        # the official paper stands up; the wax seal
        ("page_flip", 10.92, 0.0, 0.8, -22, 0.0, 0.2, 200, None, 0.4, None),
        ("pencil", 12.07, 0.0, 1.2, -30, 0.05, 0.3, 300, None, 0.4, None),
        ("token_wood", 14.09, 0.0, 0.35, -21, 0.0, 0.12, 100, 3000, 0.4, None),
        # Holland and England; the Amsterdam yard: saws, mallets, gulls and water
        ("cloth_whoosh", 14.87, 0.3, 0.9, -30, 0.03, 0.4, 250, None, (-0.3, 0.2), None),
        ("pencil", 14.97, 0.0, 1.0, -30, 0.05, 0.3, 300, None, (-0.1, -0.5), None),
        ("page_flip", 16.17, 0.0, 0.8, -22, 0.0, 0.2, 200, None, 0.0, None),
        ("sea_waves", 16.27, 5.0, 4.5, -32, 0.4, 0.6, 150, None, (-0.3, 0.3), None),
        ("hit", 16.67, 0.0, 0.25, -30, 0.0, 0.1, 300, 5000, 0.4, None),
        ("hit", 17.22, 0.0, 0.25, -33, 0.0, 0.1, 300, 5000, -0.4, None),
        ("hit", 17.77, 0.0, 0.25, -30, 0.0, 0.1, 300, 5000, 0.4, None),
        ("hit", 18.37, 0.0, 0.25, -33, 0.0, 0.1, 300, 5000, -0.4, None),
        ("hit", 18.97, 0.0, 0.25, -30, 0.0, 0.1, 300, 5000, 0.4, None),
        ("hit", 19.57, 0.0, 0.25, -33, 0.0, 0.1, 300, 5000, -0.4, None),
        ("hit", 20.12, 0.0, 0.25, -30, 0.0, 0.1, 300, 5000, 0.4, None),
        ("page_flip", 20.62, 0.45, 0.6, -24, 0.0, 0.2, 200, None, 0.0, None),
    ]),
    19: dict(dur=22.2, vo=(276.13, 298.33), cues=[
        # the "?" becomes young Peter; his name
        ("cloth_whoosh", 1.57, 0.3, 0.8, -31, 0.03, 0.4, 250, None, 0.0, None),
        ("token_wood", 2.87, 0.1, 0.25, -24, 0.0, 0.1, 200, None, 0.0, None),
        # his shipyard pops up: forge, tar pots, hammers
        ("page_flip", 3.57, 0.0, 0.8, -22, 0.0, 0.2, 200, None, 0.0, None),
        ("fire_low", 3.67, 5.0, 2.7, -31, 0.3, 0.4, 150, None, 0.4, None),
        ("wind_arctic", 3.67, 50.0, 2.7, -34, 0.3, 0.4, 150, None, (-0.3, 0.3), None),
        ("hit", 4.02, 0.0, 0.25, -31, 0.0, 0.1, 300, 5000, -0.2, None),
        ("hit", 4.49, 0.0, 0.25, -34, 0.0, 0.1, 300, 5000, 0.5, None),
        ("hit", 4.97, 0.0, 0.25, -31, 0.0, 0.1, 300, 5000, -0.2, None),
        ("hit", 5.42, 0.0, 0.25, -34, 0.0, 0.1, 300, 5000, 0.5, None),
        ("hit", 5.87, 0.0, 0.25, -31, 0.0, 0.1, 300, 5000, -0.2, None),
        ("page_flip", 6.22, 0.45, 0.6, -24, 0.0, 0.2, 200, None, 0.0, None),
        # south: two knocks on the door at Azov; the Turkish fort; the way barred
        ("cloth_whoosh", 6.47, 0.3, 0.9, -30, 0.03, 0.4, 250, None, (-0.2, 0.3), None),
        ("hit", 7.72, 0.0, 0.45, -17, 0.0, 0.2, 80, 6000, 0.3, None),
        ("token_wood", 7.73, 0.0, 0.35, -21, 0.0, 0.12, 100, None, 0.3, None),
        ("hit", 8.05, 0.0, 0.45, -17, 0.0, 0.2, 80, 6000, 0.3, None),
        ("token_wood", 8.06, 0.0, 0.35, -21, 0.0, 0.12, 100, None, 0.3, None),
        ("token_wood", 8.87, 0.1, 0.25, -24, 0.0, 0.1, 200, None, 0.3, None),
        ("pencil", 10.49, 0.0, 1.4, -29, 0.05, 0.3, 300, None, (0.1, 0.3), None),
        ("hit", 12.22, 0.0, 0.6, -20, 0.0, 0.3, 120, None, 0.3, None),
        ("token_wood", 12.23, 0.0, 0.4, -22, 0.0, 0.15, 150, None, 0.3, None),
        # north to Voronezh: ~500 km from the sea, on the river
        ("cloth_whoosh", 13.27, 0.3, 0.9, -30, 0.03, 0.4, 250, None, (0.3, -0.1), None),
        ("pencil", 14.69, 0.0, 0.8, -28, 0.05, 0.2, 300, None, (0.0, 0.2), None),
        ("sea_waves", 15.87, 30.0, 1.3, -34, 0.4, 0.4, 150, 3000, 0.0, None),
        # the Veo shipyard: forge, hammers, steps in the snow
        ("fire_low", 17.07, 9.0, 2.2, -29, 0.25, 0.4, 150, None, 0.3, None),
        ("snow_steps", 17.17, 2.0, 2.0, -31, 0.2, 0.4, 200, None, -0.2, None),
        ("hit", 17.37, 0.0, 0.25, -30, 0.0, 0.1, 300, 5000, -0.4, None),
        ("hit", 17.82, 0.0, 0.25, -30, 0.0, 0.1, 300, 5000, 0.4, None),
        ("hit", 18.27, 0.0, 0.25, -30, 0.0, 0.1, 300, 5000, -0.4, None),
        ("hit", 18.72, 0.0, 0.25, -30, 0.0, 0.1, 300, 5000, 0.4, None),
        # the galleys go down the Don; Azov falls, 1696
        ("sea_waves", 19.17, 12.0, 2.2, -30, 0.3, 0.5, 150, None, (-0.1, 0.2), None),
        ("gun_distant", 20.57, 0.0, 1.4, -24, 0.0, 0.5, 60, None, 0.3, None),
        ("broadside", 21.02, 0.0, 1.0, -21, 0.0, 0.5, 40, None, 0.2, None),
        ("bell_toll", 21.32, 0.0, 0.9, -30, 0.0, 0.5, 150, None, 0.0, None),
    ]),
    18: dict(dur=29.83, vo=(246.3, 276.13), cues=[
        # the board pulls back; three barriers drop in, 1-2-3 (the third on the frozen White Sea)
        ("cloth_whoosh", 0.4, 0.3, 0.9, -30, 0.03, 0.4, 250, None, (0.4, -0.3), None),
        ("hit", 1.16, 0.0, 0.5, -22, 0.0, 0.25, 120, None, -0.4, None),
        ("token_wood", 1.17, 0.0, 0.4, -24, 0.0, 0.15, 150, None, -0.4, None),
        ("hit", 1.5, 0.0, 0.5, -22, 0.0, 0.25, 120, None, 0.1, None),
        ("token_wood", 1.51, 0.0, 0.4, -24, 0.0, 0.15, 150, None, 0.1, None),
        ("hit", 1.92, 0.0, 0.5, -22, 0.0, 0.25, 120, None, 0.3, None),
        ("wind_arctic", 1.7, 12.0, 1.4, -31, 0.2, 0.6, 200, None, 0.3, None),
        # the board goes dark; the chain: each medallion pops in, then is struck out
        ("lowboom", 3.0, 0.0, 1.2, -27, 0.0, 0.6, 40, None, 0, None),
        ("token_wood", 3.90, 0.1, 0.25, -25, 0.0, 0.1, 200, None, -0.6, None),
        ("pencil", 4.42, 0.0, 0.35, -27, 0.0, 0.15, 300, None, -0.6, None),
        ("hit", 4.54, 0.0, 0.3, -27, 0.0, 0.15, 200, None, -0.6, None),
        ("token_wood", 5.88, 0.1, 0.25, -25, 0.0, 0.1, 200, None, -0.36, None),
        ("pencil", 6.30, 0.0, 0.35, -27, 0.0, 0.15, 300, None, -0.36, None),
        ("hit", 6.42, 0.0, 0.3, -27, 0.0, 0.15, 200, None, -0.36, None),
        ("token_wood", 7.84, 0.1, 0.25, -25, 0.0, 0.1, 200, None, -0.12, None),
        ("pencil", 8.32, 0.0, 0.35, -27, 0.0, 0.15, 300, None, -0.12, None),
        ("hit", 8.44, 0.0, 0.3, -27, 0.0, 0.15, 200, None, -0.12, None),
        ("token_wood", 9.88, 0.1, 0.25, -25, 0.0, 0.1, 200, None, 0.12, None),
        ("pencil", 10.34, 0.0, 0.35, -27, 0.0, 0.15, 300, None, 0.12, None),
        ("hit", 10.46, 0.0, 0.3, -27, 0.0, 0.15, 200, None, 0.12, None),
        ("token_wood", 10.78, 0.1, 0.25, -25, 0.0, 0.1, 200, None, 0.36, None),
        ("pencil", 11.26, 0.0, 0.35, -27, 0.0, 0.15, 300, None, 0.36, None),
        ("hit", 11.38, 0.0, 0.3, -27, 0.0, 0.15, 200, None, 0.36, None),
        ("token_wood", 11.68, 0.1, 0.25, -25, 0.0, 0.1, 200, None, 0.6, None),
        ("pencil", 12.52, 0.0, 0.35, -27, 0.0, 0.15, 300, None, 0.6, None),
        ("hit", 12.64, 0.0, 0.3, -27, 0.0, 0.15, 200, None, 0.6, None),
        # "dheere-dheere": they tip over like dominoes, left to right
        ("token_wood", 13.46, 0.0, 0.3, -24, 0.0, 0.12, 200, None, -0.6, None),
        ("token_wood", 13.59, 0.0, 0.3, -24, 0.0, 0.12, 200, None, -0.36, None),
        ("token_wood", 13.72, 0.0, 0.3, -24, 0.0, 0.12, 200, None, -0.12, None),
        ("token_wood", 13.85, 0.0, 0.3, -24, 0.0, 0.12, 200, None, 0.12, None),
        ("token_wood", 13.98, 0.0, 0.3, -24, 0.0, 0.12, 200, None, 0.36, None),
        ("token_wood", 14.11, 0.0, 0.3, -24, 0.0, 0.12, 200, None, 0.6, None),
        # west: Europe lights up, the race opens a gap
        ("cloth_whoosh", 13.9, 0.3, 0.9, -31, 0.03, 0.4, 250, None, (0.4, -0.5), None),
        ("ratchet", 13.4, 23.05, 2.6, -32, 0.1, 0.5, 400, None, 0.2, None),
        # two jobs, two hundred years; the cards flip over
        ("page_flip", 17.85, 0.0, 0.6, -25, 0.0, 0.2, 200, None, -0.4, None),
        ("page_flip", 18.1, 0.45, 0.6, -25, 0.0, 0.2, 200, None, 0.4, None),
        ("pencil", 19.16, 0.0, 1.2, -28, 0.05, 0.3, 300, None, (-0.5, 0.5), None),
        ("page_flip", 22.74, 0.0, 0.6, -24, 0.0, 0.2, 200, None, -0.4, None),
        ("page_flip", 24.38, 0.45, 0.6, -24, 0.0, 0.2, 200, None, 0.4, None),
        # "ek aise insaan ki": the question-mark portrait; lines tie both jobs to him
        ("lowboom", 27.1, 0.0, 1.4, -25, 0.0, 0.7, 40, None, 0, None),
        ("pencil", 28.4, 0.0, 0.6, -28, 0.0, 0.2, 300, None, (-0.4, 0.4), None),
        ("bell_toll", 29.2, 0.0, 2.0, -31, 0.0, 1.2, 150, None, 0, None),
    ]),
    17: dict(dur=10.61, vo=(235.69, 246.3), cues=[
        # Sweden's army: crossed swords, kit and boots
        ("army_gear", 0.5, 2.0, 1.9, -27, 0.1, 0.6, 150, None, -0.4, None),
        ("hit", 0.58, 0.0, 0.5, -26, 0.0, 0.2, 300, None, -0.4, None),
        # the board swings south to the Black Sea
        ("cloth_whoosh", 3.1, 0.3, 0.9, -29, 0.03, 0.4, 250, None, (-0.5, 0.4), None),
        ("sea_waves", 3.6, 20.0, 7.0, -31, 0.5, 0.8, 150, None, (-0.2, 0.2), None),
        ("token_wood", 4.98, 0.1, 0.25, -24, 0.0, 0.1, 200, None, -0.3, None),
        # the way down the Don stops: the barrier drops in at Kerch
        ("hit", 5.96, 0.0, 0.6, -20, 0.0, 0.3, 120, None, 0.2, None),
        ("token_wood", 5.97, 0.0, 0.4, -22, 0.0, 0.15, 150, None, 0.2, None),
        # the Crimean Khanate; "Sultan ka saathi"
        ("page_flip", 8.3, 0.0, 0.7, -27, 0.0, 0.2, 200, None, 0.1, None),
        ("pencil", 9.42, 0.0, 0.6, -28, 0.0, 0.2, 300, None, -0.2, None),
        ("token_wood", 10.0, 0.1, 0.25, -24, 0.0, 0.1, 200, None, -0.3, None),
    ]),
    16: dict(dur=19.29, vo=(216.4, 235.69), cues=[
        # along the empty northern coast; "samundar"
        ("wind_arctic", 0.2, 30.0, 2.8, -32, 0.4, 0.6, 150, None, (-0.3, 0.3), None),
        ("sea_waves", 2.6, 10.0, 2.4, -28, 0.5, 0.6, 100, None, 0.0, None),
        # one ship, the long way round Norway, to the only port
        ("cloth_whoosh", 4.6, 0.3, 0.9, -31, 0.03, 0.4, 250, None, -0.5, None),
        ("sea_waves", 4.8, 40.0, 3.0, -33, 0.4, 0.6, 150, 4000, (-0.5, 0.4), None),
        ("token_wood", 7.76, 0.1, 0.25, -24, 0.0, 0.1, 200, None, 0.3, None),
        # the White Sea freezes; the frozen port stands up out of the board
        ("snow_steps", 11.5, 1.0, 0.6, -28, 0.0, 0.3, 200, None, 0.2, None),
        ("wind_arctic", 11.4, 22.3, 1.0, -29, 0.1, 0.4, 100, None, (0.4, -0.2), None),
        ("page_flip", 11.6, 0.0, 1.0, -21, 0.0, 0.2, 200, None, 0.0, None),
        ("snow_steps", 12.6, 3.0, 2.0, -30, 0.2, 0.4, 200, 6000, 0.3, None),
        ("debris", 13.2, 0.0, 0.8, -32, 0.02, 0.4, 300, 6000, 0.3, None),
        ("wind_gusty", 12.5, 30.0, 2.1, -36, 0.3, 0.4, 80, None, 0, None),
        ("page_flip", 14.4, 0.45, 0.6, -24, 0.0, 0.15, 200, None, 0.0, None),
        # the Baltic, close by; its shore Swedish
        ("sea_waves", 14.8, 60.0, 2.6, -32, 0.4, 0.6, 150, None, -0.3, None),
        ("cloth_whoosh", 16.6, 0.3, 0.9, -29, 0.03, 0.4, 250, None, (-0.6, -0.1), None),
        ("token_wood", 17.26, 0.1, 0.25, -24, 0.0, 0.1, 200, None, -0.4, None),
    ]),
    15: dict(dur=16.44, vo=(199.96, 216.4), cues=[
        # the board pulls out; the empire of 1700 wipes out from Moscow
        ("wind_arctic", 0.1, 40.0, 2.2, -30, 0.2, 0.7, 150, None, (-0.4, 0.4), None),
        ("cloth_whoosh", 0.5, 0.3, 0.9, -30, 0.03, 0.4, 250, None, (-0.3, 0.5), None),
        ("lowboom", 2.09, 0.0, 1.3, -26, 0.0, 0.6, 40, None, 0, None),
        # "dhokha": the red thins to a mirage
        ("subdrop", 4.09, 0.0, 1.0, -22, 0.01, 0.5, None, 300, 0, None),
        # life in the west: people light up round Moscow
        ("steps_loop", 6.3, 6.0, 3.2, -36, 0.5, 0.8, 150, 6000, (-0.2, 0.2), None),
        ("token_wood", 7.84, 0.1, 0.25, -24, 0.0, 0.1, 200, None, -0.3, None),
        # about 1.5 crore, an estimate; no census then
        ("token_wood", 10.13, 0.0, 0.85, -21, 0.0, 0.2, 100, 3000, 0.4, None),
        ("tick", 11.44, 0.0, 0.3, -25, 0.0, 0.1, 400, None, 0.4, None),
        ("pencil", 12.4, 1.75, 0.8, -26, 0.02, 0.25, 300, None, 0.5, None),
        ("pencil", 14.5, 1.75, 1.0, -28, 0.02, 0.3, 300, None, 0.5, None),
    ]),
    14: dict(dur=19.96, vo=(180.0, 199.96), cues=[
        # the empire pushes outward past its edges
        ("cloth_whoosh", 0.86, 0.3, 0.7, -31, 0.03, 0.3, 250, None, -0.6, None),
        ("cloth_whoosh", 1.02, 0.3, 0.7, -32, 0.03, 0.3, 250, None, 0.0, None),
        ("cloth_whoosh", 1.18, 0.3, 0.7, -31, 0.03, 0.3, 250, None, 0.6, None),
        # inward: the board darkens over Moscow
        ("lowboom", 2.64, 0.0, 1.3, -26, 0.0, 0.6, 40, None, 0, None),
        ("tick", 4.73, 0.0, 0.3, -25, 0.0, 0.1, 400, None, 0.0, None),
        # the law scroll stands up out of Moscow; the village pops up out of the board
        ("cloth_whoosh", 5.4, 0.3, 0.7, -29, 0.03, 0.3, 300, None, 0.2, None),
        ("page_flip", 5.95, 0.0, 1.0, -21, 0.0, 0.2, 200, None, 0.0, None),
        ("wind_gusty", 6.6, 25.0, 8.0, -39, 0.6, 0.6, 150, 5000, 0, None),
        ("snort_a", 8.2, 0.0, 1.0, -35, 0.05, 0.4, 200, None, 0.4, None),
        # "baandh diya": the chain runs to the manor and locks
        ("ratchet", 8.95, 23.05, 0.6, -24, 0.0, 0.2, 400, None, (-0.4, 0.5), None),
        ("hit", 9.05, 0.45, 1.0, -25, 0.0, 0.5, 40, None, 0.0, None),
        ("tick", 9.45, 0.0, 0.3, -20, 0.0, 0.1, 400, None, -0.3, None),
        # "Serfdom"; the village folds back down
        ("lowboom", 13.96, 0.0, 1.3, -22, 0.0, 0.6, 40, None, 0, None),
        ("page_flip", 14.45, 0.45, 0.6, -24, 0.0, 0.15, 200, None, 0.0, None),
        # "yaad rakhna"; 200 years ahead to a "?"; 1700
        ("token_wood", 15.55, 0.0, 0.85, -22, 0.0, 0.2, 100, 3000, 0.2, None),
        ("pencil", 17.2, 1.75, 1.0, -27, 0.02, 0.3, 300, None, (-0.4, 0.4), None),
        ("tick", 18.42, 0.0, 0.3, -25, 0.0, 0.1, 400, None, 0.4, None),
        ("tick", 19.4, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
    ]),
    13: dict(dur=21.95, vo=(158.05, 180.0), cues=[
        # the Baltic barrier, one last knock; the board swings east
        ("hit", 0.76, 0.45, 1.0, -27, 0.0, 0.5, 40, None, -0.3, None),
        ("wind_arctic", 1.3, 40.0, 2.2, -30, 0.2, 0.6, 150, None, (-0.5, 0.5), None),
        # Siberia, wind in the taiga
        ("wind_gusty", 4.2, 12.0, 2.4, -35, 0.4, 0.7, 120, 6000, 0.2, None),
        # the Cossack boat on the rivers
        ("token_wood", 6.5, 0.1, 0.25, -24, 0.0, 0.1, 200, None, -0.4, None),
        ("sea_waves", 7.9, 12.0, 4.3, -34, 0.4, 0.6, 150, 2500, (-0.5, 0.4), None),
        # wooden forts, where they stopped
        ("token_wood", 10.57, 0.1, 0.25, -24, 0.0, 0.1, 150, None, -0.50, None),
        ("token_wood", 10.73, 0.1, 0.25, -24, 0.0, 0.1, 150, None, -0.35, None),
        ("token_wood", 10.90, 0.1, 0.25, -24, 0.0, 0.1, 150, None, -0.20, None),
        ("token_wood", 11.15, 0.1, 0.25, -24, 0.0, 0.1, 150, None, -0.05, None),
        ("token_wood", 11.40, 0.1, 0.25, -24, 0.0, 0.1, 150, None, 0.10, None),
        ("token_wood", 11.57, 0.1, 0.25, -24, 0.0, 0.1, 150, None, 0.25, None),
        ("token_wood", 11.90, 0.1, 0.25, -24, 0.0, 0.1, 150, None, 0.40, None),
        # dive through the snow into a fort on a frozen river; out again
        ("wind_arctic", 12.35, 22.3, 1.0, -26, 0.15, 0.4, 100, None, (0.5, -0.5), None),
        ("snow_steps", 12.7, 3.0, 1.8, -30, 0.2, 0.4, 200, 6000, -0.2, None),
        ("wind_gusty", 12.6, 8.0, 1.9, -36, 0.3, 0.4, 80, None, 0, None),
        ("wind_arctic", 14.35, 50.0, 1.3, -28, 0.15, 0.5, 120, None, (-0.5, 0.5), None),
        ("tick", 14.17, 0.0, 0.3, -25, 0.0, 0.1, 400, None, 0.0, None),
        # on to the Pacific; the ruler from Moscow counts the distance
        ("sea_waves", 14.6, 20.0, 1.7, -34, 0.3, 0.4, 150, 2500, 0.4, None),
        ("pencil", 15.7, 1.75, 1.0, -27, 0.02, 0.3, 300, None, (-0.6, 0.6), None),
        ("ratchet", 16.4, 23.05, 1.0, -28, 0.01, 0.2, 300, None, 0.0, None),
        # the Pacific coast
        ("sea_waves", 18.9, 30.0, 3.05, -27, 0.6, 0.6, 80, None, 0.4, None),
    ]),
    12: dict(dur=14.74, vo=(143.31, 158.05), cues=[
        # back from 1917 to 1613: the board swings west
        ("wind_arctic", 0.0, 40.0, 1.6, -31, 0.1, 0.6, 150, None, (0.5, -0.3), None),
        # two wars on the borders, gone on "shaanti"
        ("token_wood", 0.74, 0.1, 0.25, -23, 0.0, 0.1, 200, None, -0.4, None),
        ("token_wood", 0.86, 0.1, 0.25, -24, 0.0, 0.1, 200, None, -0.3, None),
        ("cloth_whoosh", 1.25, 0.3, 0.8, -33, 0.05, 0.3, 300, None, 0.0, None),
        # the treaty stands up out of the board, is written and sealed, folds back
        ("page_flip", 1.8, 0.0, 1.0, -21, 0.0, 0.2, 200, None, 0.0, None),
        ("pencil", 2.7, 1.75, 1.6, -26, 0.02, 0.3, 300, None, (-0.2, 0.2), None),
        ("token_wood", 4.44, 0.0, 0.85, -20, 0.0, 0.2, 100, 3000, 0.2, None),
        ("tick", 4.91, 0.0, 0.3, -25, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 5.8, 0.45, 0.6, -24, 0.0, 0.15, 200, None, 0.0, None),
        # the coast of the Gulf of Finland goes to Sweden
        ("sea_waves", 7.0, 5.0, 3.0, -34, 0.6, 0.8, 120, None, -0.3, None),
        ("cloth_whoosh", 8.2, 0.3, 0.8, -31, 0.03, 0.3, 250, None, (-0.4, 0.0), None),
        # the road from Moscow towards the sea, shut by a barrier
        ("pencil", 10.95, 1.75, 1.4, -27, 0.02, 0.3, 300, None, (0.3, -0.3), None),
        ("hit", 13.49, 0.45, 1.25, -21, 0.0, 0.7, 40, None, -0.2, None),
        ("lowboom", 13.64, 0.0, 1.1, -25, 0.0, 0.5, 40, None, 0, None),
    ]),
    11: dict(dur=20.26, vo=(123.05, 143.31), cues=[
        # delegates ride in from every town to Moscow
        ("trot", 1.0, 4.2, 1.6, -32, 0.2, 0.4, 70, None, (0.6, -0.2), None),
        ("snow_steps", 1.1, 6.0, 1.4, -36, 0.2, 0.4, 150, None, (0.4, -0.3), None),
        ("token_wood", 2.45, 0.1, 0.25, -23, 0.0, 0.1, 150, None, -0.2, None),
        # the empty "?" frame comes back; on "chunte" it turns gold
        ("token_wood", 3.05, 0.1, 0.25, -23, 0.0, 0.1, 200, None, 0.1, None),
        ("tick", 4.1, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.1, None),
        # dive through candle smoke into the cathedral: bells for the coronation, candles, robes
        ("cloth_whoosh", 4.0, 0.3, 0.9, -29, 0.03, 0.4, 250, None, (0.4, -0.4), None),
        ("bell_toll", 4.5, 0.0, 3.0, -25, 0.0, 1.0, 80, 6000, -0.3, None),
        ("bell_toll", 6.6, 0.0, 3.0, -27, 0.0, 1.0, 80, 6000, 0.3, None),
        ("fire_low", 4.4, 3.0, 5.9, -41, 0.5, 0.5, 200, 5000, 0.3, None),
        ("leather", 5.0, 0.0, 1.5, -36, 0.2, 0.5, 200, None, -0.4, None),
        ("token_wood", 4.84, 0.1, 0.25, -23, 0.0, 0.1, 200, None, 0.5, None),
        # back out through the smoke to the whole map
        ("cloth_whoosh", 10.0, 0.3, 0.9, -29, 0.03, 0.4, 250, None, (-0.4, 0.4), None),
        # the Romanov bar fills while the empire grows, era by era
        ("ratchet", 11.3, 23.05, 1.4, -27, 0.01, 0.25, 300, None, (-0.4, 0.4), None),
        ("tick", 11.55, 0.0, 0.3, -27, 0.0, 0.1, 400, None, -0.3, None),
        ("tick", 12.05, 0.0, 0.3, -27, 0.0, 0.1, 400, None, -0.2, None),
        ("tick", 12.55, 0.0, 0.3, -27, 0.0, 0.1, 400, None, -0.1, None),
        ("tick", 13.05, 0.0, 0.3, -27, 0.0, 0.1, 400, None, 0.0, None),
        ("tick", 13.55, 0.0, 0.3, -27, 0.0, 0.1, 400, None, 0.1, None),
        ("tick", 14.05, 0.0, 0.3, -27, 0.0, 0.1, 400, None, 0.2, None),
        ("tick", 14.55, 0.0, 0.3, -27, 0.0, 0.1, 400, None, 0.3, None),
        ("lowboom", 13.42, 0.0, 1.2, -24, 0.0, 0.5, 40, None, 0, None),
        # March 1917
        ("hit", 15.62, 0.45, 1.6, -23, 0.0, 0.8, 40, None, 0, None),
        # "aath din": the flip clock counts the days, then it all falls
        ("token_wood", 17.95, 0.1, 0.25, -23, 0.0, 0.1, 200, None, 0.2, None),
        ("clock_loop", 18.1, 0.0, 1.2, -36, 0.2, 0.4, 300, None, 0.1, None),
        ("page_flip", 18.300, 0.62, 0.3, -23, 0.0, 0.08, 300, None, -0.15, None),
        ("tick", 18.320, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 18.414, 0.62, 0.3, -24, 0.0, 0.08, 300, None, 0.15, None),
        ("tick", 18.434, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 18.528, 0.62, 0.3, -23, 0.0, 0.08, 300, None, -0.15, None),
        ("tick", 18.548, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 18.642, 0.62, 0.3, -24, 0.0, 0.08, 300, None, 0.15, None),
        ("tick", 18.662, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 18.756, 0.62, 0.3, -23, 0.0, 0.08, 300, None, -0.15, None),
        ("tick", 18.776, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 18.870, 0.62, 0.3, -24, 0.0, 0.08, 300, None, 0.15, None),
        ("tick", 18.890, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 18.984, 0.62, 0.3, -23, 0.0, 0.08, 300, None, -0.15, None),
        ("tick", 19.004, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("subdrop", 19.26, 0.0, 1.0, -16, 0.01, 0.5, None, 300, 0, None),
        ("rumble", 19.26, 2.0, 1.0, -27, 0.05, 0.5, None, 220, 0, None),
    ]),
    10: dict(dur=12.74, vo=(110.31, 123.05), cues=[
        # one spark of hope at Nizhny Novgorod
        ("fire_ignite", 2.15, 0.0, 0.9, -31, 0.05, 0.5, 300, None, 0.3, None),
        # "aam log": ordinary people light up and gather
        ("steps_loop", 5.35, 3.0, 1.9, -31, 0.2, 0.5, 120, None, (0.6, 0.2), None),
        ("cloth_whoosh", 5.6, 0.3, 0.7, -33, 0.03, 0.3, 300, None, 0.3, None),
        # the militia stands up out of the board, marches in the mud, folds back
        ("page_flip", 6.45, 0.0, 0.9, -21, 0.0, 0.2, 200, None, 0.0, None),
        ("snow_steps", 7.2, 4.0, 1.7, -29, 0.15, 0.4, 120, None, 0.0, None),
        ("army_gear", 7.2, 3.0, 1.7, -32, 0.15, 0.4, 150, None, 0.2, None),
        ("page_flip", 8.7, 0.45, 0.6, -24, 0.0, 0.15, 200, None, 0.0, None),
        # the road to Moscow
        ("steps_loop", 9.0, 8.0, 1.6, -30, 0.15, 0.5, 120, None, (0.4, -0.2), None),
        # the Poles ride back out west
        ("gallop_sand", 10.65, 45.5, 1.3, -28, 0.1, 0.4, 120, 7000, (-0.1, -0.7), None),
        ("trot", 10.65, 4.2, 1.3, -32, 0.1, 0.4, 70, None, (-0.1, -0.7), None),
        # the red comes back; 1613
        ("hit", 11.1, 0.45, 1.6, -23, 0.0, 0.8, 40, None, 0, None),
        ("tick", 12.05, 0.0, 0.3, -25, 0.0, 0.1, 400, None, 0.0, None),
    ]),
    9: dict(dur=14.33, vo=(95.98, 110.31), cues=[
        # "ghar mein aag": the Tsardom smoulders
        ("fire_ignite", 0.25, 0.0, 2.2, -30, 0.3, 0.8, 120, None, 0.0, None),
        ("fire_low", 0.3, 2.0, 2.2, -30, 0.3, 0.6, 120, None, 0.0, None),
        # the neighbours light up; 1610
        ("ratchet", 1.42, 23.05, 0.35, -24, 0.0, 0.12, 300, None, -0.5, None),
        ("ratchet", 1.62, 23.05, 0.35, -25, 0.0, 0.12, 300, None, -0.2, None),
        ("tick", 2.58, 0.0, 0.3, -25, 0.0, 0.1, 400, None, 0.0, None),
        # the winged hussar gallops into Moscow
        ("gallop_sand", 4.3, 45.5, 1.5, -27, 0.1, 0.3, 120, 7000, (-0.6, 0.4), None),
        ("trot", 4.3, 4.2, 1.5, -31, 0.1, 0.3, 70, None, (-0.6, 0.4), None),
        ("whinny", 5.25, 0.1, 0.9, -27, 0.02, 0.3, 200, None, 0.4, None),
        # the Kremlin stands up out of the board: camp fires, soldiers' kit, winter air; folds back down
        ("page_flip", 5.1, 0.0, 0.9, -21, 0.0, 0.2, 200, None, 0.0, None),
        ("fire_low", 5.75, 6.0, 1.6, -31, 0.2, 0.4, 150, None, -0.4, None),
        ("army_gear", 5.75, 2.0, 1.6, -33, 0.2, 0.4, 150, None, 0.2, None),
        ("wind_gusty", 5.75, 20.0, 1.6, -37, 0.2, 0.4, 80, None, 0, None),
        ("page_flip", 6.75, 0.45, 0.6, -24, 0.0, 0.15, 200, None, 0.0, None),
        ("tick", 7.2, 0.0, 0.3, -25, 0.0, 0.1, 400, None, 0.0, None),
        # Sweden's arrow takes Novgorod
        ("cloth_whoosh", 7.7, 0.3, 1.0, -30, 0.05, 0.4, 250, None, (-0.6, 0.0), None),
        ("army_gear", 9.1, 8.0, 1.2, -32, 0.1, 0.5, 150, None, -0.3, None),
        ("token_wood", 9.22, 0.1, 0.25, -21, 0.0, 0.1, 150, None, -0.3, None),
        # "Russia naam ka desh" ... "khatm": the name cracks, the red drains
        ("lowboom", 11.88, 0.0, 1.3, -24, 0.0, 0.6, 40, None, 0, None),
        ("timber_fall", 13.08, 2.2, 1.2, -19, 0.02, 0.5, 80, None, 0.2, None),
        ("subdrop", 13.24, 0.0, 1.09, -15, 0.01, 0.5, None, 300, 0, None),
        ("rumble", 13.24, 2.0, 1.09, -26, 0.05, 0.5, None, 220, 0, None),
    ]),
    8: dict(dur=18.22, vo=(77.76, 95.98), cues=[
        # the empty "?" at Moscow; everyone reaches for it from every side, and it rattles
        ("wind_arctic", 0.0, 30.0, 3.7, -36, 0.3, 0.5, 150, None, 0.0, None),
        ("cloth_whoosh", 1.55, 0.35, 0.6, -34, 0.03, 0.25, 300, None, -0.70, None),
        ("cloth_whoosh", 1.72, 0.35, 0.6, -35, 0.03, 0.25, 300, None, -0.42, None),
        ("cloth_whoosh", 1.89, 0.35, 0.6, -34, 0.03, 0.25, 300, None, -0.14, None),
        ("cloth_whoosh", 2.06, 0.35, 0.6, -35, 0.03, 0.25, 300, None, 0.14, None),
        ("cloth_whoosh", 2.23, 0.35, 0.6, -34, 0.03, 0.25, 300, None, 0.42, None),
        ("cloth_whoosh", 2.40, 0.35, 0.6, -35, 0.03, 0.25, 300, None, 0.70, None),
        ("token_wood", 2.62, 0.0, 0.85, -22, 0.0, 0.2, 150, None, 0.1, None),
        # "agle 15 saal": the years roll 1598 → 1613; the board darkens into a bad dream
        ("hit", 3.62, 0.45, 1.6, -21, 0.0, 0.8, 40, None, 0, None),
        ("clock_loop", 3.8, 0.0, 2.4, -35, 0.2, 0.5, 300, None, 0.1, None),
        ("lowboom", 5.92, 0.0, 1.5, -23, 0.0, 0.6, 40, None, 0, None),
        ("rumble", 5.9, 2.0, 1.5, -30, 0.3, 0.5, None, 220, 0, None),
        # the dive through the snow into the famine village (wind, one pair of feet on the snow) and back out
        ("wind_arctic", 7.2, 22.3, 1.0, -26, 0.15, 0.4, 100, None, (0.5, -0.5), None),
        ("wind_gusty", 7.45, 12.0, 1.75, -32, 0.3, 0.4, 80, None, 0, None),
        ("snow_steps", 7.5, 6.0, 1.6, -35, 0.2, 0.4, 200, 6000, -0.1, None),
        ("wind_arctic", 8.8, 50.0, 0.9, -28, 0.1, 0.4, 120, None, (-0.5, 0.5), None),
        # three Dmitrys rise one after another, each stamped FAKE, each claiming the throne
        ("cloth_whoosh", 9.2, 0.3, 0.7, -31, 0.03, 0.3, 250, None, 0.1, None),
        ("cloth_whoosh", 9.6, 0.3, 0.6, -33, 0.03, 0.3, 250, None, 0.5, None),
        ("cloth_whoosh", 9.8, 0.3, 0.6, -33, 0.03, 0.3, 250, None, -0.5, None),
        ("token_wood", 10.11, 0.1, 0.25, -19, 0.0, 0.1, 150, None, 0.1, None),
        ("token_wood", 10.23, 0.1, 0.25, -20, 0.0, 0.1, 150, None, 0.5, None),
        ("token_wood", 10.35, 0.1, 0.25, -20, 0.0, 0.1, 150, None, -0.5, None),
        ("page_flip", 12.25, 0.45, 0.5, -28, 0.0, 0.15, 300, None, 0.1, None),
        ("page_flip", 12.47, 0.45, 0.5, -29, 0.0, 0.15, 300, None, 0.5, None),
        ("page_flip", 12.69, 0.45, 0.5, -29, 0.0, 0.15, 300, None, -0.5, None),
        # "Smuta": the board shakes, the word itself trembles
        ("lowboom", 15.85, 0.0, 2.0, -18, 0.0, 0.8, 40, None, 0, None),
        ("rumble", 15.85, 2.0, 2.37, -22, 0.1, 0.8, None, 260, 0, None),
        ("timber_fall", 15.7, 2.2, 1.2, -22, 0.02, 0.5, 80, None, (-0.4, 0.4), None),
        ("debris", 17.17, 0.0, 1.05, -25, 0.01, 0.4, 120, None, 0.3, None),
    ]),
    7: dict(dur=12.45, vo=(65.31, 77.76), cues=[
        # the throne folds back down into Moscow; winter wind on the board
        ("page_flip", 0.0, 0.45, 0.6, -24, 0.0, 0.15, 200, None, 0.0, None),
        ("wind_arctic", 0.15, 30.0, 3.3, -33, 0.5, 0.3, 150, None, (-0.3, 0.3), None),
        # "Moscow", Feodor rises, "maut"
        ("token_wood", 1.04, 0.1, 0.25, -24, 0.0, 0.1, 200, None, -0.2, None),
        ("cloth_whoosh", 1.8, 0.3, 0.9, -31, 0.05, 0.3, 250, None, 0.3, None),
        ("lowboom", 2.92, 0.0, 1.2, -22, 0.0, 0.5, 40, None, 0, None),
        # the dive through the snow into the Kremlin: wind, the procession's feet on the ice, torches, the funeral bell
        ("wind_arctic", 3.25, 22.3, 1.0, -25, 0.15, 0.4, 100, None, (0.5, -0.5), None),
        ("wind_gusty", 3.5, 8.0, 5.7, -33, 0.4, 0.4, 80, None, 0, None),
        ("snow_steps", 3.6, 3.0, 5.4, -40, 0.5, 0.5, 200, 6000, -0.2, None),
        ("fire_low", 3.6, 2.0, 5.4, -42, 0.5, 0.5, 200, 5000, 0.3, None),
        ("bell_toll", 2.7, 0.0, 3.0, -21, 0.0, 1.0, 80, 6000, 0.35, None),
        ("bell_toll", 4.5, 0.0, 3.0, -23, 0.0, 1.0, 80, 6000, 0.35, None),
        ("bell_toll", 6.3, 0.0, 2.9, -22, 0.0, 1.0, 80, 6000, 0.35, None),
        # the Rurik bar fills 862 → 1598, then snaps on "khatm" with the last toll
        ("ratchet", 5.8, 23.05, 1.4, -23, 0.01, 0.25, 300, None, (-0.4, 0.4), None),
        ("bell_toll", 7.68, 0.0, 3.2, -20, 0.0, 1.4, 80, 6000, 0.35, None),
        ("timber_fall", 8.58, 2.2, 1.0, -19, 0.02, 0.4, 80, None, 0.4, None),
        # back out through the snow to the board: no Tsar
        ("wind_arctic", 8.9, 50.0, 1.3, -27, 0.15, 0.5, 120, None, (-0.5, 0.5), None),
        ("wind_arctic", 10.0, 30.0, 2.45, -36, 0.4, 0.6, 150, None, 0.0, None),
        ("token_wood", 11.05, 0.1, 0.25, -22, 0.0, 0.1, 200, None, 0.1, None),
    ]),
    6: dict(dur=6.89, vo=(58.42, 65.31), cues=[
        # the board swings up from the Cossack road to Moscow
        ("wind_arctic", 0.0, 50.0, 1.5, -29, 0.1, 0.6, 150, None, (-0.4, 0.3), None),
        ("ratchet", 0.68, 23.05, 0.4, -24, 0.0, 0.15, 300, None, -0.2, None),
        # "jeet" stands up, a pen strikes it out on "nahin"
        ("token_wood", 1.45, 0.1, 0.25, -24, 0.0, 0.1, 200, None, 0.0, None),
        ("pencil", 2.28, 1.75, 0.45, -24, 0.01, 0.15, 300, None, (-0.3, 0.3), None),
        # the throne room stands up out of the board like a pop-up page; a big empty hall
        ("page_flip", 2.5, 0.0, 1.0, -20, 0.0, 0.2, 200, None, 0.0, None),
        ("cloth_whoosh", 2.85, 0.3, 0.9, -32, 0.05, 0.3, 250, None, 0.0, None),
        ("wind_gusty", 3.1, 30.0, 3.79, -42, 0.6, 0.3, 200, 2500, 0, None),
        # 1598
        ("lowboom", 6.2, 0.0, 0.69, -20, 0.0, 0.3, 40, None, 0, None),
    ]),
    5: dict(dur=22.26, vo=(36.16, 58.42), cues=[
        # "ye chaaron baatein": four medallions set down on the board, then the red thread pulled through them
        ("token_wood", 0.04, 0.1, 0.25, -24, 0.0, 0.1, 200, None, -0.4, None),
        ("token_wood", 0.26, 0.1, 0.25, -25, 0.0, 0.1, 200, None, -0.6, None),
        ("token_wood", 0.48, 0.1, 0.25, -24, 0.0, 0.1, 200, None, 0.5, None),
        ("token_wood", 0.70, 0.1, 0.25, -25, 0.0, 0.1, 200, None, -0.7, None),
        ("cloth_whoosh", 0.85, 0.3, 1.0, -31, 0.05, 0.4, 250, None, (-0.6, 0.5), None),
        ("wind_arctic", 1.95, 22.3, 0.9, -31, 0.15, 0.4, 150, None, (0.4, -0.4), None),
        # the empire grows from Moscow, era by era (one ratchet click per treaty map), a low bed under it
        ("rumble", 2.3, 2.0, 4.5, -31, 0.4, 1.0, None, 220, 0, None),
        ("ratchet", 2.39, 23.05, 0.32, -23, 0.0, 0.12, 300, None, -0.50, None),
        ("ratchet", 3.04, 23.05, 0.32, -24, 0.0, 0.12, 300, None, -0.36, None),
        ("ratchet", 3.59, 23.05, 0.32, -23, 0.0, 0.12, 300, None, -0.21, None),
        ("ratchet", 4.09, 23.05, 0.32, -24, 0.0, 0.12, 300, None, -0.07, None),
        ("ratchet", 4.59, 23.05, 0.32, -23, 0.0, 0.12, 300, None, 0.07, None),
        ("ratchet", 5.09, 23.05, 0.32, -24, 0.0, 0.12, 300, None, 0.21, None),
        ("ratchet", 5.59, 23.05, 0.32, -23, 0.0, 0.12, 300, None, 0.36, None),
        ("ratchet", 6.09, 23.05, 0.32, -24, 0.0, 0.12, 300, None, 0.50, None),
        # Baltic → Pacific: the span arrow
        ("cloth_whoosh", 5.80, 0.3, 1.0, -31, 0.05, 0.4, 250, None, (-0.7, 0.7), None),
        # "teen sawaal": the 3 lands
        ("hit", 7.86, 0.45, 1.8, -18, 0.0, 0.8, 40, None, 0, None),
        # the questions land (a chip each), growth arrows, the 300-year bar, the crack and the red draining
        ("token_wood", 10.40, 0.1, 0.25, -24, 0.0, 0.1, 200, None, 0.0, None),
        ("cloth_whoosh", 11.25, 0.3, 1.0, -31, 0.05, 0.4, 250, None, (-0.3, 0.6), None),
        ("token_wood", 12.76, 0.1, 0.25, -24, 0.0, 0.1, 200, None, 0.0, None),
        ("ratchet", 12.89, 23.05, 1.2, -21, 0.01, 0.25, 300, None, (-0.4, 0.4), None),
        ("token_wood", 15.31, 0.1, 0.25, -24, 0.0, 0.1, 200, None, 0.0, None),
        ("timber_fall", 16.55, 2.2, 1.2, -16, 0.02, 0.4, 80, None, (-0.4, 0.4), None),
        ("subdrop", 16.89, 0.0, 1.2, -14, 0.01, 0.5, None, 300, 0, None),
        ("rumble", 16.89, 2.0, 1.2, -25, 0.05, 0.5, None, 220, 0, None),
        # down to Orenburg; the road toward India, hooves on it
        ("wind_arctic", 17.40, 50.0, 1.7, -30, 0.2, 0.6, 150, None, (0.5, -0.3), None),
        ("token_wood", 18.52, 0.1, 0.25, -23, 0.0, 0.1, 200, None, -0.3, None),
        ("trot", 18.10, 0.6, 1.3, -36, 0.2, 0.3, 400, 6000, (-0.3, 0.1), None),
        # the riders stand up out of the board: snow, hooves, a snort; then fold back down
        ("cloth_whoosh", 19.25, 0.3, 0.8, -30, 0.05, 0.3, 250, None, -0.2, None),
        ("wind_gusty", 19.34, 18.0, 1.6, -28, 0.2, 0.4, 60, None, 0, None),
        ("trot", 19.34, 4.2, 1.6, -27, 0.15, 0.35, 70, None, (0.5, -0.4), None),
        ("gallop_sand", 19.34, 45.5, 1.6, -33, 0.15, 0.35, 120, 6000, (-0.3, 0.2), None),
        ("snow_steps", 19.4, 3.0, 1.4, -36, 0.1, 0.3, 200, None, 0.2, None),
        ("snort_b", 19.95, 0.0, 0.9, -16, 0.01, 0.15, 100, None, -0.35, None),
        ("cloth_whoosh", 20.72, 0.3, 0.8, -31, 0.05, 0.3, 250, None, 0.2, None),
        # the road stops short: "?"
        ("token_wood", 21.10, 0.1, 0.25, -21, 0.0, 0.1, 200, None, 0.1, None),
    ]),
    4: dict(dur=7.11, vo=(29.05, 36.16), cues=[
        # the board pulls out to the whole empire
        ("wind_arctic", 0.0, 50.0, 1.4, -28, 0.1, 0.6, 150, None, (0.5, -0.3), None),
        # "raajvansh": Nicholas II rises out of St Petersburg
        ("cloth_whoosh", 0.5, 0.3, 1.0, -31, 0.05, 0.4, 200, None, -0.5, None),
        # "teen sau saal": the Romanov bar fills 1613 → 1917
        ("ratchet", 1.19, 23.05, 1.0, -19, 0.01, 0.2, 300, None, (-0.4, 0.4), None),
        # "aath din": the flip clock counts the days
        ("clock_loop", 4.9, 0.0, 2.2, -36, 0.2, 0.5, 300, None, 0.1, None),
        ("page_flip", 5.07, 0.62, 0.3, -22, 0.0, 0.08, 300, None, 0.0, None),
        ("page_flip", 5.201, 0.62, 0.3, -24, 0.0, 0.08, 300, None, -0.15, None),
        ("tick", 5.221, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 5.323, 0.62, 0.3, -23, 0.0, 0.08, 300, None, 0.15, None),
        ("tick", 5.343, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 5.444, 0.62, 0.3, -24, 0.0, 0.08, 300, None, -0.15, None),
        ("tick", 5.464, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 5.566, 0.62, 0.3, -23, 0.0, 0.08, 300, None, 0.15, None),
        ("tick", 5.586, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 5.687, 0.62, 0.3, -24, 0.0, 0.08, 300, None, -0.15, None),
        ("tick", 5.707, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 5.809, 0.62, 0.3, -23, 0.0, 0.08, 300, None, 0.15, None),
        ("tick", 5.829, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        ("page_flip", 5.93, 0.62, 0.3, -24, 0.0, 0.08, 300, None, -0.15, None),
        ("tick", 5.95, 0.0, 0.3, -24, 0.0, 0.1, 400, None, 0.0, None),
        # "khatm ho gaya": the red drains off the map
        ("subdrop", 6.02, 0.0, 1.1, -14, 0.01, 0.5, None, 300, 0, None),
        ("rumble", 6.02, 2.0, 1.09, -25, 0.05, 0.5, None, 220, 0, None),
    ]),
}


def place(out, a, at, gain_db, pan, fi, fo, envpts):
    n = len(a)
    g = np.ones(n, np.float32) * (10 ** (gain_db / 20))
    if fi:
        k = min(n, int(fi * SR)); g[:k] *= np.linspace(0, 1, k)
    if fo:
        k = min(n, int(fo * SR)); g[n - k:] *= np.linspace(1, 0, k)
    if envpts:
        g *= env(n, envpts)
    if isinstance(pan, tuple):
        p = np.linspace(pan[0], pan[1], n, dtype=np.float32)
    else:
        p = np.full(n, pan, np.float32)
    th = (p + 1) * np.pi / 4
    a = a * g[:, None]
    a = np.stack([a[:, 0] * np.cos(th) * 1.414, a[:, 1] * np.sin(th) * 1.414], 1)
    i = int(at * SR)
    j = min(len(out), i + n)
    out[i:j] += a[: j - i]


def lufs(a):
    """integrated loudness (EBU R128) of a stereo float buffer, via ffmpeg"""
    raw = subprocess.run(["ffmpeg", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128", "-f", "null", "-"],
                         input=a.astype(np.float32).tobytes(), capture_output=True).stderr.decode()
    line = [l for l in raw.splitlines() if l.strip().startswith("I:")][-1]
    return float(line.split()[1])


VO_LUFS = -15.0       # the voice, fixed for the whole film
SFX_BELOW = 11.0      # the effects bus sits this many LU under the voice
DUCK_DB = 6.0         # and ducks this much more while the narrator speaks


def main():
    scene, vo_path, sfx_dir, dst = int(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4]
    sc = SCENES[scene]
    n = int(sc["dur"] * SR)
    sfx = np.zeros((n, 2), np.float32)
    bank = {}
    for src, at, off, ln, gdb, fi, fo, hp, lp, pan, envpts in sc["cues"]:
        if src not in bank:
            bank[src] = load(f"{sfx_dir}/{src}.flac")
        a = bank[src][int(off * SR): int((off + ln) * SR)]
        a = filt(a, hp, lp)
        # set the cut to its level: peak for transients, RMS for everything else
        ref = np.abs(a).max() if src in PEAKY else np.sqrt((a ** 2).mean())
        a = a / max(ref, 1e-6)
        place(sfx, a, at, gdb, pan, fi, fo, envpts)
    # the voice bus, at a fixed loudness for the whole film (measured on the full VO, so every scene matches)
    vo_full = load(vo_path)
    vo_gain = 10 ** ((VO_LUFS - lufs(vo_full)) / 20)
    v0, v1 = sc["vo"]
    vo = np.zeros((n, 2), np.float32)
    seg = vo_full[int(v0 * SR): int(v1 * SR)] * vo_gain
    vo[: len(seg)] = seg[:n]
    # the effects bus: trimmed to sit SFX_BELOW under the voice, then ducked under the words
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    sfx *= 10 ** ((VO_LUFS - SFX_BELOW - lufs(sfx)) / 20)
    venv = uniform_filter1d(np.abs(vo).max(axis=1), size=int(0.03 * SR))
    speaking = (maximum_filter1d(venv, size=int(0.25 * SR)) > 0.02).astype(np.float32)
    speaking = uniform_filter1d(speaking, size=int(0.18 * SR))           # smooth attack and release
    duck = 10 ** (-DUCK_DB * speaking / 20)
    sfx *= duck[:, None].astype(np.float32)
    out = vo + sfx
    # a peak limiter (5 ms look-around, 120 ms release)
    peak = float(np.abs(out).max())
    lvl = maximum_filter1d(np.abs(out).max(axis=1), size=int(0.005 * SR))
    g = np.minimum(1.0, 0.84 / np.maximum(lvl, 1e-6))
    g = np.minimum(g, uniform_filter1d(g, size=int(0.12 * SR)))
    out *= g[:, None].astype(np.float32)
    raw = dst + ".raw.f32"
    out.astype(np.float32).tofile(raw)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", raw, "-c:a", "pcm_s24le", dst], check=True)
    subprocess.run(["rm", "-f", raw])
    print(f"scene {scene}: voice {lufs(vo):.1f} LUFS, effects {lufs(sfx):.1f} LUFS (ducked), mix {lufs(out):.1f} LUFS, peak before limiter {peak:.2f} -> {dst}")


if __name__ == "__main__":
    main()
