#!/usr/bin/env python3
"""Alexander full video: the scene-wise shot blueprint, written from the edit itself.

Scenes 11-82 come from the chapter code (public/alexander/cues.json, written by tools/alexander/cues.mjs): every
camera key, fill, pin, card, slam, tape, counter, scrubber, 2.5D shot, Veo clip and morph with its word-timed start,
plus the sounds the mix puts there (tools/alexander/mix_full.py). Scenes 1-10 come from the approved intro plan
(public/alexander/intro_test_plan.md). Times are the final video's timecodes (VO + the 1.5 s title beat after 1:07.5).

  node tools/alexander/cues.mjs && python3 tools/alexander/blueprint.py   # -> public/alexander/shot_blueprint.md
"""
import json
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import mix_full as M  # noqa: E402
import prompts_gpt_data as G  # noqa: E402
import prompts_veo_data as V  # noqa: E402
from build_maps import PLACES  # noqa: E402

ROOT = HERE.parents[1]
A = ROOT / "public" / "alexander"
SW = json.loads((A / "scene_words.json").read_text())
SC = json.loads((A / "scenes.json").read_text())
CUES = json.loads((A / "cues.json").read_text())

E = M.E
MORPH = {"C04": "V06", "C06": "V10", "C07": "V12", "C08": "V14", "C11": "V21", "C12": "V25", "C17": "V32"}


def tc(v):
    t = E(v)
    return f"{int(t // 60)}:{t % 60:04.1f}"


# ---------------------------------------------------------------- asset names
TITLE = {}
for g in G.IMAGES + G.REDOS:
    if "code" in g:
        TITLE.setdefault(g["code"], g["title"].split(" (REDO")[0])
for line in (A / "prompts_intro_gpt.md").read_text().splitlines():
    m = re.match(r"### (\w+): (.+)", line)
    if m:
        TITLE.setdefault(m.group(1), re.sub(r"\s*\(.*?\)\s*$", "", m.group(2)))
VEO = {v["code"]: v["title"] for v in V.VEO if "code" in v}
VEO.update({"V01": "horses refuse the river, Porus's elephants across it", "V02": "the Nanda army with its elephants",
            "V03": "rain on the camp at the Beas"})


def codes(text):
    return re.findall(r"(?:CUT|SCN|ASPX)\('([\w]+)'\)", text or "")


def img(code):
    return f"{code} ({TITLE[code]})" if code in TITLE else code


# ---------------------------------------------------------------- places for the camera path
PL = dict(PLACES)
PL.update({"tyre": (35.2, 33.27), "samarkand": (66.96, 39.65), "bactra": (66.9, 36.76), "massaga": (72.3, 34.75),
           "hellespont": (26.4, 40.2), "thebes": (23.32, 38.32), "chaeronea": (22.84, 38.49), "ipsus": (30.97, 38.67),
           "gedrosia": (63.0, 26.5), "memphis": (31.25, 29.85), "sardis": (28.04, 38.48), "jhelum": (73.72, 32.93),
           "ganga plain": (82.0, 26.0), "anatolia": (33.0, 39.0), "the beas": (75.05, 31.45)})
NICE = {"beas_camp": "the Beas camp", "hydaspes": "the Jhelum (Hydaspes)", "porus": "Porus's kingdom",
        "hindukush": "the Hindu Kush", "persia": "Persia", "magadha": "Magadha"}


def place(lon, lat, mpp):
    if mpp >= 2500:
        return "the whole map"
    best = min(PL.items(), key=lambda kv: (kv[1][0] - lon) ** 2 + ((kv[1][1] - lat) * 1.2) ** 2)
    n = best[0]
    return NICE.get(n, n.replace("_", " ").title() if n.islower() else n)


def scale(mpp):
    return ("battlefield close-up" if mpp < 30 else "close" if mpp < 120 else "regional" if mpp < 500
            else "country" if mpp < 1500 else "continent")


# ---------------------------------------------------------------- sounds the mix puts on each moment
M.from_cues()
M.scene_layer()
HITS = sorted((h for h in M.HITS if h[0] != "__kick"), key=lambda h: h[1])
BEDS = M.BEDS
SNAME = {"stamp": "stamp hit", "page_turn": "page turn", "page_slide": "paper slide", "page_short": "paper flick",
         "paper_rip2": "tape rip", "paper_rip": "paper rip", "whoosh_a": "whoosh", "whoosh_b": "whoosh",
         "stone_hit": "tap", "clock": "ticking counter", "boom_low": "low boom", "drum_hit": "drum", "drum_big": "big drum",
         "elephant_trumpet": "elephant trumpet", "sword_multi": "swords", "sword_hit": "sword clash",
         "sword_draw": "blade", "crack_wood": "wood crack", "crack_short": "crack", "battle_cry": "battle cry",
         "chainmail": "chainmail", "murmur": "crowd murmur"}


def sounds_at(te, w=0.4):
    out = []
    for k, t, *_ in HITS:
        if abs(t - te) <= w:
            n = SNAME.get(k, k.replace("_", " "))
            if n not in out:
                out.append(n)
    return ", ".join(out)


def beds_in(e0, e1):
    out = []
    for k, t0, t1, *_ in BEDS:
        if t0 < e1 and t1 > e0 and (min(t1, e1) - max(t0, e0)) > 0.8:
            n = SNAME.get(k, k.replace("_", " "))
            if n not in out:
                out.append(n)
    return ", ".join(out)


# ---------------------------------------------------------------- one line per event
def region(r):
    r = r.replace("GEO.", "").replace("toRings(", "").rstrip(")")
    return {"persia": "the Persian Empire", "maurya": "the Maurya Empire", "parop": "Paropamisadae (Kabul)",
            "arach": "Arachosia (Kandahar)", "BALUCH": "Baluchistan", "MACEDON_CORE": "Macedon", "HELLAS": "Greece",
            "nanda": "the Nanda Empire", "porus": "Porus's kingdom", "empire": "Alexander's empire",
            "successors": "the successor kingdoms", "india": "India (official boundary)"}.get(r, r)


def describe(e):
    c = e["comp"]
    hi, en, tx = e.get("hi", ""), e.get("en", ""), e.get("text", "")
    lab = f"{hi} ({en})" if hi and en else hi or en
    if c == "Slam":
        return f'Big type: "{tx}"'
    if c in ("KWords", "Words"):
        return f'Words land one by one: "{tx}"' if tx else "Words land one by one"
    if c == "Tape":
        return f"Tape label: {lab}"
    if c == "MapCard":
        cs = codes(e.get("srcText"))
        return f"Person rises from the map: {lab}" + (f" [GPT {img(cs[0])}]" if cs else "")
    if c == "MiniCard":
        return f"Card: {lab}" if lab else "Card"
    if c == "SourceCard":
        return "Source card (torn paper, quote highlights word by word)"
    if c == "Shot":
        cs = codes(e.get("layersText"))
        fx = f", {e['fx']}" if e.get("fx") else ""
        return "2.5D shot: " + (" + ".join(img(x) for x in dict.fromkeys(cs)) or "layered image") + fx
    if c == "Clip":
        code = Path(e.get("src", "")).stem
        return f"Veo clip {code}: {VEO.get(code, '')} (AI video)"
    if c == "Count":
        return f"Counter rolls to {e.get('to', 0):,}" + (f" {hi}" if hi else "")
    if c == "PlacePin":
        return f"Pin: {lab}" if lab else "Pin"
    if c == "RegionLabel":
        return f"Map label: {lab}" if lab else None
    if c == "wipeFill":
        return f"Highlight fills {region(e.get('region', ''))}"
    if c == "Scrubber":
        f0, t0 = e.get("from", 340), e.get("to", 300)
        return f"Year scrubber ({f0} to {t0} BC)" + (f": {e['label']}" if e.get("label") else "")
    if c == "Stamp":
        cs = codes(e.get("srcText"))
        return "Stamp: " + (img(cs[0]) if cs else "seal")
    if c == "Versus":
        return "Versus card"
    if c in ("Medal", "MedalImg"):
        cs = codes(e.get("fillText"))
        return "Medallion" + (f": {img(cs[0])}" if cs else "")
    if c == "Phalanx":
        return "Army tokens"
    if c == "Flash":
        return "White flash"
    if c == "Atmos":
        return None
    if c == "Morph":
        m = MORPH.get(e["ch"])
        return f"Veo MORPH {m}-M: the map dives and turns into clip {m} ({VEO.get(m, '')})"
    return None


def move(e):
    c = e["comp"]
    if c in ("Shot", "Clip"):
        return f"in: {e.get('enter', 'popup' if c == 'Shot' else 'dive')} · out: {e.get('exit', 'fold' if c == 'Shot' else 'dive')}"
    return {"Slam": "slam", "Tape": "tape wipe", "MapCard": "rise", "Count": "odometer roll", "wipeFill": "wipe-in",
            "PlacePin": "pop", "Stamp": "stamp", "Morph": "Veo morph", "MiniCard": "slide in", "KWords": "word by word",
            "Words": "word by word"}.get(c, "")


def when(e):
    for k in ("t0", "at"):
        if isinstance(e.get(k), (int, float)):
            return e[k]
    if e.get("words"):
        return min(e["words"])
    return None


def word_at(s, v):
    ws = SW[str(s)]["words"]
    best = None
    for a, b, w in ws:
        if a <= v + 0.15:
            best = w
    return best or ws[0][2]


# ---------------------------------------------------------------- intro plan (scenes 1-10)
def intro_rows():
    rows = []
    inside = False
    for line in (A / "intro_test_plan.md").read_text().splitlines():
        if line.startswith("## Shot list"):
            inside = True
            continue
        if inside and line.startswith("## "):
            break
        if inside and line.startswith("| ") and not line.startswith("| #") and not line.startswith("|---"):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if len(cells) >= 6 and re.match(r"[\d.]+", cells[1]):
                rows.append((float(re.match(r"[\d.]+", cells[1]).group()), cells))
    return rows


# ---------------------------------------------------------------- write
def main():
    ev = []
    for e in CUES:
        t = when(e)
        if t is None or t < M.CH1 - 0.01 or e["comp"] in ("Kick", "MorphOver", "Cam", "Atmos"):
            continue
        d = describe(e)
        if d:
            ev.append((t, e, d))
    ev.sort(key=lambda x: x[0])
    cams = []
    for e in CUES:
        if e["comp"] == "Cam":
            cams += [k for k in e["keys"] if len(k) >= 5]
    cams.sort(key=lambda k: k[0])
    intro = intro_rows()

    L = []
    w = L.append
    w("# सिकंदर और भारत: shot blueprint (82 scenes)")
    w("")
    w("The whole video, scene by scene, written from the edit itself (the chapter code and the mix), so it matches what "
      "renders. Times are the final video's timecodes: the VO, plus the 1.5 s title beat at 1:07.5 (everything after "
      "it sits 1.5 s later than in the VO file). Final length 21:18.8, 4K 30 fps, no music.")
    w("")
    w("How to read a scene:")
    w("- **VO** is the line as spoken.")
    w("- **Camera** is the map camera's path: where it goes, when, and how close (battlefield close-up, close, regional, "
      "country, continent). Every map frame is our black-and-white Sentinel-2 map with India's official boundary.")
    w("- **Shots** lists every event on screen in order: the time, the VO word it lands on, what appears, how it moves "
      "in, and the sound the mix puts there.")
    w("- **Beds** are the ambient sounds under the scene (all literal, Sonniss GDC / CC0, no music).")
    w("- GPT image codes (P01, 59, A01 …) match `prompts_gpt.md` / `prompts_intro_gpt.md`; Veo codes (V01–V32) match "
      "`prompts_veo.txt`; morph codes (V06-M …) match `prompts_veo_morphs.txt` and the morph frame files.")
    w("")
    w("## The 7 Veo morphs (map → footage), still to come")
    w("")
    w("Each morph needs two images in Veo's \"Frames to video\": the FIRST frame is our map, the LAST frame is the first "
      "frame of the clip it turns into. File names match `prompts_veo_morphs.txt`.")
    w("")
    w("| Morph | Scene | Time in video | FIRST frame (our map) | LAST frame (clip's first frame) |")
    w("|---|---|---|---|---|")
    mt = {e["ch"]: e["at"] for e in CUES if e["comp"] == "Morph"}
    for ch, m in MORPH.items():
        v = mt[ch]
        s = next(int(k) for k in SW if SW[k]["start"] <= v < SW[k]["end"] + 0.01)
        w(f"| {m}-M | {s} | {tc(v)} | `{m}-M_1_FIRST_frame.png` | `{m}-M_2_LAST_frame.png` |")
    w("")

    chap = None
    for sc in SC:
        n = sc["scene"]
        s = SW[str(n)]
        v0, v1 = s["start"], s["end"]
        if n == len(SC):
            v1 = M.VO_END + 1.0
        if sc["chapter"] != chap:
            chap = sc["chapter"]
            w(f"## {chap}")
            w("")
        dur = E(v1) - E(v0) if n != 8 else E(v1) - E(v0)
        w(f"### Scene {n} · {tc(v0)}–{tc(v1)} ({dur:.1f} s) · {sc['title']}")
        w("")
        w("**VO:** " + " ".join(x[2] for x in s["words"]))
        w("")
        if n <= 10:
            rows = [r for r in intro if v0 - 0.01 <= r[0] < v1 - 0.01]
            w("_From the approved intro plan (`intro_test_plan.md`)._")
            w("")
            w("| Time | Words | On screen | In / out | Sound |")
            w("|---|---|---|---|---|")
            for t, c in rows:
                w(f"| {tc(t)} | {c[2]} | {c[3]} | {c[4]} | {c[5]} |")
            w("")
            continue
        ck = [k for k in cams if v0 - 0.01 <= k[0] < v1]
        if ck:
            parts, last = [], None
            for k in ck:
                p = f"{place(k[1], k[2], k[3])}, {scale(k[3])}"
                if p == last:
                    continue
                ease = f" ({k[5]})" if len(k) > 5 and k[5] in ("whip", "hold") else ""
                parts.append(f"{tc(k[0])} {p}{ease}")
                last = p
            w("**Camera:** " + " → ".join(parts))
            w("")
        rows = [x for x in ev if v0 - 0.01 <= x[0] < v1]
        assets = []
        for _, e, _d in rows:
            if e["comp"] == "Clip":
                assets.append(Path(e.get("src", "")).stem)
            for k in ("srcText", "layersText", "fillText"):
                assets += codes(e.get(k))
            if e["comp"] == "Morph":
                assets.append(f"{MORPH[e['ch']]}-M")
        if assets:
            w("**Assets:** " + ", ".join(dict.fromkeys(assets)))
            w("")
        w("| Time | On the word | On screen | Move | Sound |")
        w("|---|---|---|---|---|")
        prev = (None, -9.0)
        for t, e, d in rows:
            if d == prev[0] and t - prev[1] < 1.0:      # the same thing twice in a row (several token blocks, pins)
                continue
            prev = (d, t)
            w(f"| {tc(t)} | {word_at(n, t)} | {d} | {move(e)} | {sounds_at(E(t))} |")
        if not rows:
            w("| | | the camera move above carries the scene | | |")
        w("")
        b = beds_in(E(v0), E(v1))
        if b:
            w(f"**Beds:** {b}")
            w("")
    (A / "shot_blueprint.md").write_text("\n".join(L) + "\n")
    print(len(L), "lines,", len(ev), "events ->", A / "shot_blueprint.md")


if __name__ == "__main__":
    main()
