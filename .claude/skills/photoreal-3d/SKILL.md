---
name: photoreal-3d
description: Build photoreal 3D shots in Blender (Cycles, headless, CPU) from code and match them to a reference frame until they are indistinguishable, or better. Covers the work loop (crop test, measure, look at 2-4x, fix one cause, full render, compare side by side), the measuring tools, procedural skin at physical scale, a solved camera and lights, thread physics, grading, and a log of mistakes so they are not made twice. Use for "make this 3D shot look real", "match this reference frame", "photoreal render", "medical/body 3D explainer", "fix the skin/steel/light", or any Blender-from-code work in this repo.
---

# Photoreal 3D: match a reference, then beat it

Built on the 5.6 s frame of a stitches explainer (calf, sutured cut, white thread, scissors), rebuilt from code in
Blender 5.3.1 on a 4-core CPU with no GPU. The code is `tools/3d/`; the run notes and knobs are
`docs/refs/3d_pipeline_test.md`. Renders, reference frames and comparisons stay out of git (public repo).

## The loop

Never tune blind and never trust one number. Each round:

1. **Look first, at 2x and 4x**, reference and ours side by side, in 3-4 regions (lit side, shaded side, next to the
   main subject, the far edge). Write down what the reference is made of (dashes? bumps? patches? folds?), with sizes
   in pixels and millimetres. A whole-frame view hides character: our skin matched in colour while reading as stucco.
2. **Measure** the same crop: `python3 tools/3d/measure.py ref.png ours.jpg x0,y0,x1,y1` (lightness, fine and mid
   texture per 50-px column), `texture_amp.py` (band-pass amplitude and h/v ratio per column), `blobs.py` (dark and
   pale features per region). Fit tools for specific things: `fit_skin_tone.py` (tone, speck, detail-amplitude and
   flake-zone maps), `fit_grade.py`.
3. **Find the one cause**, not a symptom. Ask what produces the difference (relief or colour? light or albedo? one
   map doing two jobs?). Fix that, with a comment in the code saying what the reference showed.
4. **Crop test**: `BORDER=x0,y0,x1,y1` renders only that box (~2.5 min against ~6-7.5 min for 1080x1920 at 64 spp).
5. **Full render in the background** (`run_in_background`: a full frame can pass the 10-min foreground limit), grade
   with `post.py`, refit the per-frame maps if the base changed, and compare side by side again.
6. **Log the lesson** below if it cost a round. Commit the code (never the renders).

Done means: at phone size nobody can pick which is ours, and at 2x every region has the same ingredients at the same
size and strength. "Better" means beyond that: higher resolution, cleaner physics, no compression mush.

## Generalisable vs fitted

Keep them apart and say which is which when reporting quality.
- **Carries to any shot:** the skin shader and maps (`skin_maps.py`, physical scale), cut geometry (`leg.py`), thread
  simulation (`rope.py`, `suture.py`), steel, the light rig, grading method.
- **Fitted to one frame:** camera solve, leg outline tables, the loop table (`rig.py REF_STITCHES`), the tone,
  speck, detail and flake-zone maps. They will not transfer to a new angle; refit or drop them.

## Mistakes log (do not repeat)

Skin
- **Detail at a distance is colour, not relief.** The reference's skin is nearly flat; its detail is stubble dashes,
  mottling stretched round the leg, pale flakes, pigment dots. 1-3 mm bumps under a grazing key read as orange peel,
  and sharpening doubles it. Keep coarse relief small (`SM_BUMPS` ~0.2-0.3).
- **One map, one job.** The speck-density map was also flattening all fine albedo, so the "clean" side lost its
  mottling and no amount of extra mottling showed. It now thins only the pigment layer (`SPECK_ALB=0`).
- **Dark specks on the shaded side can be relief shadows**, not pigment. Check by lowering relief before thinning
  pigment.
- **Even noise reads as a material** (brushed wood, sandpaper). Real skin texture comes in patches: gate every
  texture layer with a 5-20 mm mask.
- **Stubble**: dashes 0.3-0.6 mm, even width with soft ends (a root taper reads as arrowheads), mixed angles,
  brown not black, in a non-scattering pigment layer so subsurface light does not blur them.
- **Measure direction, not just count and size.** Speck count, length and darkness matched within 10% while the
  picture still looked wrong: the reference's dashes lie within 30 degrees of horizontal (round the leg), ours spread
  diagonal to vertical. `tools/3d/specks.py`: dark components > 2:1, angle histogram. Also a dash must be >= 1 px wide at
  1x to exist at all (0.05 mm vanished; 0.09 mm x 0.55 mm shows), and round blobs read as dirt at 2x.
- **Vary every repeated mark.** Identical dashes (same length, width, darkness, straight, cut square at their
  Voronoi cell) read as sprinkles at 2x. Lognormal length (sigma 0.5), width x0.6-1.4, darkness 0.35-0.85, a slight
  bow (too much reads as commas), and draw each from its two nearest seeds so long ones are not clipped.
- **A fitted map is blind where it was not measured.** The speck fit skipped the top 300 rows and left those texels
  at 1.0, so the top kept every speck where the reference is clean. Fill unmeasured texels from the nearest measured.
- Read texture relative to brightness: matching in absolute terms on the dark side but not the lit side means our
  texture comes from relief and theirs from colour.

- **Check every new layer at 2x before keeping it.** Tension folds as a field of cosines looked fine at 1x and read
  as contour-line ripples at 2x. The reference had one faint crease. Prefer one well-placed feature to a pattern.

Thread
- **A sharp turn in a beveled poly curve swells into a ball.** Blender mitres the corners of a POLY spline: a
  ~150-degree turn grows the tube several times its radius. At every hole the loop dipped then rose back, and the
  path doubled back under the skin: a ball on every loop end. What fixed it (check numerically, not by eye):
  trim each loop at its deepest point before the hole, make the under-skin U-turn at >= 1.2 mm depth, resample the
  hidden path evenly and smooth it (~0.3 mm), then list every corner whose mitre growth reaches air
  (`sdf + r + r/cos(turn/2) - r > 0`). "Carry the direction on" alone made it worse (the loop's end pointed out).
- **When fixes stop changing the picture, test the assumption, not another fix.** Three path fixes left the balls
  untouched. Rendering with a hair-thin thread showed what they were: the path ran just under the skin past the rim
  (0.05-0.4 mm deep), invisible when thin, a bump at 0.41 mm. The real check is per camera ray: tube front
  (depth - r) in front of the skin depth at that pixel while the centre is under the skin. Dive straight down
  along the normal where a loop ends.
- **Smoothing undoes burying.** Buried runs went back up to 0.2 mm under the skin after the corner rounding (beads
  ~1 mm past each loop end). Bury again after the last smoothing, except within ~0.5 mm of a hole. Check with
  `tools/3d/exposed.py` (per-ray test above): 167 exposed points -> 12.
- **Check a fix on every instance, not the one you looked at.** The upper stitches' dash crosses the gap slanted
  and grey; the lower ones show it as a crisp white bar, level at the loop's right hole. A fix fitted on the top
  crop was wrong for the bottom: make it vary along the cut.
- Blender 5 curves have no `use_uv_as_generated`; the evaluated mesh has a `UVMap` with U 0..1 by POINT INDEX and V
  round the bevel. On an evenly resampled path, index x step = length (the braid ridges use it).

Shadows
- A thin object's shadow shape depends on how it faces the light, not on its height (height only moves it). A ring
  built from its image outline lies flat (an ellipse in 3D) and casts a wide, open shadow; a real ring is round and
  tilted. Shadow width tells the tilt; the camera alone cannot (a tilt toward or away from it looks the same).

Steel highlights
- **Probe directions, don't guess them.** `DEBUG_REFL=1` turns the steel into a mirror of a world whose colour is the
  direction (rgb = d/2 + 0.5, Raw, 16-bit, black for non-glossy rays); the pixel at a reference highlight reads the
  direction a light must sit in. It showed the reference's ring highlights need light from the far right, where our
  flat ring face mirrors the same direction everywhere, so no single light (key-side kick, strip-side kick, or that
  direction, searched offline over a grid) lights only the spots. The ring's face curvature differs: fix the
  geometry before adding lights. A steel-only light (`STEEL_KICK_*`, Blender light linking) is there when needed.
- Penumbra = height x tan(light angle). Measure it on the reference before choosing the key's size.

Geometry and camera
- **Never let a per-side parameter cross the centre line.** A step at the cut's centre tilted the normal the camera,
  key light and scissors are solved from (NaN scissors). Per-side terms must be masked to their side.
- New relief near a solved feature must be zero where the solve samples (folds start outside the wall).

Wound
- Keep the lit wall pale pink (cut dermis) down to the shadow line, then near-black maroon; a colour ramp that
  darkens the visible wall makes a dark band on the rim. Kill the specular and coat deep in the gap.

Focus and finish
- **Measure sharpness against height** (high-pass contrast relative to brightness, per 100-px row band). The
  reference's fine texture fell ~5x from its focus band to the top of the frame; ours fell 2-3x and was ~30% crisper
  in focus. Set the focus point (`FOCUS_T`) and f-stop from that, then sharpen (`POST_SHARPEN`) only as far as the
  in-focus band needs.
- **The reference's blur may not be one lens.** Its top is ~1.4x blurrier than a single focus plane allows while the
  scissor rings, nearer the camera at the bottom, stay crisp (mid-band contrast 4.9 vs our 2.7). Compute the circle of
  confusion per row from the solved camera before blaming the f-stop; if no (focus, f-stop) fits, render `DOF=0` and
  blur by row in post (`POST_DOF`), fitted per row band in seconds instead of a 7-minute render per guess.
- **Far objects need their own layer.** A blur by screen position left the other leg (2x the focus distance)
  sharp. Mask what misses the subject (`legmask.py`, rays against the solved geometry), blur it on its own layer
  normalised by the pixels it can see (else the sky leaks in as a pale fringe at the subject's edge), and lay the
  near layer over it. Use depth for a thin-lens floor too: a subject's side curves away and blurs at its silhouette.
- **Match two bands, not one.** A gaussian that matched the fine band left twice the reference's mid-band (1.5-6 px)
  contrast at the top. A lens disc of equal variance cuts mids harder; what is left after that is content.
- **Shadows you can't explain: flag them.** The reference's top right is in a shadow our scene can't cast (0.58).
  A camera-invisible card in the key's path, built from the image-space region (each vertex to the skin along its
  ray, then back toward the light), puts the shadow exactly there with a penumbra of distance x tan(key angle).
- Look at what is around the subject in neighbouring frames (2.5 s showed the shorts and the other leg); out-of-focus
  surroundings and their shadows are part of the match.

Light and grade
- **Fit the grade on skin only.** Fitting the steel with it turned dim skin yellow; give the steel its own colour.
- A gain/offset grade lifts blacks; use a power grade (gain * x^power).
- If the light or exposure changes, refit the grade and the tone map.

Thread
- Fit loops to the reference strokes' **centrelines** (medial axis), not a stroke-mask distance: straight lines
  score zero against a mask and the S shape is lost.
- Hard contact from the second rope point makes sharp kinks at the holes; ease contact in over a few points.
- A bend penalty in the fit trades a little position error for smooth loops; worth it.

Compute
- In multiprocessing fits set `OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 MKL_NUM_THREADS=1`: without it load hit 17
  on 4 cores and nothing finished.
- Build alternative caches with `SKIN_MAPS=out/3d_cache_vN` instead of overwriting the working one.
- Cycles 64 spp + denoise at 1080x1920 is ~6-7.5 min here: a 30 s, 30 fps shot is ~90 h per pass. For motion plan
  baked textures + a fast renderer (see `docs/refs/3d_pipeline_test.md`) or a GPU.
- **A soft edge is not always blur.** The thread looked thin and soft; its 10-90 edge rise was 3-3.9 px even in the
  raw render (no post blur) against the reference's 1.5-2.4. A Lambert tube darkens toward its silhouette; the
  reference's tube stays bright to the edge and clips, so its outline is hard. Measure the raw render before blaming
  the lens. A light linked to one object (`THREAD_KICK_E`, from beside the camera, no shadow) is the artist's fix.
- **FWHM lies when brightness differs.** Ours measured 7.75 px against 6.0 yet LOOKED thinner, being dimmer and
  softer. Match the brightness first, then the width (`tools/3d/thread_width.py`: FWHM and peak per loop).
- **Thin translucent things cast light shadows.** Opaque thread gave loop shadows at 0.59 of the lit skin, the
  reference 0.70-0.77: nylon passes light. `THREAD_SHADOW_T` (transparent on shadow rays only) matched it at 0.45.
- **A surface-texture bump must survive the viewing scale.** The braid ridges read as a lumpy, wobbly thread at 2x;
  the reference is smooth monofilament. Turn a detail off and compare before keeping it.
- **Exemptions by distance go wrong; use the path.** Re-burying hidden thread except within 0.5 mm of a hole left a
  loop that went under early climbing back up at its hole: a knob. Exempt only the run within keep_r of arc length
  from where the path really crosses the surface.
- **A tube entering a surface end-on shows a round cap.** Every loop's last 1.5 mm came in foreshortened (2.6-5 px per
  mm against 10.7 side-on), so the half-buried tube read as a ball. Taper the radius with depth (`THREAD_TAPER`): the
  skin closing over a slanted thread looks like that in the reference. Check per instance (`REF_ST` overrides one
  stitch's fitted angles for a test).
- **Count AND size the specks per side.** Totals matched while the reference had 2x as many specks at half the length
  (left of the cut 25.6/1e4 px, 3.5 px long, ours 13.2 at 7.2): shorter dashes (0.33 mm) on 90% of follicles.
- **A fitted elastica can be bistable: don't hand-tune one angle.** Stitch 9's end angle (side_b -34) moved to -26,
  -42 or -5 and the loop jumped to a different branch each time (a hook, an S, a flat arc). Refit with the scoring
  tool (centreline + shadow chamfer) or leave the fitted value; a 5 px jog beats a wrong loop.
- **Fit a pose to its shadow with a cheap model, validated on your own render.** `tools/3d/shadow_fit.py` casts the
  scissors' points along the key in numpy (1.4 s per pose) and scores the IoU against a shadow mask; it matched our
  render at 0.40 around ring B and showed the fitted pose (9 mm up, no twist) was already the best (0.41, 0.43 at
  most). When no pose parameter moves the score, the gap is in the shape (a ring bent out of its plane), not the pose:
  stop tuning the pose.
- **Measure the whole object, not its lit part.** Brightness thresholds caught only the thread's lit top (6 px), so
  a centreline overlay looked offset and the reference looked thicker. The desaturation profile
  (`thread_width.py --total`) takes in the grey underside: reference 7.8-8.0 px, ours at 0.27 mm 8.25, at 0.41 mm
  10.3. A light from the camera flattened our tube to an even white and sent the radius the wrong way; light the
  thread from the key's side (shaded underside) and judge width on the total stroke.
- **Sample the colour at 5-6x before deciding a part is "white".** The in-gap crossings looked like white bars at 1x;
  their brightest pixels were 127,116,130, a dim grey-lavender in the walls' shadow. Ours at 255 came from two lights:
  the camera-side kick (no shadow can stop a light from where the camera is) and the key slipping over one lip.
  Splitting the thread where it is buried in the walls (seams hidden) and light-linking that part out of both matched
  it at 125,124,127. Grow such a split only from a deep test (0.8 mm under the uncut level): at 0.3 mm a loop
  dipping over the gap was taken in and went grey.
- **Check the SIGN of the texture, not only its amount.** The left skin's band-pass contrast was about right on
  average, yet at 3x the reference's dry patch was long soft PALE streaks (0.7-1.6 mm round the leg) with no dark
  specks and no fine crackle, while ours was dark dashes, grey smudges (the dark half of the mottling) and the
  skin-line net. `blobs.py` counts dark and pale features separately (reference flaky band: pale 50/1e4 px at 13 px,
  dark 19; ours pale 23 at 8 px). Then look at the texture maps themselves in that patch (project the crop's corners
  to UV) to find which layer makes the wrong feature before turning any knob.
- **Texture amount varies across the frame: fit it, don't pick one global value.** The reference is nearly smooth at
  the far left (mid contrast 0.35-0.4%) and on the shaded right (0.3%), strong left of the cut (2%). One relief knob
  can't do both; a low-res fitted map can (`--only=detail`, reference/ours amplitude per UV texel, scaling relief and
  albedo detail about its mean; unclamp the Mix node, the ratio runs past 1). Fit features that ours lacks entirely
  (big flakes) from the reference alone first (`--only=flake`), and only then ratio rounds: a ratio of zero is stuck.
- **A new random layer gets its own RNG stream.** Drawing from the shared generator mid-build shifts every later
  layer's draws, so every map fitted on the old textures (tone, specks) silently stops matching.
- **Never build the skin maps while a full render runs.** skin_maps (2657x3571 float layers, KD-tree queries on all
  cores) next to a 1080x1920 Cycles render took the container down (exit 137) and lost the render. Run them one after
  the other; a crop render beside a small script is fine.
- **Check which way every stretched layer runs.** A broad 3-10 mm undulation stretched along the leg (aniso 0.7)
  read as vertical ridges under the raking key right of the cut, where the reference's texture runs round the leg
  (h/v 1.5-1.8 in `texture_amp.py`). `band_noise` draws the same noise at any aniso, so re-orienting a layer leaves
  the fitted maps valid.
- **Fitted tables go stale when what they were fitted on moves: re-measure them every few rounds.** The outline table
  was fitted to ~2 px early on; later camera solves (gap, loops) shifted the leg, and for nine renders both edges sat
  7-14 px left of the reference with sky in the top-left corner, while the cut and loops (which the solve tracks)
  still lined up, so nothing looked off at the subject. A texture check at the edge (x 960-1020 contrast 4.8% against
  0.4%) gave it away. `tools/3d/fit_outline.py` refits it in a minute (Gauss-Newton, camera held, then a full
  re-solve check): 8.3 px to 0.9 px. After any geometry change also rebuild `legmask` (post's far-blur mask).
- **Watch the sign of a finite-difference Jacobian.** With residual = ref - model, (resid(x+h) - resid(x)) / h is
  already d(resid)/dx; negating it again made Gauss-Newton double the error every step. A first iteration that makes
  things worse is a sign error, not a step-size problem.
- **Map colour error per cell (`color_grid.py`) before chasing the "grey" you see.** The bottom-left looked grey-blue
  and the first guess was the grade's power curve; the dark right side matched fine, so it wasn't global. The map
  showed two strips: the bottom 120 px (the reference's corner darkens in blue far more than red: a warm vignette,
  bottom 4.8 to 3.2 dE) and the top 240 px, which an old exclusion (`m[:300]`, from when the shorts were unmatched)
  kept out of the tone fit. Revisit every exclusion once the reason for it is fixed.
- **Near objects need their own defocus.** The scissors sit 1-4 cm in front of the skin; the reference blurs them
  (ring A's edges smear 5-8 px) while ours were crisp: a strong CG tell that no skin-focus fit can fix. Render a steel
  pass (depth as emission, everything else holdout), split the steel off in post, fill the skin under it from around
  it, blur the steel by depth and lay it back. Fit the strength by eye at 2x: the skin's thin-lens K turned ring A
  translucent; a solid ring with soft edges came at K 18 plus a 1.6 px floor. Clamp the pass's depth: pixels the
  thread half-covers read 0.6-0.9 m (behind the leg).
- **Measure a part's width before blaming its look.** Ring A "looked thicker" in the reference: measured, the wire
  matched within 2-4 px and the look was the blur. Ring B was the opposite: 31-34 px against 20-26, from an old
  compensation. A filled (hole-less) shadow under a low key means a round, tall wire, not a flat ribbon.
- **Fit a pose over a range wide enough to show an effect.** The ring B twist search stopped at 5e-6 and "found no
  gain"; after the ring got a round tall wire, 3.5e-5 (seven times past the old limit) narrowed its shadow from a
  150 px oval to the reference's 95 px capsule. Estimate the size of the effect first (shadow moves ~16 px per mm of
  height here, so a 55 px change needs ~3.5 mm across the ring) and set the search range from that.
- **Test a lighting hypothesis against its own prediction before rebuilding the rig.** Ring B's shadow points 11 deg
  lower in the reference than ours; a nearby point light would explain it only if the shadows steepened toward the
  bottom of the frame, and ours flatten while the top loops match in both. So the sun stays; look at the receiving
  surface instead.
- **Use the rigid object as the light probe, and fit light and pose jointly.** The loops were posed to their shadows
  under our key, so they can't confirm it. The scissors' geometry is known: `shadow_fit.py` now grids the key's
  angles (INC/TILT) with the heights (HP/HB) over the shank-and-ring shadow (ROI). The current key (60, -3) stayed
  best (0.311 against 0.294 for the next), so ring B's remaining 30 px offset is geometry (a ring bent out of plane or
  the lower calf's slope), not light. A fixed sun only moves a shadow along its travel; a shift across it means shape.
- **That conclusion was wrong: an IoU against a partial mask can't pick a light.** The reference's shadow mask held
  only ring B's outline and the shank strip, so every key that moved the blade shadows out from under the steel
  scored worse, and (60, -3) "won". The 2x side-by-side settled it in one look: the reference's loop shadows run
  down-right at ~1 in 3 and ours ran level. The fix: fit the key on ONE rigid feature you can measure on both
  (`key_fit.py ringb`: ring B's blob top and x extent, validated against our own render to 1-2 px), then check the
  answer on independent cues. (56, +16) moved the blob's top from 1704 to 1736 (reference 1740), turned the loop
  shadows down-right, and opened a lit gap between the shank and blade shadows exactly where the reference has one.
  Rules: (1) look at the loops/shadows side by side at 2x before any fitted number; (2) never score a light with a
  mask that leaves out the shadows the light moves most; (3) "the sun stays, look at the surface" needs the
  side-by-side to agree first.
- **Everything fitted under a light goes stale when the light changes.** After the key moved to (56, +16), the
  right-of-cut leg shape (`REF_RSHAPE`, fitted to the reference's shading with the old key's n.l) put the terminator
  ~20 px right of the reference at rows 600-1200, and the colour grid went from 1.67 to 2.30. Keep a list of what each
  light fit feeds (here: REF_RSHAPE, the K/AMB shading model, the scissor heights, the tone map) and refit each one
  after a key change, before judging the key.
- **When cues disagree, rank them by how few free parameters stand between the cue and the light.** Ring B's shadow
  width wanted inc ~56 (at 62 the narrowest it gets is ~125 px against 87); the terminator wanted ~62; the loops
  wanted lower. The ring is rigid and measured, the terminator also depends on the leg's cross-section (fitted), and
  the loops on thread physics. So the ring decides the light, and the shape and loops are refit to it.
- **Outline every part's shadow in its own colour before fitting anything.** One mask for the whole scissors hid that
  ring A (lifted 20 mm by the bow) was throwing its shadow onto lit skin and that shank B's shadow drifted 170 px off
  the shank near the pivot where the reference's stays ~50 px off. `shadow_parts.py` showed both in one picture; the
  fix was lower heights (pivot 2, tip 4.5 mm, bow 8 mm), checked for skin clearance (`leg.sdf` of the plate points:
  blade A dipped 0.35 mm into the calf at pivot 1.5 / tip 3).
- **Don't let a shape fit explain a cast shadow.** Extending `fit_rshape.py` to the whole height (8 z knots, rows
  120-1880) gained 5.97 -> 5.74 by growing a 9 mm bump under the knee, i.e. it shaped the leg to imitate the flag's
  and shorts' shadow. Rejected. Fit a shape only over rows where nothing else shades the skin (here 560-1400), and fix
  a cast shadow with its caster. A fit that barely moves the cost while moving a parameter far is a fit of the
  wrong cause.
- **A score floor can silently switch a term off.** The loop fitter skipped the shadow term when the reference mask
  had < 20 px in the loop's box (it returned a constant 10). The last loop's long shadow had 19 px under the 0.90
  mask, so that loop was fitted to its stroke alone, came out flat (slack 1.14) and cast no shadow, while the
  reference's casts a 90 px 'V'. Log which terms were active per item ("shadow px 19" was in the log, unread), fall
  back to a looser mask before dropping a term, and check every fitted item for a constant term after a fit.
- **A wider search box picks up the neighbours.** Refitting the 12 loops under the new key with a 100 px shadow box,
  loop 1's box took in the shadows of loops 0 and 2 (510 px against 61-264 for the rest), and the fit bent the loop
  away from its own stroke to cover them (centreline 6.17 -> 12.55 while the shadow error halved). Gate every refit
  with the cue you trust most (here: the loop's own stroke may worsen by < 0.5 px or the old pose is kept), and
  size per-item boxes from the item's own geometry, masking out the neighbours' predicted shadows.
- **Find which layer makes a defect by switching layers off, one crop each, and count.** The grey dashes in the dry
  band (5x the reference's dark specks) survived hair off, pigment 0 and 0.3, flake height off and relief x0.5, each
  a 5-min crop with the speck count unchanged (0.54-0.55%). They were baked into the albedo: the symmetric
  'mottling round the leg' streaks reached -50..-70% in their dark lobes. Before guessing at shader knobs, measure
  the texture itself (dark blobs in skin_albedo.png: 1.56% of texels below -25%, stretched 2.6:1 round the leg).
- **Skin colour has to follow lightness the way melanin does.** In the reference, at every scale, the darker skin is
  yellower and redder and the lighter skin whiter (Lab C/L -0.17 at 8 px). Our layers multiplied the albedo, so a
  lighter flake was also more orange (+0.16) and the shade read mauve and bruised, with the mean colour matching to
  1 unit. Measure the slope (`skin_stats.py`), not just means; tint pale lobes toward white, dark lobes toward tan,
  and couple colour to local lightness with a luminance-neutral rotation. Keep red small in it (a/L is ~1/3 of
  b/L in skin): a red-heavy vector overshot to a/L -1.6 and the red, scattering furthest, blurred the texture.
- **Rebuild with the defaults first and diff.** A new skin_maps option must leave its default output byte-identical;
  rebuilding with only the new option set and comparing the other maps (cmp) proves the fitted maps still apply.
- **A fit fixes only what it sees; the hidden part is free and a light change can bring it into play.** The shorts'
  hem was fitted to its visible dip at the top-right. Its left part, above the frame, was never constrained, and
  after the key moved to (56, +17) its shadow blackened the top-left skin (row 30: 14 against the reference's
  135) for three renders before the dE grid's worst cells pointed at it. Raising the hidden part (same lowest point)
  fixed it. After any light change, read the dE grid's ten worst cells before anything else.
- **Check what a statistic's window contains.** 'Ten times the pale specks on the right side' was the scissor blade
  and the cut's rim inside the box. Map where the counted pixels are before acting on a count.
- **A global knot tuned for one part must be checked on every part.** Steel defocus K 36 was set by looking at ring
  A alone; it blurred blade B, which the reference keeps crisp, and that went unnoticed for three renders. The
  reference's blur is not one lens (ring A smeared, ring B soft, blade B sharp), so a per-part zone is the honest
  model. After changing a global setting, crop every part it touches next to the reference.
- **A glint's length is the light's size, its place is the geometry's.** Ring A's glints sat in the right places as
  pin-points under the 2.5-degree key. A steel-only light 15 degrees wide at E 3 showed nothing (36x the disc, so
  1/36 the radiance); 60 degrees at E 30-80 on a round wire stretched them into the reference's 30-40 px streaks.
  Size the light from the streak's arc (spread ~ half the light's angle of surface normal), then raise its energy
  until it clips like the reference's.
- **Fused geometry shares every light and every shadow; split a part out when its look and its shadow disagree.**
  The steel kick was light-linked to the steel, but the halves are single fused objects, so it lit shank A flat
  (L 63 against 53) along with the ring (block dE 2.07 to 3.01 on p50). The round ring that gave the reference's
  broad highlights also cast a taller shadow (skin under the pivot L 37 against 43). Fix: the fused half keeps the
  old flat ring, which casts the shadow as before; ring A's round shell is a separate object that hides it, casts no
  shadow (`visible_shadow = False`) and alone receives the kick (`STEEL_KICK_ONLY`). Block dE 2.24 with or without
  the shell and kick: the look changes, the grid doesn't. Isolate with crops one switch at a time (kick alone, round
  alone, both) and score each against the same crop baseline, not against a full render (crops have no far blur).
- **Fit the background from every visible patch, and score it with a metric that can see it.** The sky was a
  diagonal ramp set from two corners (132,192,251 to 148,208,255). Sampling every blue patch 6 px inside its edges,
  in 240-px bands, showed a height profile instead: deep at the top (115,173,249), palest at y 1100-1500 (155,213,255),
  140,205,255 at the bottom, both edges alike. The skin-only colour grid (color_grid.py) could never see this: the
  all-cell grid (`fit/allgrid.py`, sky and non-sky means) did, 3.69 to 2.80 on the sky cells from a post-only change.
- **A crisp crop measures an edge's position as well as the blurred full render.** The strip edges in a crop with no
  far-layer blur agreed with the full render within 3 px, so the far leg's slope and shift were fitted on 2-minute
  crops (within 1-4 px of the reference at y 180-330) before one full render.
- **A layer mask's anti-aliased edge puts a sliver of the wrong object on the layer; grow the mask before splitting.**
  The far-object blur layer (sigma 14) took pixels where the leg mask was below 1, which included the leg's own
  anti-aliased silhouette, and smeared skin 40 px into the sky. The right edge read soft and its midpoint sat 10-16 px
  inside the reference's, though the raw render's alpha edge was within 4 px. Diagnose by turning post steps off one
  at a time on the same raw render (no far layer: edge sharp; no depth floor: unchanged), then fix the step.
- **A gathered blur needs its sigma on both sides of an edge.** Each output pixel picks the blur level of its own
  sigma, so a depth floor defined only where rays hit the leg blurred the silhouette inward and left the sky beside
  it sharp. Dilating the floor 12 px outward gave the reference's skin-to-sky ramp (blue 60/91/141/217 against
  53/67/143/210 at y 900).
- **Back-projecting a picture feature onto geometry lands where the ray first hits, which may not be the surface you
  meant.** The cut line was fitted by casting rays through the reference's gap pixels onto the leg; with the wound
  modelled, those rays hit the gap floor 3 mm down, and at the camera's angle the opening then rendered 9 px left of
  the reference's on both edges, in every row. The loops, anchored to the same line, were right, which is what
  isolated it. Measure both edges of a feature (not its darkest pixel) against the reference row by row; a constant
  offset on both edges is a placement error, not a shape error.
- **Measure texture direction, not only texture strength.** Band-pass contrast matched the reference within 10-25 %
  in every region, yet the skin looked different: the reference's detail is horizontal strands (energy of d/dy over
  d/dx in a 1-5 px band, `tools/3d/skin_orient.py`, is 2.6 in every box), ours was 1.5-1.8. The excess was vertical
  edges, and turning layers off one at a time found the source: relief, which a key from the left shades along x.
  Relief 1.3 to 0.6 brought the vertical energy to the reference's on both sides.
- **Thin albedo lines vanish under subsurface scattering.** 0.15-0.2 mm crease lines at 15-60 % darkening in the
  albedo did nothing in the render (crops v11h-v11k): the dermis' scattered light fills them in. Line-like colour
  detail goes in the non-scattering pigment layer (`skin_pig`, mixed over the skin), where the stubble dashes already
  live. Check a texture change in the map itself first (it may be faint there too), then in a crop.
- **A layer multiplied by another map inherits that map's layout.** The crease lines, merged into the pigment
  layer, came out too strong at the lower right and nearly absent at the right, because the shader scales pigment by
  the speck map, which is dense in one place and sparse in another. A detail that should be even across the skin gets
  its own map (`skin_crease.png`) added after that multiply, with its own strength (`SKIN_CREASE_K`). Then measure the
  direction ratio in all three boxes: with v11q at K 1.0 the crops read 2.30 / 2.13 / 2.40 against the reference's
  2.63 / 2.63 / 2.58, and the right box's horizontal energy matched (50.4 vs 49.1).
- **The smoothing of a fitted map is the finest thing it can fix.** The tone map (2 mm texels, 50 px lightness blur)
  could not hold the reference's sharp pale-to-tan edge or the bright strip before it, however often it was refitted.
  A second, residual map fit on top at 4x the texels and 10 px smoothing (`TONE_FINE=1`) took the skin grid from 1.60
  to 0.97 in one render. Fit the residual from a render that already carries the coarse map, so each layer only does
  the scale the other can't; then look at it at 2x for blotches, because a fine fit also copies noise.
- **A sharpened reference fools edge-width metrics.** The 20-80 % rise of the reference's loop edges was 1.2-1.9 px at
  every height, which read as "in focus everywhere", and ours was 4.1 px at the top. Cutting our blur to match made
  the edge numbers agree, but side by side the reference's top was plainly defocused (its mole, its skin) and ours
  became crisp. An unsharp mask steepens the middle of a blurred edge while leaving the blur in its tails. Judge
  focus from the tails (the 5-95 % width, or the halo) or by eye at 2x, never from the 20-80 % width alone.
- **Check an interpretation at the scale it will render before building it.** At 2x the reference's dry band looked
  crackled, so a Voronoi plate-and-groove layer went into the flake map. At the zone strength that made it visible
  it rendered as a cracked-mud net, plainly wrong beside the reference, whose texture is soft sideways pale flakes;
  the crackle belonged to the pale/tan boundary alone. Crop the reference and the candidate at the same zoom and
  ask "same kind of pattern?" before tuning strength.
- **Hue and brightness edges can sit apart.** The reference's skin turns blue ~5 px before its brightness rises (a
  thin dark-blue rim at the silhouette). The outline was fitted to the hue midpoint, which left our right edge 6-10 px
  short by brightness, and every cell down that edge read L +7. Fit outlines to the channel the grid and the eye
  weigh (brightness), and when an edge looks right by one measure and wrong by another, plot both channels across it.
  And refit only the side that is off: knots with no edge to fit (where the leg runs off the frame) follow the
  smoothing wherever it pulls them, and the full refit let sky into the top-left corner again (p58).
- **Never start a render inside a background tool task.** When the task hits its time limit it is killed with its
  whole process group, nohup or not, and the render dies silently (p60's first try: an empty log). Start renders from a
  foreground call with `nohup setsid ... &`, then wait in a separate until-loop that only watches for the output file.
- **One amplitude map can match how much texture there is, never which way it runs.** The detail map matched the
  reference's band-pass energy region by region, and the frame still read wrong at 1.5x: our skin had a fine sideways
  hatch everywhere, while the reference's runs sideways only in the dry band and the far right (d/dy^2 : d/dx^2 at the
  1 px band 2-3.4) and has none beside the cut and at the far left (0.6-1.2, raised bumps under the key). Every layer
  in skin_maps was stretched round the leg, so scaling them could only trade the wrong pattern for less of it. Map the
  direction ratio per band in windows across the frame (`orimap.py`) next to the energy, give each kind of pattern
  its own layer, and fit the layers' amplitudes together (`fit_skin_tone.py --only=orient`, iso relief layer
  `iso_relief.py`). Also: a single box average hid it (2.6 in the dry band, which the earlier relief cut was tuned to,
  while the strip by the cut wanted the opposite).
- **A light change that leaves the score flat can still be right.** p63's key-side thread kick scored the same as p62
  (grid 1.376 vs 1.372); the loop profiles moved toward the reference's (clip 3-5 px, then a falloff), so it stays.
- **A fit can only place a layer where its mask lets it look.** The joint orientation fit put the new bump layer at
  the far left and almost none beside the cut, the reverse of the reference, because its clean-skin mask drops every
  pixel within ~25 px of the gap (to keep the cut out), which is most of the bumpy strip; and at the far left the
  reference's isotropic energy was soft mottling, which the fit could only "explain" with bumps. The render (p67) was
  a field of brown goosebumps. When a layer belongs to an anatomical place (beside the cut, on one lip), place it
  from the geometry (a falloff attribute, a side switch) and keep fits for amplitudes inside zones they can see.
- **When a shader mask seems to do nothing, render the mask.** Gated by the cut falloff, the bumps vanished, and the
  falloff looked wrong. `DEBUG_ATTR=<name>` renders any mesh attribute as emission: the attribute was fine, the gate
  was just too narrow (power 0.5 of a 4 mm Gaussian) for the reference's 8-10 mm strip. Two minutes of debug render
  beat three guesses.
- **Under a pattern that dominates, a new layer is invisible.** The bumps were on in three crops and could not be seen
  until the sideways streaks and big flakes faded beside the cut (`DET_NEAR`): the reference's strip there is smooth
  tan with bumps, so the fix was taking a layer away, not adding strength.
- **A Pool of numpy workers needs one math thread each.** The loop refit (Pool(4), elastica + KD-trees) ran 72 min
  without finishing one loop; the last one took ~6 min a loop. Load average 16 on 4 cores: each worker's BLAS had
  started 4 threads. Launch every multiprocessing fit with `OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
  MKL_NUM_THREADS=1`, and check `/proc/loadavg` a minute after starting anything parallel.
- **A median width hides a crescent.** The reference's top loops measured like ours by the median of the skeleton's
  width (8 vs 7-8 px), yet looked half again as thick at 3x: they taper to points at both ends, so the tips pull the
  median down. Take the 90th percentile per loop as well (top five loops: 10-12 px against our 8-10).
- **The post blur is not one blur for every object.** The row blur fitted to the reference's skin made the top loops
  soft; the reference keeps them crisp over soft skin (edge: 87% of the drop within 3 px against our 77%). A thread
  coverage pass (`THREAD_MASK=1`) lets post blur the thread at `POST_THREAD_K` 0.5 of the skin's sigma: the edge then
  matches to 2-6 levels.
- **When two shadows disagree about a sun, try a lamp.** The loops' shadows fitted a level key (inc 59 / tilt 3) and
  ring B's shadow, 4 cm lower, a falling one (56/17); every sun traded one for the other (p72: loops better, ring B
  30 px off). Trace each shadow's ray back from where it lands: they met within 2 cm, 0.42 m up-left, i.e. a studio lamp
  near the leg, whose rays fan out. Light-link far objects (the other leg) to their own sun so the lamp's falloff does
  not darken them, and plan two or three tone rounds after any light change (p77 1.744 -> p81 1.364).
- **Score a change in the place it changes.** The all-cell grid barely moves for loop shadows (thin shapes in 60 px
  cells); judge them with a shadow overlap or chamfer cost on the shadows alone, and use the grid only to make sure the
  rest did not get worse.
- **Measure texture per band, per direction, per sign.** "The skin looks wrong over there" became fixable once each
  region had, at 0.7/1.4/2.8/5.6 px: band energy, d/dy : d/dx energy, skew and the b/L slope (`tools/3d/bands.py`). Far left
  (p82): ours ran sideways (1.6 against 0.8) with pale-skewed blobs; right of the cut ours lacked dark specks (skew -0.56
  against -1.37, fixed by `SKIN_PIG` 3.2). A layer that fixes one region can break another (the same pigment put dark
  specks into the dry band): refit the zone maps after every global change.
- **Isotropic texture where the reference is colour, not bumps.** An isotropic relief layer read as brown goosebumps on
  the far left (p67); the reference there is round pale-pink blotches, i.e. albedo. `crumb.py` is the albedo version,
  placed by its own fitted zone (`ORIENT_ZONE=crumb`), never uniform: a uniform zone also crumbles the smooth skin
  beside it.
- **Check a launcher is executable before chaining it under nohup.** `run_crop2.sh` has no x bit; a chain that called it
  directly died at once with no log, and 10 minutes went on waiting. Call it as `bash run_crop2.sh`.
- **`export $(cat a.env)` then `export $(cat b.env)` keeps a's variables.** p84i was meant to have the crumb on; a.env's
  `SKIN_CRUMB=0` was still exported, so it rendered identical to p84 and the zone fit read "no effect" (iso layer
  y/x 1.00 1.00 1.00: a ratio pinned at 1 means the layer added nothing). Start each render of a chain with
  `env -u ... $(cat x.env)` or a fresh `bash -c`, and grep the log for the layer's "on" line before fitting on it.
- **Name a feature from a pixel profile, not from a zoomed look.** At 2-3x the top of the reference's cut read as "a
  lit beige right wall", and three crops went into widening and sloping our wall (`LEG_EDGE_R_TOP`, ctp4-ctp7): every
  one ramped over 15-18 px and the cells barely moved. A row profile every 3 px across the gap showed the truth in one
  line: dark (58,10,0) steps in ONE sample to a whitish rim (230,176,156), 6-9 px wide, then skin. Our "wall" band was
  the real wall facing the key with a grey sheen (G = B), the opposite fix (dark wall, no sheen, pale rim). Print the
  profile before choosing the knob.
- **A fit pinned on a bound is not a fit.** stitchM left loops 0-2 at exit 55, the lower bound, and moved nothing; the
  reference's C-hooks needed a steeper exit (33-36 once the floor went to 20). Print which parameters sit on LO/HI.
- **A local geometry knob can move the whole frame.** `LEG_RTOP` only narrows the right half of the gap's top, yet the
  camera and leg solve read the built cut, so p92's camera moved 0.2 mm, the leg's silhouettes 5-8 px, and the frame
  -edge cells went +3 dE (grid 1.356 -> 1.618) while the crop it was tuned on improved. Crops cannot show this. Any
  change to the leg's shape goes in after the solve (rig.setup: `WOUND_W_VIS`, `WOUND_PROF`, `LEG_RTOP`), and after
  every full render diff the `CAM dist` line against the last good render's.
- **A tone map fitted against the reference bakes in every mismatch it can see, shadows included.** The scissors'
  shadow carried an orange band and a cyan rim since p88. Six crops ruled out fill, subsurface, denoiser, key size,
  strip and steel bounce; plain grey skin (`SKIN_PLAIN=1`) cleared it, and `SKIN_ERY_FINE=0` named it: the fine tone
  pass (10 px smoothing) had painted the reference's slightly offset shadow edge into the albedo. Bisect a shader
  artifact by switching layers off one at a time (`SKIN_PLAIN`, `SSS_W`, `STEEL_NOBOUNCE`, `SKIN_ERY*`), and keep
  fine fits away from cast-shadow edges (`tools/3d/fine_clean.py` pulls the map to 1 within 20 px of one).
