"""Repaint the blocky dark patches in Lakes Ladoga, Onega and Peipus on the Baltic and Asia plates.

The Sentinel-2 cloudless mosaic has ice/no-data tiles over these lakes, which show as black rectangles (and, once
patched, faint rectangle outlines) on the black-and-white board. For each lake box: water and dark-teal pixels make a
lake mask (closed, holes filled); inside it, every dark-teal pixel darker than the open water is set to the median
water colour, with a soft edge. Green/brown islands are left alone. Lakes Peipus and Pskov have no-data tiles that
are dark green, so there everything inside the Natural Earth 10 m lake outline (pulled in about 1 km from the shore)
that is darker than the open water is repainted. The untouched plates are kept in public/russia/maps/orig/ and every
run starts from there (they are also in git: `git show c2952a0:public/russia/maps/asia_geo.jpg`, same for baltic).

    python3 -I tools/russia/fix_ladoga.py NE_DIR      # NE_DIR holds ne_10m_lakes/ (Natural Earth, public domain)
"""
import glob
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
import shapefile
from PIL import Image, ImageDraw
from shapely.geometry import shape
from scipy.ndimage import binary_closing, binary_dilation, binary_fill_holes, gaussian_filter

ROOT = Path(__file__).resolve().parents[2]
MAPS = ROOT / "public/russia/maps"
LADOGA, ONEGA, PEIPUS = (29.8, 33.0, 59.85, 61.6), (34.2, 36.6, 60.8, 62.95), (26.8, 28.4, 57.7, 59.1)
# plate -> (lake boxes as (lon0, lon1, lat0, lat1), closing/reach in px); the Baltic plate stops at 33°E
PLATES = {"baltic": ([LADOGA, PEIPUS], 20), "asia": ([LADOGA, ONEGA, PEIPUS], 6)}
OUTLINED = ("Lake Peipus", "Lake Pskov")
ORIG_COMMIT = "c2952a0"


def fix_plate(name: str, boxes: list, reach: int, plates: dict, lakes: list) -> None:
    src, orig = MAPS / f"{name}_geo.jpg", MAPS / f"orig/{name}_geo.jpg"
    if not orig.exists():   # restore the untouched plate from git (the last commit before the repaint)
        orig.parent.mkdir(parents=True, exist_ok=True)
        rel = src.relative_to(ROOT).as_posix()
        orig.write_bytes(subprocess.run(["git", "show", f"{ORIG_COMMIT}:{rel}"], cwd=ROOT, check=True, capture_output=True).stdout)
    b = plates[name]["bounds"]
    im = np.asarray(Image.open(orig).convert("RGB")).astype(np.float32)
    H, W, _ = im.shape
    X = lambda lo: int(np.clip((lo * 111319.49 - b[0]) / (b[2] - b[0]) * W, 0, W))
    Y = lambda la: int(np.clip((b[3] - 6378137 * math.log(math.tan(math.pi / 4 + la * math.pi / 360))) / (b[3] - b[1]) * H, 0, H))
    out = im.copy()
    for lo0, lo1, la0, la1 in boxes:
        y0, y1, x0, x1 = Y(la1), Y(la0), X(lo0), X(lo1)
        if y1 - y0 < 4 or x1 - x0 < 4:
            continue
        sub = im[y0:y1, x0:x1]
        r, g, bl = sub[..., 0], sub[..., 1], sub[..., 2]
        s = sub.sum(-1)
        water = (bl > r + 20) & (bl >= g - 5)
        col = np.median(sub[water], axis=0)
        teal = ((bl >= g - 8) & ((bl > r + 8) | (s < 40))) | ((s < 200) & (r < 30) & (bl >= g - 15))  # water-ish or near black; islands are greener
        near = binary_dilation(water, iterations=reach)
        lake = binary_fill_holes(binary_closing(water | (teal & (s < 200)), iterations=max(3, reach // 3))) & near
        fix = lake & teal & (s < col.sum() - 18)
        fix = binary_dilation(fix, iterations=1) & lake & teal
        a = gaussian_filter(fix.astype(np.float32), 1.2)[..., None]
        out[y0:y1, x0:x1] = sub * (1 - a) + col * a
        print(f"{name} box {lo0}-{lo1}E: water {water.mean():.2f}, repainted {fix.mean():.3f}, colour {col.round()}")
    for lake in lakes:
        poly = lake.buffer(-0.012)
        lo0, la0, lo1, la1 = lake.bounds
        y0, y1, x0, x1 = Y(la1), Y(la0), X(lo0), X(lo1)
        if y1 - y0 < 4 or x1 - x0 < 4:
            continue
        mimg = Image.new("L", (x1 - x0, y1 - y0), 0)
        dr = ImageDraw.Draw(mimg)
        for p in getattr(poly, "geoms", [poly]):
            dr.polygon([(X(x) - x0, Y(y) - y0) for x, y in p.exterior.coords], fill=255)
        inside = np.asarray(mimg) > 0
        sub = out[y0:y1, x0:x1]
        r, g, bl = sub[..., 0], sub[..., 1], sub[..., 2]
        water = inside & (bl > r + 20) & (bl >= g - 5)
        col = np.median(sub[water], axis=0)
        fix = inside & (sub.sum(-1) < col.sum() - 18)
        a = (gaussian_filter(fix.astype(np.float32), 1.2) * inside)[..., None]
        out[y0:y1, x0:x1] = sub * (1 - a) + col * a
        print(f"{name} outline {lo0:.1f}-{lo1:.1f}E: repainted {fix.mean():.3f}, colour {col.round()}")
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(src, quality=90)
    print("->", src)


def main() -> None:
    plates = json.loads((ROOT / "src/russia/geo.json").read_text())["plates"]
    sf = shapefile.Reader(glob.glob(str(Path(sys.argv[1]) / "ne_10m_lakes" / "*.shp"))[0])
    lakes = [shape(s.__geo_interface__).buffer(0) for r, s in zip(sf.records(), sf.shapes()) if r["name"] in OUTLINED]
    for name, (boxes, reach) in PLATES.items():
        fix_plate(name, boxes, reach, plates, lakes)


if __name__ == "__main__":
    main()
