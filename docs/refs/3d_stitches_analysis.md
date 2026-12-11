# Reference study: "How Stitches Work" (3D medical explainer Short)

Study only. The reference file stays local and is never committed, and none of its frames, audio or script go into a
video. This note records how it is built so we can build our own 3D format from scratch.

Method: ffprobe; ffmpeg scene scores on every frame; 310 frames at 10 fps viewed as 13 contact sheets; full-resolution
stills at 12 moments plus crops of the needle and the vessels; per-frame camera motion measured with OpenCV (ORB
features, `estimateAffinePartial2D`, accumulated zoom/roll/pan); the voice transcribed with word timestamps
(faster-whisper small); loudness (EBU R128), spectrogram, tonal-bin and transient analysis.

## 1. Format

| | |
|---|---|
| Picture | 1080x1920 (9:16), 29.97 fps, 930 frames, 31.09 s, H.264 ~2 Mbit/s |
| Sound | AAC 44.1 kHz stereo, practically mono (L/R correlation 0.988), integrated −12.0 LUFS, loudness range 1.6 LU |
| Edit | **No cuts.** The highest scene score in the whole file is 0.024 (a hard cut scores 0.3+). It is one continuous shot |
| Text | **None.** No captions, no labels, no title, no watermark visible at contact-sheet size |

The whole video is a single camera move on a single object (one calf), and the story happens *on* that object.

## 2. Camera (measured)

Zoom is relative to frame 0, roll in degrees, pan in pixels per frame at 270 px width (sign: − = image moves left/up).

| Time | Zoom | Speed | Roll | What it does |
|---|---|---|---|---|
| 0–1 s | 1.00 → 1.22 | +0.69 %/frame | +0.7 | push-in starts at full speed (no ease-in), drifting up-left |
| 1–3 s | 1.23 → 1.90 | +0.72–0.76 %/f | +2.2 | steady push, follows the stitch down the wound |
| 3–4 s | 1.91 → 2.14 | +0.40 %/f | +2.4 | eases out as the thread is pulled tight |
| 4–9 s | ~2.15 | ~0 | +3.0 → +4.1 | near-hold: only a slow roll (~0.25°/s). Scissors snip and inflammation play here |
| 9–12 s | 2.16 → 2.80 | ramps 0.06 → 0.44 %/f | +4.2 | second push eases in on "new cells repair" |
| 13–15 s | 2.82 → 5.82 | peak +0.89 %/f at 14 s | +4.9 | fastest push, into the gap as collagen rises |
| 16–21 s | 5.85 → 8.84 | 0.40 → 0.06 %/f | +5.0 | long ease-out, vessels grow inside the gap |
| 22–23.9 s | ~8.9 | ~0 | +5.0 | hold at the deepest point while tissue fills |
| 23.96 s | 8.8 | — | — | pull-back starts abruptly (no ease-in), ~0.66 s before "And over a few weeks" |
| 24–26 s | 8.72 → 0.97 | −2.95 %/f peak | +3.9 → −1.8 | fast pull-out, panning down-right; stitches vanish mid-move |
| 27–31 s | 0.96 → 0.54 | −0.97 → −0.18 %/f | −4.0 → −6.1 | long ease-out to a shot **wider than frame 0** (shorts, socks, sneakers) |

So the camera is: push (0–4) → hold (4–9) → ease-in push (9–15) → ease-out (15–22) → hold (22–24) → snap pull-back
with a long ease-out (24–31). Total depth ~8.9× in, then 16× back out. Roll creeps one way the whole push-in
(0 → +5°) and swings the other way on the way out (to −6°), which makes the move feel hand-held rather than robotic.
It never stops completely: even the holds have roll and a few tenths of a pixel of drift.

The end frame is wider and different from frame 0, so the video does **not** loop. It ends on a calm
re-establishing shot of the healed leg mid-step.

## 3. Beat by beat (picture synced to voice)

Voice: one calm male narrator, five sentences, 0.0–30.4 s, ~2.6 words/s. Times below are from the word timestamps.
Cue words are quoted only to mark timing.

**0.0–6.3 s: stitching and the snip**
- **Frame 0** (on "When you get stitches"): the payoff picture is already there. A wide calf (grey shorts, blue socks,
  white sneakers, the other leg mid-stride behind, soft-focus), an open wound as a dark-red slit about a third of the
  calf long, white thread coming in from off-screen left, the first stitch already forming at the top of the wound.
- 0.5–3.5 ("threads a needle through your wound"): a running stitch spirals down the wound top to bottom, ~11–12
  loops, one loop roughly every 0.25 s. The thread is plain matte white and casts crisp shadows on the skin. The camera
  follows it down.
- 3.4–4.4: the needle leaves bottom-right as a straight white line.
- 3.8–4.6 ("pulls it tight"): every loop cinches at once; the wound gap closes from a slit to a thin dark line.
- 5.4–6.2 ("to close the skin"): steel scissors with a gold pivot screw slide in from bottom-left, snip the thread
  at ~5.7–5.9 s and leave bottom-right by 6.2 s. Transients at 5.32, 5.71 and 5.85 s are probably a snip sound effect
  (likely, not confirmed).

**6.3–13.8 s: inflammation**
- 7.1–9.6 ("As the stitches hold the edges together"): the near-hold. Nothing new appears; only the camera roll.
- 9.7–13 ("the wound becomes inflamed"): a red-pink swelling grows along both edges of the wound (10.2–11.4 s), with a
  yellowish halo at its rim, a soft gradient rather than a hard edge.
- 12–13.7 ("new cells begin to repair the tissue"): the swollen lips bulge; the second push-in starts.

**14.5–24.6 s: collagen and blood vessels (the macro section)**
- 14.5–18.3 ("connective tissues and collagen start to create skin"): a yellow-ochre ribbon (collagen) rises from the
  bottom of the gap and fills it between the swollen lips (15–18 s).
- 18.8–19.2: small dark-red dots appear (vessel buds).
- 19.2–21.6 ("then blood vessels form to nourish these developing tissues"): saturated orange-red (~`#FF3A00`)
  branching vessels grow along the gap. They look flat and unlit, almost emissive, and stand out on purpose against
  the lit skin.
- 22.4–24.2 ("filling in the area"): the vessels darken and merge into dark-red ridged tissue (22.6–23.5 s).

**24.6–31 s: healing and the pull-back**
- 24.6–26 ("And over a few weeks"): during the fast pull-out the stitches thin and disappear (~25.5–25.8 s) and the
  wound shrinks to a raised pink scar line. The change is hidden inside the camera move.
- 26–28 ("the wound will have healed together"): wide again; the scar fades to a faint line.
- 28.5–30.4 ("and the stitches are removed"): final wide: shorts pocket, blue socks, white sneakers, the other foot
  lifting a little. Music and voice end together at ~30.4 s.

Pattern: every sentence gets exactly one visible change on the object, and the change starts on the sentence's key
noun or verb (needle → spiral, tight → cinch, close → snip, inflamed → swell, collagen → ribbon, vessels → branches,
weeks → stitches vanish). The camera moves between changes and holds while they happen, except at the end, where the
change is hidden inside the move.

## 4. The look

- **Style:** stylised photoreal 3D, the "clean CG body explainer" look. Not clay, not cartoon.
- **Skin:** warm, subsurface-scattered (light glows through the edges), base around `rgb(188,129,96)`, visible
  pores and fine leg hair, a strong procedural bump that only shows at close range. The macro shots at 6–9× hold up
  because the skin has detail at several scales.
- **Wound and tissue:** dark-red slit; inflammation as a pink-red raised band with a yellow gradient rim; collagen as a
  smooth ochre ribbon; vessels as flat orange-red branching shapes; final scar as a pink raised line. Each stage is a
  colour change you can read at phone size.
- **Background:** no environment, only a soft studio-blue gradient, ~`rgb(138,197,241)` top-left to
  `rgb(162,219,255)` bottom-right. The blue is the complement of the warm skin, so the leg always pops.
- **Light:** one soft key from upper left, crisp contact shadows (the thread shadows are sharp), soft fill, and a
  strong dark vignette on the close-ups.
- **Lens:** shallow depth of field; the edges of the leg and the far leg are blurred.
- **Props:** plain matte white thread; steel scissors with a gold screw (simple, clean, shiny).
- **Flaws seen:** a faint horizontal line across the calf at ~60 % height in the early frames (likely a texture seam or
  render artefact). Nobody would notice at phone size.

## 5. Sound

- Voice: clear, close, dry, no reverb, steady pace, no hype.
- A continuous music bed under the whole video. In the pauses it sits only ~5 dB below the voice, so it is loud for a
  bed. Sustained tones at 409–474 Hz and 581–603 Hz; a low-band pulse every ~0.58 s (~103 bpm; that tempo is a weak
  estimate). It stops with the last word.
- Probably one sound effect (the scissor snip at ~5.7 s). The other high-frequency transients match consonants in the
  voice. No whooshes on the camera moves.

## 6. Why it works (what to copy as a method, not as content)

1. **One object, one shot.** The viewer never has to re-orient; the whole story is a time-lapse on one patch of skin.
2. **Frame 0 is the subject in action** (the wound already being stitched), not a title.
3. **One change per sentence, on the key word.** Say it, see it.
4. **The camera does the pacing:** push in when the story goes deeper, hold while something happens, pull out for
   "weeks later".
5. **Colour carries the science:** each stage gets its own colour (red slit → pink swelling → ochre collagen →
   orange vessels → pink scar), so it reads without labels.
6. **Clean, not gory:** no blood flow, no gaping flesh, everything stylised and dry. (This matters for ad
   suitability: keep injuries this clean or cleaner.)

## 7. What it means for building it ourselves

Building blocks the reference uses, mapped to tools:

| Need | Blender (bpy, Cycles) | three.js (headless Chrome) |
|---|---|---|
| Skin with subsurface glow, pores, hair | native (Principled SSS, hair curves) | approximated (custom shader, no real SSS) |
| Thread spiral growing along a path | curve + animated bevel/end factor | tube geometry with drawRange, easy |
| Wound closing, swelling, collagen, vessels | shape keys, geometry nodes, animated masks | morph targets, shader uniforms, easy to drive from code |
| Shallow depth of field, soft shadows, vignette | native, physically correct | post-processing, convincing but cheaper |
| Render speed with no graphics card | slow (needs a test; likely tens of seconds or more per frame on 4 cores) | ~2 s per frame at reduced resolution in software GL (per the faceless-shorts notes) |

What this container has: 4 CPU cores, 15 GB RAM, **no GPU**. Blender is not installed, but Blender-as-a-Python-module
(`bpy` 5.3.1) is on PyPI; three.js 0.187.0 is on npm.

There is already a related skill installed: **faceless-shorts → Deep Dive 3D** (three.js, signed-distance-field
"clay" people, warm sets, x-ray bodies, captions, cuts per line). It is a good engine reference, but its look is
different from this reference: clay rather than photoreal skin, captions on screen, a cut on every line, and a no-wounds
rule. A new skill would borrow its timing and capture plumbing, not its look.

Open questions before building:
- Blender look (closest to the reference, slow renders) or three.js look (fast, less realistic)? A one-frame test of
  each on this machine would settle it.
- Language and voice: the creator's Hindi VO like before, or something else?
- Music: the old NullDynasty rule is no music. The reference relies on a music bed. Does the rule carry over?
- Captions: the reference has none. Keep it that way?
- Frame rate and resolution: reference is 1080x1920 at 29.97; the old house rule was 4K 30 fps.
