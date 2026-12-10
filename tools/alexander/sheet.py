"""Contact sheet of check stills: python3 -I tools/alexander/sheet.py <dir> <out.jpg> [cols]"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

d, out = Path(sys.argv[1]), sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3
fs = sorted(d.glob("v*.png"))
tw, th = 640, 360
S = Image.new("RGB", (cols * tw, ((len(fs) + cols - 1) // cols) * (th + 22)), "white")
dr = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    x, y = (i % cols) * tw, (i // cols) * (th + 22)
    S.paste(Image.open(f).convert("RGB").resize((tw, th)), (x, y + 22))
    dr.text((x + 4, y + 4), f.stem, fill="black")
S.save(out, quality=86)
