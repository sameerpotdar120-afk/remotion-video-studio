---
name: photoreal-match
description: Match a photoreal 3D reference video frame by frame in Blender (Cycles, CPU) - one hero still first, then walk outward through the shot, each frame reusing the last one's world. Use when the user sends a reference clip and wants our render to look the same, says "match the quality", "match every frame", "make it look like the reference", or continues the stitches (ref56) work.
---

# photoreal-match

Match a reference shot by measuring it, never by eye alone. One frame is made right first (the hero still); the rest
of the shot reuses its world and only moves what the story moves.

Code lives in `tools/3d/` (scene `scene_v2.py`, rig `rig.py`, post `post.py`, fits `fit_skin_tone.py`, maps
`skin_maps.py`), match tools in `tools/3d/match/`. The running record is `docs/refs/3d_ref56_log.md`: read it before
changing anything, add a row for every full render.

## Rules (the creator's)

- The repo is public. Never commit the reference video, its frames, renders, comparisons, or maps fitted from the
  reference (caches live in `out/`, gitignored). Code and notes only.
- Don't delete: new cache folder and new render name for every change (`out/3d_cache_<gen>`, `p<NNN>`, `f<TTT><x>`).
- No helper sessions. Don't stop while it is short of the reference; when you report, say plainly what still differs.
- A change is kept only if the full-frame score improves AND it looks closer at 2-3x. Log both.

## 1. Measure the shot

```bash
F=<clip.mp4>; D=<work>/refvid
ffmpeg -i $F -vf "fps=1,scale=216:384" $D/sec/s%02d.png        # contact sheet: phases, cuts, story beats
ffmpeg -ss <t> -i $F -frames:v 1 $D/ref_<t>.png                 # a reference frame
BASE_REF=<hero ref.png> python3 tools/3d/match/camsim.py $D/ref_<t>.png   # camera move hero -> t (CAM_SIM string)
```

Scene detection may find no cuts: a continuous move with a story (this clip: 0-2 s wide, 3-9 s close on the cut,
scissors snip at 5.6, 10-18 push in + inflammation, 19-24 healing tissue, 25-30 pull back to walking legs).

## 2. The loop (one frame)

1. Score: `python3 tools/3d/match/gridf.py ref.png ours.jpg` (mean CIEDE2000 over 60 px cells; sky/rest split).
   The colour grid is blind to blur. Also run `python3 tools/3d/match/sharpgrid.py ref.png ours.jpg --map`
   (per-cell fine/mid detail, |log ours/ref|, signed). Post blur is a post-only re-run (`post.py` on the raw
   `.png`, seconds): fit POST_DOF_K and the row knots there, never with a render. At 19 s POST_DOF_K 95 -> 30 took
   fine 0.46 -> 0.32, mid 0.56 -> 0.28, and the colour score fell too.
2. List the worst cells, zoom the region ref vs ours side by side at 2-3x. Name the difference in words.
3. Find its cause before fixing: switch layers off one at a time in crops (`run_crop2.sh` box renders, 4 min) until
   the difference goes away. Then change that layer only.
4. Full render (~15 min CPU), score, look. Keep or revert. Log the row.
5. When the colour error is spread out, run a tone round (coarse, then `TONE_FINE=1`) into a NEW cache copy.
   Rounds converge in 3-4 (0.009 gain on the last one: stop).

## 3. The next frame of the same shot

- World stays fixed (fitted to the hero frame). Only the camera moves: `CAM_SIM=<affine from camsim.py>`
  re-solves the camera so the cut's ends land where the reference moved them.
- Copy the hero cache to `out/3d_cache_f<TTT>` and rebuild the camera-bound maps there:
  `CAM_SIM=... python3 tools/3d/legmask.py out/3d_cache_f<TTT>/legmask.png` (post's far-blur mask and depth).
- The move is rarely a pure pan: fit the orbit too. `CAM_SIM=... python3 tools/3d/match/camorbit.py ref_t.png`
  sweeps CAM_DAZ / CAM_BETA with the cut's ends held and matches the leg outline to the frame's sky edge
  (7.0 s: a pan alone left the outline 40 px off and moving the wrong way; +4.5 deg orbit, 4.5 px rms).
  Sweep in 0.5 deg steps and with beta too, and score each edge on its own (`ORBIT_ROWS=450,...,1700`):
  once the leg fills the frame on one side, only the other edge carries the fit (9.0 s: 8 deg -> 5.7 px, 8.5 -> 3.8).
  Check the render's edges against the reference every frame; a small error grows with each frame if left.
- The focus moves with the camera. post.py's depth blur was fitted at the hero distance; once the shot pushes in,
  the cut fell out of focus (11.0 s: centre 4-6x softer than the reference). legmask now stores the camera distance
  and post scales the focus with it (11.0 s 2.10 -> 1.99 from a re-post). Check sharpness per frame
  (high-pass energy ratio per 120 px block): the side and bottom blur grow as the camera closes in (POST_DOF_K,
  bottom knots).
- Healing extent is measured, not guessed: `match/redprof.py` gives the red band's rows and width per row. At 11-14 s
  it is two lobes with a waist at the cut's middle, both growing each second (LEG_SWELL_Z / LEG_SWELL_ZW knots).
- Every fixed range in a helper breaks when the camera keeps moving: legmask marched rays from a fixed 0.40 m, the
  13.0 s camera sat at 0.377 m inside that, every ray read 0.40 and the whole frame came out blurred (now relative to
  the camera distance). When a frame suddenly scores much worse, check the helper outputs (depth range, masks) first.
- Compare the modelled area, not only its colour: `redprof.py` on ours and on the reference (13.0 s first pass: ours
  136k red px against 75k).
- The subject can change, not only the camera: at 10 s the stitched cut starts healing (gap closing, lips puffing),
  from 11 s red swollen lobes with a yellow halo. Model each stage as a dial on the world (`LEG_GAP_K`, `LEG_SWELL`,
  `INFLAM`), not as a tone map: the tone round would bake it into the skin and carry it into every later frame.
  Dials that reshape the surface go AFTER every camera solve (the swell moved the 10.0 s camera 2 cm before).
  Judge a dial on a crop against a crop with the dial off: crop renders skip passes and score higher than full ones.
- The sky changes per frame too: as the camera tilts, the deep blue at the top grows. `match/skyprof.py ref_t.png`
  prints the height profile as `BG_PROFILE` (it reproduces the hand-tuned hero sky within 3 levels; at 9.0 s the
  top read R 66 against the hero's 118, sky dE 5.79 -> 4.85 from a re-post alone). `frame.sh` sets it.
- Track the anchor points directly (template match around the cut's ends) to check the affine: a global ECC
  affine mixes parallax into its scale.
- Tone maps fitted on the hero frame carry that frame's occluders: under the removed scissors the fine map's
  shadow corrections showed as pink stains. Run a tone round on each new frame (into its own cache).
- **Anything placed from the hero frame's pixels must go through the hero camera** (`leg.cam_hero`): lights
  (`sun_travel(cam)` is camera-relative), the far leg, the flag card, tracked anchors. Otherwise they ride along
  with the moved camera: at 7.0 s the far knee stayed on screen where the reference shows open sky, and the
  light turned with the 4.5 deg orbit.
- Stains of the old occluder that tone rounds can't erase: `match/unstain.py` (both signs), then one tone round
  on the clean render to restore the real tone.
- Story state by env: `SCISSORS=0` (after the snip: scissors hidden, thread cut TAIL_MM past its last exit).
- Render, score against that frame's reference, then run the same loop. What a frame teaches goes back into the
  defaults so every later frame starts better.

## 4. Lessons that carry to any shot

- **Score is coarse.** 60 px cell means ignore texture. Check fine detail separately: sharpness per 120 px block
  (high-pass energy ours/ref at sigma 1 and 3), bump counts (`match/bumps.py`), grain on flat sky.
- **Defocus is regional.** The reference's softness follows depth AND frame position; fit post DOF knots per side
  until the sharpness ratio is ~1.0 everywhere.
- **Video grain is mostly chroma** (4:2:0). Add luma + half-size chroma noise, faded near 0 and 1 (clipped sky
  otherwise darkens and the score drops).
- **Masks leak.** A test meant for one thing (dark-green = wound) silently removed a whole region (shaded skin) from
  the tone fit. When a region never improves, check it is in the fit's mask at all.
- **Baked texture terms show as artefacts.** Horizontal streaks were a baked flake term in the albedo; found only by
  switching layers off until it went away (`SM_FLK_K` now scales it).
- **Mean shifts cost more than they look.** A tint that moves the whole leg by 0.2 L costs 0.06 on the grid; make
  added detail mean-neutral or follow it with a tone round.
- **Cleaning the fine tone map always hurt** (it holds real shadow detail). Don't.
- **Shadow edge width** is set by key-lamp size x occluder height; check it with an edge-width trace, not by eye.
- **Raised features need geometry, not maps.** Scabs traced into a colour mask rendered as flat olive patches;
  `SCABS` (bodies draped on the real mesh by ray-casting camera pixels) fixed it in one round.
- **Hue that no lamp fixes is a post job.** A lobe too saturated-red under every light test: `POST_REDLIFT`
  (lift G and B only where R-G is large) took 0.15-0.3 off at once. Re-post earlier frames with it (19 s 5.300 -> 5.141).
- **Colour that changes along a surface: probe the attribute first.** `PROBE_ATTR` + `NORENDER=1` maps a mesh
  attribute (e.g. `cutz`) to frame rows, then `FILL_COL2`/`FILL_COL_Z` blends by it. Use the per-row sampled
  reference colour to set the knots.
- **Find the rows that got worse.** Per-cell dE difference maps (new vs previous best) show where a change helps and
  where it costs; fix the cost with a local knob, not by undoing the change.
- **Refit post DOF on the saved raw render** (`post.py` with the run's env and its steel/thread masks: seconds, exact
  score). Do it before every new render; it is free and carried 0.01-0.05 each time.
- **Watchers**: always `run_in_background` with a 2 h timeout; a foreground wait gets killed at 30 min.

## 5. Report

Every stop: the score table, a side-by-side at 2x of the worst region, and in plain words what still differs.

- Measure features before changing geometry dials (match/featprof.py: red lobe edges per row, thread thickness and
  colour, yellow area). At 15 s three eye-judged changes in a row made the wound worse (crop 7.41 -> 7.82 -> 8.06):
  the thread "looked thin" but measured 21 px against 18, and the lobes "looked wide" but the narrowed ones missed the
  reference's edges by more. Judge the first pass by wound-crop score and featprof, not by the full-frame score,
  which the tone rounds will move anyway.
- Camera for push-ins: when the anchors fail, chain SIFT similarities between reference frames 0.5 s apart
  (estimateAffinePartial2D + RANSAC) from the last fitted frame; check one step against a known fit.
- Launcher scripts: write env values with printf %q. An unquoted ';' (BG_PROFILE) silently drops every later dial.
- Stitch-anchored camera (match/camstitch.py): fit when 7+ stitches are visible, then iterate once (the per-stitch
  offset is taken from our render, so a big camera change needs a second fit). With 6 or fewer it is poorly held:
  at 18 s it raised the tilt 6 deg, exposed the leg's edge and the frame went 5.5 -> 7.4. Check the frame's edge
  columns after any camera change, not only the stitch error.
- Close-up healing stages, in order: inflamed lobes (LEG_SWELL + INFLAM, sized by featprof's red area), the gap's right
  wall as yellow fat (WALL_FAT, 15 s), then a yellow layer filling the gap (LEG_FILL ~1, FILL_COL, 17 s on).
  Debug thread oddities with DEBUG_THREAD (a dry run that dumps the path, its skin distance and pixels, no render).
- When something looks wrong and you are not sure which layer draws it, do not guess with full renders. Render one
  crop (BORDER=x0,y0,x1,y1, full resolution) with the suspect layers' colours set loud (e.g. VEIN_COL=0,1,0,
  FILL_COL=0,0,1, FILL_EMIT=0): a minute or two, and it names the culprit. At 19 s three full renders chased a
  saw-tooth on the fill's edge (tone maps, fill relief) that one green crop showed was the traced clot map.
- Traced feature maps (match/veinmap.py) pick up shadows and cracks too: keep compact blobs only and look at the kept
  boxes over the reference before raising them.
