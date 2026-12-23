# The Silent Killer in the Room: MM-style re-edit, GPT prompt pack

**22 new images.** All 86 images from the first CO video are reused as they are. Beat numbers refer to `BEAT_SHEET.md`.
**Sound:** no music. Every SFX is made in code.
**Render:** 4K, 30 fps.

## Rules
1. Name each file exactly by its code. Download GPT's **largest native size** and don't upscale it.
2. **Cut-outs** go on a **transparent background**. If GPT refuses, use a plain flat light-grey background (#D9D9D9) with no shadow; I cut those out myself.
3. **Copy the STYLE text exactly** into every prompt.
4. For **edit** items, edit the named image and change ONLY what is written.
5. Keep every object **whole, centred, filling about 70% of the frame**, never cropped.
6. **No text anywhere:** no letters, numbers, logos or labels. I add all text in code.
7. **Backgrounds:** keep the **top 30% calm and empty** (the titles go there) and the middle clear (I place props there).

## Character consistency (read first)
- **The family:** always attach **CS1** (the family character sheet) to every prompt with a family member, plus the named reference image.
- **The father's close-ups:**
  - Old MN01 (the man in the kurta) is **dropped**. Beat 31 uses **FM07**, which already matches.
  - Old MN02 (the nose with a mole) is **dropped**. Beat 32 uses **NS01**, which already matches.
  - Old MN03 (the nostril) is **remade below**, so the zoom from NS01 carries on with the same skin and moustache.
- **The father's hand** always has the **thin red thread on the right wrist**, as in FM11.

---

## STYLE LOCKS

### STYLE D: diorama (same as the first CO pack)
```
A stylised miniature-diorama look, like a high-end cinematic 3D render of a small handmade set: photoreal
materials (block-print cotton quilts, clay, worn painted wood, brass), soft volumetric light, strong saturated
colour lighting, shallow depth of field, subtle film grain. North Indian home, winter, 2024. NOT cartoon,
NOT plastic, NOT over-sharpened. NO text, NO letters, NO logos, NO watermarks.
```

### STYLE M: studio prop (new: the mustard, walnut and emerald science props)
```
A tactile studio product photo, like a premium science-explainer still: one photoreal object, soft warm top
light, gentle rim light, rich colour, crisp detail, slight film grain, shot as if it sits on a table.
NOT cartoon, NOT plastic, NOT a drawing. NO text, NO letters, NO numbers, NO logos, NO watermarks.
```

### STYLE P: studio plate (new: the empty science backgrounds)
```
An empty studio backdrop photo, portrait 9:16, soft spotlight in the centre, darker edges, subtle real texture,
slight film grain. The top 30% calm and plain. Nothing on it. NO text, NO letters, NO logos, NO watermarks.
```

### CUT-OUT HEADER (add to every cut-out prompt)
```
Isolated cut-out on a fully transparent background (PNG with alpha). No scenery, no floor, no background colour.
The whole subject inside the frame with a small margin, nothing cropped, clean soft edges.
```

---

## Part 1: Backgrounds (5). No cut-out header.

| Code | Size | Used in | Prompt |
|---|---|---|---|
| MM01 | portrait 1024x1536 | beats 11, 19–20, 22–24, 38–39, 42, 49 | `STYLE P. A warm mustard-yellow (#E2B93B) notebook-paper backdrop seen straight on: fine paper grain and very faint thin horizontal ruled lines, a soft round spotlight in the middle, edges falling off to deep ochre.` |
| MM02 | portrait 1024x1536 | beats 4, 12, 36, 48, 58 | `STYLE P. An empty dark walnut wood desk seen from directly above: rich wood grain, a soft spotlight from the top centre, dark warm vignette at the edges.` |
| MM03 | portrait 1024x1536 | beats 51–52, 55–56 | `STYLE P. A wall of small glossy deep emerald-green square tiles (#0F4A3E) seen straight on, thin cream grout lines, soft light from the top, slight vignette.` |
| SET01W | **landscape 1536x1024** | beats 10, 29–30, 46 (the camera travels across it) | edit **SET01** → `Same room, same walls, same lighting and colours, but seen much wider: the empty floor spreads from the left, where the bed stands (just its wooden frame, no people), across the middle (empty clay floor where a coal pot will stand) to the right, where the old green door with its iron latch is closed. Keep the top third plain wall and ceiling beams.` |
| SET03b | portrait 1024x1536 | beat 13 | edit **SET03** → `the next morning: the frost on the glass catches pale cold daylight, the lamp glow outside is gone, everything bluish-grey and still.` |

## Part 2: The father (3). STYLE D + CUT-OUT HEADER, attach CS1.

| Code | Used in | Attach | Prompt |
|---|---|---|---|
| MN03 | beat 32 | CS1 + **NS01** | `STYLE D. Macro close-up looking straight up into the right nostril of the SAME man as the attached nose close-up: the same warm skin tone and pores, the edge of the same thin black moustache at the bottom, a dark round tunnel glowing faintly pink deep inside, fine hairs at the rim.` |
| HD01 | beat 1 (the hook) | CS1 + **AG01** + **FM11** | edit **AG01** → `add THE FATHER's two hands from the top of the frame, palms open and held above the glowing coals to warm them, sleeves of a grey wool sweater at the wrists, a thin red thread on the right wrist; the coals light the palms orange.` |
| HA01 | beat 46 | CS1 + **FM11** | `STYLE D. THE FATHER's right hand (thin red thread on the wrist) reaching weakly forward from the edge of a magenta block-print quilt, fingers half open and drooping, too tired to grip, warm side light, seen from the side.` |

## Part 3: Studio props (14). STYLE M + CUT-OUT HEADER.

| Code | Used in | Prompt |
|---|---|---|
| MP01 | beat 12 | `A printed map of India on an old cream paper sheet, top-down, beige land with thin brown state borders, pale blue sea, slightly curled corners, NO names, NO labels, NO text of any kind.` |
| PL01 | beat 38 | `A heavy brass padlock with its steel shackle OPEN, front view, polished, warm highlights.` |
| PL02 | beat 38 | edit **PL01** → `the shackle now CLOSED and locked; everything else exactly the same (same size, same position, same angle).` |
| QM01 | beat 20 | `A big glossy 3D question mark made of red lacquered plastic, standing upright, front view, soft reflections.` |
| FL01 | beat 19 | `A single wooden matchstick burning with a bright orange flame, standing upright, front view.` |
| SM01 | beat 19 | `A soft puff of grey smoke rising in a gentle curl, semi-transparent wispy edges.` |
| BE01 | beat 19 | `A small polished brass hand bell with a dark wooden handle, standing upright, three-quarter view.` |
| AL01 | beats 14, 42, 56 | `A vintage brass twin-bell alarm clock, cream face with dots for hours and NO hands and NO numbers, front view.` (I draw the hands in code.) |
| EB01 | beat 23 | `A glossy anatomical model of a human eyeball on a small brass stand, iris dark brown, three-quarter view.` |
| NO01 | beat 23 | `A white plaster art-class sculpture of a human nose, side three-quarter view, matte chalky surface, soft shadows.` |
| ST01 | beat 24 | `A doctor's stethoscope laid in a loose curve, black tubing, silver chest piece, top-down view.` |
| LU01 | beat 42 | `A glossy anatomical model of a pair of human lungs, soft pink, front view.` |
| HE01 | beat 49 | `A small Indian electric room heater with two glowing orange coil rods behind a chrome guard, front view.` |
| RM01 | beat 49 | `A tiny miniature diorama room box seen from the front like a dollhouse: indigo-blue plank walls, a small closed green door and a closed shuttered window, a little bed inside, warm orange glow, the box's front open.` |

---

## What I make in code (nothing to generate)
- **Text, cards and plates:** all titles; the brass date plate (14 \| JANUARY \| 2024); the 200 × STRONGER counter plate; text on the news and source cards; the phone screen.
- **Marks and lines:** red crosses, green ticks and rings; the clock hands; the heart-rate line; the crossed-out bed icon.
- **Effects:** frost, haze, CO molecules filling the room, sparks and dust, window lights going out, the pigeon silhouette.
- **Overlay:** the notebook overlay (crease, 7 holes, vignette, grain).
- **Sound:** every SFX — whooshes, thuds, metal clicks, pin pops, ticks, crackle, heartbeat, door creak, hiss, wind.

## Reused from the first CO pack
**Not reused:** MN01 and MN02 (dropped). MN03 is replaced by the remake above.

- **Sets, walls, texture:**
  - **Sets:** SET01, SET01b, SET02, SET03, SET04, SET05, SET06, SET07.
  - **Walls and texture:** WL01–WL04, BG06.
- **Characters:** CS1, FM01–FM11, NS01, EY01.
- **Story props:**
  - AG01–AG05, AR01, PR01–PR12;
  - CO01–CO03, GA01, GA02, BR01, BR02, HT01, HT02;
  - FX01–FX03, FX10–FX13.
- **Inside the body:** BG02–BG05, LG01–LG03, RB01–RB05, HB01, HB01b, HB02–HB05, MO01–MO03.

## What to send
All **22 images** (MM01, MM02, MM03, SET01W, SET03b, MN03, HD01, HA01, MP01, PL01, PL02, QM01, FL01, SM01, BE01, AL01, EB01, NO01, ST01, LU01, HE01, RM01) in one Drive folder, at native size.
