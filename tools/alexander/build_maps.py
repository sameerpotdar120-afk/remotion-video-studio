"""Plates and vectors for "सिकंदर और भारत" (free data only).

    python3 -I tools/alexander/build_maps.py <tile_cache> <ne_dir> [plate names]

Plates (Web Mercator, EOX Sentinel-2 cloudless 2024, CC BY 4.0, with AWS terrarium relief, built by
tools/build_ukweather_maps.py; the edit turns them black and white): the whole road Greece → the Ganga, Punjab
(Jhelum to Beas), the Indus down to Multan, the Ganga plain to Magadha, Persia, Greece-Macedonia, the Hindu Kush.

Borders:
- India: Natural Earth's India point-of-view admin-0 (India's official boundary), public domain.
- Ancient regions (Macedon 336 BC, the Achaemenid Empire 334 BC, Alexander's empire 323 BC, Porus's kingdom, the
  Nanda Empire, the Maurya Empire after 305 BC, Paropamisadae, Arachosia, the successor kingdoms): no free dataset has
  these, so each is an envelope drawn by hand along the frontiers in the standard historical atlases, cut to the land
  by Natural Earth's coastlines. They are illustrations at the map's scale and are labelled as such in the credits.
- Rivers: Natural Earth 10m river centrelines (Jhelum, Chenab, Ravi, Beas, Sutlej, Indus, Ganges, Yamuna, Son,
  Euphrates, Tigris).
"""
import glob
import json
import sys
from pathlib import Path

import shapefile
from PIL import ImageFilter
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import unary_union

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build_ukweather_maps as uk  # noqa: E402
from build_thailand_maps import mx, my, rings  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "alexander" / "maps"
uk.ImageFilter.UnsharpMask = lambda **k: ImageFilter.GaussianBlur(0.5)  # type: ignore[attr-defined]

PLATES = [  # name, satellite zoom, dem zoom, lon0, lon1, lat0, lat1 (coarse to fine: later plates draw on top)
    ("home", 6, 4, 10.0, 112.0, 0.0, 50.0),        # Greece to the Ganga and all of India, Egypt to the Oxus
    ("persia", 7, 5, 34.0, 66.0, 24.0, 41.0),      # Issus, Gaugamela, Babylon, Persepolis
    ("greece", 8, 6, 19.0, 30.0, 35.5, 43.0),      # Pella, Macedonia, the Aegean
    ("india", 7, 5, 60.0, 92.0, 18.0, 38.0),       # the subcontinent's north, Kabul to Bengal
    ("ganga", 8, 6, 76.0, 89.5, 22.0, 30.5),       # the Ganga plain to Magadha (Pataliputra)
    ("indus", 9, 7, 69.0, 74.5, 28.5, 33.0),       # down the Indus to Multan (the Malli)
    ("hindukush", 9, 7, 66.5, 74.0, 33.5, 37.5),   # the title's mountains
    ("punjab", 10, 8, 71.0, 77.0, 30.0, 34.3),     # the Jhelum, the Chenab, the Ravi, the Beas
    # the full video (scenes 11-82): regions the march crosses, then battle and city close-ups
    ("anatolia", 8, 6, 25.5, 37.0, 35.5, 42.0),    # the Hellespont to Issus; Ipsus
    ("oxus", 8, 6, 62.0, 72.0, 35.5, 41.5),        # Bactria and Sogdiana (Bactra, Samarkand)
    ("hellespont", 10, 8, 25.9, 27.8, 39.7, 40.7), # the crossing and the Granicus
    ("pella", 10, 8, 21.6, 23.4, 40.2, 41.2),      # Pella, the Macedonian plain
    ("ipsus", 10, 8, 30.3, 31.6, 38.3, 39.1),      # Ipsus, 301 BC
    ("swat", 10, 8, 71.4, 72.8, 34.3, 35.2),       # Massaga and the Swat valley
    ("granicus", 12, 10, 26.95, 27.55, 40.05, 40.45),
    ("issus", 11, 9, 35.9, 36.45, 36.6, 37.1),
    ("gaugamela", 11, 9, 42.9, 43.9, 36.25, 36.9),
    ("hydaspes", 12, 10, 73.35, 73.95, 32.75, 33.1),  # the night crossing and the battle
    ("egypt", 8, 6, 25.0, 36.0, 26.5, 34.0),       # Egypt, Sinai and the Levant coast
    ("delta", 10, 8, 29.0, 32.6, 29.9, 31.7),      # the Nile delta (Memphis to Alexandria)
    ("mesopotamia", 10, 8, 42.5, 49.5, 30.5, 34.2),  # Babylon to Susa
    ("fars", 10, 8, 51.8, 54.0, 29.2, 30.7),       # Persepolis
    ("levant", 11, 9, 33.7, 36.9, 32.2, 34.4),     # the coast down to Tyre (the zoom in from the Euphrates)
    ("tyre_mid", 13, 10, 35.0, 35.45, 33.1, 33.45),
    ("tyre", 14, 11, 35.13, 35.3, 33.22, 33.33),
    ("alexandria", 11, 9, 29.7, 30.15, 31.0, 31.35),
    ("magadha", 10, 8, 82.0, 88.5, 23.8, 27.4),     # the Ganga around Pataliputra at native 4K for the S79 zoom (mpp 320)
    ("pataliputra", 11, 9, 84.85, 85.45, 25.45, 25.75),
]
PLACES = {  # lon, lat
    "pella": (22.52, 40.76), "macedonia": (22.3, 40.9), "athens": (23.73, 37.98), "granicus": (27.2, 40.3),
    "issus": (36.2, 36.85), "gaugamela": (43.45, 36.57), "babylon": (44.42, 32.54), "persepolis": (52.89, 29.93),
    "susa": (48.25, 32.19), "alexandria": (29.92, 31.2), "kabul": (69.17, 34.53), "kandahar": (65.71, 31.61),
    "taxila": (72.83, 33.75), "hydaspes": (73.72, 32.93), "beas_camp": (75.05, 31.45), "multan": (71.47, 30.2),
    "pataliputra": (85.14, 25.6), "magadha": (85.5, 25.0), "hindukush": (70.0, 35.6), "delhi": (77.21, 28.63),
    "persia": (54.0, 31.5), "porus": (73.6, 32.35),
}


# Sentinel-2 cloudless mosaic seams: a swath from another season shows as a lighter strip under the B&W grade. Each
# entry is a quad in fractions of the plate; its pixels are matched (per channel, mean and spread) to the ground around it.
DESEAM = {"magadha": [[(481, 424), (573, 424), (557, 574), (464, 574)]]}   # in a 1183x727 preview: the strip S of Patna
DESEAM_PREVIEW = (1183, 727)


def deseam(name: str) -> None:
    import numpy as np
    from PIL import Image, ImageDraw
    path = OUT / f"{name}_geo.jpg"
    im = Image.open(path).convert("RGB")
    w, h = im.size
    k = w / DESEAM_PREVIEW[0]
    a = np.asarray(im).astype(np.float32)
    for quad in DESEAM.get(name, []):
        cx = sum(x for x, _ in quad) / 4
        m = Image.new("L", (w, h), 0)
        ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in quad], fill=255)
        mb = Image.new("L", (w, h), 0)
        ImageDraw.Draw(mb).polygon([((cx + (x - cx) * 1.6) * k, y * k) for x, y in quad], fill=255)
        inner = np.asarray(m) > 0
        ring = (np.asarray(mb) > 0) & ~inner
        mf = np.asarray(m.resize((w // 8, h // 8)).filter(ImageFilter.GaussianBlur(1.2)).resize((w, h), Image.BILINEAR),
                        np.float32) / 255
        for c in range(3):
            x = a[..., c].copy()
            mi, si, mr, sr = x[inner].mean(), x[inner].std(), x[ring].mean(), x[ring].std()
            a[..., c] = x + (((x - mi) * (sr / si) + mr) - x) * mf
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(path, quality=93)


def ll(coords) -> list:
    return [[round(mx(x)), round(my(y))] for x, y in coords]


def main() -> None:
    cache, ne = Path(sys.argv[1]), Path(sys.argv[2])
    only = set(sys.argv[3:])
    OUT.mkdir(parents=True, exist_ok=True)
    uk.OUT = OUT
    gj = ROOT / "src" / "alexander" / "geo.json"
    geo = json.loads(gj.read_text()) if gj.exists() else {}
    geo.setdefault("plates", {})
    for name, zs, zd, lo0, lo1, la0, la1 in PLATES:
        if (only and name not in only) or (not only and name in geo["plates"]):
            continue
        geo["plates"][name] = uk.build(name, zs, zd, lo0, lo1, la0, la1, cache, sat_water=True)
        if name in DESEAM:
            deseam(name)
        print(name, geo["plates"][name], flush=True)
    geo["order"] = [n for n, *_ in PLATES]

    sf = shapefile.Reader(glob.glob(str(ne / "ne_10m_admin_0_countries_ind" / "*.shp"))[0])
    C = {r["ADMIN"]: shape(s.__geo_interface__).buffer(0) for r, s in zip(sf.records(), sf.shapes())}
    land = unary_union(list(C.values())).buffer(0)
    geo["india"] = rings(C["India"], 0.01, 0.003)
    # today's countries the VO names (Natural Earth, India point of view, so Pakistan stops at India's boundary)
    geo["now"] = {k.lower().replace(" ", "_"): rings(C[k], 0.02, 0.02) for k in
                  ("Greece", "Pakistan", "Turkey", "Egypt", "Iran", "Iraq", "Afghanistan", "Lebanon", "Syria", "Uzbekistan",
                   "Tajikistan", "Turkmenistan", "Bangladesh", "Nepal")}

    def region(pts, tol=0.02):
        return rings(land.intersection(Polygon(pts).buffer(0)).buffer(0.02).buffer(-0.02), tol, 0.05)

    # Macedon, 336 BC (Philip's kingdom: Macedonia, Chalcidice, Thessaly, western Thrace)
    MACEDON = [(20.4, 41.9), (21.6, 42.3), (23.3, 42.2), (24.6, 41.7), (25.9, 41.2), (25.9, 40.75), (24.0, 40.2),
               (23.0, 39.9), (22.9, 39.2), (22.0, 39.0), (21.2, 39.6), (20.6, 40.4)]
    # the Achaemenid Empire, 334 BC (Anatolia, the Levant, Egypt, Mesopotamia, Iran, Bactria, Sogdia, Gandhara, the
    # Indus valley to the Thar)
    PERSIA = [(26.0, 41.3), (29.0, 41.6), (35.0, 42.2), (41.5, 41.6), (44.5, 43.3), (49.5, 42.0), (53.5, 41.0),
              (58.0, 42.5), (61.0, 44.5), (66.5, 43.0), (70.5, 41.5), (72.3, 39.6), (73.5, 37.0), (72.6, 35.2),
              (72.4, 33.8), (71.7, 32.0), (70.9, 28.6), (69.6, 25.5), (67.4, 23.6), (58.0, 24.5), (56.0, 26.5),
              (51.0, 27.5), (48.0, 29.8), (46.5, 29.0), (42.0, 30.5), (38.0, 29.5), (35.0, 28.0), (34.0, 26.5),
              (33.5, 24.0), (32.5, 22.0), (30.5, 22.0), (29.0, 25.5), (25.0, 29.5), (24.5, 31.8), (26.0, 37.0),
              (26.0, 39.5)]
    # Alexander's empire at its height, 326-323 BC: Macedon + Greece + Thrace + all of the above, east to the Beas
    # the east edge in the Punjab follows the rivers themselves: down the Beas from the Pong hills to Harike, then down
    # the Sutlej (and the Panjnad) to the Indus. North of the Beas the edge runs along the Pir Panjal foothills.
    rv0 = shapefile.Reader(glob.glob(str(ne / "ne_10m_rivers_lake_centerlines" / "*.shp"))[0])
    part = {}
    for r, s in zip(rv0.records(), rv0.shapes()):
        if r["name"] in ("Beas", "Sutlej"):
            ps = list(s.parts) + [len(s.points)]
            for a, b in zip(ps, ps[1:]):
                pts = s.points[a:b]
                if r["name"] == "Beas" and abs(pts[0][0] - 75.93) < 0.05 and abs(pts[-1][0] - 75.0) < 0.05:
                    part["beas"] = [tuple(q) for q in pts]
                if r["name"] == "Sutlej" and len(pts) > 300:
                    part["sutlej"] = [tuple(q) for q in pts]
    sut = part["sutlej"]
    k = min(range(len(sut)), key=lambda i: (sut[i][0] - 75.0) ** 2 + (sut[i][1] - 31.18) ** 2)
    EDGE = [(70.5, 34.9), (73.2, 34.6), (74.4, 33.6), (75.6, 32.9), (75.95, 32.35)] + part["beas"] + sut[k:] + [(70.4, 28.95)]
    gold_e = land.intersection(Polygon(EDGE).buffer(0))
    SINDH = [(66.0, 30.5), (70.45, 28.96), (71.2, 26.6), (69.6, 25.0), (67.4, 23.6), (66.0, 25.0)]
    GREECE = [(19.3, 40.0), (20.4, 41.9), (22.0, 43.0), (27.5, 43.5), (29.2, 41.3), (26.0, 39.5), (26.5, 36.0),
              (21.0, 36.0), (19.3, 39.0)]
    persia = land.intersection(Polygon(PERSIA).buffer(0))
    east = unary_union([gold_e, land.intersection(Polygon(SINDH).buffer(0)),
                        land.intersection(Polygon([(66.0, 30.5), (70.5, 34.9), (73.5, 37.0), (68.0, 37.0)]).buffer(0))])
    empire = unary_union([persia, east, land.intersection(Polygon(GREECE).buffer(0)),
                          land.intersection(Polygon(MACEDON).buffer(0))]).buffer(0.05).buffer(-0.05)
    geo["macedon"] = region(MACEDON, 0.01)
    geo["persia"] = rings(persia.buffer(0.02).buffer(-0.02), 0.02, 0.05)
    geo["empire"] = rings(empire, 0.02, 0.05)
    # Porus's kingdom (Paurava), between the Jhelum and the Chenab
    # (the doab itself: up the Jhelum from its meeting with the Chenab to the Mangla hills, across to Akhnoor, and down
    # the Chenab back to the meeting point)
    jh = ch = None
    for r, s_ in zip(rv0.records(), rv0.shapes()):
        ps = list(s_.parts) + [len(s_.points)]
        for a, b in zip(ps, ps[1:]):
            pts = [tuple(q) for q in s_.points[a:b]]
            if r["name"] == "Jhelum" and abs(pts[0][0] - 72.14) < 0.05 and abs(pts[-1][0] - 73.64) < 0.05:
                jh = pts
            if r["name"] == "Chenab" and abs(pts[0][0] - 77.44) < 0.05:
                ch = pts
    k = min(range(len(ch)), key=lambda i: (ch[i][0] - 74.75) ** 2 + (ch[i][1] - 32.9) ** 2)
    PORUS = jh + [(73.9, 33.3), (74.4, 33.15)] + ch[k:]
    geo["porus"] = rings(land.intersection(Polygon(PORUS).buffer(0)).buffer(0), 0.003, 0.005)
    # the Punjab Alexander held when the army stopped: the Indus to the Beas (for the gold that "stops dead")
    geo["punjab_gold"] = rings(gold_e.buffer(0), 0.003, 0.01)
    # the Nanda Empire, about 326 BC (the Ganga plain from the Yamuna to Bengal, Kalinga in the south-east)
    NANDA = [(77.2, 30.3), (79.0, 30.2), (80.5, 29.0), (84.0, 27.5), (86.0, 26.8), (88.2, 26.6), (89.2, 25.5),
             (89.0, 22.5), (87.0, 21.5), (85.5, 19.8), (84.0, 20.6), (82.0, 22.5), (80.0, 23.8), (78.0, 24.4),
             (76.8, 25.6), (76.6, 27.6)]
    geo["nanda"] = region(NANDA, 0.01)
    # Paropamisadae (Kabul valley) and Arachosia (Kandahar), ceded by Seleucus in 305/303 BC
    PAROP = [(67.6, 34.0), (68.2, 35.4), (70.2, 35.6), (71.4, 35.0), (71.2, 34.0), (69.6, 33.4), (68.3, 33.3)]
    ARACH = [(64.0, 30.2), (63.8, 31.9), (65.0, 33.0), (67.0, 33.3), (68.6, 32.7), (69.2, 31.5), (68.3, 30.2),
             (66.5, 29.6), (65.0, 29.6)]
    geo["parop"] = region(PAROP, 0.01)
    geo["arach"] = region(ARACH, 0.01)
    # the Maurya Empire under Chandragupta, after 305 BC (with the ceded satrapies, Gedrosia's east and Gandhara)
    MAURYA = [(64.0, 30.2), (63.8, 31.9), (65.0, 33.0), (67.6, 34.0), (68.2, 35.4), (70.2, 35.6), (71.8, 36.4),
              (73.6, 36.2), (75.2, 34.6), (77.0, 32.5), (78.6, 31.0), (80.5, 29.0), (84.0, 27.5), (88.2, 26.6),
              (92.0, 25.0), (91.5, 22.6), (87.0, 21.5), (85.5, 19.8), (82.5, 17.5), (80.0, 15.5), (77.0, 14.0),
              (74.0, 15.5), (72.8, 19.0), (70.5, 21.0), (68.5, 23.2), (66.5, 25.2), (65.0, 26.8), (64.2, 28.6)]
    geo["maurya"] = region(MAURYA, 0.02)
    # the successor kingdoms around 301 BC (simplified, for "the gold breaks into colours"): Cassander's Macedon and
    # Greece, Lysimachus's Thrace and western Anatolia, Ptolemy's Egypt and the Levant, Seleucus's Asia to the Indus
    secs = {
        "cassander": unary_union([Polygon(GREECE), Polygon(MACEDON)]).difference(box(25.9, 39.0, 30.0, 44.0)),
        "lysimachus": Polygon([(25.9, 40.5), (25.9, 43.5), (29.5, 42.5), (33.5, 41.8), (34.0, 39.0), (31.0, 36.2), (26.0, 36.5)]),
        "ptolemy": Polygon([(24.5, 31.8), (25.0, 29.5), (29.0, 25.5), (30.5, 22.0), (32.5, 22.0), (33.5, 24.0), (35.0, 28.0),
                            (36.4, 32.5), (36.0, 34.0), (34.5, 34.0)]),
    }
    secs["seleucus"] = empire.difference(unary_union(list(secs.values()))).difference(
        land.intersection(unary_union([Polygon(PAROP), Polygon(ARACH), Polygon(MAURYA), box(68.5, 22.0, 80.0, 36.6)])))
    geo["successors"] = {k: rings(land.intersection(g.buffer(0)).buffer(0.02).buffer(-0.02), 0.02, 0.05) for k, g in secs.items()}

    # flight arrows: Darius at Issus (fled east to the Euphrates) and at Gaugamela (fled east to Ecbatana)
    geo["flee_issus"] = ll([(36.2, 36.85), (37.4, 36.4), (38.8, 35.9), (40.0, 35.3)])
    geo["flee_gaug"] = ll([(43.45, 36.57), (44.6, 36.0), (46.0, 35.2), (48.5, 34.8)])
    # the march east and the turn back at the Beas (simplified route)
    geo["march"] = ll([(22.52, 40.76), (26.6, 40.2), (27.2, 40.3), (33.0, 38.5), (36.2, 36.85), (36.0, 33.5),
                       (31.0, 31.0), (36.0, 34.6), (43.45, 36.57), (44.42, 32.54), (48.25, 32.19), (52.89, 29.93),
                       (58.0, 33.5), (63.0, 34.6), (66.9, 36.7), (69.17, 34.53), (71.6, 34.0), (72.83, 33.75),
                       (73.72, 32.93), (74.5, 31.8), (75.05, 31.45)])
    geo["onward"] = ll([(75.05, 31.45), (77.2, 29.8), (80.5, 27.6), (83.5, 26.2), (85.14, 25.6)])

    rv = shapefile.Reader(glob.glob(str(ne / "ne_10m_rivers_lake_centerlines" / "*.shp"))[0])
    want = {"Jhelum", "Chenab", "Ravi", "Beas", "Sutlej", "Indus", "Ganges", "Yamuna", "Son", "Euphrates", "Tigris"}
    lines: dict = {}
    for r, s in zip(rv.records(), rv.shapes()):
        n = str(r["name"])
        if n in want:
            lines.setdefault(n, []).extend([LineString(s.points[a:b]) for a, b in zip(list(s.parts), list(s.parts[1:]) + [len(s.points)])])
    geo["rivers"] = {n: [ll(l.simplify(0.004).coords) for l in ls if l.length > 0.05] for n, ls in lines.items()}
    geo["places"] = {k: [round(mx(a)), round(my(b))] for k, (a, b) in PLACES.items()}
    gj.parent.mkdir(parents=True, exist_ok=True)
    gj.write_text(json.dumps(geo, separators=(",", ":")))
    print("geo kB", gj.stat().st_size // 1024, "rivers", {k: len(v) for k, v in geo["rivers"].items()})


if __name__ == "__main__":
    main()
