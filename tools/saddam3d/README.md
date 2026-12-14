# Saddam cartoon character (3D, Blender from code)

A toon-shaded 3D version of the creator's GPT drawing (olive tunic, moustache, combed hair), built, rigged and
animated entirely from code so he can be reused in any NullDynasty shot. Blender 5.3, Cycles on CPU. The look is
emission-only toon materials (a fake key light, colour ramps, rim and AO darkening) with inverted-hull ink outlines.

The reference drawing itself stays out of the repo. `parts.json` holds the moustache and brow contours segmented
from it (`seg_ref.py`); every other shape is measured in the drawing's pixels (350x1024) and mapped by `lib.P`.

## Pipeline

```bash
# 1. build the character (about 10 s)
blender -b --factory-startup -P tools/saddam3d/build.py -- --parts tools/saddam3d/parts.json \
    --blend out/saddam/s3.blend [--front out/saddam/front.png [--headcrop 1]]
# 2. rig him
blender -b out/saddam/s3.blend -P tools/saddam3d/rig.py -- out/saddam/rigged3.blend
# 3. animate and render a shot (RGBA PNGs; 720p about 8 s a frame)
blender -b out/saddam/rigged3.blend -P tools/saddam3d/anim_speech.py -- out/saddam/speech720 [--res 1920x1080] \
    [--stills 1,17,43]
# 4. encode: mp4 on the drawing's background + ProRes 4444 with alpha
tools/saddam3d/encode.sh out/saddam/speech720 out/saddam/saddam_speech_720p
```

Checks: `turn.py` (turnaround strip), `compare.py` and `silhouette.py` (front render against the drawing),
`grid.py` (pixel grid for measuring the drawing).

## Rig (`rig.py`, posed with `pose.py`)

Bones: root, hips, chest, neck, head, jaw, must (moustache), hair, brow.R/L, eye.R/L, pupil.R/L, and
shoulder / upperarm / forearm / hand .R/.L. R is his right, the viewer's left.

- The head mesh deforms with head and jaw; the sleeves bend along shoulder, upper arm and forearm. Everything
  else (face decals, hair, tunic parts, cuffs, hands) rides its bone rigidly.
- Mouth: the `mouth` object scales in Z from 0 (closed) to about 1.45 (open), in step with the jaw angle.
- Blink: `pose.scale_world_z('eye.R', s)`.
- Hands: `pose.hand('R', 'open' | 'fist', frame)` swaps the mitten fist and the open hand.
- Pupils: move them with `move_pupil` in `anim_speech.py`, which slides them over the eye white; a plain world
  move sinks them under the white at the inner corners.
- Arms: `pose.aim2(bone, direction, normal)` points a bone and sets its twist explicitly.

## Shot: `anim_speech.py`

3 s loop at 30 fps: right hand raised and waving to the crowd, left fist pumping on three stressed words, the
mouth and moustache talking (13 syllables, a pause at 1.3 s), nods and turns, angry brows that lift on the
stresses, a glance to the camera, one blink, hair lagging the head, and a slow camera drift.
