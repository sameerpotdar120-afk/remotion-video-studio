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

1. `python3 tools/3d/skin_maps.py`: builds the skin textures (height, albedo, roughness, pigment, follicle list) into
   `out/3d_cache/` (gitignored, ~25 s). Run it before the scene; `scene_v2.py` refuses to load without them.
2. `blender -b --factory-startup -P tools/3d/scene_v2.py -- out.png 100 64`: the frame (percent, samples).
   `BORDER=x0,y0,x1,y1` renders a crop in reference pixels.
3. `python3 tools/3d/post.py out.png out.jpg`: grade and vignette.

Env knobs, defaults in brackets: `SKIN_RELIEF` (1.3), `SKIN_ROUGH` (1.0), `SKIN_COAT`/`SKIN_COAT_R` (0.08/0.42),
`SKIN_SPEC` (0.2), `SKIN_SHEEN` (0), `SKIN_PIG` (2.2), `HAIR_FRAC` (0.02), `SSS_SCALE` (0.0002), `WOUND_SPEC` (0.05),
`CLOT_SCALE` (260), `STEEL_COL` (0.45,0.75,1.0), `STEEL_R` (0.28), `STEEL_BEVEL` (0.0012), `THREAD_R` (0.00029),
`WOUND_W` (0.0014, the visible gap half-width, applied after the camera solve), `KEY_E` (9.5), `FILL_E` (0.45),
`FILL_COL` (0.78,0.90,1.20), `STRIP_E` (120, a glossy-only strip light), `WORLD_E` (0.22), `FSTOP` (9), `SC_UNION` (1),
`EXPOSURE` (-1.6: at -0.4 the lit skin clipped red at 1.0 in the raw render).

The grade in `post.py` is fitted on skin cells only of a render at these defaults. If you change the light or the
exposure, refit it: a gain/offset grade lifts the blacks, and fitting the steel with the skin turns dim skin yellow.

The cut (`leg.py`): each side is a steep wall topped by a quarter-round shoulder (`SHOULDER_R` 0.6 mm faces the key
and makes the bright rim, `SHOULDER_L` 1.5 mm faces away and darkens into the gap). The wound shading keeps the top
of the wall pale pink (cut dermis) down to the shadow line, then near-black maroon with clot blotches and no sheen.
