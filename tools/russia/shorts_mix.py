#!/usr/bin/env python3
"""Russian Empire Shorts: the sound mix. NO music: the creator's VO (1.10x) and Sonniss GDC recordings, each the literal
thing on screen, placed on its word. Same buses as the long video (tools/russia/mix_scene.py): voice at a fixed loudness,
effects SFX_BELOW under it and ducked under the words, a peak limiter.

    python3 -I tools/russia/shorts_mix.py <n> [out.wav]

Reads public/russia/shorts/vo/vo<n>_110.wav and public/russia/audio/sfx/*.flac; writes
public/russia/shorts/audio/s<n>_mix.wav by default.
"""
import importlib.util
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
_spec = importlib.util.spec_from_file_location("mix_scene", ROOT / "tools/russia/mix_scene.py")
M = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(M)
SR, load, filt, place, lufs, PEAKY = M.SR, M.load, M.filt, M.place, M.lufs, M.PEAKY
VO_LUFS, SFX_BELOW, DUCK_DB = M.VO_LUFS, M.SFX_BELOW, M.DUCK_DB

# cues: (source, at, offset, length, level dBFS, fade in, fade out, hp, lp, pan -1..1 or (from, to), env pts)
# prettier-ignore
SHORTS = {
    1: dict(dur=132.2, cues=[
        # frame 0: the riders in the snow
        ("wind_arctic", 0.00, 0.0, 4.6, -29, 0.0, 1.0, 150, 7000, (-0.3, 0.3), None),
        ("trot", 0.00, 0.0, 4.2, -26, 0.0, 0.6, 120, None, 0.1, None),
        ("snort_a", 0.90, 0.0, 0.8, -28, 0.0, 0.3, 200, None, -0.3, None),
        ("hit", 1.80, 0.0, 0.5, -23, 0.0, 0.2, 150, None, 0.0, None),             # 22,000
        ("cloth_whoosh", 3.25, 0.2, 1.2, -27, 0.05, 0.4, 250, None, (0.3, -0.3), None),   # snow into the map
        ("pencil", 3.95, 0.0, 1.0, -27, 0.0, 0.3, 300, None, 0.3, None),          # the route draws
        # the palace, the killing, 1801
        ("cloth_whoosh", 5.50, 0.3, 0.9, -30, 0.05, 0.3, 250, None, (-0.2, 0.2), None),
        ("page_flip", 5.65, 0.0, 0.7, -25, 0.0, 0.2, 200, None, 0.2, None),
        ("hit", 7.20, 0.0, 0.5, -21, 0.0, 0.2, 120, None, 0.0, None),             # क़त्ल
        ("lowboom", 7.22, 0.0, 1.5, -25, 0.0, 0.7, 40, None, 0.0, None),
        ("token_wood", 8.90, 0.0, 0.3, -24, 0.0, 0.1, 150, None, 0.0, None),      # 1801
        ("lowboom", 8.92, 0.0, 1.2, -29, 0.0, 0.6, 40, None, 0.0, None),
        # Paul
        ("cloth_whoosh", 9.50, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("bell_toll", 10.40, 0.0, 1.6, -32, 0.0, 0.8, 150, None, 0.2, None),
        ("cloth_whoosh", 12.85, 0.3, 0.8, -30, 0.05, 0.3, 250, None, (0.2, -0.2), None),
        ("hit", 15.00, 0.0, 0.4, -26, 0.0, 0.2, 150, None, -0.3, None),          # the enemy: Britain
        # London to India, the money
        ("cloth_whoosh", 16.95, 0.2, 1.8, -31, 0.1, 0.6, 250, None, (-0.4, 0.4), None),
        ("coins", 18.00, 0.0, 1.2, -27, 0.0, 0.4, 300, None, 0.3, None),
        ("coin_pouch", 20.80, 0.0, 0.9, -28, 0.0, 0.3, 200, None, 0.3, None),
        ("page_flip", 22.30, 0.0, 0.7, -26, 0.0, 0.2, 200, None, 0.0, None),      # East India House
        ("cloth_whoosh", 24.25, 0.3, 0.7, -31, 0.05, 0.3, 250, None, (0.2, -0.2), None),
        # Napoleon; one enemy; one aim
        ("cloth_whoosh", 25.45, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (-0.3, 0.2), None),
        ("pencil", 26.60, 0.0, 1.0, -28, 0.0, 0.3, 300, None, 0.2, None),
        ("cloth_whoosh", 28.15, 0.2, 0.9, -30, 0.05, 0.3, 250, None, (0.3, -0.3), None),
        ("cloth_whoosh", 29.75, 0.2, 1.1, -30, 0.05, 0.4, 250, None, (-0.3, 0.3), None),
        ("hit", 30.60, 0.0, 0.4, -25, 0.0, 0.2, 150, None, 0.3, None),            # भारत
        # the order to the Don
        ("pencil", 32.00, 0.0, 0.9, -27, 0.0, 0.3, 300, None, 0.2, None),
        ("page_flip", 33.00, 0.0, 0.7, -25, 0.0, 0.2, 200, None, 0.2, None),
        ("trot", 33.30, 1.0, 1.3, -32, 0.2, 0.4, 150, 6000, 0.2, None),
        ("hit", 34.60, 0.0, 0.4, -24, 0.0, 0.2, 150, None, 0.0, None),            # march!
        ("army_gear", 34.75, 0.0, 1.6, -30, 0.05, 0.5, 200, None, (-0.2, 0.2), None),
        ("pencil", 36.70, 0.0, 3.0, -28, 0.1, 0.4, 300, None, (-0.2, 0.4), None),  # the route draws
        ("token_wood", 37.30, 0.0, 0.3, -27, 0.0, 0.1, 150, None, 0.0, None),
        ("token_wood", 37.90, 0.0, 0.3, -27, 0.0, 0.1, 150, None, 0.2, None),
        ("token_wood", 39.30, 0.0, 0.3, -27, 0.0, 0.1, 150, None, 0.4, None),
        # the map that ends at Khiva
        ("paper_rip", 40.20, 0.0, 0.9, -30, 0.0, 0.3, 300, None, 0.0, None),
        ("page_flip", 40.25, 0.0, 0.7, -25, 0.0, 0.2, 200, None, 0.0, None),
        ("pencil", 40.70, 0.0, 2.6, -29, 0.1, 0.5, 300, None, (-0.3, 0.3), None),
        ("hit", 44.80, 0.0, 0.4, -26, 0.0, 0.2, 150, None, 0.3, None),            # ?
        # the fly: steppe, desert, Hindu Kush, India
        ("cloth_whoosh", 47.00, 0.2, 1.4, -28, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("wind_arctic", 47.40, 0.0, 3.2, -29, 0.4, 0.8, 150, 7000, (-0.3, 0.3), None),
        ("wind_gusty", 50.20, 0.0, 4.4, -29, 0.5, 1.0, 200, 6000, (0.3, -0.2), None),
        ("lowboom", 54.70, 0.0, 1.3, -28, 0.0, 0.6, 40, None, 0.0, None),
        # 22,000 riders
        ("cloth_whoosh", 54.70, 0.2, 1.0, -29, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("wind_arctic", 55.20, 0.0, 6.2, -31, 0.3, 1.0, 150, 7000, (-0.3, 0.3), None),
        ("trot", 55.30, 0.0, 3.5, -25, 0.2, 0.5, 120, None, 0.0, None),
        ("snort_b", 56.10, 0.0, 0.8, -28, 0.0, 0.3, 200, None, 0.3, None),
        ("hit", 56.60, 0.0, 0.4, -25, 0.0, 0.2, 150, None, 0.0, None),            # ≈ 22,000
        ("whinny", 57.70, 0.0, 1.4, -29, 0.0, 0.5, 200, None, -0.3, None),
        ("snow_steps", 58.70, 0.0, 2.5, -28, 0.1, 0.5, 150, None, (-0.2, 0.2), None),   # बर्फ़, कीचड़
        ("leather", 59.40, 0.0, 1.2, -31, 0.1, 0.4, 200, None, 0.3, None),
        ("trot", 61.20, 2.0, 3.2, -32, 0.3, 0.8, 150, 6000, 0.0, None),           # weeks of riding, on the map
        # St Petersburg at night: the officers
        ("cloth_whoosh", 64.40, 0.3, 1.0, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("clock_loop", 65.00, 0.0, 4.6, -32, 0.4, 0.6, 300, None, 0.0, None),
        ("steps_loop", 68.10, 0.0, 2.0, -29, 0.2, 0.4, 120, None, (-0.4, 0.4), None),
        ("hit", 70.00, 0.0, 0.4, -24, 0.0, 0.2, 150, None, 0.0, None),            # 23 March
        ("bell_toll", 70.05, 0.0, 1.6, -31, 0.0, 0.8, 150, None, 0.2, None),
        ("fire_low", 70.60, 0.0, 2.8, -33, 0.3, 0.5, 300, 6000, -0.5, None),       # candles in the corridor
        ("steps_loop", 70.70, 0.0, 2.6, -28, 0.2, 0.4, 120, None, (-0.4, 0.4), None),
        ("cloth_whoosh", 73.30, 0.3, 0.8, -30, 0.05, 0.3, 250, None, (-0.2, 0.2), None),
        ("crowd_murmur", 73.50, 0.0, 4.2, -34, 0.4, 0.8, 300, 5000, (-0.2, 0.2), None),   # the struggle
        ("hit", 76.10, 0.0, 0.4, -27, 0.0, 0.2, 150, None, -0.2, None),           # मना
        ("debris", 78.35, 0.0, 0.7, -27, 0.0, 0.3, 300, None, 0.0, None),          # the medallion cracks
        ("hit", 78.36, 0.0, 0.5, -22, 0.0, 0.2, 120, None, 0.0, None),
        ("lowboom", 78.40, 0.0, 1.6, -25, 0.0, 0.8, 40, None, 0.0, None),
        # suspicion: British money
        ("coin_pouch", 80.70, 0.0, 0.9, -28, 0.0, 0.3, 200, None, -0.4, None),
        ("pencil", 81.30, 0.0, 1.2, -29, 0.0, 0.3, 300, None, (-0.4, 0.3), None),
        ("hit", 83.40, 0.0, 0.4, -26, 0.0, 0.2, 150, None, 0.0, None),
        # Alexander, the recall
        ("cloth_whoosh", 85.20, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("bell_toll", 85.90, 0.0, 1.6, -31, 0.0, 0.8, 150, None, -0.2, None),
        ("token_wood", 88.50, 0.0, 0.3, -25, 0.0, 0.1, 150, None, 0.0, None),      # the crown
        ("hit", 91.90, 0.0, 0.4, -24, 0.0, 0.2, 150, None, 0.0, None),            # वापस बुलाओ
        ("gallop_sand", 93.10, 0.0, 2.9, -27, 0.2, 0.6, 150, None, (-0.4, 0.3), None),   # the courier
        ("whinny", 96.10, 0.0, 1.4, -28, 0.0, 0.5, 200, None, 0.3, None),          # 22,000 horses turn
        ("trot", 96.40, 1.0, 2.4, -31, 0.3, 0.6, 150, 6000, (0.3, -0.2), None),
        ("hit", 98.90, 0.0, 0.5, -23, 0.0, 0.25, 150, None, 0.2, None),           # the X
        ("lowboom", 98.92, 0.0, 1.4, -27, 0.0, 0.7, 40, None, 0.0, None),
        # what if
        ("cloth_whoosh", 101.30, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("cloth_whoosh", 104.10, 0.2, 1.0, -29, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("wind_gusty", 104.20, 0.0, 3.4, -30, 0.4, 0.8, 200, 6000, (0.3, -0.3), None),   # the desert
        ("cloth_whoosh", 107.25, 0.3, 0.8, -31, 0.05, 0.3, 250, None, (0.2, -0.2), None),
        # 100 years of fear; the Great Game
        ("cloth_whoosh", 108.50, 0.2, 1.5, -29, 0.1, 0.5, 250, None, (-0.3, 0.3), None),
        ("hit", 109.40, 0.0, 0.4, -25, 0.0, 0.2, 150, None, 0.0, None),
        ("clock_loop", 110.60, 0.0, 2.2, -32, 0.2, 0.5, 300, None, 0.0, None),
        ("rumble", 112.60, 0.0, 2.2, -29, 0.4, 0.8, 40, 4000, 0.0, None),          # the empire spreads south
        ("lowboom", 113.60, 0.0, 1.4, -26, 0.0, 0.7, 40, None, 0.0, None),
        ("hit", 116.20, 0.0, 0.3, -28, 0.0, 0.15, 150, None, -0.2, None),         # THE
        ("hit", 116.60, 0.0, 0.3, -26, 0.0, 0.15, 150, None, 0.2, None),          # GREAT
        ("hit", 117.10, 0.0, 0.5, -22, 0.0, 0.2, 120, None, 0.0, None),           # GAME
        ("subdrop", 117.12, 0.0, 1.6, -25, 0.0, 0.8, 30, None, 0.0, None),
        # the CTA: the long video's card rises out of the map
        ("cloth_whoosh", 117.85, 0.2, 1.2, -28, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("page_flip", 118.30, 0.0, 0.7, -27, 0.0, 0.2, 200, None, 0.0, None),
        ("token_wood", 121.00, 0.0, 0.3, -26, 0.0, 0.1, 150, None, -0.2, None),    # 300 साल
        ("token_wood", 123.40, 0.0, 0.3, -26, 0.0, 0.1, 150, None, 0.2, None),     # 8 दिन
        ("cloth_whoosh", 127.95, 0.3, 0.8, -30, 0.05, 0.3, 250, None, (0.3, -0.4), None),   # the arrow to the link
        ("hit", 130.30, 0.0, 0.6, -22, 0.0, 0.3, 120, None, 0.0, None),           # the final hit
        ("lowboom", 130.32, 0.0, 1.8, -25, 0.0, 0.9, 40, None, 0.0, None),
    ]),
    2: dict(dur=133.4, cues=[
        # frame 0: Moscow burning
        ("fire_big", 0.00, 0.0, 4.8, -26, 0.0, 1.0, 80, None, (-0.2, 0.2), None),
        ("crowd_scream", 0.30, 0.0, 3.6, -36, 0.3, 0.8, 300, 5000, (0.4, -0.2), None),
        ("cloth_whoosh", 1.35, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.2, 0.2), None),   # Napoleon's medallion
        ("timber_fall", 3.55, 0.0, 1.8, -27, 0.0, 0.7, 80, None, 0.2, None),          # जलने: the flare
        ("cloth_whoosh", 3.80, 0.2, 1.2, -28, 0.05, 0.4, 250, None, (0.3, -0.3), None),   # smoke into the map
        ("fire_low", 4.40, 0.0, 4.0, -31, 0.3, 0.8, 200, 6000, 0.0, None),
        ("hit", 7.20, 0.0, 0.4, -25, 0.0, 0.2, 150, None, 0.0, None),             # सबसे बड़ी हार
        ("lowboom", 8.30, 0.0, 1.4, -27, 0.0, 0.7, 40, None, 0.0, None),          # 1812
        ("token_wood", 8.32, 0.0, 0.3, -25, 0.0, 0.1, 150, None, 0.0, None),
        # Napoleon's Europe
        ("pencil", 8.60, 0.0, 1.3, -30, 0.1, 0.4, 300, None, (-0.3, 0.3), None),
        ("cloth_whoosh", 10.10, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("cloth_whoosh", 12.70, 0.3, 0.8, -30, 0.05, 0.3, 250, None, (0.2, -0.2), None),
        # the Neman: 4.5 lakh
        ("army_gear", 13.10, 0.0, 4.0, -27, 0.3, 0.6, 150, None, (-0.3, 0.3), None),
        ("sea_waves", 13.10, 0.0, 1.6, -36, 0.3, 0.5, 200, 3000, 0.0, None),
        ("hit", 14.80, 0.0, 0.5, -23, 0.0, 0.2, 150, None, 0.0, None),
        ("steps_loop", 14.80, 0.0, 3.6, -28, 0.2, 0.6, 120, None, (-0.3, 0.3), None),
        ("token_wood", 17.00, 0.0, 0.3, -30, 0.0, 0.1, 150, None, -0.4, None),
        ("token_wood", 17.36, 0.0, 0.3, -30, 0.0, 0.1, 150, None, 0.0, None),
        ("token_wood", 17.72, 0.0, 0.3, -30, 0.0, 0.1, 150, None, 0.4, None),
        # the two armies; falling back, burning
        ("ratchet", 18.60, 0.0, 0.7, -28, 0.0, 0.2, 200, None, -0.2, None),
        ("ratchet", 19.70, 0.0, 0.5, -28, 0.0, 0.2, 200, None, 0.2, None),
        ("cloth_whoosh", 20.70, 0.2, 1.2, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("fire_ignite", 24.85, 0.0, 1.2, -26, 0.0, 0.4, 150, None, 0.2, None),
        ("fire_low", 25.10, 0.0, 3.2, -31, 0.2, 0.8, 200, 6000, (-0.3, 0.3), None),
        ("clock_loop", 27.60, 0.0, 5.4, -33, 0.4, 0.8, 300, None, 0.0, None),        # the endless road
        ("hit", 31.30, 0.0, 0.4, -26, 0.0, 0.2, 150, None, 0.0, None),
        # Borodino
        ("cloth_whoosh", 33.20, 0.2, 1.4, -29, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("gun_distant", 35.50, 0.0, 1.6, -27, 0.0, 0.6, 60, None, -0.4, None),
        ("rifle_volley", 36.60, 0.0, 1.4, -29, 0.0, 0.6, 150, None, 0.3, None),
        ("broadside", 38.30, 0.0, 1.6, -24, 0.0, 0.7, 40, None, 0.0, None),          # the Veo cannons
        ("gun_distant", 39.10, 0.0, 1.0, -28, 0.0, 0.5, 60, None, 0.4, None),
        ("hit", 40.15, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.0, None),            # ?
        # Kutuzov
        ("cloth_whoosh", 42.50, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("bell_toll", 43.30, 0.0, 1.6, -32, 0.0, 0.8, 150, None, 0.2, None),
        ("hit", 47.70, 0.0, 0.4, -24, 0.0, 0.2, 150, None, -0.2, None),           # Moscow छोड़ दो
        ("hit", 48.80, 0.0, 0.4, -24, 0.0, 0.2, 150, None, 0.2, None),            # सेना बचाओ
        ("army_gear", 49.00, 0.0, 1.6, -31, 0.2, 0.5, 150, None, (0.2, -0.2), None),
        ("token_wood", 53.20, 0.0, 0.3, -27, 0.0, 0.1, 150, None, -0.2, None),
        ("token_wood", 55.70, 0.0, 0.3, -27, 0.0, 0.1, 150, None, 0.2, None),
        # 14 September: waiting on the hill
        ("lowboom", 56.00, 0.0, 1.3, -27, 0.0, 0.6, 40, None, 0.0, None),
        ("wind_gusty", 57.20, 0.0, 6.8, -33, 0.5, 1.0, 200, 5000, (-0.3, 0.3), None),
        ("chain", 61.50, 0.0, 1.0, -30, 0.0, 0.4, 300, None, 0.2, None),           # the keys
        ("hit", 63.05, 0.0, 0.4, -28, 0.0, 0.2, 150, None, 0.0, None),            # no one comes
        # the empty city
        ("steps_loop", 64.20, 0.0, 2.0, -31, 0.2, 0.5, 120, None, (-0.3, 0.3), None),
        ("wind_gusty", 66.00, 1.0, 3.4, -32, 0.4, 0.8, 200, 5000, (0.3, -0.3), None),
        # that night: fire
        ("fire_ignite", 69.50, 0.0, 1.4, -24, 0.0, 0.4, 100, None, 0.0, None),
        ("fire_big", 70.00, 0.0, 8.6, -24, 0.3, 1.2, 80, None, (-0.3, 0.3), None),
        ("timber_fall", 73.80, 0.0, 1.8, -28, 0.0, 0.7, 80, None, -0.3, None),       # wooden houses
        ("debris", 75.40, 0.0, 0.8, -30, 0.0, 0.3, 200, None, 0.3, None),
        ("lowboom", 77.90, 0.0, 1.6, -28, 0.0, 0.8, 40, None, 0.0, None),          # ash
        # who set it?
        ("fire_low", 78.60, 0.0, 7.4, -33, 0.3, 1.0, 200, 6000, 0.0, None),
        ("token_wood", 80.10, 0.0, 0.3, -26, 0.0, 0.1, 150, None, -0.4, None),
        ("coin_pouch", 83.20, 0.0, 0.9, -28, 0.0, 0.3, 200, None, 0.4, None),
        ("hit", 85.90, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.0, None),
        # the Kremlin, the letter, no reply
        ("cloth_whoosh", 86.20, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("fire_low", 86.40, 0.0, 3.0, -32, 0.3, 0.6, 300, 6000, -0.5, None),
        ("pencil", 88.20, 0.0, 1.4, -27, 0.0, 0.4, 300, None, 0.3, None),          # writing to the Tsar
        ("paper_rip", 89.55, 0.0, 0.5, -32, 0.0, 0.2, 300, None, 0.0, None),
        ("cloth_whoosh", 89.60, 0.3, 1.4, -31, 0.05, 0.5, 250, None, (-0.3, 0.4), None),
        ("hit", 91.20, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.0, None),
        # a month; October
        ("clock_loop", 93.00, 0.0, 2.2, -29, 0.1, 0.4, 300, None, 0.0, None),
        ("tick", 93.00, 0.0, 0.2, -30, 0.0, 0.05, 300, None, 0.0, None),
        ("lowboom", 95.40, 0.0, 1.4, -27, 0.0, 0.7, 40, None, 0.0, None),
        ("cloth_whoosh", 96.20, 0.2, 1.4, -30, 0.05, 0.5, 250, None, (0.4, -0.4), None),
        # the real weapon: no food, Cossacks, winter
        ("hit", 99.90, 0.0, 0.4, -25, 0.0, 0.2, 150, None, 0.0, None),
        ("grain_sack", 100.90, 0.0, 0.9, -28, 0.0, 0.3, 200, None, 0.2, None),
        ("gallop_sand", 101.90, 0.0, 2.3, -25, 0.1, 0.5, 120, None, (-0.4, 0.4), None),
        ("whinny", 102.60, 0.0, 1.4, -28, 0.0, 0.5, 200, None, 0.3, None),
        ("wind_arctic", 104.10, 0.0, 7.6, -26, 0.2, 1.4, 150, 7000, (-0.3, 0.3), None),
        ("snow_steps", 104.30, 0.0, 3.8, -28, 0.2, 0.6, 150, None, (0.2, -0.2), None),
        ("leather", 106.20, 0.0, 1.2, -31, 0.1, 0.4, 200, None, -0.3, None),
        ("cloth_whoosh", 108.10, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("ratchet", 109.60, 0.0, 1.0, -28, 0.0, 0.3, 200, None, 0.0, None),          # the bar shrinks
        ("hit", 114.00, 0.0, 0.5, -24, 0.0, 0.2, 150, None, 0.0, None),            # हार
        # 1814: Paris
        ("cloth_whoosh", 115.20, 0.2, 1.6, -28, 0.05, 0.5, 250, None, (0.4, -0.4), None),
        ("lowboom", 115.30, 0.0, 1.4, -26, 0.0, 0.7, 40, None, 0.0, None),
        ("trot", 116.30, 0.0, 3.2, -28, 0.2, 0.6, 120, None, (-0.2, 0.2), None),     # Alexander rides in
        ("crowd_murmur", 116.40, 0.0, 3.2, -33, 0.4, 0.8, 300, 5000, (0.3, -0.3), None),
        ("bell_toll", 119.60, 0.0, 1.8, -29, 0.0, 0.9, 150, None, 0.0, None),       # सबसे बड़ी जीत
        # 100 years later: 8 days
        ("clock_loop", 121.70, 0.0, 2.6, -32, 0.2, 0.5, 300, None, 0.0, None),
        ("hit", 124.50, 0.0, 0.5, -22, 0.0, 0.25, 120, None, 0.0, None),
        ("subdrop", 124.52, 0.0, 1.6, -26, 0.0, 0.8, 30, None, 0.0, None),
        # the CTA
        ("cloth_whoosh", 125.75, 0.2, 1.2, -28, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("page_flip", 126.20, 0.0, 0.7, -27, 0.0, 0.2, 200, None, 0.0, None),
        ("cloth_whoosh", 129.35, 0.3, 0.8, -30, 0.05, 0.3, 250, None, (0.3, -0.4), None),
        ("hit", 131.70, 0.0, 0.6, -22, 0.0, 0.3, 120, None, 0.0, None),
        ("lowboom", 131.72, 0.0, 1.6, -25, 0.0, 0.8, 40, None, 0.0, None),
    ]),
}


def main():
    n = int(sys.argv[1])
    dst = sys.argv[2] if len(sys.argv) > 2 else str(ROOT / f"public/russia/shorts/audio/s{n}_mix.wav")
    Path(dst).parent.mkdir(parents=True, exist_ok=True)
    sc = SHORTS[n]
    N = int(sc["dur"] * SR)
    sfx = np.zeros((N, 2), np.float32)
    bank = {}
    for src, at, off, ln, gdb, fi, fo, hp, lp, pan, envpts in sc["cues"]:
        if src not in bank:
            bank[src] = load(ROOT / f"public/russia/audio/sfx/{src}.flac")
        a = bank[src][int(off * SR): int((off + ln) * SR)]
        a = filt(a, hp, lp)
        ref = np.abs(a).max() if src in PEAKY else np.sqrt((a ** 2).mean())
        a = a / max(ref, 1e-6)
        place(sfx, a, at, gdb, pan, fi, fo, envpts)
    vo_full = load(ROOT / f"public/russia/shorts/vo/vo{n}_110.wav")
    vo = np.zeros((N, 2), np.float32)
    seg = vo_full[:N] * 10 ** ((VO_LUFS - lufs(vo_full)) / 20)
    vo[: len(seg)] = seg
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    sfx *= 10 ** ((VO_LUFS - SFX_BELOW - lufs(sfx)) / 20)
    venv = uniform_filter1d(np.abs(vo).max(axis=1), size=int(0.03 * SR))
    speaking = (maximum_filter1d(venv, size=int(0.25 * SR)) > 0.02).astype(np.float32)
    speaking = uniform_filter1d(speaking, size=int(0.18 * SR))
    sfx *= (10 ** (-DUCK_DB * speaking / 20))[:, None].astype(np.float32)
    out = vo + sfx
    peak = float(np.abs(out).max())
    lvl = maximum_filter1d(np.abs(out).max(axis=1), size=int(0.005 * SR))
    g = np.minimum(1.0, 0.84 / np.maximum(lvl, 1e-6))
    g = np.minimum(g, uniform_filter1d(g, size=int(0.12 * SR)))
    out *= g[:, None].astype(np.float32)
    raw = dst + ".raw.f32"
    out.astype(np.float32).tofile(raw)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", raw, "-c:a", "pcm_s24le", dst], check=True)
    Path(raw).unlink()
    print(f"short {n}: voice {lufs(vo):.1f} LUFS, effects {lufs(sfx):.1f} LUFS (ducked), mix {lufs(out):.1f} LUFS, peak before limiter {peak:.2f} -> {dst}")


if __name__ == "__main__":
    main()
