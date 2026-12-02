"""Cut out the creator's GPT layers (plain grey backdrops) and upscale them for the 4K 2.5D shots.

    python3 -I tools/russia/cutout.py <out_dir> <scale> <in.png> [<in.png> ...] [--bg NAME ...]

Matte: rembg's isnet-general-use model (the grey backdrop sits too close to a grey coat or a grey horse for a colour
key), alpha-matted for soft edges (manes, tails, flags, grass). Images listed after --bg are full scenes: upscaled only.
Upscale: Lanczos to <scale>x, then a light unsharp mask; written as PNG (cut-outs) or high-quality JPG (scenes).
"""
import sys
from pathlib import Path

from PIL import Image, ImageFilter

out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
scale = float(sys.argv[2])
args = sys.argv[3:]
bg = set()
if "--bg" in args:
    i = args.index("--bg"); bg = set(args[i + 1:]); args = args[:i]

sess = None
for f in list(args) + list(bg):
    p = Path(f)
    im = Image.open(p).convert("RGB")
    W, H = round(im.width * scale), round(im.height * scale)
    if f in bg:
        big = im.resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2.0, percent=60, threshold=2))
        big.save(out / f"{p.stem}.jpg", quality=93)
        print(p.stem, "scene", big.size)
        continue
    if sess is None:
        from rembg import new_session
        sess = new_session("isnet-general-use")
    from rembg import remove
    cut = remove(im, session=sess, alpha_matting=True, alpha_matting_foreground_threshold=235,
                 alpha_matting_background_threshold=15, alpha_matting_erode_size=8)
    big = cut.resize((W, H), Image.LANCZOS)
    rgb = big.convert("RGB").filter(ImageFilter.UnsharpMask(radius=2.0, percent=60, threshold=2))
    big = Image.merge("RGBA", (*rgb.split(), big.getchannel("A")))
    bbox = big.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    big.save(out / f"{p.stem}.png", optimize=True)
    print(p.stem, "cut-out", big.size, "content bbox", bbox)
