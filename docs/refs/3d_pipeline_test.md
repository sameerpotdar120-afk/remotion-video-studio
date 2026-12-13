# 3D pipeline test: Blender alone vs Blender models rendered in three.js (Dec 11)

Question from the creator: can we build models in Blender and then enhance them in three.js to reach the quality of
the "How Stitches Work" reference (`3d_stitches_analysis.md`)?

Test: one frame, the reference's 5.6 s moment (calf, stitched wound, white thread, scissors), built entirely from code
in Blender 5.3.1 (procedural skin, no outside textures or models), then rendered three ways at 1080x1920 on this
machine (4 CPU cores, 15 GB RAM, **no graphics card**). Scripts: `tools/3d_test/`. Renders stay out of git.

## Results

| Route | Time per frame (here, no GPU) | Look |
|---|---|---|
| Blender Cycles, 64 samples + denoise | **407 s** | best: soft skin glow (subsurface), soft contact shadows, clean fine hair |
| Blender EEVEE (its real-time engine) | 175 s | worse: lost the thread contact shadows and the depth in the wound |
| Blender model → baked textures → three.js | **2.7 s** (no anti-aliasing), **7 s** with 2× supersampling | very close to Cycles once AO is baked and a skin-wrap shader is added; slightly harder skin, harsher hair on the leg's edges |

For a 31 s video at 30 fps (930 frames): Cycles ≈ 105 h here, three.js ≈ 42 min (1x) or ≈ 1 h 50 (2× supersampled).
A desktop graphics card would cut both a lot; we have not measured one.

What the three.js route needed to get close:
- bake the Blender skin to 4K textures (colour, normal, roughness: ~50 s each) and ambient occlusion (2K, ~3 min);
- export the models as GLB (curves converted to meshes; hair as point lists rebuilt as tubes in three.js);
- match the light by numbers (sun 5.5 at the same direction, grey ambient, Blender "Standard" colour);
- PCF soft shadow map 4096 (the thread shadows came out as crisp as the reference's), Bokeh depth of field;
- a skin "wrap lighting" shader (red light bleeds past the shadow line) because three.js has no real subsurface;
- 2× supersampling to stop the hair and wound edges from going jagged.

## Verdict on the idea

three.js does **not** add quality on top of Blender. The best it does is match Blender after Blender's work has been
baked into textures; Cycles still renders skin a little better (real subsurface, softer bounce light). What three.js
adds is **speed** (60–150× here) and **code-driven animation** in the browser, the same way we already time
everything to the VO.

The catch: anything that changes over time must be prepared for three.js, either as shape keys exported as morph
targets (wound closing, swelling, scar) or as several baked texture states that the shader blends (open wound →
inflamed → collagen → scar). Glowing vessels, particles and overlays are easy in three.js directly.

The gap to the reference is now mostly **art, not the engine**: both our renders have darker, more orange skin with
too-visible long hairs, while the reference has lighter peach skin with large pale and red patches, short stubble
marks, a broad highlight band down the leg, and brighter, more reflective scissors. That is texture and lighting work
in Blender, and it carries into either renderer.

## Suggested pipeline

1. **Blender = the workshop:** model, sculpt, shape keys for every stage, bake textures and AO per stage.
2. **three.js = the renderer and animator** for the whole video: camera curve, stage blends, effects, VO timing,
   render to frames headless.
3. **Cycles only for hero frames**, or for everything if a GPU computer is available.

## Running the v2 stitches frame (tools/3d)

Blender 5.3.1 lives in `/opt/blender-5.3.1-linux-x64`. scipy was installed into Blender's own Python (it has numpy
and scipy but no PIL); `skin_maps.py` and `post.py` need PIL, so run them with the system `python3`.

1. `python3 tools/3d/skin_maps.py out/3d_cache_v7`: builds the skin textures (height, albedo, roughness, pigment,
   follicle list) into that folder (gitignored, ~37 s). Run it before the scene; `scene_v2.py` refuses to load without
   them. Point the scene and post at it with `SKIN_MAPS=out/3d_cache_v7`.
   Current build (v11g, Dec 12): `SM_STREAK_DARK=0.3 SM_PALE_TINT=1.5,1.9 SM_DARK_TINT=1.3,1.6 SM_TAN_COUPLE=0.3 SM_TAN_MID=0.35
   python3 tools/3d/skin_maps.py out/3d_cache_v11g`, then copy the fitted maps (`skin_detail/ery/speck/flakez.png`,
   `legmask.png`, `legmask_depth.npz`) from the previous cache, rename the new `skin_albedo.png` to
   `skin_albedo_raw.png` and run `python3 tools/3d/alb_match.py out/3d_cache_v10e out/3d_cache_v11g 115` so the
   broad tone the fitted maps were measured on is kept. Every other map is byte-identical to the defaults' build.
   Crease net (v11q, Dec 12, for p55): add `SM_CREASE_PIG=0.5 SM_CREASE_W=0.00011 SM_CREASE_SP=0.0026
   SM_CREASE_ST=0.45 SM_CREASE_HORIZ=6 SM_PIG_BLOB=0.3 SM_LEAN_SD=0.25 SM_DASH_L=0.00045` to the build above. It
   writes `skin_crease.png`, thin horizontal lines the scene adds to the pigment layer after the speck multiply
   (`SKIN_CREASE_K`, default 0.85; `SKIN_CREASE=0` turns it off). Measure direction with
   `python3 tools/3d/skin_orient.py x0,y0,x1,y1 ref.png ours.jpg[@ox,oy]` (reference ratio 2.6 in every box).
   Fine tone (v11r = v11q + this, for p56): `SKIN_MAPS=out/3d_cache_v11r TONE_FINE=1 python3 tools/3d/fit_skin_tone.py
   ref.png p55.jpg --only=tone` writes `skin_ery_fine.png` (384x512 texels, 10 px smoothing, lightness 0.8-1.2), a
   multiplier on top of `skin_ery`; it holds the sharp pale-to-tan edge left of the cut and the mottling along it.
   Check a skin change with `python3 tools/3d/skin_stats.py ref.png ours.jpg x0,y0,x1,y1 [--crop=X0,Y0]` (speck
   shares, and Lab colour-vs-lightness slopes at three scales).
2. `python3 tools/3d/fit_skin_tone.py <reference.png> <our.jpg> --update [--only=tone|speck|detail|flake]`: refits the
   broad tone map (`skin_ery.png`), the speck-density map (`skin_speck.png`), the texture-amplitude map
   (`skin_detail.png`: reference/ours band-pass amplitude, scales the relief and the albedo detail) and the big-flake
   zone (`skin_flakez.png`: where the reference has big pale dry flakes; the first run without `--update` sets it from
   the reference alone) in `SKIN_MAPS` from a full-resolution render.
   `cd tools/3d && python3 fit_outline.py <reference.png> --rows=200:1876:60` refits the calf outline
   (`rig.REF_SIL_TAB`) to the reference's skin/sky edges; refit after any camera, cut or rig change, then rebuild the
   legmask (step 3).
3. `python3 tools/3d/legmask.py $SKIN_MAPS/legmask.png 2`: which pixels see the leg and their depth (~60 s, once per
   camera solve); post.py uses it for the far-object blur and the thin-lens floor.
4. `blender -b --factory-startup -P tools/3d/scene_v2.py -- out.png 100 64`: the frame (percent, samples), all sharp
   by default (`DOF=1` for Blender's lens). `BORDER=x0,y0,x1,y1` renders a crop in reference pixels.
4b. `STEEL_MASK=1 blender ... -- out_steel.png 100 16`: the steel pass (steel and brass emit their camera depth, the
   rest is held out; ~2 min, nearly all scene build). post.py picks up `<render>_steel.png` (or `POST_STEEL`) and
   defocuses the scissors by depth (`POST_STEEL_K` 18, `POST_STEEL_MIN` 1.6 px for steel in front of the skin,
   `POST_STEEL_MAX` 12, `POST_STEEL_ZMAX` 0.52 m). Read it with cv2 (`IMREAD_UNCHANGED`): PIL and imageio drop
   16-bit RGBA PNGs to 8 bits.
5. `python3 tools/3d/post.py out.png out.jpg`: grade, focus (blur by row, side and depth, far objects on their own
   layer), sharpen, sky, vignette. For a crop, pass `POST_Y0`/`POST_X0` (its top-left in reference pixels).

Measuring: `measure.py` (lightness and texture per column), `specks.py` (dark speck count, length, angle),
`shadow_fit.py` (scissors shadow model: grid HB/HP heights, TW twist, INC/TILT key angles over ROI),
`key_fit.py` (key angles from ring B's blob and from the loops' shadows; thread from a DEBUG_THREAD dump),
`fit_rshape.py` (calf shape right of the cut through our render's own n.l-to-lightness transfer; refit after a key change),
`shadow_parts.py` (each scissor part's cast shadow outlined in its own colour on any image: which part is wrong),
`texture_amp.py` (fine/mid band-pass contrast and horizontal/vertical ratio per 60-px column), `blobs.py` (dark AND
pale features per region: count, contrast, size, elongation), `color_grid.py` (CIELAB delta E per cell on skin, a map
and the worst cells with dL/da/db), `thread_width.py`, `shadow_fit.py`,
`exposed.py <DEBUG_THREAD dump>` (thread points under the skin the camera can see). `DEBUG_THREAD=<npz>` dumps the
thread path and stops; `DEBUG_REFL=1` renders the steel as a direction probe (see the photoreal-3d skill).

Env knobs, defaults in brackets: `SKIN_RELIEF` (1.3), `SKIN_ROUGH` (1.0), `SKIN_COAT`/`SKIN_COAT_R` (0.08/0.42),
`SKIN_SPEC` (0.2), `SKIN_SHEEN` (0), `SKIN_PIG` (2.2), `HAIR_FRAC` (0.02), `SSS_SCALE` (0.0002), `WOUND_SPEC` (0.05),
`CLOT_SCALE` (260), `STEEL_COL` (0.45,0.75,1.0), `STEEL_R` (0.28), `STEEL_BEVEL` (0.0012), `THREAD_R` (0.00029),
`WOUND_W` (0.0014, the visible gap half-width, applied after the camera solve), `KEY_E` (9.5), `FILL_E` (0.45),
`FILL_COL` (0.78,0.90,1.20), `STRIP_E` (120, a glossy-only strip light), `WORLD_E` (0.22), `FSTOP` (9), `SC_UNION` (1),
`EXPOSURE` (-1.6: at -0.4 the lit skin clipped red at 1.0 in the raw render).

Added in the Dec 11 matching rounds: skin maps `SM_BUMPS` (0.22), `SM_STUBBLE` (0.9), `SM_STREAK` (1.5), `SM_LEAN`
(1.571, stubble round the leg), `SM_LEAN_SD` (0.40), `SM_DASH_L`/`SM_DASH_W` (0.00033/0.00009), `SM_PIG_BLOB` (0.6);
`SKIN_SPECK` (1), `SPECK_ALB` (0); cut `PUCKER_L`/`PUCKER_R` (0.00005/0); camera `DOF` (0), `FOCUS_T` (0.36), `FSTOP`
(6, with DOF=1); `KEY_ANGLE` (2.5); thread `THREAD_R` (0.00027), `THREAD_COL` (0.72,1.0,1.0), `THREAD_SHEEN` (0.6),
`SUT_DASH_RISE` (0.3), `SUT_DASH_DEPTH` (0.85); shorts `SHORTS` (1), `SH_Z`/`SH_DROP`/`SH_BACK`/`SH_W`/`SH_F` (hem fit),
`SH_COL` (0.05,0.05,0.065), `SH_SHEEN` (0.12); `OTHER_LEG` (1), `OL_D` (0.95), `OL_SHIFT` (75); steel
`STEEL_KICK_E` (0, a steel-only light), `STEEL_KICK_ANGLE` (20), `STEEL_KICK_DIR` (key|strip|x,y,z), `SC_RING_ROUND`
(0); shadow flag `FLAG` (image-space polygon `x,y;x,y;...`, '' = off), `FLAG_D` (0.15 m toward the key),
`FLAG_DENSITY` (0.85); thread braid `THREAD_BRAID` (0, bump strength), `THREAD_PITCH` (0.00045 m per twist); thread kick `THREAD_KICK_E` (14, a
thread-only cool sun), `THREAD_KICK_DIR` (cam|key|x,y,z), `THREAD_KICK_SHADOW` (1), `THREAD_KICK_ANGLE` (30), `THREAD_KICK_COL` (0.7,0.9,1.0);
`THREAD_SHADOW_T` (0.3, share of light the thread passes on shadow rays), `THREAD_TAPER`/`THREAD_TAPER_MIN` (1/0.3, radius
by depth at the holes), `SUT_DASH_DEPTH_LOW` (0.75, lower stitches' crossing depth), `THREAD_GAP_SPLIT` (1, the crossings in the gap as their own object, no thread kick), `THREAD_GAP_NOKEY` (1, and out of
the key: the walls' shadow), `THREAD_GAP_BELOW` (0.0008), `WOUND_PROF` (gap width multipliers along the cut, 'z:m,...', after the solve), `REF_ST` (per-stitch overrides,
'9:side_b=-5;3:slack=1.8'); skin detail and flakes `SKIN_DETAIL` (1), `SKIN_DETAIL_K` (1.0), `SKIN_FLAKE` (1), `FLAKE_K` (1.0),
`FLAKE_ALB` (0.35, albedo lift at full flake), `FLAKE_H` (0.000014 m, flake height); skin maps `SM_FLAKE_LO`/`SM_FLAKE_HI`
(0.0005/0.0018 m), `SM_FLAKE_ANISO` (4.0, stretched round the leg), `SM_FLAKE_CUT` (0.6), `SM_UND_ANISO` (2.0, broad undulation round the leg;
was 0.7, along it), `SM_UND_K` (0.4); scissors `SC_WIRE_A`/`SC_WIRE_B` (ring wire half-width px; B 11), `SC_RING_ROUND_A`/`_B`
(wire height / half-width; B 2.2, a round wire whose shadow fills the ring's hole as the reference's does).
Post: `POST_KERNEL` (disc|gauss), `POST_DOF`/`POST_DOF_R` (fitted knots, '' = off), `POST_DOF_X` (300,750), `POST_DOF_K` (48),
`POST_DOF_DF` (0.4857), `POST_FAR_MASK`/`POST_DOF_DEPTH` (from `SKIN_MAPS`), `POST_FAR_SIGMA` (14),
`POST_FAR_YMAX` (1300), `POST_SHARPEN` (1.25,1.0), `VIG_BOT` (0.8), `VIG_RGB_BOT` (1.2,1.2,2.0: vignette channel weights at
the bottom edge, warm), `VIG_BOT_POW` (8). Tone fit: `ERY_TOP` (60, first row used).

The grade in `post.py` is fitted on skin cells only of a render at these defaults. If you change the light or the
exposure, refit it: a gain/offset grade lifts the blacks, and fitting the steel with the skin turns dim skin yellow.

The cut (`leg.py`): each side is a steep wall topped by a quarter-round shoulder (`SHOULDER_R` 0.6 mm faces the key
and makes the bright rim, `SHOULDER_L` 1.5 mm faces away and darkens into the gap). The wound shading keeps the top
of the wall pale pink (cut dermis) down to the shadow line, then near-black maroon with clot blotches and no sheen.

**p51 (Dec 12): ring A split.** The fused half A keeps the flat ring (it casts the shadow); a round shell
(`SC_VIS_ROUND_A`, 2.0) hides it, casts no shadow and alone receives the steel kick (E 50, 60 degrees,
`STEEL_KICK_ONLY=_ring_vis`). Grid 1.55 (p49 1.56, p50 1.61); scissor block (180-780 x 1440-1680) 2.10 (p49 2.07,
p50 3.01). Ring A has the reference's round section and streak glints without p50's lit shank and dark shadow.

**p52 (Dec 12): sky, right edge, far leg, hem lining.** Post: the sky is a height profile fitted to every visible
blue patch (`BG_PROFILE`), the far layer's mask is grown 8 px (`POST_FAR_DILATE`) so the leg's own edge stays off it,
and the depth floor is grown 12 px over the sky (`POST_DOF_GROW`). Scene: the far leg's edge `OL_SLOPE` 0.10 /
`OL_SHIFT` 37, hem flare `SH_F` 0.021. All-cell grid (60 px, sky included) 2.068 (p49 2.234, p51 2.241); sky cells
3.69 to 2.48; top-right 25 cells 7.48 to 5.83; skin grid 1.55.

**p53 (Dec 12): the gap's opening moved 0.8 mm right (`GAP_DX`).** `fit_centre` back-projects the reference's gap
pixels onto the wound floor (3 mm down), so the opening rendered ~9 px left of the reference's on both edges in
every row while the loops (anchored to the line) matched. The offset moves only the opening, after the camera
solve. Gap edges now -1.9 / -0.4 px on average (were -9.1 / -8.7); all-cell grid 1.990 (p52 2.068).

**p54-p55 (Dec 12): skin detail turned horizontal.** The reference's 1-5 px detail runs 2.6x more along y than x in
every box; ours ran 1.5-1.8x. Relief 1.3 to 0.6 removed the excess vertical edges (p54), and a separate crease map of
thin, broken, mostly horizontal lines in the pigment layer (v11q, `SKIN_CREASE_K` 0.85) added the strands (p55):
ratios 2.25 / 2.14 / 2.37 in the right, left and lower-right boxes. Grid 2.020: the net also put lines on the pale
strip left of the dry band, which the reference keeps clean (band-pass std 2.28 vs 1.08).

**p56 (Dec 12): crease kept off the smooth zones, and a fine tone pass.** The crease is scaled by min(detail
amplitude, 1)^2, so the pale strip is clean again (1.48), and `skin_ery_fine.png` (fit from p55 at 4x the texels and
10 px smoothing) fixes the tone at ~20 px scale, including the edge of the dry band. All-cell grid 1.674 (p55 2.020),
skin grid 0.97 (1.60), skin p90 2.18 (3.15).

**p57-p59 (Dec 12): suture bars, stubble, right outline.** The lower crossings now sit at 0.4 of the cut's LOCAL depth
(it tapers to its ends; 0.75 of the full depth had buried the bottom two), lit by the key: six white bars wall to wall
as in the reference. Stubble dashes skewed toward faint (`SM_DASH_DARK=0.12,0.85,1.8`, cache v11s). The right outline
was refit to the reference's brightness edge (its hue turns blue ~5 px before it brightens; the hue fit had left our
right edge 6-10 px short and every cell down it L +7), right side only, with the leg mask rebuilt for it
(`legmask.py out/3d_cache_v11w/legmask.png 2`). p59: all-cell grid 1.595 (p57 1.678), sky 2.01 (2.45), silhouette
within 1-2 px of the reference from y 700 to 1500.

**p60-p61 (Dec 12).** p60: the fine tone map refit (`--update`) on p59's new outline: all-cell grid 1.416, skin grid
0.75 (median 0.36). p61: the left shoulder rolls off elliptically, 2.8 mm wide for its 1.5 mm drop
(`LEG_SHOULDER_LX`): the reference's left lip darkens over ~28 px into the gap, our quarter-round over ~17 px. Tried
and left at default: a wider left wall (0.5/0.7 mm: the right lip darkened), a tighter right shoulder (0.3 mm) and a
narrower or taller right lip ridge, none of which moved the right edge's soft ramp (likely the loops' shadows).
p62: the fine tone map refit on p61 (cache v11y): all-cell grid 1.372, skin grid 0.66 (median 0.25), the best so far.
Geometry changes near the cut need this refit after them, since the fine map had absorbed the old shading there.

**p63-p65 (Dec 12).** p63: the thread's kick light from the key's side (`THREAD_KICK_DIR=key`, now the default): the
loops' highlight clips 3-5 px and falls off toward the underside, as the reference's does; grid 1.376 (p62 1.372).
Side by side at 1.5x the skin still read wrong: a fine sideways hatch everywhere. An orientation map
(d/dy^2 : d/dx^2 per band in 40 px windows) showed why: at the 1 px band the reference is sideways only in the dry
band and far right (2-3.4) and isotropic beside the cut and far left (0.6-1.2); ours 1.5-4 everywhere. At 2-4 px the
reverse: the reference's dry-band flakes are twice our size and run sideways more (1.6-2.3 vs 0.8-1.4).
p64 (cache v11z): a new isotropic bump layer (`iso_relief.py`, `skin_isoh.png`) placed with the detail map by a joint
fit (`fit_skin_tone.py --only=orient --iso=<uniform-iso render> --isoz=12`). The fine band moved toward the reference
beside the cut, but the dry band lost its flakes and the bumps don't read; grid 1.481, skin 0.88 (no tone refit).
Kept as a tool, not in the current cache. Cache v12b: the pale flakes 2.5x larger and longer (`SM_FLK_SCALE=2.5
SM_FLK_ANISO=4 SM_STRK_ANISO=4 SM_FLAKE_LO=0.00075 SM_FLAKE_HI=0.0027 SM_FLAKE_ANISO=5` on the v11s build, fitted maps
copied from v11y). Dry-band crop, direction at 1/2/4 px: reference 2.57/2.01/1.60, p63 1.69/1.50/1.02, v12b
1.99/2.03/1.38.

**p65-p71 (Dec 12).** p65 (v12b, bigger flakes): grid 1.383, colour held; the dry band's direction now close, but
the strip by the cut grew more sideways (1 px band 4.4-5.2 vs the reference's 0.9-1.8). p67 (v12c: larger bumps,
`ISO_PAP_SP=0.0011 ISO_PAP_R=0.00024`, zone from the joint orientation fit): a field of brown goosebumps over the left
(the fit's skin mask can't see the strip by the cut, and the left's isotropic energy is soft mottling): grid 1.462,
rejected. Then the bump layer placed from the geometry instead: the cut falloff ('redness' ^ `ISO_NEAR` 0.2), the
left side only (`ISO_SIDE=L`, new `cutd` attribute), with the albedo detail and big flakes fading by the same
falloff (`DET_NEAR` 0.8), so the strip reads as smooth tan with lit bumps, as the reference's. Bumps 0.18 mm radius,
0.9 mm apart on a lattice turned 37 deg (axis-aligned showed rows). p69 (both sides) 1.417; p70 (left only) 1.414,
the right side sideways again (1.7-2.9 vs 1.5-2.6). p71: the fine tone refit on p70 (cache v12h): all-cell grid
1.360, skin grid 0.63 (median 0.21), the best so far.

Cache v12h recipe: v12b (the v11s build plus `SM_FLK_SCALE=2.5 SM_FLK_ANISO=4 SM_STRK_ANISO=4 SM_FLAKE_LO=0.00075
SM_FLAKE_HI=0.0027 SM_FLAKE_ANISO=5`, fitted maps copied from v11y, `alb_match.py out/3d_cache_v10e <cache> 115`),
plus `ISO_PAP_SP=0.0009 ISO_PAP_R=0.00018 ISO_PAP_H=0.00003,0.00007 ISO_PEEL=0.000003 python3 tools/3d/iso_relief.py`,
then `TONE_FINE=1 fit_skin_tone.py --only=tone --update` from p70. With `skin_isoh.png` in a cache and no
`skin_isoz.png`, scene_v2 now defaults to ISO_Z 1.5, ISO_NEAR 0.2, DET_NEAR 0.8 (p71's settings).

**p72-p81 (Dec 12-13).** Seen at 3x beside the reference, the cut's ends, its lower bars and the loops differed in
shape, and the loops' shadows in direction. Gap ends: the reference's bottom narrows over its last ~2.5 mm, nearly
linear (33 -> 20 -> 14 -> 11 px), the top starts round; ours were 7.6 mm V tapers (`GAP_END='0.0025,0.0035,0.9,0.35'`,
per-end length and power, now the default). Lower bars: level wall to wall, near the top of the gap
(`SUT_DASH_DEPTH_LOW` 0.15, `SUT_DASH_FLAT` 0.4 mm). Top loops: the reference's are crisp over soft skin and about
1.3x wider at their widest (90th percentile 10-12 px against 8-10; the median hid it): a thread coverage pass
(`THREAD_MASK=1`, `<render>_thread.png`) lets post blur the thread at `POST_THREAD_K` 0.5 of the skin's sigma (edge
251/234/190/140 against the reference's 252/239/192/146), and `THREAD_R_TOP` 1.35 widens the loops above z 0.30-0.32.
Light: from each loop's right end the reference's shadow tip sits ~85 px right and 40 px down, ours 85 and 100. A grid of
sun directions scored on the current loops (`fit/lightgrid.py`) put the best at inc 59 / tilt 3 (mean shadow cost 15.7
px against 20.8 for 56/17), but ring B's shadow, 4 cm lower, keeps 56/17 (p72: 30 px too high). One point lamp
gives both: the ray that travels like 59/3 through the loops and the one like 56/17 through ring B's shadow pass within
2 cm, ~0.42 m up-left (`KEY_LAMP=auto`, now the default; power 4 pi E d^2 matches the sun at the cut, checked in
Cycles; loop shadow cost 15.1). The far leg keeps a sun key of its own (the lamp gave it a quarter of the light). Each
light change needs tone rounds: cache v12j = v12i (v12h + two coarse rounds and one fine for 59/8) + one coarse round
from p77 and fine rounds from p78 and p80. p81: grid 1.364 (rest 1.299, as p71's), skin 0.64 / median 0.22; the top
five loops' shadows now compact sideways '>' as the reference's, loops 6-12 still tall triangles (next: the loop refit
under the lamp, `fit/stitchK.py`, shadow weight 1.0; at 2.0 the centrelines went 2-11 px off).
p82: the stitch table refit under the lamp (`fit/stitchK.py`, shadow weight 1.0, one BLAS thread per worker): mean
centreline 7.74 -> 5.26 px and shadow 14.8 -> 13.1 px, every loop equal or better. Grid 1.357, rest 1.291, skin 0.64 /
median 0.22: the best so far (p71 1.360 / 1.299). Still open: loops 7-9 cast taller shadows than the reference's (cost
20-24 px), the gap's interior is darker and smoother than the reference's clotted maroon, the far-left texture runs too
sideways, and the stubble specks right of the cut are smaller and less round.

**p83-p87 (Dec 13).** Texture measured per band, direction and sign (`tools/3d/bands.py`, boxes right of the cut, dry
band, far left). Right of the cut the reference has more dark specks (skew -1.37 at 0.7 px against our -0.56):
`SKIN_PIG` 3.2 brought it to -1.06, energy 0.31 against 0.30, but also put dark specks in the dry band and the far left.
Far left the reference is round crumbly pale-pink blotches (direction ratio 0.8-0.9); ours ran sideways (1.6) with
pale-skewed blobs. `tools/3d/crumb.py` adds an isotropic albedo mottle (skin_crumb.png), placed by a zone fitted with
`fit_skin_tone.py --only=orient` and `ORIENT_ZONE=crumb` (two renders: crumb off, crumb at a uniform `CRUMB_Z` 1), which
also scales the streaky detail down where the crumb goes. Far left after it: direction 1.01, fine energy 0.54 (reference
0.39, ours 0.48 before; still too much). The loop shadows: the reference's are soft bands 8-10 px wide and the old
0.90-median mask kept only their outlines (loop 8: scattered bits), so the loop fit scored against fragments. A mask of
luminance against the local 85th-percentile lit level fills them (`fit/stitchL.py`): loops 5-11 refit, loop 7's shadow
cost 23.6 -> 12.0, loop 9's 17.3 -> 12.8, loop 11's 13.5 -> 7.9. Cache v12k = v12j + speck refit (no effect: the speck
counter sees the far left's crumb valleys as specks too) + crumb + zone + detail + one coarse and one fine tone round.
Grid: p85 1.384, p86 1.443 (the detail scaling brightened the skin 0.25 L), p87 1.384 after a tone round; skin median
0.34 against p82's 0.22, so more tone rounds are due. Thread widths by the desaturation FWHM (`thread_width.py
--total`): the reference's mid and low loops 7.5-9.3 px, ours 6.3-7.8 (about 11 % thinner).
p88: `THREAD_R` 0.30 mm (crop: mid loops 7.82 px against the reference's 7.85; 0.27 gave 7.17) with `THREAD_R_TOP` 1.25,
and a fine tone round from p87. Grid 1.343 (rest 1.277), skin mean 0.60 / median 0.21: the best so far (p82 1.357 /
1.291, 0.64 / 0.22). New knobs for the next tests: `CLOT_RAMP` (gap interior contrast) and `THREAD_GAP_R` (the bars).
p89-p90: the dry band's dark dashes were the crease net (added to the pigment after the speck map) under `SKIN_PIG`
3.2; `PIG_LEFT` 0.5 eases specks and net left of the cut (crop: skew at 0.7 px -0.51 -> +0.06, reference +0.10; fine
energy 0.64 against 0.63). The gap: `WOUND_DEEP` '0.15,0.024,0.024;0.085,0.005,0.008' with `CLOT_RAMP`
'0.36,0.25,0.64,1.8' at `CLOT_SCALE` 160 (interior median L 7.8 -> 11.4, reference 11.9; a* 17.7 against 17.1; a
redder wall stop put the 60 px cells at a* +2..+6). `THREAD_GAP_R` 0.7 (bars ~5 px tall). Cache v12l = v12k with the
big flakes rebuilt at 1.1-4.0 mm (`tools/3d/flake_map.py`, same draw as skin_maps; the dry band's 5.6 px direction
1.09 -> 1.23 against the reference's 1.94: these flakes are not its main pattern) and a tone round from p89.
p90: grid 1.346 (rest 1.282), skin 0.61 / 0.21, level with p88 with the gap and dry band closer. Median profiles across
the cut: the reference's right wall stays dark up to a rim that steps to ~169 within 2-4 px; ours ramps over 8-12 px
and peaks 4-6 px further right (the 0.6 mm right shoulder lit by the key). Next: `LEG_SHOULDER_R`, `WOUND_STOPS`.
p91 + top-of-cut crops (Dec 13, box 470,400,690,880, cells cols 8-10 rows 7-13): p91 (`LEG_SHOULDER_R` 0.3 mm,
`LEG_WCUT0` 0.7, `WOUND_STOPS` 0.15,0.22) grid 1.356, the middle of the gap closer, its top 4-10 L too dark. Row
profiles at y 500/650: the reference steps from its dark gap (58,10,0)..(72,27,31) in one 3 px sample to a whitish rim
(230,176,156) ~6-9 px wide; ours went through a 9-12 px reddish band (the right wall, facing the key: (116,55,55),
grey sheen) to a lit-skin rim (206,145,114). A sloped beige wall (`LEG_EDGE_R_TOP`) ramped worse (col 9 4.8 but the
wrong shape). Dark wall + pale rim (`LEG_WCUT_TOP` v 1.0, `WOUND_TOP` k -3, `WOUND_TOP_DARK`, `WOUND_TOP_SPEC`,
`RIM_PALE`, mask `rim`): col 9 6.90 -> 5.16 (ctp10). Loops 0-4 refitted with the exit floor at 20 deg (stitchN):
loops 0, 2, 3 leave at 33-36 deg (the reference's C-hooks), centreline 6.56 -> 5.90 and 6.33 -> 4.67 px.
p92-p93 (Dec 13): the top-of-cut settings from the crops (ctp23: cols 8/9/10 3.41 / 4.50 / 2.18 against 4.38 / 6.90 /
2.03): dark right wall and the last 0.8 mm of floor before it (`RWALL_TOP`, `LEG_RWALL_IN`), wound albedo x6 above cutz
0.45-0.6 (`WOUND_TOP_DARK`: the reference's gap core is L ~28 there, ours was 17-20), a pale one-sided rim
(`RIM_PALE`, `LEG_RIM_W` 0.6 mm) and the right half of the gap 0.8 mm narrower at the top (`LEG_RTOP`). p92 grid 1.618:
`LEG_RTOP` was in the leg during the camera solve, which moved the leg's silhouettes 5-8 px. With it applied after the
solve (rig.setup), p93: grid 1.331 (rest 1.265), skin 0.62 / 0.21, the best so far (p88 1.343 / 1.277). Now defaults.
p94-p95 (Dec 13): `OL_COL` 0.216,0.214,0.285 (the far shorts' panel: reference (123,116,129), ours read (156,141,145))
fixed right-edge cells (3,17) 10.1 -> 5.7, (5,17) 16.4 -> 12.6; `SH_F_BACK` 0.6 hurt row 2 (dropped). The orange/cyan
fringe along the scissors' shadow is the fine tone map (skin_ery_fine) baking the reference's offset shadow: grey skin
(`SKIN_PLAIN`) or `SKIN_ERY_FINE`=0 removes it, `SSS_W`, Fill, Strip, denoiser and steel bounce don't. Cleaning the map
along shadow edges (`tools/3d/fine_clean.py`, cache v12m) cost grid (p95 1.385): the map was covering a real shape
mismatch (ring A's cast shadow lies on lit skin where the reference has none; shadow_parts.py).
p96-p98 (Dec 13): the top-right corner. Row profiles: the reference's leg edge curves LEFT into the shorts' black
inside above row 150 (862 at row 5, 937 at 155); ours ran straight up at 915-933. `LEG_SIL_TOP` (rig.setup, after the
solve): the right outline tapered 8 mm from z 0.399 to 0.418, 3.3 px rms (fit/siltop2.py). p96 1.326. Then the shorts:
a colour-coded crop (own shorts red, far shorts green) showed our hem's lowest point hanging at (1027,178), where the
reference has one straight diagonal from the leg's edge (940,191) to (1060,54). Near hem dth 40-80 +8 mm (p97 1.309,
cell (1,17) 21.3 -> 4.2), far hem dth 90-120 -3.5 mm (it is the edge seen through the opening beside the leg): p98
grid 1.273 (rest 1.202), the best so far. Worst cells now: (5,17) 12.6 and (6,17) 9.8 (the far knee, right edge,
y 300-420), (31,15) 11.4 and (30,15) 9.2 (bottom right), (2,14) 8.2.
Motion (the clip, 4.0-7.2 s): the thread tightens and closes the gap (4.0-5.2 s, every loop slides and leans, the
skin gathers), the scissors fly in from the bottom right (5.4 s), snip the tail (5.6-6.0 s) and leave; the camera
drifts slowly all along. ref56 is the scissors mid-entry.
