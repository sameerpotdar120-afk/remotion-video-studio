"""Side-by-side of the reference and a front render (same crop), plus an outline overlay."""
import sys
from PIL import Image, ImageChops
ref, ren, out, y0, y1 = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
s = 2
R = Image.open(ref).convert('RGB').resize((350 * s, 1024 * s), Image.LANCZOS).crop((0, y0 * s, 350 * s, y1 * s))
Q = Image.open(ren).convert('RGB')
if Q.size[1] != R.size[1]:
    Q = Q.resize((R.size[0], R.size[1]), Image.LANCZOS)
blend = Image.blend(R, Q, 0.5)
W = Image.new('RGB', (R.size[0] * 3, R.size[1]))
W.paste(R, (0, 0)); W.paste(Q, (R.size[0], 0)); W.paste(blend, (R.size[0] * 2, 0))
W.save(out)
