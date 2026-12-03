"""Plates and vectors for the Russian Empire long-form (free data only).

    python3 -I tools/russia/build_maps.py <tile_cache> <ne_dir> [plate names]

Plates (Web Mercator, EOX Sentinel-2 cloudless 2024, CC BY 4.0, graded with AWS terrarium relief by
tools/build_ukweather_maps.py; the edit turns them black and white): Asia (wide), the steppe (close), India.

Borders:
- India: Natural Earth's India point-of-view admin-0 (India's official boundary), public domain.
- Russia 1801: a simplified reconstruction for the map's scale, built from Natural Earth's modern countries:
  Russia + Ukraine + Belarus + the Baltic states, minus later gains visible in these frames (the North Caucasus
  south of ~44°N, Kaliningrad, Austrian Galicia). No free dataset has the 1801 border; this is drawn as an
  illustration and labelled as such in the fact notes.
- East India Company territory in 1801: simplified hand-drawn shapes (Bengal Presidency with Bihar and Benares, the
  districts ceded by Awadh in 1801, the Northern Circars, the Madras Presidency with the Carnatic, Malabar, Kanara and
  the Ceded Districts, Bombay and Surat), clipped to the land. Mysore, Travancore, Cochin and Awadh stay outside.
- The 1801 march: the Don → Orenburg, and Paul's planned route Orenburg → Khiva → Bukhara → the upper Indus.
"""
import glob
import json
import sys
from pathlib import Path

import shapefile
from PIL import ImageFilter
from shapely.geometry import Polygon, box, shape, LineString
from shapely.ops import unary_union

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build_ukweather_maps as uk  # noqa: E402
from build_thailand_maps import mx, my, rings  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "russia" / "maps"
uk.ImageFilter.UnsharpMask = lambda **k: ImageFilter.GaussianBlur(0.5)  # type: ignore[attr-defined]

PLATES = [  # name, satellite zoom, dem zoom, lon0, lon1, lat0, lat1
    ("world", 5, 3, -50.0, 178.0, -52.0, 82.0),    # the base under everything: Europe, Africa, Asia (the 1904 fleet route)
    ("asia", 6, 4, -15.0, 150.0, -6.0, 70.0),
    ("steppe", 8, 6, 36.0, 64.0, 42.0, 56.0),
    ("india", 7, 5, 60.0, 98.0, 5.0, 38.0),
    ("paris", 8, 6, -2.0, 7.0, 46.0, 51.5),
    ("mozhaisk", 9, 7, 33.5, 39.5, 54.6, 56.8),     # the road from Smolensk: Borodino, Mozhaisk, Fili, Moscow
    ("moscow", 10, 8, 36.6, 38.7, 55.25, 56.25),
    ("baltic", 8, 6, 17.0, 33.0, 53.0, 61.5),      # the Great Northern War: Narva, Riga, the Gulf of Finland
    ("ukraine", 8, 6, 22.0, 36.5, 46.0, 54.0),     # Charles into Ukraine, Lesnaya, Poltava
    ("neva", 10, 8, 29.2, 31.4, 59.55, 60.25),     # the Neva mouth: St Petersburg, 1703
    ("chesma", 12, 10, 25.8, 26.6, 38.1, 38.6),    # Chesma bay, 1770
    ("chesmabay", 14, 11, 26.18, 26.36, 38.27, 38.38),  # the bay itself, close
    ("blacksea", 8, 6, 27.0, 42.5, 40.3, 47.3),    # the Black Sea crossing, Sevastopol to Sinop (1853)
    ("straits", 9, 7, 25.4, 30.2, 39.5, 41.9),     # the Bosporus, Marmara and the Dardanelles
    ("crimea", 9, 7, 29.5, 37.2, 44.2, 47.2),      # Crimea 1783, Sevastopol, Odessa
    ("borodino", 11, 9, 35.4, 36.3, 55.35, 55.75),  # the field of Borodino, 7 September 1812
    ("sinop", 11, 9, 34.7, 35.5, 41.85, 42.2),     # Sinop bay, 30 November 1853
    ("sevastopol", 13, 10, 33.42, 33.68, 44.47, 44.66),  # Sevastopol bay, close; south to Balaklava (scene 50)
]
PLACES = {  # lon, lat
    "don": (40.10, 47.42), "volga": (46.0, 51.5), "orenburg": (55.10, 51.77), "khiva": (60.36, 41.38),
    "bukhara": (64.42, 39.77), "indus": (72.23, 33.89), "delhi": (77.21, 28.63), "calcutta": (88.36, 22.57),
    "madras": (80.27, 13.08), "bombay": (72.88, 19.08), "moscow": (37.62, 55.75), "stpetersburg": (30.32, 59.94),
}
# East India Company territory, 1801 (simplified; lon, lat)
EIC = {
    "bengal": [(83.3, 24.2), (83.0, 25.4), (83.6, 26.0), (84.4, 27.3), (86.0, 26.9), (88.2, 26.6), (89.4, 26.5),
               (89.9, 26.1), (92.2, 24.9), (92.3, 22.7), (91.6, 22.3), (90.0, 21.8), (88.3, 21.6), (86.9, 21.6),
               (86.6, 22.6), (85.8, 23.4), (84.4, 23.6)],
    "ceded_awadh": [(78.0, 29.9), (79.6, 29.3), (80.4, 28.6), (81.0, 28.4), (82.0, 27.4), (84.4, 27.3),
                    (83.6, 26.0), (83.0, 25.4), (81.8, 25.2), (80.3, 25.9), (79.0, 26.6), (78.3, 27.3),
                    (79.3, 27.4), (80.0, 27.0), (81.3, 26.6), (82.3, 26.7), (82.6, 27.1), (81.4, 27.9),
                    (80.2, 28.2), (79.3, 28.0), (78.4, 28.4)],
    "circars": [(80.0, 15.8), (81.5, 16.2), (82.4, 17.0), (83.6, 18.0), (84.8, 19.2), (84.3, 19.6), (83.2, 18.9),
                (82.0, 18.0), (80.9, 17.2), (80.0, 16.6)],
    # Madras Presidency, 1801: the Carnatic coast with Tinnevelly, the Ceded Districts (1800) and Coimbatore
    "carnatic": [(77.4, 8.1), (78.2, 8.2), (79.3, 9.4), (79.9, 10.8), (80.3, 13.0), (80.1, 15.0), (79.3, 15.9),
                 (78.2, 15.9), (76.6, 15.5), (76.5, 14.2), (77.8, 13.3), (78.4, 12.5), (78.0, 11.6), (77.0, 11.4),
                 (76.9, 10.6), (77.3, 9.6)],
    # Malabar and Kanara (west coast, taken from Mysore in 1792 and 1799)
    "malabar": [(74.55, 14.6), (75.15, 14.5), (75.5, 12.9), (76.15, 11.5), (76.55, 10.4), (76.2, 10.1),
                (75.6, 11.2), (75.1, 12.2), (74.75, 13.1)],
    "bombay": [(72.75, 18.85), (73.05, 18.9), (73.1, 19.35), (72.8, 19.4)],
    "surat": [(72.6, 21.05), (73.05, 21.05), (73.05, 21.3), (72.6, 21.3)],
}
ROUTE_MARCH = ["don", "volga", "orenburg"]
ROUTE_PLAN = ["orenburg", "khiva", "bukhara", "indus"]


def ml(coords) -> list:
    return [[round(mx(x)), round(my(y))] for x, y in coords]


def main() -> None:
    cache, ne = Path(sys.argv[1]), Path(sys.argv[2])
    only = set(sys.argv[3:])
    OUT.mkdir(parents=True, exist_ok=True)
    uk.OUT = OUT
    gj = ROOT / "src" / "russia" / "geo.json"
    geo = json.loads(gj.read_text()) if gj.exists() else {}
    geo.setdefault("plates", {})
    for name, zs, zd, lo0, lo1, la0, la1 in PLATES:
        if (only and name not in only) or (not only and name in geo["plates"]):
            continue
        geo["plates"][name] = uk.build(name, zs, zd, lo0, lo1, la0, la1, cache, sat_water=True)
        print(name, geo["plates"][name], flush=True)
    geo["order"] = [n for n, *_ in PLATES]

    sf = shapefile.Reader(glob.glob(str(ne / "ne_10m_admin_0_countries_ind" / "*.shp"))[0])
    C = {r["ADMIN"]: shape(s.__geo_interface__).buffer(0) for r, s in zip(sf.records(), sf.shapes())}
    india = C["India"]
    geo["india"] = rings(india, 0.01, 0.003)
    land = unary_union([g for g in C.values()]).buffer(0)

    # Russia, 1801 (simplified illustration)
    ru = unary_union([C[n] for n in ("Russia", "Ukraine", "Belarus", "Estonia", "Latvia", "Lithuania")])
    ru = ru.intersection(box(19.0, 40.0, 100.0, 78.0))
    ru = ru.difference(box(36.0, 38.0, 49.5, 44.0))      # North Caucasus: later
    ru = ru.difference(box(19.0, 54.2, 22.95, 55.4))     # Kaliningrad: Prussian
    ru = ru.difference(box(22.0, 47.5, 25.6, 50.6))      # Galicia: Austrian
    # 1795-1807 the Neman was the border: the land west of it (Suwalki, Marijampole) was Prussian, then the Duchy of Warsaw
    TRANS_NEMAN = Polygon([(23.83, 53.62), (23.98, 54.0), (24.08, 54.4), (24.0, 54.63), (23.93, 54.9), (23.3, 55.09), (22.6, 55.1),
                           (22.0, 55.4), (19.0, 55.4), (19.0, 53.4), (23.2, 53.4)])
    ru = ru.difference(TRANS_NEMAN)
    geo["russia1801"] = rings(ru.buffer(0), 0.02, 0.05)

    # East India Company, 1801 (simplified), clipped to the land
    eic = {}
    for k, pts in EIC.items():
        g = Polygon(pts).buffer(0)
        g = g.intersection(land) if k not in ("bombay", "surat") else g
        eic[k] = rings(g.buffer(0), 0.01, 0.0)
    geo["eic1801"] = eic
    # British India as it was by 1914 (the familiar silhouette): today's India (official boundary), Pakistan,
    # Bangladesh and Burma joined. Ceylon (a separate crown colony), Nepal and Bhutan stay outside.
    bi = unary_union([C[n] for n in ("India", "Pakistan", "Bangladesh", "Myanmar")]).buffer(0.02).buffer(-0.02)
    geo["british_india1914"] = rings(bi, 0.01, 0.05)

    # Napoleon's Europe, 1812 (simplified from modern countries; an illustration, noted in the credits)
    def cl(n, *boxes):
        g = C[n]
        return unary_union([g.intersection(box(*bx)) for bx in boxes]) if boxes else g
    fr = unary_union([C["France"], C["Belgium"], C["Netherlands"], C["Luxembourg"],
                      cl("Germany", (5.8, 49.0, 7.4, 51.9), (5.8, 52.3, 11.0, 55.2)),              # left bank of the Rhine, the North Sea coast
                      cl("Italy", (6.6, 43.7, 8.6, 46.6), (8.6, 41.2, 13.5, 44.3)),                # Piedmont and Liguria; Tuscany, Umbria, Lazio
                      cl("Spain", (0.15, 40.5, 3.4, 42.9)),                                        # Catalonia
                      C["Slovenia"], cl("Croatia", (13.4, 42.3, 17.6, 46.0))])                     # the Illyrian provinces
    fr = fr.buffer(0.03).buffer(-0.03)
    allies = unary_union([C[n] for n in ("Spain", "Germany", "Austria", "Switzerland", "Italy", "Denmark", "Norway",
                                         "Czechia", "Slovakia", "Hungary", "Croatia", "Portugal")]
                         + [cl("Poland", (15.5, 49.9, 23.9, 53.4)),                               # the Duchy of Warsaw
                            cl("Russia", (19.5, 54.3, 22.95, 55.35)),                              # East Prussia
                            C["Lithuania"].intersection(TRANS_NEMAN)])                             # west of the Neman
    allies = allies.difference(fr).difference(C["Portugal"]).buffer(0)
    geo["fr_empire1812"] = rings(fr, 0.01, 0.01)
    geo["fr_allies1812"] = rings(allies, 0.01, 0.01)
    ru12 = unary_union([ru, C["Finland"], C["Moldova"]]).buffer(0.02).buffer(-0.02)
    geo["russia1812"] = rings(ru12, 0.02, 0.05)
    # Russia and Japan in May 1905 (simplified from modern countries; an illustration, noted in the credits)
    ru05 = unary_union([ru12] + [C[n] for n in ("Georgia", "Armenia", "Azerbaijan", "Kazakhstan", "Uzbekistan",
                                                 "Turkmenistan", "Kyrgyzstan", "Tajikistan")]
                       + [cl("Poland", (17.6, 50.2, 23.95, 54.4)), C["Lithuania"].intersection(TRANS_NEMAN),  # Congress Poland
                          cl("Turkey", (40.6, 39.9, 43.8, 41.6))])                                  # Kars and Ardahan
    ru05 = unary_union([ru05, C["Russia"].intersection(box(36.0, 38.0, 49.5, 44.0)),                # the North Caucasus
                        C["Russia"].intersection(box(100.0, 40.0, 180.0, 78.0))])                   # the Far East
    ru05 = ru05.difference(box(145.0, 43.0, 158.0, 51.5))                                           # the Kurils: Japan's since 1875
    geo["russia1905"] = rings(ru05.buffer(0.02).buffer(-0.02), 0.02, 0.05)
    # Russia's growth, 1613 → 1914 (simplified illustrations; noted in the credits). Each era is an envelope drawn
    # by hand along the historical frontiers (lon, lat), cut to the lands that were ever Russian (so modern coasts and
    # outer borders do the detail), plus whole pieces added treaty by treaty.
    core = unary_union([C[n] for n in ("Russia", "Ukraine", "Belarus", "Estonia", "Latvia", "Lithuania")])
    core = core.difference(box(19.0, 54.2, 22.95, 55.4))                                            # Kaliningrad: Prussian
    ENV = {
        1613: [(30.6, 76), (88, 80), (88, 62), (86, 56), (84, 55), (78, 54.8), (72, 55.2), (66, 54.5), (61, 53.0), (57, 52.3),
               (53.5, 51.5), (50.5, 51.0), (49.0, 49.0), (49.5, 46.6), (47.5, 45.6), (46.5, 46.5), (45.5, 48.0), (44.0, 49.0),
               (42.0, 50.5), (40.0, 51.0), (38.0, 51.0), (36.5, 50.5), (35.5, 51.5), (34.5, 52.5), (34.0, 53.3), (34.6, 54.2),
               (34.0, 55.2), (33.0, 55.9), (31.0, 56.0), (30.0, 56.5), (28.3, 57.2), (27.6, 58.0), (28.0, 58.6), (30.5, 58.7),
               (32.3, 59.6), (33.0, 60.5), (32.5, 61.3), (32.0, 62.0), (32.0, 66.0), (30.6, 67.0)],
        1700: [(30.6, 76), (179.9, 76), (179.9, 50), (170, 50), (157, 50.5), (145, 56), (143, 55), (137, 54.5), (135, 55), (127, 55.6),
               (121.5, 53.3), (119.7, 52.5), (117.8, 49.6), (116, 49.8), (108, 49.6), (100, 51.8), (95, 53.2), (89, 51.8),
               (84, 53), (78, 55.0), (73, 55.6), (68, 55.2), (63, 54.8), (60, 53.8), (56, 52.8), (53, 52.0), (51.5, 50.8),
               (49.3, 48.6), (49.5, 46.6), (47.5, 45.6), (46.5, 46.5), (44.5, 47.3), (41.5, 47.0), (39.6, 46.9), (38.2, 47.6),
               (37.0, 48.4), (35.0, 47.8), (34.0, 47.6), (32.5, 48.4), (31.5, 49.2), (30.6, 50.2), (30.3, 50.6), (31.3, 51.4),
               (31.4, 52.3), (31.0, 53.5), (31.0, 54.3), (31.2, 55.4), (30.2, 56.3), (28.5, 56.3), (27.6, 57.3), (27.6, 58.0),
               (28.0, 58.6), (30.5, 58.7), (32.3, 59.6), (33.0, 60.5), (32.5, 61.3), (32.0, 62.0), (32.0, 66.0), (30.6, 67.0)],
    }
    ENV[1725] = ENV[1700][:-11] + [(28.5, 56.3), (27.4, 57.4), (26.6, 56.9), (25.5, 56.6), (24.4, 56.85), (24.1, 57.0), (22.4, 57.9),
                                    (21.5, 58.6), (22.0, 59.5), (23.0, 59.6), (27.8, 60.55), (29.5, 61.3), (30.5, 62.0), (32.0, 63.0),
                                    (32.0, 66.0), (30.6, 67.0)]
    ENV[1796] = ([(30.6, 76), (179.9, 76), (179.9, 50), (157, 50.5), (145, 56), (143, 55), (137, 54.5), (135, 55), (127, 55.6),
                  (121.5, 53.3), (119.7, 52.5), (117.8, 49.6), (116, 49.8), (108, 49.6), (100, 51.8), (95, 53.2), (89.0, 52.5),
                  (88.5, 50.3), (85.5, 49.8), (82.6, 49.9), (80.2, 50.4), (76.9, 52.3), (73.4, 55.0), (69.1, 54.9), (61, 54),
                  (58.6, 51.2), (51.4, 51.2), (50.5, 48.5), (49.5, 45.8), (47.6, 44.0), (46.8, 43.8), (44.0, 44.0), (41.5, 45.0),
                  (39.0, 45.1), (37.0, 45.0), (33.0, 44.0), (30.3, 46.0), (29.9, 46.6), (29.0, 47.6), (27.4, 48.4), (26.6, 48.4),
                  (26.2, 49.6), (25.8, 50.2), (24.1, 50.9), (23.6, 52.0), (23.9, 53.0), (23.83, 53.62), (23.98, 54.0), (24.08, 54.4),
                  (24.0, 54.63), (23.93, 54.9), (23.3, 55.09), (22.6, 55.1), (21.3, 55.3), (21.0, 56.0), (20.5, 57.6), (21.5, 58.6), (22.0, 59.5), (23.0, 59.6), (27.8, 60.55), (29.5, 61.3),
                  (30.5, 62.0), (32.0, 63.0), (32.0, 66.0), (30.6, 67.0)])
    era = {y: core.intersection(Polygon(ENV[y]).buffer(0)) for y in (1613, 1700, 1725, 1796)}
    nakh = box(44.7, 38.8, 46.6, 39.8)
    poland_c = cl("Poland", (17.6, 50.2, 23.95, 54.4))
    era[1815] = unary_union([era[1796], core.intersection(TRANS_NEMAN), C["Finland"], C["Moldova"], poland_c, C["Georgia"], C["Azerbaijan"].difference(nakh),
                             C["Ukraine"].intersection(box(28.0, 45.1, 30.3, 46.7)), C["Russia"].intersection(box(45.5, 41.2, 48.6, 44.0))])
    kz_n = C["Kazakhstan"].intersection(Polygon([(45, 56), (90, 56), (90, 42.8), (80, 42.8), (77, 43.0), (74, 44.0), (70, 46.0),
                                                  (65.5, 44.8), (61, 46.5), (50, 46), (45, 46)]))
    era[1856] = unary_union([era[1815], C["Armenia"], C["Azerbaijan"], C["Russia"].intersection(box(36.0, 41.0, 49.5, 45.2)), kz_n])
    far_east = C["Russia"].intersection(box(120.0, 40.0, 150.0, 56.0))
    central = unary_union([C["Kazakhstan"], C["Uzbekistan"], C["Kyrgyzstan"], C["Tajikistan"].difference(box(70.5, 36.5, 75.5, 39.6)),
                           C["Turkmenistan"].intersection(box(52.0, 35.0, 60.0, 43.0))])
    era[1881] = unary_union([era[1856], far_east, central, cl("Turkey", (40.6, 39.9, 43.8, 41.6))]).difference(box(145.0, 43.0, 158.0, 51.5))
    geo["era"] = {str(y): rings(g.buffer(0.02).buffer(-0.02), 0.02, 0.05) for y, g in era.items()}
    # what the Napoleonic wars added, piece by piece: Finland (from Sweden, 1809), Bessarabia (from the Ottomans, 1812),
    # Congress Poland (1815)
    geo["finland1809"] = rings(C["Finland"].buffer(0), 0.01, 0.05)
    geo["bessarabia1812"] = rings(unary_union([C["Moldova"], C["Ukraine"].intersection(box(28.0, 45.1, 30.3, 46.7))]).buffer(0.02).buffer(-0.02), 0.01, 0.02)
    geo["congress1815"] = rings(unary_union([poland_c, core.intersection(TRANS_NEMAN)]).buffer(0.02).buffer(-0.02), 0.01, 0.02)
    # the neighbours in the Time of Troubles, about 1610 (simplified): the Polish-Lithuanian Commonwealth and Sweden
    plc = unary_union([C["Poland"], C["Lithuania"], C["Belarus"], cl("Latvia", (20.9, 55.6, 28.3, 57.0)),
                       cl("Ukraine", (22.0, 47.6, 34.6, 52.4)), cl("Russia", (19.5, 54.3, 22.95, 55.35))])
    plc = plc.difference(era[1613]).buffer(0.02).buffer(-0.02)
    swe = unary_union([C["Sweden"], C["Finland"], cl("Estonia", (21.5, 58.3, 28.3, 59.8))]).buffer(0.02).buffer(-0.02)
    geo["plc1610"] = rings(plc, 0.01, 0.05)
    geo["sweden1610"] = rings(swe, 0.01, 0.05)
    # Siberia as the Cossacks took it by about 1640: the 1700 envelope east of the Urals, minus the 1613 Tsardom
    sib = era[1700].intersection(box(57.0, 40.0, 180.0, 82.0)).difference(era[1613]).buffer(0.02).buffer(-0.02)
    geo["sib1640"] = rings(sib, 0.01, 0.05)
    geo["ru1640"] = rings(unary_union([era[1613], sib]).buffer(0.02).buffer(-0.02), 0.01, 0.05)
    # around 1700 (scenes 16-18, simplified): Sweden's Baltic empire, the Ottoman Empire round the Black Sea, the Crimean Khanate
    ingria = Polygon([(27.8, 59.35), (28.1, 59.75), (29.1, 59.95), (30.2, 59.9), (30.55, 60.05), (31.1, 60.2), (32.3, 60.1), (32.4, 59.7), (31.5, 59.3), (30.2, 59.05), (28.9, 58.95), (28.0, 59.0)])
    swe17 = unary_union([swe, C["Estonia"], C["Latvia"].intersection(box(20.0, 56.65, 28.5, 58.2)), ingria.intersection(unary_union([C["Russia"], C["Estonia"]])),
                         C["Russia"].intersection(box(28.0, 60.0, 31.0, 61.7)), C["Germany"].intersection(box(12.4, 53.6, 14.4, 54.7))])
    geo["sweden1700"] = rings(swe17.buffer(0.02).buffer(-0.02), 0.01, 0.05)
    # what Peter had taken from Sweden by 1710 (scene 28): Livonia, Estonia, Ingria and Vyborg
    gains = unary_union([C["Estonia"], C["Latvia"].intersection(box(20.0, 56.65, 28.5, 58.2)), ingria.intersection(unary_union([C["Russia"], C["Estonia"]])),
                         C["Russia"].intersection(box(28.0, 60.0, 31.0, 61.7))])
    geo["baltic1710"] = rings(gains.buffer(0.02).buffer(-0.02), 0.01, 0.05)
    crim = Polygon([(30.5, 46.55), (31.8, 47.2), (33.2, 47.7), (35.4, 47.75), (37.4, 47.4), (38.6, 47.15), (38.9, 46.75), (37.9, 46.05), (36.6, 45.2), (35.2, 44.55), (33.6, 44.35), (32.4, 45.35), (33.5, 45.95), (31.6, 46.4)])
    land = unary_union([C["Ukraine"], C["Russia"]])
    geo["crimea1700"] = rings(land.intersection(crim).buffer(0.02).buffer(-0.02), 0.01, 0.05)
    ott = unary_union([C[n] for n in ("Turkey", "Greece", "Bulgaria", "North Macedonia", "Albania", "Republic of Serbia", "Montenegro", "Bosnia and Herzegovina",
                                     "Kosovo", "Romania", "Moldova", "Syria", "Lebanon", "Israel", "Palestine", "Jordan", "Iraq", "Egypt", "Cyprus") if n in C]
                      + [C["Ukraine"].intersection(box(28.0, 45.2, 31.9, 47.3)), C["Georgia"].intersection(box(40.0, 41.3, 42.3, 43.0))]).difference(crim)
    geo["ottoman1700"] = rings(ott.buffer(0.02).buffer(-0.02), 0.01, 0.05)
    # the Ottoman Empire in 1853 (scene 49, simplified): independent Greece (1832 border) out, Bessarabia/Budjak Russian since
    # 1812, Guria Russian since 1829 (Adjara stays Ottoman); Wallachia and Moldavia stay in as Ottoman vassals
    greece1832 = Polygon([(19.8, 39.15), (23.0, 39.25), (24.4, 38.95), (25.2, 38.0), (26.1, 37.2), (26.1, 36.3), (22.5, 35.95), (19.8, 36.0)])
    ott53 = ott.difference(greece1832).difference(C["Moldova"]).difference(box(28.0, 45.2, 31.9, 47.3)).difference(box(41.6, 41.95, 42.3, 43.0))
    geo["ottoman1853"] = rings(ott53.buffer(0.02).buffer(-0.02), 0.01, 0.05)
    # Britain (with Ireland, part of the United Kingdom in 1853) and France for the Crimean War (scene 49, simplified)
    geo["uk1853"] = rings(unary_union([C["United Kingdom"], C["Ireland"]]).buffer(0.02).buffer(-0.02), 0.01, 0.05)
    geo["france1853"] = rings(C["France"].intersection(box(-5.5, 41.0, 10.0, 51.5)).buffer(0.02).buffer(-0.02), 0.01, 0.05)
    # Sweden's enemies in 1700 (scene 21, simplified): Denmark-Norway with Schleswig-Holstein, and the Polish-Lithuanian
    # Commonwealth (Courland as its vassal, right-bank Ukraine; Silesia, Pomerania and Ducal Prussia left out)
    dk = unary_union([C["Denmark"], C["Norway"].intersection(box(4.0, 57.8, 32.0, 71.5)), C["Germany"].intersection(box(8.0, 53.9, 11.3, 55.1))])
    geo["dk1700"] = rings(dk.buffer(0.02).buffer(-0.02), 0.01, 0.05)
    pl = unary_union([C["Poland"].difference(box(14.0, 49.0, 16.2, 55.0)).difference(box(14.0, 53.55, 17.6, 55.0)), C["Lithuania"], C["Belarus"],
                      C["Latvia"].intersection(box(20.9, 55.6, 28.3, 56.65)), C["Ukraine"].intersection(box(22.0, 47.3, 30.5, 52.4))])
    pl = pl.difference(era[1700]).difference(ott).difference(swe17)
    geo["plc1700"] = rings(pl.buffer(0.02).buffer(-0.02), 0.01, 0.05)
    # the partitions of Poland-Lithuania, 1772 / 1793 / 1795 (scene 37, simplified): Silesia and Ducal Prussia are
    # Prussian already; each bite is the cut polygon times what is left of the Commonwealth
    sil = Polygon([(16.2, 51.8), (17.6, 51.6), (18.2, 51.2), (18.7, 50.4), (18.9, 49.9), (18.9, 49.4), (16.2, 49.4)])
    ducal = Polygon([(19.3, 54.45), (22.8, 54.4), (22.8, 53.95), (22.0, 53.55), (21.0, 53.3), (20.2, 53.4), (19.7, 53.7), (19.4, 54.1)])
    base = pl.difference(sil).difference(ducal)
    cut = {
        "72ru": Polygon([(25.9, 56.7), (26.5, 55.95), (27.6, 55.75), (28.8, 55.5), (29.2, 54.8), (29.6, 54.0), (30.1, 53.2), (30.35, 52.3), (34.0, 52.0), (34.0, 57.5)]),
        "72pr": Polygon([(16.2, 55.0), (19.4, 54.6), (20.0, 54.4), (19.9, 53.7), (19.2, 53.15), (18.2, 52.95), (17.0, 52.85), (16.2, 53.0)]),
        "72au": Polygon([(18.8, 49.98), (20.3, 50.02), (21.2, 50.3), (21.9, 50.6), (22.6, 50.75), (23.5, 50.5), (24.2, 50.05), (25.6, 49.6), (26.4, 49.4), (26.4, 48.0), (18.8, 48.0)]),
        "93ru": Polygon([(27.6, 57.0), (27.6, 55.8), (26.8, 54.6), (26.6, 53.6), (26.2, 52.6), (25.8, 51.8), (26.0, 50.8), (26.3, 49.6), (26.3, 46.0), (34.0, 46.0), (34.0, 57.0)]),
        "93pr": Polygon([(15.5, 51.0), (15.5, 55.0), (19.0, 54.7), (19.2, 53.2), (19.9, 52.85), (20.3, 52.3), (19.9, 51.8), (19.4, 51.1), (19.2, 50.4), (18.3, 50.5), (17.0, 51.2)]),
        "95au": Polygon([(19.0, 49.9), (19.4, 51.0), (20.3, 51.3), (21.6, 51.6), (22.6, 52.2), (23.6, 52.1), (23.9, 51.4), (24.1, 50.8), (23.4, 50.3), (22.0, 50.3), (20.5, 50.0)]),
        "95pr": Polygon([(18.0, 50.0), (19.0, 49.9), (19.4, 51.0), (20.3, 51.3), (21.6, 51.6), (22.6, 52.2), (23.6, 52.1), (23.9, 52.8), (23.6, 53.9), (23.95, 54.85), (22.8, 55.05), (21.3, 55.2), (18.0, 55.2)]),
    }
    part, left = {}, base
    for yr in ("72", "93", "95"):
        for who in ("ru", "pr", "au"):
            k = yr + who
            if yr == "95" and who == "ru":
                continue
            if k in cut:
                part[k] = left.intersection(cut[k])
        if yr == "95":
            part["95ru"] = left.difference(part["95au"]).difference(part["95pr"])
        left = left.difference(unary_union([v for kk, v in part.items() if kk.startswith(yr)]))
        geo["plc" + ("1772" if yr == "72" else "1793" if yr == "93" else "1795")] = rings(left.buffer(0.02).buffer(-0.02), 0.01, 0.05) if not left.is_empty else []
    for k, v in part.items():
        geo["part" + k] = rings(v.buffer(0.02).buffer(-0.02), 0.01, 0.05)
    geo["plc_whole"] = rings(base.buffer(0.02).buffer(-0.02), 0.01, 0.05)
    prussia = unary_union([C["Germany"].intersection(box(11.0, 51.3, 15.1, 54.7)), C["Poland"].intersection(box(14.0, 49.0, 16.2, 55.0)),
                           C["Poland"].intersection(box(14.0, 53.55, 17.6, 55.0)), C["Poland"].intersection(sil), C["Poland"].intersection(ducal),
                           C["Russia"].intersection(box(19.5, 54.3, 22.95, 55.35)), C["Lithuania"].intersection(box(20.9, 55.2, 21.6, 55.8))])
    geo["prussia1772"] = rings(prussia.buffer(0.02).buffer(-0.02), 0.01, 0.05)
    austria = unary_union([C[n] for n in ("Austria", "Czechia", "Slovakia", "Hungary", "Slovenia", "Croatia") if n in C])
    geo["austria1772"] = rings(austria.buffer(0.02).buffer(-0.02), 0.01, 0.05)
    # 1914: South Sakhalin went to Japan in 1905 (Portsmouth); Tuva (a protectorate from 1914) is left out
    geo["russia1914"] = rings(ru05.difference(box(141.0, 45.5, 145.5, 50.0)).buffer(0.02).buffer(-0.02), 0.02, 0.05)
    jp = unary_union([C["Japan"], C["Taiwan"], C["Russia"].intersection(box(145.0, 43.0, 158.0, 51.5))])
    geo["japan1905"] = rings(jp.buffer(0), 0.01, 0.01)
    # the Second Pacific Squadron, Oct 1904 - May 1905: Libau, the Channel, Tangier, round Africa (Dakar, Gabon,
    # Great Fish Bay, Angra Pequena, the Cape), Nosy Be, the Malacca Strait, Cam Ranh, then north to Tsushima
    geo["route_fleet"] = ml([(21.0, 56.5), (18.0, 55.9), (14.6, 55.2), (11.0, 55.6), (11.6, 57.4), (10.6, 58.0),
                             (6.0, 57.0), (2.2, 54.6), (1.6, 51.1), (-2.5, 50.0), (-6.5, 48.2), (-10.0, 43.5),
                             (-10.2, 38.5), (-6.2, 35.9), (-14.0, 29.5), (-18.4, 21.0), (-17.9, 14.6), (-14.0, 8.0),
                             (-6.0, 3.0), (4.5, 1.5), (8.8, 0.4), (10.8, -6.0), (11.5, -16.6), (14.5, -26.6),
                             (17.0, -33.0), (19.0, -35.3), (25.0, -36.0), (33.0, -32.0), (41.0, -24.0), (44.2, -16.0),
                             (48.2, -13.3), (60.0, -8.0), (80.0, 2.0), (95.0, 6.0), (98.5, 4.8), (101.5, 2.6),
                             (104.2, 1.2), (106.0, 4.0), (109.4, 11.8), (113.0, 16.0), (120.8, 21.0), (123.5, 25.0),
                             (127.0, 31.0), (129.6, 34.1)])
    geo["route_survivors"] = ml([(129.6, 34.1), (130.6, 36.5), (131.4, 39.5), (131.9, 43.0)])
    for k, v in {"libau": (21.01, 56.51), "tangier": (-5.81, 35.78), "cape": (18.47, -34.36), "nossibe": (48.27, -13.32),
                 "camranh": (109.2, 11.9), "tsushima": (129.6, 34.1), "vladivostok": (131.89, 43.12),
                 "portarthur": (121.25, 38.81)}.items():
        PLACES[k] = v
    for k, v in {"paris": (2.35, 48.86), "neman": (23.9, 54.9), "smolensk": (32.05, 54.78), "borodino": (35.82, 55.52)}.items():
        PLACES[k] = v
    # the subcontinent's other states, as one soft region for context (the rest of India's official boundary)
    geo["route_march"] = ml([PLACES[k] for k in ROUTE_MARCH])
    plan = LineString([PLACES[k] for k in ROUTE_PLAN])
    geo["route_plan"] = ml(plan.coords)

    # rivers for the steppe (Volga, Ural, Don, Syr Darya, Amu Darya, Indus) to give the frosted map some life
    rv = shapefile.Reader(glob.glob(str(ne / "ne_10m_rivers_lake_centerlines" / "*.shp"))[0])
    want = {"Volga", "Ural", "Don", "Syr Darya", "Amu Darya", "Indus", "Ganges"}
    lines = {}
    for r, s in zip(rv.records(), rv.shapes()):
        n = str(r["name"])
        if n in want:
            lines.setdefault(n, []).extend([LineString(s.points[a:b]) for a, b in zip(list(s.parts), list(s.parts[1:]) + [len(s.points)])])
    geo["rivers"] = {n: [ml(l.simplify(0.01).coords) for l in ls if l.length > 0.3] for n, ls in lines.items()}
    # Siberian rivers: the Cossacks' road east (scene 13)
    sib = {"Tura", "Tobol", "Irtysh", "Ertis", "Ob", "Ket", "Yenisey", "Angara", "Lower Tunguska", "Podkamennaya Tunguska", "Lena", "Vilyuy", "Aldan", "Vitim", "Olëkma", "Maya", "Ulya", "Amur", "Kolyma", "Indigirka"}
    slines = {}
    for r, s in zip(rv.records(), rv.shapes()):
        n = str(r["name"])
        if n in sib:
            slines.setdefault(n, []).extend([LineString(s.points[a:b]) for a, b in zip(list(s.parts), list(s.parts[1:]) + [len(s.points)])])
    geo["sib_rivers"] = {n: [ml(l.simplify(0.02).coords) for l in ls if l.length > 0.2] for n, ls in slines.items()}
    geo["places"] = {k: [round(mx(a)), round(my(b))] for k, (a, b) in PLACES.items()}
    gj.parent.mkdir(parents=True, exist_ok=True)
    gj.write_text(json.dumps(geo, separators=(",", ":")))
    print("geo kB", gj.stat().st_size // 1024, "rivers", {k: len(v) for k, v in geo["rivers"].items()})


if __name__ == "__main__":
    main()
