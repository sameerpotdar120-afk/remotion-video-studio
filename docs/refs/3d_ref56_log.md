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
| p106 | **1.082** | tone round with the clean-skin thresholds lowered (SKIN_RB_MIN 6, SKIN_L_MIN 15; cache v12r) | yes |

- **Dark skin.** Binned by the reference's lightness, its darkest skin looked deeper and warmer than ours (L < 30:
  (35,14,8) vs (45,25,24)), but binned by OUR value the mapping is identity within 1-3 levels (except red +8 at
  35-56): the difference is where the dark pixels are, not a tone curve. A shadow LUT in post made the grid worse
  (1.082 -> 1.118-1.142) and was removed. The top-right patch under the shorts (x 840-960, y 60-180) did not move with
  the wider tone fit: those leg points likely sit outside the texture's UV range at the top of the calf.

## Dec 14, later rounds

| Render | Grid dE | Change | Kept |
|---|---|---|---|
| p107 | 1.140 | feathered flag (FLAG_FEATHER, nested inset layers) + KEY_ANGLE 0.7 | no |
| p108 | 1.134 | as p107, other feather width | no |
| p109 | 1.092 | KEY_ANGLE 0.7 + FLAG_D 0.28 (flag farther off the skin), cache v12r: crisper scissor edges, pivot 2.43 / rest 0.948 | tie with p106 |
| p110 | 1.156 | fine_clean + tone rounds from p109 (v12t) | no |
| p111 | 1.105 | tone rounds from p109, no clean (v12u) | no |

- Cleaning the fine tone map hurts every time (p95, p110): the fine map is holding real shadow detail.
- **Bump density.** Small bright bumps (3-25 px, 10 % over a 15 px median) are 3-4x denser in the reference at
  x 240-600, y 1320-1920. Added a sparse papule layer: `papules.py` builds `skin_paph.png` (jittered 3 mm lattice,
  lognormal radius 0.18 mm, 80-200 um), `fit_skin_tone.py --only=papule` fits a per-texel zone `skin_papz.png` from the
  density ratio; `PAP2_K` scales it. Off unless the cache holds `skin_paph.png`.
- **Ring B capsule.** The reference's shank-B shadow ends in a rounded capsule closing at y ~1915 (x 558-566);
  ours runs off the frame. The cheap model's best ring-B twist/tilt is the current twist with SC_TILT_B +1e-5
  (IoU 0.47 -> 0.51), being tested in crops.

| Render | Grid dE | Change | Kept |
|---|---|---|---|
| p112-p116 | 1.10-1.15 | papule layer with a pale cap tint (PAP2_W), uniform, zone-fitted, mean-neutral (PAP2_M) | no |
| d_new (post only) | 1.086 | left DOF 900:0.80 1200:0.90, grain 0.6,1.5 | yes (defaults) |
| p117 | 1.012 | tone round with SKIN_CUT_XMAX 760 (cache v13a) | yes |
| p118 | **0.981** | second round (v13b) | yes |

- **Papules.** Ring-B tilt (SC_TILT_B) made the pivot worse in crops (3.05 -> 3.22-4.01). Bump height alone never
  makes the reference's pinpoints; a pale cap tint does (count 160 -> 291-310 vs the reference's 339) but reads as
  white milia on the defocused left, and every full frame scored worse. Left off (PAP2_W 0).
- **Focus.** Fine contrast ours/reference per 120 px block: ours 1.3-1.7x too sharp at x 120-480, y 840-1320 (the
  reference is defocused there); the left DOF knots now match it (0.97-0.99).
- **Grain.** The reference's flat sky has hp noise B 0.94 G 0.56 R 0.78 levels, mostly chroma (4:2:0); ours had
  0.4-0.65. Seeded luma + half-size chroma noise in post, faded near 0 and 1 (clipped blue sky otherwise darkens).
- **Top-right shade.** The fit's cut test (G < 45, dilated 25 px) also removed the dark shaded skin under the shorts,
  so it was never fitted (both maps held 1.0 there). With the cut test limited to x < 760 the patch is fitted:
  cells (2,14) 7.8 -> 5.5, (1,14) 7.0 -> 3.9.
| p119 | 0.972 | third tone round (v13c) | yes |
| p120 | 0.974 | skin base rebuilt with SM_FLK_K 0.3 (v13d): the baked pale dashes were the horizontal streaks | yes (look) |
| p121 | **0.966** | tone round on v13d (v13e) | **current best** |
| p122 | 0.977 | KEY_ANGLE 0.7 + FLAG_D 0.28 on v13e: pivot box 1.79 -> 1.85 | no |

- **Streaks.** Switching layers off in crops (flake, crumb, detail, fine tone, iso, all relief) left the streaks:
  they were in the base albedo, the baked `flake` term of skin_maps.py. Rebuilt with the handoff recipe plus
  `SM_FLK_K=0.3` into a side folder (pigment, crease, roughness, follicles came out byte-identical), copied albedo
  (as raw) and height into v13d, and re-matched the broad tone to v13c's albedo (downsampled 8x, blurred 115/8).
- **Still different at ref56 (0.966):** ring B is a thicker, rounder band in the reference; its shadow is a crisp
  bar into a narrow filled capsule (ours a broad soft blob, with a greenish core and an orange rim in places);
  edge width 6-12 px vs our 20-50; the wall/sky boundary at the far right (x 1020, y 360-420).
- Render ref56 now: `SKIN_MAPS=out/3d_cache_v13e SKIN_PIG=3.2`, everything else default.

## Next frames of the shot (Dec 14): 7.0 s

The clip is one continuous 31 s move (no cuts): 0-2 s wide, 3-9 s close on the cut with the snip at 5.6, 10-18 push
in + inflammation, 19-24 healing tissue, 25-30 pull back to walking legs. Walk outward from ref56: 7.0 s first.

| Render | Grid dE (vs 7.0 s) | Change |
|---|---|---|
| f070a | 5.74 | CAM_SIM from a global ECC affine, SCISSORS=0 (pan only: the outline 40 px off, moving the wrong way) |
| f070b | 2.48 | + orbit CAM_DAZ 4.5 (match/camorbit.py, outline 4.5 px rms) |
| f070c-d | 1.86, 1.63 | tone rounds; tail trimmed from the last hole; pink stain of ring B's old shadow corrections |
| f070e-g | 1.75-1.85, 1.67 | unstain.py (both signs) + a round: stain gone |
| f070i | 2.22 | lights and the far leg through the hero camera (sky 4.07 -> 2.43: no far knee where the reference shows sky) |
| f070l-n | 2.67-2.18 | restart from the hero maps (world-fixed lighting) + unstain + round; a 40 % dark block at the top remained |
| f070p-s | 2.46 -> **1.57** | the flag's offset and the kick directions also from the hero camera (the card was pushed toward a lamp derived from the moved camera) + three rounds |

Camera orbit per frame (outline fit): 7.0 s +4.5 deg, 8.0 s +6, 9.0 s +8 (2.6-2.9 px rms); at 10.0 s the leg fills the
frame width, no outline to fit (trend ~ +10).

## 8.0 s (fit3/frame.sh 8.0 6 3d_cache_f071g f080)

Starts from 7.0 s's final cache; CAM_SIM from match/anchors.py (similarity), CAM_DAZ 6. legmask with the new camera,
then two tone rounds.

| Render | Grid dE (vs 8.0 s) | sky | rest |
|---|---|---|---|
| f080a | 2.462 | 3.54 | 2.356 |
| f080b | 2.182 | 3.53 | 2.048 |
| f080c | **1.965** | 3.46 | 1.816 |

Reused the 7.0 s world with no new fixes: one frame.sh run reached 1.97 (7.0 s needed 18 renders to reach 1.57).
Still different: ours slightly darker and more saturated on the right third; sky edge on the left.

## 9.0 s (from 8.0 s's cache, CAM_DAZ 8 then 8.5)

| Render | Grid dE (vs 9.0 s) | sky | rest | Change |
|---|---|---|---|---|
| f090a | 2.845 | 5.79 | 2.484 | frame.sh first render |
| f090b | 2.501 | 5.64 | 2.115 | tone round |
| f090c | 2.271 | 5.64 | 1.857 | tone round |
| f090d | **1.858** | 2.46 | 1.783 | measured sky (match/skyprof.py), back-left hem raised, orbit 8.5 + legmask rebuilt, tone round |

- The sky is not one profile for the whole shot: at 9.0 s the top is deep blue (R 66 against the hero's 118).
  Re-posting with the measured profile alone took the sky from 5.79 to 4.85.
- The rest of the sky error was the shorts' back-left hem, never visible in the hero frame, showing as a black patch in
  the top-left corner where the reference has sky. SH_PRINT lists the on-screen hem points; raised dth -150..-100 by 5 cm
  (now the default).
- The leg's left edge drifted outward each frame (7.0 s -4..-10 px, 9.0 s -5..-14): camorbit scored only rows where
  both edges were in frame. Now each edge counts on its own; 8.5 deg fits 3.8 px against 8's 5.7.
- 10.0 s pre-fit: CAM_DAZ 11.5, CAM_BETA 10 (2.4 px, left edge only).

## 10.0 s and the healing stages (Dec 15)

From 9.0 s's cache (f090d), CAM_DAZ 11.5, CAM_BETA 10, measured sky. f100a 3.081 (sky 1.37, rest 3.28), f100b 2.443.
The rest is the cut: from 9.5 to 10 s the reference closes the gap (25 -> ~10 px) and puffs both lips into rounded
ridges that hide the thread crossings; from 11 s the lips are glossy red lobes (median sRGB ~(200,102,97), 80-100 px
across, 130-166 px by 14 s) with a thin yellow-orange halo, pinched at each stitch.

New world dials (off by default): LEG_GAP_K (gap width scale), LEG_SWELL='amp,width,offset,lobe' (m), INFLAM (0..1,
colours the swell mask; INFLAM_COL, INFLAM_HALO, INFLAM_CORE, INFLAM_HB). Crop tests at 10.0 s (cut area, 30 px cells,
against a crop with the dials off, 6.15): swell 0.4 mm 5.67, 0.9 mm x 2 mm 5.49, 1.6 mm x 1.3 mm 5.97 (too deep a fold).
11.0 s camera: anchors scale 1.10 (the push-in starts), orbit 14.5, beta 7 (2.3 px).

10.0 s passes: f100c 2.317, f100d **2.095** (LEG_GAP_K 0.4, LEG_SWELL 0.0009,0.0020,0.0010,0.3, legmask rebuilt).

### 11.0 s crop tests (cut area x 420-780, y 500-1300, 30 px cells)

| Crop | dE | Change |
|---|---|---|
| c110i1 | 7.36 | swell 1.4 mm x 2.8 mm, lobe 0.5, gap 0.3, INFLAM 1 (colour 0.58,0.13,0.12): pinker than the reference |
| c110i2 | **6.21** | colour 0.61,0.10,0.076 (red median 183,98,83 against 191,97,80), swell 1.8 mm, pigment dots / relief / roughness faded on the swell |
| c110i3 | 6.36 | SUT_TIGHT 0.8 + THREAD_R 0.45 mm: loops straight and tight like the reference's, cells about even |

The thread thickens through the shot: 6.4 px at 5.6 s, 10 px at 11 s (the push-in alone gives ~7).
Tone rounds from 11 s on use SKIN_INFLAM_RG=75 so the modelled red stays out of the skin maps.

## 11.0 s (from 10.0 s's cache, CAM_DAZ 14.5, CAM_BETA 7, anchors scale 1.10)

| Render | Grid dE | Change |
|---|---|---|
| f110a-c | 2.507, 2.227, 2.071 | swell + INFLAM (one band the cut's length), tight thicker thread, two tone rounds |
| f110d | 2.098 | LEG_SWELL_Z / _ZW: two lobes with a waist (match/redprof.py), halo 0.3: gap nearly hidden at GAP_K 0.3 |
| f110d re-post | 1.992 | focus following the camera (0.451 m against the hero's 0.488): the cut was 4-6x too soft |
| f110e | **1.903** | GAP_K 0.5, wider lobes, deeper red, POST_DOF_K 95 and a blurrier bottom |

Still different: white thread crossings show in the gap (the reference hides them); the reference's lobes are glossier
and hug the gap more tightly.
12.0 s: anchors scale 1.20, orbit 18, beta 7 (4.0 px); same swell profile, 10 % stronger.

### 11.0 s thread vs swelling (crops at f110e settings, baseline 5.908)

The loops seemed to stop at the gap. They did not: the simulation reaches every right hole (loop ends within 2-3 px
of the hole's projection). Our right lobe ran ~40 px past the holes, where the reference's ends at them, so the loops
looked cut. SUT_TIGHT 0.8 -> 0.4: 5.815; SUT_DRAPE (loops lifted out of the swell): 5.791, no visible change;
LEG_SWELL_R 0.55 (right lobe narrower): 5.771, loops now reach the lobe's edge. Swell moved inward (1.6 mm wide, offset
0.3 mm): 6.058, red too thin.

## 12.0 s (from f110e, CAM_DAZ 18, CAM_BETA 7, anchors scale 1.20)

f120a 2.384, f120b 2.052, f120c **1.927**; f120d 2.010 with LEG_SWELL_R 0.55 + SUT_TIGHT 0.4: at 12 s the reference's
right lobe is as wide and red as the left, so narrowing it removed red the reference has (cut box 2.71 -> 3.08), and
a greenish patch showed at the lower right. 12.0 s final: f120c.

13.0 s: the bottom anchor tracked badly (cc 0.49, moving up against the push-in), so the bottom end comes from the
trend (y 1463 -> 1497 -> 1545 -> ~1600); scale 1.33, orbit 19, beta 4 (2.5 px). Lower lobe 150-220 px wide, peak
lower on the cut: LEG_SWELL 2.2 mm x 4.0 mm, knots moved down.

## 13.0 s and 14.0 s

13.0 s: f130a 3.309 was blurred all over: legmask marched rays from a fixed 0.40 m and the camera had pushed in to
0.377 m, so every depth read 0.40 (fixed: relative to the camera). Re-post with the fixed depth 3.252; the rest was
the swell, 136k red px against the reference's 75k. Restarted as f131 (swell 2.0 mm x 2.7 mm, lobe 0.25, lighter red):
f131a 3.052, f131b 2.808, f131c **2.298**; a further round f131d 2.514 overshot (the right side brightened 1-2 dE,
mean dL -0.24 -> +0.71): the tone rounds oscillate after three; keep the best.

14.0 s: both anchors tracked poorly (cc 0.38 / 0.52); the cut's ends read off the frame against a row grid
(top ~(660,160), bottom ~(585,1790)): scale 1.65, orbit ~23, beta ~0 (only the top-left outline is in frame).
The lobes measure the same physical size as at 13 s (lower ~160 px / scale, upper ~90), so the 13 s dials carry over.

14.0 s passes: f140a 4.634, f140b 3.526, f140c3 **2.827** (a container restart killed f140c; the first rerun f140c2 4.681
lost its dials: a hand-written restart script left BG_PROFILE's ';' unquoted and bash ran the rest as a new command.
Quote every env value with printf %q when writing a launcher.)

## 14.5-18 s: camera by frame-to-frame tracking, and the healing fill

The anchors fail as the camera pushes in, but SIFT between frames 0.5 s apart keeps 580-1050 RANSAC inliers on the skin
texture (estimateAffinePartial2D, 4 px): chained from 13.0 s it gives 14.0 s at scale 1.662 / rot 3.8 deg against the
row-grid fit's 1.645 / 3.5, so 14.5-18 s are chained from the fitted 14.0 s sim (scale 2.14 at 15 s, 2.73 at 16,
3.09 at 17, 3.42 at 18). Only a corner of sky is left from 15 s on, so the orbit follows the trend (15 s: daz 26, beta -3).

From 15 s a yellow layer rises in the gap (reference median sRGB (240,188,68), p10 (204,156,37)): 3k px at 15 s, 13k at
16, 32k at 17, 53k at 18. Modelled as leg LEG_FILL (the gap's floor raised to a flat top face, level 0..1 of the
depth, inside the walls only: unrestricted it spread up the sloped left shoulder), LEG_FILL_Z along the cut,
scene FILL_COL / FILL_ROUGH (satin), and fit_skin_tone SKIN_FILL_GB keeps the yellow out of the skin maps.

## 15.0 s

Camera chained by SIFT (scale 2.14), orbit 26 / beta -3 from the trend. First passes (wound crop 30 px cells):
f150a 4.328 (14 s dials + LEG_FILL 0.3: an olive strip all along the gap), f151a 4.522 / f152a 4.722 (thread
0.6 mm and narrowed lobes, both by eye: wound 7.41 -> 7.82 -> 8.06), f153a **4.303** (thread 0.40 mm = 18.4 px as
measured, bluish-white, lobe pinch 0.4, INFLAM_SMOOTH 0.95).

The first tone round changed nothing (f153b = f153a to 3 decimals): rig.Cam.skin_depth marched from a fixed 0.30 m
and the camera was nearer than that, so every ray "hit" at once and fit_skin_tone splatted the whole frame onto the
map's edge column (56 texels of 12288). Fixed (start 6 cm before the solved distance): 951 texels; rounds f153b2
3.638, c2 3.630, d2 **3.443** (best, 15.0 s final).

Up close the reference's gap is black on the left with a yellow strip on the right: the right wall (fat) seen
side-on, not a fill. WALL_FAT (scene) colours leg's rwall mask. f154a (gap 0.7) 3.528, the wall hidden under the
lobe; f155a (gap 1.0, LEG_RWALL_IN 1.2 mm, thread crossing buried at 2x the cut depth) looks right up close (black +
yellow, no white thread bits) but scores 3.673, then 3.925 / 3.703 (the round moved the right skin's hue 1-2 dE).
16.0 s starts from f153d2's maps with the f155 gap set-up.

## 16.0 s, and the stitch-anchored camera

f160a 6.545 (gap 1.2: a wide lit red floor where the reference is black + a yellow strip), f163a 6.744 (darker floor;
two launches lost WOUND_DEEP after its ';' again: match/mkgo.py now writes launchers with every value quoted).
The stitches sat 40-80 px low in mid-frame at 15-16 s: the SIFT chain (skin texture) under-reads the zoom by ~5% this
close. match/camstitch.py fits the cut's end targets + orbit so the projected stitch anchors (hole midpoints, 1 mm
up, plus the render's own per-stitch offset) land on the reference's stitch centroids: 15 s 37.9 -> 14.6 px (scale
2.26 not 2.14, beta +6 not -3), 16 s 49.1 -> 18.2 px (beta +4.6). The camera must be re-solved on the leg before the
healing dials, as rig.setup does, or the x=0 camera differs (49.6 vs 37.9 px).
f164 (stitch camera, gap 0.7): a 6.477, b 5.149, c 4.484, d **4.305**. 17-18 s are chained from the 16 s stitch fit
(refvid simst_*.txt; frame.sh REFSIM=simst).

## 17.0 s

The yellow is now a layer filling the gap (reference 32k px, bright (240,188,68)). f170a 6.426 (chained camera,
stitches 49 px off), f171a 6.912 (stitch camera, LEG_FILL 0.9: yellow 6k px, dull), f172a 6.615 (refit camera:
stitches 22.6 px; fill flush, FILL_COL 0.85,0.55,0.06, gap 1.0: yellow 26k), f173a 6.578 (lobes LEG_SWELL width 2.3 mm,
INFLAM_COL 0.66,0.09,0.10: red area 235k against 236k; at 2.7 mm it was 269k), f174 (+SUT_CUT_ENTRY, no effect)
a 6.571, b 5.613, c 5.265, d **4.875** (d adds SUT_HIDE_BLIPS 3,0.8).
White blobs right of the right lobe: a dry run with DEBUG_THREAD showed short runs 0.2-0.5 mm above the skin where
each loop starts at its right hole, beyond the swollen lobe (the loops themselves stand 1.8-3.4 mm proud).
SUT_HIDE_BLIPS buries runs shorter than 3 mm and lower than 0.8 mm. (SUT_CUT_ENTRY, cutting the loop's far end, was
aimed at the wrong end.)

## 18.0 s

f180a 5.505 (camera chained from the 17 s stitch fit; yellow 23k px against 53k), f181a 7.396 (stitch refit with
only 6 stitches: tilt +6 deg exposed the leg's edge, left column 3.7 -> 8.1 dE; gap 1.4), f182a 6.033 (back to the
chained camera, gap 1.2: the wider strip still sat 40-60 px right of the reference's below mid-frame).
The yellow strip's centre line is the better anchor this close: fitted x(y) lines, ours -0.111 against the
reference's -0.136 px/px; rotating the similarity 1.45 deg about the strip at row 960 put it on the line
(692.7 against 691.9 at y=0). f183 a 5.670, b 5.385, c **5.207**, d 5.219.

## 19-24 s, planned

19 s the yellow turns orange (~(229,148,76)) with dark clots, 19.5 s the gap is closed, 20-22 s a bright orange
network (~(255,70,20)) grows over the seam, 23-24 s it turns dark red-brown. The network is traced from each frame
onto the skin (match/veinmap.py: a coverage map over d, z) and raised and coloured (LEG_VEIN, VEIN_*). Camera 18.5-24 s
chained from the 18 s roll fit (360-1270 inliers a step; the zoom levels off at ~4.5 from 21 s).

### 19.0 s, f191 (Dec 16)
- f191a 5.927 (f190a 5.711). The healing fill reads too dark and too narrow: ref median (227,147,73) over 46k px,
  ours (186,115,49) over 25k px; the yellow centre line still sits ~21 px right of the reference's.
- Bug found: the scene's front fill light read its colour from FILL_COL, the same name as the healing fill's material
  colour, so every render from 15 s that set FILL_COL also had an orange front light. The light now reads
  FILL_LIGHT_COL (default 0.78,0.90,1.20); pass FILL_LIGHT_COL=<old FILL_COL> to reproduce an older render.
- New dial FILL_EMIT: emission of FILL_COL on the fill, so it holds its brightness in the lobes' shade.
- f192 (light fix + FILL_EMIT 0.35): a 6.216, b 5.932, c 5.919. Scene too light (L 135 vs 130.6) without the orange
  front light; right lobe darker/bluer than the reference (95,51,53 vs 134,50,44).
- f193 (FILL_LIGHT_COL back to the warm 0.85,0.42,0.06 on purpose, INFLAM_COL 0.85,0.10,0.07, FILL_EMIT 0.7):
  a 5.915, b 5.724, **c 5.610**, the best 19 s so far (BEST19 = f193c).
- veinmap.py clot mode: 15 dark-red blobs traced from the 19 s reference (local darkness 22 L, a* > 150, 250-3000 px);
  f194 raises them through LEG_VEIN (amp 0.5 mm) with VEIN_COL 0.2,0.015,0.012.
- f194 (clots, amp 0.5 mm, soft 0.3): a 5.608, b 5.548, **c 5.519** (BEST19 = f194c). The clots land where the
  reference's are (checked by projecting the map's cells) but read as faint smudges: too low and too dark against the
  lobe's shaded inner slope. f195: amp 1.5 mm, soft 0.15, VEIN_COL 0.3,0.026,0.02.
- f195 (clots amp 1.5 mm, soft 0.15): a 5.557, b 5.529, **c 5.480** (BEST19 = f195c). The taller clots catch the key
  and read shiny tan, not dark red. The fill also meets the lobes in a 15-20 px saw-tooth edge (the skin's
  lips/dimple/folds relief rides on the fill's top face): new LEG_FILL_FLAT. f196: LEG_FILL_FLAT=1,
  VEIN_COL 0.22,0.02,0.015, VEIN_ROUGH 0.45.
- f196a 5.484: LEG_FILL_FLAT and a matte darker VEIN_COL changed nothing visible (teeth and tan clots stayed).
  f197a (tone maps' chroma clamped to +-20 %) 6.203 with the same teeth: the tone maps are not the cause.
  The leg's masks (fill, vein) are clean (checked by projecting every vertex's mask onto the frame). Cause: above the
  fill's level the gap's walls keep the skin's beige, and the fill's contour across their relief draws the teeth; the
  clots raised on the 0.35..0.65 coverage ramp keep beige flanks. New: leg mask 'gapin' + scene LEG_FILL_WALLS=1
  (the whole gap takes FILL_COL); LEG_VEIN_CLO='lo,hi' (the vein colour mask's own ramp). f198 tries both.
- f198a 5.472 (LEG_FILL_WALLS, LEG_VEIN_CLO): teeth turned yellow, clots still tan. Diagnostic crop render
  (BORDER, VEIN_COL green, FILL_COL blue) showed the teeth are the CLOT map: veinmap's clot mode had taken thread
  shadows and cracks along the left lobe as clots, and its grey_closing across d turned every blob into a comb of
  ridges. Clot mode now keeps compact blobs only (bbox aspect < 2.2, > 45 % filled), smooths at sigma 2.5 and skips
  the closing: 7 blobs (the clots and a shadow or two). f199 uses it. Lesson: a one-crop diagnostic render with
  loud mask colours finds the source in one go; three full renders guessing did not.
- f199a 5.469: the clean clot map removed the saw-tooth; the fill's edges are smooth. The clots read tan: a crop
  diagnostic showed subsurface scattering (skin radius) carrying the lit lobe's light through the 1.5 mm blobs.
  New VEIN_SSS (subsurface weight on the traced feature): VEIN_SSS=0 gives dark red, glossy clots like the reference.
- f199: a 5.469, b 5.435, **c 5.416** (BEST19 = f199c). f200 = f199c + VEIN_SSS=0.
- f200: a 5.432, b 5.409, **c 5.397** (BEST19 = f200c). Clots now dark red and glossy like the reference.
- 19 s lobe texture: the reference's right lobe has 2-5x our 1.5 px detail (patch high-pass std, x 500-740). Our raw
  render was already smooth there (the post blur then halves it); INFLAM_SMOOTH 0.95 -> 0.2 changed nothing in a BORDER
  crop, so the skin maps carry no relief on the lobe. New LOBE_CRACK (scene_v2.py): noise-iso-line fissures squashed
  along the leg and broken into dashes (a voronoi net read as crocodile tiles), plus noise lumps, on the inflamed core.
  Crops: lumps at 1800/m need ~0.5-1 mm amplitude before they read as the reference's bark; 0.04-0.2 mm was invisible.
  INFLAM_GLOSS=0 (matte core) matches the reference's dry lobe better than the glossy default.
  f201 = f200c + INFLAM_GLOSS=0 LOBE_CRACK=0.00012,900,0.02,0.0006,1800,0.85 LOBE_CRACK_Z=5 LOBE_CRACK_KEEP=0.52.
- Post DOF at 19 s (post-only re-runs of f200c.png, new tools/3d/match/sharpgrid.py): POST_DOF_K 95 / 70 / 50 / 30 /
  20 / 10 -> fine 0.464 / 0.405 / 0.345 / **0.323** / 0.346 / 0.370, mid 0.558 / 0.428 / 0.327 / **0.281** / 0.286 /
  0.297; colour 5.397 -> 5.388. The depth floor put sigma 2-3 on the right lobe, which the reference keeps sharp.
  More left blur (POST_DOF knots up) did not help. Use POST_DOF_K=30 from 19 s on.
- f201a 5.326 (LOBE_CRACK + matte core; was 5.397). Re-posted at POST_DOF_K=30: colour 5.323, sharpness fine 0.300,
  mid 0.263 (f200c at K=30: 0.323 / 0.281). Rounds b, c running at K=95; the final gets the K=30 post.
- f201: a 5.326, b 5.312, c 5.302; f201c re-posted at POST_DOF_K=30 (f201ck30.jpg) **5.299** = BEST19, sharpness
  fine 0.300 mid 0.263. Lobes now rough and matte; ours a fine fuzzy grain where the reference's lumps are larger.
- Lump crops (from f201c): 4-octave noise lumps read as hairy streaks; the reference's are broad soft lumps plus fine
  roughness. New LOBE_LUMP_DETAIL (octaves) and LOBE_LUMP2='amp,scale,detail' (a second, finer layer). Best crop:
  lumps 1.2 mm at 600/m, 2 octaves, plus 0.3 mm at 2500/m. f202 = f201c + that + POST_DOF_K=30.
- f202 (broad lumps LOBE_LUMP_DETAIL 2 + LOBE_LUMP2, POST_DOF_K=30 in the rounds): a 5.323, b **5.296**, c 5.300;
  sharpness c fine 0.290 mid 0.252 (best). The lobes read as the reference's bark. 19 s final = f202c.
  Left at 19 s: the right of the wound matches in median Lab (the tone maps painted the reference's lobe shadow in),
  but the fill strip's centre wanders +-20-38 px from the reference's row by row and is 2-4x too wide below row 1400;
  the stitches' left ends curl more.

### 19.5 s (Dec 16)
The gap is still open: the fill turns salmon (ref median (221,121,107) against 19 s (231,150,94)) and the clots grow
into ~7 pointed red scabs, red like the lobes, so no colour rule finds them. New veinmap mode mask:<png> (a hand-drawn
mask, ellipses placed from a gridded zoom; kept in b3d/veins). FILL_COL scaled by the measured linear change
(0.85,0.42,0.06 -> 0.77,0.26,0.08). CAM_DAZ 46.5 (trend +1 deg/s).
h1950 = f202c + LEG_VEIN flake_19.5 (1.5 mm) VEIN_COL 0.55,0.06,0.03 VEIN_SSS 0.3 + that fill.

### 19.5 s, h1950 → h1951 (Dec 16)
- h1950 (traced scab mask through LEG_VEIN): a 6.332, b 5.820, c 5.641; sharp c fine 0.302, mid 0.277. The scabs came out
  as flat olive patches: the reference's are plump red shards standing off the skin, lit on top and casting shadows.
- New `SCABS` in scene_v2: 'bx,by,tx,ty,wid,lift[,curl];...' in reference pixels. Each scab is a tapered rounded body whose
  spine is placed station by station on the real displaced skin mesh along the render camera's pixel rays (a straight
  spine from base to tip buried itself in the swollen lobe it crossed). SCAB_COL (0.45,0.05,0.025), SCAB_ROUGH 0.3,
  SCAB_FAT 0.5 (thickness/width), SSS 0.4 with a short red radius. Crop tests sc1-sc3 (thin sheet → body → draped).
- h1951 = h1950c with LEG_VEIN off and five SCABS placed from gridded zooms of the reference.
- h1951: a 5.759, b 5.695, c 5.586 (h1950c 5.641). Scabs now stand off the skin; two of five sit behind our steeper stitch.
- Lobe colour: lit lobes read (226,144,149) in the reference, ours (221,130,102); shade matched. A cool fill light
  (crop lt1) and INFLAM_GLOSS 0.5 (lt2) changed nothing, so it is a roll-off of strong reds, added as post
  `POST_REDLIFT='rg0,rg1,r0,r1,kg,kb'`. Fitted as post-only re-runs: 65,85,100,160,0,0.2 gives f202c 5.300 → 5.141,
  h1950c 5.641 → 5.333, h1951c 5.586 → 5.312.
- h1952 = h1951c + POST_REDLIFT, FILL_COL 0.95,0.36,0.17 / FILL_EMIT 0.8 (the fill is pinker and brighter in the
  reference, rows 700-1000 (235,148,152) vs ours (206,123,110)), SCAB_COL 0.62,0.06,0.03, SCAB_FAT 0.7, wider scabs.
- h1952: a 5.482, b 5.469, c 5.448 (worse than h1951c + REDLIFT 5.312). Per cell: the pink fill helped rows 600-1000
  but hurt below ~1000, where the reference's fill stays orange. New FILL_COL2 + FILL_COL_Z (blend along the leg's
  'cutz'), and PROBE_ATTR (diagnostic) to read cutz per row: at 19.5 s row 100 → 0.77, 700 → 0.61, 1000 → 0.54,
  1300 → 0.47, 1900 → 0.33. h1953 = h1952c + FILL_COL2 0.77,0.26,0.08 below cutz 0.50, FILL_COL above 0.56.
- h1953: a 5.298, b 5.291, c 5.287 (best 19.5 s yet). Rows 0-3 got worse: the reference's fill is orange again above
  row ~400. FILL_COL_Z takes four values now (z0,z1,z2,z3: FILL_COL between z1 and z2 only).
- Post-only DOF refit on h1953c: top knots lower (the reference's top is sharper than the 15 s fit). POST_DOF
  0:1.2,300:1.2,600:0.9,..., POST_DOF_R 0:1.3,300:1.2,600:1.0,900:0.9,... with K 30: colour 5.287 → 5.277, sharp fine
  0.306 → 0.263, mid 0.294 → 0.279 (K 20 overshoots: ours sharper than the reference).
- h1954 = h1953c + FILL_COL_Z 0.50,0.56,0.68,0.71 + those DOF knots.

| h1954 | 5.227 / **5.223** / 5.231 | FILL_COL_Z four knots (0.50,0.56,0.68,0.71: orange again above row ~400) + refit POST_DOF/POST_DOF_R (top sharper). Sharp fine 0.306 -> 0.262, mid 0.294 -> 0.277. Gain all in rows 0-240. Next: the stitch bars hook down into the left lobe where the reference's lie straight; testing SUT_TIGHT 1.0 and SUT_TIGHT_EXIT/ENTRY 0 in crops |
| h1955 | 5.599 / 5.602 / 5.581 | INVALID: meant SUT_TIGHT 1.0, but mkgo dropped the key when it was both in --drop and set, so the loops ran loose (default 0): long hooked loops, +13 dE on the stitch cells. mkgo fixed (explicit KEY=VAL beats --drop). Re-run as h1956 |
| h1956 | **5.204** / 5.209 / 5.212 | SUT_TIGHT 1.0 (properly passed this time): straight stitch bars, no hook. Sharp fine 0.267, mid 0.275. BEST195 = h1956a |

### 20.0 s (Dec 16-17)
- veinmap orange from ref_20.0 with simst_20.0 and CAM_DAZ 47: 70k mask px, cover 0.018, z 252-359 mm (private:
  veins/vein_20.0.npz). Reference orange median (255,55,0): saturated, reads emissive. SCABS dropped (the orange takes
  their place). Crop tests VEIN_EMIT 1 vs 3 first.
- Crop tests (raw, 300-800 x 300-1300): orange IoU with the reference 0.15 at first; VEINMAP_DX=-25 (the strands landed
  ~25 px right) + VEIN_SMOOTH=1 (no cracks, lumps or pigment specks on the strands) 0.40.
- MISTAKE: the first full 20 s run was tagged f200, a tag the 19 s work had already used. It overwrote the old f200a env,
  log and legmask (cp -r into the existing cache nested a copy of h1956a inside it) before I caught it; its "scores" were
  the old run's lines in the appended log. Stopped; old legmask regenerated (identical to f200b's), old env rebuilt from
  f200b's; my files kept as *.mine_20s; only the old f200a render log is lost. frame.sh now refuses a tag in use.
  Re-run as t200.
- t200 (h1956a world + vein_20.0 dx -25, VEIN_COL 1,0.05,0, EMIT 3, SMOOTH, SCABS off): a 5.525, b 5.414, **c 5.320**.
  Orange IoU 0.32. Our orange reads (242,100,75) raw where the reference's is (255,86,21): too pale before post.
  New POST_REDLIFT 'gb0,gb1' guard (spare orange from the lift) cost 0.01-0.15 on t200c (our orange is still partly in
  the wrong place), unused. Per-band offset in the full frame: upper strands now 20-50 px LEFT, lower ones on: dx -25
  overcorrected; re-traced at -10.
- t201 = t200c + vein dx -10, VEIN_EMIT 8, VEIN_SSS 0, VEIN_ROUGH 0.45.
- t201a 5.574 (t200a 5.525); a container restart then killed its round b. VEIN_EMIT 8 spread the orange (85k px vs
  55k, IoU 0.22). Correction: I had misread t200's raw orange; the render's strands ARE (255,75-86,13-21). The post
  GRADE (linear power ~0.68 on G and 0.74 on B, fitted on skin) lifts their low G/B: raw (255,75,13) -> (254,104,74).
  To land at the reference's (255,57,0) the raw G must be ~30: VEIN_COL 1.0,0.01,0.0.
- t202 = t200c + vein dx -10 + VEIN_COL 1.0,0.01,0.0 (EMIT 3).

### t202 (20 s): vein map dx10 + VEIN_COL 1.0,0.01,0.0
- Scores a 5.456, b 5.408, c 5.385. Worse than t200c (5.320).
- At the reference's orange pixels, ours is now (240,89,85), against t200c's (253,115,82). Less green, but the place is wrong: orange IoU fell from 0.26 to 0.17.
- So the dx10 re-trace placed the strands worse than dx25. The per-band offsets were misleading.
- Next, t203: t200c env (dx25 map) with only VEIN_COL 1.0,0.01,0.0 changed, to test the colour on its own.

### t203 (20 s): t200c + VEIN_COL 1.0,0.01,0.0 (dx25 map). NEW BEST 20 s
- Scores a 5.342, b 5.295, c **5.274**. Beats t200c's 5.320. Orange IoU 0.30; ours at the reference's orange is (253,82,83).
- Raw render where both images are orange: (255,44,15), close to the reference's (255,54,0). Post moved it to (253,65,69).
- Most of that blue came from POST_REDLIFT's kb=0.2: it pushes B 20% toward R on every strong red, orange included.
- The orange gate fixes it: POST_REDLIFT 65,85,100,160,0,0.2,20,50 (leave pixels with G-B > 20..50 alone).
- Scores of the re-post (t203r, no new render): none 5.274; 5,20 5.231; 10,25 5.217; 15,35 5.187; **20,50 5.164**; 25,50 5.166; 30,70 5.205; 50,100 5.258. kb 0 everywhere: 5.243.
- t203r: IoU 0.39, both-orange colour (254,69,38). Sharp fine/mid 0.280 / 0.300.
- At 19.5 s, the gate was tested on reds with G ~ B, where it did nothing. Here the orange is what it is for.
- Seen next: one stitch is missing at rows ~1200-1500 (the reference shows 5 in frame, we show 4). The thread mask there shows only 123 px. Crop renders are testing whether SUT_HIDE_BLIPS buries it.
- Crop test (rows 1100-1600): SUT_HIDE_BLIPS=5,1.0 buried a whole stitch at 20 s. At this frame its loop rises less than 1 mm over a short run, so the blip rule took it for a blip. With the option off, the stitch is back where the reference has it, and no new white blobs show in the crop.
- t204 = t203r env without SUT_HIDE_BLIPS, cache from 3d_cache_t203c.

### t204 (20 s): t203r without SUT_HIDE_BLIPS
- Scores a 5.259, b 5.252, c 5.243. Worse than t203r's 5.164.
- The missing stitch came back, but a real blip did too: a big white thread blob top-right, cells (y180, x840-900) +25-30 dE.
- SUT_BLIP_DEBUG=1 prints every run above the skin. The missing stitch is one 8.6 mm loop that touches the skin at one point. That split it into runs of 4.6 and 4.0 mm, both under the 5 mm blip length, so both halves were buried.
- New in suture.py: SUT_HIDE_BLIPS takes a 3rd value, join_mm, so runs split by a dip shorter than join_mm count as one. With 5,1.0,0.5 the loop is one 8.73 mm run and stays; 3 real blips are still buried (0.35, 2.22, 0.76 mm).
- t205 = t203r env with SUT_HIDE_BLIPS=5,1.0,0.5.

### t205 (20 s): t203r + SUT_HIDE_BLIPS=5,1.0,0.5. NEW BEST 20 s
- Scores a 5.133, b 5.114, c **5.109** (t203r 5.164). 5 stitches in frame, as in the reference. The top-right blob stays hidden; 3 runs buried.
- Cells that got worse: (1260-1320, 420-540), +7-8 dE. Our restored stitch sits a little higher than the reference's.
- Still different:
  - The reference's stitches lie flatter, ~35 deg from horizontal on the lower ones against our ~55.
  - The pale gap line.
  - The right lobe is busier.
  - The right-hand band is lighter than the reference's dark blur.
  - Droplet dots.
- Crop tests running on the stitch slant (rows 1150-1920): CAM_DAZ 40 / 55, CAM_BETA 0 / 14.

### 20 s surface crop tests (rows 1150-1920, t205c env)
- Mean dE of the raw crop against the reference: base 15.14.
  - A, LOBE_CRACK* + LOBE_LUMP2 off: **14.89**. The lobes turn smooth, as the reference's are.
  - B, dark fill + FILL_EMIT 0.2: 15.45.
  - C, A + B: 15.10.
  - D, A + WALL_FAT off: identical to A (0.03 mean px diff).
  - E, cracks off but LUMP2 kept: identical to A, because LUMP2 only works inside LOBE_CRACK.
- Camera crops (CAM_DAZ 40 / 55, CAM_BETA 0 / 14) hardly change the stitch slant. The flatter stitches in the reference are geometry, not the camera.
- The pale gap line: PROBE_ATTR says fill=1 / gapin=1 there, so it is the gap fill.
- The fill is brown in ours, (135-159, 64-82, 37-52), where the reference's middle band is pink, (185-201, 86-106, 71-107).
- Testing a pink fill over the whole column (x 250-800): F FILL_COL=FILL_COL2=0.85,0.30,0.28; G 0.95,0.42,0.40.
- Pink fill, whole column (raw mean dE): base 15.72 (top 16.77 / low 14.67); F 14.79; **G 14.65** (top 15.04 / low 14.26).
- t206 = t205c env with smooth lobes (LOBE_CRACK*, LOBE_LUMP* dropped) and FILL_COL=FILL_COL2=0.95,0.42,0.40, FILL_LIGHT_COL=0.85,0.35,0.30. Cache from 3d_cache_t205c.
- A thin cream line remains on the gap's left wall.

### t206 (20 s): t205c + smooth lobes + pink fill G
- gridf (cell-mean dE) a 5.325, b 5.278, c 5.253. Worse than t205c's 5.109.
- Per-pixel mean dE is better, 8.244 against 8.326, and sharp fine/mid 0.303 / 0.315.
- So the crop test's per-pixel gain did not carry to the cell means: the lower cells at x 420-600 lost 3-9 dE.
- Lesson: crop tests should be judged on cell means (gridf on the crop), not only per-pixel mean.
- t207 = t205c + smooth lobes only (old fill), to separate the two changes.

### t207 (20 s): t205c + smooth lobes only
- gridf a 5.167, b 5.150, c 5.141. Per-pixel 8.277 (t205c 8.326).
- Like t206, it is better per pixel and worse on cell means. The cracks' darker texture keeps the lobes' cell-mean colour closer.
- **BEST20 stays t205c (5.109).** Known differences left at 20 s: the gap fill is brown where the reference is pink, a cream line on the gap's left wall, the stitches' slant (~55 deg against ~35), and the right band is lighter.

## 20.5 s
- Camera orbit trend: CAM_DAZ 46 (19 s), 46.5 (19.5 s), 47 (20 s), so 47.5 here.
- Orange map vein_20.5_dx25.npz is traced from ref_20.5 with VEINMAP_DX=-25, carried over from 20 s.
- First frame u205 = t205c env + this map, cache from 3d_cache_t205c.
- u205: a 5.225, b 5.131, c **5.103**. First try at 20.5 s.
  - Orange IoU 0.45; colour where both images are orange (253,67,32).
  - Mean x of the orange by row band, ref / ours: rows 0-640 match within 6 px, rows 960-1600 ours 7-19 px right.
- veinmap.py: VEINMAP_DX now takes 'y:dx,...' knots, a shift per row. vein_20.5_dxrow.npz uses 0:-25,640:-25,960:-44,1280:-38,1600:-32,1920:-32.
- u206 = u205c env + the dxrow map, cache from 3d_cache_u205c.
- u206: a 5.161, b 5.139, c 5.123. Orange IoU 0.472 (up from 0.454), lower bands now 4-9 px off, per-pixel |diff| 20.81 vs 20.86.
  The main metric (cell means) is still worse than u205c, so **BEST205 stays u205c (5.103)**. Better overlap alone does not lower gridf.

## 21 s
- CAM_DAZ 48 (+0.5 per 0.5 s). Orange map vein_21.0_dx25.npz traced from ref_21.0 with the u205c env and VEINMAP_DX=-25.
- u210 (u205c env + vein_21.0_dx25, CAM_DAZ 48): a 5.418, b 5.364, c 5.325. Orange IoU 0.495, row bands within 7-13 px.
  Worst cells are orange in the reference but pink in ours, e.g. (540,720): ref (249,59,2), ours (217,152,155).
- PROBE_ATTR now takes several names: 'fill,rim,gapin,vein;x,y;...'. At the pink pixels vein=1 and rim=0.3-0.7,
  wdepth 0: the orange sits on the lifted lip, which keeps full skin subsurface (wc=0). Its red-heavy scatter washes
  the orange out to pink. Where the orange is deep in the wound (wdepth 0.19) it stays orange. Test: VEIN_SSS=0.
- Crop test VEIN_SSS=0 (420-720 x 300-1000): cell dE 13.92 vs 13.53, so no help. The raw render was already orange.
  The "pink" cells are the white thread averaged with orange: our stitches sit in other places than the reference's.
- Stitch measure (white blobs > 800 px, PCA angle), 20.5 s and 21 s alike: reference angles -12, -12, (hidden), -41, -33 deg;
  ours -20, -32, -53, -46, -53. The reference's 3rd stitch is mostly under the tissue (only a 60 px end shows).
- PROBE_ATTR now prints the hit point (loc_mm). Probing the stitch ends maps our visible stitches to REF_STITCHES 3-7.
  Reference vs ours (z mm, left end -> right end): #4 316.9->317.8 vs 315.3->318.3; #6 298.2->303.3 vs 297.4->303.5;
  #7 290.7->294.5 vs 290.9->295.3.
- u211 = u210c + REF_ST='4:zA=0.3168;6:zA=0.2976;7:zB=0.2948' (per-frame stitch holes; the table was fitted at 5.6 s).
- u211: a 5.367, b 5.335, c **5.305** (u210c 5.325). Stitch #4 now sits at the reference's height (y 464-488 vs 453).
  #7 is still steep (-50 vs -32 deg) and its left end is 65 px right of the reference's.
- Worst cells now: our right orange strand reads pink, (233,153,147) vs (219,73,35): a sheen on the glossy strand
  (VEIN_ROUGH 0.3). The reference's strands at 21 s are flat matte orange. Between the strands the reference is a dark
  red cavity (108-128, 44-55, 36-54); ours is the pale glowing fill (190-200, ~100, ~100).
- Crop tests (300-720 x 540-1920): VEIN_ROUGH 0.8 (matte); FILL_EMIT 0 with FILL_COL/FILL_COL2 0.45,0.12,0.08.
- Crop scores (raw, cell dE over 300-720 x 540-1920): u211c 10.769; VEIN_ROUGH 0.8 **10.706**; dark fill (no emit) 11.069 (rejected).
- Next crops: matte + VEIN_EMIT 1.0 (a hot-pink band right of the orange looks like the strands' glow lighting the
  lip); matte + REF_ST 7:dA=-0.0047 (stitch #7's left end 65 px too far right).
- Crops: matte + VEIN_EMIT 1.0 12.259 (the glow keeps the orange; rejected); matte + 7:dA=-0.0047 **10.344**.
  #7's left end now overshoots (too low and left); #5's left end is ~80 px below the reference's (z 304.0 vs 305.6).
- Next: 7:dA=-0.0040, 7:zA=0.2897, 5:zA=0.3055; and VEIN_EMIT 5.0 with the 10.344 settings.
- Crops: 7:dA=-0.0040,zA=0.2897 + 5:zA=0.3055 10.283; VEIN_EMIT 5.0 10.229 (st7 base 10.344). Both kept.
- u212 = u211c + REF_ST 4:zA=0.3168;6:zA=0.2976;7:zB=0.2948;7:dA=-0.0040;7:zA=0.2897;5:zA=0.3055 + VEIN_ROUGH 0.8 + VEIN_EMIT 5.0.
- u212: a 5.268, b 5.225, c **5.201 = BEST21** (u211c 5.305).
- u207 = 20.5 s re-render with the 21 s lessons (u205c env + the u212 REF_ST, VEIN_ROUGH 0.8, VEIN_EMIT 5.0): do the
  stitch holes and the orange finish carry back a frame?
- u207: a 5.272, b 5.247, c 5.227, worse than u205c (5.103). The 21 s stitch holes and orange finish do NOT carry back
  to 20.5 s: the reference's stitches and strands change between frames, so fit them per frame. BEST205 stays u205c.

## 21.5 s
- Orange map vein_21.5_dx25.npz (166k mask px, cover 0.042), traced with the u212c env and CAM_DAZ 48.5.
- u215 = u212c env + this map, cache from 3d_cache_u212c.
- u215: a 5.682, b 5.518, c 5.476 (BEST21 5.201). Orange IoU 0.50. Stitches close except #7 (left end 50 px low).
- Worst cells: the right lobe, dark smooth red-brown in the reference (104-124, 26-56, 9-39), bright pink bark in ours
  (columns x 540-660 L +9..+12); and the right orange strand still pink after post, (253,160,155).
- Why pink: raw (560,740) was (255,162,150) glossy, (255,88,76) with VEIN_ROUGH 0.8; the reference is (250,58,2).
  The blue left over is skin specular + coat on the strand; the post's red lift (G-B < 20, so the gate is open) then
  turns it pink. New scene_v2 knob VEIN_SPEC=k (the strands keep k of the specular and coat). Crops: VEIN_SPEC 0;
  VEIN_SPEC 0 + 7:zA=0.2907.
- Crops (300-720 x 240-1920, raw cell dE): u215c 10.351; VEIN_SPEC 0 **10.297**; + 7:zA 0.2907 10.629 (rejected).
- The reference's right side at 21.5 s shows a dark smooth wall between the orange and the lobe, as if the cut has
  opened. Crops: LEG_GAP_K 1.4 and 1.8 (with VEIN_SPEC 0).
- Crops: LEG_GAP_K 1.4 11.186, 1.8 12.769 (rejected: a wider gap shows more pale fill floor).
- Raw vs posted at the worst cells, e.g. (540,1620): ref (114,35,27), raw (175,78,60), post (201,105,102). The post
  brightens, but the raw is already too light: the pale fill line right of the orange, where the reference is shadow.
  Crops: LEG_FILL off; LEG_FILL 0.5.
- Crops: LEG_FILL off 11.413, 0.5 11.062 (rejected: without the fill the orange map lands on the walls and floor and
  covers far too much; the fill is the surface the strands need).
- u216 = u215c + VEIN_SPEC 0.

### u216 (21.5 s) result
u215c env + VEIN_SPEC=0 (strands lose skin specular/coat): 5.354 / 5.341 / **5.333** vs u215c 5.476. New best at 21.5 s: u216c. Matte orange carries forward.

## 22 s
Vein map traced from u216c env (CAM_DAZ 49, VEINMAP_DX=-25).
u220 = u216c env + vein_22.0_dx25.npz (147k px), CAM_DAZ 49: 5.906 / 5.913 / **5.847**. Worst cells: right lobe, ref dark smooth maroon (144,68,64)-(109,33,26) vs ours pink (204,155,156)-(203,106,104); orange in ref is a thin lacy net with dark gaps, ours a broad strip with a pale floor line. Crops x 420-840: INFLAM_COL darker, INFLAM_CORE wider.
Lobe crops (x 420-840, raw vs ref, lower better): base 11.140, INFLAM_COL 0.55,0.06,0.045 11.569, INFLAM_CORE 0.05,0.30 11.647 (both rejected). The lobe is excluded from tone rounds (SKIN_INFLAM_RG), so its tone is lighting: per-cell L* shows our lit crest too bright (45-55 vs 25-48) and the shadow right of it too dark (9-20 vs 21-33). The reference is flatter. Next crops: FILL_E 0.9, WORLD_E 0.45, KEY_E 7.5 + FILL_E 0.9.
Lighting crops (same region): FILL_E 0.9 10.403, WORLD_E 0.45 10.510, KEY_E 7.5+FILL_E 0.9 10.462, FILL_E 1.4 10.173, FILL_E 2.0 10.396, **FILL_E 0.9 + WORLD_E 0.45 10.025**. u221 = u220c + FILL_E 0.9 + WORLD_E 0.45 (full frame, tone rounds refit the skin under the new light).
u221 died in render a (container restart); same settings relaunched as u222.
u222 (= u221 settings): 6.449 / 6.182 / 6.150, worse than u220c 5.847. Our lobe crest (x 540-660) was already too bright and the fill lit it more.
**Lesson: score crops AFTER post** (post.py on the crop with POST_X0/POST_Y0 = border origin, POST_STEEL='' POST_THREAD='' POST_GRAIN=''). Raw crop scores ranked the lighting wrong. Post-crop scores track the full frame: u220c region 9.632 vs crop 9.530; u222c 10.438 vs crop 10.142. Post-crop re-scores: base 9.530, INFLAM_COL 0.55,0.06,0.045 **9.453**, INFLAM_CORE 9.953, WORLD_E 0.45 9.561, KEY_E 7.5 + FILL_E 0.9 9.531, FILL_E 0.9 9.877, FILL_E 0.9 + WORLD_E 0.45 10.142, FILL_E 1.4 10.667, FILL_E 2.0 11.787. Next: INFLAM_COL 0.45,0.04,0.03; KEY_E 7.5; RIM_PALE off.
Post-crop: INFLAM_COL 0.45,0.04,0.03 9.484, **KEY_E 7.5 9.269**, RIM_PALE off 9.496. Next: KEY_E 7.5 + INFLAM_COL 0.55 + RIM_PALE off; KEY_E 6.0; KEY_E 6.0 + same.
Post-crop: KEY_E 7.5 + INFLAM_COL 0.55 + RIM_PALE off 9.232, **KEY_E 6.0 9.123**, KEY_E 6.0 + same 9.171. u223 = u220c + KEY_E 6.0 (full frame).
u223 (u220c + KEY_E 6.0): 6.887 / 6.228 / 6.342, worse overall. By region (cell dE): lobe x 420-840 9.63 -> 8.82 (better), left skin x 0-420 3.53 -> 5.51 (much worse), right 3.28 -> 3.46. The tone fit moves skin at most ~15% per round (LUM 0.85-1.15), too slow for a 37% key change. Lesson: a global light change needs many tone rounds; prefer local changes. Running two more rounds (u223d, u223e) to see if the skin catches up.
Extra tone rounds on KEY_E 6: u223d 6.322, u223e 6.266; left skin stays 5.65 (vs 3.53), turning yellower. Global key change dropped. The lobe gain sat in one strip, x 540-660, y 780-1920: ref (110-135, 33-49, 26-46), ours (200,105,100). PROBE: it is the right lobe's inner lip (rim 0.5-0.9, swell 0.6-0.8) and the right gap wall (rwall 1, fill 1, painted as WALL_FAT). Local crops: RIM_PALE used to darken (0.0,0.05,0.8,0.25,0.05,0.04), WALL_FAT 0.5, both.
Post-crop: **RIM_PALE dark 9.338**, WALL_FAT 0.5 9.526, both 9.339. Next: darker rim (1.0, 0.18,0.035,0.03), dark rim + INFLAM_COL 0.55, darker rim + INFLAM_COL 0.55.
Post-crop: **darker rim 9.243**, dark rim + INFLAM 0.55 9.317, darker rim + INFLAM 0.55 9.245. u224 = u220c + RIM_PALE=0.0,0.05,1.0,0.18,0.035,0.03 (full frame).
u224 (u220c + dark rim): 5.729 / 5.692 / **5.666**, new best at 22 s. Regions: lobe 9.63 -> 9.30, left 3.53 -> 3.44, right 3.28 -> 3.19. A local albedo change keeps the skin, unlike a light change.
Next crops (x 240-840, post-scored): dark fill (FILL_EMIT 0, FILL_COL/COL2 0.30,0.06,0.04; the pale line between strands), smooth lobe (LOBE_CRACK and LOBE_LUMP2 off), INFLAM_GLOSS 0.7.
Post-crop (x 240-840): base 8.326, **dark fill 7.912** (rejected at 21.5 s on raw scores, which were misleading), smooth lobe 8.663, INFLAM_GLOSS 0.7 8.287. Next: fill darker 0.18, lighter 0.45, dark fill + gloss.
Post-crop: fill 0.18 7.969, fill 0.45 7.921, **dark fill 0.30 + INFLAM_GLOSS 0.7 7.869**. u225 = u224c + FILL_EMIT 0, FILL_COL/COL2 0.30,0.06,0.04, INFLAM_GLOSS 0.7 (full frame).

u225 (u224c + dark fill FILL_EMIT 0, FILL_COL/COL2 0.30,0.06,0.04, INFLAM_GLOSS 0.7): 5.404 / 5.386 / **5.368**, new best at 22 s (was 5.666). Regions: left 3.44 -> 3.32, lobe 9.30 -> 8.66, right 3.19 -> 3.19. The post-scored crop (7.87 vs 8.33) predicted the gain.
Remaining at 22 s (medians ref vs ours): right lobe mid (104,53,24) vs (142,74,61), bottom (110,40,24) vs (171,84,84): ours too bright and too blue, with specular sparkle the reference lacks; left lobe orange (221,60,10) vs (254,81,31). Crops k2a-k2d on u225c: INFLAM_COL 0.55,0.06,0.02 / 0.45,0.05,0.015, SKIN_SPEC 0.1, INFLAM_COL 0.55 + INFLAM_GLOSS 0.4 (k2z = base).
k2 crops (post-scored, x 420-840, base k2z 8.812): INFLAM_COL 0.55,0.06,0.02 8.834, 0.45 8.912, SKIN_SPEC 0.1 8.917, INFLAM_COL 0.55 + INFLAM_GLOSS 0.4 8.850. All worse: the lobe colour is not the gap. Worst cells are shape: the reference's orange is raised rounded strands in a Y over the seam, ours flat patches with the fill strip showing between them. Probe: the tan strip at x 545-548, y 200-280 is fill (fill 1, vein 0, cutz 0.65), rendered (194,148,109) where the reference shows mauve (210,133,151); lower down the dark fill is right. k3 crops: FILL_ROUGH 0.7, mauve FILL_COL 0.40,0.16,0.20, both, LEG_VEIN amp 0.7 mm soft 0.25.
k3 results (base 8.812): FILL_ROUGH 0.7 8.825, mauve fill 8.772, mauve + rough 8.768, **LEG_VEIN amp 0.7 mm soft 0.25 8.746**. k4: both; amp 1.0 soft 0.3; brighter mauve 0.50,0.22,0.27 + amp 0.7; mauve + amp 1.0.
k4 (base 8.812): **mauve rough fill + LEG_VEIN 0.7 mm/0.25 8.679**, amp 1.0/0.3 8.756, brighter mauve + amp 0.7 8.749, mauve + amp 1.0 8.703. u226 = u225c + FILL_ROUGH 0.7, FILL_COL/COL2 0.40,0.16,0.20, LEG_VEIN vein_22.0_dx25,0.0007,0.25 (full frame).
u226: 5.385 / 5.375 / **5.350**, new best at 22 s (u225c 5.368). Regions: left 3.32 -> 3.38, lobe 8.66 -> 8.58, right 3.19 -> 3.14. The crop predicted -0.13 on the lobe; the full frame gave -0.08 there. Gains at 22 s are small now; moving to 22.5 s from u226c (vein_22.5_dx25 traced with CAM_SIM simst_22.5, CAM_DAZ 49.5, VEINMAP_DX -25).

## 22.5 s
Reference 22.5 s: the camera pans right (the wound ~200 px further right), the orange network thinner and a darker red. vein_22.5_dx25.npz: mask 61,798 px, cover 0.0168 (22 s: 146,893, 0.0359). u227 = frame3.sh 22.5 49.5 from u226c, LEG_VEIN vein_22.5_dx25,0.0007,0.25.
u227 (22.5 s, from u226c): 5.719 / 5.713 / **5.629**. The traced orange came out thin: at 22.5 s the strands darken to ~(162,27,0) and the default orange rule kept 51k of their ~123k px. New VEINMAP_ORANGE='rmin,gmax,bmax,rgmin' in veinmap.py; '150,110,90,100' traces the strands cleanly (vein_22.5_dx25_o2: mask 135,457 px, cover 0.0338). Crops on u227c x 300-720: base, o2 map, o2 + VEIN_EMIT 2.5, o2 + VEIN_EMIT 1.0.
Also seen at 22.5 s: a pink glowing column in the blurred background at x ~920 (reference grey-brown shadow); the left skin has yellow-green patches (left 3.75).
k5 (22.5 s crops, post-scored): base 9.536, o2 map 10.452, o2 + VEIN_EMIT 2.5 9.915, **o2 + VEIN_EMIT 1.0 9.372**. The darker 22.5 s strands want less glow. k6: o2 + EMIT 0 / 0.5 / 1.0 with VEIN_COL 0.75,0.01,0; old map + EMIT 1.0.
k6: o2 + EMIT 0 10.653, EMIT 0.5 9.552, EMIT 1.0 + VEIN_COL 0.75 9.378, old map + EMIT 1.0 9.756. Best stays o2 + VEIN_EMIT 1.0 (9.372). u228 = u227c + LEG_VEIN vein_22.5_dx25_o2,0.0007,0.25 + VEIN_EMIT 1.0 (full frame).
u228: 5.441 / 5.391 / **5.350**, best at 22.5 s (u227c 5.629). Regions: left 3.75 -> 3.50, lobe 8.94 -> 8.61, right 3.12 -> 2.87. Probe of the right background (x 940-1000): plain skin, swell ~0, colour already close to the reference. Two extra tone rounds u228d/u228e for the left skin's yellow-green patches.
Tone rounds: u228d 5.313, **u228e 5.287** (left 3.43, lobe 8.59, right 2.76), best at 22.5 s.

## 23 s
Reference 23-24 s: the same strand network, now dark red-brown (median (118,35,26) at 23 s), the camera panning further right. A colour mask (R-G > 70, B < 70, R > 100) also takes lobe patches, so u229 reuses the 22.5 s map (vein_22.5_dx25_o2, in skin coordinates, camera-free) with VEIN_COL 0.35,0.03,0.015, VEIN_EMIT 0, VEIN_ROUGH 0.5: frame3.sh 23.0 50 from u228e.
u229: 5.890 / 5.840 / **5.834** (left 3.90, lobe 9.54, right 2.74). The strands rendered tan (raw (127,84,45)) where the reference is dark red (117,20,0). Probe: vein 1 there, and VEIN_COL is mixed last, so not the fill. It is the 19 s clot problem again: with no emission the dark strands take the lit lobe's light through the skin's subsurface scattering. Crops k7 on u229c: VEIN_SSS 0, 0.2, 0 + VEIN_COL 0.5,0.05,0.03.
k7 (23 s crops x 300-720, base 10.805): VEIN_SSS 0 11.290 (strands now dark red (92,22,11), ref (117,20,0)), VEIN_SSS 0.2 10.846, SSS 0 + VEIN_COL 0.5 10.789. Right colour, worse score: the strands sit in the wrong place. Side by side (also 22.5 s u228e): the reference's seam is closed, the strands lie on top of it as raised tubes; ours keeps a ~2 mm trench between the swollen lobes (LEG_SWELL 2 mm, fill at skin level) with the 0.7 mm strands down in it, reading as flat paint on the trench walls. k8: VEIN_SSS 0 + LEG_VEIN amp 2 mm / 3 mm (soft 0.3), SSS 0.2 + 2 mm, 2 mm alone.
k8 (23 s, base 10.805): LEG_VEIN 2 mm + SSS 0 14.166, 3 mm + SSS 0 17.614, 2 mm + SSS 0.2 13.208, 2 mm 12.507. Raised that high the leg mesh steps the strands into stair blocks with stretched walls: a height map can't carry them.
New: strands as real tubes. match/strandtrace.py (mask -> skeleton -> centre lines in reference pixels, radius from the distance transform; 22.5 s: 124k mask px, 234 usable lines, radius median 11 px) and STRANDS='npz,sink,rscale' in scene_v2.py (each point cast along its camera ray onto the skin like the scabs, a bevelled curve through them, STRAND_COL/ROUGH/EMIT/SSS). Crops k9 at 22.5 s on u228e: tubes in place of LEG_VEIN (emit 1.0; emit 0.5 + darker), tubes on top of LEG_VEIN.
k9 (22.5 s, base k9z 9.354): tubes instead of LEG_VEIN, emit 1.0 9.680; emit 0.5 + darker 10.246; tubes over LEG_VEIN 9.548. The tubes have the reference's network shape, unlike any map version, but render too thin and pale salmon with white highlights. k10: rscale 1.5 / 1.8, STRAND_COL 1.0,0.06,0, rough 0.5, emit 2.5 / 4.0, and 1.5 over LEG_VEIN.
k10 (base 9.354): rscale 1.5 emit 2.5 11.118, 1.8 11.581, 1.5 emit 4.0 12.056, 1.5 over LEG_VEIN 11.217: thick tubes read as strings of glowing orange beads (the skeleton radius swings point to point). Added STRAND_RSMOOTH (running median of the radius). k11 (STRAND_COL 1.0,0.03,0, rough 0.6, RSMOOTH 7, no LEG_VEIN): rscale 1.0 / 1.25 emit 1.0, 1.25 emit 0.5, sink 0.6 rscale 1.25.
k11 (base 9.354; STRAND_COL 1.0,0.03,0, rough 0.6, RSMOOTH 7, no LEG_VEIN): rscale 1.0 9.701, 1.25 9.692, 1.25 emit 0.5 9.869, sink 0.6 rscale 1.25 9.666. Tubes set aside: they draw the right network but lose on cell means to the map, which already fills the cells where the reference's strands sit. They stay available (STRANDS) for a later look at the closed-seam geometry.
23 s: tone rounds u229d/u229e on u229c with VEIN_SSS 0 + VEIN_COL 0.5,0.05,0.03 (k7c 10.789 vs 10.805).
u229 tone rounds (VEIN_SSS 0, VEIN_COL 0.5,0.05,0.03): u229d 5.765, **u229e 5.754** (left 3.80, lobe 9.43, right 2.74), best at 23 s.

## 23.5 s
u230 = frame3.sh 23.5 50.5 from u229e (same strand map and colour).
u230: a 5.7xx / **b 5.732**; a container restart killed round c mid-render. Relaunched it from u230b as u230f (new tag, round.sh).
u230a 6.160, u230b 5.732, **u230f 5.656** (left 3.45, lobe 9.14, right 3.43), best at 23.5 s.

## 24 s
u231 = frame3.sh 24.0 51 from u230f (same strand map and colour).
u231 (24 s, from u230f): a 6.124, b 5.991, **c 5.917** (left 3.82, lobe 9.59, right 3.15). Tone rounds u231d/u231e running.

## 26 s (healed scar, pull back)
Reference 26-30 s: the stitches are out; a thin raised pink ridge along the seam with a rough pink halo, hairy skin,
the camera pulling back to the whole calf against the blue sky (28-30 s: the lower leg from behind, walking, grey
shorts, blue socks, white sneakers). 0-5 s is the stitching itself (fewer stitches, a thread to the needle) in a wide
shot with the shorts, the other leg and a sneaker.
26 s camera: CAM_SIM from the scar's ends (ref56 cut ends -> (638,540), (587,1315)): 0.78187,-0.06336,227.39928,
0.06336,0.78187,168.31413 (scale 0.78). camorbit on the leg's left outline (the right edge is off frame): daz -40
beta 0 rms 4.7 px; daz -30 beta -14 6.7 px (one edge leaves daz/beta in a valley).
New: NO_THREAD=1 hides the thread objects.
Container restart killed u231d mid-render; relaunched the two tone rounds as u231g/u231h.
u231g 5.898, **u231h 5.883**, best at 24 s.
u232 (26 s, first try) = frame3.sh 26.0 -40 from u231h: CAM_SIM from the scar ends (refvid simst_26.0.txt, private), CAM_BETA 0, NO_THREAD 1, LEG_VEIN off, LEG_SWELL 0.8/0.9/0.4 mm, INFLAM_COL 0.75,0.25,0.28, FILL_COL/COL2 0.70,0.28,0.30 (pink ridge).
u232a: 39.589. Wrong camera and wrong skin maps. The leg sat at x 0-695 with the scar on its right outline (reference: x ~330 to past the frame, scar facing the camera). camorbit.py's silhouette disagreed with the real leg mask at this zoom (it reported daz -40 at 4.7 px; legmask at daz -40 puts the left edge off frame). Scanning daz with legmask.py instead (scratchpad lmtest.sh): daz +30 beta 0 gives left edges 376/336/320 at rows 450/900/1500 against the reference's 364/334/326. Lesson: check a big camera change with legmask, not camorbit. The close-up tone maps (from u231h) smear into colour patches this far out; u233 starts from the hero frame's wide maps (3d_cache_v13e). u232 stopped after round a.
u233 = frame3.sh 26.0 30 from 3d_cache_v13e, same healed-scar settings as u232.
u233a: **6.182** (sky 3.01, rest 7.578; u232a 39.589). Leg outline and scar now line up. Left to do: the reference's scar sits in a wide raised pink halo (~120 px across), ours is a thin pink line; a smeared orange-purple patch low on our leg (the v13e maps' edge); the reference's skin is hairier. Tone rounds b, c running.
u233: a 6.182, b 6.214, **c 5.130** (sky 3.02, rest 6.059), first 26 s best. Crops k12 on u233c (x 420-840, y 240-1500) for the scar's halo (reference ~7 mm each side at ~8.4 px/mm; ours LEG_SWELL width 0.9 mm): swell 1.2 mm x 3.5 mm, 1.0 x 5.0, 1.2 x 3.5 + INFLAM_COL 0.80,0.20,0.25 + INFLAM_HALO_K 0.6.
k12 (base 4.712): **swell 1.2 x 3.5 mm 4.624**, 1.0 x 5.0 4.968, 1.2 x 3.5 + INFLAM_COL 0.80,0.20,0.25 + HALO_K 0.6 4.673. The reference's halo is narrower, a deeper pink-red, smooth. k13: 1.2 x 2.5; + INFLAM_COL 0.85,0.15,0.20; + LOBE_CRACK/LUMP2 off; 1.2 x 3.5 with both.
k13 (base 4.712): swell 1.2 x 2.5 mm 4.487, **+ INFLAM_COL 0.85,0.15,0.20 4.471**, + LOBE_CRACK/LUMP2 off 4.658 (the texture helps), 1.2 x 3.5 with both 4.946. u234 = u233c + LEG_SWELL 0.0012,0.0025,0.0010,0.4 + INFLAM_COL 0.85,0.15,0.20 (full frame).
u234: a 5.067, b 5.345, **c 4.814** (sky 3.02, rest 5.602), best at 26 s.

## 28 s
Reference: the healed scar is a faint thin pink line; the camera is behind the calf, knee (shorts hem) to ankle (blue sock), the other leg mid-stride. The scene has no foot, sock or sneaker yet (leg z 0..0.6). Camera: CAM_SIM from the faint scar's ends gave a leg 10-15 % too narrow; scaled x1.15 about the scar's centre (simst_28.0.txt, private) and legmask-scanned: daz 10 beta 0, edges 384-496 / 703-807 vs reference 384-480 / 754-817 (the ankle end ~40 px narrow: the profile is unfitted there).
u235 = frame3.sh 28.0 10 from u234c, LEG_SWELL 0.3 x 1.5 mm, INFLAM_COL 0.80,0.40,0.38.
u235a: 11.091 (sky 4.93, rest 18.84). The calf lines up, but: below z ~0.19 the leg is a smooth tube with streaked skin (the skin maps cover z 0.19-0.44 and one side only: they clamp beyond); the shorts render dark and blocky (reference: light grey cotton); the scar still reads as a raised cut (reference: a faint flat pink line); no sock. skin_maps.py now takes SM_TEXEL/SM_TH0/SM_U_SPAN/SM_V0/SM_V_SPAN; building whole-leg maps (texel 0.12 mm, z 0-0.6, all round) as 3d_cache_wide1.
3d_cache_wide1 built in 77 s (SM_TEXEL 0.00012, TH0 -3.6, U_SPAN 0.38, V0 0, V_SPAN 0.6). u235 stopped after round a (its rounds were fitting the clamped maps). u236 = frame3.sh 28.0 10 from 3d_cache_wide1 + SH_COL 0.45,0.45,0.50 (light grey shorts) + LEG_GAP_K 0.4 (flatter scar).
u236a: **8.957** (sky 4.29, rest 14.84; u235a 11.09). The whole-leg maps removed the streaks. Left: the shorts are a flat pale box with a straight hem (reference: grey cotton, folds, a hem that drops to the left); the scar is a whitish raised ridge (reference: a thin red-pink line); no sock; the other leg (mid-stride, top right in the reference) shows only as a blurred sliver. New: SOCK='z_top,thick_mm,r,g,b' (a sleeve offset off the leg, knit noise, sheen); 28 s sock cuff at z ~0.065 (from the scar's scale, 3.47 px/mm).
u236: a 8.957, b 8.804, **c 8.635** (rest 14.12). Medians ref vs ours: shorts (160,158,175) vs (130,133,137); sock (112,131,189) vs none (149,110,77, skin); scar line (171,107,87) vs (172,119,109). Crops k14: shorts x 300-1080 y 0-600 (base, SH_COL 0.60,0.58,0.70, 0.75,0.72,0.88); sock x 300-900 y 1500-1920 (base, SOCK 0.065,2.0 with 0.20,0.28,0.70 / 0.30,0.38,0.85).
k14: shorts crop base 24.223, SH_COL 0.60,0.58,0.70 23.374, **0.75,0.72,0.88 22.942** (still a flat shell: no folds or seams; the other leg's shorts are skin in ours); sock crop base 10.761, SOCK 0.065 dark blue 10.473, light blue 10.478: the cuff sits ~115 px low (reference y ~1760) and renders whitish (sheen). k15: cuff z 0.090-0.105, deeper blue 0.12,0.20,0.65, sheen 0-0.1, thickness 2-3 mm.
k15 (sock crop, base 10.761): **cuff 0.098, 2 mm, 0.20,0.28,0.70, sheen 0.1 8.946**; 0.098 2.5 mm deeper blue 9.046; 0.090 sheen 0 8.986; 0.105 3 mm 9.530. u237 = u236c + SH_COL 0.75,0.72,0.88 + SOCK 0.098,2.0,0.20,0.28,0.70 + SOCK_SHEEN 0.1 (full frame).
u237: a 8.194, b 8.209, **c 8.118** (u236c 8.635). Sock in place but greyish; the lower leg ~25 % narrow. New LEG_LOW_K='z0,z1,k' in leg.py (base radius x k below z0, smoothstep to 1 at z1): legmask at 0.10,0.24,1.35 gives rows 1300/1500/1700 at 440-759 / 448-751 / 456-751 against the reference's 450-783 / 480-754 / 480-754. Crops k16: lower leg x 300-900 y 1080-1920 (base, LOW_K 1.3, + sock 0.10,0.18,0.75); scar x 480-720 y 600-1200 (base, swell 0.1 mm + FILL_COL 0.70,0.25,0.22, + LEG_GAP_K 0.15).
k16 (post cell dE): leg base 7.269, LOW_K 1.3 **7.117**, +sock 0.10,0.18,0.75 7.229 (bluer sock loses); scar base 2.995, swell 0.1 mm + FILL_COL 0.70,0.25,0.22 **2.973**, + GAP_K 0.15 2.978. u238 = u237c + LOW_K 1.3 + that scar.
u238: a 8.149, b 8.129, **c 8.050** (28 s best). Still: shorts a flat pink shell, scar a raised pale lumpy ridge (reference: flat thin pink double line), sock grey (reference light periwinkle), the far leg missing at the right. k17 crops: scar without LOBE_LUMP2/LOBE_CRACK (+ detail 0, + pinker fill); shorts SH_COL 0.42,0.42,0.55 / 0.30,0.30,0.42 / + far leg OL_SH_END 640 OL_K_TOP 600 OL_K_Y0 700 OL_SHIFT 75; sock 0.32,0.38,0.80 / 0.42,0.46,0.85 + sheen 0.3.
k17 (post cell dE): scar base 2.899, no lumps/cracks 3.041 (+detail 0 same), +pinker 3.099 -- the raised ridge scores better than a flat one. Shorts x 340-1080 y 0-700: base 21.427, SH_COL 0.42,0.42,0.55 22.613, 0.30,0.30,0.42 23.722, 0.42 + far leg to y 640 21.667 (far leg helps ~1, darker cloth hurts). Sock base 8.070, 0.32,0.38,0.80 8.114, 0.42,0.46,0.85 + sheen 0.3 8.374 (in the crop the sock colour is already close; it reads grey only in the full frame). k18 skin, lower leg: base 6.799, SKIN_ERY=0 7.024, SKIN_PIG 1.6 6.805, both 7.014. Hem measured (lowest cloth px per column): reference x 420-740 y 477 -> 589 straight down to the right, cloth also at x 820-900; ours level at ~460 to x 660 then the hero frame's V. New SH_TILT='dth0_deg,amp' in scene_v2.py; k19 tests it with flat knots.
k19 hem (x 340-1080 y 0-900; flat knots 0.416): base 17.194, SH_TILT 40,-0.015 17.203 (slopes down right, 25 px vs reference 47), -40 17.518 (wrong way), 40 + SH_F 0.035 16.713, far leg alone 16.519. k20 (+ far leg): 40,-0.03 F.035 16.247; 40,-0.025 F.05 15.837; 60,-0.03 F.035 16.272 (traces the hem line best, 461->566); 40,-0.015 F.035 16.038. k21: 60,-0.03 F.05 16.001; **40,-0.025 F.07 15.355**; 60 F.07 15.622; 60 F.09 15.425. u239 = u238c + k21b + far leg (OL_SH_END 640 OL_K_TOP 600 OL_K_Y0 700 OL_SHIFT 75).
u239: a 8.158, b 8.167, c 8.121 (u238c 8.050): rest 12.585 -> 10.880 but sky 4.45 -> 5.93 -- the round 0.07 flare skirts out over the sky on the left (reference: shorts flare only on the right). New SH_F_DIR='dth0_deg,k' (one-sided flare); k22 crops x 0-1080 y 0-900 from u239c.
k22 (from u239c, post cell dE x 0-1080 y 0-900): base 14.258; F .05 DIR 40,1 12.387; **F .04 DIR 60,1.5 11.885**; F .05 DIR 80,1 11.957; F .035 DIR 40,1 + TILT 60,-.03 12.794. u240 = u239c + k22b.
u240: a 6.953, b 6.950, **c 6.914** (28 s best; sky 4.12, rest 10.43). Still: shorts pinkish, flat and blurred at the top, hem flatter than the reference's; the far knee/shin missing under the far shorts; sock grey, no shoe; scar a raised pale ridge. k23 crops: POST_DOF sharper top, SH_COL 0.55,0.55,0.68 + sheen 0.3, SH_TILT 40,-0.035, SH_COL 0.62,0.62,0.74.
k23 (from u240c, x 0-1080 y 0-900): base 11.865; POST_DOF sharper top 11.864 (no effect in crop post); SH_COL .55,.55,.68 + sheen .3 11.768; SH_TILT 40,-.035 12.096; **SH_COL .62,.62,.74 11.745**. k24: far knee OL_K_DX -250 / -400 slope .1 / -250 skin material, crop x 640-1080 y 300-1100.
k24 (x 640-1080 y 300-1100, + SH_COL .62): base 10.176; **OL_K_DX -250 8.733**; -400 slope .1 12.374; -250 skin material 9.196. Seen: the reference has sky between our shorts' right edge (~(860,300) -> (760,610)) and the far leg; our one-sided flare covers it. Far knee in the reference x 950-1080 y 620-900. k25 (x 340-1080 y 0-1100): knee DX -300, flare .03, DIR 40, slope .4.
k25 (x 340-1080 y 0-1100, SH_COL .62): DX -250 11.727; **DX -300 11.566**; -300 + F .03 12.309; -250 + DIR 40 11.877; -300 slope .4 11.875. u241 = u240c + SH_COL .62,.62,.74 + OL_K_DX -300. Our shorts still widen into a skirt at the hem where the reference's are a straight wide tube: new SH_F_POW (flare falloff up the leg, default 1.6, 0 = straight).
k26 (x 340-1080 y 0-1100, from u240c + SH_COL .62 + DX -300 = 11.566): **SH_F_POW 0 9.837**; 0.5 9.980; 0 + F .03 10.336. Straight tube wins; goes into u242 after u241.
u241: a 6.573, b 6.572, **c 6.551** (28 s best). Post only (match/postsweep.sh re-runs post.py on a raw render, seconds): the bottom vignette's blue weighting VIG_RGB_BOT 1.2,1.2,2.0 turned the sock grey (raw (73,81,117) -> posted (97,97,115), reference (105,123,178)). On u241c: VIG_RGB_BOT 1,1,1 6.512; + VIG_BOT 0 6.493; + BG_RIM_L= 6.417; + POST_REDLIFT= **6.413**; POST_DOF/POST_SHARPEN/BG_RIM_R changes ~0 (the soft look of the shorts is the untextured cloth, not blur: raw contrast at the top 0.59 vs 2.9 on the calf). New SH_TEX='crease_scale,crease_mm,weave_scale,crease_dark' (creases + weave on the shorts); k27 crops.
SH_TEX crops (x 340-1080 y 0-700, u241c + SH_F_POW 0; base 14.086): 25,2,800,.25 13.536; 40,3,.35 13.444; 15,4,.3 13.195; 8,6,.3 13.630; 10,5,.45 13.383; 15,6,.4 12.950; 15,8,.5 12.751; 18,7,.45 12.792; 15,6,.55 12.638; **15,6,800,0.7 12.533**; 15,8,.65 12.553; 12,8,.6 13.407. u242a 5.951 (straight shorts).
u242: a 5.951, b 5.946, c 5.933; post fixes (VIG_RGB_BOT 1,1,1, VIG_BOT 0, BG_RIM_L=, POST_REDLIFT=) on u242c **5.794** (28 s best). u243 = u242c + SH_TEX 15,6,800,0.7 + those post settings.
k31 scar (x 480-720 y 700-1150, u242c): base 2.348; INFLAM_COL .75,.30,.30 + GLOSS .2 2.422; + no LOBE_CRACK/LUMP2 2.476; INFLAM_COL .70,.25,.25 + no cracks/lumps + LEG_SWELL .0001,.0008,.0010,.4 2.557. By eye k31c is far closer (a narrow smooth pink band, no pale crusty lobes); the crop score is dominated by the skin around it (ours darker and browner than the reference's peach there). To be judged on a full frame.
u243: a 5.512, b 5.510, **c 5.504** (28 s best). The sock still reads grey: post's skin-fitted grade (r gain 1.11 pow .71, b .95 pow .74) pulls blue toward grey even with the vignette fixed: raw (73,81,117) -> (103,104,131), reference (105,123,178). Inverting the grade wants raw ~(71,99,167): k32 tests SOCK albedo .18,.42,1.0 (+ sheen .6) and .15,.35,.9.
u244 (+ sock .18,.42,1.0, scar INFLAM_COL .70,.25,.25 GLOSS .2 no cracks/lumps LEG_SWELL .0001,.0008): a 5.455, **b 5.444**, c 5.446 (28 s best); regions vs u243c: lobe 6.40 -> 6.25 (the narrow pink scar wins on a full frame), left/right same. Sock (100,117,148) vs reference (105,123,178). Worst cells: the shorts' left edge (x 300-360, y 0-240), right of the hem (x 840-960, y 420-480), the lower leg's left edge (x 420, y 1380-1560). New LEG_LOW_DIR='d0_deg,kd' (one-sided LEG_LOW_K, from the cut's line): legmask with 90,0.5 + LEG_LOW_K .10,.30,1.3 gives 1100 416-807 / 1300 432-783 / 1500 456-767 / 1700 480-759 against 424-817 / 450-783 / 480-754 / 480-754. Shorts by eye: the reference's hem slopes (330,473) -> (773,620), ours renders near level; its inner edge rises from that corner with sky between the legs; broad soft folds where ours streak; lavender grey vs our pinkish white. k33 crops: SH_TILT -0.05/-0.06, flare .03, DIR 90, SH_TEX scale 6.
k33 (x 240-1080 y 0-700, u244b; base 11.874): SH_TILT 40,-.05 13.817; 70,-.05 + F .03 14.754; 40,-.06 F .03 DIR 90 17.112; 40,-.05 + SH_TEX scale 6 14.521 -- tilting about 40 deg moves the hem toward/away from the camera, barely on screen. k34 (tilt about 90 deg = screen right, the side LEG_LOW_DIR 90 widened): 90,-.03 13.480; + knots .398 14.277; 90,-.045 knots .39 14.070 (hem y ~467 -> 583, reference 467 -> 617); 110,-.03 14.682. The slope is right now, but raising the left hem uncovers a green-yellow tone-map patch at the knee (fitted under the cloth), which crops cannot fix: u245 = u244b + k34c + LEG_LOW_DIR 90,0.5 + LEG_LOW_K .10,.30,1.3, letting the tone rounds refit it.
u245 (+ SH_TILT 90,-.045 knots .39 + LEG_LOW_DIR 90,.5 LEG_LOW_K .10,.30,1.3): a 6.722 b 6.695 c 6.583 -- worse (right 6.39 -> 9.83, sky 3.80 -> 5.22): the hem's right side hangs to ~y 740 (reference 620) and out over the sky, and the knee patch stayed. 28 s stays u244b 5.444; the shorts can come back later.

## 30 s (whole lower leg, sneakers)

Reference: the full lower leg down to a white lace-up sneaker (toe to the left, y ~1700-1920) over the periwinkle sock (y ~1600-1780), the far leg's knee and shin on the right with its own sneaker at (830-1080, 1500-1680), more of the shorts (pocket seam). Scar ends (a* rise over the row median, x 540-640): 28 s (587,756)-(599,1095), 30 s (583,796)-(608,1065): 0.80x, +3.3 deg. simst_30.0 = that scar-to-scar similarity applied to the (1.15-scaled) 28 s camera. legmask edges at daz 0: 700 376-695 / 900 408-735 / 1100 440-735 / 1300 472-711 / 1500 488-719 against the reference's 370-686 / 424-730 / 444-746 / 482-710 / 502-700 (daz 10 sits 30 px right). k35a: diagnostic full frame (32 samples) to place the ankle before modelling the foot and shoe.
k35a (30 s diagnostic, u244b env + simst_30 + daz 0 + the 30 s sky): the scar and the sock top land where the reference has them; below the sock our leg just continues as a tube (no foot), the far leg is a pink cone ending ~y 900 (reference: knee, shin and a sneaker at the right), the shorts wider than the reference's. New SHOE='dir_deg,len,heel_back,sole_z' in scene_v2.py: a lofted superellipse sneaker (domed upper, flat sole band by object z, five laces), SHOE_COL / SHOE_SOLE_COL / SHOE_ROUGH. k36: toe heading 150 / 165 / 135 deg.
k36 (sole z -0.075): the shoe sat ~290 px under the sock top, only its laces in frame; the reference's collar is ~110 px under it (~3 cm). k37 (sole -0.03..-0.04): placed; toe heading 180 (straight screen left) is closest (k37b: 180,0.28,0.08,-0.03). Still: ours greyer (crops skip the grade), the reference's sock bulges at the ankle where ours is a straight tube. New FARLEG='dx,dy,dz,rx,ry,rz[,mirror]': the far leg as a mirrored linked copy of ours (leg, hair, sock, shoe, laces), rotated about the knee; k38 tries three placements with OTHER_LEG=0.
k38 (mirrored FARLEG, k37b shoe, OTHER_LEG=0): a far shin reads at last; 0.22,0.35,0.02,-15,-25,20 best placed, but the mirror turned its toe right (the reference's far toe points left) and the copied scar shows on its calf. k39 (mirror 0): toe left; the far leg's top now sticks out above our shorts (no far shorts) and the scar still faces the camera. FARLEG now also copies the shorts (FARLEG_SHORTS=0 to skip) and the hair (type CURVES); k40 turns the far leg 60-90 deg.
k40-k41: Euler XYZ about the knee swung the spun leg round behind ours (k40) or laid it ~45 deg (k41; reference ~21). FARLEG now spins about the leg's own axis first, then tilts; it prints FARLEG/NEAR px (knee, ankle, heel, toe) and CAMDUMP (C, f, r, u, F_PX) for offline fitting. 30 s camera: C (-0.92,-1.42,0.24), F 5333 px. Fit of the far leg (least squares, mirror 0) to the reference's shin (960,900) (1050,1150), toe (830,1640), heel (1110,1560): 0.623,0.595,0.045,-0.157,-0.51,24.0 (10-40 px). k42a renders it.
k42a: the fitted far leg stands where the reference's does, its sneaker toe-left at the right edge; its shin reads straighter and narrower than the reference's bent-knee one, and the copied shorts' hem floats. u246 = first full 30 s frame: u244b env + simst_30 + daz 0 + SHOE 180,0.28,0.08,-0.03 (SHOE_COL .9,.9,.88) + OTHER_LEG=0 + that FARLEG.
u246 (first 30 s): a 10.782, b 10.743, **c 10.678** (sky 8.72, rest 12.79). The near leg's outline matches. Off: the far leg's knee ~150 px right (y 700: ours centre ~1030, reference 880) and its shin too upright (the reference's knee is bent); our shorts flare out over the sky on the right; the sneaker bulky, greyish, no defined sole; the sock a tube (reference short and bunched); skin more mottled. Far-leg refit with a z 0.42 target (880,700): 0.683,0.722,0.036,-3.479,-2.309,21.413 (25-55 px). k43: that refit, and with SH_F .015/.025 without SH_F_DIR.
k43 (full-frame crops from u246c, after post): base 10.773; far-leg refit 11.134; + SH_F .015 no DIR 12.359; + SH_F .025 12.479 (narrow shorts bare the far thigh). u246c cell map: worst top right (x 900-1080 y 0-240, 53-61: the reference's far shorts, ours sky), the right column y 240-600 (41-48), the right x 900-1080 y 1200-1560 (38-52: our far shin runs straight down where the reference has sky; its shin leaves the frame's right edge by y ~1270), the shorts' left edge (x 240-360, ~30), the shoes along the bottom (16-22). Shin-line fit (knee (870,720), z .30 (950,930), z .15 (1040,1150), ankle (1150,1450), toe (830,1640) at weight .4): 0.762,0.861,-0.057,-41.160,13.816,-50.202 (shin within 35 px; a 41 deg stride tilt). k44: it, with and without the copied shorts.
k44 (shin-line far leg, from u246c): with the copied shorts 10.184, without 10.127 (base 10.773); the far shin slants like the reference's. The copied shorts tilt with the shin and hang at the knee: new FARSHORTS='dx,dy,dz,rx,ry,rz' gives them their own placement (no stride tilt); k45 tries three.
k45 (FARSHORTS, from u246c): 0.5,0.75,0,0,0,0 10.291; 0.45,0.8,0.05,0,0,-20 10.688; **0.55,0.7,-0.03,-10,0,0 10.118** (no far shorts 10.127: our near shorts already cover most of where the reference's far shorts hang). u247 = u246c + shin-line FARLEG + FARSHORTS k45c. New SHOE_SOLE='h,flare' (a separate cupsole slab under the upper, copied with the far leg); k46 crops x 0-1080 y 1300-1920.
k46 (sole crops x 0-1080 y 1300-1920, from u246c): base 10.360; SHOE_SOLE 0.022,0.06 10.694; 0.03,0.08 10.681 — both worse, left off. By eye the shoe is still a bulky grey dome; the reference is a low white leather sneaker with a padded collar and a bunched periwinkle sock.
k47 (shoe form crops, same window, from u246c without the far leg; base k47z): SHOE_FORM a .75,.35,.35,1 + COL .92; b form only; c COL .95; d .6,.3,.3,.95 + COL .92.
k48a: SOCK_BUNCH=4,3,0.03,0.095 (new knob: slouched sock rolls).
k47 result (post cell dE, base k47z 11.427): a 11.167, b 11.188, c 11.356, **d 11.093**; k48a SOCK_BUNCH 11.529 (worse, off). Shoe after the grade measures (182,163,157) against the reference white (253,252,249): it needs a bluer, maximal albedo. k49 (with far leg, from u246c): z base; a form d + COL .9,1,1; b COL 1,1,1; c heading 200; d heading 215.
k49 (base k49z 10.360): **a form d + COL .9,1,1 9.811**; b COL 1,1,1 9.865; c heading 200 10.329; d 215 10.253. The shoe still tops out at ~200 against the reference 253 and stands too low (the sock shows ~135 px against ~95). New SHOE_EMIT=k (self-glow in the shoe colour). k50: a form .85; b/c EMIT .3/.6; d form .85 + EMIT .4 + heading 210; e width 1.1.
k50: a form .85 9.999; b EMIT .3 9.027; **c EMIT .6 8.683**; d .85+EMIT .4+heading 210 9.134; e width 1.1 10.050. u247a all 10.035 (u246a 10.782). k51: EMIT .9/1.2/1.6, .9+rough .6.
k51 (form d, COL .9,1,1): EMIT .9 8.497; 1.2 8.396; 1.6 8.337; .9+rough .6 8.495. The shoe now reads white; it still stands too low (sock too long in view). k52 (EMIT 1.2): a hscale .8; b 1.0; c lighter sock .21,.47,1; d .8 + sole_z -0.015.
k53 (k52a + FARSHOE): 25,0,0 8.081; **40,0,0 8.025**; -25 8.438; 0,-25,0 8.070. u247b all 10.035 (tone round b flat). The far shoe still sits ~140 px high and looks too near; FARSHOE takes an optional shift dx,dy,dz. k54: 40 + dz -.06; 55; 40 + dy .06 dz -.04; 40,-20 + dz -.04.
k54: **40 + dz -.06 7.999**; 55 8.103; 40 + dy .06 dz -.04 8.230; 40,-20 + dz -.04 8.232. k55 (40, drops): dz -.10; -.14; dx .04 dz -.10; dy -.06 dz -.10.
k55 (40 + drops): dz -.10 8.431; -.14 8.406; dx .04 dz -.10 8.063; dy -.06 dz -.10 8.042 — keep dz -.06. **u247c all 10.005** (a 10.035, b 10.035; u246c 10.678). u248 = u247c + SHOE_COL .9,1,1 + SHOE_EMIT 1.2 + SHOE_FORM .8,.3,.3,.95 + FARSHOE 40,0,0,0,0,-.06.
u247c by eye: near shorts too pink (ref (180,172,186), ours (169,152,155)), hem flat; the far leg and the near shorts blurred by the post far layer (POST_FAR_SIGMA 14). Sharper far layer scores worse while the shapes are off (sigma 8 10.058, 4 10.084, off 10.092). k56 (shorts window 0,0,1080,760 from u247c): z base; a SH_COL .68,.74,.96; b .66,.70,.88; c a + SH_TILT 60,-.035.
k56 (shorts window): z 16.010; **a SH_COL .68,.74,.96 15.278**; b .66,.70,.88 15.507; c a + SH_TILT 60,-.035 15.279. By eye the near shorts reach ~150 px too far left (the reference hugs the thigh, its left edge slanting x 460 -> 350 down to the hem at y ~540; ours sits at x ~240) and an orange tone-map patch shows at the knee. k57 (with a): SH_F .02; .01; SH_F_DIR 147,1; -33,1 (30 s camera looks from dth ~-123, so the silhouettes are near 147 and -33).
k57 (with SH_COL a; base k56a 15.278): SH_F .02 20.197; .01 21.709; F_DIR 147,1 20.484; -33,1 24.530 — narrower shorts bare the far leg behind them and score far worse. Our left edge stays at x ~240-270 even with no flare: the thigh itself is off. The reference thigh climbs up-right from the knee (bent knee); ours goes straight up. New LEG_BEND=z0,kx,ky in leg.axis (screen right at 30 s ~ (0.84,-0.54,-0.12)). k58: .40,.17,-.11; .40,.30,-.19; first + SH_F .025; .36,.25,-.16.
k58 result: .40,.17,-.11 11.427; **.40,.30,-.19 9.845**; first + SH_F .025 14.940; .36,.25,-.16 9.928 (from 15.278). u248a all 9.100 (u247c 10.005). k59: .40,.42,-.27; b + SH_TILT 60,-.035; .40,.30,-.40; .40,.30,0.
k59 (from k58b 9.845): .40,.42,-.27 11.016; + SH_TILT 9.913; .40,.30,-.40 10.815; .40,.30,0 10.621 — keep .40,.30,-.19. k60 (with it): hem knots .43; .445; z0 .42; SH_F .05.
k60 (bend .40,.30,-.19): **hem .43 9.748**; .445 9.972; z0 .42 10.350; SH_F .05 11.596. u248a by eye: the far shorts hang ~40 px (y 790 against 700) below the reference and hide the far knee; the far leg is softer. k61 (window 540,500,1080,1300 from u248a, with the k60a shorts): z base; FARSHORTS dz 0; +.03; +.03 rx -20.
k61 (far shorts window): base 10.149; **FARSHORTS dz 0 9.977**; +.03 10.092; +.03 rx -20 10.328. u248b all 9.105. u249 (queued after u248c, from its cache) = u248 + SH_COL .68,.74,.96 + LEG_BEND .40,.30,-.19 + SH_KNOTS .43 + FARSHORTS .55,.7,0,-10,0,0.
**u248c all 9.087** (a 9.100, b 9.105). u249 started. u248c by eye (mid leg): our scar reads as a pale raised double ridge where the reference shows one flat pink-red healed line; our skin is speckled grey-brown where the reference is smooth warm tan. k62 (scar window 450,650,850,1150 from u248c + u249 settings): z base; LEG_GAP_K .2; 0; .2 + INFLAM_HALO_K .6.
k62 (scar window): base 4.876; LEG_GAP_K .2 4.887; 0 4.906; .2 + HALO .6 4.873 — the 60 px cells barely see the scar; left as is. u248c cell map (90x160 px cells, Lab dE): worst is the top right (x 900-1080, y 0-480: 58, 45, 37), where the reference has the far shorts (dark lavender) and ours sky; then shorts cells x 180-540 y 0-320 (19-31) and the shoe row y 1600+ (16-27).
**u249a all 6.776** (u248c 9.087): the bend and shorts cut the top-left shorts cells from 27-31 to 5-19 and the top-right from 58 to 21. The old tone map now shows an orange band at the knee below the raised hem (rounds b/c refit it). Far layer blur sweep on u249a: sigma 20 6.759, 8 6.801, 4 6.816. The far calf is placed right but dark: (100,74,60) against (160-183,115-130,85-108). New FARLEG_FILL=strength,az,el: a sun light-linked to the far leg only. k63 (window 640,560,1080,1300): z; 2,-120,30; 4,-120,30; 3,-60,40.
k63 (far leg window, base 11.002): FARLEG_FILL 2,-120,30 10.289; **4,-120,30 10.265**; 3,-60,40 10.410. The sharp crop shows the far leg carries our scar too (it is a copy); the full frame blurs it away, left for now. k64: 8 and 14 at -120,30; 8,-150,20; 8,-90,50.
k64: FILL 8,-120,30 10.797; 14 11.490; 8,-150,20 10.370; 8,-90,50 10.367 — keep 4,-120,30. k65 (shoe window, from u248c + u249 settings + fill): z; SHOE len .32; 190,.34; .32 + width 1.1.
k65 result (shoe window, base 8.249): SHOE len .32 8.469; 190,.34 8.511; .32 + width 1.1 8.501 — keep 180,.28. k66: SOCK top .085; .075; .085 lighter.
k66 (sock): top .085 8.590; .075 8.823; .085 lighter 8.594 — all worse than 8.249, keep .098. u249b all 6.790 (flat). The knee band is not the tone rounds: skin_ery_fine holds a red line at z ~0.418 (the old hem) and a yellow-white streak above it (fitted where the reference shows shorts). New SKIN_ERY_ZMAX=z0,z1 fades both tone maps out above z0. k67 (knee window 300,450,800,750 from u249b): z; .40,.415; .39,.41.
k67 (knee window, base 8.931): SKIN_ERY_ZMAX .40,.415 8.548 (a faint red line left); .39,.41 8.650 (clean) — use .39,.41. u250 queued (after u249c, from its cache) = u249 + FARLEG_FILL 4,-120,30 + SKIN_ERY_ZMAX .39,.41. Skill: section 7, lessons from 30 s.
**u249c all 6.770** (a 6.776, b 6.790): 30 s best. u250 started. u249c samples: the reference shorts run from near-white on the lit left (239,220,221) to dark blue-grey on the right (68,68,84); ours are flat (188,174,185) to (126,116,120). k68 (shorts window from u249c): z; SH_F_DIR 60,.8; 90,1.5; SH_F .03 + 60,2.2.
k68 (base 9.557): SH_F_DIR 60,.8 11.417; 90,1.5 9.988; SH_F .03 + 60,2.2 9.949 — flare is not the flat shading. New SH_SHADE=dx,dy,dz,k (albedo x 1-k where the cloth faces d). k69: screen right (.84,-.54,0) k .5; .75; .75 + SH_COL .78,.85,1; (.6,-.8,0) .75 + that colour.
k69 (base 9.557): SH_SHADE .84,-.54,0 k .5 9.300; **.75 9.206**; .75 + SH_COL .78,.85,1 9.542; (.6,-.8,0) .75 + colour 9.230. k70: .9; (.72,-.7,0) .9; .75 + SH_COL .72,.78,1.
k70: .84,-.54,0 .9 9.173; **(.72,-.7,0) .9 9.021**; .75 + SH_COL .72,.78,1 9.242. u250a all 6.661 (u249c 6.770). k71: (.6,-.8,0) .9; (.72,-.7,0) 1.0; (.72,-.7,-.3) .9.
k71: **(.6,-.8,0) .9 8.969**; (.72,-.7,0) 1.0 9.049; (.72,-.7,-.3) .9 8.992. u251 queued (after u250c) = u250 + SH_SHADE .6,-.8,0,.9. u250a far region by eye: the reference far knee is sharp and lit at x 740-1010 from y ~680; ours sits ~100 px right and blurred; far blur sweep on u250a still prefers 14 (6: 6.704, 3: 6.714). k72 (window 600,450,1080,1300 from u250a): FARLEG shifted ~3.7 cm screen-left (.731,.881); twice (.700,.901); first + FARSHORTS shifted too.
k72 (far window from u250a, base 10.309): FARLEG 3.7 cm screen-left 15.712; 7.4 cm 22.292; + FARSHORTS 16.603 — the far leg is not misplaced but mis-shaped (straight copy; the reference far knee is bent, thigh upright, shin swinging out). New FARLEG_BEND=z0,kx,ky bends the far copy (mesh + hair) above z0 in the near frame. k73: .40 with (.4,0), (-.4,0), (0,.4), (0,-.4).
k73 (base 10.309): FARLEG_BEND .40 (.4,0) 12.121 (knee bulges left like the reference, but scores worse); (-.4,0) 10.298; (0,.4) 10.545; (0,-.4) 10.262. Our far shorts hang ~50 px low and dark where the reference far hem is at y ~680 and lit lavender. u250b all 6.661. k74: bend (.2,0); (.4,0) + FARSHORTS dz .03; (.2,-.2) + dz .03; dz .03 alone.
k74 (far window, base 10.309): FARLEG_BEND (.2,0) 11.206; (.4,0) + FARSHORTS dz .03 12.357; (.2,-.2) + dz .03 10.794; dz .03 alone 10.301 — none beat the base; the far leg stays as in u250 (FARLEG_BEND off). 30 s stands at u250 (6.661) with u251 (SH_SHADE) queued.

## 0-5 s (stitching, wide)
Reference 0.5-4.5 s: the camera pushes in toward the hero frame while the stitches go in: 0.5 s one stitch with the thread running off to the left, 1.5 s four, 2.5 s ~eight, 3.5 s all twelve, 4.5 s all twelve and a cut thread tail at the bottom right, 5.6 s the snip. 0.5-2.5 s show the shorts, the far leg and a sneaker (the 30 s world). Walk back from the hero: 4.5 s first. Camera: ECC affine hero -> 4.5 s (camsim.py, rows < 1300) cc 0.932 (refvid/sim_4.5.txt, private); 3.5 s cc 0.887. k75: full-frame diagnostics from p105 with that CAM_SIM, SCISSORS 0, CAM_DAZ -3 / 0.
**u250c all 6.649** (a 6.661, b 6.661): 30 s best. u251 (+ SH_SHADE) running. k75 (4.5 s diagnostics from p105, post cell dE): daz -3 5.441; **daz 0 3.698**. By eye the p105 world is stale: thin, small stitches where the reference loops are thick and bright, brown stains from the hero tone maps (scissor-shadow corrections), the thread tail missing. k76: same camera from f070s (the 7 s world: unstained maps, hero-fixed lights) at daz 0 / 1.5.
k76 (4.5 s from f070s): daz 0 4.624; **daz 1.5 3.353** (stains gone). The 4.5 s reference stitches differ from the hero: thick bright loops reaching ~8 mm left / ~5.5 mm right of a wider dark gap, where 5.6 s shows thin short loops (ours match 5.6). New SUT_SPAN=kA,kB (rig.py) scales every stitch hole offset. k77 (wound window 300,300,900,1500, daz 1.5): z; SUT_SPAN 2,1.8; THREAD_R .0005; both.
- k77 result (4.5 s wound window, f070s, daz 1.5): base 5.420; SUT_SPAN 2,1.8 5.410 (loops wider, closer by eye);
  THREAD_R .0005 5.709; both 5.789. The reference gap is a wide bright-red band with a red-orange rim (ours a thin dark
  slit) and a straight thread tail runs to the bottom right. k78: WOUND_W .0024/.0034, TAIL_MM 40, on SUT_SPAN 2,1.8.
- u251a (30 s, SH_SHADE .6,-.8,0,.9): 6.494 (u250c 6.649).
- k78 result (on k77a): WOUND_W .0024 5.476, .0034 5.906 (wider gap reads dark magenta, not the ref's orange-red);
  TAIL_MM 40 **5.325** (the tail line lands where the reference's is); W .0024 + tail 5.390. k79: orange WOUND_DEEP.
- k79 result (on k78c): orange WOUND_DEEP .25,.06,.02;.12,.02,.006 5.451; .4,.1,.03;.2,.04,.01 5.570; the first at
  WOUND_W .0019 5.378. Hue reads closer by eye, the score prefers the old dark gap; kept the default.
- u251c (30 s): 6.491, the 30 s best (u251 a/b 6.494/6.498).
- u252 launch: 4.5 s full frame, f070s env + SUT_SPAN 2,1.8 + TAIL_MM 40, daz 1.5, REFSIM=sim, maps f071g.

## 0.5-3.5 s (stitching in progress)
- New knobs (scene_v2.py): SUT_KEEP=N keeps the top N stitches (path cut under the skin after stitch N's B hole);
  THREAD_LEAD='cx,cy,ex,ey,dz[,n]' adds the free thread off left (Bezier in hero pixels, pushed out of the skin).
- Camera: camsim gives 2.5 s (cc .870); 1.5 and 0.5 s fail against the hero (cc .64/.68), chain them from 2.5 s.
- k80a (2.5 s, f070s, SUT_KEEP 8, lead): 9.403. The lead sank into the leg (left skin nearer than the start's depth),
  fixed by walking lead points toward the camera; the reference stitches span more height and the gap is wider/redder.
- u252a (4.5 s full frame): 3.343 (k76 3.353).
- k80b/c, k81 (2.5 s): lead now lies on the skin. CAM_DAZ is azimuth: daz 0 8.978, -1.5 10.264, -3 11.422.
- k82 (2.5 s): the camsim affine framed ~1.12x too close (leg and wound longer than the reference's). Affine scaled
  about (540, 900): s .89 **7.014**, s .93 7.100. k83: s .85; SUT_SPAN 3,2.6 (the 2.5 s loops are wider than ours).
- u252b (4.5 s): **2.741**.
- u252c (4.5 s full frame): **2.309** (a 3.343, b 2.741). Kept as the 4.5 s best.
- k83 (2.5 s): s .85 7.894; SUT_SPAN 3,2.6 at s .89 **7.006**. u253 (2.5 s full frame, refvid/simz_2.5.txt = the
  s .89 affine, daz 0, SUT_KEEP 9, SUT_SPAN 3,2.6, lead) launched.
- 1.5 / 0.5 s cameras: camsim chained (2.5->1.5 cc .926, 1.5->0.5 cc .953) and composed with simz_2.5 into
  simz_1.5 / simz_0.5 (private, refvid).
- k84/k85 (1.5 s): SUT_KEEP 4 8.267, 5 8.262; WOUND_W .0024 10.385 (+orange 10.329); SUT_SPAN 4,3.4 8.264.
  The reference's 5 loops spread over ~1/3 of the cut where ours bunch at the top; far leg and shorts differ
  (ours: pale hard-edged far leg, black band). u254 (1.5 s full frame, SUT_KEEP 5) queued after u253.
- u253 (2.5 s full frame): a 6.330, b 5.487, **c 4.559**. Left: pale horizontal streaks over the skin (the reference
  is smooth with fine hair), a faint orange band low on the leg (old map edge), loops a little short. k86 (u253c,
  window 0,300,1080,1800): SKIN_CREASE=0 / SKIN_FLAKE=0 / SKIN_DETAIL=0. u254 (1.5 s) running.
- k86 result (2.5 s, u253c): z 4.157; SKIN_CREASE=0 4.143; SKIN_FLAKE=0 4.244; SKIN_DETAIL=0 4.251 (streaks stay).
  The low orange band is the 7 s maps' bottom edge (skin_ery rows ~0.91, z ~0.214). New SKIN_ERY_ZMIN='z0,z1' fades
  the tone maps in from below. k87: ZMIN .21,.23; + SKIN_RELIEF=0; + SKIN_CREASE=0 SKIN_SPECK=0.
- k87 result (2.5 s): SKIN_ERY_ZMIN .21,.23 4.251 (band gone by eye; z 4.157); + SKIN_RELIEF=0 4.239; + CREASE/SPECK
  off 4.244. Kept ZMIN for the visual artifact (a ~0.1 score cost).
- u254a (1.5 s full frame): 9.077 (sky 3.66, rest 11.03). Below z ~0.19 the leg leaves the f071g maps (V0 .19) and
  clamps into vertical streaks; the orange map-edge band shows too. k88 (u254a, rows 500-1920): z; SKIN_MAPS wide1
  (raw whole-leg maps); SKIN_MAPS u251c with the 30 s tone maps off.
- k88 result (1.5 s): z 6.000; SKIN_MAPS wide1 **5.835** (streaks and band gone); u251c maps, tone off 5.835. u254
  stopped after round a (its rounds would fit clamped maps); u255 = 1.5 s full frame from 3d_cache_wide1. Wide shots
  (0.5-2.5 s, like 26-30 s) need the whole-leg maps. k89a: 0.5 s test (SUT_KEEP 1, lead, wide1).
- k89a (0.5 s, SUT_KEEP 1): 9.752 but the loop was missing: the path (stub, B1 -> A1, A1 ~> B2, ...) starts at B1 and
  a global nearest search for B1 cut after the stub. SUT_KEEP now walks the holes in path order; THREAD_LEAD is its
  own curve from A1 (the reference's free thread meets the top stitch's left end). k90a (0.5 s), k90b (1.5 s) retest.
  u255 rounds b/c pick up the new code.
- k90 (fixed code): 0.5 s 9.757 (loop and lead now there); 1.5 s with wide1 maps **7.536**. u256 (0.5 s full frame,
  wide1, SUT_KEEP 1) queued after u255. Biggest 0.5-1.5 s miss: the far leg (ours a pale 2D tube, the reference a lit
  tanned calf with a white sneaker) and the shorts. k91a: 0.5 s with the 30 s far leg, shorts, sock and shoe knobs.
- k91a (0.5 s, the 30 s FARLEG/FARSHORTS/shoe set): 13.392 (window 0,300..): hard grey shorts tubes, far leg off;
  the 30 s stride does not carry to 0.5 s. k92/k93 (full window): z 13.059; far-leg colour OL_K_COL .36,.16,.09 +
  OL_COL .35,.35,.45 13.564; light near shorts SH_COL .68,.74,.96 + OL_COL .45,.45,.55 + OL_K_COL **11.319**.
  u256 (0.5 s) now carries these. u255a (1.5 s): 8.935.
- u255 (1.5 s full frame, wide1 maps): a 8.935, b 8.001, **c 7.372**. Shorts still dark (it predates the k93 shorts);
  u257 = u255c + light shorts, queued after u256 (0.5 s, running). k94a: 3.5 s test from u252c (4.5 s world).
- 3.5 s: k94a (u252c world, camsim affine) 5.619, framed ~1.12x close like 2.5 s; k95a (affine x.89 about (540,900)
  = refvid/simz_3.5.txt, TAIL_MM 20) **4.309**. u258 (3.5 s full frame, + SUT_SPAN 3,2.6) queued after u257.
- u256a (0.5 s): 9.950. Near shorts now too pale and pink and hang low (reference hem ~y 280 left rising right, grey
  with folds); the far foot's white sneaker (bottom right) is missing.
- k96 (0.5 s, top 800 rows, u256a): z 15.783; SH_COL .45,.48,.62 16.239; + hem raised (SH_KNOTS .46) 18.676; + SH_TEX
  19.284. All worse; the top's error is the shorts' and far leg's shape (and crops skip the far blur). Left as is.
  Skill section 8 (lessons from 0.5-4.5 s) added.
- u256 (0.5 s full frame): a 9.950, b 9.457, **c 9.217**. u257 (1.5 s + light shorts) running, then u258 (3.5 s).
- u257 (1.5 s, u255c + light shorts): a 6.645, b 6.555, **c 6.402** (u255c 7.372). u258 (3.5 s) running.
- u258 (3.5 s full frame): a 4.300, b 3.899, **c 3.529**. Every 0-5 s keyframe now has a full frame:
  0.5 u256c 9.217, 1.5 u257c 6.402, 2.5 u253c 4.559, 3.5 u258c 3.529, 4.5 u252c 2.309.
  Still different across them: the reference's open wound is wider and brighter red-orange (ours a thin dark slit);
  its loops are thicker and brighter; shorts (0.5-2.5 s) grey with folds, ours smooth and pale (or dark at 2.5 s);
  the far leg is a bent lit calf (ours a straight tube); the far foot's white sneaker (0.5-1.5 s) is missing; pale
  streaks in our skin at 2.5-4.5 s.
- k97 (3.5 s wound window 360,360,720,1460, u258c): z 5.007; WOUND_TOP_DARK=1 5.000; + orange deep 5.037; + WOUND_SPEC
  .4 4.973. Zoomed in, the reference's gap is ~3x ours: a flat, glossy red-orange bed with the loops and dash bars
  over it. k98: WOUND_W .0035/.0025 with a bright bed (WOUND_DEEP .45,.08,.03;.35,.05,.02 or .3,.05,.02;.2,.03,.01),
  WOUND_STOPS .05,.1.
- k98 (3.5 s wound, + TOP_DARK 1, SPEC .4): W .0035 bright bed 5.166; **W .0035 bed .3,.05,.02;.2,.03,.01 4.979**;
  W .0025 bright 4.986; W .0035 bright + STOPS .05,.1 5.159. The coarse cell score ties (k97c 4.973) but by eye the
  wide red bed (k98b) is far closer; ours keeps a pale lit right wall. k99: + STOPS .05,.1; + THREAD_R .0005; W .0045.
- k99 (on k98b): WOUND_STOPS .05,.1 **4.974**; THREAD_R .0005 5.275; W .0045 5.377. Wide wound set = WOUND_W .0035,
  WOUND_DEEP .3,.05,.02;.2,.03,.01, WOUND_TOP_DARK 1, WOUND_SPEC .4, WOUND_STOPS .05,.1. Chained full frames with it
  (fit3/chain_u259.sh): u259 3.5 s (u258c), u260 2.5 s (u253c + SKIN_ERY_ZMIN .21,.23), u261 4.5 s (u252c), u262 1.5 s
  (u257c), u263 0.5 s (u256c).
- u259 (3.5 s, wide wound): a 4.465, b 4.372, c 4.198 (u258c 3.529): worse, all in the frame's left column (+8 dE):
  the leg's left outline 21 px right. k100 (left edge crops): WOUND_W .0035 alone moves it 34 -> 55 px; the colour
  knobs do not. Cause: rig.setup's CAM_SIM re-solve aims at the cut's ends on the gap floor, after WOUND_W. Fixed:
  the re-solve uses the default width (0.0014) and the asked width is put back after (camera now identical, checked in
  plain Python). u260 stopped; the wide-wound frames redone as u264 3.5, u265 2.5, u266 4.5, u267 1.5, u268 0.5 s.
- u264 (3.5 s, wide wound set after the camera fix): a 3.499, b 3.501, **c 3.334** (was u258c 3.529). New best at 3.5 s.
- u265 (2.5 s, wide wound + SKIN_ERY_ZMIN .21,.23): a 4.673, b 4.395, **c 4.217** (was u253c 4.559). New best at 2.5 s.
- u266 (4.5 s, wide wound): a 2.401, b 2.210, **c 2.122** (was u252c 2.309). New best at 4.5 s.
- u267 (1.5 s, wide wound): a 6.435, b 6.448, **c 6.375** (was u257c 6.402). Small gain; new best at 1.5 s.
- u268 (0.5 s, wide wound): a 9.237, b 9.179, **c 9.139** (was u256c 9.217). New best at 0.5 s. All five early frames improved with the wide wound set.
- 0.5 s check: the post blur isn't the gap (POST_DOF_K no effect; POST_FAR_SIGMA 14 best). Cell errors sit at the top
  right (shorts, far leg), the leg's left edge, and the bottom right (no shoe). Our leg is ~6% narrower and ~16 px right
  of the reference's, so u269 renders with the camera affine scaled 1.06 about (490,1100) and moved 16 px left.
- u269 (0.5 s, camera x1.06): **a 8.898** (u268a 9.237). A container restart killed round b; resumed from u269a as
  u270b/u270c (u269b's partial files left in place, tag not reused).
- u270 failed at once (resume script lacked BLENDER; its tone maps for b were fine). Rendering them as u271b, then
  round c as u271c. u270c's cache is unused.
- u271 (0.5 s, camera x1.06, resumed from u269a): b 8.692, **c 8.642** (was u268c 9.139). New best at 0.5 s.
- New tool `tools/3d/match/legedge.py ref render`: near-leg edges per row, width ratio and centre shift. Against the
  best frames: 1.5 s 1.069 / -9 px, 2.5 s 1.00, 3.5 s ~1.035 (rows hitting the thread skipped), 4.5 s ~0.99.
  u272 = 1.5 s (u267c, camera x1.069, -9 px, lead remapped), u273 = 3.5 s (u264c, x1.035, -4 px). REFSIM=simy.
- u272 (1.5 s, camera x1.069): a 5.799, b 5.537, **c 5.474** (was u267c 6.375). legedge after: 0.993 / -0.3 px.
- u273 (3.5 s, camera x1.035, -4 px): a 3.903, b 3.745, c 3.580 (best stays u264c 3.334). Leg "rest" improved
  3.175 -> 2.703 but the sky went 4.63 -> 10.72: legedge says width 0.995 but centre +14 px (the leg now covers the
  left sky strip; the affine scale isn't a pure pixel scale about c). u274 = same camera moved 14 px right (simx_3.5).
- u274 (3.5 s, u273 camera moved 14 px right): a 2.970, b 2.738, **c 2.673** (was u264c 3.334). legedge 0.995 / -0.2.
  Left column now fine; the top-right column (far shorts and knee) is the biggest error: ours ~140/168 grey/knee
  against the reference's ~100/125, and our knee runs down to y ~900 where the reference's leaves the frame by ~600.
  Crops m01-m03 test darker OL_COL / OL_K_COL and a steeper OL_K_SLOPE.
- Far-leg crops at 3.5 s (window 760,0,1080,1000, base u274c): m01 base 10.787; darker OL_COL+OL_K_COL 11.099;
  +OL_K_SLOPE .5 8.260; **OL_K_SLOPE .8 6.863**; 1.0 6.935; .8+OL_SH_END 200 7.270 (open hem shows dark);
  .8+knee darker 7.048; .8+OL_K_DX -170 7.760. u275 = 3.5 s full frame with OL_K_SLOPE .8.
- u275 (3.5 s, OL_K_SLOPE .8): a 1.941, b 1.878, **c 1.868** (was u274c 2.673; sky 7.98 -> 2.27). New best at 3.5 s.
  Chain u276 (2.5 s from u265c) and u277 (4.5 s from u266c) try the same knee slope.
- u276 (2.5 s, OL_K_SLOPE .8): a 4.033, b 3.946, **c 3.879** (was u265c 4.217; sky 5.10 -> 2.74). New best at 2.5 s.
- Far-knee crops at 2.5 s (760,0,1080,1100, base u276c): slope .8 11.604, .6 10.535, **.5 9.832**, .4 10.009,
  .3 11.675. The best slope differs per moment (3.5 s .8, 2.5 s .5): the far leg moves. u278 = 2.5 s with .5,
  queued after u277.
- u277 (4.5 s, OL_K_SLOPE .8): a 2.735, b 2.623, c 2.588, worse than u266c 2.122 (sky 4.50 -> 7.22). Kept u266c;
  4.5 s needs its own slope (crops next).
- Far-knee crops at 4.5 s (760,0,1080,1100, base u266c): slope .25 (base) 4.449, .15 4.913, **.4 4.195**, .5 4.202,
  .6 4.241. u279 = 4.5 s with .4, queued after u278.
- u278 (2.5 s, OL_K_SLOPE .5): a 3.494, b 3.454, **c 3.410** (was u276c 3.879). New best at 2.5 s.
- Far-leg crops at 0.5 s (640,0,1080,1500, base u271c): base 16.529; OL_K_SLOPE .5 19.911, .1 16.749; OL_K_DX -250
  15.676. The far shorts read ~200 against the reference's ~80: OL_COL .07,.07,.09 + K_DX -250 **10.730**;
  .12 11.496; .045 10.421; K_DX -350 13.589; **K_DX -180 + .07 9.858**. u280 = 0.5 s with those, queued after u279.
- Far-leg crops at 1.5 s (640,0,1080,1500, base u272c): base 11.587; OL_COL .07 8.064; .07+K_DX -180 8.690;
  .07+OL_K_SLOPE .5 10.549; **OL_COL .05,.05,.065 7.912**. u281 = 1.5 s with it, queued after u280.
- u279 (4.5 s, OL_K_SLOPE .4): c 2.861, worse than u266c 2.122. Cause: my go scripts pass the azimuth as frame3's
  2nd argument and I gave 0; 4.5 s uses CAM_DAZ 1.5 (legedge: centre +14 px). u277 had the same bug, so its
  "slope .8 is worse at 4.5 s" isn't proven. 3.5 s also went 1.5 -> 0 at u273, but legedge re-centred it (u275 best).
  u282 = 4.5 s, daz 1.5, slope .4, queued after u281.
- u280 (0.5 s, OL_COL .07,.07,.09 + OL_K_DX -180): a 6.705, b 6.674, **c 6.656** (was u271c 8.642). New best at 0.5 s.
- New knob OL_SHOE='fx,fy,rx,ry[,dz,r,g,b,tilt,emit]': the far foot's white sneaker as an ellipsoid placed by frame
  pixel (hero pixel solved by projecting). Crops at 0.5 s (560,1440,1080,1920, base u280c): no shoe 9.199; grey
  shaded egg 11.7-12.4; white, no emission 11.225; emit .6 8.819, 1.2 7.725; **880,1900,280,150 tilt -25 emit 2
  6.829**. u283 = 0.5 s with it, queued after u282.
- u281 (1.5 s, OL_COL .05,.05,.065): a 4.393, b 4.337, **c 4.329** (was u272c 5.474). New best at 1.5 s.
- OL_SHOE at 1.5 s (560,1600,1080,1920, base u281c): none 3.331; 920,1990,280,110 3.430; **920,2010,300,120
  tilt -15 emit 2 3.168** (only the shoe's top shows). u284 = 1.5 s with it, queued after u283.

### u282 (4.5 s, correct azimuth daz 1.5, OL_K_SLOPE .4)
- u282c all 1.899 (was u266c 2.122). New best for 4.5 s. legedge: rows match within 2-10 px except y 1100, where the reference has a gap in the leg (thread/shadow), so the -38 px mean is that one row.
- Lesson confirmed: with the right azimuth, the far-knee slope fitted on a crop carries to the full frame.

### u283 (0.5 s from u280c, OL_SHOE=880,1900,280,150,0,1,1,1,-25,2)
- u283c all 6.554 (was u280c 6.656). New best for 0.5 s. legedge width ratio 0.993, centre shift -1.3 px.
- The emissive far shoe fitted on a crop carries to the full frame, but only gives about 0.1 overall: the big errors at 0.5 s are still the near shorts and the stitch loops.

### u284 (1.5 s from u281c, OL_SHOE=920,2010,300,120,0,1,1,1,-15,2)
- u284c all 4.339 vs u281c 4.329: no gain on the full frame (the crop's 0.16 gain did not carry). u281c stays best for 1.5 s.
- Next: near shorts at 0.5 s (top cells 17-30). Ours are smooth pale lilac; the reference's are grey cotton with creases and a stitched hem. Crops sh05a-d test SH_TEX / greyer SH_COL / SH_SHADE on 0,0,1080,700.
- sh05 shorts crops (post cell dE, 0,0,1080,700, base u283c): none 11.434; SH_TEX 12.048; +greyer 12.606; +SH_SHADE 12.949. Texture is not the problem at 0.5 s.
- Measured instead: the hem row per column (first skin row) is ref 288,294,300,304,306,324,352,394,438,488 at x 200..650 vs ours 321,310,302,296,292,291,295,305,352,494, so the reference's hem is high on the left and drops right; ours is level then dips. And the frame's top-left (0-120, 0-250) is sky in the reference but shorts in ours (flare too wide on the left).
- sh05e-h: refit SH_KNOTS dth -60..40 (two px->m scales), plus SH_F_DIR=90,0.8 or SH_F=0.012 for the left flare.
- sh05e-h scores: knots A (2.5e-4 m/px) 11.217; knots B (1.5e-4) 11.323; A + SH_F_DIR=90,0.8 10.580 (best); A + SH_F=0.012 11.323. The left flare matters more than the hem. sh05i-l push the flare: F_DIR 90,1.0 / 120,0.9 / 90,0.8+SH_F .015 / 60,1.0.
- sh05i-l: SH_F_DIR 90,1.0 10.376 (best); 60,1.0 10.465; 120,0.9 10.666; 90,0.8+SH_F .015 10.746.
- Still off: our shorts widen to the top-left (outline x ~60 at row 0) where the reference's narrow (~150). New knob LEG_SIL_TOPL='z0,z1,amp' (rig.py) tapers the leg's left side above z0, and the shorts follow. Crops sh05m-p test it.
- sh05m-p (LEG_SIL_TOPL): .42,.60,.02 10.064; .42,.60,.04 9.977 (best); .42,.52,.03 10.065; .40,.60,.06 10.468. Crop total 11.434 -> 9.977.
- u285: full 0.5 s from u283c with SH_KNOTS refit + SH_F_DIR=90,1.0 + LEG_SIL_TOPL=0.42,0.60,0.04.
- u285c all 6.004 (was u283c 6.554), sky 5.54 -> 4.07. New best for 0.5 s. legedge unchanged (ratio 0.993, shift -1.3 px): the left taper did not move the camera.
- Lesson: when a region scores badly, measure its outline (hem row per column, which corner is sky) before trying materials; texture/colour tests on the shorts all lost, geometry won 1.4 on the crop.
- 1.5 s has the same pattern: hem row ref 88,130,134,138,144,180,236,302,380 at x 100..700 vs ours 171,147,132,123,119,121,131,168,383 (ours a V, ref high-left dropping right). Next: crops of the 0.5 s shorts fix at 1.5 s.
- sh15a-d (1.5 s shorts, 0,0,1080,700, base u281c): none 8.236; full 0.5 s fix 8.231; 1.5x knots 8.371; knots only 8.210. The hem now lines up at 1.5 s but the crop barely moves: the hem is not the big error there.
- Found instead (0.5 s and 1.5 s): the WOUND sits up-left of the reference's (0.5 s: ours top (475,650) bottom (520,1145) vs ref (515,710) (550,1190); 1.5 s ~70 px high, ~30 px left). The leg outline matches (legedge), so the camera scale-up that fixed the leg width (simy) put the cut ends off. Since the camera re-solve pins the cut's ends to CAM_SIM-mapped points, fix: move CAM_SIM so the wound lands right, then turn the azimuth (CAM_DAZ) to put the outline back. Crops wd05a-d (0,600,1080,1500).
- wd05a-d (0.5 s wound placement, 0,600,1080,1500): base 4.639; CAM_SIM moved (+35,+52, x0.98) 7.317; + daz -3.75 8.574; + daz -2.5 7.844. Moving the camera drags the far leg, lights and shoe (all fitted to the current camera) and loses far more than the wound gains. Camera stays; the wound offset is left as a known difference.

## Dec 21: scoreboard and the late frames
Best "all" per time: 0.5 6.004 u285c | 1.5 4.329 u281c | 2.5 3.410 u278c | 3.5 1.868 u275c | 4.5 1.899 u282c | 8.0 1.965 | 9.0 1.858 | 10.0 2.095 | 11.0 1.903 | 12.0 1.927 | 13.0 2.298 | 14.0 2.709 | 15.0 3.443 | 16.0 4.305 | 17.0 4.875 | 18.0 5.207 | 19.0 5.296 | 19.5 5.204 | 20.0 5.109 | 20.5 5.103 | 21.0 5.201 | 21.5 5.333 | 22.0 5.350 | 22.5 5.287 | 23.0 5.754 | 23.5 5.656 | 24.0 5.883 | 26.0 4.814 | 28.0 5.444 | 30.0 6.491 u251c.
- 30 s cell map (Lab dE, 120 px cells): worst are the far knee (x 720-1080, y 480-840: 16-30) and the near shoe (y 1560-1920: 13-32). Post-only POST_FAR_SIGMA 14/6/2/0: 6.491/6.547/6.562/6.565, so the blur only hides a misplaced far leg.
- Shoe outline (white mask, row: x range): ref 1840: 198-640, 1880: 116-670; ours 1840: 406-800+, 1880: 321-800+. The reference's toe heads down-left toward the camera; ours heads left and sits ~200 px right. Crops sho30a-d: SHOE dir 180 / 200 / 215 / 200 with len .30 heel .05.
- sho30a-d (post cell dE, 0,1500,1080,1920, base u251c): dir 180 9.923; 200 9.723; **215 9.389**; 200 len .30 heel .05 9.805. All still too far right and short (row 1910: ref 46-721; ours 270-820 at 180, 394-654 at 215). sho30e-h: longer shoe, heel moved forward (190/.34/0; 190/.36/-.03; 205/.36/-.02; 180/.34/0).
- sho30e-h: 190/.34/0 10.015; 190/.36/-.03 10.392; 205/.36/-.02 10.591; 180/.34/0 9.675. By eye: at 30 s the camera has orbited, so SHOE dir 180-190 runs the shoe up-right BEHIND the leg in the picture; only ~215 points the toe down-left as in the reference. sho30i-l: 230 / 245 / 230 len .32 / 230 + fuller SHOE_FORM.
- sho30i-l scores: 230 **9.234** (best); 245 9.287; 230 len .32 9.825; 230 + SHOE_FORM 1.1,.3,.3,1.15 9.854. At 230-245 the toe points at the camera (the reference's heads down-left); the reference's sneaker is also broader with a low crumpled sock where ours is a tall tube. Small gain; u286 = u251c + SHOE=230,0.28,0.08,-0.03 (full 30 s).
- 17/20/24 s error maps: the error is in the two wound columns (x 360-720), skin elsewhere 2-8. Column means (rows 600-1300) agree within ~20 px in position, so these frames lose on detail: stitch placement, the red clots, the lips' texture (ours pore-speckled and thinner, the reference's smooth satin ridges with a deep shadow to the right).
- **u286c all 6.293** (u251c 6.491): new 30 s best. But it is all sky (3.50 -> 2.97: the old shoe's heel covered sky cells at the bottom right); rest got slightly worse (9.721 -> 9.883). The shoe's shape (broad sneaker, toe down-left, low crumpled sock) is still unmatched.

### Late-frame lips (20 s, crop 300,300,900,1000, base t205c, post cell dE)
- lip20a base 8.728; LOBE_LUMP2 off 8.418; + LOBE_CRACK off 8.006; + INFLAM_GLOSS .4 **7.738**. The fine bump layers fitted at 19 s ("bark") read as pore speckle here; the reference's lips are smooth satin. lip20e-h push gloss .7 / INFLAM_SMOOTH 1 / LOBE_LUMP_DETAIL 1.
- lip20e-h: gloss .7 7.828; smooth 1.0 7.739; lump detail 1 7.738; all three 7.817. Plateau at lip20d (7.738). u287 = t205c + LOBE_LUMP2= LOBE_CRACK= INFLAM_GLOSS=0.4 (full 20 s, daz 47).

- u287c (20 s, t205c + LOBE_LUMP2= LOBE_CRACK= INFLAM_GLOSS=0.4): all 5.086 (a 5.109, b 5.097), the new best at 20 s (was t205c 5.109). Small, but the crop gain carried over. Next: same lip settings at 24 s and 17 s.
- Lip crops (300,300,900,1000), both bump layers off + gloss 0.4: 24 s 9.364 -> 8.713 (base u231h); 17 s 7.815 -> 7.799 (base f174d, too small to render). u288 launched: full 24 s from u231h with the lip change (best there u231h 5.883).
- u288c (24 s, u231h + lips off/gloss 0.4): all 5.711 (a 5.726, b 5.716), the new best at 24 s (was u231h 5.883). Lip crops launched at 22.0 (u226c), 22.5 (u228c), 23.0 (u229e), 23.5 (u230f).
- Lip crops (lips off + gloss 0.4): 22.5 s 8.615 -> 8.237 (u228c); 23.0 s 9.281 -> 8.521 (u229e); 23.5 s 8.736 -> 8.268 (u230f). 22.0 s crop lp220o was OOM-killed: 8 Blender crops at once is too many for this container (~2.5 GB each), keep it to 6. Rerun as lp220p. Queued full renders u289 (23.0), u290 (23.5), u291 (22.5), one after another.
- u289c (23.0 s, u229e + lips off/gloss 0.4): all 5.563, the new best (was u229e 5.754). u290 (23.5 s) b 5.617 so far (best u230f 5.656). 22.0 s crop lp220p 8.956 -> 8.665; u292 (22.0 s from u226c) queued after u291.
- u290c (23.5 s, u230f + lips): all 5.608, the new best (was 5.656). u291c (22.5 s): 5.350, no gain, because I based it on u228c (5.350) rather than the real best u228e (5.287), which is u228c + two extra tone rounds (d, e) with the same settings. Lesson: always base on the best tag, and the d/e rounds are worth ~0.06 on late frames. Queued d/e rounds for u291 and u292 after u292c.
- u292c (22.0 s, u226c + lips): 5.498, WORSE than u226c 5.350. u291e (22.5 s, + d/e rounds): 5.312, still behind u228e 5.287. Keep u226c and u228e. The cell map shows u292c losing along the whole wound column, most at its top end (rows 0-120, +6 dE in one cell), outside the 300-1000 crop. Lesson: lip crops must cover the full wound length (300,0,1000,1920), or they miss what the change does at the ends. Launched full-height lip crops at 20.5 (u205c), 21.0 (u212c), 21.5 (u216c).
- Full-height lip crops (300,0,1000,1920; lips off + gloss 0.4): 20.5 s 7.416 -> 7.318 (too small to carry to a full frame, skipped); 21.0 s 7.467 -> 7.707 (loses); 21.5 s 7.592 -> 7.884 (loses). Full-height crops use more memory: 6 at once OOM-killed two, so run them 2-4 at a time. Net: the lip change is kept at 20, 23, 23.5, 24 s only. Queued d/e tone rounds on u288c, u289c, u290c.
- d/e tone rounds on the new bests: u288e 24 s 5.699 (from 5.711), u289e 23.0 s 5.553 (from 5.563), u290d 23.5 s 5.608 (no change). Tone rounds have run out of gain here (~0.01).
- 0.5 s wound, looked at side by side (u285c vs ref, full-res zoom): beyond the known offset (ours ~40 px left, ~70 px high), the wound itself differs. The reference's is a narrow deep-red wet strip: dark maroon left wall, bright red-orange right wall with white specular speckles, no pale rim. Ours is wider, matte orange-brown, with a pale beige rim down its right edge. A paste test (our wound moved +35,+52 onto our own frame) scored worse (9.64 -> 10.0), so the offset is not the first fix; the wound's look is. Crops wr05 (250,550,850,1350): WOUND_W .0025, RIM_PALE off, redder WOUND_DEEP, WOUND_STOPS .01,.04.
- 0.5 s wound crops (250,550,850,1350), cell dE: base 5.320; WOUND_W .0030 5.267, .0025 5.198, .0020 5.135; RIM_PALE off 5.325; WOUND_STOPS .01,.04 5.320; redder WOUND_DEEP 5.362; W .0025 + WOUND_SPEC .1 5.246. The cell score keeps rewarding a thinner wound, but ours sits ~40 px left / 70 px high, so a thinner wound mostly just shrinks the misplaced area. New tool match/woundalign.py: per row it centres on each image's own wound and compares Lab profiles +-45 px (position-free). Aligned dE: base 14.97; W .0030 14.24; W .0025 13.92; W .0020 14.04; + SPEC .1 13.17; + redder DEEP 13.13; RIM_PALE off / STOPS no change. Lesson: when the thing is misplaced, score its look with an aligned metric or the cell grid rewards shrinking it.
- Aligned mean profile (wr05wsd vs ref): the ref's lit right wall (+15..+25 px) is saturated orange-red (L 47-52, a 30-32, b 32) where ours is pale skin (L 57 a 23 b 23) = the "pale rim"; our core is darker and greyer (L 11.8 b 9 vs 16.7 / 16.6); the ref's left wall darkens over ~15 px, ours steps. The rim comes from the wall top keeping skin (wc fades in over wdepth .02-.10) plus pale first ramp stops; RIM_PALE is not it. Added knobs WOUND_WC='d0,d1' and WOUND_PALE='r,g,b;r,g,b' (scene_v2, defaults unchanged). Crops wr05x1-3.
- wr05x1-3: WOUND_WC 0,.03 and WOUND_PALE orange barely change anything (aligned 13.125 -> 13.106; pixel diffs <= 31 levels), so the "pale rim" is not the wall colour: in the aligned profile the reference's red region spans ~-10..+25 px, ours ~-8..+15, and our +20 px is plain lit skin. Width retest with SPEC .1: W .0030 cell 5.382 / aligned 13.594, .0035 5.474 / 14.756: wider is worse on both. Best set: WOUND_W .0025, WOUND_SPEC .1, WOUND_DEEP .30,.04,.02;.12,.01,.008 (cell 5.268 vs 5.320, aligned 13.13 vs 14.97). u293 launched: full 0.5 s from u285c with it (best u285c 6.004).
- u293c (0.5 s, u285c + WOUND_W .0025, SPEC .1, redder DEEP): all 5.960 (rest 6.732 -> 6.705), the new best (was u285c 6.004). 1.5/2.5/3.5 s use the same old wound (W .0035, SPEC .4); crops wr15/wr25 (200,400,900,1500) testing the new set.
- New wound set (W .0025, SPEC .1, redder DEEP) at the early frames, crops 200,400,900,1500: 1.5 s 5.157 -> 5.114 (u281c), 2.5 s 3.534 -> 3.350 (u278c). Queued full u294 (2.5 s from u278c, simz) then u295 (1.5 s from u281c, simy). 3.5 s crops wr35 running.

### Dec 22: new wound set carried to 2.5 s and 1.5 s
- u294 (2.5 s, from u278c, WOUND_W=0.0025 WOUND_SPEC=0.1 WOUND_DEEP=...): a 3.424, b 3.408, c 3.383 (was 3.410). New best.
- u295 (1.5 s, from u281c, same set): a 4.294, b 4.266, c 4.262 (was 4.329). New best.
- d/e rounds queued on both.
- u294 d 3.377, e 3.361: 2.5 s best is now u294e 3.361. Container restart cut off u295d; redone as u295f/u295g (new tags).
- u295 f 4.248, g 4.242: 1.5 s best is now u295g 4.242.
- u293 f 5.962, g 5.944: 0.5 s best is now u293g 5.944.

### Dec 22: 30 s healed scar
- By eye the reference's 30 s scar is a flat, soft pink-red band (~20 px) with a thin pale line inside; ours was a raised pale tube with two ridges and red only at the bottom.
- sc30 crops (window 450,650,850,1150 from u286c; post cell / woundalign 540,660 rows 790-1060):
  base 4.847 / 5.711; GAP_K .15 + LEG_LIP .00005 4.863 / 6.001; + LEG_SWELL .00003,.0025,.0005,0 + INFLAM_HB .03,.25,.6 4.927 / 2.675;
  GAP .06 + pale INFLAM_COL 5.009 / 2.827. Band colour profile: the reference's band ~(183,112,87) on skin (197,136,105), ours too light and blue (192,125,107).
- Darker: **d INFLAM_COL .46,.15,.09 4.797 / 2.504**; d + narrow swell .0018 4.847 / 4.707; .50,.17,.10 + halo 4.789 / 2.828; .40,.12,.07 + narrow + SMOOTH .5 4.867 / 4.720.
- From d: flat LEG_SWELL_Z/ZW 4.822 / 3.520 (the top half still shows no band); + GAP .08 4.827 / 3.531; + darker FILL_COL 4.831 / 3.486; + INFLAM_COL .42,.11,.07 4.857 / 4.174.
- u296 = u286c + set d (LEG_GAP_K .15, LEG_LIP .00005, INFLAM_HB .03,.25,.6, LEG_SWELL .00003,.0025,.0005,0, INFLAM_COL .46,.15,.09), full 30 s.
- **u296c all 6.282** (a 6.287, b 6.282; u286c 6.293): new 30 s best. Cell map (120 px): worst the near shoe (x 120-480 y 1680-1920: 30-34), far knee (x 720-1080 y 600-840: 23-30), far shoe (x 840-1080 y 1560: 25-30). By eye the reference's near sneaker crosses the frame, heel collar high at right (y ~1640, x ~800), toe at the bottom-left edge; ours sits ~70 px lower and points at the camera, so ~180 px of sock shows against the reference's ~80. sh30 crops (0,1300,1080,1920): SHOE 215,.30,.08,0; + FORM 1.2,.3,.3,1.05; 220,.32,.10,.01 + that; 230,.28,.08,.01 + 1.2,.3,.3,.95.
- sh30 (0,1300,1080,1920 from u296c, post cell; base z 7.715): a 215,.30,.08,0 7.825; b-d taller FORM 1.2 8.6-8.8 (bury the sock). e-h longer/wider/lower (205-215, .34-.40, FORM wscale 1.2-1.3) 8.5-8.8: closer by eye, but the far shoe (a linked copy sharing the mesh) turned and grew with it, and the shoe measured magenta (244,231,238) against the reference white (247,248,246). New FARSHOE_PRE=rz (turn the copied shoe about the ankle first). i g+PRE 15 8.240; j PRE -15 8.592; k i + SHOE_COL .92,1,.94 8.250; **l 215,.30,.08,0 + PRE 15 + COL 7.656**; from l: **m FARSHOE dz -.02 7.399**; n dz 0 7.614; o EMIT 2 7.897; p 212,.32 + PRE 18 7.758. q-t: dz -.03; dx .02; dy .02; PRE 25.
- q dz -.03 7.390; r dx .02 7.404; s dy .02 7.407; t PRE 25 7.435. u297 = u296c + SHOE 215,.30,.08,0 + SHOE_COL .92,1,.94 + FARSHOE_PRE 15 + FARSHOE 40,0,0,0,0,-.03: a 6.218, **b 6.209**, c 6.211 (u296c 6.282). New 30 s best u297b.
- fl30 (30 s far leg, window 540,450,1080,1300 from u297b; crops render without the post far-layer blur, so scores here are rough): z 10.280; FARLEG moved ~110 px screen-left 17.955 (and + POST_FAR_SIGMA 4: same); half 13.640: the far leg is not simply misplaced. FARLEG_BEND .40 with (.2,0) 11.048, (-.2,0) 10.274, (0,.2) 10.389, (0,-.2) 10.246: the bend sits under the shorts. The reference's far leg has a bent knee and muscular calf; ours is a straight copy of the near leg and carries the scar. Parked (needs modelling).
- 0.5 s (u293g) cell map: worst the right column (x 960-1080, y 0-600: 30-38) where the reference has a sky strip (x 1020-1080) and ours the far shorts/knee tubes; the far sneaker (y 1680+: 20-37), ref pure white, ours a khaki ellipsoid (184,168,143). Far shorts: ref blue-lavender (B ~20 above R), ours warm grey. New OL_RSH / OL_RK (far shorts / knee tube radii). ol05 crops (540,0,1080,1000): RSH .065; + RK .045; OL_COL .05,.05,.09; all three.
- ol05 (post cell, base z 12.094): RSH .065 12.206; + RK .045 12.414; **OL_COL .05,.05,.09 11.288**; all three 11.620; RSH .045 15.410, .03 22.610 (thinner far shorts bare worse things behind); .04,.045,.10 10.858; SHEEN 0 11.083; .04,.045,.10 + SHEEN 0 10.624; .03,.04,.11 10.291; .03,.035,.08 10.492; .05,.055,.12 10.801; **.02,.035,.12 10.191**; .025,.04,.14 10.359. Far sneaker (540,1500,1080,1920): base 7.320; OL_SHOE emit 5 6.558; 10 6.530. u298 = u293g + OL_COL .02,.035,.12 + OL_SHEEN 0 + OL_SHOE emit 8 (0.5 s, simy, daz 0).
- **u298 (0.5 s): a 5.459, b 5.454, c 5.442** (u293g 5.944): new 0.5 s best u298c. o15/o25: the same far-shorts colour at 1.5 s (u295g has OL_COL .05,.05,.065) and 2.5 s (u294e, default).
- o15 (1.5 s, from u295g, window 540,0,1080,1000): base 9.239, OL_COL .02,.035,.12 + SHEEN 0 **7.748**. o25 (2.5 s, from u294e): 8.122 -> **6.479**. Queued u299 (1.5 s) and u300 (2.5 s) with that colour.

## Dec 22: bluer far shorts, full renders at 1.5 s and 2.5 s
- u299 (1.5 s, from u295g, OL_COL .02,.035,.12 + OL_SHEEN 0): a 3.877, b 3.870, c 3.862 (was 4.242). Sky unchanged, rest 4.076.
- u300 (2.5 s, from u294e, same overrides): a 3.091, b 3.089, c 3.078 (was 3.361).
- Far-shorts colour is the largest single gain of the early frames. Next: extra tone rounds f/g on u298c, u299c, u300c.
- Tone rounds f/g: 0.5 s u298g 5.430 (from 5.442), 1.5 s u299g 3.850 (from 3.862), 2.5 s u300g 3.068 (from 3.078). Tone is near its floor; what remains is shape.
- sk05 far sneaker at 0.5 s (540,1500,1080,1920 from u298g, post cell, base z 6.519): bigger and moved left/up a-c 7.4-7.7 (cover sky); flat 110 px tilted -17 6.551, +17 7.184, -25 ry 120 6.854; colour .92,1,.94 or .88,1,.90 6.520 (no effect, emission dominates). Parked: the crop has no far blur, and the reference shoe is a heavily blurred sneaker with a grey lace band.
- Far-shorts sky strip at 0.5 s: the reference shows sky from x ~1010-1060 to the edge at y 100-500; our far shorts tube fills to 1080. Edge scan: the far shin's left edge already matches within 10 px (y 700-1200). ol05e (RSH .045) put the right edge near 1010 in a crop; crops lack far blur, so full frames: u301 OL_RSH .050, u302 .060 (from u298g, simy).
- u301 (RSH .050) 6.829, u302 (.060) 6.264 (u298g 5.430): the top-right sky strip opened (cells -5.5, -3.4) but the far shin slid ~140 px left (cells +20-29 at x 720-960, y 720-1320): the knee tube's offset used R_sh. Fixed: the knee is now placed from the default 0.085, so OL_RSH moves only the shorts' right edge. u303 (.060) / u304 (.050) queued from u298g.
- u303 (RSH .060, knee fixed) c 5.371; **u304 (RSH .050) c 5.335** (u298g 5.430; sky 4.12 -> 3.28). New 0.5 s best u304c. Cells: the strip helps at y 240-480 (-17, -12) but opens too wide at y 0-120 (+21): the reference's edge narrows upward (x ~1062 at y 100, 1010 at y 500), ours widens. New OL_RSH_TAPER (default 0.08) for the far shorts' widening toward the top; tp05 crops measure the edge for 0.3/0.6/1.0.
- tp05 edge crops (from u304c, 860,0,1080,640; raw crops have a black sky, so sky = black): far-shorts right edge at y 40/100/200/300/400 against the reference 1074/1062/1040/1016/1022: taper .08 1003-1042 (widens down, wrong way); .3 1049-1056; .6+ closed; RSH .045 T .45 1035-1026; .040 T .6 1014-994; **.042 T .8 1068/1060/1047/1033/1020** (within 2-17 px); .035 T 1.0 1024-971. u305 = u304c + OL_RSH .042 + OL_RSH_TAPER .8. At y 500 our knee fills to 1080 against the reference's 1010 (separate).
- **u305 (RSH .042, TAPER .8)**: a 5.040, b 5.043, **c 5.035** (u304c 5.335; sky 3.28 -> 3.05, rest 6.145 -> 5.818). New 0.5 s best u305c. Lesson: fit silhouette edges by measuring crop edges directly (geometry is reliable in crops, tone is not).
- 1.5 s far knee (kn15 edge crops from u299g, 600,300,1080,1300; the far knee's left edge at frame y 600-1200, reference 764/838/898/944/980/1024/1074): base 821-1053 (|err| ~19; 57 px right at the top); straight shifts can't follow the reference's curve (good top = 30-40 px left lower). New OL_K_BULGE='amp,yc,sigma' (hero px, pushes the knee left near its top): 90,450,250 8.9; **+ OL_K_SLOPE .28: 765/837/900/949/992/1034/1075, |err| 4.6**; slope .30 11.9; 110,450,300 + .29 11.4. u306 = u299g + OL_K_BULGE 90,450,250 + OL_K_SLOPE .28 (1.5 s, simy).
- **u306 (1.5 s, knee bulge)**: a 3.628, b 3.630, **c 3.621** (u299g 3.850). New 1.5 s best u306c.
- 2.5 s edge scan (u300g): every sky/leg edge already within ~10 px. Cell maps at 1.5 and 2.5 s share a bad column at x 480-600, y 600-1320 (12-17): the wound and stitches. Reference wound (2.5 s) mean (172,79,51), ~10.4k red px; ours (149,70,56), 7.4k: darker, narrower; its loops are thicker, flatter diagonals with long curved shadows, ours thin hooks. wd25 crops (400,560,700,1360): brighter WOUND_DEEP; WOUND_W .0031; both + WOUND_SPEC .3.
- wd25 wound crops at 2.5 s (post cell, base z 5.213): DEEP .42,.06,.025;.18,.02,.01 5.178; W .0031 5.477; both + SPEC .3 5.284; DEEP .55.. 5.211; + SPEC .3 5.182; **DEEP .42.. + W .0022 5.121**; DEEP .70.. 5.281. (cropscorep fixed: crops can come out 1 px narrow; the reference window now follows the crop size.)
- th25 thread crops (on wd25f, 5.121): THREAD_R .00045 5.322, .0006 5.749, THREAD_SHADOW_T 0 5.163, both 5.454. Thicker thread looks closer but our loops are hooks in other places (the reference's are flat arcs crossing the wound, rising right, with long curved shadows), so more white costs. The loop shape is the gap (suture sim), not width.
- u307 (2.5 s from u300g) and u308 (1.5 s from u306c) = + WOUND_DEEP .42,.06,.025;.18,.02,.01 + WOUND_W .0022.

### Dec 22: narrow bright wound in full frames
- u307 (2.5 s, from u300g + WOUND_DEEP .42,.06,.025;.18,.02,.01 + WOUND_W .0022): 3.049 (was 3.068).
- u308 (1.5 s, from u306c, same two): 3.599 (was 3.621). Small wins, kept. Next: same at 0.5 s (u309), then stitch-loop shape.
- Loop shape at 2.5 s (crops st25, window 400,560,700,1360 on u307c, base wd25f 5.121): SUT_TIGHT .3 4.888, .55 4.912, .8 4.985.
  Tighter loops read as the reference's flat arcs rising right (ours were tall arches with a right hook). Bracketing next.
- Bracket: SUT_TIGHT .2 4.910, .4 4.877 (best), .3 + SUT_TIGHT_EXIT -20 4.910, .3 + THREAD_R .0004 4.915.
  Queued full renders with SUT_TIGHT .4: u310 (2.5 s from u307c), u311 (1.5 s from u308c), after u309 (0.5 s wound).
- u309 (0.5 s, from u305c + the narrow bright wound): 5.023 (was 5.035). Queued u312 = u309c + SUT_TIGHT .4 after u310/u311.
- u310 (2.5 s, u307c + SUT_TIGHT .4): 3.050 (flat vs 3.049). Cell map: x 360-480 gains up to 1.2, x 480-600 loses 0.2-0.7 (rows y 480-1080):
  the tight loops lost the long shadows right of the gap. New knob SUT_LEAN (tip loops toward the camera: stand high, read flat); crops ln25.
- Lean crops (2.5 s, on u307c): SUT_LEAN .5 5.048, .8 5.009, .6 + TIGHT .2 4.802 (best; longer shadows right of the gap). Bracketing ln25d-f.
- Bracket: LEAN .8/TIGHT .2 4.828, .6/.3 4.802, .7/.12 4.818 -> plateau at LEAN .6, TIGHT .2-.3. Chose .6/.25.
  Queue: u311 (1.5 s TIGHT .4) running; u312 (0.5 s) changed to LEAN .6 + TIGHT .25; u313 (2.5 s from u307c, same) after.
