#!/usr/bin/env python3
"""Alexander full video: the scene-wise shot blueprint, written from the edit itself.

Part 1 (the system: map sources, plates, grade, camera, highlights, people, type, transitions, sound, render) is
tools/alexander/blueprint_head.md, with the plate and colour tables filled in from build_maps.py, geo.json and Kit.tsx.
Part 2 comes from the edit code (public/alexander/cues.json, written by tools/alexander/cues.mjs from the intro's five
acts and the 17 chapters): every camera key with the plate under it, fill, route, pin, card, slam, tape, counter,
scrubber, 2.5D shot, Veo clip and morph with its word-timed start, plus the sounds the mix puts there
(tools/alexander/mix_full.py). Scenes 1-10 also carry the approved intro plan (public/alexander/intro_test_plan.md).
Times are the final video's timecodes (VO + the 1.5 s title beat after 1:07.5).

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


GEO = json.loads((ROOT / "src" / "alexander" / "geo.json").read_text())
R_E = 6378137.0


def mxy(lon, lat):
    return R_E * math.radians(lon), R_E * math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))


def plate_at(lon, lat, mpp):
    """the sharpest plate drawn under the camera centre (Map.tsx: a plate shows from 4x its native m/px, full at 2x)"""
    x, y = mxy(lon, lat)
    best = None
    for i, n in enumerate(GEO["order"]):
        b, w = GEO["plates"][n]["bounds"], GEO["plates"][n]["w"]
        if not (b[0] <= x <= b[2] and b[1] <= y <= b[3]):
            continue
        k = (b[2] - b[0]) / w
        o = 1.0 if i == 0 else max(0.0, min(1.0, (k * 4 - mpp) / (k * 2)))
        if o > 0:
            best = (n, o)
    if not best:
        return "none (sea colour)"
    return best[0] if best[1] >= 0.999 else f"{best[0]} (fading in, {best[1] * 100:.0f}%)"


def km_across(lat, mpp):
    k = 1920 * mpp * math.cos(math.radians(lat)) / 1000
    return f"{k:,.0f}" if k >= 10 else f"{k:.1f}"


COLNAME = {"gold": "Macedon gold #E8B43A", "persia": "Persian red #B3122E", "porus": "Porus green #1FA05A",
           "nanda": "Nanda saffron-brown #B5561D", "maurya": "Maurya saffron #FF9933", "seleucus": "Seleucus violet #7B55D6",
           "ptolemy": "Ptolemy teal #1FA3A3", "cassander": "Cassander blue #3B6FD8", "lysimachus": "Lysimachus pink #D0508C",
           "red": "red #E23B3B", "white": "white #F4F5F6", "river": "river blue #5BB8F0", "ink": "ink #0B0D10"}


HEXNAME = {"#ffffff": "white", "#ff9933": "saffron #FF9933", "#3d7dd8": "Greek blue #3D7DD8"}
LOCAL = {}   # chapter-local colour constants: const GREEK = '#3D7DD8'
for _f in list((ROOT / "src" / "alexander").glob("Act?.tsx")) + list((ROOT / "src" / "alexander" / "full").glob("C??.tsx")):
    for _k, _h in re.findall(r"const (\w+) = '(#[0-9A-Fa-f]{6})'", _f.read_text()):
        LOCAL[_k] = _h


def colname(t):
    if not t:
        return ""
    m = re.search(r"COL\.(\w+)", t)
    if m:
        return COLNAME.get(m.group(1), m.group(1))
    if "[k]" in t:
        return "each general's own colour"
    m = re.search(r"'(#[0-9a-fA-F]{3,8})'", t)
    h = m.group(1) if m else LOCAL.get(t.strip(), t.strip())
    return HEXNAME.get(h.lower(), h)


def near(lon, lat):
    return place(lon, lat, 100)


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
            "successors": "the successor kingdoms", "india": "India (official boundary)",
            "punjab_gold": "Alexander's gains in the Punjab", "macedon": "Macedon", "WEST_OF_EUPHRATES":
            "everything west of the Euphrates (Darius's offer)", "ENLARGED": "Porus's enlarged kingdom",
            "NW": "the north-west (Gandhara to the lower Indus)", "successors[k]": "the four successor kingdoms"}.get(r, _succ(r))


def _succ(r):
    m = re.match(r"(?:S|successors)\.(\w+)$", r)
    if m:
        return f"{m.group(1).title()}'s kingdom"
    m = re.match(r"now\.(\w+)$", r)
    if m:
        return f"today's {m.group(1).replace('_', ' ').title()}"
    return r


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
        frm = f" from around {near(e['lon'], e['lat'])} ({e['lon']:g}, {e['lat']:g})" if e.get("lon") is not None and e.get("lat") is not None else ""
        return f"Highlight: {region(e.get('region', ''))} in {colname(e.get('col'))}, wipes in{frm} over {e.get('dur', 0.7)} s"
    if c == "conquest":
        fo = next((x for x in CUES if x["ch"] == e["ch"] and x["comp"] == "FillObj" and e.get("name")
                   and x.get("o", "").startswith(e["name"] + ".")), None)
        what = f"{region(fo['region'])} in {colname(fo.get('col'))}: " if fo else ""
        return f"Highlight: {what}conquest fill (pale 11 f, outline 9 f, solid 3 f)"
    if c == "curve" and e.get("at") is not None:
        a, b = e["from"], e["to"]
        return (f"Route / arrow drawn on: from around {near(a[0], a[1])} ({a[0]:g}, {a[1]:g}) toward {near(b[0], b[1])} "
                f"({b[0]:g}, {b[1]:g})")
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
    return {"Slam": "slam (5 f from 1.4x)", "Tape": "tape wipe (8 f)", "MapCard": "rises out of the map (0.7 s)",
            "Count": "odometer roll (0.8 s)", "wipeFill": "wipe from centre", "PlacePin": "pop", "Stamp": "stamp (6 f from 2.2x)",
            "Morph": "Veo morph", "MiniCard": "drops in (8 f)", "KWords": "word by word", "Words": "word by word (0.2 s each)",
            "RegionLabel": "fade + scale 0.9 to 1", "Scrubber": "marker rolls", "Versus": "halves crash in (10 f)",
            "Medal": "pop", "MedalImg": "pop", "Flash": "11 f", "SourceCard": "push-in, words marked", "conquest": "pale, outline, solid",
            "curve": "draws on (12 f)", "Phalanx": "pop"}.get(c, "")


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
ACTS = [("ActA", 0.0, 11.58), ("ActB", 11.58, 28.68), ("ActC", 28.68, 50.94), ("ActD", 50.94, 67.5), ("ActE", 67.5, 104.08)]
_full = (ROOT / "src" / "alexander" / "full" / "Full.tsx").read_text()
_ch = [(c, float(v)) for v, c in re.findall(r"\[([\d.]+), (C\d\d)\]", _full)]
FILES = ACTS + [(c, v, _ch[k + 1][1] if k + 1 < len(_ch) else M.VO_END + 1.0) for k, (c, v) in enumerate(_ch)]


def fpath(ch):
    return f"src/alexander/{ch}.tsx" if ch.startswith("Act") else f"src/alexander/full/{ch}.tsx"


def scene_of(v):
    for k in SW:
        if SW[k]["start"] - 0.01 <= v < SW[k]["end"] + 0.01:
            return int(k)
    return None


def plates_table():
    src = (HERE / "build_maps.py").read_text()
    notes = {m.group(1): m.group(2).strip() for m in re.finditer(r'\("(\w+)",[^)]*\),\s*#\s*(.+)', src)}
    rows = re.findall(r'\("(\w+)", (\d+), (\d+), ([\d.\-]+), ([\d.\-]+), ([\d.\-]+), ([\d.\-]+)\)', src)
    out = ["| Plate | Covers | Lon | Lat | Sat zoom | DEM zoom | Pixels | Native m/px (ground m/px) |",
           "|---|---|---|---|---|---|---|---|"]
    for n, zs, zd, lo0, lo1, la0, la1 in rows:
        g = GEO["plates"].get(n)
        if not g:
            continue
        k = (g["bounds"][2] - g["bounds"][0]) / g["w"]
        ground = k * math.cos(math.radians((float(la0) + float(la1)) / 2))
        out.append(f"| `{n}` | {notes.get(n, '')} | {lo0} to {lo1} | {la0} to {la1} | {zs} | {zd} | {g['w']} × {g['h']} | {k:,.0f} ({ground:,.0f}) |")
    return "\n".join(out)


def colours_table():
    use = {"gold": "Alexander, Macedon, the Greek army", "persia": "the Achaemenid (Persian) Empire, Darius",
           "porus": "Porus's kingdom", "nanda": "the Nanda Empire", "maurya": "the Maurya Empire, Chandragupta",
           "seleucus": "Seleucus's kingdom", "ptolemy": "Ptolemy's Egypt", "cassander": "Cassander's Macedon",
           "lysimachus": "Lysimachus's Thrace", "red": "danger, strike-throughs, marker strokes", "white": "type, outlines",
           "ink": "outlines under type and routes", "river": "rivers", "paper": "paper cards"}
    kit = (ROOT / "src" / "alexander" / "Kit.tsx").read_text()
    out = ["| Name | Hex | Used for |", "|---|---|---|"]
    for n, h in re.findall(r"(\w+): '(#[0-9A-Fa-f]{6})'", kit[kit.index("export const COL"):kit.index("};", kit.index("export const COL"))]):
        out.append(f"| {n} | `{h}` | {use.get(n, '')} |")
    return "\n".join(out)


def morph_table():
    src = (ROOT / "src" / "alexander" / "full" / "Morphs.tsx").read_text()
    cams = {m.group(1): (m.group(2), m.group(3)) for m in re.finditer(r"(V\d\d): \[([^\]]+)\],\s*//\s*(.+)", src)}
    mt = {e["ch"]: e["at"] for e in CUES if e["comp"] == "Morph"}
    out = ["| Morph | Scene | Time in video | Map camera (lon, lat, m/px, tilt) | Where | FIRST frame (our map) | LAST frame (clip's first frame) |",
           "|---|---|---|---|---|---|---|"]
    for ch, m in MORPH.items():
        v = mt[ch]
        cam, note = cams.get(m, ("", ""))
        out.append(f"| {m}-M | {scene_of(v)} | {tc(v)} | {cam} | {note} | `{m}-M_1_FIRST_frame.png` | `{m}-M_2_LAST_frame.png` |")
    return "\n".join(out)


def file_summary(ch, scenes):
    ev = [e for e in CUES if e["ch"] == ch]
    rv = list(dict.fromkeys(e["name"] for e in ev if e["comp"] == "river"))
    fills = []
    for e in ev:
        if e["comp"] in ("wipeFill", "FillObj"):
            r = region(e.get("region", "")) if e.get("region") else ""
            fills.append(f"{r} ({colname(e.get('col'))})")
    fills = list(dict.fromkeys(f.strip() for f in fills if f.strip(" ()")))
    routes = [e for e in ev if e["comp"] == "curve"]
    bits = [f"`{fpath(ch)}`, scenes {scenes[0]}–{scenes[-1]}"]
    if fills:
        bits.append("fills: " + "; ".join(fills))
    if rv:
        bits.append("rivers drawn: " + ", ".join(rv))
    if any(e["comp"] == "indiaLine" for e in ev):
        bits.append("India's official boundary drawn")
    if routes:
        bits.append(f"{len(routes)} route/arrow curves")
    return "**Code:** " + " · ".join(bits)


def main():
    ev = []
    for e in CUES:
        t = when(e)
        if t is None or e["comp"] in ("Kick", "MorphOver", "Cam", "Atmos", "FillObj", "river", "indiaLine"):
            continue
        d = describe(e)
        if d:
            ev.append((t, e, d))
    ev.sort(key=lambda x: x[0])
    cams = []
    for e in CUES:
        if e["comp"] == "Cam":
            cams += [k + [e["ch"]] if len(k) == 6 else k + [None, e["ch"]] for k in e["keys"] if len(k) >= 5]
    cams.sort(key=lambda k: k[0])
    intro = intro_rows()

    head = (HERE / "blueprint_head.md").read_text()
    head = head.replace("{{PLATES}}", plates_table()).replace("{{COLOURS}}", colours_table())
    L = [head.rstrip(), ""]
    w = L.append
    w("## The 7 Veo morphs (map → footage), still to come")
    w("")
    w("Each morph needs two images in Veo's \"Frames to video\": the FIRST frame is our map (rendered from "
      "`MorphVxx` in `render.tsx`), the LAST frame is the first frame of the clip it turns into. File names match "
      "`prompts_veo_morphs.txt`.")
    w("")
    w(morph_table())
    w("")

    chap, cur = None, None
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
        dur = E(v1) - E(v0)
        w(f"### Scene {n} · {tc(v0)}–{tc(v1)} ({dur:.1f} s) · {sc['title']}")
        w("")
        w("**VO:** " + " ".join(x[2] for x in s["words"]))
        w("")
        f = next((c for c, a, b in FILES if a - 0.01 <= v0 < b - 0.01), None)
        if f and f != cur:
            cur = f
            fa, fb = next((a, b) for c, a, b in FILES if c == f)
            scs = [x["scene"] for x in SC if fa - 0.01 <= SW[str(x["scene"])]["start"] < fb - 0.01]
            w(file_summary(f, scs or [n]))
            w("")
        if n <= 10:
            rows = [r for r in intro if v0 - 0.01 <= r[0] < v1 - 0.01]
            if rows:
                w("_The approved intro plan (`intro_test_plan.md`) for this scene:_")
                w("")
                w("| Time | Words | On screen | In / out | Sound |")
                w("|---|---|---|---|---|")
                for t, c in rows:
                    w(f"| {tc(t)} | {c[2]} | {c[3]} | {c[4]} | {c[5]} |")
                w("")
        ck = [k for k in cams if v0 - 0.01 <= k[0] < v1 - 0.01]
        if not ck:
            prev = [k for k in cams if k[0] < v0]
            if prev:
                ck = [prev[-1]]
        if ck:
            w("**Camera keys:**")
            w("")
            w("| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |")
            w("|---|---|---|---|---|---|---|---|---|")
            for k in ck:
                t, lon, lat, mpp, tilt = k[:5]
                ease = k[5] if len(k) > 6 and k[5] else ("start" if k is ck[0] else "io")
                held = k[0] < v0 - 0.01
                sn = scene_of(max(t, v0)) or n
                word = "(held from before)" if held else word_at(sn, t)
                w(f"| {tc(max(t, v0))} | {word} | {lon:.3f}, {lat:.3f} | {mpp:g} | {km_across(lat, mpp)} | {tilt:g}° | {ease} | "
                  f"{place(lon, lat, mpp)} | {plate_at(lon, lat, mpp)} |")
            w("")
        rows = [x for x in ev if v0 - 0.01 <= x[0] < v1 - 0.01]
        assets = []
        for _, e, _d in rows:
            if e["comp"] == "Clip":
                assets.append(Path(e.get("src", "")).stem)
            for k in ("srcText", "layersText", "fillText"):
                assets += codes(e.get(k))
            if e["comp"] == "Morph":
                assets.append(f"{MORPH[e['ch']]}-M")
        if assets:
            w("**Assets:** " + ", ".join(img(a) if a in TITLE else (f"{a} ({VEO[a]})" if a in VEO else a)
                                       for a in dict.fromkeys(assets)))
            w("")
        hl = [(t, e, d) for t, e, d in rows if e["comp"] in ("wipeFill", "conquest")]
        if hl:
            w("**Highlights:** " + "; ".join(f"{tc(t)} {d}" for t, e, d in hl))
            w("")
        w("**Shots:**")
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
