"""Plates and vectors for the Thames → Yamuna Short (free data only).

    python3 -I tools/thames/build_maps.py <tile_cache> <ne_dir>

Plates (Web Mercator, EOX Sentinel-2 cloudless 2024, CC BY 4.0, graded with AWS terrarium relief by
tools/build_ukweather_maps.py; the edit turns them black and white): India (copied from the Brands Short), London, Delhi.
Rivers: Natural Earth rivers + lake centrelines (public domain): the Thames, the Yamuna, the Ganga. India's official
boundary from Natural Earth's India point-of-view admin-0. Bazalgette's intercepting sewers are drawn as a simplified
illustration: lines offset from the Thames to the northern (Beckton) and southern (Crossness) outfalls.
"""
import glob
import json
import shutil
import sys
from pathlib import Path

import shapefile
from PIL import ImageFilter
from shapely.geometry import LineString, shape
from shapely.ops import linemerge, unary_union

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build_ukweather_maps as uk  # noqa: E402
from build_thailand_maps import mx, my, rings  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "thames" / "maps"
uk.ImageFilter.UnsharpMask = lambda **k: ImageFilter.GaussianBlur(0.5)  # type: ignore[attr-defined]

PLATES = [("london_w", 10, 8, -1.6, 1.4, 50.7, 52.3), ("delhi_w", 10, 9, 76.3, 78.2, 27.6, 29.6), ("london", 12, 10, -0.70, 0.60, 51.30, 51.70), ("delhi", 12, 11, 76.95, 77.50, 28.40, 28.90)]
PLACES = {  # lon, lat
    "westminster": (-0.1246, 51.4995), "kew": (-0.2877, 51.4813), "gravesend": (0.3707, 51.4416),
    "beckton": (0.0855, 51.5152), "crossness": (0.1395, 51.5085), "london": (-0.118, 51.508),
    "yamunotri": (78.459, 31.014), "delhi": (77.21, 28.63), "mathura": (77.673, 27.492), "agra": (78.008, 27.176),
    "prayagraj": (81.885, 25.425), "wazirabad": (77.233, 28.712), "okhla": (77.308, 28.544),
    "najafgarh_out": (77.226, 28.700), "shahdara_out": (77.312, 28.535),
}


def ml(coords) -> list:
    return [[round(mx(x)), round(my(y))] for x, y in coords]


def main() -> None:
    cache, ne = Path(sys.argv[1]), Path(sys.argv[2])
    OUT.mkdir(parents=True, exist_ok=True)
    uk.OUT = OUT
    gj = ROOT / "src" / "thames" / "geo.json"
    geo = json.loads(gj.read_text()) if gj.exists() else {}
    geo.setdefault("plates", {})
    shutil.copy(ROOT / "public" / "brands" / "maps" / "india_geo.jpg", OUT / "india_geo.jpg")
    geo["plates"]["india"] = json.loads((ROOT / "src" / "brands" / "geo.json").read_text())["plates"]["india"]
    for name, zs, zd, lo0, lo1, la0, la1 in PLATES:
        if name not in geo["plates"]:
            geo["plates"][name] = uk.build(name, zs, zd, lo0, lo1, la0, la1, cache, sat_water=True)
            print(name, geo["plates"][name], flush=True)
    geo["order"] = ["india", "london_w", "delhi_w", "london", "delhi"]

    rv = shapefile.Reader(glob.glob(str(ne / "ne_10m_rivers_lake_centerlines_scale_rank.shp"))[0])
    lines = {}
    for r, s in zip(rv.records(), rv.shapes()):
        n = str(r["name"])
        if n in ("Thames", "Yamuna", "Ganges"):
            lines.setdefault(n, []).append(LineString(s.points))
    merged = {k: linemerge(unary_union(v)) for k, v in lines.items()}

    def as_lines(g, simp=0.0):
        g = g.simplify(simp) if simp else g
        return [ml(l.coords) for l in getattr(g, "geoms", [g])]

    geo["thames"] = as_lines(merged["Thames"])
    geo["yamuna"] = as_lines(merged["Yamuna"], 0.003)
    # the Ganga from above Prayagraj to the Bay (the Yamuna joins it at Prayagraj)
    geo["ganga"] = as_lines(merged["Ganges"], 0.005)
    # Bazalgette's two intercepting sewers (illustration): offset from the Thames, west London to the outfalls
    th = merged["Thames"]
    th = max(getattr(th, "geoms", [th]), key=lambda l: l.length) if hasattr(th, "geoms") else th
    from shapely.geometry import box
    core = th.intersection(box(-0.27, 51.3, 0.15, 51.7))
    core = max(getattr(core, "geoms", [core]), key=lambda l: l.length) if hasattr(core, "geoms") else core
    north = core.parallel_offset(0.012, "left", join_style=2)
    south = core.parallel_offset(0.012, "right", join_style=2)
    geo["sewer_n"] = as_lines(north, 0.001)
    geo["sewer_s"] = as_lines(south, 0.001)
    sf = shapefile.Reader(glob.glob(str(ne / "ne_10m_admin_0_countries_ind*.shp"))[0])
    C = {r["ADMIN"]: shape(s.__geo_interface__).buffer(0) for r, s in zip(sf.records(), sf.shapes())}
    geo["countries"] = {"India": rings(C["India"], 0.01, 0.003), "United Kingdom": rings(C["United Kingdom"], 0.004, 0.0005)}
    geo["places"] = {k: [round(mx(x)), round(my(y))] for k, (x, y) in PLACES.items()}
    gj.write_text(json.dumps(geo, separators=(",", ":")))
    print("geo kB", gj.stat().st_size // 1024, {k: len(geo[k]) for k in ("thames", "yamuna", "ganga", "sewer_n", "sewer_s")})


if __name__ == "__main__":
    main()
