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

Bones: root, hips, chest, neck, head, jaw, must (moustache), hair, brow.R/L, eye.R/L, pupil.R/L,
shoulder / upperarm / forearm / hand .R/.L, and per hand f0a..f3c (index to pinky, three segments each) and
t0..t2 (thumb). R is his right, the viewer's left. 52 bones.

- Hands (`hand.py`): one skinned mesh per hand (palm, four fingers, thumb, each finger its own shell so the ink
  outline draws the lines between them). `pose.fingers(side, 'fist' | 'open' | 'relaxed' | 'flat' | dict,
  lag=(mcp, pip, dip), sway=deg)`; `pose.mix_hand(a, b, t)` blends two hand poses. Point a hand with
  `pose.aim2('hand.R', direction, palm_normal, rest_normal=pose._hand_axes('R')[2])` to say where the palm faces.
- Mouth: `pose.mouth(open, wide, round)` drops the jaw and shapes the mouth (shape keys closed / wide / round).
  The mouth mesh has the same jaw weights as the skin, so it opens with the face; teeth and tongue are in its
  shader. Closed, it hides under the moustache like the drawing.
- The head mesh deforms with head and jaw; the sleeves bend along shoulder, upper arm and forearm. Face decals,
  hair, tunic parts and cuffs ride their bones rigidly.
- Blink: `pose.scale_world_z('eye.R', s)`. Pupils: `move_pupil` in `anim_speech.py` slides them over the eye
  white (a plain world move sinks them under it at the corners).
- Arms: `pose.aim2(bone, direction, normal)` points a bone and sets its twist explicitly.

## Shot: `anim_speech.py`

3 s loop at 30 fps, animated pose to pose: `Track` keys (cubic, auto or flat tangents) over a periodic
timeline, and `spring()` for secondary motion (hair, moustache, the waving wrist and fingers dragging).

- Three stressed words (frames 20, 56, 74): anticipation (fist pulls back, chin lifts, body coils), a fast hit
  (fist punches up beside the head, head snaps down, brows jump, mouth wide), overshoot and settle.
- Lip sync: a mouth shape per syllable (`VIS`), with a breath pause at frames 36 to 44.
- The right hand waves from the elbow the whole time; the wrist and fingers drag behind.
- On the pause the eyes dart to the camera before the head turns, he blinks on the turn, the fist loosens and
  clenches again.
- Low medium shot with a slow drift.
