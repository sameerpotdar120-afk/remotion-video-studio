# सिकंदर और भारत: intro test (0:00–1:44). GPT image and Veo prompts

These are all the pictures I need from you for the intro test. Everything else is built here in code:
- the black-and-white satellite maps and their colour fills;
- the army tokens, arrows and numbers;
- the source cards, text and question medallions.

| Group | Count | What |
|---|---|---|
| Character references (R1–R5) | 5 | not shown on screen |
| Portrait cut-outs | 5 | the people who rise out of the map |
| Scene images | 9 | in layers, built into 2.5D |
| Props | 3 | |
| Veo clips | 3 | |

## How to generate (read once)

**People**
- **Make the five references (R1–R5) first.** Every later image of that person says "Attach R…". Attach that image and
  keep the first line of the prompt, so the face and build stay the same in every shot.
- **Portraits and cut-out layers:** generate them on **one plain flat light-grey backdrop**, with nothing touching the
  frame edges. I cut them out. Plates (full backgrounds) fill the whole frame.

**Look**
- **One look for every image:** photoreal cinematic painting, muted realistic colours, sharp, high detail, no grain.
  Keep the light direction each prompt names, or the layers of one shot won't match.
- **No text in any image:** no letters, labels, signatures, logos or watermarks. Ask for a retry if writing appears.
- **Size:** the largest GPT gives, 16:9 landscape unless noted. I upscale to 4K.

**Veo**
- Veo clips never show a named real person. They show places, animals, crowds and soldiers from behind or at a
  distance only.
- Generate 16:9, 8 seconds, at the highest quality offered.
- Send the clips as they come. I remove the Gemini star mark from every clip with `tools/russia/destar.py`; the
  originals stay in `orig/`.
- Every Veo clip is labelled "AI video" on screen, and every GPT image "AI illustration".

**Delivery:** name each file by its code (`R1.png`, `A01.png`, `V01.mp4` …) and send them as a batch whenever you like.
The shot each one is for is in `intro_test_plan.md`.

---

## 1. Character references (generate first; not shown on screen)

### R1: Alexander (सिकंदर)

```
Character reference sheet of Alexander the Great, king of Macedon, photoreal cinematic painting style, on one plain flat light-grey background. Four views side by side: head and shoulders front view at age 20, head and shoulders three-quarter view at age 20, head and shoulders three-quarter view at age 30, and a full-body standing view at age 30 in battle gear.

His appearance: an original face, not resembling any actor. Medium height, compact and athletic; fair skin with a ruddy, sun-reddened tinge; clean-shaven; thick wavy light-brown hair swept up and back from the middle of the forehead (the "anastole" lock), falling to just above the collar; a straight nose, a strong chin, intense deep-set eyes looking slightly upward, the head held with a slight tilt to his left. At 30 the face is leaner and weather-beaten, with fine lines at the eyes, a thin pale scar on the left cheekbone, and the same hair.

Battle gear in the full-body view: a white linen cuirass with bronze scale panels at the sides and shoulder guards, a short purple cloak pinned at the right shoulder, a bronze Phrygian-style helmet with two tall white plumes held under his arm, a short sword on a baldric, bronze greaves, leather sandal-boots.

Soft warm light from the left. No text, no labels, no logos, no watermark.
```

### R2: Porus (पोरस)

```
Character reference sheet of King Porus, an ancient Indian king of the Punjab in 326 BC, photoreal cinematic painting style, on one plain flat light-grey background. Four views side by side: head and shoulders front view, head and shoulders three-quarter view, head and shoulders three-quarter view wounded (a bandaged right shoulder), and a full-body standing view.

His appearance: about 45 years old; an original face, not resembling any actor; exceptionally tall and powerfully built, broad chest and shoulders, a commanding upright stance; warm medium-brown skin; a full, neatly trimmed black beard with a few grey strands; long black hair tied up under a white cotton turban wrapped high with one end falling behind; strong brows, calm proud dark eyes, a dignified unafraid expression.

Clothes and ornaments, the same in every view: a knee-length white cotton tunic with a coloured woven border, a white cotton upper cloth over one shoulder, a quilted cotton-and-leather body armour over the tunic, large gold ear ornaments, a heavy gold collar necklace, gold armlets on both upper arms, a broad sash with a long straight sword. Bare feet in the full-body view, or simple leather sandals.

Soft warm light from the left. No text, no labels, no logos, no watermark, no religious marks or symbols.
```

### R3: Darius III (Darius)

```
Character reference sheet of Darius III, the last Achaemenid king of Persia (336–330 BC), photoreal cinematic painting style, on one plain flat light-grey background. Three views side by side: head and shoulders front view, head and shoulders three-quarter view, and a full-body standing view.

His appearance: about 45 years old; an original face, not resembling any actor; tall and handsome, olive skin, dark almond eyes lined with kohl, a long, carefully curled black beard in tight rows of ringlets, curled black hair to the nape; a proud but uneasy expression.

Clothes, the same in every view: a tall cylindrical upright crown of gold with a fluted top, a long purple robe with a white central stripe and wide sleeves, a gold torque necklace, gold bracelets, a short Persian sword (akinakes) in an ornamented gold scabbard at the right hip.

Soft warm light from the left. No text, no labels, no logos, no watermark.
```

### R4: Chandragupta Maurya (चंद्रगुप्त मौर्य)

```
Character reference sheet of Chandragupta Maurya, founder of the Maurya Empire of ancient India, photoreal cinematic painting style, on one plain flat light-grey background. Four views side by side: head and shoulders three-quarter view at age 20, a full-body standing view at age 20, head and shoulders front view at age 37 as emperor, and head and shoulders three-quarter view at age 37.

His appearance: an original face, not resembling any actor; athletic and lean, medium height, warm medium-brown skin, a sharp jaw, a straight nose, alert intelligent dark eyes, a thin black moustache at 37 and clean-shaven at 20; long black hair tied in a top-knot.

At 20: a plain white cotton dhoti and a cotton upper cloth across the chest, a simple leather belt with a dagger, a single small gold ear ring, bare feet; the look of a young man watching and thinking.
At 37, emperor: a white cotton turban wrapped high with a jewelled gold band, large gold ear ornaments, a broad gold collar necklace with pearls, gold armlets, a white and saffron-bordered silk upper cloth over one shoulder, the chest partly bare. A calm, commanding expression.

Soft warm light from the left. No text, no labels, no logos, no watermark, no religious marks or symbols.
```

### R5: Seleucus (Seleucus)

```
Character reference sheet of Seleucus I Nicator, Macedonian general of Alexander and later king, photoreal cinematic painting style, on one plain flat light-grey background. Three views side by side: head and shoulders front view at age 55, head and shoulders three-quarter view at age 55, and a full-body standing view at age 55.

His appearance: an original face, not resembling any actor; a heavy, broad-shouldered veteran soldier; clean-shaven; a broad face with a strong square jaw, a thick neck, short curly grey-brown hair; a white cloth royal diadem (a flat ribbon) tied around the head with the ends hanging behind; a stern, calculating expression.

Clothes, the same in every view: a bronze muscled cuirass over a red tunic, a dark red cloak pinned at the right shoulder, a sword on a baldric, leather boots.

Soft cool light from the left. No text, no labels, no logos, no watermark.
```

---

## 2. Portrait cut-outs (they rise out of the map: head and chest, plain light-grey background)

### A01: Alexander at 30, in India

```
Attach R1. Same man as in the reference, age 30. Head-and-chest portrait, three-quarter view facing right, on one plain flat light-grey background, nothing touching the frame edges. He wears the white linen cuirass with bronze scale panels and the purple cloak; no helmet; hair windswept, dust on the face and armour from a long march; a hard, determined, slightly tired expression. Soft warm light from the left. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

### D01: Darius III

```
Attach R3. Same man as in the reference. Head-and-chest portrait, three-quarter view facing left, on one plain flat light-grey background, nothing touching the frame edges. He wears the tall gold crown and the purple robe with the white stripe; the expression is proud but his eyes glance sideways, uneasy. Soft warm light from the left. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

### P01: Porus

```
Attach R2. Same man as in the reference. Head-and-chest portrait, front view turned very slightly left, on one plain flat light-grey background, nothing touching the frame edges. He wears the white turban, the gold ear ornaments, the gold collar and the quilted armour; chin slightly raised; a calm, proud, unafraid look straight at the viewer. Soft warm light from the left. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

### S01: Seleucus at 55

```
Attach R5. Same man as in the reference, age 55. Head-and-chest portrait, three-quarter view facing right, on one plain flat light-grey background, nothing touching the frame edges. He wears the white ribbon diadem, the bronze cuirass and the red cloak; a stern, tight-lipped expression of a man forced to bargain. Soft cool light from the left. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

### C01: Chandragupta at 37, emperor

```
Attach R4. Same man as in the reference, age 37, as emperor. Head-and-chest portrait, three-quarter view facing left, on one plain flat light-grey background, nothing touching the frame edges. He wears the high white turban with the jewelled gold band, the gold ear ornaments and the gold-and-pearl collar; a calm, confident, commanding look. Soft warm light from the left. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

---

## 3. Scene images (2.5D: each part is a layer)

### E01: Porus's war elephant, side view (prop, used as the elephant tokens and in the Jhelum line)

```
A single ancient Indian war elephant of 326 BC, full body, side view facing left, standing calmly, on one plain flat light-grey background, nothing touching the frame edges. A large Asian bull elephant with long tusks capped with iron points; a heavy red-and-white woven cloth caparison over the back reaching halfway down the flanks, edged with small bronze bells; a broad rope girth; a mahout sitting on the neck with an iron goad, seen small from the side, wearing a white turban; behind him one archer with a tall bamboo longbow. No tower or castle on its back. Soft warm light from the left. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

### E02: the same war elephant, three-quarter front view, trunk raised

```
Attach E01. The same ancient Indian war elephant with the same red-and-white caparison, iron-capped tusks, mahout and archer, now in three-quarter front view facing the camera and slightly left, trunk raised high, ears spread, mid-trumpet. On one plain flat light-grey background, nothing touching the frame edges. Soft warm light from the left. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

### F01a: the Malli fort wall (plate)

```
A wide view of the mud-brick wall of an ancient fortified town in the Punjab plain, 325 BC, late afternoon. A high wall of sun-dried brick with square towers, dust in the air, scaling ladders leaning against the wall at the left, a dry flat plain in front, a pale hazy sky. The top of the wall is empty. No people close to camera. Soft warm low light from the left. 16:9 landscape, filling the whole frame. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

### F01b: Alexander leaping from the wall (cut-out)

```
Attach R1. Same man as in the reference, age 30, in the white linen cuirass with bronze scales, the purple cloak and the bronze helmet with two white plumes, a round bronze shield on his left arm and a short sword in his right hand. Full body, side view, caught mid-air as he jumps down from a high wall, cloak flying, knees bent, looking down. On one plain flat light-grey background, nothing touching the frame edges. Soft warm low light from the left. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

### F01c: the arrow strikes (macro)

```
Extreme close-up of an arrow striking a white linen-and-bronze-scale breastplate in the ribs at the left side of the chest, the iron arrowhead and shaft buried through a split in the linen, fletching of brown feathers, small splinters of bronze scale in the air, dust. Only the armour and arrow are in frame: no face. No blood. Soft warm low light from the left. 16:9 landscape, filling the whole frame, shallow depth of field. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

### B01a: the camp at the Beas in the monsoon (plate)

```
A wide view of an ancient army camp on the bank of the Beas river in the Punjab during the monsoon, 326 BC. Heavy grey rain, a swollen brown river on the right, rows of sagging leather tents in deep mud, smoke from damp fires, low dark clouds, distant green trees. No people close to camera. Cold grey light from the left. 16:9 landscape, filling the whole frame. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

### B01b: the soldiers, from behind (cut-out)

```
A crowd of about thirty ancient Macedonian infantry veterans of 326 BC seen from behind and slightly above, soaked by rain, worn and ragged red and undyed tunics, dented bronze helmets, round shields slung on their backs, very long pikes held upright or with their butts planted in the mud; they stand still and silent, shoulders heavy. Every face is turned away from the camera. On one plain flat light-grey background, nothing touching the frame edges. Cold grey light from the left. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

### B01c: Alexander facing them (cut-out)

```
Attach R1. Same man as in the reference, age 30, standing alone, full body, front view, in the white linen cuirass and the purple cloak darkened by rain, no helmet, wet hair, one arm half-raised as if speaking to an army in front of him, his face shocked and angry. On one plain flat light-grey background, nothing touching the frame edges. Cold grey light from the left. Photoreal cinematic painting, muted realistic colours, sharp, no grain. No text, no logos, no watermark.
```

### K01: the school notebook (plate, for "बचपन से हम सुनते आए हैं")

```
Top-down view of an old wooden school desk in an Indian classroom, warm morning sunlight from a window on the left. An open ruled school notebook lies on the desk with both pages completely blank, a well-used wooden pencil and a small eraser beside it, a steel lunch box at the top edge, chalk dust in the light. 16:9 landscape, filling the whole frame. Photoreal, muted realistic colours, sharp, no grain. Nothing written anywhere: no text, no letters, no logos, no watermark.
```

---

## 4. Props

### G01: blank papyrus scroll (the base of our source cards: Plutarch, Arrian, Strabo)

```
A single long sheet of ancient papyrus, unrolled flat, slightly curled at the left and right ends where it rolls onto two dark wooden rods, warm cream colour with visible papyrus fibre texture and a few soft stains at the edges, completely blank. Top-down view, on one plain flat light-grey background, nothing touching the frame edges. Soft even light from the left. Photoreal, sharp, no grain. Nothing written on it: no text, no letters, no logos, no watermark.
```

### G02: clay seal (stamps on "समझौता")

```
A single round clay seal impression, terracotta colour, about the size of a palm, with a raised border and a simple raised elephant figure in the centre, slightly cracked at one edge. Top-down view, on one plain flat light-grey background, nothing touching the frame edges. Soft light from the left. Photoreal, sharp, no grain. No text, no letters, no logos, no watermark.
```

### G03: crossed swords (the first question medallion)

```
Two ancient swords crossed in an X: on the left a Greek leaf-shaped bronze sword with a simple cross-guard, on the right a straight long Indian iron sword with a broad blade and a cord-wrapped grip. Top-down view, on one plain flat light-grey background, nothing touching the frame edges. Soft light from the left. Photoreal, sharp, no grain. No text, no logos, no watermark.
```

---

## 5. Veo clips (no named real people; 16:9, 8 s)

### V01: horses that won't cross (Jhelum, monsoon) [0:24]

```
Cinematic realistic shot, 16:9, 8 seconds. The bank of a wide, swollen brown river in the Punjab plain during the monsoon, 326 BC, overcast grey light, light rain. In the foreground, seen from behind and the side, a line of ancient Macedonian cavalry horses at the water's edge: the horses toss their heads, rear back and refuse to step into the water; their riders, seen only from behind in bronze helmets and red cloaks, pull at the reins. Across the river on the far bank, a long line of Indian war elephants with red-and-white cloth caparisons stands facing them; one elephant raises its trunk and trumpets. Slow push-in from low behind the horses toward the river. Muted realistic colours, natural motion, no text, no logos, no watermark, no close-up faces.
```

### V02: the Nanda army beyond the Ganga [0:39]

```
Cinematic realistic aerial shot, 16:9, 8 seconds. A vast flat green plain beside a wide river (the Ganga) at dawn in ancient India, 326 BC, with golden mist and dust in the low sun. An enormous army is drawn up across the plain: a front line of hundreds of war elephants with red and white cloth caparisons and no towers, then rows of chariots, horsemen and infantry with tall bamboo longbows and white cotton clothes and turbans, plain coloured cloth banners on poles with no symbols, stretching to the horizon. Slow aerial pull-back and rise that reveals more and more of the army. Muted realistic colours, natural motion, no text, no logos, no watermark, no close-up faces.
```

### V03: rain on the camp at the Beas [0:46]

```
Cinematic realistic shot, 16:9, 8 seconds. Heavy monsoon rain on an ancient army camp beside a swollen river in the Punjab, 326 BC. Sagging leather tents in deep mud, rainwater pouring off the tent edges, damp fires smoking, very long pikes standing upright in bundles; a few soldiers in soaked red tunics sit huddled under a tent flap, seen from behind, motionless. Cold grey light. Slow sideways tracking shot at ground level through the rain. Muted realistic colours, natural motion, no text, no logos, no watermark, no close-up faces.
```
