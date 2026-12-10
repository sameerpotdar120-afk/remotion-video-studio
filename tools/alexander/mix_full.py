#!/usr/bin/env python3
"""Alexander full video: the mix. NO music (creator, Nov 26): the creator's 1.10x VO plus literal SFX only
(Sonniss GDC bundles + one CC0 Commons elephant; sources and paths: tools/alexander/sfx_sources.json).

0-104.08 VO (scenes 1-10) reuses the intro's hand-placed cues (tools/alexander/mix_intro.py).
From scene 11 on, cues come from the picture itself: tools/alexander/cues.mjs pulls every slam, card, shot, clip,
pin, counter, scrubber, stamp and morph (with its word-timed start) out of src/alexander/full/C*.tsx, and each kind of
event gets the sound of the thing on screen (a pop-up page = paper, a slam = a stamp, a counter = a ticking clock, a
pin = a small tap). Each Veo clip and each 2.5D shot adds the bed of what it shows (V09's fleet = waves, V21's storm
= rain, river and thunder, a shot with embers = fire), and SCENE_BEDS / SCENE_HITS below add the literal sounds the VO
names where no visual event carries them (the Beas rain, the mutiny murmur, the fever's breathing).

  node tools/alexander/cues.mjs && python3 tools/alexander/mix_full.py   # -> public/alexander/audio/full_mix.wav
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import mix_intro as I  # noqa: E402  (its cue lists are built at import, in edit time)

ROOT = Path(__file__).resolve().parents[2]
AUD = ROOT / "public" / "alexander" / "audio"
SR = I.SR
VO_END = 1276.25
DUR = np.ceil((VO_END + 1.5 + 1.0) * 30) / 30          # FULL_FRAMES / 30 (src/alexander/full/Full.tsx)
CH1 = 104.08                                          # chapter 1 starts: the intro's cues stop here
SW = json.loads((ROOT / "public" / "alexander" / "scene_words.json").read_text())
CUES = json.loads((ROOT / "public" / "alexander" / "cues.json").read_text())


def E(v):
    """VO time -> edit time (the 1.5 s title beat at 67.5)."""
    return v if v < 67.5 else v + 1.5


def _norm(w):
    for ch in "।,.?!'\"‘’“”:;()-–—":
        w = w.replace(ch, "")
    return w.lower()


def wt(s, needle, n=1, end=False):
    """same as src/alexander/full/T.ts: the n-th word in scene s that contains the needle"""
    q, k = _norm(needle), 0
    for a, b, w in SW[str(s)]["words"]:
        if q in _norm(w):
            k += 1
            if k == n:
                return b if end else a
    raise KeyError(f"wt: {needle!r} #{n} not in scene {s}")


S0 = lambda s: SW[str(s)]["start"]   # noqa: E731
S1 = lambda s: SW[str(s)]["end"]     # noqa: E731

HITS = [h for h in I.HITS if h[1] < E(CH1)]          # (kind, edit t, gain, max len, offset, filter)
BEDS = [b for b in I.BEDS if b[1] < E(CH1)]          # (kind, edit t0, edit t1, gain, offset, fade in, fade out, filter)
GAPS = list(I.GAPS)


def hit(kind, vs, g, mx=2.0, off=0.0, af=None):
    HITS.extend((kind, E(v), g, mx, off, af) for v in vs)


def bed(kind, v0, v1, g, off=0.0, fi=0.6, fo=0.8, af=None):
    if v1 - v0 > 0.2:
        BEDS.append((kind, E(v0), E(v1), g, off, min(fi, (v1 - v0) / 3), min(fo, (v1 - v0) / 3), af))


FAR = I.FAR
LOW = I.LOW
UP = "asetrate=48000*1.12,aresample=48000"       # a touch higher (variation for repeated slams)
DOWN = "asetrate=48000*0.9,aresample=48000"
TAP = "highpass=f=600"

# ---------------------------------------------------------------- events from the picture (cues.json)
CLIP_BEDS = {   # what each Veo clip shows -> [(kind, gain, offset, filter)]
    "V02": [("elephant_trumpet", 0.3, 0, FAR), ("drum_hit", 0.25, 0, FAR)],
    "V03": [("rain", 0.35, 12, None)],
    "V04": [("gallop", 0.35, 5, None)],
    "V05": [("march", 0.3, 20, LOW), ("armor", 0.25, 0, None)],
    "V06": [("march", 0.35, 5, LOW), ("stomp", 0.2, 0, LOW)],
    "V07": [("gallop", 0.45, 30, None), ("battle_cry", 0.3, 0, None)],
    "V08": [("fire", 0.3, 40, LOW), ("wind", 0.2, 40, None)],
    "V09": [("waves", 0.45, 0, None), ("wind", 0.15, 50, None)],
    "V10": [("river", 0.4, 20, None), ("gallop", 0.3, 60, None)],
    "V11": [("battle", 0.4, 10, None), ("gallop", 0.25, 80, None)],
    "V12": [("waves", 0.35, 2, None), ("battle", 0.2, 40, FAR)],
    "V13": [("march", 0.3, 30, LOW), ("wind", 0.15, 70, None)],
    "V14": [("gallop", 0.45, 90, None), ("battle", 0.25, 60, None)],
    "V15": [("fire", 0.45, 70, None)],
    "V16": [("wind", 0.25, 90, None), ("battle_cry", 0.25, 4, FAR)],
    "V17": [("fire", 0.15, 100, LOW)],
    "V18": [("wind_snow", 0.45, 10, None)],
    "V19": [("river", 0.5, 90, None)],
    "V20": [("murmur", 0.35, 10, None), ("drum_hit", 0.2, 0, FAR)],
    "V21": [("rain", 0.45, 60, None), ("river", 0.3, 110, None)],
    "V22": [("river", 0.5, 130, None)],
    "V23": [("march", 0.35, 40, None)],
    "V24": [("stomp", 0.3, 0, LOW), ("march", 0.2, 50, LOW)],
    "V25": [("battle", 0.45, 30, None)],
    "V26": [("wind", 0.4, 120, None)],
    "V27": [("wind", 0.15, 140, LOW)],
    "V28": [("fire", 0.12, 130, LOW), ("breath", 0.3, 2, None)],
    "V29": [("river", 0.35, 150, None), ("march", 0.2, 10, LOW)],
    "V30": [("stomp", 0.3, 0, LOW), ("march", 0.2, 30, LOW)],
    "V31": [("wind", 0.15, 160, None), ("murmur", 0.15, 40, FAR)],
    "V32": [("battle", 0.4, 50, None)],
}
CLIP_HITS = {   # one-off literal hits inside a clip (seconds after it starts)
    "V02": [("elephant_trumpet", 0.6, 0.45, FAR)],
    "V06": [("sword_multi", 0.8, 0.25, LOW)],
    "V07": [("whinny", 0.5, 0.35, None)],
    "V10": [("whinny", 0.4, 0.4, None)],
    "V12": [("arrow", 0.9, 0.4, None), ("arrow", 1.6, 0.3, None)],
    "V14": [("whinny", 0.7, 0.35, None), ("crack_wood", 2.0, 0.4, None)],
    "V16": [("arrow", 1.2, 0.35, None)],
    "V20": [("battle_cry", 0.4, 0.3, FAR)],
    "V21": [("rumble", 0.2, 0.5, None)],
    "V23": [("whinny", 0.9, 0.4, None), ("crack_wood", 1.8, 0.3, LOW)],
    "V24": [("elephant_trumpet", 0.5, 0.5, None)],
    "V25": [("elephant_trumpet", 0.3, 0.55, None), ("sword_multi", 1.2, 0.35, None), ("elephant_trumpet", 2.6, 0.4, DOWN)],
    "V30": [("elephant_trumpet", 0.6, 0.5, None), ("elephant_trumpet", 1.7, 0.35, DOWN)],
    "V32": [("elephant_trumpet", 0.3, 0.5, None), ("sword_multi", 1.4, 0.3, None)],
}
FX_BEDS = {"embers": ("fire", 0.35, None), "dust": ("wind", 0.14, None), "rain": ("rain", 0.3, None),
           "smoke": ("fire", 0.18, LOW), "snow": ("wind_snow", 0.3, None)}

_slam_var = [None, UP, DOWN]


def from_cues():
    n_slam = 0
    for e in CUES:
        c = e["comp"]
        at = e.get("at")
        if c in ("Shot", "Clip"):
            t0, t1 = e.get("t0"), e.get("t1")
            if t0 is None or t1 is None or t0 < CH1:
                continue
            ent, ext = e.get("enter", "popup" if c == "Shot" else "dive"), e.get("exit", "fold" if c == "Shot" else "dive")
            if ent == "popup":
                hit("page_turn", [t0 - 0.05], 0.5, 0.9)
                hit("whoosh_b", [t0 - 0.25], 0.25, 1.0, 1.2)
            elif ent == "dive":
                hit("whoosh_a", [t0 - 0.45], 0.45, 1.2, 0.8)
            if ext == "fold":
                hit("page_slide", [t1 - 0.25], 0.4, 0.8, 0.1)
            elif ext == "dive":
                hit("whoosh_b", [t1 - 0.3], 0.3, 1.0, 1.3)
            if c == "Clip":
                code = Path(e.get("src", "")).stem.split("-")[0]
                for kind, g, off, af in CLIP_BEDS.get(code, []):
                    bed(kind, t0 - 0.2, t1 + 0.2, g, off, 0.35, 0.4, af)
                for kind, dt, g, af in CLIP_HITS.get(code, []):
                    if t0 + dt < t1:
                        hit(kind, [t0 + dt], g, 2.0, 0.0, af)
            else:
                fx = FX_BEDS.get(e.get("fx", ""))
                if fx:
                    bed(fx[0], t0, t1, fx[1], 7.0 * (t0 % 9), 0.4, 0.5, fx[2])
            continue
        if at is None or at < CH1:
            if c == "Kick":
                for h in e.get("hits", []):
                    if h >= CH1:
                        HITS.append(("__kick", E(h), 0, 0, 0, None))
            continue
        if c == "Slam":
            hit("stamp", [at], 0.42, 0.6, 0.0, _slam_var[n_slam % 3])
            hit("whoosh_a", [at - 0.22], 0.16, 0.5, 1.5)
            n_slam += 1
        elif c == "Stamp":
            hit("stamp", [at], 0.85, 0.7)
            hit("stone_hit", [at + 0.02], 0.35, 1.0, 0.0, LOW)
        elif c == "Tape":
            hit("paper_rip2", [at - 0.05], 0.22, 0.35)
        elif c in ("MapCard", "SourceCard"):
            t0 = e.get("t0", at)
            hit("page_slide", [t0], 0.4, 0.8, 0.15)
            if e.get("t1"):
                hit("page_short", [e["t1"] - 0.15], 0.25, 0.5)
        elif c == "MiniCard":
            hit("page_short", [at], 0.35, 0.5)
        elif c == "Count":
            hit("clock", [at], 0.32, 0.85, 3.0)
            hit("stone_hit", [at + 0.8], 0.25, 0.3, 0.0, TAP)
        elif c == "Scrubber":
            end = min(e.get("outs", [at + 1.6])[0], at + 2.4)
            bed("clock", at, end, 0.22, 10.0 + (at % 20), 0.15, 0.3)
        elif c == "PlacePin":
            hit("stone_hit", [at], 0.2, 0.25, 0.0, TAP)
        elif c in ("Medal", "MedalImg"):
            hit("stone_hit", [at], 0.3, 0.5)
        elif c == "Versus":
            hit("sword_hit", [at], 0.55, 0.9)
        elif c == "Flash":
            hit("whoosh_a", [at - 0.3], 0.35, 1.0, 1.0)
        elif c == "Phalanx":
            hit("armor", [at], 0.3, 0.9)
        elif c == "wipeFill":
            hit("whoosh_b", [at - 0.15], 0.14, 0.9, 1.3, "lowpass=f=2500")
        elif c == "Morph":
            hit("whoosh_a", [at - 0.5], 0.5, 1.4, 0.8)
            hit("boom_low", [at], 0.35, 2.0)
        elif c == "Kick":
            pass


# ---------------------------------------------------------------- literal sounds the VO names (VO time)
def scene_layer():
    w = wt
    # 13-16 the map primer: the Royal Road, Athens burned
    bed("gallop", w(15, "Royal") - 0.1, w(15, "Royal") + 2.6, 0.14, 12, af=FAR)
    # 19 Bucephalus: the wild horse, tamed
    hit("whinny", [w(19, "जंगली") - 0.1], 0.45, 2.2)
    bed("gallop", w(19, "जंगली") + 0.3, w(19, "साध") - 0.2, 0.18, 33, af=FAR)
    hit("whinny", [w(20, "Jhelum") - 0.2], 0.25, 2.0, 0.0, FAR)
    # 21-24 Philip's machine: drill, the phalanx, hammer and anvil
    bed("march", S0(21) + 0.3, S1(22) - 0.5, 0.12, 15, 1.0, 1.0, LOW)
    hit("sword_multi", [w(22, "Sarissa")], 0.3, 1.0, 0.0, LOW)
    hit("drum_big", [w(23, "हथौड़ा") if _has(23, "हथौड़ा") else S0(23) + 2.0], 0.4, 1.6, 0.0, LOW)
    # 25-27 Chaeronea, Philip murdered, Thebes razed
    bed("battle", S0(25) + 1.0, S1(25) - 1.0, 0.1, 20, 1.0, 1.0, FAR)
    hit("sword_draw", [w(26, "चाकू") - 0.1], 0.3, 0.7)                 # the bodyguard's knife
    hit("thud", [w(26, "मार")], 0.4, 0.6, 0.0, "lowpass=f=1200")
    bed("fire", S0(27) + 0.5, S1(27) - 0.5, 0.14, 25, 1.0, 1.0, LOW)
    hit("debris", [S0(27) + 1.2], 0.35, 1.6, 0.0, "lowpass=f=2500")
    # 28-30 the Hellespont, the Granicus
    bed("waves", S0(28) + 0.5, S1(28) - 0.5, 0.18, 0, 1.0, 1.0)
    bed("river", S0(29) + 0.5, S0(29) + 9.0, 0.16, 40, 1.0, 1.0)
    hit("sword_hit", [w(29, "Cleitus")], 0.45, 0.9)
    # 31-39 Issus, Darius's letters, Tyre, Egypt, Gaugamela, Babylon's silver, Persepolis
    bed("battle", S0(31) + 1.0, S1(31) - 1.0, 0.09, 100, 1.0, 1.0, FAR)
    hit("quill", [S0(33) + 2.0], 0.3, 2.0, 1.0)
    bed("waves", S0(34) + 0.5, S1(34) - 0.5, 0.14, 2, 1.0, 1.0)
    hit("chisel", [S0(34) + 6.0, S0(34) + 6.7], 0.3, 1.0)
    bed("wind", S0(35) + 0.2, S1(35) - 0.2, 0.12, 200, 1.0, 1.0)
    bed("march", S0(36) + 0.5, S1(36) - 0.5, 0.11, 60, 1.0, 1.0, LOW)
    hit("coins", [w(38, "Talent") if _has(38, "Talent") else S0(38) + 8.0], 0.5, 2.0)
    bed("fire", S0(39) + 0.5, S0(39) + 6.5, 0.2, 90, 1.0, 1.0)
    # 41-46 Sogdiana, Cleitus killed, the Hindu Kush, Massaga, Taxila
    bed("wind_snow", S0(41) + 0.5, S1(41) - 0.5, 0.16, 30, 1.0, 1.0)
    hit("thud", [w(42, "भाले") + 0.3], 0.45, 1.0, 0.0, "lowpass=f=1500")        # the spear
    bed("wind_snow", S0(43) + 0.5, S0(43) + 9.0, 0.2, 60, 1.0, 1.0)
    bed("river", w(43, "सिंधु") - 0.3, w(43, "सिंधु") + 5.0, 0.18, 160, 0.8, 1.0)
    hit("arrow", [w(44, "तीर") if _has(44, "तीर") else S0(44) + 3.0], 0.6, 1.2)
    bed("battle", S0(44) + 6.0, S1(44) - 1.0, 0.09, 140, 1.0, 1.0, FAR)
    # 47-53 the Jhelum night
    bed("river", S0(47) + 0.2, S1(48) - 0.5, 0.2, 200, 1.0, 1.0)
    hit("elephant_trumpet", [S0(48) + 4.0], 0.3, 1.5, 0.0, FAR)
    bed("murmur", S0(49) + 1.0, S1(49) - 0.5, 0.16, 30, 1.0, 1.0, FAR)
    bed("rain", S0(50) + 0.5, S1(50) - 0.5, 0.24, 80, 1.0, 1.0)
    hit("rumble", [S0(50) + 2.0], 0.35, 3.0)
    bed("river", S0(51) + 0.3, S1(51) - 0.3, 0.24, 240, 1.0, 1.0)
    bed("march", S0(52) + 1.0, S1(52) - 1.0, 0.12, 80, 1.0, 1.0)
    # 54-60 the battle
    bed("battle", S0(54) + 0.5, S1(56) - 0.5, 0.1, 160, 1.5, 1.5, FAR)
    for s in (54, 55, 56):
        hit("elephant_trumpet", [S0(s) + 2.0], 0.35, 1.5, 0.0, None if s == 56 else FAR)
        hit("stomp", [S0(s) + 3.0, S0(s) + 3.4, S0(s) + 3.8], 0.25, 1.0, 0.0, LOW)
    hit("elephant_trumpet", [S0(58) + 3.0], 0.35, 1.5)
    # 61-66 Bucephalus dies, Plutarch, the Ganga, the Beas: rain, the mutiny, the tent
    hit("whinny", [S0(61) + 1.0], 0.3, 2.6, 0.0, FAR)
    hit("quill", [w(62, "Plutarch")], 0.3, 2.0, 2.0)
    bed("rain", S0(64) + 0.3, S1(66) - 0.3, 0.2, 140, 1.5, 1.5)
    bed("murmur", S0(65) + 0.5, S1(65) - 0.5, 0.2, 5, 1.2, 1.2)
    hit("cloth", [S0(66) + 0.8], 0.4, 1.2)
    hit("cheer", [w(66, "वापस")], 0.45, 2.5)
    # 67-70 the altars, Malli fort, Gedrosia
    hit("chisel", [S0(67) + 2.0, S0(67) + 2.5, S0(67) + 3.0], 0.25, 1.0)
    hit("battle_cry", [S0(69) + 2.0], 0.3, 2.0, 0.0, FAR)
    hit("arrow", [w(69, "तीर") if _has(69, "तीर") else S0(69) + 8.0], 0.65, 1.2)
    bed("wind", S0(70) + 0.3, S1(70) - 0.3, 0.2, 300, 1.0, 1.5)
    # 71-73 Babylon: the fever
    bed("breath", w(71, "बुख़ार") if _has(71, "बुख़ार") else S0(71) + 4.0, S1(71) - 0.5, 0.2, 0, 1.0, 1.0)
    bed("heartbeat", S0(72) + 0.2, w(72, "मौत") if _has(72, "मौत") else S0(72) + 5.0, 0.3, 4, 0.6, 0.15)
    GAPS.append((E(w(72, "मौत") if _has(72, "मौत") else S0(72) + 5.0) + 0.05, E(w(72, "मौत") if _has(72, "मौत") else S0(72) + 5.0) + 0.7))
    # 74-80 the successors, Chandragupta, Seleucus, 500 elephants, Pataliputra, Ipsus
    hit("paper_rip", [S0(74) + 2.5], 0.35, 1.0, 1.0)
    bed("march", S0(77) + 1.0, S1(77) - 1.0, 0.1, 120, 1.0, 1.0, LOW)
    hit("stomp", [w(78, "हाथी") - 0.1, w(78, "हाथी") + 0.3], 0.35, 1.0, 0.0, LOW)
    hit("elephant_trumpet", [w(78, "हाथी") + 0.2], 0.35, 1.5)
    bed("river", w(79, "Pataliputra") if _has(79, "Pataliputra") else S0(79) + 8.0, S1(79) - 4.0, 0.12, 280, 1.0, 1.0)
    bed("battle", S0(80) + 2.0, S1(80) - 1.0, 0.1, 180, 1.0, 1.0, FAR)
    # 81-82 the notebook and the question
    hit("pencil", [S0(81) + 4.5, S0(81) + 6.5], 0.4, 0.9, 0.3)
    hit("pencil", [S1(81) - 3.0], 0.5, 0.6, 0.1)      # the strike-through
    hit("pencil", [S0(82) + 3.0], 0.3, 0.8, 0.2)


def _has(s, needle):
    try:
        wt(s, needle)
        return True
    except KeyError:
        return False


# ---------------------------------------------------------------- render
def movavg(x, w):
    c = np.cumsum(np.concatenate([[0.0], x.astype(np.float64)]))
    y = (c[w:] - c[:-w]) / w
    pad = len(x) - len(y)
    return np.pad(y, (pad // 2, pad - pad // 2), mode="edge").astype(np.float32)


def main():
    from_cues()
    scene_layer()
    # Kicks: a low drum only where nothing else lands within 0.15 s
    times = np.array(sorted(h[1] for h in HITS if h[0] != "__kick"))
    kicks = [h for h in HITS if h[0] == "__kick"]
    HITS[:] = [h for h in HITS if h[0] != "__kick"]
    for _, t, *_r in kicks:
        if len(times) == 0 or np.min(np.abs(times - t)) > 0.15:
            HITS.append(("drum_hit", t, 0.3, 1.0, 0.0, "lowpass=f=1200"))
    # the same sound twice within 80 ms -> keep the louder
    HITS.sort(key=lambda h: (h[0], h[1]))
    keep = []
    for h in HITS:
        if keep and keep[-1][0] == h[0] and h[1] - keep[-1][1] < 0.08:
            if h[2] > keep[-1][2]:
                keep[-1] = h
            continue
        keep.append(h)
    HITS[:] = keep

    n = int(DUR * SR)
    vo = I.load(AUD / "alexander_vo_x110.wav")[:, 0]
    k = int(67.5 * SR)
    vo = np.concatenate([vo[:k], np.zeros(int(1.5 * SR), np.float32), vo[k:]])[:n]
    vo = np.pad(vo, (0, n - len(vo)))

    bank = {}

    def get(kind, af):
        if (kind, af) not in bank:
            a = I.load(I.sfx_file(kind), af)
            m = a.mean(axis=1) ** 2
            w = int(0.3 * SR)
            loud = np.sqrt(movavg(m, w).max()) if len(m) > w else np.sqrt(m.mean())
            a = a * (0.2 / max(1e-6, loud))
            bank[(kind, af)] = a / max(1.0, np.abs(a).max())
        return bank[(kind, af)]

    hits = np.zeros((n, 2), np.float32)
    beds = np.zeros((n, 2), np.float32)
    for kind, t, g, mx, off, af in HITS:
        a = get(kind, af)
        o = int(off * SR) % max(1, len(a) - int(0.2 * SR))
        s = a[o: o + int(mx * SR)].copy()
        if len(s) == 0:
            continue
        fl = min(len(s), int(min(0.6, 0.3 * mx) * SR))
        s[-fl:] *= np.linspace(1, 0, fl, dtype=np.float32)[:, None]
        i = int(t * SR)
        if i >= n:
            continue
        j = min(n, i + len(s))
        hits[i:j] += s[: j - i] * g
    for kind, t0, t1, g, off, fi, fo, af in BEDS:
        a = get(kind, af)
        L = int((t1 - t0) * SR)
        o = int(off * SR) % len(a)
        s = np.concatenate([a[o:]] + [a] * (L // len(a) + 1))[:L]
        env = np.ones(L, np.float32)
        a_, b_ = int(fi * SR), int(fo * SR)
        env[:a_] = np.linspace(0, 1, a_)
        if b_:
            env[L - b_:] = np.linspace(1, 0, b_)
        i = int(t0 * SR)
        j = min(n, i + L)
        beds[i:j] += s[: j - i] * env[: j - i, None] * g

    rms = np.sqrt(movavg(vo ** 2, int(0.05 * SR)))
    act = movavg(np.clip(rms / 0.04, 0, 1), int(0.2 * SR))
    duck = np.clip(act * 2, 0, 1)[:, None]
    beds *= 1 - 0.6 * duck
    hits *= 1 - 0.45 * duck
    del duck, act, rms
    g = np.ones(n, np.float32)
    r = int(0.08 * SR)
    for t0, t1 in GAPS:
        i, j = int(t0 * SR), int(t1 * SR)
        g[i:j] = 0
        g[max(0, i - r):i] = np.minimum(g[max(0, i - r):i], np.linspace(1, 0, min(r, i)))
        g[j:j + r] = np.minimum(g[j:j + r], np.linspace(0, 1, len(g[j:j + r])))
    beds *= g[:, None]

    mix = np.c_[vo, vo] + (hits + beds) * 0.3
    del hits, beds
    mix /= max(1.0, np.abs(mix).max() / 0.95)
    raw = AUD / "full_mix_raw.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(raw)],
                   input=mix.astype(np.float32).tobytes(), check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                    "-ar", str(SR), str(AUD / "full_mix.wav")], check=True)
    raw.unlink()
    print(len(HITS), "hits,", len(BEDS), "beds; wrote", AUD / "full_mix.wav", f"({DUR:.2f} s)")


if __name__ == "__main__":
    main()
