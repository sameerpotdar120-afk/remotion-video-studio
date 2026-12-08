"""Flat icons cut from the creator's GPT images (for the number punches): the E01 war elephant as a solid silhouette.

    python3 -I tools/alexander/icons.py      (public/alexander/cut/c/E01.png -> public/alexander/cut/icon_elephant_{white,gold}.png)
"""
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
CUT = ROOT / "public" / "alexander" / "cut"
a = Image.open(CUT / "c" / "E01.png").getchannel("A").point(lambda v: 255 if v > 110 else 0).filter(ImageFilter.MedianFilter(5))
h = 180
a = a.resize((round(a.width * h / a.height), h), Image.LANCZOS)
for name, col in (("white", (244, 245, 246)), ("gold", (232, 180, 58))):
    im = Image.new("RGBA", a.size, col + (0,))
    im.putalpha(a)
    im.save(CUT / f"icon_elephant_{name}.png")
print("icon", a.size)
