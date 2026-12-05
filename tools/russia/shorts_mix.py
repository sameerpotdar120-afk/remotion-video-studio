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
    3: dict(dur=131.6, cues=[
        # frame 0: a battleship burning at Tsushima; 38 ships, 35 sink
        ("shell_hit", 0.00, 0.0, 1.2, -25, 0.0, 0.5, 80, None, 0.2, None),
        ("fire_big", 0.00, 0.0, 4.7, -30, 0.0, 0.8, 100, None, (-0.2, 0.2), None),
        ("sea_waves", 0.00, 0.0, 4.7, -32, 0.2, 0.8, 150, 5000, 0.0, None),
        ("tick", 0.05, 0.0, 0.2, -30, 0.0, 0.05, 300, None, 0.0, None),
        ("gun_distant", 1.40, 0.0, 1.4, -28, 0.0, 0.6, 60, None, -0.4, None),
        ("sink_splash", 3.30, 0.0, 1.6, -24, 0.0, 0.6, 100, None, 0.0, None),
        ("bubbles", 3.60, 0.0, 1.2, -30, 0.0, 0.5, 200, None, 0.0, None),
        ("cloth_whoosh", 4.30, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        # Russia, Japan; 1904
        ("token_wood", 4.80, 0.0, 0.3, -26, 0.0, 0.1, 150, None, -0.3, None),
        ("token_wood", 7.45, 0.0, 0.3, -26, 0.0, 0.1, 150, None, 0.3, None),
        ("lowboom", 8.26, 0.0, 1.4, -26, 0.0, 0.7, 40, None, 0.0, None),
        # Port Arthur blockaded
        ("cloth_whoosh", 9.70, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("sea_waves", 9.84, 0.0, 2.6, -33, 0.3, 0.6, 150, 5000, 0.0, None),
        ("gun_distant", 10.80, 0.0, 1.2, -30, 0.0, 0.5, 60, None, 0.4, None),
        ("token_wood", 12.50, 0.0, 0.3, -30, 0.0, 0.1, 150, None, -0.4, None),
        ("token_wood", 12.80, 0.0, 0.3, -30, 0.0, 0.1, 150, None, 0.0, None),
        ("token_wood", 13.10, 0.0, 0.3, -30, 0.0, 0.1, 150, None, 0.4, None),
        ("chain", 15.60, 0.0, 1.0, -28, 0.0, 0.4, 300, None, 0.0, None),
        # Nicholas II; the Baltic fleet
        ("cloth_whoosh", 16.55, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("bell_toll", 17.20, 0.0, 1.6, -33, 0.0, 0.8, 150, None, 0.2, None),
        ("whistle", 19.30, 0.0, 1.2, -32, 0.0, 0.5, 300, None, -0.3, None),
        ("sea_waves", 19.20, 0.0, 2.4, -34, 0.3, 0.6, 150, 5000, 0.0, None),
        ("cloth_whoosh", 21.45, 0.3, 1.4, -30, 0.05, 0.5, 250, None, (-0.4, 0.4), None),
        # the route: seven months at sea
        ("hit", 23.20, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.0, None),
        ("pencil", 23.96, 0.0, 1.6, -31, 0.1, 0.4, 300, None, (-0.3, 0.3), None),
        ("sea_waves", 24.00, 0.0, 9.3, -31, 0.4, 1.0, 150, 5000, (-0.2, 0.2), None),
        ("clock_loop", 24.00, 0.0, 9.4, -33, 0.3, 0.8, 300, None, 0.0, None),
        ("lowboom", 31.30, 0.0, 1.4, -27, 0.0, 0.7, 40, None, 0.0, None),
        # the North Sea at night: Dogger Bank
        ("cloth_whoosh", 33.50, 0.3, 1.4, -30, 0.05, 0.5, 250, None, (0.4, -0.4), None),
        ("hit", 34.66, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.0, None),
        ("wind_gusty", 35.00, 0.0, 7.2, -32, 0.5, 0.8, 200, 4000, (-0.3, 0.3), None),
        ("sea_waves", 35.00, 0.0, 7.2, -32, 0.5, 0.8, 150, 4000, 0.0, None),
        ("machine_stop", 36.70, 0.0, 0.8, -32, 0.0, 0.3, 200, None, -0.3, None),     # searchlights on
        ("rumble", 38.90, 0.0, 2.3, -31, 0.3, 0.6, 40, None, 0.0, None),
        ("rifle_volley", 41.24, 0.0, 1.0, -27, 0.0, 0.5, 150, None, -0.2, None),
        ("broadside", 41.30, 0.0, 1.6, -24, 0.0, 0.7, 40, None, 0.2, None),
        ("shell_splash", 41.80, 0.0, 1.0, -29, 0.0, 0.4, 150, None, 0.4, None),
        ("page_flip", 42.25, 0.0, 0.7, -28, 0.0, 0.2, 200, None, 0.0, None),          # the postcard
        ("sea_waves", 42.30, 0.0, 3.5, -34, 0.3, 0.8, 150, 4000, 0.0, None),
        # Britain furious; friends; ports shut
        ("cloth_whoosh", 45.80, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("crowd_murmur", 45.90, 0.0, 4.4, -33, 0.4, 0.8, 300, 5000, (0.3, -0.3), None),
        ("hit", 48.74, 0.0, 0.5, -24, 0.0, 0.2, 150, None, 0.0, None),
        ("cloth_whoosh", 50.30, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (-0.4, 0.4), None),
        ("pencil", 50.50, 0.0, 1.2, -31, 0.0, 0.4, 300, None, 0.2, None),
        ("chain", 52.40, 0.0, 0.6, -30, 0.0, 0.2, 300, None, -0.5, None),
        ("chain", 52.84, 0.0, 0.6, -30, 0.0, 0.2, 300, None, 0.0, None),
        ("chain", 53.30, 0.0, 0.6, -30, 0.0, 0.2, 300, None, 0.5, None),
        ("hit", 53.40, 0.0, 0.4, -26, 0.0, 0.2, 150, None, 0.0, None),
        # coal by hand, at sea, in the heat
        ("cloth_whoosh", 54.50, 0.2, 1.1, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("grain_sack", 54.60, 0.0, 0.9, -27, 0.0, 0.3, 150, None, -0.2, None),
        ("sea_waves", 55.00, 0.0, 5.0, -33, 0.4, 0.8, 150, 5000, 0.0, None),
        ("debris", 56.80, 0.0, 0.9, -31, 0.0, 0.4, 200, None, 0.2, None),           # coal tipped
        ("grain_sack", 57.60, 0.0, 0.9, -29, 0.0, 0.3, 150, None, 0.3, None),
        ("debris", 58.70, 0.0, 0.9, -31, 0.0, 0.4, 200, None, -0.2, None),
        # Madagascar: the telegram; the fleet is lost
        ("cloth_whoosh", 59.70, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (-0.4, 0.4), None),
        ("sea_waves", 60.20, 0.0, 7.8, -34, 0.4, 1.0, 150, 5000, 0.0, None),
        ("paper_rip", 62.35, 0.0, 0.5, -30, 0.0, 0.2, 300, None, 0.0, None),
        ("tick", 62.40, 0.0, 0.2, -28, 0.0, 0.05, 300, None, 0.0, None),
        ("hit", 63.00, 0.0, 0.5, -25, 0.0, 0.2, 150, None, 0.0, None),
        ("page_flip", 64.90, 0.0, 0.7, -28, 0.0, 0.2, 200, None, 0.0, None),
        ("lowboom", 66.70, 0.0, 1.6, -28, 0.0, 0.8, 40, None, 0.0, None),
        # onward: Vladivostok; May 1905
        ("hit", 69.48, 0.0, 0.4, -25, 0.0, 0.2, 150, None, 0.0, None),
        ("pencil", 70.30, 0.0, 1.8, -31, 0.1, 0.5, 300, None, (-0.3, 0.3), None),
        ("token_wood", 71.90, 0.0, 0.3, -27, 0.0, 0.1, 150, None, 0.3, None),
        ("lowboom", 72.42, 0.0, 1.4, -27, 0.0, 0.7, 40, None, 0.0, None),
        # Tsushima: Togo waits
        ("cloth_whoosh", 73.90, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (0.4, -0.4), None),
        ("sea_waves", 74.60, 0.0, 3.2, -32, 0.3, 0.7, 150, 5000, 0.0, None),
        ("token_wood", 76.50, 0.0, 0.3, -26, 0.0, 0.1, 150, None, -0.2, None),
        ("cloth_whoosh", 77.50, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("bell_toll", 78.10, 0.0, 1.8, -32, 0.0, 0.9, 150, None, 0.2, None),
        # the battle (Veo)
        ("broadside", 80.42, 0.0, 1.6, -23, 0.0, 0.7, 40, None, -0.2, None),
        ("shell_splash", 80.90, 0.0, 1.0, -28, 0.0, 0.4, 150, None, 0.3, None),
        ("explosion", 81.60, 0.0, 1.6, -24, 0.0, 0.8, 40, None, 0.0, None),
        ("fire_big", 81.70, 0.0, 1.7, -30, 0.2, 0.6, 100, None, (0.2, -0.2), None),
        ("sink_blast", 82.40, 0.0, 1.0, -28, 0.0, 0.4, 60, None, -0.3, None),
        # 38 -> 3; Japan's 3 boats
        ("cloth_whoosh", 83.20, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("tick", 83.30, 0.0, 0.2, -30, 0.0, 0.05, 300, None, 0.0, None),
        ("sink_splash", 84.75, 0.0, 1.6, -24, 0.0, 0.6, 100, None, 0.0, None),
        ("bubbles", 85.00, 0.0, 1.2, -30, 0.0, 0.5, 200, None, 0.0, None),
        ("token_wood", 85.85, 0.0, 0.3, -27, 0.0, 0.1, 150, None, 0.2, None),
        ("hit", 87.60, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.0, None),
        # a first: the news spreads; India
        ("cloth_whoosh", 89.60, 0.3, 1.4, -30, 0.05, 0.5, 250, None, (-0.4, 0.4), None),
        ("bell_toll", 90.96, 0.0, 2.0, -28, 0.0, 1.0, 150, None, 0.0, None),
        ("hit", 92.80, 0.0, 0.4, -27, 0.0, 0.2, 150, None, 0.0, None),
        ("subdrop", 94.60, 0.0, 1.6, -29, 0.0, 0.8, 30, None, 0.0, None),            # the rings go out
        ("cloth_whoosh", 96.40, 0.3, 1.4, -31, 0.05, 0.5, 250, None, (0.4, -0.4), None),
        ("page_flip", 98.40, 0.0, 0.7, -27, 0.0, 0.2, 200, None, 0.0, None),          # the name box
        ("crowd_murmur", 99.00, 0.0, 6.0, -35, 0.5, 1.0, 300, 5000, (-0.2, 0.2), None),
        ("hit", 103.60, 0.0, 0.5, -25, 0.0, 0.2, 150, None, 0.0, None),
        # Russia: strikes, revolution, the Duma
        ("hit", 105.24, 0.0, 0.4, -26, 0.0, 0.2, 150, None, 0.0, None),
        ("cloth_whoosh", 106.30, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("crowd_murmur", 106.46, 0.0, 2.8, -29, 0.3, 0.6, 300, 6000, (0.3, -0.3), None),
        ("machine_stop", 107.44, 0.0, 0.9, -28, 0.0, 0.3, 150, None, -0.2, None),     # factories stop
        ("crowd_scream", 108.38, 0.0, 1.0, -31, 0.1, 0.4, 300, 5000, 0.2, None),
        ("lowboom", 109.22, 0.0, 1.4, -27, 0.0, 0.7, 40, None, 0.0, None),
        ("cloth_whoosh", 110.50, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("crowd_murmur", 110.70, 0.0, 3.1, -34, 0.4, 0.8, 300, 5000, 0.0, None),       # the Duma hall
        ("bell_toll", 112.10, 0.0, 1.8, -32, 0.0, 0.9, 150, None, 0.0, None),
        # 300 years; the crown cracks; +12 years
        ("token_wood", 113.90, 0.0, 0.3, -26, 0.0, 0.1, 150, None, 0.0, None),
        ("lowboom", 113.95, 0.0, 1.6, -27, 0.0, 0.8, 40, None, 0.0, None),
        ("debris", 116.60, 0.0, 1.2, -27, 0.0, 0.5, 200, None, 0.0, None),          # the crack
        ("timber_fall", 117.00, 0.0, 1.4, -31, 0.0, 0.6, 120, None, 0.0, None),
        ("clock_loop", 119.00, 0.0, 1.9, -31, 0.1, 0.5, 300, None, 0.0, None),
        ("hit", 119.96, 0.0, 0.5, -23, 0.0, 0.25, 120, None, 0.0, None),
        ("subdrop", 119.98, 0.0, 1.4, -27, 0.0, 0.7, 30, None, 0.0, None),
        # the CTA
        ("cloth_whoosh", 120.95, 0.2, 1.2, -28, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("page_flip", 121.40, 0.0, 0.7, -27, 0.0, 0.2, 200, None, 0.0, None),
        ("cloth_whoosh", 127.60, 0.3, 0.8, -30, 0.05, 0.3, 250, None, (0.3, -0.4), None),
        ("hit", 129.30, 0.0, 0.6, -22, 0.0, 0.3, 120, None, 0.0, None),
        ("lowboom", 129.32, 0.0, 1.6, -25, 0.0, 0.8, 40, None, 0.0, None),
    ]),
    4: dict(dur=121.4, cues=[
        # frame 0: 300 years; the crown cracks on 8; gone
        ("lowboom", 0.00, 0, 1.6, -26, 0, 0.8, 40, None, 0.0, None),
        ("bell_toll", 0.05, 0, 2.2, -31, 0, 1.0, 150, None, 0.0, None),
        ("hit", 2.34, 0, 0.5, -24, 0, 0.2, 150, None, 0.0, None),
        ("tick", 2.34, 0, 0.2, -28, 0, 0.05, 300, None, 0.0, None),
        ("debris", 2.40, 0, 1.0, -28, 0, 0.4, 200, None, 0.0, None),
        ("subdrop", 3.08, 0, 1.4, -27, 0, 0.7, 30, None, 0.0, None),
        ("token_wood", 4.64, 0, 0.3, -26, 0, 0.1, 150, None, 0.0, None),
        ("cloth_whoosh", 5.90, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        # 1917: the war, the trenches
        ("hit", 7.10, 0, 0.5, -25, 0, 0.2, 150, None, 0.0, None),
        ("lowboom", 7.12, 0, 1.4, -28, 0, 0.7, 40, None, 0.0, None),
        ("wind_arctic", 8.00, 0, 5.0, -33, 0.5, 0.8, 200, 4000, (-0.2, 0.2), None),
        ("cloth_whoosh", 9.40, 0.3, 1.2, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("gun_distant", 9.70, 0, 1.4, -28, 0, 0.6, 60, None, -0.4, None),
        ("shell_hit", 10.30, 0, 1.2, -27, 0, 0.5, 80, None, 0.3, None),
        ("explosion", 10.90, 0, 1.6, -28, 0, 0.8, 40, None, -0.2, None),
        ("rifle_volley", 11.30, 0, 1.2, -31, 0, 0.5, 150, None, 0.2, None),
        ("lowboom", 11.32, 0, 1.4, -28, 0, 0.7, 40, None, 0.0, None),
        # Nicholas, supreme commander; far from the capital
        ("cloth_whoosh", 12.90, 0.2, 1.1, -29, 0.05, 0.4, 250, None, (-0.2, 0.3), None),
        ("bell_toll", 13.60, 0, 1.8, -33, 0, 0.9, 150, None, 0.2, None),
        ("army_gear", 15.50, 0, 1.0, -31, 0.05, 0.4, 200, None, 0.0, None),
        ("pencil", 16.90, 0, 1.0, -31, 0.05, 0.3, 300, None, (-0.2, 0.2), None),
        ("token_wood", 16.45, 0, 0.3, -28, 0, 0.1, 150, None, 0.3, None),
        ("token_wood", 17.76, 0, 0.3, -27, 0, 0.1, 150, None, -0.2, None),
        ("leather", 18.50, 0, 0.6, -31, 0.02, 0.3, 200, None, -0.2, None),
        # grain that never arrives; money worth nothing
        ("cloth_whoosh", 19.70, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (0.4, -0.4), None),
        ("grain_sack", 20.46, 0, 1.0, -27, 0, 0.3, 150, None, 0.0, None),
        ("pencil", 21.00, 0, 1.0, -31, 0.05, 0.3, 300, None, (-0.3, 0.3), None),
        ("hit", 21.98, 0, 0.4, -28, 0, 0.2, 150, None, 0.0, None),
        ("coins", 22.60, 0, 1.0, -27, 0, 0.3, 300, None, 0.0, None),
        ("coin_pouch", 23.00, 0, 1.0, -31, 0, 0.4, 200, None, 0.1, None),
        ("subdrop", 23.76, 0, 1.2, -28, 0, 0.6, 30, None, 0.0, None),
        # Petrograd: the bread queue in the snow
        ("cloth_whoosh", 24.60, 0.3, 1.4, -30, 0.05, 0.5, 250, None, (-0.4, 0.4), None),
        ("wind_arctic", 25.00, 0, 4.0, -34, 0.5, 0.8, 200, 4000, 0.0, None),
        ("snow_steps", 26.30, 0, 2.7, -31, 0.2, 0.6, 200, None, (0.2, -0.2), None),
        ("crowd_murmur", 26.30, 0, 2.6, -35, 0.3, 0.6, 300, 5000, 0.0, None),
        ("clock_loop", 27.24, 0, 1.0, -31, 0.05, 0.3, 300, None, 0.0, None),
        # the eight days (the counter ticks on each day)
        ("tick", 28.12, 0, 0.2, -26, 0, 0.05, 300, None, 0.0, None),
        ("tick", 33.88, 0, 0.2, -26, 0, 0.05, 300, None, 0.0, None),
        ("tick", 36.90, 0, 0.2, -26, 0, 0.05, 300, None, 0.0, None),
        ("tick", 40.58, 0, 0.2, -26, 0, 0.05, 300, None, 0.0, None),
        ("tick", 47.10, 0, 0.2, -26, 0, 0.05, 300, None, 0.0, None),
        ("tick", 59.58, 0, 0.2, -26, 0, 0.05, 300, None, 0.0, None),
        ("tick", 60.62, 0, 0.2, -26, 0, 0.05, 300, None, 0.0, None),
        ("tick", 69.52, 0, 0.2, -26, 0, 0.05, 300, None, 0.0, None),
        # day 1: the women march for bread
        ("hit", 29.28, 0, 0.4, -27, 0, 0.2, 150, None, 0.0, None),
        ("steps_loop", 30.40, 0, 3.5, -31, 0.3, 0.6, 200, None, (-0.2, 0.2), None),
        ("crowd_murmur", 30.60, 0, 3.3, -31, 0.4, 0.6, 300, 6000, (0.3, -0.3), None),
        ("hit", 31.70, 0, 0.4, -27, 0, 0.2, 150, None, 0.0, None),
        # day 2: the crowd (Veo)
        ("cloth_whoosh", 34.10, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("crowd_murmur", 34.30, 0, 2.4, -27, 0.2, 0.5, 300, 6000, 0.0, None),
        ("snow_steps", 34.30, 0, 2.4, -30, 0.2, 0.5, 200, None, 0.0, None),
        ("hit", 35.82, 0, 0.4, -26, 0, 0.2, 150, None, 0.0, None),
        # day 3: the factories stop
        ("machine_stop", 39.76, 0, 1.2, -27, 0, 0.4, 150, None, 0.0, None),
        ("hit", 40.18, 0, 0.4, -27, 0, 0.2, 150, None, 0.0, None),
        # day 4: the order from HQ; shots
        ("cloth_whoosh", 41.20, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (-0.4, 0.4), None),
        ("pencil", 42.30, 0, 1.1, -31, 0.05, 0.3, 300, None, (-0.2, 0.2), None),
        ("tick", 42.45, 0, 0.2, -31, 0, 0.05, 300, None, 0.0, None),
        ("tick", 42.70, 0, 0.2, -31, 0, 0.05, 300, None, 0.0, None),
        ("tick", 42.95, 0, 0.2, -31, 0, 0.05, 300, None, 0.0, None),
        ("page_flip", 43.54, 0, 0.7, -28, 0, 0.2, 200, None, 0.0, None),
        ("hit", 43.60, 0, 0.4, -28, 0, 0.2, 150, None, 0.0, None),
        ("cloth_whoosh", 45.10, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("rifle_volley", 45.96, 0, 1.2, -25, 0, 0.5, 150, None, -0.1, None),
        ("crowd_scream", 46.20, 0, 1.0, -31, 0.05, 0.4, 300, 5000, 0.2, None),
        # day 5: 12 March, the soldiers turn; the Duma takes power
        ("hit", 48.24, 0, 0.4, -27, 0, 0.2, 150, None, 0.0, None),
        ("army_gear", 49.30, 0, 1.2, -31, 0.05, 0.4, 200, None, 0.0, None),
        ("leather", 50.48, 0, 0.6, -28, 0.02, 0.3, 200, None, 0.0, None),
        ("lowboom", 50.48, 0, 1.4, -27, 0, 0.7, 40, None, 0.0, None),
        ("page_flip", 51.20, 0, 0.7, -28, 0, 0.2, 200, None, 0.0, None),
        ("crowd_murmur", 51.30, 0, 4.0, -32, 0.4, 0.8, 300, 6000, (-0.2, 0.2), None),
        ("cloth_whoosh", 55.20, 0.2, 1.1, -30, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("crowd_murmur", 56.70, 0, 2.8, -35, 0.4, 0.6, 300, 5000, 0.0, None),
        ("hammer_wood", 58.52, 0, 0.5, -25, 0, 0.2, 150, None, 0.0, None),
        # days 6-7: the Tsar's train, turned away to Pskov
        ("cloth_whoosh", 60.70, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (0.4, -0.4), None),
        ("whistle", 61.70, 0, 1.5, -31, 0.05, 0.6, 300, None, -0.3, None),
        ("cloth_whoosh", 64.80, 0.2, 1.0, -31, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("train_brake", 65.60, 0, 1.6, -30, 0.1, 0.5, 150, None, 0.0, None),
        ("hit", 66.14, 0, 0.4, -26, 0, 0.2, 150, None, 0.0, None),
        ("whistle", 66.80, 0, 1.2, -33, 0.05, 0.5, 300, None, 0.3, None),
        ("token_wood", 68.22, 0, 0.3, -27, 0, 0.1, 150, None, -0.3, None),
        # day 8: 15 March, the train at Pskov (Veo), the carriage
        ("hit", 70.54, 0, 0.4, -27, 0, 0.2, 150, None, 0.0, None),
        ("cloth_whoosh", 71.10, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (0.2, -0.2), None),
        ("whistle", 71.40, 0, 1.6, -30, 0.05, 0.6, 300, None, -0.2, None),
        ("wind_arctic", 71.30, 0, 2.4, -33, 0.3, 0.6, 200, 4000, 0.0, None),
        ("train_brake", 72.00, 0, 1.7, -33, 0.1, 0.6, 150, None, 0.2, None),
        ("cloth_whoosh", 73.50, 0.2, 1.0, -31, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("clock_loop", 73.80, 0, 3.5, -35, 0.3, 0.6, 300, None, 0.0, None),
        ("hit", 75.72, 0, 0.5, -25, 0, 0.2, 150, None, 0.0, None),
        ("lowboom", 75.72, 0, 1.4, -28, 0, 0.7, 40, None, 0.0, None),
        ("pencil", 76.96, 0, 1.8, -28, 0.05, 0.4, 300, None, 0.0, None),
        ("tick", 77.80, 0, 0.2, -27, 0, 0.05, 300, None, 0.0, None),
        ("tick", 78.98, 0, 0.2, -27, 0, 0.05, 300, None, 0.0, None),
        ("page_flip", 79.75, 0, 0.7, -27, 0, 0.2, 200, None, 0.0, None),
        # the crown to Michael; refused
        ("cloth_whoosh", 81.40, 0.2, 1.3, -30, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("token_wood", 82.08, 0, 0.3, -27, 0, 0.1, 150, None, 0.2, None),
        ("bell_toll", 82.90, 0, 1.6, -34, 0, 0.8, 150, None, 0.2, None),
        ("hit", 85.42, 0, 0.5, -24, 0, 0.2, 150, None, 0.0, None),
        ("subdrop", 85.60, 0, 1.2, -28, 0, 0.6, 30, None, 0.0, None),
        # 1613-1917: over. No battle, no army: a stopped train
        ("cloth_whoosh", 86.30, 0.3, 1.4, -30, 0.05, 0.5, 250, None, (0.4, -0.4), None),
        ("bell_toll", 86.86, 0, 2.6, -28, 0, 1.2, 150, None, 0.0, None),
        ("lowboom", 89.62, 0, 1.6, -25, 0, 0.8, 40, None, 0.0, None),
        ("debris", 89.62, 0, 1.0, -29, 0, 0.4, 200, None, 0.0, None),
        ("token_wood", 91.00, 0, 0.3, -27, 0, 0.1, 150, None, -0.2, None),
        ("hit", 91.50, 0, 0.4, -29, 0, 0.2, 150, None, -0.2, None),
        ("token_wood", 92.18, 0, 0.3, -27, 0, 0.1, 150, None, 0.2, None),
        ("hit", 92.90, 0, 0.4, -29, 0, 0.2, 150, None, 0.2, None),
        ("train_brake", 93.50, 0, 2.0, -32, 0.1, 0.7, 150, None, 0.0, None),
        # the February Revolution: the old calendar
        ("hit", 96.80, 0, 0.4, -27, 0, 0.2, 150, None, 0.0, None),
        ("page_flip", 98.55, 0, 0.7, -27, 0, 0.2, 200, None, 0.0, None),
        ("pencil", 100.62, 0, 0.6, -30, 0.02, 0.2, 300, None, 0.0, None),
        # Napoleon's conqueror; a sixth of the world; 8 days; why?
        ("cloth_whoosh", 101.70, 0.2, 1.1, -30, 0.05, 0.4, 250, None, (-0.3, 0.3), None),
        ("token_wood", 102.00, 0, 0.3, -27, 0, 0.1, 150, None, 0.0, None),
        ("hit", 103.74, 0, 0.4, -27, 0, 0.2, 150, None, 0.0, None),
        ("cloth_whoosh", 104.30, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("token_wood", 104.90, 0, 0.3, -27, 0, 0.1, 150, None, 0.0, None),
        ("ratchet", 105.16, 0, 0.5, -32, 0.02, 0.2, 300, None, 0.0, None),
        ("hit", 107.00, 0, 0.5, -24, 0, 0.2, 150, None, 0.0, None),
        ("subdrop", 107.86, 0, 1.4, -27, 0, 0.7, 30, None, 0.0, None),
        ("rumble", 107.86, 0, 1.4, -30, 0.1, 0.6, 40, None, 0.0, None),
        ("lowboom", 108.50, 0, 1.4, -28, 0, 0.7, 40, None, 0.0, None),
        ("crowd_murmur", 109.00, 0, 2.3, -36, 0.4, 0.6, 300, 5000, 0.0, None),
        ("hit", 110.54, 0, 0.4, -28, 0, 0.2, 150, None, 0.0, None),
        # the CTA: three reasons, the long video
        ("cloth_whoosh", 111.30, 0.2, 1.2, -28, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("page_flip", 111.50, 0, 0.7, -27, 0, 0.2, 200, None, 0.0, None),
        ("token_wood", 111.92, 0, 0.3, -27, 0, 0.1, 150, None, -0.3, None),
        ("token_wood", 112.34, 0, 0.3, -27, 0, 0.1, 150, None, 0.0, None),
        ("token_wood", 112.54, 0, 0.3, -27, 0, 0.1, 150, None, 0.3, None),
        ("cloth_whoosh", 117.30, 0.3, 0.8, -30, 0.05, 0.3, 250, None, (0.3, -0.4), None),
        ("hit", 119.00, 0, 0.6, -22, 0, 0.3, 120, None, 0.0, None),
        ("lowboom", 119.02, 0, 1.6, -25, 0, 0.8, 40, None, 0.0, None),
    ]),
    5: dict(dur=138.4, cues=[
        # frame 0: India's border with Afghanistan; Russia slides down
        ("wind_gusty", 0.00, 0, 5.4, -33, 0.0, 1.0, 200, 6000, (-0.2, 0.2), None),
        ("token_wood", 0.84, 0, 0.3, -27, 0, 0.1, 150, None, -0.2, None),
        ("pencil", 1.98, 0, 0.9, -29, 0.02, 0.3, 300, None, 0.2, None),       # the border line draws
        ("hit", 3.02, 0, 0.5, -24, 0, 0.2, 150, None, 0.0, None),            # Russia
        ("rumble", 3.02, 0, 1.6, -29, 0.1, 0.7, 40, None, 0.0, None),
        ("hit", 4.36, 0, 0.4, -27, 0, 0.2, 150, None, 0.0, None),            # 1895
        # ये देखो: dive to the Wakhan
        ("cloth_whoosh", 5.10, 0.2, 1.4, -28, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("wind_arctic", 6.20, 0, 6.0, -34, 0.6, 1.2, 200, 5000, (-0.3, 0.3), None),
        ("pencil", 7.86, 0, 1.5, -30, 0.02, 0.4, 300, None, (-0.3, 0.3), None),   # the finger draws east
        ("hit", 11.26, 0, 0.4, -27, 0, 0.2, 150, None, 0.0, None),           # Wakhan
        ("token_wood", 13.37, 0, 0.3, -27, 0, 0.1, 150, None, -0.2, None),   # Tajikistan
        ("token_wood", 14.61, 0, 0.3, -27, 0, 0.1, 150, None, 0.3, None),    # China
        ("token_wood", 19.38, 0, 0.3, -26, 0, 0.1, 150, None, 0.0, None),    # भारत
        # two empires, never touching
        ("cloth_whoosh", 22.80, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (-0.2, 0.2), None),
        ("hit", 23.90, 0, 0.4, -27, 0, 0.2, 150, None, 0.0, None),
        ("token_wood", 25.88, 0, 0.3, -27, 0, 0.1, 150, None, -0.2, None),
        ("token_wood", 26.40, 0, 0.3, -27, 0, 0.1, 150, None, 0.2, None),
        ("token_wood", 28.70, 0, 0.3, -25, 0, 0.1, 150, None, -0.1, None),   # they stop
        ("token_wood", 28.75, 0, 0.3, -26, 0, 0.1, 150, None, 0.1, None),
        # the 1800s: Russia moves south; Tashkent, Samarkand, Bukhara, Khiva
        ("cloth_whoosh", 29.80, 0.3, 1.3, -29, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("lowboom", 29.84, 0, 1.4, -28, 0, 0.7, 40, None, 0.0, None),
        ("army_gear", 32.20, 0, 2.3, -30, 0.2, 0.6, 200, None, 0.0, None),
        ("steps_loop", 32.20, 0, 2.3, -33, 0.2, 0.6, 150, None, 0.0, None),
        ("hit", 34.44, 0, 0.35, -28, 0, 0.15, 150, None, 0.3, None),
        ("hit", 35.26, 0, 0.35, -28, 0, 0.15, 150, None, 0.1, None),
        ("hit", 36.16, 0, 0.35, -28, 0, 0.15, 150, None, -0.1, None),
        ("hit", 37.02, 0, 0.35, -28, 0, 0.15, 150, None, -0.3, None),
        ("cloth_whoosh", 37.80, 0.2, 1.0, -30, 0.05, 0.4, 250, None, (-0.2, 0.2), None),   # the photo stands up
        ("crowd_murmur", 38.10, 6, 3.0, -37, 0.4, 0.6, 300, 5000, 0.0, None),               # Samarkand street
        ("hit", 39.66, 0, 0.4, -27, 0, 0.2, 150, None, 0.0, None),
        # British India; London's fear; the target
        ("cloth_whoosh", 41.20, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("token_wood", 43.58, 0, 0.3, -27, 0, 0.1, 150, None, 0.0, None),
        ("ratchet", 46.00, 0, 1.4, -33, 0.05, 0.3, 300, None, 0.0, None),     # the gauge climbs
        ("pencil", 46.36, 0, 1.1, -30, 0.02, 0.3, 300, None, (-0.3, 0.3), None),
        ("hit", 47.64, 0, 0.5, -24, 0, 0.2, 150, None, 0.0, None),
        ("lowboom", 47.66, 0, 1.4, -28, 0, 0.7, 40, None, 0.0, None),
        # 1801: Paul's Cossacks (Short 1)
        ("hit", 50.00, 0, 0.4, -28, 0, 0.2, 150, None, 0.0, None),
        ("hit", 51.12, 0, 0.5, -24, 0, 0.2, 150, None, 0.0, None),
        ("pencil", 51.20, 0, 2.2, -31, 0.05, 0.4, 300, None, (-0.3, 0.3), None),
        ("token_wood", 52.50, 0, 0.3, -27, 0, 0.1, 150, None, 0.0, None),
        ("cloth_whoosh", 53.40, 0.2, 1.2, -29, 0.05, 0.4, 250, None, (-0.3, 0.3), None),
        ("trot", 53.70, 0, 3.8, -27, 0.2, 0.6, 120, None, (-0.2, 0.2), None),
        ("gallop_sand", 53.80, 0, 3.6, -29, 0.2, 0.6, 120, None, (0.2, -0.2), None),
        ("snort_a", 54.20, 0, 0.8, -29, 0, 0.3, 200, None, -0.3, None),
        ("wind_arctic", 53.70, 0, 3.8, -34, 0.3, 0.6, 200, 6000, (-0.3, 0.3), None),
        ("hit", 54.66, 0, 0.5, -23, 0, 0.2, 120, None, 0.0, None),           # 22,000
        ("whinny", 56.30, 0, 1.2, -31, 0, 0.5, 200, None, 0.3, None),
        ("cloth_whoosh", 57.20, 0.3, 1.2, -29, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        # The Great Game: the rope; spies, maps, disguise
        ("token_wood", 57.60, 0, 0.3, -27, 0, 0.1, 150, None, -0.3, None),
        ("token_wood", 58.10, 0, 0.3, -27, 0, 0.1, 150, None, 0.3, None),
        ("leather", 59.84, 0, 1.6, -29, 0.05, 0.5, 200, None, (-0.2, 0.2), None),   # the rope pulls
        ("hit", 60.64, 0, 0.6, -23, 0, 0.3, 120, None, 0.0, None),
        ("lowboom", 60.66, 0, 1.6, -26, 0, 0.8, 40, None, 0.0, None),
        ("token_wood", 62.30, 0, 0.3, -27, 0, 0.1, 150, None, -0.3, None),
        ("token_wood", 63.24, 0, 0.3, -27, 0, 0.1, 150, None, 0.0, None),
        ("token_wood", 64.18, 0, 0.3, -27, 0, 0.1, 150, None, 0.3, None),
        ("cloth_whoosh", 65.70, 0.2, 0.9, -31, 0.05, 0.3, 250, None, (-0.2, 0.2), None),
        # Nain Singh Rawat, Kumaon
        ("cloth_whoosh", 67.20, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("token_wood", 68.80, 0, 0.3, -27, 0, 0.1, 150, None, -0.2, None),
        ("cloth_whoosh", 69.50, 0.2, 1.0, -29, 0.05, 0.4, 250, None, (-0.2, 0.2), None),   # the photo stands up
        ("page_flip", 69.70, 0, 0.7, -28, 0, 0.2, 200, None, 0.0, None),
        ("wind_gusty", 71.60, 2, 5.4, -34, 0.4, 0.8, 200, 5000, (-0.3, 0.3), None),        # into Tibet
        ("snow_steps", 71.72, 0, 1.7, -31, 0.1, 0.4, 150, None, 0.0, None),
        ("tick", 73.50, 0, 0.2, -29, 0, 0.05, 300, None, -0.1, None),       # the beads
        ("tick", 73.95, 0, 0.2, -29, 0, 0.05, 300, None, 0.0, None),
        ("tick", 74.40, 0, 0.2, -29, 0, 0.05, 300, None, 0.1, None),
        ("tick", 74.85, 0, 0.2, -29, 0, 0.05, 300, None, 0.0, None),
        ("tick", 75.30, 0, 0.2, -29, 0, 0.05, 300, None, -0.1, None),
        ("steps_loop", 73.30, 0, 2.4, -33, 0.2, 0.5, 150, None, 0.0, None),
        ("page_flip", 75.60, 0, 0.7, -27, 0, 0.2, 200, None, 0.0, None),    # the map
        ("pencil", 76.00, 0, 0.9, -31, 0.02, 0.3, 300, None, 0.2, None),
        # 1885: Panjdeh
        ("hit", 77.06, 0, 0.5, -24, 0, 0.2, 150, None, 0.0, None),
        ("lowboom", 77.08, 0, 1.4, -28, 0, 0.7, 40, None, 0.0, None),
        ("cloth_whoosh", 78.40, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("token_wood", 80.02, 0, 0.3, -27, 0, 0.1, 150, None, 0.0, None),
        ("rifle_volley", 81.16, 0, 1.2, -29, 0, 0.5, 150, None, -0.2, None),
        ("gun_distant", 81.50, 0, 1.4, -29, 0, 0.6, 60, None, 0.3, None),
        ("rifle_volley", 81.90, 0, 1.0, -31, 0, 0.4, 150, None, 0.1, None),
        ("explosion", 82.20, 0, 1.4, -31, 0, 0.7, 40, None, -0.2, None),
        ("hit", 83.40, 0, 0.4, -27, 0, 0.2, 150, None, 0.0, None),
        ("token_wood", 84.70, 0, 0.3, -27, 0, 0.1, 150, None, 0.0, None),
        ("hit", 85.20, 0, 0.5, -24, 0, 0.2, 150, None, 0.0, None),           # the "!"
        ("army_gear", 85.58, 0, 1.5, -31, 0.1, 0.5, 200, None, 0.0, None),
        ("bell_toll", 85.60, 0, 1.6, -33, 0, 0.8, 150, None, 0.2, None),
        ("cloth_whoosh", 87.10, 0.2, 0.9, -31, 0.05, 0.3, 250, None, (0.2, -0.2), None),
        # 1895: the Pamirs, the agreement
        ("hit", 89.70, 0, 0.5, -24, 0, 0.2, 150, None, 0.0, None),
        ("lowboom", 89.72, 0, 1.4, -28, 0, 0.7, 40, None, 0.0, None),
        ("cloth_whoosh", 89.90, 0.3, 1.5, -29, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("wind_arctic", 90.60, 0, 4.4, -32, 0.5, 0.9, 200, 5000, (-0.3, 0.3), None),
        ("page_flip", 93.18, 0, 0.7, -26, 0, 0.2, 200, None, 0.0, None),
        ("pencil", 93.60, 0, 0.9, -30, 0.02, 0.3, 300, None, 0.2, None),     # signed
        # the river, north and south; the strip; about 15 km
        ("pencil", 94.62, 0, 1.2, -30, 0.02, 0.4, 300, None, (-0.3, 0.3), None),
        ("token_wood", 96.40, 0, 0.3, -27, 0, 0.1, 150, None, 0.0, None),
        ("token_wood", 97.06, 0, 0.3, -27, 0, 0.1, 150, None, 0.0, None),
        ("pencil", 100.44, 0, 1.0, -30, 0.02, 0.3, 300, None, (-0.2, 0.2), None),
        ("cloth_whoosh", 101.80, 0.3, 1.3, -30, 0.05, 0.5, 250, None, (0.3, -0.3), None),
        ("ratchet", 103.34, 0, 0.6, -30, 0.02, 0.2, 300, None, 0.0, None),   # the caliper
        ("hit", 105.32, 0, 0.5, -24, 0, 0.2, 150, None, 0.0, None),          # बफ़र
        ("token_wood", 106.69, 0, 0.3, -27, 0, 0.1, 150, None, -0.1, None),
        ("token_wood", 107.87, 0, 0.3, -27, 0, 0.1, 150, None, 0.1, None),
        ("hit", 109.43, 0, 0.4, -28, 0, 0.2, 150, None, 0.0, None),
        # 1917, 1947
        ("cloth_whoosh", 110.50, 0.3, 1.5, -30, 0.05, 0.5, 250, None, (-0.3, 0.3), None),
        ("hit", 112.73, 0, 0.5, -24, 0, 0.2, 150, None, 0.0, None),
        ("subdrop", 112.75, 0, 1.4, -27, 0, 0.7, 30, None, 0.0, None),
        ("hit", 115.07, 0, 0.5, -24, 0, 0.2, 150, None, 0.0, None),
        ("subdrop", 115.09, 0, 1.4, -27, 0, 0.7, 30, None, 0.0, None),
        # today: the Wakhan, the border on India's map
        ("cloth_whoosh", 117.80, 0.2, 1.2, -29, 0.05, 0.4, 250, None, (0.3, -0.3), None),
        ("wind_gusty", 118.00, 4, 2.4, -31, 0.3, 0.6, 200, 6000, (-0.2, 0.2), None),
        ("snort_b", 118.60, 0, 0.8, -32, 0, 0.3, 200, None, -0.3, None),     # the horses in the photo
        ("cloth_whoosh", 120.00, 0.2, 1.1, -30, 0.05, 0.4, 250, None, (-0.3, 0.3), None),
        ("pencil", 121.20, 0, 0.8, -30, 0.02, 0.3, 300, None, 0.2, None),
        ("token_wood", 122.47, 0, 0.3, -27, 0, 0.1, 150, None, 0.0, None),
        ("rumble", 124.60, 0, 1.5, -30, 0.1, 0.6, 40, None, 0.0, None),      # Russia came this close
        # the CTA: the long video
        ("cloth_whoosh", 125.80, 0.2, 1.2, -28, 0.05, 0.4, 250, None, (-0.2, 0.2), None),
        ("page_flip", 126.00, 0, 0.7, -27, 0, 0.2, 200, None, 0.0, None),
        ("token_wood", 126.07, 0, 0.3, -27, 0, 0.1, 150, None, -0.3, None),
        ("token_wood", 128.15, 0, 0.3, -27, 0, 0.1, 150, None, 0.3, None),
        ("cloth_whoosh", 134.20, 0.3, 0.8, -30, 0.05, 0.3, 250, None, (0.3, -0.4), None),
        ("hit", 136.60, 0, 0.6, -22, 0, 0.3, 120, None, 0.0, None),
        ("lowboom", 136.62, 0, 1.6, -25, 0, 0.8, 40, None, 0.0, None),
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
