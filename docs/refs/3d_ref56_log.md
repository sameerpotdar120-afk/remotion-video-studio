# ref56 photoreal match: round log (continued from the Dec 13 handoff)

Grid = mean CIEDE2000 over 576 cells of 60 px (`fit/allgrid.py`). Start: p98 1.273 (reproduced here: 1.274, camera
solve identical, `CAM dist 0.4881 top [560.3 429.4] bot [ 575.6 1419.4]`).

| render | grid | what changed | kept |
|---|---|---|---|
| p98 | 1.274 | baseline from the handoff (cache v12l) | - |
| s0-s6t (crops) | - | bow A 0.008/0.005/0.006, tipA 6 mm, fine map cleaned (v12n) | no |
| p100 | 1.361 | bow A 0.004, cache v12n (fine map cleaned round shadows), before any tone round | step |
| p101 | 1.406 | + KEY_ANGLE 1.0: sharper scissor shadows, but costs ~34 cell-dE away from the scissors | no |
| p102 | 1.299 | tone round 1 from p100 (v12o) | step |
| p103 | 1.308 | far knee: OL_SH_END 310, knee top 300, own colour, no slope: a pink column down the edge | no |
| p104 | 1.270 | tone round 2 (v12p) + knee slope 0.35 from y 330 | step |
| p105 | 1.252 | tone round 3 (v12q) + knee slope 0.25 from y 370 | yes |
| p105 + post rim | **1.094** | sky rim beside the leg in post (BG_RIM_R / BG_RIM_L), sky cells 1.97 -> 1.38 | yes (defaults) |

## Findings

- **Under the pivot.** At 2x with contrast, the reference's lit patch right of the dark stroke is open skin running
  down to the frame's bottom, not ring A's hole. The stroke is shank B's shadow and runs into ring B's capsule; ring A
  casts no visible shadow. Bow 0.004 hides ring A's shadow under shank B. Still different: the reference's stroke is
  ~50 px wide and steeper than ours (~25-40 px), the small lit notch at (655-690, 1565-1595), the dark band under
  blade A at x 720-860, and edge sharpness (reference ~5 px, ours 15-20 px on the far side of each shadow; the raw
  render is as soft, so it is the light or geometry, not post; KEY_ANGLE 0.5 sharpens it; SSS_W 0 changes nothing).
- **The cheap shadow model** (`shadow_fit.predict`) does not match our own render in the pivot box (IoU 0.16), so
  its grid over pivot/tipA/bow is not trustworthy there.
- **Sky beside the leg.** The reference's sky darkens and saturates right beside the leg: right edge 3 px out
  ~(90-112, 124-149, 189-218) and 10 px out ~(111-140, 152-196, 247-255) against (150,212,255) further out; the left
  edge has a narrow lavender fringe. Ours went skin -> pale grey-blue -> flat sky. A distance-from-edge multiplier on
  the sky in post fixed most of it (fitted by post-only runs, ~30 s each, no re-render).
- Cache generations: v12n (fine map cleaned round shadows, from p98), v12o/v12p/v12q (tone rounds from p100, p102,
  p104). Render with SKIN_MAPS=out/3d_cache_v12q SKIN_PIG=3.2; everything else is a default now.
