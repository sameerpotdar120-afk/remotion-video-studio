"""Crop the GPT cut-outs to their content and record each one's size, for placing cards and layers in code.

    python3 -I tools/alexander/cutmeta.py      (public/alexander/cut/*.png -> public/alexander/cut/c/*.png, src/alexander/cutmeta.json)
"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "public" / "alexander" / "cut"
OUT = SRC / "c"
META = ROOT / "src" / "alexander" / "cutmeta.json"
OUT.mkdir(exist_ok=True)
meta = json.loads(META.read_text()) if META.exists() else {}
for p in sorted(SRC.glob("*.png")):
    o = OUT / p.name
    if p.stem in meta and o.exists() and o.stat().st_mtime >= p.stat().st_mtime:
        continue
    im = Image.open(p).convert("RGBA")
    bb = im.split()[-1].point(lambda v: 255 if v > 8 else 0).getbbox() or (0, 0, im.width, im.height)
    c = im.crop(bb)
    c.save(o, optimize=False, compress_level=3)
    meta[p.stem] = [c.width, c.height]
    print(p.stem, c.size, flush=True)
META.write_text(json.dumps(meta, indent=0, sort_keys=True))
