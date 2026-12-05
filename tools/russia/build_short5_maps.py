"""Short 5 (the Great Game and the Wakhan): the Pamir plate and the borders it needs, appended to src/russia/geo.json
without touching anything already there.

    python3 -I tools/russia/build_short5_maps.py <tile_cache> <ne_dir>

- Plate "pamir": EOX Sentinel-2 cloudless 2024 (CC BY 4.0) graded with AWS terrarium relief, like every other plate
  (tools/build_ukweather_maps.py), lon 69.5–76.5, lat 35.0–39.6: the Wakhan, the Panj, the Pamirs, Gilgit-Baltistan.
- Borders: Natural Earth's India point-of-view admin-0 (India's official boundary), public domain. Afghanistan,
  Tajikistan, China (west), Pakistan (as India's official map shows it), Kyrgyzstan, Uzbekistan, Turkmenistan.
- "wakhan": Afghanistan east of 71.45°E (the corridor from Ishkashim to the Chinese border).
- "panj_line": the Afghanistan–Tajikistan border east of 69.5°E (the Panj and Pamir rivers: the 1895 line).
- "ind_afg": the India–Afghanistan border on India's official map (the Wakhan's south edge, about 73.7–74.55°E).
"""
import glob
import json
import sys
from pathlib import Path

import shapefile
from PIL import ImageFilter
from shapely.geometry import box, shape
from shapely.ops import linemerge

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build_ukweather_maps as uk  # noqa: E402
from build_thailand_maps import mx, my, rings  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "russia" / "maps"
uk.ImageFilter.UnsharpMask = lambda **k: ImageFilter.GaussianBlur(0.5)  # type: ignore[attr-defined]
PLATE = ("pamir", 10, 8, 69.5, 76.5, 35.0, 39.6)


def ml(coords) -> list:
    return [[round(mx(x)), round(my(y))] for x, y in coords]


def main() -> None:
    cache, ne = Path(sys.argv[1]), Path(sys.argv[2])
    uk.OUT = OUT
    gj = ROOT / "src" / "russia" / "geo.json"
    geo = json.loads(gj.read_text())
    name, zs, zd, lo0, lo1, la0, la1 = PLATE
    if name not in geo["plates"]:
        geo["plates"][name] = uk.build(name, zs, zd, lo0, lo1, la0, la1, cache, sat_water=True)
        print(name, geo["plates"][name], flush=True)
    if name not in geo["order"]:
        geo["order"].append(name)

    sf = shapefile.Reader(glob.glob(str(ne / "ne_10m_admin_0_countries_ind" / "*.shp"))[0])
    C = {r["ADMIN"]: shape(s.__geo_interface__).buffer(0) for r, s in zip(sf.records(), sf.shapes())}
    af, tj = C["Afghanistan"], C["Tajikistan"]
    geo["afghanistan"] = rings(af, 0.005, 0.002)
    geo["tajikistan"] = rings(tj, 0.005, 0.002)
    geo["china_w"] = rings(C["China"].intersection(box(68.0, 25.0, 100.0, 50.0)), 0.01, 0.01)
    geo["pakistan"] = rings(C["Pakistan"], 0.005, 0.002)
    for k, n in (("kyrgyzstan", "Kyrgyzstan"), ("uzbekistan", "Uzbekistan"), ("turkmenistan", "Turkmenistan")):
        geo[k] = rings(C[n], 0.01, 0.01)
    geo["wakhan"] = rings(af.intersection(box(71.45, 36.0, 75.5, 38.0)), 0.003, 0.0005)
    line = af.boundary.intersection(tj.boundary.buffer(0.002)).intersection(box(69.5, 35.0, 76.0, 39.0))
    line = linemerge(line) if line.geom_type == "MultiLineString" else line
    parts = list(line.geoms) if hasattr(line, "geoms") else [line]
    geo["panj_line"] = [ml(p.simplify(0.003).coords) for p in parts if p.length > 0.05]
    ia = af.boundary.intersection(C["India"].boundary.buffer(0.003))
    ia = linemerge(ia) if ia.geom_type == "MultiLineString" else ia
    geo["ind_afg"] = [ml(p.simplify(0.002).coords) for p in (list(ia.geoms) if hasattr(ia, "geoms") else [ia]) if p.length > 0.02]
    gj.write_text(json.dumps(geo, separators=(",", ":")))
    print("layers:", [k for k in ("afghanistan", "tajikistan", "china_w", "pakistan", "wakhan", "panj_line", "ind_afg")], len(geo["panj_line"]), len(geo["ind_afg"]))


if __name__ == "__main__":
    main()
