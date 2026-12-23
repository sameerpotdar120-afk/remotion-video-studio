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

## 6. Lessons from 22-28 s (stitches shot, pulling back to a wide)

- **Never reuse a tag** (frame3.sh refuses). After a container restart, check what survived and relaunch the missing
  rounds under NEW tags (round.sh <ref> <prev> <src_cache> <new_cache> <name> ENV...).
- **Score crops after post** (crop render, then the same post.py as the full frame), never raw: raw crop scores
  rank dials differently. Split full-frame scores by region (left / lobe / right columns) to see what a change moved.
- **Prefer local albedo over global light.** A colour wrong in one place (a strand, a fill) is fixed on that
  material; changing a lamp moves every cell.
- **Thin dark features**: `VEINMAP_ORANGE` thresholds per frame trace them; the traced map lives in skin coordinates
  (LEG_VEIN), so one trace carries to the next frames. `VEIN_SSS=0` keeps them dark red (subsurface turned them tan).
  Height maps stair-step above ~1 mm; STRANDS (bevelled tubes cast onto the skin) give the shape but lost to the map.
- **Big camera moves**: check with legmask.py's left/right edges per row (the real pipeline), not camorbit.py
  (it gave the wrong orbit sign at 26 s). Close-up skin maps smear in a wide shot: build whole-leg maps
  (SM_TEXEL / SM_TH0 / SM_U_SPAN / SM_V0 / SM_V_SPAN) into a new cache before the first wide frame.
- **The story changes the world**: NO_THREAD=1 once healed, SOCK for the ankle sock, LEG_LOW_K to widen the leg
  below the calf when the wide shot shows it (measure with legmask rows first).
- **Clothes are geometry first.** At 28 s the shorts went 8.05 -> 5.50 from shape alone: SH_TILT (hem plane),
  SH_F_DIR (flare on one side only: a round flare skirted out over the sky), SH_F_POW 0 (straight tube, no cone),
  the far leg moved into view (OL_K_DX, OL_SH_END). Then texture: SH_TEX creases (scale 15, 6 mm, darkness 0.7).
  Measure the hem as the lowest cloth pixel per column on both images before tilting it.
- **A flat untextured surface reads as blur.** The shorts "looked out of focus"; raw contrast there was 0.59 against
  2.9 on the calf. Post blur dials did nothing: it needed texture.
- **Post settings fitted on one frame can wreck another.** VIG_RGB_BOT (bottom-edge blue cut) and BG_RIM_L turned the
  28 s sock grey; `match/postsweep.sh <tag> <t> "name:K=V|K=V"` re-posts a saved raw render in seconds (5.933 ->
  5.794). Run it on every new best. The skin-fitted grade also greys blues: give a blue object a brighter, bluer
  albedo worked back through the grade (gain, power per channel) instead of changing the grade.
- **Env files are one line.** `grep -v` on them drops everything: split on spaces first (postsweep.sh does).
- **Run at most ~6 crops at once**: eleven together lost two silently (no traceback, the watcher waited 2 h).

## 7. Lessons from 30 s (the full-body wide: both legs, shorts, sneakers)

- **Make a cell map before choosing what to fix.** Lab dE per 90x160 px cell between the reference and the
  posted frame shows where the error lives; at 30 s the leg itself was 1-9 while the shorts, the far leg and the
  shoes were 15-58. Fix the worst cells first.
- **When the clothes refuse to fit, check the body under them.** Narrowing the shorts made the score much worse
  (15 -> 20-24): the thigh under them was in the wrong place. The reference's knee is bent; `LEG_BEND=z0,kx,ky`
  leans the leg axis above z0 (in the camera's screen-right direction), and it cut the shorts crop 15.3 -> 9.8 and
  the full frame 9.09 -> 6.78. Work out screen right from the CAMDUMP r vector.
- **Whites need light, not just albedo.** Under the skin-fitted grade a 0.8 white rendered (182,163,157) against the
  reference's (253,252,249). A bluer albedo (0.9,1,1) plus a small self-glow (`SHOE_EMIT` ~1.2) got it there
  (shoe crop 10.4 -> 8.3). Measure a lit patch in both before guessing.
- **A copied far limb needs its own pose and light.** The far leg (FARLEG) is fitted to the shin line by least
  squares; then the foot needs its own flex (`FARSHOE=rx,ry,rz[,dx,dy,dz]`) because the stride tilt also tips
  the shoe, and its own light (`FARLEG_FILL`, a sun light-linked to the far leg only), because the rig's lights aim
  at the near leg. The copy also carries the near leg's wound: fine while the far layer is blurred.
- **Fitted maps remember old framing.** The tone maps (skin_ery*) were fitted where the reference showed shorts;
  raising the hem bared a red line and a yellow streak. `SKIN_ERY_ZMAX=z0,z1` fades them out above a height.
- **The score can prefer blur while the shapes are wrong.** Sharpening the far layer scored worse every time;
  fix the far shapes first, then revisit the blur.
- **Tone rounds b/c barely move a frame whose errors are geometry** (u247-u249: under 0.03). Put the time into
  crops of the worst cells instead, and launch the next full frame as soon as a crop win is found.

## 8. Lessons from 0.5-4.5 s (walking back from the hero to the start of the shot)
- **Check the camsim scale by eye.** The ECC affine against the hero framed 2.5 s and 3.5 s ~12% too close (the
  wound and leg came out longer than the reference's). Scaling the affine by 0.89 about (540, 900) took 2.5 s from
  8.98 to 7.01 and 3.5 s from 5.62 to 4.31. Measure the wound's top and bottom rows in both before the full frame.
- **Chain the camera when the jump is big.** Against the hero, 1.5 s and 0.5 s fit at cc 0.64-0.68 (garbage).
  Fitting 2.5 -> 1.5 -> 0.5 neighbour to neighbour (cc 0.93, 0.95) and composing the affines worked.
- **CAM_DAZ is an azimuth, not a distance.** Turning it does not zoom.
- **Stitching in progress: cut the finished thread, don't rebuild it.** `SUT_KEEP=N` keeps the top N stitches of
  the simulated path (walk the holes in path order: a nearest-point search can land on the stub and cut the whole
  loop), and `THREAD_LEAD=cx,cy,ex,ey,dz` adds the free thread as its own curve from the first stitch's left hole,
  pushed out of the skin toward the camera so it lies over the leg.
- **Wide shots need maps for the whole leg.** Maps built for a close-up (z 0.19-0.44) clamp into vertical streaks
  below their edge and their fitted tone maps leave a band at it. Start a wide frame from whole-leg maps
  (`3d_cache_wide1`: texel 0.12 mm, z 0-0.6, all round) and let the tone rounds fit them (1.5 s crop 6.00 -> 5.84,
  full frame 7.37). `SKIN_ERY_ZMIN=z0,z1` fades old tone maps in from below when you must keep them.
- **A limb fitted at one moment doesn't carry to another.** The 30 s far leg, shorts and shoe placed at 0.5 s scored
  much worse (9.8 -> 13.4): the stride had changed. Reuse colours (light shorts helped, 13.06 -> 11.32), refit poses.
- **The early wound is open.** Before the stitches pull it shut the reference's gap is wider and brighter red; a
  wider gap in our render read dark magenta and scored worse, so match its colour and lighting, not only its width.
- **Material knobs must not move the camera.** `CAM_SIM` re-solves the camera from the leg outline; once the solve
  read the wound gap, so `WOUND_W=.0035` shifted the leg 21 px and scored worse (3.53 -> 4.20). rig.py now solves at
  the default width and rebuilds. If a "material only" change moves an outline, check the camera first.
- **Measure the framing on every frame, not by eye.** `python3 tools/3d/match/legedge.py ref.png render.jpg` gives
  the near leg's width ratio and centre shift. camsim left the wide frames 3-7% narrow (0.5 s 1.06, 1.5 s 1.069,
  3.5 s ~1.035). Scaling the camera affine (A' = sA, t' = s t + (1-s) c + (dx, 0)) gave the biggest single gains of
  the early frames: 0.5 s 9.14 -> 8.64, 1.5 s 6.38 -> 5.47. Remap THREAD_LEAD pixels by the same transform.
- **Carry the frame's azimuth.** frame3 takes CAM_DAZ as its 2nd argument and launch scripts drop it from the env
  file, so a copied command with `0` silently turned 4.5 s by 1.5 deg (14 px off, 2.12 -> 2.86). Read CAM_DAZ from
  the source frame's .env before launching, and run legedge on every result.

## 9. Lessons from carrying one fix across many frames
- **Measure the outline before materials.** At 0.5 s the biggest single gain was the shorts' hem and the sky in the
  top-left corner (hem row per column, outline x per row), not any skin or wound knob.
- **A camera move drags everything placed from it.** The far leg, lights, shoe and shorts are fitted to a frame's
  camera. Moving the camera to put one feature right (the 0.5 s wound) lost far more than it gained (4.6 -> 7.3+).
- **The orbited camera changes world directions.** A direction that suits one frame (SHOE dir) can point the
  object behind the leg after the camera has swung round. Re-derive it per frame.
- **A crop must cover everything the change touches.** A lip change scored well on a mid-wound crop at 22 s but
  lost in the full frame, at the wound's ends outside the crop. Crop the whole length (e.g. x 300-1000, full height).
- **Re-test a winning change on each neighbour; don't assume it carries.** Lips smoothed and less glossy won at 20,
  23, 23.5, 24 s and lost at 21, 21.5, 22, 22.5 s. A new wound look won at 0.5, 1.5, 2.5 s and not at 3.5 s.
- **When something is misplaced, score its look with an aligned metric.** The cell grid rewards shrinking a
  misplaced feature (a thinner wound = less wrong area). `tools/3d/match/woundalign.py` centres each row on each
  image's own wound and compares Lab profiles; it showed the sky sheen greying the wound, which the grid hid.
- **Base every test on the true best tag.** Extra tone rounds (d, e) carry the same settings under a new tag; a test
  from the "c" round started 0.06 behind and could never win.
- **Tone rounds saturate.** After a, b, c the next two rounds gave ~0.01 each. Stop there and look for a structural
  difference instead.
- **Watch memory.** Each Blender crop needs ~2.5 GB (more for full-height crops). 8 at once, or 6 full-height, got
  OOM-killed with no error in the log: a waiter that only looks for "Blender quit" then waits forever. Also stop
  waiting when no Blender process is left.
