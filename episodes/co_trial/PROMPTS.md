# CO trial (10 s): GPT prompt pack

**Goal:** a 10-second test of the reference's hardest part, the **journey inside the body**, made with OUR assets, OUR animation and OUR editing.

**Segment:** reference VO **60.8–70.8 s**. The narration, in Hindi, says (roughly) "with each breath it reaches the blood. Haemoglobin, which carries oxygen to the whole body, CO grips it more than 200 times tighter…".
- The reference VO is used **only for this private test**. For a real upload we use your own VO.
- Final format: 9:16, 2160x3840 (4K), 30 fps.

## How I animate it (Zack D. Films style, in Remotion)

The 3D look comes from **layered 3D-render-style images** that I move in depth, plus things drawn in code:
- **Camera fly-through:** I scale each layer at a different speed (true parallax). When we fly *into* the nose, the nostril fills the frame and I cross into the next world with a radial zoom-blur.
- **Particles in code:** dozens of molecules and blood cells drift and tumble at different depths, with motion blur, shadows and focus blur.
- **Bonding in code:** the CO molecule homes in, snaps into the haem pocket with a glow "lock", and the O2 molecules bounce off.
- **Headlines:** two-line text, small white over big orange, revealed on the words.
- **Wood-board texture** over every frame, plus a colour grade.

### Shot plan (real times inside the 10 s)
| Time | VO (meaning) | Shot |
|---|---|---|
| 0.0–1.2 | "with each breath…" | **S1:** bedroom at night. The sleeping man in side profile; CO molecules drift from the left toward his face. Headline "WITH EACH BREATH". |
| 1.2–2.4 | "…it goes in" | **S2:** a fast push into his nose. The nostril fills the frame, then a zoom-blur into the dark airway. |
| 2.4–3.3 | | **S3:** flying down the airway past branching tubes to the air sacs, with CO molecules flying with us. |
| 3.3–4.5 | "into the blood" | **S4:** through the thin air-sac wall into a red bloodstream tunnel; blood cells tumble past, near and far. Headline "INTO THE BLOOD". |
| 4.5–6.0 | "haemoglobin, which carries oxygen…" | **S5:** we approach one red blood cell, then push into it to reveal the **haemoglobin** protein (4 lobes). Cyan O2 molecules sit in its pockets. Headline "HEMOGLOBIN". |
| 6.0–8.3 | "CO grips it 200× tighter" | **S6:** close-up of one haem pocket. A CO molecule shoots in, knocks out the O2 and snaps in with a red glow "lock"; a pulse ring and a camera kick. The O2 bounces away. Headline "200× TIGHTER". |
| 8.3–10.0 | "takes oxygen's place" | **S7:** pull back. All 4 pockets now hold CO, and the O2 molecules drift off helplessly; the colour cools. Headline "CO TAKES / OXYGEN'S SEAT". |

---

## Rules (same as our previous packs)
1. Name files exactly by code. Use GPT's **largest native size, no upscaling**.
2. **Cut-outs** go on a **transparent background**. A plain light-grey background is fine if GPT refuses.
3. **Copy the STYLE text exactly** so everything matches.
4. For the **edit** items (`b`), edit the previous image and change ONLY what is written.
5. Keep subjects **big and centred** with a small margin, so they stay sharp when I zoom in.

---

## STYLE LOCKS

### STYLE A: bedroom diorama (S1, S2)
```
Cinematic stylised miniature-diorama look, like a high-end 3D render of a small Indian bedroom set at night:
saturated deep indigo-blue wall light and a warm orange glow from a coal pot, soft volumetric light, subtle film
grain, shallow depth of field. Photoreal materials (cotton quilt with block-print pattern, skin pores, clay).
NOT cartoon, NOT plastic, NOT over-sharpened. NO text, NO letters, NO watermarks, NO logos.
```

### STYLE B: inside the body (S3–S7)
```
High-end 3D medical animation render in the style of a viral science short: glossy, wet, translucent organic
surfaces with subsurface scattering, deep crimson and magenta tones, soft rim light, volumetric glow, floating
depth particles, shallow depth of field with creamy bokeh, cinematic. Hyper-detailed, clean, beautiful, not gory.
NOT a diagram, NOT a textbook drawing, NOT cartoon. NO text, NO letters, NO labels, NO watermarks.
```

### CUT-OUT HEADER (add to every cut-out prompt)
```
Isolated cut-out on a fully transparent background (PNG with alpha). No scenery, no floor, no background colour.
The whole subject inside the frame with a small margin, nothing cropped, clean soft edges.
```

---

## ASSETS (27 images)

### Backgrounds (no cut-out header): portrait 1024x1536
| Code | Prompt |
|---|---|
| BG01 | `STYLE A. Empty night bedroom corner close-up: indigo-blue painted wall with old wooden plank texture, a small window with a moon outside, warm orange coal glow coming from the bottom left, nobody in it.` |
| BG02 | `STYLE B. The inside of a human windpipe seen from inside looking down its length: a ribbed pink tunnel with soft wet walls, glowing deeper inside, branching into two dark openings far away.` |
| BG03 | `STYLE B. Inside a lung: a field of translucent pink air sacs (alveoli) like clusters of glowing balloons, fine red capillaries on their thin walls, soft depth haze, looking forward into the cluster.` |
| BG04 | `STYLE B. Inside a blood vessel: a long glowing deep-red tunnel with soft curved walls, warm light at the far end, plasma haze, empty (no blood cells).` |
| BG05 | `STYLE B. A deep crimson-magenta abstract background inside the blood, soft blurry out-of-focus shapes of blood cells far away, glowing particles, no subject in the middle.` |
| BG06 | `A flat front view of old painted wooden boards, vertical planks with faint seams, subtle nail holes and grain, evenly lit, neutral mid-grey colour, full frame, no objects. (Used as a texture overlay.)` |

### The man (CUT-OUT HEADER + STYLE A)
| Code | Prompt |
|---|---|
| MN01 | `An Indian man aged 38 sleeping on his back, seen in side profile facing RIGHT, head on a white pillow, a red block-print quilt pulled to his chest, thin moustache, peaceful closed eyes, mouth closed. Include the pillow and the top of the quilt.` |
| MN02 | `Extreme close-up of the same man's nose in side profile facing RIGHT, the nostril clearly visible and dark, warm skin with pores, part of the moustache and closed eye at the edges. Fill most of the frame.` |
| MN03 | `Macro close-up looking straight into a human nostril opening: a dark round tunnel framed by soft skin and fine hairs, glowing faintly pink deep inside.` |

### Lungs (CUT-OUT HEADER + STYLE B)
| Code | Prompt |
|---|---|
| LG01 | `A branching bronchial tree of human airways, glossy pink translucent tubes splitting into smaller branches, glowing softly, front view.` |
| LG02 | `A single cluster of alveoli (tiny air sacs) like a bunch of translucent pink grapes, fine red capillaries wrapped around it, glowing.` |
| LG03 | `A thin translucent pink membrane sheet with a web of fine red capillaries on it, slightly curved, glowing from behind (the wall between air and blood).` |

### Blood (CUT-OUT HEADER + STYLE B)
| Code | Prompt |
|---|---|
| RB01 | `A single red blood cell, glossy biconcave disc, three-quarter view, deep red with subsurface glow.` |
| RB02 | `A single red blood cell seen edge-on (side view), glossy deep red.` |
| RB03 | `A single red blood cell seen face-on, showing the dimple in the middle, glossy deep red.` |
| RB04 | `A small group of 5 red blood cells tumbling at different angles, glossy deep red, with soft motion blur.` |
| RB05 | `A huge red blood cell filling most of the frame, three-quarter view, its surface translucent so you can faintly see clustered protein shapes glowing inside.` |

### Haemoglobin (CUT-OUT HEADER + STYLE B; HB02–HB04 must be the SAME pocket, SAME camera; make each by EDITING the previous)
| Code | Prompt |
|---|---|
| HB01 | `A haemoglobin protein molecule: four rounded lumpy glossy coral-red lobes clustered together like a blackberry, each lobe with a small glowing pocket holding a tiny glowing orange-gold centre (the haem iron), floating, front three-quarter view.` |
| HB01b | edit HB01 → `each of the four pockets now holds a small cyan-and-white molecule of two spheres (oxygen), glowing cyan.` |
| HB02 | `Extreme close-up of ONE haem pocket in the haemoglobin protein: a glossy coral-red cup-shaped cavity with a glowing orange-gold iron centre at the bottom, EMPTY, camera looking slightly down into it.` |
| HB03 | edit HB02 → `the pocket now holds a cyan-and-white two-sphere oxygen molecule resting on the iron, glowing cyan.` |
| HB04 | edit HB02 → `the pocket now holds a black-and-red two-sphere carbon monoxide molecule locked tightly on the iron, a hot red glow around it, the pocket edges tightened around it.` |
| HB05 | edit HB01 → `all four pockets now hold black-and-red two-sphere carbon monoxide molecules with red glows, the whole protein slightly darker and duller.` |

### Molecules (CUT-OUT HEADER + STYLE B; I also generate extra copies in code)
| Code | Prompt |
|---|---|
| MO01 | `A carbon monoxide molecule: one glossy black sphere joined to one glossy red sphere by a short stick, ball-and-stick model, studio-lit, 3/4 view.` |
| MO02 | `An oxygen molecule: two glossy cyan-white spheres joined by a short double stick, ball-and-stick model, studio-lit, 3/4 view.` |
| MO03 | `The same carbon monoxide molecule as MO01 with strong motion blur streaking to the left, flying fast.` |

### FX (CUT-OUT HEADER)
| Code | Prompt |
|---|---|
| FX01 | `Soft glowing particles and dust, warm orange and pink, scattered, semi-transparent.` |
| FX02 | `A bright red-orange glowing energy ring, like a shockwave, seen face-on, soft edges.` |
| FX03 | `Wisps of thin cold breath vapour, soft white, semi-transparent.` |

---

## Text (I build this in code, nothing to generate)
- **Headlines:** "WITH EACH BREATH" → "INTO THE BLOOD" → "HEMOGLOBIN" → "200× TIGHTER" → "CO TAKES / OXYGEN'S SEAT".
- **Style:** a small white line over a big orange line, in a tall narrow bold font. I'll use a free, open-licence font close to the reference's.

## What to send
All **27 images** (BG01–BG06, MN01–MN03, LG01–LG03, RB01–RB05, HB01, HB01b, HB02–HB05, MO01–MO03, FX01–FX03) in one Drive folder or zip, at native size.
